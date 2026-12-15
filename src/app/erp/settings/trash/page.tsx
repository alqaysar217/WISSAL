
'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Trash2, 
  RotateCcw, 
  Search, 
  Filter, 
  Calendar, 
  AlertCircle,
  Inbox,
  MessageSquare,
  Users,
  UserCheck,
  ShieldCheck,
  Loader2,
  Clock,
  LayoutGrid,
  Check,
  User,
  Download,
  Lock
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, deleteDoc, setDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { format, differenceInDays } from 'date-fns';

/**
 * بيانات سلة المحذوفات التجريبية (20 عملية متنوعة)
 */
const MOCK_TRASH_ITEMS = [
  { id: 't1', entityType: 'EMPLOYEE', originalPath: 'users/emp_001', deletedByName: 'محمود حساني', deletedAt: Timestamp.fromDate(new Date('2026-12-15T03:24:00')), reason: 'نهاية عقد العمل', originalData: { name: 'عمر المختار' } },
  { id: 't2', entityType: 'DEPARTMENT', originalPath: 'departments/finance-old', deletedByName: 'محمود حساني', deletedAt: Timestamp.fromDate(new Date('2026-12-15T01:15:00')), reason: 'إعادة هيكلة إدارية', originalData: { nameAr: 'إدارة التمويل العقاري' } },
  { id: 't3', entityType: 'FAQ', originalPath: 'faqs/faq_99', deletedByName: 'ساره بن جوبح', deletedAt: Timestamp.fromDate(new Date('2026-12-14T10:30:00')), reason: 'معلومات قديمة غير محدثة', originalData: { question: 'ما هي فروع البنك في حضرموت؟' } },
  { id: 't4', entityType: 'SHIFT', originalPath: 'shifts/night_emergency', deletedByName: 'آسيا بن عبيد', deletedAt: Timestamp.fromDate(new Date('2026-12-14T22:00:00')), reason: 'انتهاء فترة الطوارئ', originalData: { nameAr: 'وردية طوارئ العيد' } },
  { id: 't5', entityType: 'SHIFT_ASSIGNMENT', originalPath: 'shiftAssignments/asgn_101', deletedByName: 'عبير مقرم', deletedAt: Timestamp.fromDate(new Date('2026-12-13T15:45:00')), reason: 'طلب إجازة طارئة', originalData: { staffName: 'حنين باوزير' } },
  { id: 't6', entityType: 'COMPLAINT', originalPath: 'complaints/comp_555', deletedByName: 'فاطمة بازياد', deletedAt: Timestamp.fromDate(new Date('2026-12-12T09:00:00')), reason: 'بلاغ مكرر من العميل', originalData: { referenceNumber: 'WD-2025-0012' } },
  { id: 't7', entityType: 'EMPLOYEE', originalPath: 'users/emp_008', deletedByName: 'محمود حساني', deletedAt: Timestamp.fromDate(new Date('2026-12-11T16:20:00')), reason: 'استقالة اختيارية', originalData: { name: 'خالد صالح' } },
  { id: 't8', entityType: 'DEPARTMENT', originalPath: 'departments/support-legacy', deletedByName: 'آسيا بن عبيد', deletedAt: Timestamp.fromDate(new Date('2026-12-10T11:00:00')), reason: 'دمج مع خدمة العملاء', originalData: { nameAr: 'قسم الدعم الفني المباشر' } },
  { id: 't9', entityType: 'FAQ', originalPath: 'faqs/faq_12', deletedByName: 'عبير مقرم', deletedAt: Timestamp.fromDate(new Date('2026-12-09T14:10:00')), reason: 'تغيير في سياسة البنك', originalData: { question: 'كيف يمكنني استعادة كلمة المرور؟' } },
  { id: 't10', entityType: 'SHIFT', originalPath: 'shifts/morning_backup', deletedByName: 'ساره بن جوبح', deletedAt: Timestamp.fromDate(new Date('2026-12-08T08:00:00')), reason: 'عدم الحاجة لفريق احتياط', originalData: { nameAr: 'الوردية الصباحية الاحتياطية' } },
  { id: 't11', entityType: 'SHIFT_ASSIGNMENT', originalPath: 'shiftAssignments/asgn_90', deletedByName: 'فاطمة باطويل', deletedAt: Timestamp.fromDate(new Date('2026-12-07T12:00:00')), reason: 'تعديل الجدول الأسبوعي', originalData: { staffName: 'ليلى بن عثمان' } },
  { id: 't12', entityType: 'COMPLAINT', originalPath: 'complaints/comp_888', deletedByName: 'محمود حساني', deletedAt: Timestamp.fromDate(new Date('2026-12-06T13:30:00')), reason: 'حل المشكلة ودياً', originalData: { referenceNumber: 'WD-2026-0444' } },
  { id: 't13', entityType: 'EMPLOYEE', originalPath: 'users/emp_112', deletedByName: 'آسيا بن عبيد', deletedAt: Timestamp.fromDate(new Date('2026-12-05T15:00:00')), reason: 'نقل لإدارة أخرى خارج النظام', originalData: { name: 'أحمد علي المشجري' } },
  { id: 't14', entityType: 'DEPARTMENT', originalPath: 'departments/it-archive', deletedByName: 'محمود حساني', deletedAt: Timestamp.fromDate(new Date('2026-12-04T10:00:00')), reason: 'قسم تجريبي تم حذفه', originalData: { nameAr: 'مختبر التقنيات الناشئة' } },
  { id: 't15', entityType: 'FAQ', originalPath: 'faqs/faq_44', deletedByName: 'عبير مقرم', deletedAt: Timestamp.fromDate(new Date('2026-12-03T16:45:00')), reason: 'سؤال غير شائع الاستخدام', originalData: { question: 'ما هو الحد الأدنى للإيداع بالدولار؟' } },
  { id: 't16', entityType: 'SHIFT', originalPath: 'shifts/ramadan_late', deletedByName: 'ساره بن جوبح', deletedAt: Timestamp.fromDate(new Date('2026-12-02T19:00:00')), reason: 'انتهاء دوام رمضان', originalData: { nameAr: 'وردية التهجد الرمضانية' } },
  { id: 't17', entityType: 'SHIFT_ASSIGNMENT', originalPath: 'shiftAssignments/asgn_12', deletedByName: 'فاطمة باطويل', deletedAt: Timestamp.fromDate(new Date('2026-12-01T21:00:00')), reason: 'خطأ في إدخال الموظف', originalData: { staffName: 'سالم بازياد' } },
  { id: 't18', entityType: 'COMPLAINT', originalPath: 'complaints/comp_001', deletedByName: 'محمود حساني', deletedAt: Timestamp.fromDate(new Date('2026-11-30T11:20:00')), reason: 'طلب العميل إلغاء البلاغ', originalData: { referenceNumber: 'WD-2025-0999' } },
  { id: 't19', entityType: 'EMPLOYEE', originalPath: 'users/emp_33', deletedByName: 'آسيا بن عبيد', deletedAt: Timestamp.fromDate(new Date('2026-11-29T14:00:00')), reason: 'تقاعد مبكر', originalData: { name: 'صالح الجابري' } },
  { id: 't20', entityType: 'FAQ', originalPath: 'faqs/faq_77', deletedByName: 'عبير مقرم', deletedAt: Timestamp.fromDate(new Date('2026-11-28T09:15:00')), reason: 'محتوى مكرر', originalData: { question: 'هل يوجد تطبيق للبنك على أجهزة هواوي؟' } }
];

