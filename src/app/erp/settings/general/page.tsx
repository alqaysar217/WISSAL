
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
  Bell
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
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
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-700">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-black text-foreground">{t('general_settings')}</h1>
        <p className="text-muted-foreground text-xs">إدارة إعدادات النظام وتفضيلات العرض</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Language & Theme */}
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Globe className="w-4 h-4 text-primary" /> تفضيلات العرض واللغة
            </CardTitle>
            <CardDescription className="text-[11px]">تحكم في لغة الواجهة ومظهر النظام</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-xs font-bold">{t('language')}</Label>
                <p className="text-[10px] text-muted-foreground">اللغة المستخدمة في القوائم والتقارير</p>
              </div>
              <Select value={lang} onValueChange={(v: any) => setLang(v)}>
                <SelectTrigger className="w-[140px] h-9 text-xs font-bold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ar">العربية</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-xs font-bold">وضع المظهر</Label>
                <p className="text-[10px] text-muted-foreground">تبديل بين الوضع الفاتح والداكن</p>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={toggleTheme}
                className="h-9 gap-2 text-xs font-bold px-4"
              >
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                {theme === 'light' ? 'تفعيل الداكن' : 'تفعيل الفاتح'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* AI & Security */}
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Bot className="w-4 h-4 text-primary" /> ميزات الذكاء الاصطناعي
            </CardTitle>
            <CardDescription className="text-[11px]">التحكم في مساعد وصال الذكي للبلاغات</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-xs font-bold">{t('ai_status')}</Label>
                <p className="text-[10px] text-muted-foreground">تفعيل الرد الآلي وتصنيف البلاغات بالذكاء الاصطناعي</p>
              </div>
              <Switch checked={isAIEnabled} onCheckedChange={setIsAIEnabled} />
            </div>

            <div className="flex items-center justify-between border-t pt-6">
              <div className="space-y-0.5">
                <Label className="text-xs font-bold">التشفير العالي</Label>
                <p className="text-[10px] text-muted-foreground">فرض بروتوكولات حماية إضافية للبيانات الحساسة</p>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="ghost" className="text-xs font-bold">{t('cancel')}</Button>
          <Button className="bg-premium-gradient border-none font-bold gap-2 px-8 h-11">
            <Save className="w-4 h-4" /> {t('save')}
          </Button>
        </div>
      </div>
    </div>
  );
}
