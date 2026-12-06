'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Send, AlertCircle, CheckCircle2, RefreshCcw, Key } from 'lucide-react';
import { bankingInquiry } from '@/ai/flows/banking-inquiry';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function AITestPage() {
  const [input, setInput] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTest = async () => {
    if (!input.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);
    setResponse('');

    try {
      const result = await bankingInquiry({ 
        message: input,
        history: [] 
      });
      
      if (result.response.includes('[خطأ تقني حقيقي للتشخيص]')) {
        setError(result.response);
      } else {
        setResponse(result.response);
      }
    } catch (e: any) {
      setError(`فشل كلي في الوصول لـ Server Action: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-8 min-h-screen bg-slate-50" dir="rtl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-primary">مختبر وصال (Gemma Diagnostic)</h1>
        <Link href="/customer">
          <Button variant="ghost" size="sm" className="font-bold text-xs">العودة للرئيسية</Button>
        </Link>
      </div>

      <Card className="border-none shadow-2xl rounded-2xl overflow-hidden">
        <CardHeader className="bg-primary text-white p-6">
          <CardTitle className="text-base flex items-center gap-2">
            <RefreshCcw className={cn("w-5 h-5", isLoading && "animate-spin")} />
            اختبار استجابة جيما (Gemma)
          </CardTitle>
          <p className="text-white/70 text-xs mt-1">يتم تنقية مفتاح الـ API برمجياً قبل كل طلب لضمان القبول.</p>
        </CardHeader>
        <CardContent className="p-8 space-y-6">
          <div className="space-y-2">
             <label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                <Send className="w-3 h-3" /> أدخل رسالة تجريبية (مثلاً: ما هو البنك؟)
             </label>
             <div className="flex gap-2">
                <Input 
                  value={input} 
                  onChange={(e) => setInput(e.target.value)} 
                  placeholder="اكتب هنا..."
                  className="h-12 font-bold bg-muted/20 border-primary/10 rounded-xl"
                  onKeyDown={(e) => e.key === 'Enter' && handleTest()}
                />
                <Button 
                  onClick={handleTest} 
                  disabled={isLoading || !input.trim()}
                  className="h-12 w-14 bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-95"
                >
                  {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : <Send className="w-5 h-5 rotate-180" />}
                </Button>
             </div>
          </div>

          {error && (
            <div className="p-5 bg-red-50 border-2 border-red-100 rounded-2xl text-red-700 text-sm flex gap-4 items-start animate-in zoom-in-95">
              <AlertCircle className="w-6 h-6 shrink-0 mt-1" />
              <div className="space-y-2 overflow-hidden">
                <p className="font-black">فشل الموديل في الرد (API Rejected):</p>
                <div className="p-3 bg-white/80 rounded-lg font-mono text-[11px] break-all border border-red-200 shadow-inner">
                  {error}
                </div>
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-[10px] text-amber-800 font-bold leading-relaxed">
                   <p className="flex items-center gap-2 mb-1"><Key className="w-3 h-3" /> نصيحة تقنية:</p>
                   إذا استمر خطأ "API key not valid" رغم التنظيف البرمجي، فيرجى التأكد من أن مفتاح الـ API في إعدادات البيئة (Secrets) لا يحتوي على مسافات زائدة أو علامات تنصيص يدوية، وأنه مفعل لخدمة "Generative Language API".
                </div>
              </div>
            </div>
          )}

          {response && (
            <div className="p-5 bg-green-50 border-2 border-green-100 rounded-2xl text-green-800 text-sm space-y-4 animate-in slide-in-from-bottom-2">
              <div className="flex items-center gap-2 font-black">
                <CheckCircle2 className="w-5 h-5" /> استجابة ناجحة من جيما:
              </div>
              <div className="p-4 bg-white rounded-xl border border-green-200 shadow-sm leading-relaxed font-bold text-foreground">
                {response}
              </div>
              <p className="text-[10px] opacity-60">ملاحظة: هذا الرد يؤكد أن المفتاح والنموذج والصلاحيات تعمل جميعاً بشكل سليم.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="p-6 bg-blue-50 border border-blue-100 rounded-2xl space-y-3 shadow-sm">
        <h3 className="text-xs font-black text-blue-800 uppercase tracking-widest flex items-center gap-2">
           <Loader2 className="w-3 h-3" /> حالة البيئة الحالية:
        </h3>
        <div className="grid grid-cols-2 gap-4 text-[10px] font-bold text-blue-600/70">
           <div className="bg-white/50 p-2 rounded-md">الموديل: gemma-2-9b-it</div>
           <div className="bg-white/50 p-2 rounded-md">المزود: Google AI SDK</div>
           <div className="bg-white/50 p-2 rounded-md">الصلاحيات: مفتوحة (Full Access)</div>
           <div className="bg-white/50 p-2 rounded-md">التنظيف: عدواني (Regex Clean)</div>
        </div>
      </div>
    </div>
  );
}
