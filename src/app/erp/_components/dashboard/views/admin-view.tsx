'use client';

import { useERP } from '@/context/erp-context';
import { KPISummary } from '../kpi-summary';
import { VolumeTrend } from '../volume-trend';
import { DistributionAnalysis } from '../distribution-analysis';
import { PerformanceAnalysis } from '../performance-analysis';
import { SmartInsight } from '../smart-insight';
import { ChannelDistribution } from '../channel-distribution';
import { DepartmentWorkload } from '../department-workload';

/**
 * واجهة الإدارة العليا - رؤية شاملة وتحليلات كبرى محدثة
 */
export function AdminDashboardView() {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700 pb-10 relative">
      <div className="absolute top-[-5%] left-[-5%] w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="flex flex-col gap-1 relative z-10">
        <div className="flex items-center gap-3">
           <div className="w-2 h-8 bg-premium-gradient rounded-full" />
           <h1 className="text-3xl font-black tracking-tight text-foreground uppercase">
             {t('dashboard')} (الإدارة العامة)
           </h1>
        </div>
        <p className="text-muted-foreground text-xs font-bold uppercase tracking-[0.2em] opacity-60 px-5">
          مراقبة الأداء المؤسسي والنمو التشغيلي للبنك
        </p>
      </div>

      {/* 1. ملخص المؤشرات الرئيسية */}
      <div className="relative z-10">
        <KPISummary />
      </div>

      {/* 2. تحليلات النمو وحجم العمل */}
      <div className="relative z-10">
        <VolumeTrend />
      </div>

      {/* 3. شبكة التحليلات التفصيلية */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
         {/* القنوات: واتساب، اتصال، تطبيق، فرع */}
         <ChannelDistribution />
         
         {/* الأقسام: من أين تأتي المشاكل أكثر؟ */}
         <DepartmentWorkload />
      </div>

      {/* 4. توزيع الحالات وأداء الفريق */}
      <div className="grid grid-cols-1 gap-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <DistributionAnalysis />
           <PerformanceAnalysis />
        </div>
      </div>

      {/* 5. الرؤى الذكية */}
      <div className="relative z-10">
        <SmartInsight />
      </div>
    </div>
  );
}
