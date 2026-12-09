'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';
import { useUser, useFirestore } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';

/**
 * Splash Screen / Smart Initial Redirect
 * تقوم هذه الصفحة بالتحقق من حالة الجلسة وتوجيه المستخدم للواجهة المناسبة
 */
export default function SplashPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  useEffect(() => {
    if (isUserLoading) return;

    const checkAndRedirect = async () => {
      // إعطاء وقت بسيط لتأثيرات الحركة (Splash Effect)
      const delay = new Promise((resolve) => setTimeout(resolve, 2000));
      
      try {
        if (!user) {
          await delay;
          router.replace('/login');
          return;
        }

        // جلب رتبة المستخدم لتحديد الوجهة
        const userDoc = await getDoc(doc(firestore, 'users', user.uid));
        const userData = userDoc.data();
        
        await delay;
        if (userData?.role === 'CUSTOMER') {
          router.replace('/customer');
        } else if (userData?.role) {
          router.replace('/erp');
        } else {
          router.replace('/login');
        }
      } catch (e) {
        router.replace('/login');
      }
    };

    checkAndRedirect();
  }, [user, isUserLoading, router, firestore]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-premium-gradient text-white p-6 overflow-hidden relative">
      <div className="z-10 flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-1000">
        <div className="w-20 h-20 flex items-center justify-center relative p-1 bg-white rounded-md shadow-2xl overflow-hidden border border-white/20">
          <div className="relative w-full h-full">
            <Image
              src={placeholderImages.logo.src}
              alt="Wissal Logo"
              fill
              sizes="80px"
              className="object-contain"
              priority
            />
          </div>
        </div>
        <div className="text-center space-y-1">
          <h2 className="text-lg font-black tracking-tight uppercase">وصال – WISSAL</h2>
          <p className="text-white/40 font-bold tracking-[0.2em] text-[8px] uppercase">نظام إدارة الشكاوى والاستفسارات</p>
        </div>
      </div>
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] -z-0" />
      
      <div className="absolute bottom-12 flex flex-col items-center gap-3 w-full max-w-[160px]">
        <p className="text-[9px] text-white/30 font-black tracking-[0.2em] uppercase">بنك بن دول</p>
        <div className="w-full h-0.5 bg-white/10 rounded-full overflow-hidden">
          <div className="w-full h-full bg-primary animate-[loading_1.5s_ease-in-out_infinite]" />
        </div>
      </div>

      <style jsx>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </main>
  );
}
