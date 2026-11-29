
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
  ChevronLeft
} from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function Profile() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile } = useDoc(userProfileRef);

  const menuItems = [
    { 
      icon: User, 
      label: 'المعلومات الشخصية', 
      sub: 'تحديث اسمك ومعلومات التواصل', 
      href: '/customer/profile/edit' 
    },
    { 
      icon: Moon, 
      label: 'تغيير الوضع', 
      sub: 'الوضع الليلي / النهاري', 
      href: '/customer/profile/settings' 
    },
    { 
      icon: Languages, 
      label: 'تغير للانجليزية والعربية', 
      sub: 'Language / اللغة', 
      href: '#' 
    },
    { 
      icon: Bell, 
      label: 'تنبيهات التطبيق', 
      sub: 'إدارة الإشعارات والرسائل', 
      href: '/customer/profile/notifications' 
    },
    { 
      icon: Info, 
      label: 'عن التطبيق', 
      sub: 'معلومات عن منصة وصال', 
      href: '#' 
    },
  ];

  return (
    <div className="flex flex-col gap-6 p-4 pb-12 animate-in fade-in duration-500">
      {/* Premium Profile Header */}
      <div className="relative pt-12 pb-8 flex flex-col items-center overflow-hidden rounded-xl bg-premium-gradient text-white mt-4 shadow-lg shadow-primary/20">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
        
        <div className="relative z-10 flex flex-col items-center gap-4">
          <Avatar className="w-24 h-24 border-4 border-white/20 shadow-2xl">
            <AvatarImage src={profile?.photoURL || ""} />
            <AvatarFallback className="bg-white/10 backdrop-blur-md text-3xl font-bold">
              {profile?.name?.charAt(0) || <User className="w-10 h-10" />}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col items-center gap-1 text-center">
            <h2 className="text-xl font-bold tracking-tight">{profile?.name || 'عميل وصال'}</h2>
            <p className="text-sm text-white/60 font-medium ltr">{profile?.phone || '05XXXXXXXX'}</p>
          </div>
        </div>
      </div>

      {/* Simplified Menu List */}
      <div className="flex flex-col gap-3">
        {menuItems.map((item, i) => (
          <Link key={i} href={item.href}>
            <Card className="border-none shadow-sm hover:shadow-md bg-white transition-all cursor-pointer group active:scale-[0.99] rounded-xl overflow-hidden">
              <CardContent className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-xl bg-premium-gradient text-white shadow-lg shadow-primary/10">
                    <item.icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[14px] font-bold text-foreground group-hover:text-primary transition-colors">
                      {item.label}
                    </span>
                    <span className="text-[11px] text-muted-foreground">{item.sub}</span>
                  </div>
                </div>
                <ChevronLeft className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary transition-all" />
              </CardContent>
            </Card>
          </Link>
        ))}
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
