'use client';

import { DashboardHeader } from '../_components/dashboard/dashboard-header';
import { DashboardStats } from '../_components/dashboard/dashboard-stats';
import { SecurityAlerts } from '../_components/dashboard/security-alerts';
import { CurrentStaff } from '../_components/dashboard/current-staff';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LayoutGrid } from 'lucide-react';
import { useERP } from '@/context/erp-context';

/**
 * Reports Home: Now displays the Operational Overview (Shift status, alerts, etc.)
 */
export default function OperationalReports() {
  const { t } = useERP();

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700 pb-8">
      {/* 1. Header Area */}
      <DashboardHeader />

      {/* 2. Operations Summary KPIs */}
      <DashboardStats />

      {/* 3. Operational Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Operational Context */}
        <div className="lg:col-span-2 space-y-8">
           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
             <CardHeader className="bg-muted/10 border-b">
                <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                   <LayoutGrid className="w-4 h-4 text-primary" /> {t('dashboard_overview')}
                </CardTitle>
             </CardHeader>
             <CardContent className="p-8">
                <div className="flex flex-col items-center justify-center text-center gap-4 py-20 opacity-40">
                   <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                      <LayoutGrid className="w-10 h-10 text-primary" />
                   </div>
                   <div className="space-y-1">
                      <p className="text-sm font-black uppercase tracking-tight">{t('active_now')}</p>
                      <p className="text-xs font-medium max-w-xs">{t('welcome_msg')}</p>
                   </div>
                </div>
             </CardContent>
           </Card>
        </div>

        {/* Alerts and Staff Column */}
        <div className="flex flex-col gap-8">
          <SecurityAlerts />
          <CurrentStaff />
        </div>
      </div>
    </div>
  );
}
