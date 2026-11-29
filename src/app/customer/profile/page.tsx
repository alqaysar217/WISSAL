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
        { icon: User, label: 'البيانات الشخصية', sub: 'تحديث اسمك ومعلومات التواصل', color: 'bg-blue-500' },
        { icon: Settings, label: 'تفضيلات التطبيق', sub: 'تخصيص المظهر والتجربة', color: 'bg-purple-500' },
        { icon: Bell, label: 'تنبيهات الإشعارات', sub: 'إدارة أنواع الرسائل المستلمة', color: 'bg-orange-500' },
      ]
    },
    {
      title: 'الأمان والخصوصية',
      items: [
        { icon: Shield, label: 'حماية الحساب', sub: 'كلمة المرور والمصادقة الثنائية', color: 'bg-green-600' },
        { icon: Smartphone, label: 'الأجهزة المرتبطة', sub: 'إدارة تسجيلات الدخول النشطة', color: 'bg-slate-700' },
      ]
    },
    {
      title: 'عام',
      items: [
        { icon: Globe, label: 'اللغة / Language', sub: 'العربية', color: 'bg-primary' },
        { icon: History, label: 'سجل النشاط', sub: 'عرض العمليات الأخيرة', color: 'bg-indigo-500' },
      ]
    }
  ];

  return (
    <div className="flex flex-col gap-6 p-4 pb-12">
      {/* Premium Profile Header */}
      <div className="relative pt-12 pb-8 flex flex-col items-center overflow-hidden rounded-[30px] bg-premium-gradient text-white mt-4 shadow-xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-xl" />
        
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="w-24 h-24 bg-white/10 backdrop-blur-md rounded-[24px] flex items-center justify-center border border-white/20 shadow-2xl group">
            <User className="w-12 h-12 text-white/90 group-hover:scale-110 transition-transform" />
            <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-green-500 border-4 border-background rounded-full flex items-center justify-center">
               <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            </div>
          </div>
          <div className="flex flex-col items-center gap-1">
            <h2 className="text-xl font-bold tracking-tight">عميل وصال المميز</h2>
            <p className="text-xs text-white/60 font-medium ltr">05XXXXXXXX</p>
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
          <div key={i} className="flex flex-col items-center p-4 bg-white rounded-[20px] shadow-sm border border-primary/5">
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
            <div className="flex flex-col gap-2">
              {section.items.map((item, i) => (
                <Card key={i} className="border-none shadow-none hover:bg-white transition-all cursor-pointer group active:scale-[0.99] bg-transparent">
                  <CardContent className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={cn("p-2.5 rounded-xl text-white shadow-lg shadow-black/5", item.color)}>
                        <item.icon className="w-5 h-5" />
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[13px] font-bold text-foreground group-hover:text-primary transition-colors">
                          {item.label}
                        </span>
                        <span className="text-[10px] text-muted-foreground">{item.sub}</span>
                      </div>
                    </div>
                    <ChevronLeft className="w-4 h-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-[-4px] transition-all" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* VIP Support Card */}
      <Card className="bg-premium-gradient text-white border-none mt-4 overflow-hidden relative shadow-lg shadow-primary/20">
        <CardContent className="p-6 flex flex-col gap-5 relative z-10">
          <div className="flex flex-col gap-1.5">
            <div className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-[9px] font-bold w-fit">
              دعم مباشر 24/7
            </div>
            <h3 className="text-lg font-bold">هل تواجه أي صعوبة؟</h3>
            <p className="text-[11px] text-white/80 leading-relaxed max-w-[240px]">
              فريق خدمة عملاء بنك بن دول متاح لمساعدتك فوراً عبر الاتصال المباشر.
            </p>
          </div>
          <Button variant="secondary" className="w-full h-12 rounded-xl font-bold gap-2 text-primary shadow-xl">
            <PhoneCall className="w-4 h-4" /> اتصل بنا الآن
          </Button>
        </CardContent>
        <div className="absolute -top-12 -left-12 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
      </Card>

      {/* Logout Action */}
      <Button 
        variant="ghost" 
        onClick={() => router.push('/login')}
        className="text-destructive font-bold gap-2 h-14 rounded-2xl hover:bg-destructive/5 hover:text-destructive mt-4 border border-destructive/10"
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
