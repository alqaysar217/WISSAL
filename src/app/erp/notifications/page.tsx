
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
  User as UserIcon,
  Calendar,
  Download,
  RotateCcw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useERP } from '@/context/erp-context';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, updateDoc, doc, writeBatch, where, and, orderBy, Timestamp } from 'firebase/firestore';
import { format, formatDistanceToNow } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/**
 * بيانات تنبيهات تجريبية مكثفة (Mock Data)
 * تركز على طاقم الموظفات والعملاء العرب مع تنوع الحالات التشغيلية
 */
const MOCK_NOTIFICATIONS = [
  { 
    id: 'mn1', 
    type: 'TRANSFER', 
    titleAr: 'بلاغ محوّل جديد للقسم', 
    titleEn: 'New Transferred Ticket', 
    bodyAr: 'قامت الموظفة ساره بن جوبح بتحويل البلاغ رقم WD-2026-0512 لقسمكم للمراجعة الفنية.', 
    bodyEn: 'Sarah transferred ticket WD-2026-0512 to your dept.', 
    complaintId: 'c1', 
    targetDepartment: 'cards',
    isRead: false, 
    createdAt: Timestamp.fromDate(new Date(Date.now() - 120000)) 
  },
  { 
    id: 'mn2', 
    type: 'MESSAGE', 
    titleAr: 'رد جديد من العميل: سعيد بن دول', 
    titleEn: 'New Customer Reply', 
    bodyAr: 'قام العميل بإرسال استفسار إضافي حول حالة الحوالة الدولية المعلقة.', 
    bodyEn: 'Customer sent an additional inquiry regarding the pending intl transfer.', 
    complaintId: 'c2', 
    isRead: false, 
    createdAt: Timestamp.fromDate(new Date(Date.now() - 600000)) 
  },
  { 
    id: 'mn3', 
    type: 'SECURITY', 
    titleAr: 'تنبيه تجاوز مهلة (SLA) حرج', 
    titleEn: 'Critical SLA Breach Alert', 
    bodyAr: 'تنبيه: البلاغ رقم WD-2026-0488 (اعتراض مالي) تجاوز المهلة المحددة للحل.', 
    bodyEn: 'Alert: Ticket WD-2026-0488 (Financial Dispute) exceeded deadline.', 
    complaintId: 'c3', 
    isRead: false, 
    createdAt: Timestamp.fromDate(new Date(Date.now() - 1800000)) 
  },
  { 
    id: 'mn4', 
    type: 'STATUS', 
    titleAr: 'تم استلام المهمة من زميلة', 
    titleEn: 'Task Ownership Taken', 
    bodyAr: 'قامت الزميلة عبير مقرم باستلام البلاغ الذي قمتِ بتحويله للقسم مسبقاً.', 
    bodyEn: 'Abeer took ownership of the ticket you transferred earlier.', 
    complaintId: 'c4', 
    isRead: true, 
    createdAt: Timestamp.fromDate(new Date(Date.now() - 7200000)) 
  },
  { 
    id: 'mn5', 
    type: 'SUCCESS', 
    titleAr: 'اعتماد حل البلاغ نهائياً', 
    titleEn: 'Resolution Approved', 
    bodyAr: 'قامت مديرة القسم آسيا بن عبيد باعتماد الحل المقترح وإغلاق ملف البلاغ.', 
    bodyEn: 'Manager Asia approved the proposed resolution and closed the ticket.', 
    complaintId: 'c5', 
    isRead: true, 
    createdAt: Timestamp.fromDate(new Date(Date.now() - 86400000)) 
  },
  { 
    id: 'mn6', 
    type: 'MESSAGE', 
    titleAr: 'ملاحظة داخلية من: حنين باوزير', 
    titleEn: 'Internal Note from Haneen', 
    bodyAr: 'تم فحص العملية تقنياً، يرجى إخطار العميل بضرورة مراجعة الفرع الرئيسي.', 
    bodyEn: 'Technical check complete, please notify customer to visit HQ.', 
    complaintId: 'c6', 
    isRead: false, 
    createdAt: Timestamp.fromDate(new Date(Date.now() - 300000)) 
  },
  { 
    id: 'mn7', 
    type: 'TRANSFER', 
    titleAr: 'إعادة بلاغ للمراجعة (عكسي)', 
    titleEn: 'Ticket Returned for Review', 
    bodyAr: 'قامت الموظفة فاطمة باطويل بإعادة البلاغ لخدمة العملاء لعدم اكتمال المرفقات.', 
    bodyEn: 'Fatima E returned the ticket to CS due to incomplete attachments.', 
    complaintId: 'c7', 
    targetDepartment: 'customer_service',
    isRead: false, 
    createdAt: Timestamp.fromDate(new Date(Date.now() - 15000000)) 
  },
  { 
    id: 'mn8', 
    type: 'STATUS', 
    titleAr: 'تعميم إداري: تحديث أوقات الوردية', 
    titleEn: 'Admin: Shift Time Update', 
    bodyAr: 'يرجى العلم بأنه تم تعديل أوقات الوردية المسائية لتبدأ من الساعة 4 عصراً.', 
    bodyEn: 'Please note the evening shift now starts at 4 PM.', 
    isRead: false, 
    createdAt: Timestamp.fromDate(new Date(Date.now() - 25000000)) 
  },
  { 
    id: 'mn9', 
    type: 'MESSAGE', 
    titleAr: 'رد جديد من العميل: آمنة باقطيان', 
    titleEn: 'New Customer Reply', 
    bodyAr: 'أرفقت العميلة صورة إيصال السداد الجديد في محادثة البلاغ.', 
    bodyEn: 'Customer attached a new payment receipt in the chat.', 
    complaintId: 'c8', 
    isRead: false, 
    createdAt: Timestamp.fromDate(new Date(Date.now() - 420000)) 
  },
  { 
    id: 'mn10', 
    type: 'STATUS', 
    titleAr: 'تأسيس بلاغ يدوي جديد', 
    titleEn: 'New Manual Ticket Raised', 
    bodyAr: 'قامت الموظفة فاطمة بازياد برفع بلاغ يدوي للعميل خالد اليافعي.', 
    bodyEn: 'Fatima O raised a manual ticket for Khalid Al-Yafei.', 
    complaintId: 'c9', 
    isRead: true, 
    createdAt: Timestamp.fromDate(new Date(Date.now() - 3600000)) 
  },
  { 
    id: 'mn11', 
    type: 'SECURITY', 
    titleAr: 'تنبيه أمني: رصد نشاط مشبوه', 
    titleEn: 'Security Alert: Suspicious Activity', 
    bodyAr: 'تم رصد محاولات دخول متكررة فاشلة لحساب الموظفة في مدينة سيئون.', 
    bodyEn: 'Repeated failed login attempts detected for staff account in Seiyun.', 
    isRead: false, 
    createdAt: Timestamp.fromDate(new Date(Date.now() - 90000)) 
  },
  { 
    id: 'mn12', 
    type: 'SUCCESS', 
    titleAr: 'تم استلام رد العميل بنجاح', 
    titleEn: 'Customer Reply Received', 
    bodyAr: 'أكد العميل أحمد المشجري استلامه للمبلغ المسترد وإغلاق الشكوى.', 
    bodyEn: 'Customer Ahmed confirmed receipt of refund and ticket closure.', 
    complaintId: 'c10', 
    isRead: true, 
    createdAt: Timestamp.fromDate(new Date(Date.now() - 172800000)) 
  }
];

