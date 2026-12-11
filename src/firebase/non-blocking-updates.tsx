'use client';
    
import {
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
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
import {FirestorePermissionError} from '@/firebase/errors';

/**
 * وظيفة إرسال تنبيه موحد - المحرك المركزي المحدث
 */
export async function sendNotification(
  db: Firestore, 
  params: {
    userId?: string; // لموظف محدد
    targetDepartment?: string; // لقسم كامل (بلاغات غير مستلمة)
    recipientType: 'STAFF' | 'CUSTOMER'; // تمييز نوع المستلم لضبط العدادات
    titleAr: string;
    titleEn: string;
    bodyAr: string;
    bodyEn: string;
    type: 'STATUS' | 'MESSAGE' | 'SYSTEM' | 'SECURITY' | 'SUCCESS' | 'TRANSFER';
    complaintId?: string;
  }
) {
  try {
    await addDoc(collection(db, 'notifications'), {
      ...params,
      isRead: false,
      createdAt: serverTimestamp()
    });
  } catch (e) {
    console.warn("Notification Failed:", e);
  }
}

/**
 * وظيفة توليد الرقم المرجعي المتسلسل (WD-YYYY-XXXX)
 */
export async function generateSequentialReference(db: Firestore): Promise<string> {
  const counterRef = doc(db, 'settings', 'counters');
  const currentYear = new Date().getFullYear();

  try {
    const newCount = await runTransaction(db, async (transaction) => {
      const counterDoc = await transaction.get(counterRef);
      
      let count = 1;
      if (counterDoc.exists) {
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

      return count;
    });

    const paddedCount = newCount.toString().padStart(4, '0');
    return `WD-${currentYear}-${paddedCount}`;
  } catch (e) {
    console.error("Sequence Generation Failed: ", e);
    throw e;
  }
}

/**
 * تنفيذ عملية استلام البلاغ كمعاملة ذرية (Transaction)
 */
export async function takeOwnershipTransaction(
  db: Firestore, 
  complaintId: string, 
  userId: string, 
  userName: string,
  userDept: string
) {
  const complaintRef = doc(db, 'complaints', complaintId);
  const eventRef = doc(collection(db, 'complaints', complaintId, 'events'));

  try {
    await runTransaction(db, async (transaction) => {
      const sfDoc = await transaction.get(complaintRef);
      if (!sfDoc.exists()) throw "Document does not exist!";

      const data = sfDoc.data();
      if (data.assignedTo) return; // Idempotency

      // 1. تحديث البلاغ
      transaction.update(complaintRef, {
        status: 'IN_PROGRESS',
        assignedTo: userId,
        involvedStaff: arrayUnion(userId),
        updatedAt: serverTimestamp()
      });

      // 2. تسجيل الحدث
      transaction.set(eventRef, {
        type: 'STATUS_CHANGE',
        actorId: userId,
        actorName: userName,
        actorType: 'EMPLOYEE',
        descriptionAr: `قام الموظف ${userName} باستلام البلاغ للمباشرة في العمل عليه`,
        descriptionEn: `${userName} took ownership for processing`,
        createdAt: serverTimestamp(),
      });

      // 3. إشعار العميل بتغيير الحالة (إشعار للعميل حصراً)
      const notifRef = doc(collection(db, 'notifications'));
      transaction.set(notifRef, {
        userId: data.customerId,
        recipientType: 'CUSTOMER',
        titleAr: `تحديث في حالة بلاغك: ${data.referenceNumber}`,
        titleEn: `Update on your ticket: ${data.referenceNumber}`,
        bodyAr: `بلاغك الآن قيد المعالجة من قبل فريقنا المختص.`,
        bodyEn: `Your ticket is now under processing by our team.`,
        type: 'STATUS',
        complaintId: complaintId,
        isRead: false,
        createdAt: serverTimestamp()
      });
    });
    return { success: true };
  } catch (e) {
    console.error("Take Ownership Failed:", e);
    return { success: false, error: e };
  }
}

/**
 * تحديث حالة البلاغ كمعاملة ذرية مع إرسال التنبيهات المناسبة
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
  const eventRef = doc(collection(db, 'complaints', complaintId, 'events'));

  try {
    await runTransaction(db, async (transaction) => {
      const snap = await transaction.get(complaintRef);
      if (!snap.exists()) return;
      const complaint = snap.data();

      transaction.update(complaintRef, {
        status: newStatus,
        updatedAt: serverTimestamp()
      });

      transaction.set(eventRef, {
        type: 'STATUS_CHANGE',
        actorId: actor.uid,
        actorName: actor.name,
        actorType: 'EMPLOYEE',
        descriptionAr: labelAr,
        descriptionEn: labelEn,
        createdAt: serverTimestamp(),
      });

      const normalizedDept = actor.department === 'call_center' ? 'customer_service' : actor.department;

      if (normalizedDept === 'customer_service') {
        // تنبيه للعميل (CUSTOMER)
        const notifRef = doc(collection(db, 'notifications'));
        transaction.set(notifRef, {
          userId: complaint.customerId,
          recipientType: 'CUSTOMER',
          titleAr: `تحديث في حالة بلاغك: ${complaint.referenceNumber}`,
          titleEn: `Update on your ticket: ${complaint.referenceNumber}`,
          bodyAr: `تم تغيير حالة بلاغك إلى: ${labelAr}`,
          bodyEn: `Your ticket status changed to: ${labelEn}`,
          type: 'STATUS',
          complaintId,
          isRead: false,
          createdAt: serverTimestamp()
        });
      } else {
        // تنبيه للموظف المعني في خدمة العملاء (STAFF)
        const targetStaff = complaint.involvedStaff?.find((id: string) => id !== actor.uid); 
        const notifRef = doc(collection(db, 'notifications'));
        transaction.set(notifRef, {
          userId: targetStaff || null,
          targetDepartment: targetStaff ? null : 'customer_service',
          recipientType: 'STAFF',
          titleAr: `تحديث فني: ${complaint.referenceNumber}`,
          titleEn: `Technical Update: ${complaint.referenceNumber}`,
          bodyAr: `قام الموظف ${actor.name} بتغيير حالة البلاغ إلى: ${labelAr}`,
          bodyEn: `Staff ${actor.name} changed status to: ${labelEn}`,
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

/**
 * تسجيل حدث في سجل الرقابة
 */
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
  }).catch(err => {
    console.warn("Audit Logging Failure:", err.message);
  });
}

/**
 * نقل مستند إلى سلة المحذوفات
 */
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
        action: `نقل عنصر لسلة المحذوفات (${entityType})`,
        type: 'DELETE_ITEM',
        target: originalPath,
        severity: 'medium',
        createdAt: serverTimestamp()
      });

      transaction.delete(docRef);
    });
  } catch (error: any) {
    console.error("Atomic Move to Trash Failed:", error);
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
  const promise = addDoc(colRef, data)
    .catch(error => {
      handleGenericError(error, colRef.path, 'create', data);
      throw error;
    });
  return promise;
}

export function updateDocumentNonBlocking(docRef: DocumentReference, data: any) {
  updateDoc(docRef, data)
    .catch(error => {
      handleGenericError(error, docRef.path, 'update', data);
    });
}

export function deleteDocumentNonBlocking(docRef: DocumentReference) {
  deleteDoc(docRef)
    .catch(error => {
      handleGenericError(error, docRef.path, 'delete');
    });
}
