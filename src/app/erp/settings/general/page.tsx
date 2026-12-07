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
  Zap,
  Cpu,
  MessageSquare,
  ShieldCheck,
  Loader2,
  Lock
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
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { logAuditAction } from '@/firebase/non-blocking-updates';
import { useFirestore } from '@/firebase';
import { useState } from 'react';

export default function GeneralSettings() {
  const { 
    t, 
    lang, 
    setLang, 
    theme, 
    toggleTheme, 
    isAIAutomationEnabled, 
    setIsAIAutomationEnabled,
    isAIChatEnabled,
    setIsAIChatEnabled,
    userProfile,
    hasPermission
  } = useERP();
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSaving, setIsSaving] = useState(false);

  const isRtl = lang === 'ar';
  
  // التحقق الدقيق من صلاحية التحديث (Editing)
  const canUpdate = hasPermission('general_settings', 'u');

  const handleSaveNotify = async () => {
    if (!canUpdate) {
      toast({
        variant: "destructive",
        title: isRtl ? "صلاحيات محدودة" : "Permission Denied",
        description: isRtl ? "لا تملك صلاحية تعديل الإعدادات العامة." : "You do not have permission to update general settings."
      });
      return;
    }
    
    if (!firestore || !userProfile) return;
    setIsSaving(true);
    
    // توثيق العملية في سجل الرقابة
    logAuditAction(
      firestore, 
      { uid: userProfile.uid, name: userProfile.name }, 
      'تحديث إعدادات النظام والسياسات العامة', 
      'SETTINGS_CHANGE', 
      'System Global Configuration', 
      'medium'
    );

    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: isRtl ? "تم الحفظ" : "Settings Saved",
        description: isRtl ? "تم تحديث سياسات النظام والذكاء الاصطناعي بنجاح." : "System and AI policies updated successfully.",
        variant: "success"
      });
    }, 800);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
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
            {/* Language Selection */}
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-xs font-black">{t('language')}</Label>
                <p className="text-[10px] text-muted-foreground font-medium">
                   {t('language_desc')}
                </p>
              </div>
              <Select disabled={!canUpdate} value={lang} onValueChange={(v: any) => setLang(v)}>
                <SelectTrigger className="w-[160px] h-10 font-bold border-primary/10 bg-muted/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="font-bold">
                  <SelectItem value="ar">{isRtl ? 'العربية (RTL)' : 'Arabic (RTL)'}</SelectItem>
                  <SelectItem value="en">{isRtl ? 'الإنجليزية (LTR)' : 'English (LTR)'}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Theme Toggle */}
            <div className="flex items-center justify-between border-t border-border/50 pt-6">
              <div className="space-y-1">
                <Label className="text-xs font-black">{t('app_theme')}</Label>
                <p className="text-[10px] text-muted-foreground font-medium">{t('app_theme_desc')}</p>
              </div>
              <div className={cn("flex bg-muted/40 p-1 rounded-lg border border-border/50 shadow-inner", !canUpdate && "opacity-50 pointer-events-none")}>
                  <button 
                    disabled={!canUpdate}
                    onClick={() => theme !== 'light' && toggleTheme()}
                    className={cn(
                      "flex items-center gap-2 px-4 py-1.5 rounded-md text-[11px] font-black transition-all",
                      theme === 'light' ? "bg-card shadow-sm text-primary" : "text-muted-foreground hover:bg-muted/50"
                    )}
                  >
                    <Sun className="w-3.5 h-3.5" /> {t('light_mode')}
                  </button>
                  <button 
                    disabled={!canUpdate}
                    onClick={() => theme !== 'dark' && toggleTheme()}
                    className={cn(
                      "flex items-center gap-2 px-4 py-1.5 rounded-md text-[11px] font-black transition-all",
                      theme === 'dark' ? "bg-card shadow-sm text-primary" : "text-muted-foreground hover:bg-muted/50"
                    )}
                  >
                    <Moon className="w-3.5 h-3.5" /> {t('dark_mode')}
                  </button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Engine Settings */}
        <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
          <CardHeader className="bg-muted/30 pb-4">
            <CardTitle className="text-sm font-black flex items-center gap-2 uppercase tracking-widest text-primary">
              <Cpu className="w-4 h-4 text-primary" /> {t('ai_services')}
            </CardTitle>
            <CardDescription className="text-[11px] font-medium">{t('ai_services_desc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8 pt-6">
            {/* 1. AI Chat Access */}
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-3.5 h-3.5 text-primary/60" />
                  <Label className="text-xs font-black">{t('ai_chat_enabled')}</Label>
                </div>
                <p className="text-[10px] text-muted-foreground font-medium leading-relaxed max-w-lg">
                  {t('ai_chat_enabled_desc')}
                </p>
              </div>
              <Switch disabled={!canUpdate} checked={isAIChatEnabled} onCheckedChange={setIsAIChatEnabled} />
            </div>

            {/* 2. AI Automation & Response (Merged Option) */}
            <div className="flex items-center justify-between border-t border-border/50 pt-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-primary/60" />
                  <Label className="text-xs font-black">{t('ai_automation')}</Label>
                </div>
                <p className="text-[10px] text-muted-foreground font-medium leading-relaxed max-w-lg">
                  {t('ai_automation_desc')}
                </p>
              </div>
              <Switch disabled={!canUpdate} checked={isAIAutomationEnabled} onCheckedChange={setIsAIAutomationEnabled} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Regulatory Alert */}
      <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl flex items-start gap-4 shadow-sm">
         <div className="p-2.5 bg-white rounded-lg shadow-sm text-primary shrink-0 border border-border/50">
            <ShieldCheck className="w-5 h-5" />
         </div>
         <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-tight">{isRtl ? "تأثير الإعدادات" : "Operational Impact"}</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              {isRtl 
                ? "تغيير هذه الإعدادات يؤثر فوراً على كافة قنوات التواصل مع العملاء. يرجى التأكد من جاهزية طاقم العمل البشري في حال إيقاف ميزات الذكاء الاصطناعي لضمان استمرارية الخدمة." 
                : "Changing these settings immediately affects all customer communication channels. Please ensure human staff readiness if AI features are disabled."}
            </p>
         </div>
      </div>

      {/* Footer Actions */}
      <div className="flex justify-end gap-3 pt-6 border-t border-border/50">
        <Button onClick={handleSaveNotify} disabled={isSaving || !canUpdate} className="bg-premium-gradient border-none font-black gap-2 px-12 h-12 shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-98 transition-all text-white rounded-md text-xs">
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : !canUpdate ? (
            <><Lock className="w-4 h-4" /> {isRtl ? 'محمي من التعديل' : 'ReadOnly'}</>
          ) : (
            <><Save className="w-4 h-4" /> {t('save_settings')}</>
          )}
        </Button>
      </div>
    </div>
  );
}
