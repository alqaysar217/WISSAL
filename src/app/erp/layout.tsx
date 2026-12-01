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

  // مراقبة الدخول والصلاحيات
  useEffect(() => {
    if (mounted && !isProfileLoading && !isLoginPage) {
      if (!userProfile) {
        router.replace('/erp/login');
      }
    }
  }, [mounted, isProfileLoading, userProfile, pathname, router, isLoginPage]);

  // حالة التحميل الأولية - نستخدم كود موحد تماماً لمنع أخطاء الـ Hydration
  if (!mounted || isProfileLoading) {
    if (isLoginPage) return <div className="w-full h-full">{children}</div>;
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 text-center p-6">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-xs font-bold animate-pulse uppercase tracking-widest opacity-50">تجهيز بيئة العمل...</p>
      </div>
    );
  }

  // منع ظهور المحتوى الإداري للعملاء
  if (userProfile?.role === 'CUSTOMER' && !isLoginPage) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center gap-6">
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center shadow-xl">
          <ShieldAlert className="w-10 h-10 text-destructive" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-black text-foreground">دخول غير مصرح</h2>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            عذراً، حسابك مسجل بصفة "عميل". لوحة التحكم مخصصة حصراً لطاقم عمل البنك.
          </p>
        </div>
        <div className="flex flex-col gap-2 w-full max-w-xs">
          <Button 
            onClick={() => window.location.href = '/customer'} 
            className="bg-primary text-white px-8 h-12 rounded-xl font-bold shadow-lg shadow-primary/20"
          >
            العودة لتطبيق العميل
          </Button>
          <Button 
            variant="ghost"
            onClick={() => window.location.href = '/erp/login'} 
            className="text-muted-foreground font-bold h-10"
          >
            تسجيل الخروج والتبديل
          </Button>
        </div>
      </div>
    );
  }
  
  if (isLoginPage) {
    return <div className="w-full h-full">{children}</div>;
  }

  // إذا لم يكن هناك مستخدم، لا تظهر شيء (سيتم التوجيه عبر useEffect)
  if (!userProfile) return null;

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
