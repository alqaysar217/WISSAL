
'use client';

import { useERP } from '@/context/erp-context';
import { Loader2 } from 'lucide-react';
import { AdminDashboardView } from './_components/dashboard/views/admin-view';
import { ManagerDashboardView } from './_components/dashboard/views/manager-view';
import { StaffDashboardView } from './_components/dashboard/views/staff-view';

/**
 * لوحة التحكم الرئيسية - بوابة التوجيه الذكي حسب الدور
 */
export default function ERPDashboard() {
  const { userProfile, isProfileLoading } = useERP();

  if (isProfileLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] opacity-40">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  // التوجيه حسب الدور الوظيفي
  const role = userProfile?.role;
  const isGeneralManager = role === 'ADMIN' || role === 'TOP_MANAGEMENT' || !!userProfile?.isDeveloper;
  const isDeptManager = role === 'MANAGER';

  if (isGeneralManager) {
    return <AdminDashboardView />;
  }

  if (isDeptManager) {
    return <ManagerDashboardView />;
  }

  // الافتراضي: واجهة الموظف الفني
  return <StaffDashboardView />;
}
