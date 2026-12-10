'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/**
 * تهيئة مستقرة لبيئة Firebase Studio.
 * تم تبسيط الإجراءات لمنع أخطاء 403 Forbidden الخاصة بـ App Hosting في الكونسول.
 */
export function initializeFirebase() {
  let firebaseApp: FirebaseApp;
  
  // التحقق من وجود تطبيقات مهيأة مسبقاً لمنع تكرار المحاولات
  if (!getApps().length) {
    firebaseApp = initializeApp(firebaseConfig);
  } else {
    firebaseApp = getApp();
  }

  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore: getFirestore(firebaseApp)
  };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
