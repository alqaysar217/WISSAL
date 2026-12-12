'use client';

import { useState, useEffect } from 'react';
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
  Phone,
  ChevronRight,
  Loader2,
  ShieldCheck
} from 'lucide-react';
import { useCustomer } from '@/context/customer-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { useAuth, useFirestore } from '@/firebase';
import { signOut } from 'firebase/auth';
import { collection, query, where, getDocs, updateDoc, doc, serverTimestamp } from 'firebase/firestore';

export default function Profile() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { lang, setLang, theme, setTheme, t, userProfile, isProfileLoading } = useCustomer();
  const [mounted, setMounted] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const isRtl = lang === 'ar';

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleMode = () => {
    if (theme === 'light') setTheme('dark');
    else if (theme === 'dark') setTheme('auto');
    else setTheme('light');
  };

  const getModeLabel = () => {
    if (theme === 'light') return t('light_mode');
    if (theme === 'dark') return t('dark_mode');
    return t('auto');
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    
    try {
      // 1. التحويل الفوري لمنع أي محاولة جلب بيانات لاحقة أثناء خروج الـ Auth
      router.replace('/login');

      if (auth && firestore && userProfile) {
        // إغلاق الجلسة في الخلفية
        const sessionsRef = collection(firestore, 'loginSessions');
        const q = query(
          sessionsRef, 
          where('staffId', '==', userProfile.uid), 
          where('status', '==', 'active')
        );
        const querySnapshot = await getDocs(q).catch(() => null);
        
        if (querySnapshot) {
          for (const sessionDoc of querySnapshot.docs) {
            updateDoc(doc(firestore, 'loginSessions', sessionDoc.id), {
              logoutTime: serverTimestamp(),
              status: 'completed'
            }).catch(() => null);
          }
        }

        // 2. تسجيل الخروج الفعلي من Firebase Auth
        await signOut(auth);
      }
    } catch (error) {
      console.error("Logout Error:", error);
      router.replace('/login');
    }
  };

  if (!mounted || isProfileLoading || isLoggingOut) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 opacity-40">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-[10px] font-black uppercase tracking-widest">
          {isLoggingOut ? (isRtl ? 'جاري تسجيل الخروج الآمن...' : 'Signing out safely...') : (isRtl ? 'جاري التحميل...' : 'Loading Profile...')}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-4 pb-24 animate-in fade-in duration-500 relative min-h-full bg-background transition-colors">
      <div className="bg-hex-pattern" />
      
      <div className="relative z-10 flex flex-col gap-6">
        {/* Profile Header */}
        <div className="relative p-5 flex items-center gap-5 overflow-hidden rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/20 min-h-[120px]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-md -translate-y-1/2 translate-x-1/2 blur-2xl" />
          
          <div className="relative z-10 shrink-0">
            <div className="relative">
              {/* تصغير حجم الـ Avatar قليلاً للأناقة من w-20 إلى w-16 */}
              <Avatar className="w-16 h-16 border-2 border-white/30 shadow-2xl rounded-md overflow-hidden bg-white/10">
                <AvatarImage src={userProfile?.photoURL || undefined} className="object-cover" />
                <AvatarFallback className="bg-white/10 backdrop-blur-md text-xl font-bold">
                  {userProfile?.name?.charAt(0) || <User className="w-7 h-7" />}
                </AvatarFallback>
              </Avatar>
              {userProfile?.verified && (
                <div className={cn(
                  "absolute -bottom-1 p-0.5 bg-blue-500 rounded-md shadow-lg z-20 border-2 border-[#122244]",
                  isRtl ? "-left-1" : "-right-1"
                )}>
                  <ShieldCheck className="w-3 h-3 text-white shadow-sm" />
                </div>
              )}
            </div>
          </div>

          <div className={cn("relative z-10 flex flex-col gap-1.5 flex-1 min-w-0", isRtl ? "text-right" : "text-left")}>
            <div className="space-y-1">
              <div className={cn("flex items-center gap-2", !isRtl && "flex-row-reverse")}>
                  <User className="w-3.5 h-3.5 text-white/50" />
                  <div className="flex items-center gap-2 overflow-hidden">
                    <h2 className="text-base font-bold tracking-tight truncate leading-tight">
                        {userProfile?.name || t('home')}
                    </h2>
                  </div>
              </div>
              <div className={cn("flex items-center gap-2", !isRtl && "flex-row-reverse")}>
                  <Phone className="w-3 h-3 text-white/50" />
                  <p className="text-[11px] text-white/80 font-medium ltr opacity-80 tracking-wider">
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
            <Card className="border-none shadow-sm hover:shadow-md bg-card/80 backdrop-blur-sm transition-all cursor-pointer group active:scale-[0.99] rounded-md overflow-hidden border border-primary/5">
              <CardContent className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/10">
                    <User className="w-4.5 h-4.5" />
                  </div>
                  <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
                    <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                      {t('edit_profile')}
                    </span>
                    <span className="text-[11px] text-muted-foreground">{t('customer_accounts_desc')}</span>
                  </div>
                </div>
                {isRtl ? <ChevronLeft className="w-4 h-4 text-muted-foreground/30" /> : <ChevronRight className="w-4 h-4 text-muted-foreground/30" />}
              </CardContent>
            </Card>
          </Link>

          {/* App Mode */}
          <Card className="border-none shadow-sm bg-card/80 backdrop-blur-sm rounded-md overflow-hidden border border-primary/5">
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
                className="h-9 gap-2 rounded-md bg-secondary/80 hover:bg-secondary text-[11px] font-black border border-primary/5 px-3"
              >
                {theme === 'light' && <Sun className="w-3.5 h-3.5 text-orange-500" />}
                {theme === 'dark' && <Moon className="w-3.5 h-3.5 text-primary" />}
                {theme === 'auto' && <Monitor className="w-3.5 h-3.5 text-muted-foreground" />}
                {getModeLabel()}
              </Button>
            </CardContent>
          </Card>

          {/* Language */}
          <Card className="border-none shadow-sm bg-card/80 backdrop-blur-sm rounded-md overflow-hidden border border-primary/5">
            <CardContent className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/10">
                  <Languages className="w-4.5 h-4.5" />
                </div>
                <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
                  <span className="text-sm font-bold text-foreground">{t('language')}</span>
                  <span className="text-[11px] text-muted-foreground">{t('language_sub')}</span>
                </div>
              </div>
              <div className="flex bg-secondary/50 p-1 rounded-md border border-primary/5">
                <button 
                  onClick={() => setLang('ar')}
                  className={cn(
                    "w-10 h-8 flex items-center justify-center text-[11px] font-black rounded-md transition-all",
                    lang === 'ar' ? "bg-white dark:bg-primary dark:text-white shadow-sm text-primary" : "text-muted-foreground"
                  )}
                >
                  Ar
                </button>
                <button 
                  onClick={() => setLang('en')}
                  className={cn(
                    "w-10 h-8 flex items-center justify-center text-[11px] font-black rounded-md transition-all",
                    lang === 'en' ? "bg-white dark:bg-primary dark:text-white shadow-sm text-primary" : "text-muted-foreground"
                  )}
                >
                  En
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Notifications Toggle */}
          <Card className="border-none shadow-sm bg-card/80 backdrop-blur-sm rounded-md overflow-hidden border border-primary/5">
            <CardContent className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/10">
                  <Bell className="w-4.5 h-4.5" />
                </div>
                <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
                  <span className="text-sm font-bold text-foreground">{t('notifications_title')}</span>
                  <span className="text-[11px] text-muted-foreground">{t('manage_notif_desc')}</span>
                </div>
              </div>
              <Switch defaultChecked />
            </CardContent>
          </Card>

          {/* About */}
          <Link href="/customer/profile/about">
            <Card className="border-none shadow-sm hover:shadow-md bg-card/80 backdrop-blur-sm transition-all cursor-pointer group active:scale-[0.99] rounded-md overflow-hidden border border-primary/5">
              <CardContent className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/10">
                    <Info className="w-4.5 h-4.5" />
                  </div>
                  <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
                    <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                      {t('about_app')}
                    </span>
                    <span className="text-[11px] text-muted-foreground">{t('about_app_desc')}</span>
                  </div>
                </div>
                {isRtl ? <ChevronLeft className="w-4 h-4 text-muted-foreground/30" /> : <ChevronRight className="w-4 h-4 text-muted-foreground/30" />}
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Logout Action */}
        <Button 
          variant="outline" 
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="text-destructive font-black gap-2 h-14 rounded-md hover:bg-destructive/5 hover:text-destructive mt-4 border border-destructive/20 bg-card/80 backdrop-blur-sm shadow-sm transition-all"
        >
          {isLoggingOut ? <Loader2 className="w-5 h-5 animate-spin" /> : <LogOut className={cn("w-5 h-5", !isRtl && "rotate-180")} />} 
          {t('logout')}
        </Button>

        <div className="text-center pt-8 space-y-1">
          <p className="text-[10px] text-muted-foreground font-black tracking-widest uppercase">
            {isRtl ? 'وصال – بنك بن دول' : 'Wissal - Bin Dowal Bank'}
          </p>
          <p className="text-[9px] text-muted-foreground/60 font-medium">
            {isRtl ? 'إصدار 1.0.0 | جميع الحقوق محفوظة © 2026' : 'v1.0.0 | All Rights Reserved © 2026'}
          </p>
        </div>
      </div>
    </div>
  );
}
