'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Bug, Play, Terminal, ShieldCheck, AlertCircle } from 'lucide-react';
import { bankingInquiry } from '@/ai/flows/banking-inquiry';

export default function AIDebugPage() {
  const [testPrompt, setTestPrompt] = useState('مرحباً وصال، هل أنت جاهز للعمل؟');
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const runTest = async () => {
    setIsLoading(true);
    setResult(null);
    try {
      const response = await bankingInquiry({ message: testPrompt });
      setResult(response);
    } catch (e: any) {
      setResult({ error: e.message || "Unknown Connection Error" });
    } finally {
      setIsLoading(false);
    }
  };

  const isError = result && (result.error || (typeof result.response === 'string' && (result.response.includes('خطأ') || result.response.includes('عذراً'))));

  return (
    <div className="p-6 space-y-6 max-w-2xl mx-auto bg-slate-50 min-h-screen pb-24 text-right" dir="rtl">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-primary/10 rounded-lg text-primary">
          <Bug className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-black">مختبر وصال الذكي</h1>
          <p className="text-xs text-muted-foreground">فحص الاتصال بنموذج google/gemma-2-9b-it:free</p>
        </div>
      </div>

      <Card className="border-none shadow-xl rounded-xl overflow-hidden">
        <CardHeader className="bg-white border-b">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Play className="w-4 h-4 text-green-500" /> تشغيل اختبار الاتصال (Gemma Free)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-muted-foreground">نص السؤال التجريبي</label>
            <Input 
              value={testPrompt} 
              onChange={(e) => setTestPrompt(e.target.value)}
              className="h-12 font-bold bg-slate-50 text-right"
              placeholder="اكتب سؤالاً هنا..."
            />
          </div>
          <Button 
            onClick={runTest} 
            disabled={isLoading}
            className="w-full h-12 bg-premium-gradient border-none font-black shadow-lg"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'إرسال طلب الاختبار الآن'}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Card className={cn("border-none shadow-xl rounded-xl overflow-hidden text-white", isError ? "bg-red-950" : "bg-[#0a192f]")}>
          <CardHeader className="border-b border-white/10 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-black flex items-center gap-2">
              <Terminal className="w-4 h-4 text-primary" /> النتيجة المستلمة من الخادم
            </CardTitle>
            <span className={isError ? "text-red-400 text-[10px] font-bold" : "text-green-400 text-[10px] font-bold"}>
              {isError ? 'فشل / تنبيه' : 'نجاح'}
            </span>
          </CardHeader>
          <CardContent className="p-6">
            <div className="p-4 bg-black/30 rounded-lg border border-white/5 font-mono text-xs whitespace-pre-wrap leading-relaxed ltr text-left">
              {typeof result.response === 'string' ? result.response : JSON.stringify(result, null, 2)}
            </div>
            {!isError && result.response && (
              <p className="mt-4 text-[10px] text-green-400 font-bold flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5" /> تم استلام الرد بنجاح من النموذج المجاني.
              </p>
            )}
            {isError && (
              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-[10px] text-red-400 font-bold">
                <AlertCircle className="w-4 h-4" />
                يرجى مراجعة نص الرد أعلاه لتحديد سبب المشكلة (رصيد أو مفتاح).
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl">
        <p className="text-[10px] font-medium leading-relaxed text-muted-foreground italic">
          * ملاحظة: تم ضبط الاختبار لاستخدام النموذج المجاني تماماً <strong>google/gemma-2-9b-it:free</strong> لضمان العمل بدون الحاجة لشحن رصيد، مع اتباع نفس هيكل الكود الناجح لديك.
        </p>
      </div>
    </div>
  );
}

import { cn } from '@/lib/utils';
