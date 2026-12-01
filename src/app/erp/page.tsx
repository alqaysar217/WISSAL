
'use client';

import { useERP } from '@/context/erp-context';
import { KPISummary } from './_components/dashboard/kpi-summary';
import { VolumeTrend } from './_components/dashboard/volume-trend';
import { DistributionAnalysis } from './_components/dashboard/distribution-analysis';
import { PerformanceAnalysis } from './_components/dashboard/performance-analysis';
import { SmartInsight } from './_components/dashboard/smart-insight';

export default function ERPDashboard() {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700 pb-10 relative">
      {/* Decorative Glows */}
      <div className="absolute top-[-5%] left-[-5%] w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      
      {/* 1. Page Header */}
      <div className="flex flex-col gap-1 relative z-10">
        <div className="flex items-center gap-3">
           <div className="w-2 h-8 bg-premium-gradient rounded-full" />
           <h1 className="text-3xl font-black tracking-tight text-foreground uppercase">
             {t('dashboard')}
           </h1>
        </div>
        <p className="text-muted-foreground text-xs font-bold uppercase tracking-[0.2em] opacity-60 px-5">
          {t('reports_desc' as any) || "Operational Insights & Analytics Engine"}
        </p>
      </div>

      {/* 2. KPI Summary Cards */}
      <div className="relative z-10">
        <KPISummary />
      </div>

      {/* 3. Main Data Grid */}
      <div className="grid grid-cols-1 gap-8 relative z-10">
        {/* Monthly Volume Trend Chart (Full Width) */}
        <VolumeTrend />

        {/* Analysis Row */}
        <div className="grid grid-cols-1 gap-8">
           <DistributionAnalysis />
           <PerformanceAnalysis />
        </div>
      </div>

      {/* 4. Smart Monitoring Insight */}
      <div className="relative z-10">
        <SmartInsight />
      </div>

      {/* Footer Info */}
      <div className="text-center pt-10 border-t border-border/30 opacity-30 relative z-10">
         <p className="text-[10px] font-black uppercase tracking-widest">Wissal ERP System • Central Command</p>
      </div>
    </div>
  );
}
