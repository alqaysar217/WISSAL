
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
 * وظيفة توليد رقم مرجعي متسلسل رسمي
 */
export async function generateSequentialReference(db: Firestore): Promise<string> {
  const currentYear = new Date().getFullYear();
  const counterRef = doc(db, 'settings', 'counters');
  
  try {
    const result = await runTransaction(db, async (transaction) => {
      const counterDoc = await transaction.get(counterRef);
      let count = 1;
      if (counterDoc.exists) {
        const counterData = counterDoc.data();
        if (counterData.lastYear === currentYear) {
          count = (counterData.complaintsCount || 0) + 1;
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
 * محرك التنبيهات الموحد - يوزع الإشعارات بين العام والخاص بدقة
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
    actorId?: string;
  }
) {
  // القاعدة الجوهرية: إذا كان هناك مستخدم مستهدف، فهو إشعار خاص، وإلا فهو إشعار عام للقسم
  const collectionName = params.userId ? 'privateNotifications' : 'publicNotifications';
  
  addDoc(collection(db, collectionName), {
    ...params,
    userId: params.userId || null,
    targetDepartment: params.userId ? null : (params.targetDepartment || null),
    isRead: false,
    createdAt: serverTimestamp()
  }).catch(e => console.warn("Notification Delivery Delayed:", e));
}

/**
 * تنفيذ عملية التحويل لقسم فني آخر (نظام الإشعارات المزدوج)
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
  const eventRef = doc(collection(db, 'complaints', complaintId, 'events'));

  try {
    await runTransaction(db, async (transaction) => {
      const snap = await transaction.get(complaintRef);
      if (!snap.exists()) return;

      const data = snap.data();
      const isFromCS = actor.department === 'customer_service';
      
      const updateData: any = {
        status: 'TRANSFERRED',
        assignedDepartment: targetDeptId,
        involvedStaff: arrayUnion(actor.uid),
        updatedAt: serverTimestamp(),
        assignedTo: null,
        assignedToName: null // مسح اسم المستلم عند التحويل لقسم جديد
      };

      if (isFromCS) {
        updateData.lastCsOwnerId = actor.uid;
        updateData.lastCsOwnerName = actor.name;
      }

      transaction.update(complaintRef, updateData);

      transaction.set(eventRef, {
        type: 'TRANSFER',
        actorId: actor.uid,
        actorName: actor.name,
        actorType: 'EMPLOYEE',
        descriptionAr: labelAr,
        descriptionEn: labelEn,
        createdAt: serverTimestamp(),
        metadata: { targetDept: targetDeptId }
      });

      // إرسال إشعار عام للقسم الفني المستلم
      const publicNotifRef = doc(collection(db, 'publicNotifications'));
      transaction.set(publicNotifRef, {
        targetDepartment: targetDeptId,
        recipientType: 'STAFF',
        flow: 'INTERNAL_DEPT',
        titleAr: `بلاغ محوّل للقسم: ${data.referenceNumber}`,
        titleEn: `Ticket transferred: ${data.referenceNumber}`,
        bodyAr: labelAr,
        bodyEn: labelEn,
        type: 'TRANSFER',
        complaintId,
        actorId: actor.uid,
        isRead: false,
        createdAt: serverTimestamp()
      });
    });
    return { success: true };
  } catch (e) {
    return { success: false, error: e };
  }
}

/**
 * تنفيذ عملية استلام البلاغ (إشعار خاص للمُحوّل)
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
      if (data.assignedTo) return; // منع الاستلام المزدوج

      const isCS = userDept === 'customer_service';

      transaction.update(complaintRef, {
        status: 'IN_PROGRESS',
        assignedTo: userId,
        assignedToName: userName, // حفظ اسم المستلم للجدول
        involvedStaff: arrayUnion(userId),
        updatedAt: serverTimestamp()
      });

      transaction.set(eventRef, {
        type: 'ASSIGN',
        actorId: userId,
        actorName: userName,
        actorType: 'EMPLOYEE',
        descriptionAr: `قام الموظف ${userName} باستلام ملف البلاغ وبدأ العمل عليه`,
        descriptionEn: `${userName} took ownership of the ticket`,
        createdAt: serverTimestamp(),
      });

      // 1. إشعار خاص للعميل إذا كان الاستلام في CS
      if (isCS && data.status === 'NEW') {
        const custNotifRef = doc(collection(db, 'privateNotifications'));
        transaction.set(custNotifRef, {
          userId: data.customerId,
          recipientType: 'CUSTOMER',
          flow: 'CUSTOMER_CS',
          titleAr: `تحديث: بلاغك قيد المراجعة`,
          titleEn: `Update: Ticket under review`,
          bodyAr: `بدأ فريق خدمة العملاء بمراجعة بلاغك رقم ${data.referenceNumber} الآن.`,
          bodyEn: `Our team started reviewing your ticket.`,
          type: 'STATUS',
          complaintId,
          isRead: false,
          createdAt: serverTimestamp()
        });
      } 
      // 2. إشعار خاص للموظف الذي حول البلاغ (Tech ⬅️ CS)
      else if (!isCS && data.lastCsOwnerId) {
        const staffNotifRef = doc(collection(db, 'privateNotifications'));
        transaction.set(staffNotifRef, {
          userId: data.lastCsOwnerId,
          recipientType: 'STAFF',
          flow: 'INTERNAL_DEPT',
          titleAr: `تم استلام البلاغ فنيًا: ${data.referenceNumber}`,
          titleEn: `Tech ownership taken: ${data.referenceNumber}`,
          bodyAr: `قام الزميل ${userName} باستلام المهمة التي حولتها لقسمه.`,
          bodyEn: `Staff ${userName} is now working on your transfer.`,
          type: 'STATUS',
          complaintId,
          actorId: userId,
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
 * تحديث حالة البلاغ (إشعارات خاصة دائماً)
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
      const complaintData = snap.data();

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

      // توجيه التنبيه للشخص الصحيح
      const targetUserId = (newStatus === 'SOLVED' || newStatus === 'CLOSED') 
        ? complaintData.customerId 
        : (actor.department === 'customer_service' ? complaintData.assignedTo : complaintData.lastCsOwnerId);
      
      if (targetUserId) {
        const notifRef = doc(collection(db, 'privateNotifications'));
        transaction.set(notifRef, {
          userId: targetUserId,
          recipientType: (newStatus === 'SOLVED' || newStatus === 'CLOSED') ? 'CUSTOMER' : 'STAFF',
          titleAr: `تحديث في البلاغ: ${complaintData.referenceNumber}`,
          titleEn: `Ticket Update: ${complaintData.referenceNumber}`,
          bodyAr: labelAr,
          bodyEn: labelEn,
          type: (newStatus === 'SOLVED' || newStatus === 'CLOSED') ? 'SUCCESS' : 'STATUS',
          complaintId,
          actorId: actor.uid,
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
      const trashRef = doc(collection(db, 'trash'));
      transaction.set(trashRef, {
        originalData,
        originalPath: docRef.path,
        entityType,
        deletedBy: actor.uid,
        deletedByName: actor.name,
        deletedAt: serverTimestamp(),
        reason
      });
      transaction.delete(docRef);
    });
  } catch (error: any) {
    throw new Error('TRANSACTION_ERROR');
  }
}

function handleGenericError(error: any, docPath: string, operation: any, data?: any) {
  if (error.code === 'permission-denied') {
    errorEmitter.emit('permission-error', new FirestorePermissionError({
      path: docPath, operation: operation, requestResourceData: data,
    }));
  }
}

export function setDocumentNonBlocking(docRef: DocumentReference, data: any, options: SetOptions) {
  setDoc(docRef, data, options).catch(error => handleGenericError(error, docRef.path, options && 'merge' in options ? 'update' : 'create', data));
}

export function addDocumentNonBlocking(colRef: CollectionReference, data: any) {
  return addDoc(colRef, data).catch(error => {
    handleGenericError(error, colRef.path, 'create', data);
    throw error;
  });
}

export function updateDocumentNonBlocking(docRef: DocumentReference, data: any) {
  updateDoc(docRef, data).catch(error => handleGenericError(error, docRef.path, 'update', data));
}

export function deleteDocumentNonBlocking(docRef: DocumentReference) {
  deleteDoc(docRef).catch(error => handleGenericError(error, docRef.path, 'delete'));
}
