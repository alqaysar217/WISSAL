'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, getFirestore, Firestore } from 'firebase/firestore';

/**
 * تهيئة مستقرة لبيئة Firebase Studio.
 * تم تحصين الوظيفة لمنع أخطاء INTERNAL ASSERTION FAILED الناتجة عن إعادة التهيئة المتكررة.
 * إجبار النظام على Long Polling لحل مشاكل الشبكة net::ERR_QUIC_PROTOCOL_ERROR نهائياً.
 */
export function initializeFirebase() {
  let firebaseApp: FirebaseApp;
  
  if (!getApps().length) {
    firebaseApp = initializeApp(firebaseConfig);
  } else {
    firebaseApp = getApp();
  }

  // حل جذري لأخطاء INTERNAL ASSERTION FAILED: Unexpected state
  // نقوم بمحاولة التهيئة بالإعدادات الخاصة، وإذا فشلت (لأنها مهيأة مسبقاً) نقوم بجلب النسخة الحالية
  let firestore: Firestore;
  try {
    firestore = initializeFirestore(firebaseApp, {
      experimentalForceLongPolling: true,
      experimentalAutoDetectLongPolling: false,
      ignoreUndefinedProperties: true
    });
  } catch (e) {
    // إذا كانت الخدمة مهيأة بالفعل، نكتفي بجلبها دون إعادة الضبط
    firestore = getFirestore(firebaseApp);
  }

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
