'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AIDebugPage() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-6 text-center" dir="rtl">
      <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mb-6">
        <CheckCircle2 className="w-10 h-10 text-green-600" />
      </div>
      <h1 className="text-2xl font-black mb-2">تم تفعيل النظام بنجاح!</h1>
      <p className="text-muted-foreground text-sm max-w-xs mb-8">
        لقد اعتمدنا منطق الكشف الذكي عن المزود ونظام Fallback. يمكنك الآن استخدام "وصال الذكي" من الواجهة الرئيسية مباشرة.
      </p>
      <Button 
        onClick={() => router.push('/customer/ai')}
        className="bg-premium-gradient border-none px-8 h-12 font-black rounded-xl shadow-lg shadow-primary/20"
      >
        الذهاب إلى وصال الذكي <ArrowRight className="mr-2 w-4 h-4 rotate-180" />
      </Button>
    </div>
  );
}
