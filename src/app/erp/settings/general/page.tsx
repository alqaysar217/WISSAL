
'use client';

import { 
  Settings, 
  Languages, 
  Moon, 
  Sun, 
  Bot, 
  ShieldCheck,
  Save,
  Globe,
  Bell,
  Monitor,
  Layout
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useERP } from '@/context/erp-context';

export default function GeneralSettings() {
  const { t, lang, setLang, theme, toggleTheme, isAIEnabled, setIsAIEnabled } = useERP();

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
            <Settings className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">{t('general_settings')}</h1>
        </div>
        <p className="text-muted-foreground text-xs font-medium mr-15">إدارة إعدادات النظام الأساسية، المظهر، وخدمات الذكاء الاصطناعي</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Visual & Localization */}
        <div className="md:col-span-2 space-y-6">
          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="bg-muted/30 pb-4">
              <CardTitle className="text-sm font-black flex items-center gap-2 uppercase tracking-widest">
                <Globe className="w-4 h-4 text-primary" /> تفضيلات الواجهة واللغة
              </CardTitle>
              <CardDescription className="text-[11px] font-medium">تحكم في كيفية ظهور النظام للموظفين وتجربة الاستخدام العامة.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8 pt-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-xs font-black">{t('language')}</Label>
                  <p className="text-[10px] text-muted-foreground font-medium">اختر اللغة الافتراضية لعرض القوائم، التقارير، والرسائل الصادرة.</p>
                </div>
                <Select value={lang} onValueChange={(v: any) => setLang(v)}>
                  <SelectTrigger className="w-[160px] h-10 font-bold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ar" className="font-bold">العربية (RTL)</SelectItem>
                    <SelectItem value="en" className="font-bold">English (LTR)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between border-t pt-6">
                <div className="space-y-1">
                  <Label className="text-xs font-black">مظهر النظام (Visual Theme)</Label>
                  <p className="text-[10px] text-muted-foreground font-medium">تغيير هوية النظام البصرية لتناسب بيئة العمل (صباحي / مسائي).</p>
                </div>
                <div className="flex bg-muted p-1 rounded-lg border border-border/50">
                   <button 
                     onClick={() => theme !== 'light' && toggleTheme()}
                     className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-[11px] font-black transition-all ${theme === 'light' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`}
                   >
                     <Sun className="w-3.5 h-3.5" /> فاتح
                   </button>
                   <button 
                     onClick={() => theme !== 'dark' && toggleTheme()}
                     className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-[11px] font-black transition-all ${theme === 'dark' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground'}`}
                   >
                     <Moon className="w-3.5 h-3.5" /> داكن
                   </button>
                </div>
              </div>

              <div className="flex items-center justify-between border-t pt-6">
                <div className="space-y-1">
                  <Label className="text-xs font-black">وضع الأداء (Performance Mode)</Label>
                  <p className="text-[10px] text-muted-foreground font-medium">تقليل التأثيرات البصرية والرسوم المتحركة لسرعة استجابة أعلى.</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="bg-muted/30 pb-4">
              <CardTitle className="text-sm font-black flex items-center gap-2 uppercase tracking-widest text-blue-600">
                <Bot className="w-4 h-4" /> خدمات وصال الذكي (AI Engine)
              </CardTitle>
              <CardDescription className="text-[11px] font-medium">إدارة محرك الذكاء الاصطناعي المسؤول عن الردود الآلية وتصنيف البلاغات.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8 pt-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-xs font-black">تفعيل المجيب الآلي (Auto-Response)</Label>
                  <p className="text-[10px] text-muted-foreground font-medium">السماح للمساعد بالرد المباشر على العملاء بناءً على قاعدة المعرفة المعتمدة.</p>
                </div>
                <Switch checked={isAIEnabled} onCheckedChange={setIsAIEnabled} />
              </div>

              <div className="flex items-center justify-between border-t pt-6">
                <div className="space-y-1">
                  <Label className="text-xs font-black">التصنيف الآلي (Auto-Classification)</Label>
                  <p className="text-[10px] text-muted-foreground font-medium">تحديد القسم والأولوية للبلاغات الجديدة آلياً فور ورودها.</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Security & Notifications Summary */}
        <div className="space-y-6">
          <Card className="border-none shadow-sm bg-premium-gradient text-white">
            <CardHeader>
              <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> بروتوكول الأمان
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold">التشفير العالي (E2EE)</span>
                <Badge className="bg-white/20 text-white border-none text-[9px] font-black uppercase">نشط</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold">المصادقة الثنائية (MFA)</span>
                <Badge className="bg-white/20 text-white border-none text-[9px] font-black uppercase">إلزامي</Badge>
              </div>
              <div className="pt-4 border-t border-white/10">
                <p className="text-[10px] font-medium leading-relaxed opacity-70 italic">
                  "يتم تسجيل كافة العمليات الإدارية وتعديلات الإعدادات في سجل التدقيق (Audit Log) فوراً مع هوية المنفذ والمنطقة الزمنية."
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Bell className="w-4 h-4" /> تنبيهات النظام
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold">تنبيهات تجاوز الـ SLA</span>
                <Switch size="sm" defaultChecked />
              </div>
              <div className="flex items-center justify-between border-t pt-4">
                <span className="text-[11px] font-bold">إشعارات تسجيل الدخول</span>
                <Switch size="sm" defaultChecked />
              </div>
              <div className="flex items-center justify-between border-t pt-4">
                <span className="text-[11px] font-bold">تقارير الورديات الآلية</span>
                <Switch size="sm" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex justify-end gap-3 pt-6 border-t">
        <Button variant="ghost" className="text-xs font-black px-6">{t('cancel')}</Button>
        <Button className="bg-premium-gradient border-none font-black gap-2 px-10 h-12 shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform">
          <Save className="w-5 h-5" /> {t('save')}
        </Button>
      </div>
    </div>
  );
}
