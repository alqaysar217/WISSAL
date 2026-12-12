'use client';
    
import {
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  CollectionReference,
  DocumentReference,
  SetOptions,
  serverTimestamp,
  Firestore,
  runTransaction,
  arrayUnion,
  doc
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * وظيفة توليد رقم مرجعي متسلسل رسمي (WD-YEAR-COUNT)
 */
export async function generateSequentialReference(db: Firestore): Promise<string> {
  const currentYear = new Date().getFullYear();
  const counterRef = doc(db, 'settings', 'counters');
  
  try {
    const result = await runTransaction(db, async (transaction) => {
      const counterDoc = await transaction.get(counterRef);
      let count = 1;
      if (counterDoc.exists()) {
        const data = counterDoc.data();
        if (data.lastYear === currentYear) {
          count = (data.complaintsCount || 0) + 1;
        }
      }
      transaction.set(counterRef, {
        complaintsCount: count,
        lastYear: currentYear,
        updatedAt: serverTimestamp()
      }, { merge: true });
      
      return `WD-${currentYear}-${count.toString().padStart(4, '0')}`;
    });
    return result;
  } catch (e) {
    return `T-${currentYear}-${Math.floor(100000 + Math.random() * 900000)}`;
  }
}

/**
 * محرك التنبيهات الموحد - يضمن توجيه التنبيه (عام للقسم أو خاص لموظف)
 */
export function sendNotification(
  db: Firestore, 
  params: {
    userId?: string | null; 
    targetDepartment?: string | null; 
    recipientType: 'STAFF' | 'CUSTOMER'; 
    flow: 'CUSTOMER_CS' | 'INTERNAL_DEPT'; 
    titleAr: string;
    titleEn: string;
    bodyAr: string;
    bodyEn: string;
    type: 'STATUS' | 'MESSAGE' | 'SYSTEM' | 'SECURITY' | 'SUCCESS' | 'TRANSFER';
    complaintId?: string;
  }
) {
  addDoc(collection(db, 'notifications'), {
    ...params,
    userId: params.userId || null,
    isRead: false,
    createdAt: serverTimestamp()
  }).catch(e => console.warn("Notification Delivery Delayed:", e));
}

/**
 * تنفيذ عملية التحويل لقسم فني آخر (نقل الملكية الإدارية والرقابية)
 * التنبيه يذهب للقسم المستلم فقط. العميل لا يعلم بالتحويلات الداخلية.
 */
export async function transferToDeptTransaction(
  db: Firestore,
  complaintId: string,
  actor: { uid: string, name: string, role: string, department: string },
  targetDeptId: string,
  labelAr: string,
  labelEn: string
) {
  const complaintRef = doc(db, 'complaints', complaintId);
  const auditLogRef = doc(collection(db, 'complaints', complaintId, 'audit_logs'));

  try {
    await runTransaction(db, async (transaction) => {
      const snap = await transaction.get(complaintRef);
      if (!snap.exists()) return;

      const data = snap.data();

      // 1. تحديث البلاغ: نقل القسم المالك وتحرير الموظف الحالي
      transaction.update(complaintRef, {
        status: 'TRANSFERRED',
        assignedDepartment: targetDeptId,
        assignedTo: null, 
        involvedStaff: arrayUnion(actor.uid),
        updatedAt: serverTimestamp()
      });

      // 2. توثيق الحدث في سجل الحركات (Timeline)
      transaction.set(auditLogRef, {
        type: 'TRANSFER',
        actorId: actor.uid,
        actorName: actor.name,
        actorType: 'EMPLOYEE',
        descriptionAr: labelAr,
        descriptionEn: labelEn,
        createdAt: serverTimestamp(),
        metadata: { targetDept: targetDeptId }
      });

      // 3. إرسال تنبيه رسمي لموظفي القسم المستلم فقط (STAFF)
      const notifRef = doc(collection(db, 'notifications'));
      transaction.set(notifRef, {
        targetDepartment: targetDeptId,
        recipientType: 'STAFF',
        flow: 'INTERNAL_DEPT',
        titleAr: `بلاغ وارد جديد: ${data.referenceNumber}`,
        titleEn: `Ticket transferred to your dept: ${data.referenceNumber}`,
        bodyAr: labelAr,
        bodyEn: labelEn,
        type: 'TRANSFER',
        complaintId,
        isRead: false,
        createdAt: serverTimestamp()
      });
      
      // ملاحظة: تم إلغاء إشعار العميل هنا بناءً على التوجيهات
    });
    return { success: true };
  } catch (e) {
    console.error("Transfer Transaction Failed:", e);
    return { success: false, error: e };
  }
}

/**
 * تنفيذ عملية استلام البلاغ كمعاملة ذرية
 */
export async function takeOwnershipTransaction(
  db: Firestore, 
  complaintId: string, 
  userId: string, 
  userName: string,
  userDept: string
) {
  const complaintRef = doc(db, 'complaints', complaintId);
  const auditLogRef = doc(collection(db, 'complaints', complaintId, 'audit_logs'));

  try {
    await runTransaction(db, async (transaction) => {
      const sfDoc = await transaction.get(complaintRef);
      if (!sfDoc.exists()) throw "Document does not exist!";

      const data = sfDoc.data();
      if (data.assignedTo) return;

      const isCS = userDept === 'customer_service';

      // 1. تحديث البلاغ
      transaction.update(complaintRef, {
        status: 'IN_PROGRESS',
        assignedTo: userId,
        involvedStaff: arrayUnion(userId),
        updatedAt: serverTimestamp()
      });

      // 2. تسجيل الحدث
      transaction.set(auditLogRef, {
        type: 'ASSIGN',
        actorId: userId,
        actorName: userName,
        actorType: 'EMPLOYEE',
        descriptionAr: `قام الموظف ${userName} باستلام ملف البلاغ وبدأ العمل عليه`,
        descriptionEn: `${userName} took ownership of the ticket for processing`,
        createdAt: serverTimestamp(),
      });

      // 3. التنبيهات المشروطة
      if (isCS) {
        // إذا كان الموظف من خدمة العملاء، نُخطر العميل
        const notifRef = doc(collection(db, 'notifications'));
        transaction.set(notifRef, {
          userId: data.customerId,
          recipientType: 'CUSTOMER',
          flow: 'CUSTOMER_CS',
          titleAr: `تحديث في حالة بلاغك: ${data.referenceNumber}`,
          titleEn: `Update on your ticket: ${data.referenceNumber}`,
          bodyAr: `بدأ موظف خدمة العملاء بمراجعة بلاغك الآن.`,
          bodyEn: `A customer service staff started reviewing your ticket.`,
          type: 'STATUS',
          complaintId: complaintId,
          isRead: false,
          createdAt: serverTimestamp()
        });
      } else {
        // إذا كان الموظف فني، نُخطر خدمة العملاء فقط
        const notifRef = doc(collection(db, 'notifications'));
        transaction.set(notifRef, {
          targetDepartment: 'customer_service',
          recipientType: 'STAFF',
          flow: 'INTERNAL_DEPT',
          titleAr: `استلام فني للبلاغ: ${data.referenceNumber}`,
          titleEn: `Tech ownership taken: ${data.referenceNumber}`,
          bodyAr: `قام الموظف ${userName} من القسم المختص باستلام المهمة.`,
          bodyEn: `Staff ${userName} from tech dept took ownership.`,
          type: 'STATUS',
          complaintId: complaintId,
          isRead: false,
          createdAt: serverTimestamp()
        });
      }
    });
    return { success: true };
  } catch (e) {
    console.error("Take Ownership Failed:", e);
    return { success: false, error: e };
  }
}

/**
 * تحديث حالة البلاغ وإرسال تنبيهات المسار المفلترة
 */
export async function updateStatusTransaction(
  db: Firestore,
  complaintId: string,
  actor: { uid: string, name: string, role: string, department: string },
  newStatus: string,
  labelAr: string,
  labelEn: string
) {
  const complaintRef = doc(db, 'complaints', complaintId);
  const auditLogRef = doc(collection(db, 'complaints', complaintId, 'audit_logs'));

  try {
    await runTransaction(db, async (transaction) => {
      const snap = await transaction.get(complaintRef);
      if (!snap.exists()) return;
      const complaintData = snap.data();

      transaction.update(complaintRef, {
        status: newStatus,
        updatedAt: serverTimestamp()
      });

      transaction.set(auditLogRef, {
        type: 'STATUS_CHANGE',
        actorId: actor.uid,
        actorName: actor.name,
        actorType: 'EMPLOYEE',
        descriptionAr: labelAr,
        descriptionEn: labelEn,
        createdAt: serverTimestamp(),
      });

      // العميل يستلم إشعار فقط في حالة الحل النهائي أو بدء العمل من قبل CS
      const isCS = actor.department === 'customer_service' || actor.role === 'ADMIN';
      const isFinalSolution = newStatus === 'SOLVED' || newStatus === 'CLOSED';
      const isStartingWork = newStatus === 'IN_PROGRESS' && isCS;

      if (isFinalSolution || isStartingWork) {
        const notifRef = doc(collection(db, 'notifications'));
        transaction.set(notifRef, {
          userId: complaintData.customerId,
          recipientType: 'CUSTOMER',
          flow: 'CUSTOMER_CS',
          titleAr: `تحديث في حالة بلاغك: ${complaintData.referenceNumber}`,
          titleEn: `Update on your ticket: ${complaintData.referenceNumber}`,
          bodyAr: labelAr,
          bodyEn: labelEn,
          type: isFinalSolution ? 'SUCCESS' : 'STATUS',
          complaintId,
          isRead: false,
          createdAt: serverTimestamp()
        });
      } else {
        // للحركات التقنية، نُخطر خدمة العملاء فقط
        const notifRef = doc(collection(db, 'notifications'));
        transaction.set(notifRef, {
          targetDepartment: 'customer_service',
          recipientType: 'STAFF',
          flow: 'INTERNAL_DEPT',
          titleAr: `تحديث تقني: ${complaintData.referenceNumber}`,
          titleEn: `Technical Update: ${complaintData.referenceNumber}`,
          bodyAr: labelAr,
          bodyEn: labelEn,
          type: 'STATUS',
          complaintId,
          isRead: false,
          createdAt: serverTimestamp()
        });
      }
    });
    return { success: true };
  } catch (e) {
    return { success: false, error: e };
  }
}

export function logAuditAction(
  db: Firestore, 
  actor: { uid: string, name: string }, 
  action: string, 
  type: string, 
  target: string, 
  severity: 'low' | 'medium' | 'high' | 'critical'
) {
  if (!db || !actor?.uid) return;
  
  addDoc(collection(db, 'auditLogs'), {
    actorId: actor.uid,
    actorName: actor.name || 'Unknown',
    action,
    type,
    target,
    severity,
    createdAt: serverTimestamp()
  }).catch(err => console.warn("Audit Failure:", err.message));
}

export async function moveToTrash(db: Firestore, docRef: DocumentReference, entityType: string, actor: {uid: string, name: string}, reason: string = '') {
  try {
    await runTransaction(db, async (transaction) => {
      const snap = await transaction.get(docRef);
      if (!snap.exists()) return;

      const originalData = snap.data();
      const originalPath = docRef.path;
      const trashRef = doc(collection(db, 'trash'));
      
      transaction.set(trashRef, {
        originalData,
        originalPath,
        entityType,
        deletedBy: actor.uid,
        deletedByName: actor.name,
        deletedAt: serverTimestamp(),
        reason
      });

      const auditRef = doc(collection(db, 'auditLogs'));
      transaction.set(auditRef, {
        actorId: actor.uid,
        actorName: actor.name,
        action: `نقل عنصر للسلة: ${entityType}`,
        type: 'DELETE_ITEM',
        target: originalPath,
        severity: 'medium',
        createdAt: serverTimestamp()
      });

      transaction.delete(docRef);
    });
  } catch (error: any) {
    console.error("Move to Trash Failed:", error);
    throw new Error('TRANSACTION_ERROR');
  }
}

function handleGenericError(error: any, docPath: string, operation: any, data?: any) {
  if (error.code === 'permission-denied') {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: docPath,
        operation: operation,
        requestResourceData: data,
      })
    );
  }
}

export function setDocumentNonBlocking(docRef: DocumentReference, data: any, options: SetOptions) {
  setDoc(docRef, data, options).catch(error => {
    handleGenericError(error, docRef.path, options && 'merge' in options ? 'update' : 'create', data);
  });
}

export function addDocumentNonBlocking(colRef: CollectionReference, data: any) {
  return addDoc(colRef, data).catch(error => {
    handleGenericError(error, colRef.path, 'create', data);
    throw error;
  });
}

export function updateDocumentNonBlocking(docRef: DocumentReference, data: any) {
  updateDoc(docRef, data).catch(error => {
    handleGenericError(error, docRef.path, 'update', data);
  });
}

export function deleteDocumentNonBlocking(docRef: DocumentReference) {
  deleteDoc(docRef).catch(error => {
    handleGenericError(error, docRef.path, 'delete');
  });
}
