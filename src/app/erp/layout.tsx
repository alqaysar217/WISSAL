'use client';

import { Sidebar } from '@/components/erp/Sidebar';
import { Header } from '@/components/erp/Header';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { ERPProvider, useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

function ERPLayoutContent({ children }: { children: React.ReactNode }) {
  const { lang, theme, userProfile, isProfileLoading } = useERP();
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLoginPage = pathname === '/erp/login';

  // حماية المسارات
  useEffect(() => {
    if (mounted && !isProfileLoading && !isLoginPage) {
      if (!userProfile) {
        router.push('/erp/login');
      } else if (userProfile.role === 'CUSTOMER') {
        router.push('/customer');
      }
    }
  }, [mounted, isProfileLoading, userProfile, pathname, router, isLoginPage]);

  // انتظار التحميل الأولي
  if (!mounted || (isProfileLoading && !isLoginPage)) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-xs font-bold animate-pulse uppercase tracking-widest opacity-50">تجهيز بيئة العمل...</p>
      </div>
    );
  }

  // إذا كنا في صفحة الدخول، لا نحتاج للتحقق من الملف الشخصي هنا
  if (isLoginPage) {
    return <div className={cn(theme === 'dark' ? 'dark' : '')}>{children}</div>;
  }

  // منع الرندرة لغير الموظفين
  if (!userProfile || userProfile.role === 'CUSTOMER') {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center gap-6">
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center">
          <ShieldAlert className="w-10 h-10 text-destructive" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-black">دخول غير مصرح</h2>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">هذا النظام مخصص للموظفين فقط.</p>
        </div>
        <Button onClick={() => window.location.href = '/customer'} className="bg-primary px-8 rounded-xl font-bold">تطبيق العميل</Button>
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
            <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.03] dark:opacity-[0.07] transition-opacity duration-500" 
              style={{ 
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='${theme === 'dark' ? '%233b82f6' : '%230c46b1'}' stroke-width='1'/%3E%3C/svg%3E")`,
                backgroundSize: '52px 45px'
              }} 
            />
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
