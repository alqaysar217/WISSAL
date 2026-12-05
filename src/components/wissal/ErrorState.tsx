'use client';

import { AlertTriangle, RefreshCcw, Home, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';

interface ErrorStateProps {
  error?: Error & { digest?: string };
  reset?: () => void;
  lang?: 'ar' | 'en';
}

export function ErrorState({ error, reset, lang = 'ar' }: ErrorStateProps) {
  const isRtl = lang === 'ar';

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center animate-in fade-in zoom-in-95 duration-500" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="relative w-24 h-24 mb-6 opacity-20 grayscale">
        <Image 
          src={placeholderImages.logo.src} 
          alt="Bin Dowal Bank" 
          fill 
          className="object-contain"
        />
      </div>

      <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mb-6 shadow-xl border border-destructive/20">
        <ShieldAlert className="w-10 h-10 text-destructive" />
      </div>

      <div className="space-y-3 max-w-sm mb-8">
        <h2 className="text-2xl font-black text-foreground tracking-tight leading-tight">
          {isRtl ? 'عذراً، حدث خطأ غير متوقع' : 'Oops, something went wrong'}
        </h2>
        <p className="text-sm text-muted-foreground font-medium leading-relaxed opacity-80">
          {isRtl 
            ? 'نعتذر عن هذا الخلل التقني. فريقنا يعمل حالياً على معالجة الأمر لضمان استمرارية الخدمة.' 
            : 'We apologize for this technical issue. Our team is currently working to resolve it.'}
        </p>
        {error?.digest && (
          <div className="p-2 bg-muted rounded-md border border-border/50 mt-4">
             <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
               Error ID: {error.digest}
             </p>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
        {reset && (
          <Button 
            onClick={() => reset()}
            className="flex-1 h-12 bg-premium-gradient border-none rounded-xl font-black gap-2 shadow-lg active:scale-95 transition-all text-white"
          >
            <RefreshCcw className="w-4 h-4" /> {isRtl ? 'إعادة المحاولة' : 'Try Again'}
          </Button>
        )}
        <Button 
          variant="outline"
          onClick={() => window.location.href = '/'}
          className="flex-1 h-12 rounded-xl border-border font-bold text-muted-foreground hover:bg-muted"
        >
          <Home className="w-4 h-4" /> {isRtl ? 'الرئيسية' : 'Home'}
        </Button>
      </div>

      <div className="mt-12 opacity-30">
        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground">
          Bin Dowal Bank • Technical Resilience Protocol
        </p>
      </div>
    </div>
  );
}
