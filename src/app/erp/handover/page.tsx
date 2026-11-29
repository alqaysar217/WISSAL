
'use client';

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
  History
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';

export default function HandoverManagement() {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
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
        <Button className="bg-premium-gradient border-none font-bold gap-2 h-11 px-6 shadow-lg shadow-primary/20">
          <Send className="w-5 h-5" /> إنشاء تقرير تسليم جديد
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Active Handover Card */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-xl relative overflow-hidden bg-white dark:bg-card">
            <div className="absolute top-0 left-0 w-full h-1 bg-premium-gradient" />
            <CardHeader className="pb-4 border-b">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                   <CardTitle className="text-lg font-black">{t('handover_report')}</CardTitle>
                   <CardDescription className="text-xs">الوردية الصباحية ⬅ الوردية المسائية</CardDescription>
                </div>
                <Badge className="bg-orange-500 text-white border-none text-[9px] font-black">بانتظار تأكيد الاستلام</Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <div className="p-4 bg-muted/30 rounded-xl space-y-2">
                  <span className="text-[10px] font-black text-muted-foreground uppercase">{t('outgoing_staff')}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs">أ</div>
                    <span className="text-sm font-bold">أحمد المطور</span>
                  </div>
                </div>
                <div className="p-4 bg-muted/30 rounded-xl space-y-2">
                  <span className="text-[10px] font-black text-muted-foreground uppercase">{t('incoming_staff')}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-xs">س</div>
                    <span className="text-sm font-bold">سارة محمد</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase flex items-center gap-2 text-primary">
                  <AlertTriangle className="w-4 h-4 text-orange-500" /> البلاغات الحرجة المسلّمة (3)
                </h3>
                <div className="space-y-3">
                   {[1, 2, 3].map((i) => (
                     <div key={i} className="flex items-center justify-between p-3 border rounded-md bg-slate-50/50 hover:bg-slate-50 transition-colors">
                        <div className="flex flex-col gap-1">
                           <span className="text-[11px] font-black text-primary">WD-2023-884{i}</span>
                           <span className="text-[10px] text-muted-foreground">احتيال مالي - بانتظار رد قسم الأمن</span>
                        </div>
                        <Badge variant="outline" className="text-[9px] font-bold">عاجل</Badge>
                     </div>
                   ))}
                </div>
              </div>

              <div className="pt-6 border-t flex justify-end gap-3">
                 <Button variant="ghost" className="text-xs font-black">{t('cancel')}</Button>
                 <Button className="bg-green-600 hover:bg-green-700 text-white border-none font-bold gap-2 px-8 h-12 shadow-lg shadow-green-500/20">
                   <ClipboardCheck className="w-5 h-5" /> {t('confirm_receipt')}
                 </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: History & Stats */}
        <div className="space-y-6">
          <Card className="border-none shadow-sm">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                 <History className="w-4 h-4 text-primary" /> سجل التسليمات السابقة
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
               {[1, 2, 3].map((i) => (
                 <div key={i} className="p-4 border-b last:border-0 hover:bg-muted/30 transition-colors cursor-pointer group">
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-[10px] font-black text-muted-foreground">أمس، 04:00 م</span>
                       <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                    </div>
                    <p className="text-xs font-bold leading-tight">سارة محمد ⬅ عمر المختار</p>
                    <p className="text-[10px] text-muted-foreground mt-1">تم تسليم ٨ شكاوى بنجاح</p>
                 </div>
               ))}
            </CardContent>
          </Card>

          <Card className="bg-premium-gradient border-none text-white overflow-hidden relative">
            <CardContent className="p-6 relative z-10">
               <div className="flex flex-col gap-4">
                  <div className="p-3 bg-white/10 rounded-xl w-fit"><FileText className="w-6 h-6" /></div>
                  <div className="space-y-1">
                     <p className="text-2xl font-black">98.5%</p>
                     <p className="text-[10px] font-bold uppercase opacity-70">جودة تسليم الورديات</p>
                  </div>
                  <p className="text-[9px] leading-relaxed opacity-60">يتم قياس جودة التسليم بناءً على اكتمال البيانات وعدم ضياع أي بلاغ عند تبديل المناوبة.</p>
               </div>
            </CardContent>
            <div className="absolute top-0 right-0 w-32 h-full bg-white/5 skew-x-[-20deg] translate-x-16" />
          </Card>
        </div>
      </div>
    </div>
  );
}
