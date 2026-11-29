'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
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
  ShieldCheck,
  Award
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

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile } = useDoc(userProfileRef);

  const toggleMode = () => {
    if (appMode === 'light') setAppMode('dark');
    else if (appMode === 'dark') setAppMode('auto');
    else setAppMode('light');
  };

  const getModeLabel = () => {
    if (appMode === 'light') return 'وضع فاتح';
    if (appMode === 'dark') return 'وضع داكن';
    return 'تلقائي';
  };

  return (
    <div className="flex flex-col gap-6 p-4 pb-12 animate-in fade-in duration-500">
      {/* Optimized Profile Header - Horizontal Layout */}
      <div className="relative p-5 flex items-center gap-5 overflow-hidden rounded-2xl bg-premium-gradient text-white mt-4 shadow-lg shadow-primary/20 min-h-[140px]">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-xl opacity-50" />
        
        {/* Avatar Section */}
        <div className="relative z-10 shrink-0">
          <div className="relative">
            <Avatar className="w-20 h-20 border-2 border-white/30 shadow-2xl">
              <AvatarImage src={profile?.photoURL || ""} />
              <AvatarFallback className="bg-white/10 backdrop-blur-md text-2xl font-bold">
                {profile?.name?.charAt(0) || <User className="w-9 h-9" />}
              </AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-0.5 -right-0.5 w-6 h-6 bg-green-500 border-2 border-primary rounded-full flex items-center justify-center shadow-lg">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            </div>
          </div>
        </div>

        {/* Text Info Section */}
        <div className="relative z-10 flex flex-col gap-1.5 flex-1 min-w-0 text-right">
          <div className="space-y-0.5">
            <h2 className="text-lg font-bold tracking-tight truncate leading-tight">
                {profile?.name || 'عميل وصال'}
            </h2>
            <p className="text-[11px] text-white/60 font-medium ltr opacity-80 tracking-wider">
                {profile?.phone || '05XXXXXXXX'}
            </p>
          </div>
          
          {/* Status Badges */}
          <div className="flex items-center gap-2 mt-1 justify-start flex-row-reverse">
              <div className="bg-white/10 px-2.5 py-1 rounded-lg text-[9px] font-bold border border-white/10 backdrop-blur-md flex items-center gap-1.5 whitespace-nowrap">
                  <ShieldCheck className="w-3 h-3 text-green-400" />
                  حساب موثق
              </div>
              <div className="bg-white/10 px-2.5 py-1 rounded-lg text-[9px] font-bold border border-white/10 backdrop-blur-md flex items-center gap-1.5 whitespace-nowrap">
                  <Award className="w-3 h-3 text-yellow-400" />
                  عضو متميز
              </div>
          </div>
        </div>
      </div>

      {/* Interactive Menu List */}
      <div className="flex flex-col gap-3">
        
        {/* Personal Info - Navigation */}
        <Link href="/customer/profile/edit">
          <Card className="border-none shadow-sm hover:shadow-md bg-white transition-all cursor-pointer group active:scale-[0.99] rounded-xl overflow-hidden">
            <CardContent className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-premium-gradient text-white shadow-lg shadow-primary/10">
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

        {/* App Mode - Direct Interaction */}
        <Card className="border-none shadow-sm bg-white rounded-xl overflow-hidden">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-premium-gradient text-white shadow-lg shadow-primary/10">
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
              className="h-9 gap-2 rounded-lg bg-secondary/80 hover:bg-secondary text-[11px] font-bold border border-primary/5 px-3"
            >
              {appMode === 'light' && <Sun className="w-3.5 h-3.5 text-orange-500" />}
              {appMode === 'dark' && <Moon className="w-3.5 h-3.5 text-primary" />}
              {appMode === 'auto' && <Monitor className="w-3.5 h-3.5 text-muted-foreground" />}
              {getModeLabel()}
            </Button>
          </CardContent>
        </Card>

        {/* Language - Direct Interaction */}
        <Card className="border-none shadow-sm bg-white rounded-xl overflow-hidden">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-premium-gradient text-white shadow-lg shadow-primary/10">
                <Languages className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col gap-0.5 text-right">
                <span className="text-[14px] font-bold text-foreground">لغة التطبيق</span>
                <span className="text-[11px] text-muted-foreground">Language / اللغة</span>
              </div>
            </div>
            <div className="flex bg-secondary/50 p-1 rounded-lg border border-primary/5">
              <button 
                onClick={() => setLanguage('ar')}
                className={cn(
                  "px-3.5 py-1.5 text-[11px] font-bold rounded-md transition-all",
                  language === 'ar' ? "bg-white shadow-sm text-primary" : "text-muted-foreground"
                )}
              >
                Ar
              </button>
              <button 
                onClick={() => setLanguage('en')}
                className={cn(
                  "px-3.5 py-1.5 text-[11px] font-bold rounded-md transition-all",
                  language === 'en' ? "bg-white shadow-sm text-primary" : "text-muted-foreground"
                )}
              >
                En
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Notifications - Direct Interaction */}
        <Card className="border-none shadow-sm bg-white rounded-xl overflow-hidden">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-premium-gradient text-white shadow-lg shadow-primary/10">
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

        {/* About - Navigation */}
        <Link href="/customer/profile/about">
          <Card className="border-none shadow-sm hover:shadow-md bg-white transition-all cursor-pointer group active:scale-[0.99] rounded-xl overflow-hidden">
            <CardContent className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-premium-gradient text-white shadow-lg shadow-primary/10">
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
        className="text-destructive font-bold gap-2 h-14 rounded-xl hover:bg-destructive/5 hover:text-destructive mt-4 border border-destructive/20 bg-white shadow-sm"
      >
        <LogOut className="w-5 h-5" /> تسجيل الخروج من النظام
      </Button>

      <div className="text-center pt-8 space-y-1">
        <p className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase">
          وصال – بنك بن دول
        </p>
        <p className="text-[9px] text-muted-foreground/60">
          إصدار 1.0.0 | جميع الحقوق محفوظة © 2023
        </p>
      </div>
    </div>
  );
}
