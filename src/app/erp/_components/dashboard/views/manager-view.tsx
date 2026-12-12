'use client';

import { useERP } from '@/context/erp-context';
import { KPISummary } from '../kpi-summary';
import { PerformanceAnalysis } from '../performance-analysis';
import { CurrentStaff } from '../current-staff';
import { SecurityAlerts } from '../security-alerts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Activity } from 'lucide-react';
import { DistributionAnalysis } from '../distribution-analysis';

/**
 * واجهة مدير القسم المحدثة - رؤية حقيقية 100% تعتمد على بيانات Firestore
 */
export function ManagerDashboardView() {
  const { lang, userProfile, getDeptName } = useERP();
  const isRtl = lang === 'ar';

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700 pb-10">
      {/* هيدر ترحيبي مخصص بالقسم */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl font-black tracking-tight text-foreground uppercase">
                {isRtl ? `لوحة تحكم: ${getDeptName(userProfile?.department)}` : `Dashboard: ${getDeptName(userProfile?.department)}`}
              </h1>
              <p className="text-muted-foreground text-xs font-medium uppercase tracking-tighter opacity-70">
                {isRtl ? 'متابعة أداء الموظفين ومعالجة البلاغات الحرجة للقسم' : 'Monitor staff performance and critical department tickets'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ملخص إحصائيات القسم (KPIs) - حقيقية */}
      <KPISummary />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* المحتوى التحليلي الرئيسي (يسار) */}
        <div className="lg:col-span-8 space-y-8">
           {/* تحليل أداء الموظفين الحقيقيين في القسم */}
           <PerformanceAnalysis />
           {/* تحليل توزيع القنوات والحالات للقسم */}
           <DistributionAnalysis />
        </div>

        {/* أدوات المراقبة اللحظية (يمين) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
           {/* حالة طاقم العمل المتصل وضغط عملهم الحالي */}
           <CurrentStaff />
           
           {/* البلاغات الحرجة التي تتطلب تدخل المدير فوراً */}
           <SecurityAlerts />
           
           <Card className="bg-primary/5 border-primary/10 border-none shadow-sm rounded-xl overflow-hidden relative">
             <div className="absolute top-0 right-0 w-20 h-20 bg-primary/5 rounded-full blur-3xl" />
             <CardHeader className="pb-2 border-b bg-primary/5">
               <CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 tracking-widest text-primary">
                 <Activity className="w-4 h-4" /> {isRtl ? 'توجيهات الوردية' : 'Shift Guidance'}
               </CardTitle>
             </CardHeader>
             <CardContent className="pt-4">
               <p className="text-[11px] text-muted-foreground leading-relaxed font-bold">
                 {isRtl 
                  ? 'يرجى مراجعة "البلاغات المتأخرة" وتوجيه الموظفين لاستكمال إجراءات "تسليم الوردية" قبل نهاية الفترة الحالية لضمان رضا العملاء.'
                  : "Please review 'Delayed Tickets' and guide staff to complete 'Shift Handover' protocols before the period ends to ensure customer satisfaction."}
               </p>
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
