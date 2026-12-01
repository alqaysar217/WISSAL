'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  User, 
  Moon, 
  Languages, 
  Bell, 
  Info, 
  LogOut, 
  ChevronLeft,
  Sun,
  Monitor,
  Phone
} from 'lucide-react';
import { useCustomer } from '@/context/customer-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

export default function Profile() {
  const router = useRouter();
  const { lang, setLang, theme, setTheme, t, userProfile } = useCustomer();
  const isRtl = lang === 'ar';

  const toggleMode = () => {
    if (theme === 'light') setTheme('dark');
    else if (theme === 'dark') setTheme('auto');
    else setTheme('light');
  };

  const getModeLabel = () => {
    if (theme === 'light') return t('light_mode');
    if (theme === 'dark') return t('dark_mode');
    return t('auto' as any);
  };

  return (
    <div className="flex flex-col gap-6 p-4 pb-20 animate-in fade-in duration-500 relative min-h-full overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.04]" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
            backgroundSize: '52px 45px'
          }} 
        />
      </div>

      <div className="relative z-10 flex flex-col gap-6">
        {/* Profile Header */}
        <div className="relative p-5 flex items-center gap-5 overflow-hidden rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/20 min-h-[120px]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-md -translate-y-1/2 translate-x-1/2 blur-2xl" />
          
          <div className="relative z-10 shrink-0">
            <Avatar className="w-20 h-20 border-2 border-white/30 shadow-2xl rounded-md overflow-hidden">
              <AvatarImage src={userProfile?.photoURL || ""} />
              <AvatarFallback className="bg-white/10 backdrop-blur-md text-2xl font-bold">
                {userProfile?.name?.charAt(0) || <User className="w-9 h-9" />}
              </AvatarFallback>
            </Avatar>
          </div>

          <div className={cn("relative z-10 flex flex-col gap-2 flex-1 min-w-0", isRtl ? "text-right" : "text-left")}>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-white/50" />
                  <h2 className="text-lg font-bold tracking-tight truncate leading-tight">
                      {userProfile?.name || t('customer')}
                  </h2>
              </div>
              <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-white/50" />
                  <p className="text-[12px] text-white/80 font-medium ltr opacity-80 tracking-wider">
                      {userProfile?.phone || '...'}
                  </p>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Menu List */}
        <div className="flex flex-col gap-3">
          
          {/* Personal Info */}
          <Link href="/customer/profile/edit">
            <Card className="border-none shadow-sm hover:shadow-md bg-white/80 dark:bg-card/80 backdrop-blur-sm transition-all cursor-pointer group active:scale-[0.99] rounded-md overflow-hidden border border-primary/5">
              <CardContent className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/10">
                    <User className="w-4.5 h-4.5" />
                  </div>
                  <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
                    <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                      {t('customer_accounts' as any)}
                    </span>
                    <span className="text-[11px] text-muted-foreground">{isRtl ? 'تحديث اسمك ومعلومات التواصل' : 'Update your name and info'}</span>
                  </div>
                </div>
                <ChevronLeft className={cn("w-4 h-4 text-muted-foreground/30 group-hover:text-primary transition-all", !isRtl && "rotate-180")} />
              </CardContent>
            </Card>
          </Link>

          {/* App Mode */}
          <Card className="border-none shadow-sm bg-white/80 dark:bg-card/80 backdrop-blur-sm rounded-md overflow-hidden border border-primary/5">
            <CardContent className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/10">
                  {theme === 'dark' ? <Moon className="w-4.5 h-4.5" /> : <Sun className="w-4.5 h-4.5" />}
                </div>
                <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
                  <span className="text-sm font-bold text-foreground">{t('app_theme')}</span>
                  <span className="text-[11px] text-muted-foreground">{t('app_theme_desc')}</span>
                </div>
              </div>
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={toggleMode}
                className="h-9 gap-2 rounded-md bg-secondary/80 hover:bg-secondary text-[11px] font-bold border border-primary/5 px-3"
              >
                {theme === 'light' && <Sun className="w-3.5 h-3.5 text-orange-500" />}
                {theme === 'dark' && <Moon className="w-3.5 h-3.5 text-primary" />}
                {theme === 'auto' && <Monitor className="w-3.5 h-3.5 text-muted-foreground" />}
                {getModeLabel()}
              </Button>
            </CardContent>
          </Card>

          {/* Language */}
          <Card className="border-none shadow-sm bg-white/80 dark:bg-card/80 backdrop-blur-sm rounded-md overflow-hidden border border-primary/5">
            <CardContent className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/10">
                  <Languages className="w-4.5 h-4.5" />
                </div>
                <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
                  <span className="text-sm font-bold text-foreground">{t('language')}</span>
                  <span className="text-[11px] text-muted-foreground">Ar / En</span>
                </div>
              </div>
              <div className="flex bg-secondary/50 p-1 rounded-md border border-primary/5">
                <button 
                  onClick={() => setLang('ar')}
                  className={cn(
                    "w-10 h-8 flex items-center justify-center text-[11px] font-bold rounded-md transition-all",
                    lang === 'ar' ? "bg-white dark:bg-primary dark:text-white shadow-sm text-primary" : "text-muted-foreground"
                  )}
                >
                  Ar
                </button>
                <button 
                  onClick={() => setLang('en')}
                  className={cn(
                    "w-10 h-8 flex items-center justify-center text-[11px] font-bold rounded-md transition-all",
                    lang === 'en' ? "bg-white dark:bg-primary dark:text-white shadow-sm text-primary" : "text-muted-foreground"
                  )}
                >
                  En
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Notifications Toggle */}
          <Card className="border-none shadow-sm bg-white/80 dark:bg-card/80 backdrop-blur-sm rounded-md overflow-hidden border border-primary/5">
            <CardContent className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/10">
                  <Bell className="w-4.5 h-4.5" />
                </div>
                <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
                  <span className="text-sm font-bold text-foreground">{t('app_users' as any)}</span>
                  <span className="text-[11px] text-muted-foreground">{isRtl ? 'إدارة الإشعارات والرسائل' : 'Manage notifications'}</span>
                </div>
              </div>
              <Switch defaultChecked />
            </CardContent>
          </Card>

          {/* About */}
          <Link href="/customer/profile/about">
            <Card className="border-none shadow-sm hover:shadow-md bg-white/80 dark:bg-card/80 backdrop-blur-sm transition-all cursor-pointer group active:scale-[0.99] rounded-md overflow-hidden border border-primary/5">
              <CardContent className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/10">
                    <Info className="w-4.5 h-4.5" />
                  </div>
                  <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
                    <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                      {isRtl ? 'عن التطبيق' : 'About App'}
                    </span>
                    <span className="text-[11px] text-muted-foreground">{isRtl ? 'معلومات عن منصة وصال' : 'Wissal platform info'}</span>
                  </div>
                </div>
                <ChevronLeft className={cn("w-4 h-4 text-muted-foreground/30 group-hover:text-primary transition-all", !isRtl && "rotate-180")} />
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Logout Action */}
        <Button 
          variant="outline" 
          onClick={() => router.push('/login')}
          className="text-destructive font-bold gap-2 h-14 rounded-md hover:bg-destructive/5 hover:text-destructive mt-4 border border-destructive/20 bg-white/80 dark:bg-card/80 backdrop-blur-sm shadow-sm"
        >
          <LogOut className="w-5 h-5" /> {t('logout')}
        </Button>

        <div className="text-center pt-8 space-y-1">
          <p className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase">
            {isRtl ? 'وصال – بنك بن دول' : 'Wissal - Bin Dowal Bank'}
          </p>
          <p className="text-[9px] text-muted-foreground/60">
            {isRtl ? 'إصدار 1.0.0 | جميع الحقوق محفوظة © 2026' : 'v1.0.0 | All Rights Reserved © 2026'}
          </p>
        </div>
      </div>
    </div>
  );
}
