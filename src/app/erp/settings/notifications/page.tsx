'use client';

import { useState, useEffect } from 'react';
import { 
  BellRing, 
  MessageSquare, 
  Smartphone, 
  Save, 
  Send,
  Users,
  ShieldCheck,
  Loader2,
  AlertTriangle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function NotificationManagement() {
  const { t, lang } = useERP();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSendingCustomer, setIsSendingCustomer] = useState(false);
  const [isSendingStaff, setIsSendingStaff] = useState(false);

  const isRtl = lang === 'ar';

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSaveSettings = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: isRtl ? 'تم الحفظ' : 'Saved',
        description: isRtl ? 'تم تحديث إعدادات الإشعارات بنجاح' : 'Notification settings updated successfully',
      });
    }, 1000);
  };

  const handleSendToCustomers = () => {
    setIsSendingCustomer(true);
    setTimeout(() => {
      setIsSendingCustomer(false);
      toast({
        title: isRtl ? 'تم الإرسال' : 'Sent',
        description: isRtl ? 'تم إرسال التعميم لكافة العملاء بنجاح' : 'Broadcast sent to all customers successfully',
      });
    }, 1500);
  };

  const handleSendToStaff = () => {
    setIsSendingStaff(true);
    setTimeout(() => {
      setIsSendingStaff(false);
      toast({
        title: isRtl ? 'تم الإرسال' : 'Sent',
        description: isRtl ? 'تم إرسال التعميم لكافة الموظفين بنجاح' : 'Broadcast sent to all staff successfully',
      });
    }, 1500);
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6 animate-in fade-in duration-700 max-w-5xl mx-auto pb-10" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
            <BellRing className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('notification_management')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{isRtl ? 'التحكم المركزي في تنبيهات العملاء والنظام' : 'Central control for customer and system alerts'}</p>
          </div>
        </div>
        <Button onClick={handleSaveSettings} disabled={isSaving} className="bg-premium-gradient border-none font-black gap-2 h-11 px-8 shadow-xl shadow-primary/20 text-white text-xs rounded-md">
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> {t('save_settings')}</>}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Section 1: Activation Toggles */}
        <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
          <CardHeader className="bg-muted/30 border-b pb-4">
             <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary" /> {isRtl ? 'تفعيل الإشعارات التلقائية' : 'Enable Automated Notifications'}
             </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
             <div className="flex items-center justify-between py-2">
                <div className="space-y-0.5">
                   <Label className="text-sm font-black">{isRtl ? 'إشعارات تطبيق العملاء' : 'Customer App Notifications'}</Label>
                   <p className="text-[10px] text-muted-foreground font-medium">{isRtl ? 'إرسال تنبيهات تلقائية للعميل عند تغيير حالة البلاغ أو الرد.' : 'Send automatic alerts to customers on status change or reply.'}</p>
                </div>
                <Switch defaultChecked />
             </div>
             <div className="h-px bg-border/50" />
             <div className="flex items-center justify-between py-2">
                <div className="space-y-0.5">
                   <Label className="text-sm font-black">{isRtl ? 'إشعارات النظام والموظفين' : 'System & Staff Notifications'}</Label>
                   <p className="text-[10px] text-muted-foreground font-medium">{isRtl ? 'تنبيه الموظفين والمشرفين بالبلاغات الجديدة وتجاوز الـ SLA.' : 'Notify staff and supervisors of new complaints and SLA breaches.'}</p>
                </div>
                <Switch defaultChecked />
             </div>
          </CardContent>
        </Card>

        {/* Section 2: Broadcast to Customers */}
        <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
          <CardHeader className="bg-muted/10 border-b pb-4">
             <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                <Smartphone className="w-4 h-4" /> {isRtl ? 'إرسال تعميم لتطبيق العملاء' : 'Broadcast to Customer App'}
             </CardTitle>
             <CardDescription className="text-[10px] font-bold">{isRtl ? 'تنبيه فوري يظهر لكافة العملاء داخل التطبيق' : 'Instant notification for all app users'}</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{isRtl ? 'نص الرسالة للعملاء' : 'Message Content'}</Label>
                <Textarea 
                  className="min-h-[100px] font-medium text-xs resize-none bg-muted/20 border-primary/5 focus:bg-background transition-all rounded-lg" 
                  placeholder={isRtl ? 'اكتب الرسالة التي تود ظهورها لكافة العملاء...' : 'Type message for all customers...'}
                />
             </div>
             <div className="flex justify-end">
                <Button onClick={handleSendToCustomers} disabled={isSendingCustomer} className="h-10 px-8 gap-2 bg-primary text-white font-black text-[10px] rounded-md shadow-lg shadow-primary/10">
                   {isSendingCustomer ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-3.5 h-3.5" /> {isRtl ? 'إرسال للعملاء الآن' : 'Send to Customers'}</>}
                </Button>
             </div>
          </CardContent>
        </Card>

        {/* Section 3: Broadcast to Staff */}
        <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
          <CardHeader className="bg-muted/10 border-b pb-4">
             <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-orange-600">
                <Users className="w-4 h-4" /> {isRtl ? 'إرسال تعميم لطاقم العمل' : 'Broadcast to Staff Team'}
             </CardTitle>
             <CardDescription className="text-[10px] font-bold">{isRtl ? 'إرسال تنبيه إداري يظهر لكافة موظفي النظام' : 'Send administrative alert to all system staff'}</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{isRtl ? 'نص التعميم الإداري' : 'Admin Circular Content'}</Label>
                <Textarea 
                  className="min-h-[100px] font-medium text-xs resize-none bg-muted/20 border-primary/5 focus:bg-background transition-all rounded-lg" 
                  placeholder={isRtl ? 'اكتب التعليمات الإدارية الجديدة هنا...' : 'Type administrative instructions here...'}
                />
             </div>
             <div className="flex justify-end">
                <Button onClick={handleSendToStaff} disabled={isSendingStaff} className="h-10 px-8 gap-2 bg-orange-600 hover:bg-orange-700 text-white font-black text-[10px] rounded-md shadow-lg shadow-orange-500/10">
                   {isSendingStaff ? <Loader2 className="w-4 h-4 animate-spin" /> : <><MessageSquare className="w-3.5 h-3.5" /> {isRtl ? 'إرسال للموظفين الآن' : 'Send to Staff'}</>}
                </Button>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Security Footer Note */}
      <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl flex items-start gap-4 shadow-sm mt-4">
         <div className="p-2 bg-white rounded-lg shadow-sm text-primary shrink-0">
            <AlertTriangle className="w-5 h-5" />
         </div>
         <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-tight">{isRtl ? 'بروتوكول البث العام' : 'Public Broadcast Protocol'}</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              {isRtl 
                ? 'يتم تسجيل كافة الرسائل التعميمية في سجل التدقيق فور إرسالها. يرجى مراجعة المحتوى بدقة قبل الإرسال لتجنب أي تضليل في المعلومات المصرفية.' 
                : 'All broadcast messages are recorded in the audit log. Please review content carefully before sending to avoid misinformation.'}
            </p>
         </div>
      </div>
    </div>
  );
}
