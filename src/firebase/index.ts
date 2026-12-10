
'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';

/**
 * تهيئة مستقرة لبيئة Firebase Studio.
 * إجبار النظام على Long Polling لحل مشاكل الشبكة net::ERR_QUIC_PROTOCOL_ERROR
 * تنقية الكونسول من طلبات 403 Forbidden عبر منع استكشاف App Hosting.
 */
export function initializeFirebase() {
  let firebaseApp: FirebaseApp;
  
  if (!getApps().length) {
    firebaseApp = initializeApp(firebaseConfig);
  } else {
    firebaseApp = getApp();
  }

  // حل جذري لأخطاء الشبكة 403 و QUIC في بيئة Studio
  const firestore = initializeFirestore(firebaseApp, {
    experimentalForceLongPolling: true,
    experimentalAutoDetectLongPolling: false,
    ignoreUndefinedProperties: true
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
