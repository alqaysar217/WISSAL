'use client';

import { useERP } from '@/context/erp-context';
import { KPISummary } from './_components/dashboard/kpi-summary';
import { VolumeTrend } from './_components/dashboard/volume-trend';
import { DistributionAnalysis } from './_components/dashboard/distribution-analysis';
import { PerformanceAnalysis } from './_components/dashboard/performance-analysis';
import { SmartInsight } from './_components/dashboard/smart-insight';

export default function ERPDashboard() {
  const { t } = useERP();

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700 pb-10">
      {/* 1. Page Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-black tracking-tight text-foreground uppercase">
          {t('dashboard')}
        </h1>
        <p className="text-muted-foreground text-xs font-medium uppercase tracking-widest opacity-70">
          {t('reports_desc')}
        </p>
      </div>

      {/* 2. KPI Summary Cards */}
      <KPISummary />

      {/* 3. Monthly Volume Trend Chart (Full Width) */}
      <VolumeTrend />

      {/* 4. Distribution Analysis (Pie & Bar) */}
      <DistributionAnalysis />

      {/* 5. Performance Analysis (Dept & Staff) */}
      <PerformanceAnalysis />

      {/* 6. Smart Monitoring Insight */}
      <SmartInsight />
    </div>
  );
}
