
'use client';

import { BottomNav } from '@/components/wissal/BottomNav';
import { Header } from '@/components/wissal/Header';
import { CustomerProvider, useCustomer } from '@/context/customer-context';
import { ShieldAlert, LogOut, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { cn } from '@/lib/utils';

function BannedGuard({ children }: { children: React.ReactNode }) {
  const { userProfile, isProfileLoading, t, lang } = useCustomer();
  const router = useRouter();
  const auth = useAuth();
  const isRtl = lang === 'ar';

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
      router.push('/login');
    }
  };

  if (isProfileLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 text-center p-6">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-xs font-bold animate-pulse uppercase tracking-widest opacity-50">تحميل البيانات...</p>
      </div>
    );
  }

  // إذا كان الحساب محظوراً، نمنع الوصول تماماً ونعرض شاشة الحظر
  if (userProfile?.status === 'inactive') {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-8 text-center gap-8 animate-in fade-in duration-700">
        <div className="w-24 h-24 bg-destructive/10 rounded-full flex items-center justify-center shadow-2xl animate-bounce">
          <ShieldAlert className="w-12 h-12 text-destructive" />
        </div>
        
        <div className="space-y-3">
          <h1 className="text-2xl font-black text-foreground tracking-tight">
            {t('banned_account_title')}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto font-medium">
            {t('banned_account_desc')}
          </p>
        </div>

        <div className="w-full max-w-xs space-y-3">
           <div className="p-4 bg-muted/30 rounded-xl border border-border/50 text-[11px] font-bold text-muted-foreground flex gap-3 items-start text-right rtl:text-right ltr:text-left">
              <ShieldAlert className="w-5 h-5 text-destructive shrink-0" />
              <span>هذا الإجراء ناتج عن مخالفة سياسات البنك أو بطلب إداري لحماية حسابك. يرجى زيارة أقرب فرع.</span>
           </div>
           
           <Button 
             onClick={handleLogout}
             variant="outline"
             className="w-full h-14 rounded-xl border-destructive/20 text-destructive font-black gap-2 hover:bg-destructive/5 transition-all"
           >
              <LogOut className={cn("w-5 h-5", isRtl ? "" : "rotate-180")} /> تسجيل الخروج
           </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default function CustomerLayout({
  children,
}: { children: React.ReactNode }) {
  return (
    <CustomerProvider>
      <div className="mobile-container min-h-screen flex flex-col bg-background transition-colors duration-500 overflow-hidden relative">
        <BannedGuard>
          {/* الخلفية السداسية العالمية */}
          <div className="bg-hex-pattern" />
          
          {/* وهج ديكوري */}
          <div className="absolute top-[-10%] left-[-10%] w-[300px] h-[300px] bg-primary/5 rounded-full blur-[80px] pointer-events-none" />
          <div className="absolute bottom-[10%] right-[-5%] w-[250px] h-[250px] bg-primary/5 rounded-full blur-[80px] pointer-events-none" />

          <Header />
          <main className="flex-1 w-full overflow-x-hidden relative z-10">
            {children}
          </main>
          <BottomNav />
        </BannedGuard>
      </div>
    </CustomerProvider>
  );
}
