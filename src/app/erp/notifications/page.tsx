'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Bell, 
  MessageCircle, 
  RefreshCcw, 
  CheckCircle2, 
  Clock, 
  ChevronLeft,
  ShieldAlert,
  CheckCheck,
  ChevronRight,
  Loader2,
  Inbox,
  Search,
  Filter,
  Check,
  Zap,
  ArrowRightLeft,
  Lock,
  Layers,
  User as UserIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useERP } from '@/context/erp-context';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, updateDoc, doc, writeBatch, where, or, and, orderBy } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function StaffNotificationsPage() {
  const { t, lang, userProfile, normalizeDept, hasPermission } = useERP();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [activeFlow, setActiveFlow] = useState<'all' | 'CUSTOMER_CS' | 'INTERNAL_DEPT'>('all');

  const canUpdateGlobal = hasPermission('staff_notifications', 'u');
  
  // تحديد هل الموظف هو من "مركز التحكم" (CS أو إدارة) أم قسم مختص
  const isControlCenter = useMemo(() => {
    if (!userProfile) return false;
    const dept = normalizeDept(userProfile.department || '');
    return userProfile.role === 'ADMIN' || 
           userProfile.role === 'TOP_MANAGEMENT' || 
           dept === 'customer_service' || 
           !!userProfile.isDeveloper;
  }, [userProfile, normalizeDept]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const notifQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid || !userProfile) return null;
    
    const base = collection(firestore, 'notifications');
    const dept = normalizeDept(userProfile.department || '');
    
    const staffRecipientConstraint = where('recipientType', '==', 'STAFF');

    if (isControlCenter) {
      return query(base, staffRecipientConstraint, orderBy('createdAt', 'desc'));
    }
    
    return query(base, and(
      staffRecipientConstraint,
      or(
        where('userId', '==', user.uid),
        where('targetDepartment', '==', dept)
      )
    ), orderBy('createdAt', 'desc'));
  }, [firestore, user?.uid, userProfile, normalizeDept, isControlCenter]);

  const { data: rawNotifications, isLoading } = useCollection(notifQuery);

  const notifications = useMemo(() => {
    if (!rawNotifications) return [];
    
    return [...rawNotifications]
      .filter(n => {
        // للأقسام المختصة، نقوم بتصفية التنبيهات لتشمل فقط ما يخصهم برمجياً
        if (!isControlCenter && n.flow === 'CUSTOMER_CS' && n.type !== 'TRANSFER') return false;
        
        if (activeFlow !== 'all' && n.flow !== activeFlow) return false;
        if (n.userId && n.userId !== user?.uid) return false;

        const matchesSearch = searchQuery.trim() === '' || 
          (isRtl ? n.titleAr : n.titleEn).toLowerCase().includes(searchQuery.toLowerCase()) ||
          (isRtl ? n.bodyAr : n.bodyEn).toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesType = typeFilter === 'all' || n.type === typeFilter;
        
        return matchesSearch && matchesType;
      });
  }, [rawNotifications, searchQuery, typeFilter, activeFlow, isRtl, user?.uid, isControlCenter]);

  const handleMarkAsRead = async (id: string, isRead: boolean, complaintId?: string) => {
    if (!firestore) return;
    if (!isRead) {
      const ref = doc(firestore, 'notifications', id);
      updateDoc(ref, { isRead: true }).catch(() => {});
    }
    if (complaintId) {
      router.push(`/erp/complaints/${complaintId}`);
    }
  };

  const handleMarkAllRead = async () => {
    if (!canUpdateGlobal || !firestore || !notifications) return;
    const batch = writeBatch(firestore);
    notifications.forEach(n => {
      if (!n.isRead) batch.update(doc(firestore, 'notifications', n.id), { isRead: true });
    });
    await batch.commit();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'STATUS': return RefreshCcw;
      case 'MESSAGE': return MessageCircle;
      case 'SUCCESS': return CheckCircle2;
      case 'SECURITY': return ShieldAlert;
      case 'SYSTEM': return Zap;
      case 'TRANSFER': return ArrowRightLeft;
      default: return Bell;
    }
  };

  const getColorClass = (type: string, isRead: boolean) => {
    if (!isRead) return "bg-premium-gradient text-white shadow-lg scale-105 transition-all";
    switch (type) {
      case 'STATUS': return 'bg-blue-50/20 text-blue-600 border border-blue-500/5';
      case 'MESSAGE': return 'bg-primary/10 text-primary border border-primary/5';
      case 'SUCCESS': return 'bg-green-50/20 text-green-600 border border-green-500/5';
      case 'SECURITY': return 'bg-destructive/10 text-destructive border border-destructive/5';
      case 'SYSTEM': return 'bg-purple-50/20 text-purple-600 border border-purple-500/5';
      case 'TRANSFER': return 'bg-orange-50/20 text-orange-600 border border-orange-500/5';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getSideBorderColor = (type: string) => {
    switch (type) {
      case 'STATUS': return 'bg-blue-500';
      case 'MESSAGE': return 'bg-primary';
      case 'SUCCESS': return 'bg-green-500';
      case 'SECURITY': return 'bg-destructive';
      case 'SYSTEM': return 'bg-purple-500';
      case 'TRANSFER': return 'bg-orange-500';
      default: return 'bg-muted-foreground';
    }
  };

  const typeOptions = isControlCenter ? [
    { value: 'all', label: t('all_types') },
    { value: 'MESSAGE', label: t('notif_customer_reply') },
    { value: 'TRANSFER', label: t('notif_dept_transfer') },
    { value: 'STATUS', label: t('notif_status_update') },
    { value: 'SECURITY', label: t('notif_security_alert') },
  ] : [
    { value: 'all', label: t('all_types') },
    { value: 'MESSAGE', label: isRtl ? 'رسائل خدمة العملاء' : 'CS Messages' },
    { value: 'TRANSFER', label: isRtl ? 'تحويلات واردة للقسم' : 'Incoming Transfers' },
    { value: 'STATUS', label: t('notif_status_update') },
  ];

  if (!mounted) return <div className="flex flex-col items-center justify-center h-[50vh] opacity-30"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-700">
      <div className="bg-hex-pattern opacity-[0.03]" />
      <div className="relative z-10 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
                <Bell className="w-6 h-6" />
             </div>
             <div className={cn("flex flex-col", isRtl ? "text-right" : "text-left")}>
               <h1 className="text-2xl font-black tracking-tight text-foreground">
                 {isControlCenter ? t('staff_notifications') : (isRtl ? 'تنبيهات القسم المختص' : 'Dept Notifications')}
               </h1>
               <p className="text-muted-foreground text-xs font-medium">
                 {isControlCenter ? t('staff_notifications_desc') : (isRtl ? 'متابعة المهام والمراسلات الواردة من مركز خدمة العملاء' : 'Monitor tasks and messages from CS')}
               </p>
             </div>
          </div>
          <button 
            disabled={!canUpdateGlobal}
            onClick={handleMarkAllRead} 
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-md transition-all active:scale-95 group font-bold text-xs",
              canUpdateGlobal ? "bg-primary/5 hover:bg-primary/10 text-primary" : "opacity-30 cursor-not-allowed bg-muted text-muted-foreground"
            )}
          >
            {canUpdateGlobal ? <CheckCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span className="uppercase tracking-tight">{t('mark_all_read')}</span>
          </button>
        </div>

        <div className="bg-card/80 backdrop-blur-md p-1.5 rounded-md border border-border shadow-sm flex flex-col md:flex-row gap-4 items-center">
          {/* إظهار التبويبات فقط لموظفي خدمة العملاء والإدارة */}
          {isControlCenter && (
            <Tabs value={activeFlow} onValueChange={(v: any) => setActiveFlow(v)} className="w-full md:w-auto">
               <TabsList className="bg-muted/40 h-10 p-1">
                  <TabsTrigger value="all" className="text-[10px] font-black uppercase px-4 h-8">{t('all')}</TabsTrigger>
                  <TabsTrigger value="CUSTOMER_CS" className="text-[10px] font-black uppercase px-4 h-8 gap-2"><UserIcon className="w-3 h-3" /> {isRtl ? 'تواصل العملاء' : 'Customer-CS'}</TabsTrigger>
                  <TabsTrigger value="INTERNAL_DEPT" className="text-[10px] font-black uppercase px-4 h-8 gap-2"><Layers className="w-3 h-3" /> {isRtl ? 'المداولات الداخلية' : 'Internal-Dept'}</TabsTrigger>
               </TabsList>
            </Tabs>
          )}

          <div className="relative flex-1 group w-full">
             <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors", isRtl ? "right-3" : "left-3")} />
             <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={t('search_notif_placeholder')} className={cn("h-10 bg-background border-border/50 rounded-md text-xs font-bold focus:ring-4 focus:ring-primary/5 transition-all shadow-inner", isRtl ? "pr-10" : "pl-10")} />
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <button className={cn("w-10 h-10 flex items-center justify-center rounded-md border border-border bg-background shadow-sm transition-all active:scale-90 shrink-0", typeFilter !== 'all' ? "bg-primary text-white border-primary" : "text-primary hover:bg-muted")}>
                <Filter className="w-4.5 h-4.5" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-60 p-1 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
               <div className="p-3 border-b bg-muted/20 rounded-t-xl mb-1"><span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('filter_by_type')}</span></div>
               {typeOptions.map((opt) => (
                 <button key={opt.value} onClick={() => setTypeFilter(opt.value)} className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-xs font-bold hover:bg-primary/5 rounded-lg transition-all mb-0.5 last:mb-0", typeFilter === opt.value ? "bg-primary/10 text-primary" : "hover:bg-primary/5 text-foreground")}>{opt.label}{typeFilter === opt.value && <Check className="w-3.5 h-3.5" />}</button>
               ))}
            </PopoverContent>
          </Popover>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-3 opacity-50"><Loader2 className="w-10 h-10 animate-spin text-primary" /><p className="text-xs font-black uppercase tracking-widest">{t('loading')}</p></div>
        ) : notifications && notifications.length > 0 ? (
          <div className="flex flex-col gap-3 animate-in slide-in-from-bottom-4 duration-500">
            {notifications.map((notif) => {
              const Icon = getIcon(notif.type);
              const timeAgo = notif.createdAt ? formatDistanceToNow(notif.createdAt.toDate(), { addSuffix: true, locale: isRtl ? ar : enUS }) : '';
              return (
                <Card 
                  key={notif.id} 
                  onClick={() => handleMarkAsRead(notif.id, notif.isRead, notif.complaintId)} 
                  className={cn(
                    "border-none shadow-sm transition-all active:scale-[0.99] relative overflow-hidden rounded-md border border-border cursor-pointer group", 
                    !notif.isRead ? "bg-card ring-1 ring-primary/20 shadow-xl" : "bg-card/60 backdrop-blur-sm opacity-80"
                  )}
                >
                  <div className={cn("absolute top-0 w-1 h-full", isRtl ? "right-0" : "left-0", getSideBorderColor(notif.type))} />
                  <CardContent className="p-4 flex gap-4">
                    <div className={cn("shrink-0 w-12 h-12 rounded-lg flex items-center justify-center relative shadow-sm", getColorClass(notif.type, notif.isRead))}>
                      <Icon className="w-5.5 h-5.5" />
                      {!notif.isRead && <span className={cn("absolute -top-1 w-3 h-3 bg-red-500 border-2 border-card rounded-full animate-pulse", isRtl ? "-right-1" : "-left-1")} />}
                    </div>
                    <div className={cn("flex flex-col gap-1 flex-1 min-w-0", isRtl ? "text-right" : "text-left")}>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 truncate">
                           <h3 className={cn("text-[14px] font-black truncate", !notif.isRead ? "text-primary" : "text-muted-foreground")}>{isRtl ? notif.titleAr : notif.titleEn}</h3>
                           {isControlCenter && (
                             <Badge variant="outline" className="text-[8px] font-black border-none bg-muted/40 uppercase px-1.5 opacity-60">{notif.flow === 'CUSTOMER_CS' ? (isRtl ? 'عميل' : 'Customer') : (isRtl ? 'داخلي' : 'Internal')}</Badge>
                           )}
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-bold shrink-0 opacity-60"><Clock className="w-3 h-3" />{timeAgo}</div>
                      </div>
                      <p className={cn("text-[12px] leading-relaxed line-clamp-2", !notif.isRead ? "text-foreground font-medium" : "text-muted-foreground")}>{isRtl ? notif.bodyAr : notif.bodyEn}</p>
                    </div>
                    <div className="flex items-center shrink-0">{isRtl ? <ChevronLeft className="w-5 h-5 text-muted-foreground/30 group-hover:text-primary transition-all group-hover:-translate-x-1" /> : <ChevronRight className="w-5 h-5 text-muted-foreground/30 group-hover:text-primary transition-all group-hover:translate-x-1" />}</div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-40 gap-4 text-center">
             <div className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center">
                <Inbox className="w-12 h-12 text-primary/20" />
             </div>
             <div className="space-y-1.5">
                <p className="font-black text-lg">{t('no_results_found')}</p>
                <p className="text-[12px] text-muted-foreground px-20 leading-relaxed font-medium">
                  {isRtl 
                    ? 'لا توجد تنبيهات جديدة مسجلة حالياً. البلاغات الجديدة والرسائل الموجهة لقسمك ستظهر هنا فور وصولها.' 
                    : 'No new notifications recorded. New complaints and messages routed to your department will appear here.'}
                </p>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
