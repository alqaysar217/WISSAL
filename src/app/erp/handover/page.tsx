'use client';

import { useState, useEffect } from 'react';
import { 
  BellRing, 
  ArrowLeftRight, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  UserPlus,
  ArrowRight,
  ClipboardCheck,
  Send,
  History,
  Clock,
  ArrowDownCircle,
  ShieldCheck,
  Loader2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

export default function HandoverManagement() {
  const { t, lang } = useERP();
  const [mounted, setMounted] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isRtl = lang === 'ar';

  const handleConfirm = () => {
    setIsConfirming(true);
    setTimeout(() => setIsConfirming(false), 2000);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-700 pb-10">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
            <ArrowLeftRight className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('handover')}</h1>
            <p className="text-muted-foreground text-xs font-medium">تسليم واستلام المسؤوليات والشكاوى المعلقة بين الورديات</p>
          </div>
        </div>
        <Button className="bg-premium-gradient border-none font-bold gap-2 h-11 px-6 shadow-lg shadow-primary/20 text-white">
          <Send className="w-5 h-5" /> إنشاء تقرير تسليم جديد
        </Button>
      </div>

      {/* Main Handover Status Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Active Handover Card */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="border-none shadow-xl relative overflow-hidden bg-white dark:bg-card rounded-2xl">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-premium-gradient" />
            <CardHeader className="pb-6 border-b bg-muted/10">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                   <CardTitle className="text-xl font-black">{t('handover_report')}</CardTitle>
                   <CardDescription className="text-xs font-bold text-primary flex items-center gap-1.5">
                     <Clock className="w-3.5 h-3.5" /> اليوم، 04:00 مساءً (توقيت التسليم)
                   </CardDescription>
                </div>
                <Badge className="bg-orange-500 text-white border-none text-[9px] font-black uppercase px-3 py-1.5 shadow-lg shadow-orange-500/20 animate-pulse">
                  {t('handover_status')}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-8 space-y-10">
              {/* Staff Transfer Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
                <div className="p-5 bg-muted/30 rounded-2xl border border-primary/5 space-y-3">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{t('outgoing_staff')}</span>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-premium-gradient text-white flex items-center justify-center font-black text-lg">أ</div>
                    <div className="flex flex-col">
                       <span className="text-sm font-black">أحمد المطور</span>
                       <span className="text-[10px] text-muted-foreground font-bold">{t('morning_shift')}</span>
                    </div>
                  </div>
                </div>
                
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:block z-10">
                   <div className="w-10 h-10 bg-card rounded-full shadow-lg border-4 border-muted/30 flex items-center justify-center text-primary">
                      <ArrowRight className={cn("w-5 h-5", isRtl ? "rotate-180" : "")} />
                   </div>
                </div>

                <div className="p-5 bg-blue-500/5 rounded-2xl border border-blue-500/10 space-y-3">
                  <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{t('incoming_staff')}</span>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-lg">س</div>
                    <div className="flex flex-col">
                       <span className="text-sm font-black">سارة محمد</span>
                       <span className="text-[10px] text-muted-foreground font-bold">{t('evening_shift')}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pending Items Summary */}
              <div className="space-y-4">
                <div className="flex justify-between items-center px-1">
                   <h3 className="text-xs font-black uppercase flex items-center gap-2 text-foreground">
                      <AlertTriangle className="w-4 h-4 text-orange-500" /> {t('pending_tasks')} (3)
                   </h3>
                   <span className="text-[10px] font-bold text-muted-foreground underline cursor-pointer">عرض سجل الشكاوى</span>
                </div>
                
                <div className="grid grid-cols-1 gap-3">
                   {[1, 2, 3].map((i) => (
                     <div key={i} className="flex items-center justify-between p-4 border rounded-xl bg-slate-50/30 hover:bg-slate-50 transition-all group">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-lg bg-white shadow-sm flex items-center justify-center text-primary font-bold text-xs border border-primary/5 group-hover:scale-105 transition-transform">
                              C-{i}02
                           </div>
                           <div className="flex flex-col gap-0.5">
                              <span className="text-[11px] font-black text-primary uppercase">WD-2023-884{i}</span>
                              <span className="text-[10px] text-muted-foreground font-medium">احتيال مالي - بانتظار رد قسم الأمن المصرفي</span>
                           </div>
                        </div>
                        <Badge variant="outline" className="text-[9px] font-black border-orange-200 bg-orange-50 text-orange-600">عاجل</Badge>
                     </div>
                   ))}
                </div>
              </div>

              {/* Confirmation Action */}
              <div className="pt-6 border-t flex flex-col md:flex-row items-center justify-between gap-4">
                 <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-green-600" />
                    <p className="text-[10px] text-muted-foreground font-medium max-w-xs leading-relaxed">بضغطك على تأكيد الاستلام، أنت تقر بتحمل مسؤولية البلاغات المذكورة أعلاه ومتابعتها وفقاً لسياسة البنك.</p>
                 </div>
                 <Button 
                   onClick={handleConfirm}
                   disabled={isConfirming}
                   className="w-full md:w-auto bg-green-600 hover:bg-green-700 text-white border-none font-bold gap-2 px-10 h-12 shadow-xl shadow-green-500/20 active:scale-95 transition-all"
                 >
                   {isConfirming ? <Loader2 className="w-5 h-5 animate-spin" /> : <><ClipboardCheck className="w-5 h-5" /> {t('confirm_receipt')}</>}
                 </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: History & Insights */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-card">
            <CardHeader className="pb-3 border-b bg-muted/20">
              <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                 <History className="w-4 h-4 text-primary" /> سجل عمليات التسليم
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
               {[1, 2, 3].map((i) => (
                 <div key={i} className="p-4 border-b last:border-0 hover:bg-muted/30 transition-colors cursor-pointer group">
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-[10px] font-black text-muted-foreground">أمس، 04:00 م</span>
                       <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                    </div>
                    <p className="text-xs font-bold leading-tight">سارة محمد <ArrowRight className={cn("inline-block w-3 h-3 mx-1", isRtl ? "rotate-180" : "")} /> عمر المختار</p>
                    <p className="text-[10px] text-muted-foreground mt-1.5 flex items-center gap-1.5">
                       <FileText className="w-3 h-3" /> تم تسليم ٨ شكاوى بنجاح
                    </p>
                 </div>
               ))}
               <Button variant="ghost" className="w-full h-10 text-[10px] font-black text-primary rounded-none hover:bg-primary/5">{lang === 'ar' ? 'عرض السجل الكامل' : 'View Full History'}</Button>
            </CardContent>
          </Card>

          <Card className="bg-premium-gradient border-none text-white overflow-hidden relative rounded-xl shadow-2xl">
            <CardContent className="p-6 relative z-10">
               <div className="flex flex-col gap-4">
                  <div className="p-3 bg-white/10 rounded-xl w-fit"><ShieldCheck className="w-6 h-6" /></div>
                  <div className="space-y-1">
                     <p className="text-2xl font-black">98.5%</p>
                     <p className="text-[10px] font-black uppercase opacity-70 tracking-widest">جودة تسليم المسؤوليات</p>
                  </div>
                  <div className="space-y-2">
                    <Progress value={98.5} className="h-1 bg-white/10 [&>div]:bg-white" />
                    <p className="text-[9px] leading-relaxed opacity-60 font-medium">يتم القياس بناءً على اكتمال الملاحظات وعدم وجود تعارضات أو فقدان بيانات عند تبديل الورديات.</p>
                  </div>
               </div>
            </CardContent>
            <div className="absolute top-0 right-0 w-32 h-full bg-white/5 skew-x-[-20deg] translate-x-16" />
          </Card>

          <Card className="border-none shadow-sm rounded-xl bg-card border border-border/50">
             <CardContent className="p-5 flex items-center gap-4">
                <div className="p-3 bg-orange-500/10 rounded-xl text-orange-600">
                   <ArrowDownCircle className="w-6 h-6" />
                </div>
                <div className="flex flex-col">
                   <span className="text-xs font-black">التسليمات المعلقة</span>
                   <span className="text-lg font-black font-mono">١</span>
                </div>
             </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
