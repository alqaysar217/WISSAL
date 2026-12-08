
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
 * وظيفة توليد الرقم المرجعي المتسلسل (WD-YYYY-XXXX)
 * تضمن هذه الوظيفة عدم تكرار الرقم المرجعي تحت أي ظرف باستخدام Transactions
 */
export async function generateSequentialReference(db: Firestore): Promise<string> {
  const counterRef = doc(db, 'settings', 'counters');
  const currentYear = new Date().getFullYear();

  try {
    const newCount = await runTransaction(db, async (transaction) => {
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
 * النزاهة الإجرائية: يمنع استلام نفس البلاغ من قبل موظفين في نفس الوقت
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
      // التحقق من عدم وجود مالك حالي قبل التنفيذ
      if (data.assignedTo) {
        throw "Already assigned to another staff!";
      }

      transaction.update(complaintRef, {
        status: 'IN_PROGRESS',
        assignedTo: userId,
        involvedStaff: arrayUnion(userId),
        updatedAt: serverTimestamp()
      });

      transaction.set(eventRef, {
        type: 'STATUS_CHANGE',
        actorId: userId,
        actorName: userName,
        actorType: 'EMPLOYEE',
        descriptionAr: `تم استلام البلاغ للمباشرة في العمل عليه (نظام المعاملات الذرية)`,
        descriptionEn: `Taking ownership (Atomic Transaction Verified)`,
        createdAt: serverTimestamp(),
        metadata: { status: 'IN_PROGRESS', assignedTo: userId }
      });
    });
    return { success: true };
  } catch (e) {
    console.error("Transaction failed: ", e);
    return { success: false, error: e };
  }
}

/**
 * تحديث حالة البلاغ كمعاملة ذرية
 */
export async function updateStatusTransaction(
  db: Firestore,
  complaintId: string,
  userId: string,
  userName: string,
  newStatus: string,
  labelAr: string,
  labelEn: string
) {
  const complaintRef = doc(db, 'complaints', complaintId);
  const eventRef = doc(collection(db, 'complaints', complaintId, 'events'));

  try {
    await runTransaction(db, async (transaction) => {
      transaction.update(complaintRef, {
        status: newStatus,
        updatedAt: serverTimestamp()
      });

      transaction.set(eventRef, {
        type: 'STATUS_CHANGE',
        actorId: userId,
        actorName: userName,
        actorType: 'EMPLOYEE',
        descriptionAr: labelAr,
        descriptionEn: labelEn,
        createdAt: serverTimestamp(),
        metadata: { status: newStatus }
      });
    });
    return { success: true };
  } catch (e) {
    return { success: false, error: e };
  }
}

/**
 * تسجيل حدث في سجل الرقابة (Append-only Audit Log)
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
 * نقل مستند إلى سلة المحذوفات كعملية ذرية (Atomic Transaction)
 * يضمن الحذف فقط في حال نجاح النسخ الاحتياطي وتوثيق الرقابة
 */
export async function moveToTrash(db: Firestore, docRef: DocumentReference, entityType: string, actor: {uid: string, name: string}, reason: string = '') {
  try {
    await runTransaction(db, async (transaction) => {
      const snap = await transaction.get(docRef);
      if (!snap.exists()) return;

      const originalData = snap.data();
      const originalPath = docRef.path;
      
      // 1. إنشاء مرجع للمستند الجديد في السلة (Firestore Auto ID)
      const trashRef = doc(collection(db, 'trash'));
      
      // 2. كتابة البيانات في السلة
      transaction.set(trashRef, {
        originalData,
        originalPath,
        entityType,
        deletedBy: actor.uid,
        deletedByName: actor.name,
        deletedAt: serverTimestamp(),
        reason
      });

      // 3. توثيق العملية في سجل الرقابة (عبر تفعيل الحدث)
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

      // 4. حذف الأصل بشكل قطعي
      transaction.delete(docRef);
    });
  } catch (error: any) {
    console.error("Atomic Move to Trash Failed:", error);
    throw new Error(error.code === 'unavailable' ? 'NETWORK_ERROR' : 'TRANSACTION_ERROR');
  }
}

/**
 * إرسال تنبيه بالخطأ بناءً على نوعه
 */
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
  } else if (error.code === 'unavailable' || error.message?.includes('network')) {
    // يمكن تفعيل قناة بث لأخطاء الشبكة هنا في المستقبل
    console.warn("Wissal Connection Warning:", error.message);
  }
}

/**
 * Initiates a setDoc operation for a document reference.
 */
export function setDocumentNonBlocking(docRef: DocumentReference, data: any, options: SetOptions) {
  setDoc(docRef, data, options).catch(error => {
    handleGenericError(error, docRef.path, options && 'merge' in options ? 'update' : 'create', data);
  });
}

/**
 * Initiates an addDoc operation for a collection reference.
 */
export function addDocumentNonBlocking(colRef: CollectionReference, data: any) {
  const promise = addDoc(colRef, data)
    .catch(error => {
      handleGenericError(error, colRef.path, 'create', data);
      throw error; // السماح للواجهة بالتقاط الخطأ
    });
  return promise;
}

/**
 * Initiates an updateDoc operation for a document reference.
 */
export function updateDocumentNonBlocking(docRef: DocumentReference, data: any) {
  updateDoc(docRef, data)
    .catch(error => {
      handleGenericError(error, docRef.path, 'update', data);
    });
}

/**
 * Initiates a deleteDoc operation for a document reference (Permanent).
 */
export function deleteDocumentNonBlocking(docRef: DocumentReference) {
  deleteDoc(docRef)
    .catch(error => {
      handleGenericError(error, docRef.path, 'delete');
    });
}
