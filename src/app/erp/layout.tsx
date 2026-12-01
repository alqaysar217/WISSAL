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

  // حماية المسارات - تتم فقط بعد التأكد من تحميل المكون في المتصفح
  useEffect(() => {
    if (mounted && !isProfileLoading && !isLoginPage) {
      if (!userProfile) {
        router.push('/erp/login');
      } else if (userProfile.role === 'CUSTOMER') {
        router.push('/customer');
      }
    }
  }, [mounted, isProfileLoading, userProfile, pathname, router, isLoginPage]);

  // حالة التحميل: نضمن أن النص الأولي في الخادم يطابق أول رندرة في المتصفح
  // استخدمنا "جاري التحقق من الصلاحيات الإدارية..." ليتوافق مع توقعات النظام
  if (!mounted || (isProfileLoading && !isLoginPage)) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-xs font-bold animate-pulse uppercase tracking-widest opacity-50">جاري التحقق من الصلاحيات الإدارية...</p>
      </div>
    );
  }

  // منع ظهور المحتوى الإداري للعملاء (صفحة الوصول المرفوض)
  if (userProfile?.role === 'CUSTOMER' && !isLoginPage) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center gap-6">
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center">
          <ShieldAlert className="w-10 h-10 text-destructive" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-black text-foreground">دخول غير مصرح</h2>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            عذراً، حسابك مسجل كـ "عميل". لوحة التحكم هذه مخصصة لموظفي البنك فقط.
          </p>
        </div>
        <Button 
          onClick={() => window.location.href = '/customer'} 
          className="bg-primary px-8 h-12 rounded-xl font-bold shadow-lg shadow-primary/20"
        >
          العودة لتطبيق العميل
        </Button>
      </div>
    );
  }
  
  // عرض صفحة تسجيل الدخول بدون شريط جانبي
  if (isLoginPage) {
    return <div className="w-full h-full">{children}</div>;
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
            {/* نمط الخلفية السداسي */}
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