type ConfirmActionType = 'RESTORE' | 'PURGE' | null;

export default function TrashBin() {
  const { t, lang, userProfile, hasPermission } = useERP();
  const { toast } = useToast();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);
  
  // Precision Permissions
  const canRestore = hasPermission('trash_bin', 'u');
  const canPurge = hasPermission('trash_bin', 'd');

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [confirmType, setConfirmType] = useState<ConfirmActionType>(null);
  const [targetItem, setTargetItem] = useState<any>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const trashQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'trash'), orderBy('deletedAt', 'desc'));
  }, [firestore]);

  const { data: trashItems, isLoading } = useCollection(trashQuery);

  const filteredItems = useMemo(() => {
    // دمج البيانات الحقيقية من Firestore مع البيانات التجريبية
    const combined = [...(trashItems || []), ...MOCK_TRASH_ITEMS];

    return combined.filter(item => {
      const searchLower = search.toLowerCase();
      const matchesSearch = 
        item.originalPath?.toLowerCase().includes(searchLower) || 
        item.deletedByName?.toLowerCase().includes(searchLower) ||
        item.reason?.toLowerCase().includes(searchLower) ||
        (item.originalData?.name && item.originalData.name.toLowerCase().includes(searchLower)) ||
        (item.originalData?.nameAr && item.originalData.nameAr.toLowerCase().includes(searchLower)) ||
        (item.originalData?.question && item.originalData.question.toLowerCase().includes(searchLower)) ||
        (item.originalData?.staffName && item.originalData.staffName.toLowerCase().includes(searchLower)) ||
        (item.originalData?.referenceNumber && item.originalData.referenceNumber.toLowerCase().includes(searchLower));
      
      const matchesType = typeFilter === 'all' || item.entityType === typeFilter;
      
      const itemDate = item.deletedAt?.toDate();
      const itemDateStr = itemDate ? format(itemDate, 'yyyy-MM-dd') : '';
      const matchesFrom = !dateFrom || itemDateStr >= dateFrom;
      const matchesTo = !dateTo || itemDateStr <= dateTo;

      return matchesSearch && matchesType && matchesFrom && matchesTo;
    }).sort((a, b) => {
      const dateA = a.deletedAt?.toMillis() || 0;
      const dateB = b.deletedAt?.toMillis() || 0;
      return dateB - dateA;
    });
  }, [trashItems, search, typeFilter, dateFrom, dateTo]);

  const handleExport = () => {
    if (filteredItems.length === 0) return;
    const headers = isRtl 
      ? "المحتوى,المسار الأصلي,النوع,حُذف بواسطة,تاريخ الحذف\n"
      : "Content,Original Path,Type,Deleted By,Deleted At\n";
    
    const rows = filteredItems.map(item => {
      const content = item.originalData?.name || item.originalData?.nameAr || item.originalData?.question || item.originalData?.referenceNumber || item.originalData?.staffName || item.id;
      const deletedAt = item.deletedAt ? format(item.deletedAt.toDate(), 'yyyy-MM-dd HH:mm') : '---';
      return `"${content}","${item.originalPath}","${item.entityType}","${item.deletedByName}","${deletedAt}"`;
    }).join("\n");

    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `trash_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  const executeAction = async () => {
    if (!firestore || !targetItem || !confirmType) return;
    
    // Final permission check before execution
    if (confirmType === 'RESTORE' && !canRestore) return;
    if (confirmType === 'PURGE' && !canPurge) return;

    setIsProcessing(targetItem.id);
    try {
      if (confirmType === 'RESTORE') {
        await setDoc(doc(firestore, targetItem.originalPath), {
          ...targetItem.originalData,
          updatedAt: serverTimestamp(),
          restoredAt: serverTimestamp(),
          restoredBy: userProfile?.uid
        });
        await deleteDoc(doc(firestore, 'trash', targetItem.id));
        toast({ variant: "success", title: isRtl ? 'تمت الاستعادة' : 'Restored' });
      } else if (confirmType === 'PURGE') {
        await deleteDoc(doc(firestore, 'trash', targetItem.id));
        toast({ variant: "success", title: isRtl ? 'تم الحذف النهائي' : 'Permanently Deleted' });
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    } finally {
      setIsProcessing(null);
      setIsConfirmOpen(false);
      setConfirmType(null);
      setTargetItem(null);
    }
  };

  const getEntityBadge = (type: string) => {
    switch (type) {
      case 'COMPLAINT':
        return <div className="flex items-center gap-2 text-purple-600 bg-purple-500/10 px-2 py-1 rounded-md"><Inbox className="w-3 h-3" /> <span className="text-[10px] font-black">{isRtl ? 'بلاغ' : 'Complaint'}</span></div>;
      case 'FAQ':
        return <div className="flex items-center gap-2 text-blue-600 bg-blue-500/10 px-2 py-1 rounded-md"><MessageSquare className="w-3 h-3" /> <span className="text-[10px] font-black">{isRtl ? 'سؤال' : 'FAQ'}</span></div>;
      case 'EMPLOYEE':
        return <div className="flex items-center gap-2 text-orange-600 bg-orange-500/10 px-2 py-1 rounded-md"><Users className="w-3 h-3" /> <span className="text-[10px] font-black">{isRtl ? 'موظف' : 'Staff'}</span></div>;
      case 'DEPARTMENT':
        return <div className="flex items-center gap-2 text-cyan-600 bg-cyan-500/10 px-2 py-1 rounded-md"><LayoutGrid className="w-3 h-3" /> <span className="text-[10px] font-black">{isRtl ? 'قسم' : 'Dept'}</span></div>;
      case 'SHIFT':
        return <div className="flex items-center gap-2 text-pink-600 bg-pink-500/10 px-2 py-1 rounded-md"><Clock className="w-3 h-3" /> <span className="text-[10px] font-black">{isRtl ? 'وردية' : 'Shift'}</span></div>;
      case 'SHIFT_ASSIGNMENT':
        return <div className="flex items-center gap-2 text-indigo-600 bg-indigo-500/10 px-2 py-1 rounded-md"><UserCheck className="w-3 h-3" /> <span className="text-[10px] font-black">{isRtl ? 'تكليف' : 'Assignment'}</span></div>;
      default:
        return <div className="flex items-center gap-2 text-slate-600 bg-slate-500/10 px-2 py-1 rounded-md"><AlertCircle className="w-3 h-3" /> <span className="text-[10px] font-black">{type}</span></div>;
    }
  };

  if (!mounted) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-4 animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-destructive/10 rounded-xl flex items-center justify-center text-destructive border border-primary/10 shadow-sm">
            <Trash2 className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">{t('trash_bin')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{isRtl ? 'التحكم المركزي في البيانات المحذوفة وإمكانية استعادتها' : 'Central control for deleted data and restoration'}</p>
          </div>
        </div>
      </div>

      <div className="shrink-0 bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-md border border-border shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[250px] group">
          <Search className={cn(
            "absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary",
            isRtl ? "right-3" : "left-3"
          )} />
          <Input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn(
              "h-10 bg-background border-border/50 focus:ring-4 focus:ring-primary/5 rounded-md text-xs font-bold transition-all",
              isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
            )} 
            placeholder={isRtl ? 'البحث في المحذوفات...' : 'Search deleted items...'} 
          />
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted rounded-md shadow-sm shrink-0">
              <Calendar className="w-3.5 h-3.5 text-primary" /> {t('period')}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
             <div className="space-y-4">
                <div className="space-y-1">
                   <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</label>
                   <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full h-9 px-2 rounded-md border text-xs font-bold bg-background outline-none" />
                </div>
                <div className="space-y-1">
                   <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</label>
                   <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full h-9 px-2 rounded-md border text-xs font-bold bg-background outline-none" />
                </div>
             </div>
          </PopoverContent>
        </Popover>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted rounded-md shadow-sm shrink-0">
              <Filter className="w-3.5 h-3.5 text-primary" /> {t('filters')}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-56 p-1 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
             <div className="p-3 border-b bg-muted/20 rounded-t-xl mb-1"><span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{isRtl ? 'حسب النوع' : 'By Type'}</span></div>
             {['all', 'COMPLAINT', 'FAQ', 'EMPLOYEE', 'DEPARTMENT', 'SHIFT', 'SHIFT_ASSIGNMENT'].map((type) => (
               <button key={type} onClick={() => setTypeFilter(type)} className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors", typeFilter === type ? "bg-primary/5 text-primary" : "text-foreground")}>
                 {type === 'all' ? t('all') : type}
               </button>
             ))}
          </PopoverContent>
        </Popover>

        <Button 
          variant="outline" 
          onClick={handleExport}
          className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted rounded-md shadow-sm shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
        </Button>

        <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive" onClick={() => {setSearch(''); setTypeFilter('all'); setDateFrom(''); setDateTo('');}}>
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      <Card className="flex-1 border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50 flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
          <table className="relative border-separate border-spacing-0 w-full text-sm">
            <thead className="sticky top-0 z-40 bg-muted">
              <tr className="h-14 border-b-border/30">
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{isRtl ? 'المحتوى والمسار' : 'Content & Path'}</th>
                <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] shadow-[0_1px_0_rgba(0,0,0,0.05)]">{isRtl ? 'النوع' : 'Type'}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{isRtl ? 'تاريخ الحذف' : 'Date'}</th>
                <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] shadow-[0_1px_0_rgba(0,0,0,0.05)] w-24 px-4">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-card">
              {isLoading ? (
                <tr><td colSpan={4} className="h-48 text-center opacity-30"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></td></tr>
              ) : filteredItems.length > 0 ? filteredItems.map((item) => {
                const deletedDate = item.deletedAt?.toDate();
                const daysDiff = deletedDate ? differenceInDays(new Date(), deletedDate) : 0;
                const isExpired = daysDiff > 30;

                return (
                  <tr key={item.id} className="hover:bg-muted/5 transition-colors h-16 border-b-border/20 last:border-0 group">
                    <td className="px-4 border-b border-border/30">
                       <div className="flex flex-col gap-0.5 max-w-[350px]">
                          <span className="text-[12px] font-black text-foreground truncate">{item.originalData?.name || item.originalData?.nameAr || item.originalData?.question || item.originalData?.referenceNumber || item.originalData?.staffName || item.id}</span>
                          <span className="text-[9px] text-muted-foreground font-mono truncate opacity-60 ltr text-left flex items-center gap-1.5">
                            {item.originalPath} 
                            <span className="opacity-40">•</span>
                            <span className="text-primary font-bold flex items-center gap-1">
                               <User className="w-2.5 h-2.5" /> {isRtl ? 'بواسطة:' : 'By:'} {item.deletedByName}
                            </span>
                          </span>
                       </div>
                    </td>
                    <td className="px-4 border-b border-border/30 text-center">
                       <div className="flex justify-center">{getEntityBadge(item.entityType)}</div>
                    </td>
                    <td className="px-4 border-b border-border/30 text-[10px] font-mono text-muted-foreground ltr whitespace-nowrap">
                       <div className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-muted-foreground/50" />
                          {item.deletedAt ? format(item.deletedAt.toDate(), 'yyyy-MM-dd HH:mm') : '---'}
                       </div>
                    </td>
                    <td className="px-4 border-b border-border/30 text-center">
                       <div className="flex items-center justify-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            disabled={isProcessing === item.id || isExpired || !canRestore}
                            onClick={() => { setTargetItem(item); setConfirmType('RESTORE'); setIsConfirmOpen(true); }}
                            className={cn(
                              "h-9 px-4 text-[10px] font-black gap-2 transition-all rounded-lg",
                              (isExpired || !canRestore) ? "text-muted-foreground opacity-30 cursor-not-allowed" : "text-green-600 hover:bg-green-50"
                            )}
                          >
                             {isProcessing === item.id && confirmType === 'RESTORE' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                             {t('restore')}
                          </Button>
                          
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            disabled={isProcessing === item.id || !canPurge}
                            onClick={() => { setTargetItem(item); setConfirmType('PURGE'); setIsConfirmOpen(true); }}
                            className={cn(
                              "h-9 px-4 text-[10px] font-black gap-2 text-destructive transition-all rounded-lg",
                              !canPurge ? "opacity-30 cursor-not-allowed" : "hover:bg-destructive/10"
                            )}
                          >
                             {isProcessing === item.id && confirmType === 'PURGE' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                             {isRtl ? 'حذف نهائي' : 'Delete'}
                          </Button>
                       </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                   <td colSpan={4} className="h-48 text-center text-muted-foreground/40 italic font-bold">
                      <div className="flex flex-col items-center gap-3">
                         <Trash2 className="w-12 h-12 opacity-20" />
                         <p className="text-sm">{isRtl ? 'سلة المحذوفات فارغة حالياً' : 'Recycle Bin is empty'}</p>
                      </div>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent className="max-w-[340px] rounded-xl border-none shadow-2xl p-0 overflow-hidden bg-card animate-in fade-in zoom-in-95 duration-300">
           <div className={cn(
             "p-6 text-white flex flex-col items-center text-center gap-4",
             confirmType === 'PURGE' ? "bg-gradient-to-br from-red-600 to-red-800" : "bg-premium-gradient"
           )}>
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-xl">
                 {confirmType === 'PURGE' ? <Trash2 className="w-8 h-8" /> : <RotateCcw className="w-8 h-8" />}
              </div>
              <h3 className="text-lg font-black">{isRtl ? 'تأكيد الإجراء' : 'Confirm Action'}</h3>
           </div>
           <div className="p-6 space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
              <p className="text-xs font-bold text-center text-foreground leading-relaxed">
                 {confirmType === 'PURGE' 
                   ? (isRtl ? 'سيتم حذف البيانات بشكل قطعي من خوادم البنك. لا يمكن التراجع عن هذا الفعل.' : 'Data will be permanently deleted from bank servers. This cannot be undone.') 
                   : (isRtl ? 'هل تريد استعادة هذا العنصر إلى مكانه الأصلي في النظام؟' : 'Do you want to restore this item to its original location?')}
              </p>
              <div className="flex flex-col gap-2">
                 <Button 
                   disabled={!!isProcessing} 
                   onClick={executeAction} 
                   className={cn(
                     "w-full h-12 rounded-xl font-black text-xs border-none shadow-lg", 
                     confirmType === 'PURGE' ? "bg-red-600 hover:bg-red-700" : "bg-premium-gradient"
                   )}
                 >
                   {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRtl ? 'تأكيد التنفيذ' : 'Confirm')}
                 </Button>
                 <Button 
                    variant="ghost" 
                    disabled={!!isProcessing} 
                    onClick={() => setIsConfirmOpen(false)} 
                    className="w-full h-10 text-[11px] font-bold text-muted-foreground"
                  >
                   {t('cancel')}
                 </Button>
              </div>
           </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

