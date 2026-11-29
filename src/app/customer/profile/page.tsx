
'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  User, 
  Settings, 
  LogOut, 
  ChevronLeft, 
  Shield, 
  Globe, 
  Smartphone,
  PhoneCall,
  Bell,
  History,
  CheckCircle2
} from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export default function Profile() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile } = useDoc(userProfileRef);

  const sections = [
    {
      title: 'إعدادات الحساب',
      items: [
        { icon: User, label: 'البيانات الشخصية', sub: 'تحديث اسمك ومعلومات التواصل', href: '/customer/profile/edit' },
        { icon: Settings, label: 'تفضيلات التطبيق', sub: 'تخصيص المظهر والتجربة', href: '/customer/profile/settings' },
        { icon: Bell, label: 'تنبيهات الإشعارات', sub: 'إدارة أنواع الرسائل المستلمة', href: '/customer/profile/notifications' },
      ]
    },
    {
      title: 'الأمان والخصوصية',
      items: [
        { icon: Shield, label: 'حماية الحساب', sub: 'كلمة المرور والمصادقة الثنائية', href: '/customer/profile/security' },
        { icon: Smartphone, label: 'الأجهزة المرتبطة', sub: 'إدارة تسجيلات الدخول النشطة', href: '/customer/profile/devices' },
      ]
    },
    {
      title: 'عام',
      items: [
        { icon: Globe, label: 'اللغة / Language', sub: 'العربية', href: '#' },
        { icon: History, label: 'سجل النشاط', sub: 'عرض العمليات الأخيرة', href: '#' },
      ]
    }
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

      {/* Statistics Row */}
      <div className="grid grid-cols-3 gap-3 px-1">
        {[
          { label: 'الشكاوى', value: '12', icon: History },
          { label: 'محلولة', value: '08', icon: CheckCircle2 },
          { label: 'تحت المعالجة', value: '04', icon: History },
        ].map((stat, i) => (
          <div key={i} className="flex flex-col items-center p-4 bg-white rounded-xl shadow-sm border border-primary/5">
            <span className="text-xl font-bold text-primary">{stat.value}</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{stat.label}</span>
          </div>
        ))}
      </div>

      {/* Dynamic Menu Sections */}
      <div className="flex flex-col gap-8">
        {sections.map((section, idx) => (
          <div key={idx} className="flex flex-col gap-3">
            <h3 className="px-2 text-[11px] font-bold text-muted-foreground uppercase tracking-[0.1em]">
              {section.title}
            </h3>
            <div className="flex flex-col gap-2">
              {section.items.map((item, i) => (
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
          </div>
        ))}
      </div>

      {/* Support Card */}
      <Card className="bg-premium-gradient text-white border-none mt-4 overflow-hidden relative shadow-xl shadow-primary/20 rounded-xl">
        <CardContent className="p-6 flex flex-col gap-5 relative z-10">
          <div className="flex flex-col gap-2">
            <div className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-[10px] font-bold w-fit">
              دعم مباشر 24/7
            </div>
            <h3 className="text-xl font-bold">هل تواجه أي صعوبة؟</h3>
            <p className="text-[12px] text-white/80 leading-relaxed max-w-[280px]">
              فريق خدمة عملاء بنك بن دول متاح لمساعدتك فوراً عبر الاتصال المباشر لضمان أفضل تجربة.
            </p>
          </div>
          <Button variant="secondary" className="w-full h-12 rounded-xl font-bold gap-2 text-primary shadow-lg hover:bg-white transition-colors">
            <PhoneCall className="w-4 h-4" /> اتصل بنا الآن
          </Button>
        </CardContent>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
      </Card>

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
