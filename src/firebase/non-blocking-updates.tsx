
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
 * محرك التنبيهات الموحد - يوزع الإشعارات بين العام والخاص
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
  // القاعدة: إذا كان هناك مستخدم محدد، فهو إشعار خاص، وإلا فهو إشعار عام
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
 * تنفيذ عملية التحويل لقسم فني آخر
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
      const isToCS = targetDeptId === 'customer_service';

      const updateData: any = {
        status: 'TRANSFERRED',
        assignedDepartment: targetDeptId,
        involvedStaff: arrayUnion(actor.uid),
        updatedAt: serverTimestamp()
      };

      if (isFromCS) {
        updateData.lastCsOwnerId = actor.uid;
        updateData.lastCsOwnerName = actor.name;
        updateData.assignedTo = null;
      } else {
        if (isToCS && data.lastCsOwnerId) {
          updateData.assignedTo = data.lastCsOwnerId;
          updateData.status = 'IN_PROGRESS'; 
        } else {
          updateData.assignedTo = null;
        }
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

      // توجيه التنبيه: عام للقسم في البداية، ثم خاص للمالك إذا وجد
      const targetUserId = (isToCS && data.lastCsOwnerId) ? data.lastCsOwnerId : null;
      const targetDept = targetUserId ? null : targetDeptId;

      const colName = targetUserId ? 'privateNotifications' : 'publicNotifications';
      const notifRef = doc(collection(db, colName));
      
      transaction.set(notifRef, {
        userId: targetUserId,
        targetDepartment: targetDept,
        recipientType: 'STAFF',
        flow: 'INTERNAL_DEPT',
        titleAr: `بلاغ وارد جديد: ${data.referenceNumber}`,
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
 * تنفيذ عملية استلام البلاغ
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
      if (data.assignedTo) return;

      const isCS = userDept === 'customer_service';
      const isNewTicket = data.status === 'NEW';

      transaction.update(complaintRef, {
        status: 'IN_PROGRESS',
        assignedTo: userId,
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

      // إشعار خاص للعميل أو الموظف السابق
      if (isCS && isNewTicket) {
        const notifRef = doc(collection(db, 'privateNotifications'));
        transaction.set(notifRef, {
          userId: data.customerId,
          recipientType: 'CUSTOMER',
          flow: 'CUSTOMER_CS',
          titleAr: `تحديث في حالة بلاغك: ${data.referenceNumber}`,
          titleEn: `Update on your ticket: ${data.referenceNumber}`,
          bodyAr: `بدأ موظف خدمة العملاء بمراجعة بلاغك الآن.`,
          bodyEn: `A staff started reviewing your ticket.`,
          type: 'STATUS',
          complaintId: complaintId,
          actorId: userId,
          isRead: false,
          createdAt: serverTimestamp()
        });
      } else if (!isCS) {
        const notifRef = doc(collection(db, 'privateNotifications'));
        transaction.set(notifRef, {
          userId: data.lastCsOwnerId || null,
          recipientType: 'STAFF',
          flow: 'INTERNAL_DEPT',
          titleAr: `استلام فني للبلاغ: ${data.referenceNumber}`,
          titleEn: `Tech ownership taken: ${data.referenceNumber}`,
          bodyAr: `قام الموظف ${userName} من القسم المختص باستلام المهمة.`,
          bodyEn: `Staff ${userName} took ownership.`,
          type: 'STATUS',
          complaintId: complaintId,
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
 * تحديث حالة البلاغ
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

      // توجيه الإشعار دائماً لقسم الإشعارات الخاصة لأنه موجه لشخص محدد (العميل أو المالك)
      const targetUserId = (newStatus === 'SOLVED' || newStatus === 'CLOSED') ? complaintData.customerId : (actor.department === 'customer_service' ? complaintData.assignedTo : complaintData.lastCsOwnerId);
      
      if (targetUserId) {
        const notifRef = doc(collection(db, 'privateNotifications'));
        transaction.set(notifRef, {
          userId: targetUserId,
          recipientType: (newStatus === 'SOLVED' || newStatus === 'CLOSED') ? 'CUSTOMER' : 'STAFF',
          flow: (newStatus === 'SOLVED' || newStatus === 'CLOSED') ? 'CUSTOMER_CS' : 'INTERNAL_DEPT',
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
