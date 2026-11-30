'use client';

import { 
  Settings, 
  Moon, 
  Sun, 
  Bot, 
  Save,
  Globe,
  Monitor,
  Layout,
  Zap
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
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
            <Settings className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">{t('general_settings')}</h1>
        </div>
        <p className="text-muted-foreground text-xs font-medium">{t('general_settings_desc')}</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Visual & Localization */}
        <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
          <CardHeader className="bg-muted/30 pb-4">
            <CardTitle className="text-sm font-black flex items-center gap-2 uppercase tracking-widest">
              <Globe className="w-4 h-4 text-primary" /> {t('visual_preferences')}
            </CardTitle>
            <CardDescription className="text-[11px] font-medium">{t('visual_preferences_desc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8 pt-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-xs font-black">{t('language')}</Label>
                <p className="text-[10px] text-muted-foreground font-medium">{lang === 'ar' ? 'اختر اللغة الافتراضية لعرض القوائم، التقارير، والرسائل الصادرة.' : 'Select the default language for menus, reports, and outgoing messages.'}</p>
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
                <Label className="text-xs font-black">{t('app_theme')}</Label>
                <p className="text-[10px] text-muted-foreground font-medium">{t('app_theme_desc')}</p>
              </div>
              <div className="flex bg-muted p-1 rounded-lg border border-border/50">
                  <button 
                    onClick={() => theme !== 'light' && toggleTheme()}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-[11px] font-black transition-all ${theme === 'light' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`}
                  >
                    <Sun className="w-3.5 h-3.5" /> {t('light_mode')}
                  </button>
                  <button 
                    onClick={() => theme !== 'dark' && toggleTheme()}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-[11px] font-black transition-all ${theme === 'dark' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground'}`}
                  >
                    <Moon className="w-3.5 h-3.5" /> {t('dark_mode')}
                  </button>
              </div>
            </div>

            <div className="flex items-center justify-between border-t pt-6">
              <div className="space-y-1">
                <Label className="text-xs font-black">{t('performance_mode')}</Label>
                <p className="text-[10px] text-muted-foreground font-medium">{t('performance_mode_desc')}</p>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* AI Engine Settings */}
        <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
          <CardHeader className="bg-muted/30 pb-4">
            <CardTitle className="text-sm font-black flex items-center gap-2 uppercase tracking-widest text-blue-600">
              <Bot className="w-4 h-4" /> {t('ai_services')}
            </CardTitle>
            <CardDescription className="text-[11px] font-medium">{t('ai_services_desc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8 pt-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-xs font-black">{t('auto_response')}</Label>
                <p className="text-[10px] text-muted-foreground font-medium">{t('auto_response_desc')}</p>
              </div>
              <Switch checked={isAIEnabled} onCheckedChange={setIsAIEnabled} />
            </div>

            <div className="flex items-center justify-between border-t pt-6">
              <div className="space-y-1">
                <Label className="text-xs font-black">{t('auto_classification')}</Label>
                <p className="text-[10px] text-muted-foreground font-medium">{t('auto_classification_desc')}</p>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Footer Actions */}
      <div className="flex justify-end gap-3 pt-6 border-t">
        <Button variant="ghost" className="text-xs font-black px-6">{t('cancel')}</Button>
        <Button className="bg-premium-gradient border-none font-black gap-2 px-12 h-12 shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform text-white rounded-md">
          <Save className="w-5 h-5" /> {t('save')}
        </Button>
      </div>
    </div>
  );
}