export default function StaffNotificationsPage() {
  const { t, lang, userProfile, isControlCenter, userDept, allRealDepts, getDeptName, normalizeDept } = useERP();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [readFilter, setReadFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  // جلب الإشعارات الخاصة
  const privateNotifQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(collection(firestore, 'privateNotifications'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
  }, [firestore, user?.uid]);
  const { data: privateNotifs, isLoading: isPrivLoading } = useCollection(privateNotifQuery);

  // جلب الإشعارات العامة للقسم
  const publicNotifQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const q = isControlCenter 
      ? query(collection(firestore, 'publicNotifications'), orderBy('createdAt', 'desc'))
      : query(collection(firestore, 'publicNotifications'), where('targetDepartment', '==', userDept), orderBy('createdAt', 'desc'));
    return q;
  }, [firestore, userProfile, userDept, isControlCenter]);
  const { data: publicNotifs, isLoading: isPubLoading } = useCollection(publicNotifQuery);

  const notifications = useMemo(() => {
    // دمج البيانات الحقيقية مع البيانات التجريبية المتنوعة
    const combined = [...(privateNotifs || []), ...(publicNotifs || []), ...MOCK_NOTIFICATIONS];
    
    return combined
      .filter(n => {
        // حجب الإشعارات التي تسبب فيها المستخدم الحالي
        if (n.actorId === user?.uid) return false;
        
        const matchesSearch = searchQuery.trim() === '' || 
          (isRtl ? n.titleAr : n.titleEn).toLowerCase().includes(searchQuery.toLowerCase()) ||
          (isRtl ? n.bodyAr : n.bodyEn).toLowerCase().includes(searchQuery.toLowerCase());
          
        const matchesType = typeFilter === 'all' || n.type === typeFilter;
        
        // تصفية حسب حالة القراءة
        const matchesRead = readFilter === 'all' || 
                            (readFilter === 'unread' && !n.isRead) ||
                            (readFilter === 'read' && n.isRead);

        // تصفية حسب القسم
        const matchesDept = deptFilter === 'all' || normalizeDept(n.targetDepartment || '') === normalizeDept(deptFilter);

        // تصفية حسب التاريخ
        const itemDate = n.createdAt?.toDate();
        const itemDateStr = itemDate ? format(itemDate, 'yyyy-MM-dd') : '';
        const matchesFrom = !dateFrom || itemDateStr >= dateFrom;
        const matchesTo = !dateTo || itemDateStr <= dateTo;

        return matchesSearch && matchesType && matchesRead && matchesDept && matchesFrom && matchesTo;
      })
      .sort((a, b) => {
        const dateA = a.createdAt?.toMillis() || 0;
        const dateB = b.createdAt?.toMillis() || 0;
        return dateB - dateA;
      });
  }, [privateNotifs, publicNotifs, searchQuery, typeFilter, readFilter, deptFilter, dateFrom, dateTo, isRtl, user?.uid, normalizeDept]);

  const handleMarkAsRead = async (notif: any) => {
    if (!firestore) return;
    
    // إذا كان إشعاراً تجريبياً، فقط ننتقل للبلاغ (إذا وجد)
    if (notif.id.startsWith('mn')) {
        if (notif.complaintId) router.push(`/erp/complaints/${notif.complaintId}`);
        return;
    }

    if (!notif.isRead) {
        const colName = notif.userId ? 'privateNotifications' : 'publicNotifications';
        updateDoc(doc(firestore, colName, notif.id), { isRead: true }).catch(() => {});
    }
    
    if (notif.complaintId) router.push(`/erp/complaints/${notif.complaintId}`);
  };

  const handleMarkAllRead = async () => {
    if (!firestore || !notifications) return;
    const batch = writeBatch(firestore);
    notifications.forEach(n => {
      // تجاهل البيانات التجريبية في عملية التحديث لـ Firestore
      if (!n.isRead && !n.id.startsWith('mn')) {
        const colName = n.userId ? 'privateNotifications' : 'publicNotifications';
        batch.update(doc(firestore, colName, n.id), { isRead: true });
      }
    });
    await batch.commit();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setReadFilter('all');
    setDeptFilter('all');
    setDateFrom('');
    setDateTo('');
  };

  const handleExport = () => {
    if (notifications.length === 0) return;
    const headers = isRtl 
      ? "العنوان,التاريخ,الحالة,المحتوى\n"
      : "Title,Date,Status,Body\n";
    
    const rows = notifications.map(n => {
      const dateStr = n.createdAt ? format(n.createdAt.toDate(), 'yyyy-MM-dd HH:mm') : '---';
      const statusStr = n.isRead ? (isRtl ? 'مقروء' : 'Read') : (isRtl ? 'غير مقروء' : 'Unread');
      return `"${isRtl ? n.titleAr : n.titleEn}","${dateStr}","${statusStr}","${(isRtl ? n.bodyAr : n.bodyEn).replace(/"/g, '""')}"`;
    }).join("\n");

    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `staff_notifications_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'STATUS': return RefreshCcw;
      case 'MESSAGE': return MessageCircle;
      case 'SUCCESS': return CheckCircle2;
      case 'SECURITY': return ShieldAlert;
      case 'TRANSFER': return ArrowRightLeft;
      default: return Bell;
    }
  };

  const getColorClass = (type: string, isRead: boolean) => {
    if (!isRead) return "bg-premium-gradient text-white shadow-lg scale-105";
    switch (type) {
      case 'STATUS': return 'bg-blue-50/20 text-blue-600 border';
      case 'MESSAGE': return 'bg-primary/10 text-primary border';
      case 'SUCCESS': return 'bg-green-50/20 text-green-600 border';
      case 'SECURITY': return 'bg-destructive/10 text-destructive border';
      case 'TRANSFER': return 'bg-orange-50/20 text-orange-600 border';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  if (!mounted) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-6 animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* الجزء العلوي الثابت */}
      <div className="shrink-0 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm transition-transform hover:scale-105">
              <Bell className="w-6 h-6" />
            </div>
            <div className={cn("flex flex-col", isRtl ? "text-right" : "text-left")}>
              <h1 className="text-2xl font-black tracking-tight text-foreground uppercase leading-none mb-1">{t('staff_notifications')}</h1>
              <p className="text-muted-foreground text-xs font-medium">{t('staff_notifications_desc')}</p>
            </div>
          </div>
          <button onClick={handleMarkAllRead} className="flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary/5 hover:bg-primary/10 text-primary font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 shadow-sm border border-primary/10">
            <CheckCheck className="w-4 h-4" /> {t('mark_all_read')}
          </button>
        </div>

        <div className="bg-card/80 backdrop-blur-md p-1.5 rounded-md border border-border shadow-sm flex flex-col md:flex-row gap-3 items-center transition-colors">
          <div className="relative flex-1 group w-full">
            <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
            <Input 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)} 
              placeholder={t('search_notif_placeholder')} 
              className={cn("h-11 bg-background border-border/50 focus:ring-4 focus:ring-primary/5 rounded-md text-[11px] font-bold transition-all", isRtl ? "pr-10" : "pl-10")} 
            />
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("h-11 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0", (dateFrom || dateTo) && "bg-primary text-white border-primary")}>
                <Calendar className="w-4 h-4 text-primary" /> {t('period')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"} dir={isRtl ? 'rtl' : 'ltr'}>
              <div className="space-y-4">
                <div className="space-y-1">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</Label>
                  <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full h-9 px-3 rounded-md border text-xs font-bold bg-background outline-none" />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</Label>
                  <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full h-9 px-3 rounded-md border text-xs font-bold bg-background outline-none" />
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("h-11 px-4 gap-2 border-border font-bold text-xs bg-background transition-all rounded-md shadow-sm shrink-0", (typeFilter !== 'all' || readFilter !== 'all' || deptFilter !== 'all') ? "bg-primary text-white border-primary" : "hover:bg-muted")}>
                <Filter className="w-3.5 h-3.5" /> {t('filters')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"} dir={isRtl ? 'rtl' : 'ltr'}>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('filter_by_type')}</Label>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="h-9 font-bold text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent className="font-bold">
                      <SelectItem value="all">{t('all_types')}</SelectItem>
                      {['STATUS', 'MESSAGE', 'TRANSFER', 'SECURITY', 'SUCCESS'].map(type => (
                        <SelectItem key={type} value={type}>{t(('notif_' + type.toLowerCase()) as any)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{isRtl ? 'حالة القراءة' : 'Read Status'}</Label>
                  <Select value={readFilter} onValueChange={setReadFilter}>
                    <SelectTrigger className="h-9 font-bold text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent className="font-bold">
                      <SelectItem value="all">{t('all')}</SelectItem>
                      <SelectItem value="unread">{isRtl ? 'غير مقروء' : 'Unread'}</SelectItem>
                      <SelectItem value="read">{isRtl ? 'مقروء' : 'Read'}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {isControlCenter && (
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('departments')}</Label>
                    <Select value={deptFilter} onValueChange={setDeptFilter}>
                      <SelectTrigger className="h-9 font-bold text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent className="font-bold">
                        <SelectItem value="all">{t('all')}</SelectItem>
                        {allRealDepts.map(d => (
                          <SelectItem key={d.id} value={d.id}>{isRtl ? d.nameAr : d.nameEn}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </PopoverContent>
          </Popover>

          <Button 
            variant="outline" 
            onClick={handleExport}
            className="h-11 px-4 gap-2 border-border font-bold text-xs bg-background transition-all rounded-md shadow-sm shrink-0 hover:bg-muted"
          >
            <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
          </Button>

          <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-destructive rounded-md transition-colors" onClick={handleResetFilters}>
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* منطقة القائمة القابلة للتمرير */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 pb-20">
        {isPrivLoading || isPubLoading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-3 opacity-50">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-xs font-black uppercase tracking-widest">{t('loading')}</p>
          </div>
        ) : notifications.length > 0 ? (
          <div className="flex flex-col gap-3">
            {notifications.map((notif) => {
              const Icon = getIcon(notif.type);
              const timeAgo = notif.createdAt ? formatDistanceToNow(notif.createdAt.toDate(), { addSuffix: true, locale: isRtl ? ar : enUS }) : '';
              return (
                <Card key={notif.id} onClick={() => handleMarkAsRead(notif)} className={cn("border shadow-sm transition-all relative overflow-hidden rounded-md cursor-pointer group", !notif.isRead ? "bg-card ring-1 ring-primary/20 shadow-xl" : "bg-card/60 opacity-80 hover:bg-card/80")}>
                  <div className={cn("absolute top-0 w-1 h-full", isRtl ? "right-0" : "left-0", notif.userId ? "bg-primary" : "bg-orange-500")} />
                  <CardContent className="p-4 flex gap-4">
                    <div className={cn("shrink-0 w-12 h-12 rounded-lg flex items-center justify-center relative transition-transform group-hover:scale-105", getColorClass(notif.type, notif.isRead))}>
                      <Icon className="w-5.5 h-5.5" />
                    </div>
                    <div className={cn("flex flex-col gap-1 flex-1 min-w-0", isRtl ? "text-right" : "text-left")}>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 truncate">
                          <h3 className={cn("text-[14px] font-black truncate leading-none", !notif.isRead ? "text-primary" : "text-muted-foreground")}>{isRtl ? notif.titleAr : notif.titleEn}</h3>
                          <Badge variant="outline" className={cn("text-[8px] font-black border-none px-1.5 py-0.5 h-4 uppercase tracking-tighter", notif.userId ? "bg-primary/5 text-primary" : "bg-orange-500/10 text-orange-600")}>
                            {notif.userId ? (isRtl ? 'إجراء خاص' : 'Private') : (isRtl ? 'إشعار القسم' : 'Public')}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-bold shrink-0 opacity-60"><Clock className="w-3 h-3" />{timeAgo}</div>
                      </div>
                      <p className={cn("text-[12.5px] leading-relaxed line-clamp-2 font-bold", !notif.isRead ? "text-foreground" : "text-muted-foreground")}>{isRtl ? notif.bodyAr : notif.bodyEn}</p>
                      {notif.complaintId && (
                        <div className="mt-2 flex items-center gap-1.5 text-[9px] font-black text-primary/60 uppercase tracking-widest group-hover:text-primary transition-colors">
                          <Layers className="w-3 h-3" /> {isRtl ? 'عرض ملف البلاغ المرتبط' : 'View Linked Ticket'}
                        </div>
                      )}
                    </div>
                    <div className="shrink-0 flex items-center self-center">
                      {isRtl ? <ChevronLeft className="w-4 h-4 text-muted-foreground opacity-30 group-hover:translate-x-[-4px] transition-all" /> : <ChevronRight className="w-4 h-4 text-muted-foreground opacity-30 group-hover:translate-x-4 transition-all" />}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-40 text-center opacity-40">
            <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mb-4">
              <Inbox className="w-10 h-10 text-primary/20" />
            </div>
            <p className="font-black text-lg text-foreground">{t('no_results_found')}</p>
            <p className="text-sm font-medium text-muted-foreground max-w-xs">{isRtl ? 'صندوق تنبيهاتك فارغ حالياً، سنخبرك فور ورود أي تحديثات جديدة.' : 'Your notification box is currently empty.'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
