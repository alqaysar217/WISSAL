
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
      // Simulate checking session and redirecting to customer home
      router.push('/customer');
    }, 2500);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-premium-gradient text-white p-6 overflow-hidden relative">
      <div className="z-10 flex flex-col items-center gap-6 animate-in fade-in zoom-in duration-1000">
        <div className="w-64 h-32 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-2xl border border-white/20 relative p-4">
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
        <div className="text-center">
          <p className="text-white/60 font-light tracking-widest text-sm uppercase">نظام إدارة الشكاوى والاستفسارات</p>
        </div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px] -z-0" />
      
      <div className="absolute bottom-12 flex flex-col items-center gap-2 animate-pulse">
        <p className="text-xs text-white/40 font-medium">بنك بن دول</p>
        <div className="w-12 h-0.5 bg-white/20 rounded-full overflow-hidden">
          <div className="w-full h-full bg-white/60 animate-[loading_2s_ease-in-out_infinite]" />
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
