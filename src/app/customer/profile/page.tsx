
'use client';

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
  PhoneCall
} from 'lucide-react';
import { useUser } from '@/firebase';

export default function Profile() {
  const { user } = useUser();

  const menuItems = [
    { icon: Settings, label: 'إعدادات الحساب', sub: 'تعديل البيانات الشخصية والتفضيلات' },
    { icon: Shield, label: 'الأمان والخصوصية', sub: 'إدارة كلمات المرور وحماية الحساب' },
    { icon: Globe, label: 'اللغة / Language', sub: 'العربية' },
    { icon: Smartphone, label: 'الأجهزة المرتبطة', sub: 'إدارة الأجهزة المسجلة' },
  ];

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Profile Header */}
      <div className="flex flex-col items-center py-8 gap-4">
        <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center relative border-4 border-background shadow-xl">
          <User className="w-12 h-12 text-primary" />
          <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 border-4 border-background rounded-full" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <h2 className="text-xl font-bold">عميل وصال</h2>
          <p className="text-xs text-muted-foreground">05XXXXXXXX</p>
        </div>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-3 gap-2">
        <div className="flex flex-col items-center p-3 bg-secondary/50 rounded-2xl gap-1">
          <span className="text-lg font-bold">12</span>
          <span className="text-[9px] text-muted-foreground">شكاوى</span>
        </div>
        <div className="flex flex-col items-center p-3 bg-secondary/50 rounded-2xl gap-1">
          <span className="text-lg font-bold">08</span>
          <span className="text-[9px] text-muted-foreground">محلولة</span>
        </div>
        <div className="flex flex-col items-center p-3 bg-secondary/50 rounded-2xl gap-1">
          <span className="text-lg font-bold">04</span>
          <span className="text-[9px] text-muted-foreground">نشطة</span>
        </div>
      </div>

      {/* Menu List */}
      <div className="flex flex-col gap-2">
        {menuItems.map((item, i) => (
          <Card key={i} className="hover:bg-secondary transition-colors cursor-pointer border-none shadow-none">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2.5 bg-muted rounded-xl">
                  <item.icon className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold">{item.label}</span>
                  <span className="text-[10px] text-muted-foreground">{item.sub}</span>
                </div>
              </div>
              <ChevronLeft className="w-4 h-4 text-muted-foreground" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Support Card */}
      <Card className="bg-primary text-white border-none mt-4 overflow-hidden relative">
        <CardContent className="p-6 flex flex-col gap-4 relative z-10">
          <div className="flex flex-col gap-1">
            <h3 className="font-bold">هل تحتاج لمساعدة فورية؟</h3>
            <p className="text-[10px] text-white/80">فريق الكول سنتر متاح لخدمتك على مدار الساعة</p>
          </div>
          <Button variant="secondary" className="w-full rounded-xl font-bold gap-2">
            <PhoneCall className="w-4 h-4" /> اتصل بنا الآن
          </Button>
        </CardContent>
        <div className="absolute -top-10 -left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
      </Card>

      {/* Logout */}
      <Button variant="ghost" className="text-destructive font-bold gap-2 mt-4 hover:bg-destructive/5 hover:text-destructive">
        <LogOut className="w-5 h-5" /> تسجيل الخروج
      </Button>

      <p className="text-center text-[10px] text-muted-foreground pb-4 uppercase tracking-widest font-medium">
        Wissal App v1.0.0 | بنك بن دول
      </p>
    </div>
  );
}
