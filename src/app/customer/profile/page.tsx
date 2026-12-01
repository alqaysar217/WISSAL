'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';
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
  Settings
} from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

export default function Profile() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();

  // States for interactive controls
  const [appMode, setAppMode] = useState<'light' | 'dark' | 'auto'>('light');
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    // Initial sync with document class
    const isDark = document.documentElement.classList.contains('dark');
    setAppMode(isDark ? 'dark' : 'light');
  }, []);

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile } = useDoc(userProfileRef);

  const toggleMode = () => {
    let nextMode: 'light' | 'dark' | 'auto' = 'light';
    if (appMode === 'light') nextMode = 'dark';
    else if (appMode === 'dark') nextMode = 'auto';
    else nextMode = 'light';

    setAppMode(nextMode);

    if (nextMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (nextMode === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      // Auto logic simplified
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
    }
  };

  const getModeLabel = () => {
    if (appMode === 'light') return 'وضع فاتح';
    if (appMode === 'dark') return 'وضع داكن';
    return 'تلقائي';
  };

  return (
    <div className="flex flex-col gap-6 p-4 pb-20 animate-in fade-in duration-500 relative min-h-full overflow-hidden">
      {/* Hexagonal Tech Background Pattern */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.04]" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
            backgroundSize: '52px 45px'
          }} 
        />
        <div className="absolute top-[-5%] left-[-10%] w-[300px] h-[300px] bg-primary/5 rounded-full blur-[80px]" />
        <div className="absolute bottom-[10%] right-[-5%] w-[250px] h-[250px] bg-primary/5 rounded-full blur-[80px]" />
      </div>

      <div className="relative z-10 flex flex-col gap-6">
        {/* Profile Header - Compact Horizontal */}
        <div className="relative p-5 flex items-center gap-5 overflow-hidden rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/20 min-h-[120px]">
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-md -translate-y-1/2 translate-x-1/2 blur-2xl" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/20 rounded-md translate-y-1/2 -translate-x-1/2 blur-xl opacity-50" />
          
          {/* Avatar Section */}
          <div className="relative z-10 shrink-0">
            <Avatar className="w-20 h-20 border-2 border-white/30 shadow-2xl rounded-md overflow-hidden">
              <AvatarImage src={profile?.photoURL || "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=200&h=200&fit=crop"} data-ai-hint="user profile avatar" />
              <AvatarFallback className="bg-white/10 backdrop-blur-md text-2xl font-bold">
                {profile?.name?.charAt(0) || <User className="w-9 h-9" />}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Text Info Section */}
          <div className="relative z-10 flex flex-col gap-2 flex-1 min-w-0 text-right">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-white/50" />
                  <h2 className="text-lg font-bold tracking-tight truncate leading-tight">
                      {profile?.name || 'عميل وصال'}
                  </h2>
              </div>
              <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-white/50" />
                  <p className="text-[12px] text-white/80 font-medium ltr opacity-80 tracking-wider">
                      {profile?.phone || '05XXXXXXXX'}
                  </p>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Menu List - Unified Radius */}
        <div className="flex flex-col gap-3">
          
          {/* Personal Info */}
          <Link href="/customer/profile/edit">
            <Card className="border-none shadow-sm hover:shadow-md bg-white/80 backdrop-blur-sm transition-all cursor-pointer group active:scale-[0.99] rounded-md overflow-hidden border border-primary/5">
              <CardContent className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/10">
                    <User className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex flex-col gap-0.5 text-right">
                    <span className="text-[14px] font-bold text-foreground group-hover:text-primary transition-colors">
                      المعلومات الشخصية
                    </span>
                    <span className="text-[11px] text-muted-foreground">تحديث اسمك ومعلومات التواصل</span>
                  </div>
                </div>
                <ChevronLeft className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary transition-all" />
              </CardContent>
            </Card>
          </Link>

          {/* App Mode */}
          <Card className="border-none shadow-sm bg-white/80 backdrop-blur-sm rounded-md overflow-hidden border border-primary/5">
            <CardContent className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/10">
                  <Moon className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col gap-0.5 text-right">
                  <span className="text-[14px] font-bold text-foreground">تغيير الوضع</span>
                  <span className="text-[11px] text-muted-foreground">الوضع الليلي / النهاري</span>
                </div>
              </div>
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={toggleMode}
                className="h-9 gap-2 rounded-md bg-secondary/80 hover:bg-secondary text-[11px] font-bold border border-primary/5 px-3"
              >
                {appMode === 'light' && <Sun className="w-3.5 h-3.5 text-orange-500" />}
                {appMode === 'dark' && <Moon className="w-3.5 h-3.5 text-primary" />}
                {appMode === 'auto' && <Monitor className="w-3.5 h-3.5 text-muted-foreground" />}
                {getModeLabel()}
              </Button>
            </CardContent>
          </Card>

          {/* Language */}
          <Card className="border-none shadow-sm bg-white/80 backdrop-blur-sm rounded-md overflow-hidden border border-primary/5">
            <CardContent className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/10">
                  <Languages className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col gap-0.5 text-right">
                  <span className="text-[14px] font-bold text-foreground">لغة التطبيق</span>
                  <span className="text-[11px] text-muted-foreground">Ar / En</span>
                </div>
              </div>
              <div className="flex bg-secondary/50 p-1 rounded-md border border-primary/5">
                <button 
                  onClick={() => setLanguage('ar')}
                  className={cn(
                    "w-10 h-8 flex items-center justify-center text-[11px] font-bold rounded-md transition-all",
                    language === 'ar' ? "bg-white shadow-sm text-primary" : "text-muted-foreground"
                  )}
                >
                  Ar
                </button>
                <button 
                  onClick={() => setLanguage('en')}
                  className={cn(
                    "w-10 h-8 flex items-center justify-center text-[11px] font-bold rounded-md transition-all",
                    language === 'en' ? "bg-white shadow-sm text-primary" : "text-muted-foreground"
                  )}
                >
                  En
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card className="border-none shadow-sm bg-white/80 backdrop-blur-sm rounded-md overflow-hidden border border-primary/5">
            <CardContent className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/10">
                  <Bell className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col gap-0.5 text-right">
                  <span className="text-[14px] font-bold text-foreground">تنبيهات التطبيق</span>
                  <span className="text-[11px] text-muted-foreground">إدارة الإشعارات والرسائل</span>
                </div>
              </div>
              <Switch 
                checked={notificationsEnabled} 
                onCheckedChange={setNotificationsEnabled}
                className="data-[state=checked]:bg-primary"
              />
            </CardContent>
          </Card>

          {/* About */}
          <Link href="/customer/profile/about">
            <Card className="border-none shadow-sm hover:shadow-md bg-white/80 backdrop-blur-sm transition-all cursor-pointer group active:scale-[0.99] rounded-md overflow-hidden border border-primary/5">
              <CardContent className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-md bg-premium-gradient text-white shadow-lg shadow-primary/10">
                    <Info className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex flex-col gap-0.5 text-right">
                    <span className="text-[14px] font-bold text-foreground group-hover:text-primary transition-colors">
                      عن التطبيق
                    </span>
                    <span className="text-[11px] text-muted-foreground">معلومات عن منصة وصال</span>
                  </div>
                </div>
                <ChevronLeft className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary transition-all" />
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Logout Action */}
        <Button 
          variant="outline" 
          onClick={() => router.push('/login')}
          className="text-destructive font-bold gap-2 h-14 rounded-md hover:bg-destructive/5 hover:text-destructive mt-4 border border-destructive/20 bg-white/80 backdrop-blur-sm shadow-sm"
        >
          <LogOut className="w-5 h-5" /> تسجيل الخروج من النظام
        </Button>

        <div className="text-center pt-8 space-y-1">
          <p className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase">
            وصال – بنك بن دول
          </p>
          <p className="text-[9px] text-muted-foreground/60">
            إصدار 1.0.0 | جميع الحقوق محفوظة © 2026
          </p>
        </div>
      </div>
    </div>
  );
}
