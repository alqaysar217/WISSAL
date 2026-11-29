'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';

/**
 * Splash Screen / Initial Redirect
 */
export default function SplashPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      // Always redirect to login first in a real scenario
      router.push('/login');
    }, 2500);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-premium-gradient text-white p-6 overflow-hidden relative">
      <div className="z-10 flex flex-col items-center gap-8 animate-in fade-in zoom-in duration-1000">
        <div className="w-64 h-32 flex items-center justify-center relative p-4">
          <div className="relative w-full h-full">
            <Image
              src={placeholderImages.appLogo.src}
              alt="Wissal Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">وصال – WISSAL</h2>
          <p className="text-white/40 font-medium tracking-[0.2em] text-[10px] uppercase">نظام إدارة الشكاوى والاستفسارات</p>
        </div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] -z-0" />
      
      <div className="absolute bottom-16 flex flex-col items-center gap-3">
        <p className="text-[11px] text-white/30 font-bold tracking-widest">بنك بن دول</p>
        <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden">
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
