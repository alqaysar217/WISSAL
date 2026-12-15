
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
  Check,
  Building2,
  LayoutGrid
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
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
  const { t, lang, userProfile, hasPermission, allRealDepts } = useERP();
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

  // Customer Broadcast State
  const [custTitleAr, setCustTitleAr] = useState('');
  const [custBodyAr, setCustBodyAr] = useState('');
  const [isSendingCustomer, setIsSendingCustomer] = useState(false);

  // Staff Broadcast State
  const [staffTitleAr, setStaffTitleAr] = useState('');
  const [staffBodyAr, setStaffBodyAr] = useState('');
  const [selectedStaffDept, setSelectedStaffDept] = useState('all');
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

    if (!title.trim() || !body.trim()) {
      toast({ variant: "destructive", title: isRtl ? "بيانات ناقصة" : "Missing Data" });
      return;
    }

    isCust ? setIsSendingCustomer(true) : setIsSendingStaff(true);

    try {
      const usersRef = collection(firestore, 'users');
      let q;
      
      if (isCust) {
        q = query(usersRef, where('role', '==', 'CUSTOMER'));
      } else {
        const staffRoles = ['ADMIN', 'MANAGER', 'EMPLOYEE', 'TOP_MANAGEMENT'];
        if (selectedStaffDept === 'all') {
          q = query(usersRef, where('role', 'in', staffRoles));
        } else {
          q = query(usersRef, where('role', 'in', staffRoles), where('department', '==', selectedStaffDept));
        }
      }
      
      const userSnap = await getDocs(q);
      if (userSnap.empty) {
        toast({ title: isRtl ? "لا يوجد مستخدمين مطابقين" : "No matching users found" });
        isCust ? setIsSendingCustomer(false) : setIsSendingStaff(false);
        return;
      }

      const batch = writeBatch(firestore);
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
      
      const auditMsg = isCust 
        ? `بث جماعي لكافة العملاء: ${title}` 
        : `بث إداري لـ ${selectedStaffDept === 'all' ? 'كافة الأقسام' : 'قسم محدد'}: ${title}`;

      logAuditAction(firestore, { uid: user.uid, name: userProfile?.name || 'Admin' }, auditMsg, 'SYSTEM_ACTION', 'Global Broadcast', 'high');
      
      toast({ variant: "success", title: isRtl ? "تم الإرسال بنجاح" : "Broadcast Successful" });
      
      if (isCust) { 
        setCustTitleAr(''); 
        setCustBodyAr(''); 
      } else { 
        setStaffTitleAr(''); 
        setStaffBodyAr(''); 
        setSelectedStaffDept('all');
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Broadcast Error" });
    } finally {
      isCust ? setIsSendingCustomer(false) : setIsSendingStaff(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6 animate-in fade-in duration-700 max-w-5xl mx-auto pb-20" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm transition-transform hover:scale-105">
          <BellRing className="w-6 h-6" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-2xl font-black text-foreground tracking-tight uppercase leading-none mb-1">{t('notification_management')}</h1>
          <p className="text-muted-foreground text-xs font-medium uppercase tracking-widest opacity-60">التحكم في سياسات التنبيه وبث التعميمات</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* 1. Global Activation Settings */}
        <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
          <CardHeader className="bg-muted/30 border-b pb-4">
             <CardTitle className="text-sm font-black uppercase flex items-center gap-2">
               <ShieldCheck className="w-4 h-4 text-primary" /> سياسات التفعيل
             </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
             <div className="flex items-center justify-between py-2 group">
                <div className="space-y-0.5">
                  <Label className="text-sm font-black group-hover:text-primary transition-colors">إشعارات تطبيق العملاء</Label>
                  <p className="text-[10px] text-muted-foreground font-medium">تنبيه العميل آلياً عند تغيير حالة البلاغ أو الرد عليه.</p>
                </div>
                <Switch disabled={!canUpdatePolicy} checked={settings.isCustomerNotificationsEnabled} onCheckedChange={(v) => handleToggleSetting('isCustomerNotificationsEnabled', v)} />
             </div>
             <div className="h-px bg-border/50" />
             <div className="flex items-center justify-between py-2 group">
                <div className="space-y-0.5">
                  <Label className="text-sm font-black group-hover:text-primary transition-colors">إشعارات النظام والموظفين</Label>
                  <p className="text-[10px] text-muted-foreground font-medium">تنبيه طاقم العمل بالبلاغات الجديدة والتحويلات الإدارية.</p>
                </div>
                <Switch disabled={!canUpdatePolicy} checked={settings.isStaffNotificationsEnabled} onCheckedChange={(v) => handleToggleSetting('isStaffNotificationsEnabled', v)} />
             </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 2. Broadcast to Staff (The Requested Change) */}
          <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 relative overflow-hidden flex flex-col">
            {!canBroadcast && (
              <div className="absolute inset-0 bg-background/60 backdrop-blur-[1px] z-20 flex items-center justify-center flex-col gap-2">
                <Lock className="w-8 h-8 text-muted-foreground/40" />
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">صلاحية البث مغلقة</p>
              </div>
            )}
            <CardHeader className="bg-primary/5 border-b pb-4">
              <CardTitle className="text-sm font-black uppercase flex items-center gap-2 text-primary">
                <Users className="w-4 h-4" /> بث للموظفين (تعميم إداري)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-5 flex-1">
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">توجيه الإشعار إلى</Label>
                  <Select disabled={!canBroadcast} value={selectedStaffDept} onValueChange={setSelectedStaffDept}>
                    <SelectTrigger className="h-11 font-bold bg-muted/20 border-primary/5 rounded-lg shadow-inner">
                      <SelectValue placeholder="اختر القسم المستهدف" />
                    </SelectTrigger>
                    <SelectContent className="font-bold">
                       <SelectItem value="all" className="font-black text-primary">كافة الإدارات والأقسام</SelectItem>
                       {allRealDepts.map(dept => (
                         <SelectItem key={dept.id} value={dept.id}>{isRtl ? dept.nameAr : dept.nameEn}</SelectItem>
                       ))}
                    </SelectContent>
                  </Select>
               </div>

               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">عنوان التعميم</Label>
                  <Input 
                    disabled={!canBroadcast} 
                    value={staffTitleAr} 
                    onChange={e => setStaffTitleAr(e.target.value)} 
                    className="h-11 font-bold text-xs bg-muted/20 border-primary/5 rounded-lg focus:bg-background transition-all" 
                    placeholder="مثلاً: تنبيه أمني عاجل" 
                  />
               </div>
               
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">نص الرسالة الإدارية</Label>
                  <Textarea 
                    disabled={!canBroadcast} 
                    value={staffBodyAr} 
                    onChange={e => setStaffBodyAr(e.target.value)} 
                    className="min-h-[120px] font-medium text-xs resize-none bg-muted/20 border-primary/5 rounded-lg focus:bg-background transition-all" 
                    placeholder="اكتب هنا التعليمات التي تود وصولها لطاقم العمل..." 
                  />
               </div>
            </CardContent>
            <div className="p-6 bg-muted/10 border-t flex justify-end">
               <Button 
                 onClick={() => handleBroadcast('STAFF')} 
                 disabled={isSendingStaff || !canBroadcast || !staffTitleAr || !staffBodyAr} 
                 className="h-11 px-10 gap-2 bg-primary hover:bg-primary/90 text-white font-black text-xs rounded-lg shadow-lg active:scale-95 transition-all"
               >
                 {isSendingStaff ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-3.5 h-3.5" /> إرسال للموظفين</>}
               </Button>
            </div>
          </Card>

          {/* 3. Broadcast to Customers */}
          <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 relative overflow-hidden flex flex-col">
            {!canBroadcast && (
              <div className="absolute inset-0 bg-background/60 backdrop-blur-[1px] z-20 flex items-center justify-center flex-col gap-2">
                <Lock className="w-8 h-8 text-muted-foreground/40" />
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">صلاحية البث مغلقة</p>
              </div>
            )}
            <CardHeader className="bg-orange-500/5 border-b pb-4">
              <CardTitle className="text-sm font-black uppercase flex items-center gap-2 text-orange-600">
                <Smartphone className="w-4 h-4" /> بث للعملاء (إشعار عام)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-5 flex-1">
               <div className="p-4 bg-orange-500/5 border border-orange-500/10 rounded-lg flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                  <p className="text-[10px] font-bold text-orange-700 leading-relaxed">
                    تنبيه: هذا الإشعار سيصل لكافة عملاء البنك المسجلين في التطبيق. يرجى توخي الحذر في صياغة المحتوى.
                  </p>
               </div>

               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">عنوان التنبيه</Label>
                  <Input 
                    disabled={!canBroadcast} 
                    value={custTitleAr} 
                    onChange={e => setCustTitleAr(e.target.value)} 
                    className="h-11 font-bold text-xs bg-muted/20 border-orange-500/5 rounded-lg focus:bg-background transition-all" 
                    placeholder="مثلاً: تحديث جديد للخدمات" 
                  />
               </div>
               
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">نص الإشعار</Label>
                  <Textarea 
                    disabled={!canBroadcast} 
                    value={custBodyAr} 
                    onChange={e => setCustBodyAr(e.target.value)} 
                    className="min-h-[120px] font-medium text-xs resize-none bg-muted/20 border-orange-500/5 rounded-lg focus:bg-background transition-all" 
                    placeholder="اكتب هنا الرسالة الموجهة لعملاء البنك..." 
                  />
               </div>
            </CardContent>
            <div className="p-6 bg-muted/10 border-t flex justify-end">
               <Button 
                 onClick={() => handleBroadcast('CUSTOMER')} 
                 disabled={isSendingCustomer || !canBroadcast || !custTitleAr || !custBodyAr} 
                 className="h-11 px-10 gap-2 bg-orange-600 hover:bg-orange-700 text-white font-black text-xs rounded-lg shadow-lg active:scale-95 transition-all"
               >
                 {isSendingCustomer ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-3.5 h-3.5" /> بث للعملاء</>}
               </Button>
            </div>
          </Card>
        </div>
      </div>

      <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl flex items-start gap-4 shadow-sm">
         <div className="p-2.5 bg-white rounded-lg shadow-sm text-primary shrink-0 border border-border/50">
            <ShieldCheck className="w-5 h-5" />
         </div>
         <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-tight">{isRtl ? "ملاحظة حول البث الجماعي" : "Broadcast Protocol"}</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              {isRtl 
                ? "يتم تسجيل كافة عمليات البث في سجل التدقيق (Audit Log) باسم الموظف المنفذ. الإشعارات الجماعية تصل كرسائل تنبيه خاصة في حسابات المستخدمين المستهدفين." 
                : "All broadcast operations are recorded in the Audit Log. Mass notifications reach the targeted users as private alert messages."}
            </p>
         </div>
      </div>
    </div>
  );
}
