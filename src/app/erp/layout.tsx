
'use client';

import { Sidebar } from '@/components/erp/Sidebar';
import { Header } from '@/components/erp/Header';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { ERPProvider, useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { useState, useEffect, useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2, ShieldAlert, ArrowRight, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';

function ERPLayoutContent({ children }: { children: React.ReactNode }) {
  const { lang, theme, userProfile, isProfileLoading, t, hasPermission } = useERP();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLoginPage = pathname === '/erp/login';

  // مراقبة الوصول وتوجيه المستخدمين غير المسجلين
  useEffect(() => {
    if (mounted && !isUserLoading && !isLoginPage) {
      if (!user) {
        router.replace('/erp/login');
      }
    }
  }, [mounted, isUserLoading, user, router, isLoginPage]);

  // مصفوفة حماية الواجهات
  const isAccessAllowed = useMemo(() => {
    if (isLoginPage || isUserLoading || isProfileLoading || !userProfile || userProfile.isDeveloper) return true;
    
    const permissionMap: Record<string, string> = {
      '/erp/complaints': 'all_complaints',
      '/erp/complaints/archived': 'archived_complaints',
      '/erp/complaints/my-ops': 'my_operations',
      '/erp/notifications': 'staff_notifications',
      '/erp/app-users/accounts': 'customer_accounts',
      '/erp/app-users/sessions': 'login_and_devices',
      '/erp/users': 'staff_team',
      '/erp/shifts': 'shifts',
      '/erp/management/departments': 'departments_mgmt',
      '/erp/management/sessions': 'staff_sessions',
      '/erp/reports/performance': 'staff_performance',
      '/erp/reports/compare': 'period_comparison',
      '/erp/settings/general': 'general_settings',
      '/erp/settings/knowledge': 'knowledge_base',
      '/erp/settings/notifications': 'notification_management',
      '/erp/settings/trash': 'trash_bin',
      '/erp/audit': 'audit_log',
      '/erp': 'dashboard',
    };

    const matchingKey = Object.keys(permissionMap)
      .sort((a, b) => b.length - a.length)
      .find(key => pathname === key || pathname.startsWith(key + '/'));

    if (matchingKey) {
      return hasPermission(permissionMap[matchingKey], 'v');
    }

    return true; 
  }, [pathname, userProfile, isUserLoading, isProfileLoading, isLoginPage, hasPermission]);

  // شاشة التحميل لمنع الوميض
  if (!mounted || isUserLoading || (user && isProfileLoading)) {
    if (isLoginPage) return <div className="w-full h-full">{children}</div>;
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 text-center p-6">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-xs font-bold animate-pulse uppercase tracking-widest opacity-50">
          جاري التحميل...
        </p>
      </div>
    );
  }

  if (isLoginPage) return <div className="w-full h-full">{children}</div>;
  if (!user) return null;

  // 1. التحقق من وجود ملف شخصي صالح للموظف (منع ghost users)
  if (!userProfile && !isProfileLoading && !isLoginPage) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center gap-6 animate-in fade-in duration-700">
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center shadow-xl border border-destructive/20">
          <ShieldAlert className="w-10 h-10 text-destructive" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-black text-foreground">{lang === 'ar' ? 'خطأ في التعرف على الموظف' : 'Staff Profile Missing'}</h2>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto font-medium">
            {lang === 'ar' 
              ? 'عذراً، لم نتمكن من العثور على سجل وظيفي لهذا الحساب. يرجى التواصل مع إدارة تقنية المعلومات.' 
              : 'Sorry, we couldn\'t find a staff profile for this account. Please contact IT management.'}
          </p>
        </div>
        <Button 
          onClick={() => signOut(auth!)} 
          variant="outline"
          className="h-12 border-border text-muted-foreground font-bold rounded-xl gap-2"
        >
          <LogOut className="w-4 h-4" /> {lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}
        </Button>
      </div>
    );
  }

  // 2. منع العملاء من دخول واجهة الموظفين
  if (userProfile?.role === 'CUSTOMER') {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center gap-6 animate-in fade-in duration-700">
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center shadow-xl">
          <ShieldAlert className="w-10 h-10 text-destructive" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-black text-foreground">{t('unauthorized_access_title')}</h2>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto font-medium">
            {t('unauthorized_customer_desc')}
          </p>
        </div>
        <div className="flex flex-col gap-2 w-full max-w-xs">
          <Button 
            onClick={() => window.location.href = '/customer'} 
            className="h-14 bg-premium-gradient border-none text-white px-8 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            {t('back_to_app')} <ArrowRight className={cn("w-4 h-4 ml-2", lang === 'ar' ? "rotate-180" : "")} />
          </Button>
        </div>
      </div>
    );
  }
  
  // 3. التحقق من صلاحية الوصول للواجهة المحددة
  if (!isAccessAllowed) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center gap-6 animate-in fade-in duration-700">
        <div className="w-20 h-20 bg-orange-500/10 rounded-full flex items-center justify-center shadow-xl border border-orange-500/20">
          <ShieldAlert className="w-10 h-10 text-orange-500" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-black text-foreground">{lang === 'ar' ? 'صلاحيات محدودة' : 'Restricted Access'}</h2>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto font-medium">
            {lang === 'ar' 
              ? 'عذراً، لا تملك صلاحية الوصول لهذه الواجهة. يرجى مراجعة مدير النظام لتحديث مصفوفة صلاحياتك.' 
              : 'Sorry, you do not have permission to view this interface. Please contact the administrator.'}
          </p>
        </div>
        <Button 
          onClick={() => router.replace('/erp')} 
          variant="outline"
          className="h-12 border-border text-muted-foreground font-bold rounded-xl"
        >
          {t('back_home_btn')}
        </Button>
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div 
        className={cn(
          "flex min-h-screen bg-background text-foreground w-full font-body transition-colors duration-500",
          theme === 'dark' ? 'dark' : ''
        )} 
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
      >
        <Sidebar />
        <SidebarInset className="flex-1 flex flex-col min-w-0 bg-transparent overflow-hidden h-screen">
          <Header />
          <main className="flex-1 overflow-y-auto relative p-4 lg:p-8 scroll-smooth">
            <div className="bg-hex-pattern opacity-[0.03] dark:opacity-[0.07]" />
            <div className="relative z-10 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

export default function ERPLayout({ children }: { children: React.ReactNode }) {
  return (
    <ERPProvider>
      <ERPLayoutContent>{children}</ERPLayoutContent>
    </ERPProvider>
  );
}
