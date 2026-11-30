'use client';

import { useState, useEffect } from 'react';
import { 
  BellRing, 
  MessageSquare, 
  Mail, 
  Smartphone, 
  Save, 
  Zap, 
  CheckCircle2, 
  Settings2,
  FileCode,
  ShieldCheck,
  RefreshCcw,
  Plus
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function NotificationManagement() {
  const { t, lang } = useERP();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const isRtl = lang === 'ar';

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSave = () => {
    toast({
      title: t('save'),
      description: isRtl ? 'تم تحديث قواعد الإشعارات بنجاح' : 'Notification rules updated successfully',
    });
  };

  if (!mounted) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-6xl mx-auto" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
            <BellRing className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('notification_management')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{isRtl ? 'تخصيص وإدارة قنوات التواصل والرسائل التلقائية' : 'Manage communication channels and automated messages'}</p>
          </div>
        </div>
        <Button onClick={handleSave} className="bg-premium-gradient border-none font-black gap-2 h-11 px-8 shadow-xl shadow-primary/20 text-white text-xs rounded-md">
          <Save className="w-4 h-4" /> {t('save_settings')}
        </Button>
      </div>

      <Tabs defaultValue="channels" className="w-full" dir={isRtl ? 'rtl' : 'ltr'}>
         <TabsList className="bg-card border h-14 p-1.5 justify-start gap-2 shadow-sm rounded-xl mb-6">
            <TabsTrigger value="channels" className="data-[state=active]:bg-primary data-[state=active]:text-white text-xs font-black rounded-lg px-8 transition-all">
               <Zap className={cn("w-4 h-4", isRtl ? "ml-2" : "mr-2")} /> {t('notification_rules')}
            </TabsTrigger>
            <TabsTrigger value="templates" className="data-[state=active]:bg-primary data-[state=active]:text-white text-xs font-black rounded-lg px-8 transition-all">
               <FileCode className={cn("w-4 h-4", isRtl ? "ml-2" : "mr-2")} /> {isRtl ? 'قوالب الرسائل' : 'Message Templates'}
            </TabsTrigger>
         </TabsList>

         <TabsContent value="channels" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               <ChannelConfig title={t('sms_alerts')} desc={isRtl ? 'إرسال أكواد التحقق وتنبيهات الحل' : 'Send verification codes and solution alerts'} icon={MessageSquare} active={true} />
               <ChannelConfig title={t('push_notifications')} desc={isRtl ? 'تنبيهات لحظية داخل تطبيق العميل' : 'Real-time alerts inside customer app'} icon={Smartphone} active={true} />
               <ChannelConfig title={t('email_alerts')} desc={isRtl ? 'تقارير دورية وملخصات للمديرين' : 'Periodic reports and summaries for managers'} icon={Mail} active={false} />
            </div>

            <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl">
               <CardHeader className="bg-muted/30 border-b">
                  <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                     <Settings2 className={cn("w-4 h-4 text-primary", isRtl ? "ml-1" : "mr-1")} /> {isRtl ? 'قواعد التوجيه التلقائي' : 'Auto-Routing Rules'}
                  </CardTitle>
               </CardHeader>
               <CardContent className="p-6 space-y-6">
                  <RuleItem label={isRtl ? 'تنبيه الموظف عند إسناد بلاغ جديد' : 'Notify staff on new assignment'} />
                  <RuleItem label={isRtl ? 'تنبيه المشرف عند تجاوز الـ SLA' : 'Notify supervisor on SLA breach'} />
                  <RuleItem label={isRtl ? 'تنبيه العميل عند تغيير حالة البلاغ' : 'Notify customer on status change'} />
                  <RuleItem label={isRtl ? 'إرسال رابط استبيان الرضا بعد الإغلاق' : 'Send satisfaction survey after closing'} />
               </CardContent>
            </Card>
         </TabsContent>

         <TabsContent value="templates" className="animate-in slide-in-from-bottom-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <TemplateCard title="نص الترحيب بالبلاغ" lang="AR" content="عزيزي العميل، تم استلام بلاغكم رقم {{ref}} وجاري العمل عليه..." />
               <TemplateCard title="رسالة تأكيد الحل" lang="AR" content="يسرنا إبلاغك بأنه تم حل بلاغك رقم {{ref}}. نأمل أن نكون قد نلنا رضاك..." />
            </div>
            <Button variant="ghost" className="w-full mt-6 h-12 border-dashed border-2 hover:bg-primary/5 text-primary font-black uppercase text-xs">
               <Plus className={cn("w-4 h-4", isRtl ? "ml-2" : "mr-2")} /> {isRtl ? 'إضافة قالب مخصص جديد' : 'Add New Custom Template'}
            </Button>
         </TabsContent>
      </Tabs>

      {/* Security Footer */}
      <div className="p-5 bg-[#0a192f] text-white rounded-2xl flex items-center justify-between relative overflow-hidden shadow-2xl border-l-4 border-primary">
         <div className="relative z-10 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-md">
               <ShieldCheck className="w-6 h-6 text-primary" />
            </div>
            <div className="flex flex-col">
               <p className="text-xs font-black uppercase tracking-widest">{isRtl ? 'تشفير المراسلات' : 'Communication Encryption'}</p>
               <p className="text-[10px] text-white/50 font-medium">كافة الرسائل الصادرة من النظام مشفرة وتخضع لمعايير حماية البيانات البنكية.</p>
            </div>
         </div>
         <div className="absolute top-0 right-0 w-64 h-full bg-white/5 skew-x-[30deg] translate-x-32" />
      </div>
    </div>
  );
}

function ChannelConfig({ title, desc, icon: Icon, active }: any) {
  const { lang } = useERP();
  const isRtl = lang === 'ar';
  return (
    <Card className="border-none shadow-sm bg-card hover:shadow-md transition-all rounded-xl border border-border/50">
      <CardContent className="p-5 flex items-center justify-between">
         <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-primary/5 text-primary shrink-0"><Icon className="w-5 h-5" /></div>
            <div className="flex flex-col gap-0.5">
               <span className="text-sm font-black text-foreground">{title}</span>
               <span className="text-[9px] text-muted-foreground font-medium leading-tight">{desc}</span>
            </div>
         </div>
         <Switch defaultChecked={active} />
      </CardContent>
    </Card>
  );
}

function RuleItem({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-border/50 last:border-0 first:pt-0 last:pb-0">
       <span className="text-xs font-bold text-foreground/80">{label}</span>
       <Switch defaultChecked />
    </div>
  );
}

function TemplateCard({ title, lang, content }: any) {
  const { lang: appLang } = useERP();
  const isRtl = appLang === 'ar';
  return (
    <Card className="border-none shadow-sm bg-card overflow-hidden rounded-xl border border-border/50">
       <CardHeader className="bg-muted/20 pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-xs font-black uppercase tracking-widest text-primary">{title}</CardTitle>
          <Badge variant="outline" className="text-[9px] font-black border-primary/20">{lang}</Badge>
       </CardHeader>
       <CardContent className="p-4">
          <p className="text-[11px] leading-relaxed font-medium bg-muted/40 p-4 rounded-lg border border-dashed border-border/60">{content}</p>
          <div className={cn("flex gap-2 mt-4", isRtl ? "justify-start" : "justify-end")}>
             <Button variant="ghost" size="sm" className="h-8 text-[9px] font-black uppercase">
               <RefreshCcw className={cn("w-3 h-3", isRtl ? "ml-1" : "mr-1")} /> {isRtl ? 'تعديل' : 'Edit'}
             </Button>
          </div>
       </CardContent>
    </Card>
  );
}
