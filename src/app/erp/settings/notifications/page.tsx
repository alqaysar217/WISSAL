
'use client';

import { useState, useEffect } from 'react';
import { 
  BellRing, 
  Smartphone, 
  Save, 
  Send,
  Users,
  ShieldCheck,
  Loader2,
  AlertTriangle,
  Lock,
  Check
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

  const canBroadcast = hasPermission('notification_management', 'c');
  const canUpdatePolicy = hasPermission('notification_management', 'u');

  const [settings, setSettings] = useState({
    isCustomerNotificationsEnabled: true,
    isStaffNotificationsEnabled: true
  });

  const [custTitleAr, setCustTitleAr] = useState('');
  const [custBodyAr, setCustBodyAr] = useState('');
  const [isSendingCustomer, setIsSendingCustomer] = useState(false);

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
    if (!firestore || !user?.uid) return;
    try {
      await setDoc(doc(firestore, 'settings', 'system'), {
        [key]: value,
        updatedAt: serverTimestamp()
      }, { merge: true });
      toast({ variant: "success", title: isRtl ? "تم التحديث" : "Updated" });
    } catch (e) {}
  };

  const handleBroadcast = async (target: 'CUSTOMER' | 'STAFF') => {
    if (!canBroadcast || !firestore || !user?.uid) return;
    
    const isCust = target === 'CUSTOMER';
    const title = isCust ? custTitleAr : staffTitleAr;
    const body = isCust ? custBodyAr : staffBodyAr;

    if (!title || !body) return;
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
      // البث الجماعي هو إشعار خاص لكل مستخدم لضمان الخصوصية والمساءلة
      userSnap.docs.forEach((userDoc) => {
        const notifRef = doc(collection(firestore, 'privateNotifications'));
        batch.set(notifRef, {
          userId: userDoc.id,
          recipientType: isCust ? 'CUSTOMER' : 'STAFF',
          titleAr: title,
          titleEn: title,
          bodyAr: body,
          bodyEn: body,
          type: isCust ? 'SYSTEM' : 'SECURITY',
          isRead: false,
          actorId: user.uid,
          createdAt: serverTimestamp()
        });
      });

      await batch.commit();
      logAuditAction(firestore, { uid: user.uid, name: userProfile?.name || 'Admin' }, `Broadcast to ${target}: ${title}`, 'SYSTEM_ACTION', 'Global Alert', 'high');
      
      toast({ variant: "success", title: isRtl ? "تم البث بنجاح" : "Broadcast Successful" });
      if (isCust) { setCustTitleAr(''); setCustBodyAr(''); }
      else { setStaffTitleAr(''); setStaffBodyAr(''); }
    } catch (e) {
      toast({ variant: "destructive", title: "Broadcast Error" });
    } finally {
      isCust ? setIsSendingCustomer(false) : setIsSendingStaff(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6 animate-in fade-in duration-700 max-w-5xl mx-auto pb-10" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border shadow-sm"><BellRing className="w-6 h-6" /></div>
        <h1 className="text-2xl font-black text-foreground tracking-tight">{t('notification_management')}</h1>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50">
          <CardHeader className="bg-muted/30 border-b pb-4">
             <CardTitle className="text-sm font-black uppercase flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-primary" /> تفعيل التنبيهات</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
             <div className="flex items-center justify-between py-2">
                <div className="space-y-0.5"><Label className="text-sm font-black">إشعارات تطبيق العملاء</Label><p className="text-[10px] text-muted-foreground">تنبيه العميل عند تغيير الحالة.</p></div>
                <Switch disabled={!canUpdatePolicy} checked={settings.isCustomerNotificationsEnabled} onCheckedChange={(v) => handleToggleSetting('isCustomerNotificationsEnabled', v)} />
             </div>
             <div className="h-px bg-border/50" />
             <div className="flex items-center justify-between py-2">
                <div className="space-y-0.5"><Label className="text-sm font-black">إشعارات النظام والموظفين</Label><p className="text-[10px] text-muted-foreground">تنبيه الموظفين بالبلاغات الجديدة.</p></div>
                <Switch disabled={!canUpdatePolicy} checked={settings.isStaffNotificationsEnabled} onCheckedChange={(v) => handleToggleSetting('isStaffNotificationsEnabled', v)} />
             </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 relative overflow-hidden">
          {!canBroadcast && <div className="absolute inset-0 bg-background/60 backdrop-blur-[1px] z-20 flex items-center justify-center flex-col gap-2"><Lock className="w-8 h-8 text-muted-foreground/40" /><p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">مغلق</p></div>}
          <CardHeader className="bg-muted/10 border-b pb-4"><CardTitle className="text-sm font-black uppercase flex items-center gap-2 text-primary"><Smartphone className="w-4 h-4" /> بث للعملاء</CardTitle></CardHeader>
          <CardContent className="p-6 space-y-4">
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase">عنوان التعميم</Label><Input disabled={!canBroadcast} value={custTitleAr} onChange={e => setCustTitleAr(e.target.value)} className="h-11 font-bold text-xs bg-muted/20" placeholder="مثلاً: تحديث هام" /></div>
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase">الرسالة</Label><Textarea disabled={!canBroadcast} value={custBodyAr} onChange={e => setCustBodyAr(e.target.value)} className="min-h-[100px] font-medium text-xs resize-none bg-muted/20" placeholder="نص الرسالة..." /></div>
             <div className="flex justify-end"><Button onClick={() => handleBroadcast('CUSTOMER')} disabled={isSendingCustomer || !canBroadcast} className="h-10 px-8 gap-2 bg-primary text-white font-black text-[10px] rounded-md">{isSendingCustomer ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}</Button></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
