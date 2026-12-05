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
  doc,
  increment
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
        // إعادة تصقير العداد إذا بدأت سنة جديدة (اختياري حسب سياسة البنك)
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

    // تنسيق الرقم: WD-2026-0001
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
      if (data.assignedTo) {
        throw "Already assigned to another staff!";
      }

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
        descriptionAr: `تم استلام البلاغ للمباشرة في العمل عليه (نظام المعاملات)`,
        descriptionEn: `Taking ownership (Transaction Verified)`,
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
      const sfDoc = await transaction.get(complaintRef);
      const data = sfDoc.data();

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
 * Initiates a setDoc operation for a document reference.
 */
export function setDocumentNonBlocking(docRef: DocumentReference, data: any, options: SetOptions) {
  setDoc(docRef, data, options).catch(error => {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: docRef.path,
        operation: 'write',
        requestResourceData: data,
      })
    )
  })
}

/**
 * Initiates an addDoc operation for a collection reference.
 */
export function addDocumentNonBlocking(colRef: CollectionReference, data: any) {
  const promise = addDoc(colRef, data)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: colRef.path,
          operation: 'create',
          requestResourceData: data,
        })
      )
    });
  return promise;
}

/**
 * Initiates an updateDoc operation for a document reference.
 */
export function updateDocumentNonBlocking(docRef: DocumentReference, data: any) {
  updateDoc(docRef, data)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data,
        })
      )
    });
}

/**
 * Logs an administrative action to the audit log.
 */
export function logAuditAction(
  db: Firestore, 
  actor: { uid: string, name: string }, 
  action: string, 
  type: string, 
  target: string, 
  severity: 'low' | 'medium' | 'high' | 'critical'
) {
  addDoc(collection(db, 'auditLogs'), {
    actorId: actor.uid,
    actorName: actor.name,
    action,
    type,
    target,
    severity,
    createdAt: serverTimestamp()
  }).catch(err => {
    console.error("Audit Logging Failed:", err);
  });
}

/**
 * Moves a document to the trash collection instead of permanent deletion.
 */
export async function moveToTrash(db: Firestore, docRef: DocumentReference, entityType: string, actor: {uid: string, name: string}, reason: string = '') {
  try {
    const snap = await getDoc(docRef);
    if (!snap.exists()) return;

    const originalData = snap.data();
    const originalPath = docRef.path;

    await addDoc(collection(db, 'trash'), {
      originalData,
      originalPath,
      entityType,
      deletedBy: actor.uid,
      deletedByName: actor.name,
      deletedAt: serverTimestamp(),
      reason
    });

    // Log the deletion action
    logAuditAction(db, actor, `نقل عنصر لسلة المحذوفات (${entityType})`, 'DELETE_ITEM', originalPath, 'medium');

    await deleteDoc(docRef);
  } catch (error) {
    console.error("Move to Trash Error:", error);
  }
}

/**
 * Initiates a deleteDoc operation for a document reference (Permanent).
 */
export function deleteDocumentNonBlocking(docRef: DocumentReference) {
  deleteDoc(docRef)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        })
      )
    });
}
