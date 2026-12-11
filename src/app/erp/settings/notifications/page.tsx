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
  AlertTriangle,
  Globe,
  Check,
  Lock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser } from '@/firebase';
import { 
  doc, 
  onSnapshot, 
  setDoc, 
  serverTimestamp, 
  collection, 
  query, 
  where, 
  getDocs, 
  writeBatch 
} from 'firebase/firestore';
import { logAuditAction } from '@/firebase/non-blocking-updates';

export default function NotificationManagement() {
  const { t, lang, userProfile, hasPermission } = useERP();
  const { user } = useUser();
  const { toast } = useToast();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);
  const isRtl = lang === 'ar';

  // Precision Permissions
  const canBroadcast = hasPermission('notification_management', 'c');
  const canUpdatePolicy = hasPermission('notification_management', 'u');

  // System Settings State
  const [settings, setSettings] = useState({
    isCustomerNotificationsEnabled: true,
    isStaffNotificationsEnabled: true
  });
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Broadcast States - Customer
  const [custTitleAr, setCustTitleAr] = useState('');
  const [custBodyAr, setCustBodyAr] = useState('');
  const [isSendingCustomer, setIsSendingCustomer] = useState(false);

  // Broadcast States - Staff
  const [staffTitleAr, setStaffTitleAr] = useState('');
  const [staffBodyAr, setStaffBodyAr] = useState('');
  const [isSendingStaff, setIsSendingStaff] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (firestore && user?.uid) {
      const unsub = onSnapshot(doc(firestore, 'settings', 'system'), (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setSettings({
            isCustomerNotificationsEnabled: data.isCustomerNotificationsEnabled ?? true,
            isStaffNotificationsEnabled: data.isStaffNotificationsEnabled ?? true
          });
        }
      });
      return () => unsub();
    }
  }, [firestore, user?.uid]);

  const handleToggleSetting = async (key: string, value: boolean) => {
    if (!canUpdatePolicy) {
      toast({ variant: "destructive", title: isRtl ? "صلاحيات محدودة" : "Permission Denied" });
      return;
    }
    if (!firestore || !user?.uid || !userProfile) return;
    try {
      await setDoc(doc(firestore, 'settings', 'system'), {
        [key]: value,
        updatedAt: serverTimestamp()
      }, { merge: true });
      
      logAuditAction(
        firestore,
        { uid: user.uid, name: userProfile.name },
        `تعديل سياسة التنبيهات: ${key} = ${value}`,
        'SETTINGS_CHANGE',
        'Notification Policy',
        'medium'
      );

      toast({
        variant: "success",
        title: isRtl ? "تم التحديث" : "Setting Updated"
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    }
  };

  const handleBroadcast = async (target: 'CUSTOMER' | 'STAFF') => {
    if (!canBroadcast) {
      toast({ variant: "destructive", title: isRtl ? "لا تملك صلاحية البث" : "Broadcast Permission Denied" });
      return;
    }
    if (!firestore || !user?.uid || !userProfile) return;
    
    const isCust = target === 'CUSTOMER';
    const title = isCust ? custTitleAr : staffTitleAr;
    const body = isCust ? custBodyAr : staffBodyAr;

    if (!title || !body) {
      toast({ 
        variant: "warning", 
        title: isRtl ? "بيانات ناقصة" : "Missing Info"
      });
      return;
    }

    isCust ? setIsSendingCustomer(true) : setIsSendingStaff(true);

    try {
      const usersRef = collection(firestore, 'users');
      const q = isCust 
        ? query(usersRef, where('role', '==', 'CUSTOMER'))
        : query(usersRef, where('role', 'in', ['ADMIN', 'MANAGER', 'EMPLOYEE']));
      
      const userSnap = await getDocs(q);
      if (userSnap.empty) {
        toast({ title: isRtl ? "لا يوجد مستخدمين" : "No users found" });
        return;
      }

      const batch = writeBatch(firestore);
      userSnap.docs.forEach((userDoc) => {
        const notifRef = doc(collection(firestore, 'notifications'));
        batch.set(notifRef, {
          userId: userDoc.id,
          recipientType: isCust ? 'CUSTOMER' : 'STAFF',
          titleAr: title,
          titleEn: title,
          bodyAr: body,
          bodyEn: body,
          type: isCust ? 'SYSTEM' : 'SECURITY',
          isRead: false,
          createdAt: serverTimestamp()
        });
      });

      await batch.commit();

      logAuditAction(
        firestore,
        { uid: user.uid, name: userProfile.name },
        `إرسال تعميم جماعي لـ ${isCust ? 'العملاء' : 'الموظفين'}: ${title}`,
        'SYSTEM_ACTION',
        `Broadcast to ${isCust ? 'Customers' : 'Staff'} (${userSnap.size} recipients)`,
        'high'
      );

      toast({
        variant: "success",
        title: isRtl ? "تم البث بنجاح" : "Broadcast Successful"
      });

      if (isCust) { setCustTitleAr(''); setCustBodyAr(''); }
      else { setStaffTitleAr(''); setStaffBodyAr(''); }

    } catch (e: any) {
      toast({ variant: "destructive", title: "Broadcast Error" });
    } finally {
      isCust ? setIsSendingCustomer(false) : setIsSendingStaff(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6 animate-in fade-in duration-700 max-w-5xl mx-auto pb-10" dir={isRtl ? 'rtl' : 'ltr'}>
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
      </div>

      <div className="grid grid-cols-1 gap-6">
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
                <Switch 
                  disabled={!canUpdatePolicy}
                  checked={settings.isCustomerNotificationsEnabled} 
                  onCheckedChange={(v) => handleToggleSetting('isCustomerNotificationsEnabled', v)} 
                />
             </div>
             <div className="h-px bg-border/50" />
             <div className="flex items-center justify-between py-2">
                <div className="space-y-0.5">
                   <Label className="text-sm font-black">{isRtl ? 'إشعارات النظام والموظفين' : 'System & Staff Notifications'}</Label>
                   <p className="text-[10px] text-muted-foreground font-medium">{isRtl ? 'تنبيه الموظفين والمشرفين بالبلاغات الجديدة وتجاوز الـ SLA.' : 'Notify staff and supervisors of new complaints and SLA breaches.'}</p>
                </div>
                <Switch 
                  disabled={!canUpdatePolicy}
                  checked={settings.isStaffNotificationsEnabled} 
                  onCheckedChange={(v) => handleToggleSetting('isStaffNotificationsEnabled', v)} 
                />
             </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50 relative">
          {!canBroadcast && (
            <div className="absolute inset-0 bg-background/60 backdrop-blur-[1px] z-20 flex items-center justify-center flex-col gap-2">
               <Lock className="w-8 h-8 text-muted-foreground/40" />
               <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{isRtl ? 'لا تملك صلاحية البث الجماعي' : 'No Broadcast Permission'}</p>
            </div>
          )}
          <CardHeader className="bg-muted/10 border-b pb-4">
             <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                <Smartphone className="w-4 h-4" /> {isRtl ? 'إرسال تعميم لتطبيق العملاء' : 'Broadcast to Customer App'}
             </CardTitle>
             <CardDescription className="text-[10px] font-bold">{isRtl ? 'تنبيه فوري يظهر لكافة العملاء داخل التطبيق' : 'Instant notification for all app users'}</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
             <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{isRtl ? 'عنوان التعميم' : 'Broadcast Title'}</Label>
                   <Input 
                     disabled={!canBroadcast}
                     value={custTitleAr}
                     onChange={e => setCustTitleAr(e.target.value)}
                     className="h-11 font-bold text-xs bg-muted/20 border-primary/5 focus:bg-background rounded-lg"
                     placeholder={isRtl ? 'مثلاً: تحديث هام في سياسة التحويل' : 'e.g. Important update in transfer policy'}
                   />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{isRtl ? 'نص الرسالة للعملاء' : 'Message Content'}</Label>
                   <Textarea 
                     disabled={!canBroadcast}
                     value={custBodyAr}
                     onChange={e => setCustBodyAr(e.target.value)}
                     className="min-h-[100px] font-medium text-xs resize-none bg-muted/20 border-primary/5 focus:bg-background transition-all rounded-lg" 
                     placeholder={isRtl ? 'اكتب الرسالة التي تود ظهورها لكافة العملاء...' : 'Type message for all customers...'}
                   />
                </div>
             </div>
             <div className="flex justify-end">
                <Button 
                  onClick={() => handleBroadcast('CUSTOMER')} 
                  disabled={isSendingCustomer || !canBroadcast} 
                  className="h-10 px-8 gap-2 bg-primary text-white font-black text-[10px] rounded-md shadow-lg shadow-primary/10 active:scale-95 transition-all"
                >
                   {isSendingCustomer ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-3.5 h-3.5" /> {isRtl ? 'إرسال للعملاء الآن' : 'Send to Customers'}</>}
                </Button>
             </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50 relative">
          {!canBroadcast && (
            <div className="absolute inset-0 bg-background/60 backdrop-blur-[1px] z-20 flex items-center justify-center flex-col gap-2">
               <Lock className="w-8 h-8 text-muted-foreground/40" />
               <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{isRtl ? 'لا تملك صلاحية البث الجماعي' : 'No Broadcast Permission'}</p>
            </div>
          )}
          <CardHeader className="bg-muted/10 border-b pb-4">
             <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-orange-600">
                <Users className="w-4 h-4" /> {isRtl ? 'إرسال تعميم لطاقم العمل' : 'Broadcast to Staff Team'}
             </CardTitle>
             <CardDescription className="text-[10px] font-bold">{isRtl ? 'إرسال تنبيه إداري يظهر لكافة موظفي النظام' : 'Send administrative alert to all system staff'}</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
             <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{isRtl ? 'عنوان التنبيه الإداري' : 'Admin Circular Title'}</Label>
                   <Input 
                     disabled={!canBroadcast}
                     value={staffTitleAr}
                     onChange={e => setStaffTitleAr(e.target.value)}
                     className="h-11 font-bold text-xs bg-muted/20 border-orange-500/10 focus:bg-background rounded-lg"
                     placeholder={isRtl ? 'مثلاً: تعليمات الوردية المسائية' : 'e.g. Evening shift instructions'}
                   />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{isRtl ? 'نص التعميم الإداري' : 'Admin Circular Content'}</Label>
                   <Textarea 
                     disabled={!canBroadcast}
                     value={staffBodyAr}
                     onChange={e => setStaffBodyAr(e.target.value)}
                     className="min-h-[100px] font-medium text-xs resize-none bg-muted/20 border-orange-500/10 focus:bg-background transition-all rounded-lg" 
                     placeholder={isRtl ? 'اكتب التعليمات الإدارية الجديدة هنا...' : 'Type administrative instructions here...'}
                   />
                </div>
             </div>
             <div className="flex justify-end">
                <Button 
                  onClick={() => handleBroadcast('STAFF')} 
                  disabled={isSendingStaff || !canBroadcast} 
                  className="h-10 px-8 gap-2 bg-orange-600 hover:bg-orange-700 text-white font-black text-[10px] rounded-md shadow-lg shadow-orange-500/10 active:scale-95 transition-all"
                >
                   {isSendingStaff ? <Loader2 className="w-4 h-4 animate-spin" /> : <><MessageSquare className="w-3.5 h-3.5" /> {isRtl ? 'إرسال للموظفين الآن' : 'Send to Staff'}</>}
                </Button>
             </div>
          </CardContent>
        </Card>
      </div>

      <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl flex items-start gap-4 shadow-sm mt-4">
         <div className="p-2 bg-white rounded-lg shadow-sm text-primary shrink-0 border border-border/50">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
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
