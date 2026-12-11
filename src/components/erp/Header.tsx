'use client';

import { Bell, Sun, Moon, Languages, User, Mail, Phone, ShieldCheck, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useERP } from '@/context/erp-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, and, or } from 'firebase/firestore';

export function Header() {
  const { lang, setLang, theme, toggleTheme, userProfile, isProfileLoading, t, getDeptName, normalizeDept } = useERP();
  const { user } = useUser();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  const userDept = normalizeDept(userProfile?.department || '');

  // استعلام جلب التنبيهات غير المقروءة الموجهة للموظف (العامة لقسمه + الخاصة به)
  const unreadNotifQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid || isProfileLoading || !userProfile) return null;
    const base = collection(firestore, 'notifications');
    
    const staffConstraint = where('recipientType', '==', 'STAFF');
    const unreadConstraint = where('isRead', '==', false);

    // 1. الإدارة العليا ترى كافة تنبيهات الموظفين
    if (userProfile.role === 'ADMIN' || userProfile.role === 'TOP_MANAGEMENT' || userProfile.isDeveloper) {
      return query(base, and(staffConstraint, unreadConstraint));
    }
    
    // 2. مدير القسم يرى كافة تنبيهات قسمه
    if (userProfile.role === 'MANAGER' && userDept) {
      return query(base, and(staffConstraint, unreadConstraint, where('targetDepartment', '==', userDept)));
    }

    // 3. الموظف يرى تنبيهاته الخاصة + العامة لقسمه
    return query(base, and(
      staffConstraint, 
      unreadConstraint,
      or(
        where('userId', '==', user.uid),
        and(where('targetDepartment', '==', userDept), where('userId', '==', null))
      )
    ));
  }, [firestore, user?.uid, userDept, isProfileLoading, userProfile]);

  const { data: unreadNotifications } = useCollection(unreadNotifQuery);
  const unreadCount = unreadNotifications?.length || 0;

  // Fallback data
  const displayName = userProfile?.name || (isRtl ? 'جاري التحميل...' : 'Loading...');
  const displayRole = userProfile?.role ? t(userProfile.role.toLowerCase() as any) : '...';
  const displayDept = userProfile?.department ? getDeptName(userProfile.department) : '...';

  return (
    <header className="h-16 border-b bg-card/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-4 border-border/50 transition-colors duration-300 shrink-0">
      {/* Group 1: Sidebar Trigger */}
      <div className="flex items-center gap-4">
        <SidebarTrigger className="text-primary hover:bg-primary/5 h-10 w-10 rounded-md transition-colors" />
      </div>

      {/* Group 2: Utilities and Profile */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Language Switcher */}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} 
          className="h-9 w-9 rounded-md hover:bg-primary/5 transition-all text-muted-foreground hover:text-primary"
          title={lang === 'ar' ? 'Switch to English' : 'التحويل للعربية'}
        >
          <Languages className="w-4.5 h-4.5" />
        </Button>

        {/* Dark/Light Mode */}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleTheme} 
          className="h-9 w-9 rounded-md hover:bg-primary/5 transition-all text-muted-foreground hover:text-primary"
          title={theme === 'light' ? 'الوضع الداكن' : 'الوضع الفاتح'}
        >
          {theme === 'light' ? <Moon className="w-4.5 h-4.5" /> : <Sun className="w-4.5 h-4.5" />}
        </Button>

        {/* Notifications */}
        <Link href="/erp/notifications">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-md relative hover:bg-primary/5 transition-colors text-muted-foreground hover:text-primary">
            <Bell className="w-4.5 h-4.5" />
            {unreadCount > 0 && (
              <span className={cn(
                "absolute top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-black text-white shadow-sm ring-2 ring-card animate-in zoom-in duration-300",
                isRtl ? "right-1" : "left-1"
              )}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
            {unreadCount > 0 && (
               <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-destructive rounded-full border border-card shadow-sm animate-pulse" />
            )}
          </Button>
        </Link>

        <div className="h-6 w-px bg-border/50 mx-1 hidden sm:block" />

        {/* Profile Info */}
        <Dialog>
          <DialogTrigger asChild>
            <div className="flex items-center gap-3 cursor-pointer group hover:bg-primary/5 p-1.5 px-3 rounded-md transition-all">
              <div className={cn("flex flex-col hidden md:flex", isRtl ? "text-right" : "text-left")}>
                <span className="text-[11px] font-black text-foreground leading-tight uppercase group-hover:text-primary transition-colors">
                  {displayName}
                </span>
                <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter flex items-center gap-1">
                  {displayRole} <span className="opacity-30 mx-0.5">•</span> {displayDept}
                </span>
              </div>
              <Avatar className="w-10 h-10 rounded-md border-2 border-primary/10 shadow-sm transition-transform group-hover:scale-105">
                <AvatarImage src={userProfile?.photoURL || undefined} className="object-cover" />
                <AvatarFallback className="bg-premium-gradient text-white text-xs font-black">
                  {userProfile?.name?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
            </div>
          </DialogTrigger>
          <DialogContent className="max-w-md p-0 border-none shadow-2xl rounded-xl overflow-hidden bg-card">
            <div className="bg-premium-gradient p-8 text-white relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-md -translate-y-1/2 translate-x-1/2 blur-2xl" />
              <div className="flex flex-col items-center gap-4 relative z-10">
                <Avatar className="w-24 h-24 border-4 border-white/20 shadow-2xl rounded-xl">
                  <AvatarImage src={userProfile?.photoURL || undefined} className="object-cover" />
                  <AvatarFallback className="bg-white/10 backdrop-blur-md text-3xl font-black">
                    {userProfile?.name?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="text-center space-y-1">
                  <DialogTitle className="text-2xl font-black">{displayName}</DialogTitle>
                  <p className="text-white/70 text-sm font-bold uppercase tracking-wider">
                    {displayRole} ({displayDept})
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
               <div className="grid grid-cols-1 gap-5">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                       <User className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'الاسم الكامل' : 'Full Name'}
                    </Label>
                    <Input disabled value={displayName} className="h-11 font-bold bg-muted/30 border-primary/5 text-foreground opacity-100" />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                       <Mail className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'البريد الإلكتروني' : 'Email Address'}
                    </Label>
                    <Input disabled value={userProfile?.email || '---'} className="h-11 font-bold bg-muted/30 border-primary/5 text-foreground opacity-100 ltr text-left" />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                       <Phone className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'رقم الهاتف' : 'Phone Number'}
                    </Label>
                    <Input disabled value={userProfile?.phone || '---'} className="h-11 font-bold bg-muted/30 border-primary/5 text-foreground opacity-100 ltr text-left" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                         <Building2 className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'القسم' : 'Department'}
                      </Label>
                      <Input disabled value={displayDept} className="h-10 font-bold bg-muted/30 border-primary/5 text-xs opacity-100" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                         <ShieldCheck className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'المستوى' : 'Level'}
                      </Label>
                      <Input disabled value={displayRole} className="h-10 font-bold bg-muted/30 border-primary/5 text-xs opacity-100" />
                    </div>
                  </div>
               </div>

               <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl flex items-start gap-4 shadow-sm">
                  <div className="p-2 bg-white rounded-lg shadow-sm text-primary shrink-0">
                     <ShieldCheck className="w-4 h-4" />
                  </div>
                  <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
                    {isRtl 
                      ? 'هذه البيانات للقراءة فقط. لتعديل معلومات ملفك الشخصي، يرجى مراجعة إدارة الموارد البشرية أو مسؤول النظام.' 
                      : 'These details are read-only. To update your profile information, please contact HR or a System Administrator.'}
                  </p>
               </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
