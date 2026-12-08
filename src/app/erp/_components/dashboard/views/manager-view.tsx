
'use client';

import { useERP } from '@/context/erp-context';
import { KPISummary } from '../kpi-summary';
import { PerformanceAnalysis } from '../performance-analysis';
import { CurrentStaff } from '../current-staff';
import { SecurityAlerts } from '../security-alerts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users, Timer, Activity } from 'lucide-react';
import { DistributionAnalysis } from '../distribution-analysis';

/**
 * واجهة مدير القسم - تركيز على كفاءة الفريق وتوزيع الأحمال
 */
export function ManagerDashboardView() {
  const { t, lang, userProfile, getDeptName } = useERP();
  const isRtl = lang === 'ar';

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <Building2 className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-black tracking-tight text-foreground uppercase">
              لوحة تحكم قسم {getDeptName(userProfile?.department)}
            </h1>
          </div>
          <p className="text-muted-foreground text-xs font-medium px-9">
            متابعة الموظفين، الحالات العاجلة، وكفاءة معالجة البلاغات في قسمك
          </p>
        </div>
      </div>

      {/* ملخص أداء القسم */}
      <KPISummary />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
           {/* تحليل الأحمال داخل القسم */}
           <PerformanceAnalysis />
           <DistributionAnalysis />
        </div>

        <div className="flex flex-col gap-6">
           {/* الموظفين النشطين في القسم حالياً */}
           <CurrentStaff />
           {/* تنبيهات SLA خاصة بالقسم */}
           <SecurityAlerts />
           
           <Card className="bg-primary/5 border-primary/10 border-none shadow-sm rounded-xl">
             <CardHeader className="pb-2">
               <CardTitle className="text-xs font-black uppercase flex items-center gap-2">
                 <Activity className="w-4 h-4" /> بروتوكول الوردية
               </CardTitle>
             </CardHeader>
             <CardContent>
               <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
                 {isRtl 
                  ? "يُرجى التأكد من استكمال كافة "تقارير تسليم الوردية" من قبل موظفي قسمك قبل نهاية الفترة الحالية لضمان استمرارية الخدمة."
                  : "Please ensure all 'Shift Handovers' are completed by your staff before current shift ends."}
               </p>
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
