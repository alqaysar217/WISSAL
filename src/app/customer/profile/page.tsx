'use client';

import { useRouter } from 'next/navigation';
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
import { cn } from '@/lib/utils';

export default function Profile() {
  const router = useRouter();

  const sections = [
    {
      title: 'إعدادات الحساب',
      items: [
        { icon: User, label: 'البيانات الشخصية', sub: 'تحديث اسمك ومعلومات التواصل' },
        { icon: Settings, label: 'تفضيلات التطبيق', sub: 'تخصيص المظهر والتجربة' },
        { icon: Bell, label: 'تنبيهات الإشعارات', sub: 'إدارة أنواع الرسائل المستلمة' },
      ]
    },
    {
      title: 'الأمان والخصوصية',
      items: [
        { icon: Shield, label: 'حماية الحساب', sub: 'كلمة المرور والمصادقة الثنائية' },
        { icon: Smartphone, label: 'الأجهزة المرتبطة', sub: 'إدارة تسجيلات الدخول النشطة' },
      ]
    },
    {
      title: 'عام',
      items: [
        { icon: Globe, label: 'اللغة / Language', sub: 'العربية' },
        { icon: History, label: 'سجل النشاط', sub: 'عرض العمليات الأخيرة' },
      ]
    }
  ];

  return (
    <div className="flex flex-col gap-6 p-4 pb-12">
      {/* Premium Profile Header - Adjusted Curvature */}
      <div className="relative pt-12 pb-8 flex flex-col items-center overflow-hidden rounded-2xl bg-premium-gradient text-white mt-4 shadow-lg">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
        
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20 shadow-xl">
            <User className="w-10 h-10 text-white/90" />
          </div>
          <div className="flex flex-col items-center gap-1">
            <h2 className="text-lg font-bold tracking-tight">عميل وصال المميز</h2>
            <p className="text-xs text-white/60 font-medium ltr">05XXXXXXXX</p>
          </div>
        </div>
      </div>

      {/* Statistics Row - Adjusted Curvature */}
      <div className="grid grid-cols-3 gap-3 px-1">
        {[
          { label: 'الشكاوى', value: '12', icon: History },
          { label: 'محلولة', value: '08', icon: CheckCircle2 },
          { label: 'تحت المعالجة', value: '04', icon: History },
        ].map((stat, i) => (
          <div key={i} className="flex flex-col items-center p-4 bg-white rounded-xl shadow-sm border border-primary/5">
            <span className="text-lg font-bold text-primary">{stat.value}</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase">{stat.label}</span>
          </div>
        ))}
      </div>

      {/* Dynamic Menu Sections */}
      <div className="flex flex-col gap-8">
        {sections.map((section, idx) => (
          <div key={idx} className="flex flex-col gap-3">
            <h3 className="px-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
              {section.title}
            </h3>
            <div className="flex flex-col gap-1">
              {section.items.map((item, i) => (
                <Card key={i} className="border-none shadow-none hover:bg-white transition-all cursor-pointer group active:scale-[0.99] bg-transparent">
                  <CardContent className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 rounded-lg bg-primary text-white shadow-md shadow-primary/10">
                        <item.icon className="w-4.5 h-4.5" />
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[13px] font-bold text-foreground group-hover:text-primary transition-colors">
                          {item.label}
                        </span>
                        <span className="text-[10px] text-muted-foreground">{item.sub}</span>
                      </div>
                    </div>
                    <ChevronLeft className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary transition-all" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* VIP Support Card */}
      <Card className="bg-premium-gradient text-white border-none mt-4 overflow-hidden relative shadow-lg rounded-2xl">
        <CardContent className="p-6 flex flex-col gap-5 relative z-10">
          <div className="flex flex-col gap-1.5">
            <div className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-[9px] font-bold w-fit">
              دعم مباشر 24/7
            </div>
            <h3 className="text-lg font-bold">هل تواجه أي صعوبة؟</h3>
            <p className="text-[11px] text-white/80 leading-relaxed">
              فريق خدمة عملاء بنك بن دول متاح لمساعدتك فوراً عبر الاتصال المباشر.
            </p>
          </div>
          <Button variant="secondary" className="w-full h-12 rounded-xl font-bold gap-2 text-primary shadow-xl">
            <PhoneCall className="w-4 h-4" /> اتصل بنا الآن
          </Button>
        </CardContent>
      </Card>

      {/* Logout Action */}
      <Button 
        variant="ghost" 
        onClick={() => router.push('/login')}
        className="text-destructive font-bold gap-2 h-14 rounded-xl hover:bg-destructive/5 hover:text-destructive mt-4 border border-destructive/10"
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
