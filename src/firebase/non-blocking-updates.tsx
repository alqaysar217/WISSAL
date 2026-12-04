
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
  Firestore
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import {FirestorePermissionError} from '@/firebase/errors';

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
