
'use client';

import { DashboardHeader } from './_components/dashboard/dashboard-header';
import { DashboardStats } from './_components/dashboard/dashboard-stats';
import { DepartmentChart } from './_components/dashboard/department-chart';
import { SecurityAlerts } from './_components/dashboard/security-alerts';
import { CurrentStaff } from './_components/dashboard/current-staff';

export default function ERPDashboard() {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-700 pb-8">
      {/* 1. Header Area */}
      <DashboardHeader />

      {/* 2. Compact Stats Area */}
      <DashboardStats />

      {/* 3. Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Load Distribution Chart */}
        <div className="lg:col-span-2">
          <DepartmentChart />
        </div>

        {/* Side Actions Area */}
        <div className="flex flex-col gap-6">
          <SecurityAlerts />
          <CurrentStaff />
        </div>
      </div>
    </div>
  );
}
