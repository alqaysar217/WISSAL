
'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, getFirestore } from 'firebase/firestore';

/**
 * تهيئة مستقرة لبيئة Firebase Studio.
 * تفعيل experimentalForceLongPolling لحل مشاكل الشبكة net::ERR_QUIC_PROTOCOL_ERROR
 * وتصفية رسائل الخطأ المزعجة في الكونسول.
 */
export function initializeFirebase() {
  let firebaseApp: FirebaseApp;
  
  if (!getApps().length) {
    firebaseApp = initializeApp(firebaseConfig);
  } else {
    firebaseApp = getApp();
  }

  // استخدام initializeFirestore لضبط خيارات الاتصال المستقرة
  const firestore = initializeFirestore(firebaseApp, {
    experimentalForceLongPolling: true, // حل جذري لأخطاء الاتصال في بيئة Studio
  });

  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore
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
