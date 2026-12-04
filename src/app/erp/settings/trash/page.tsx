
'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Trash2, 
  RotateCcw, 
  Search, 
  Filter, 
  Calendar, 
  AlertCircle,
  MoreVertical,
  Download,
  Info,
  Inbox,
  MessageSquare,
  Users,
  UserCheck,
  ShieldAlert,
  ShieldCheck,
  Loader2,
  XCircle,
  Clock,
  ChevronDown,
  LayoutGrid,
  CheckCircle2,
  Lock,
  ArrowUpRight,
  User
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, deleteDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { format, differenceInDays } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';

export default function TrashBin() {
  const { t, lang, userProfile } = useERP();
  const { toast } = useToast();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);
  
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch real deleted items from Firestore
  const trashQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'trash'), orderBy('deletedAt', 'desc'));
  }, [firestore]);

  const { data: trashItems, isLoading } = useCollection(trashQuery);

  const filteredItems = useMemo(() => {
    if (!trashItems) return [];
    return trashItems.filter(item => {
      const searchLower = search.toLowerCase();
      const matchesSearch = 
        item.originalPath?.toLowerCase().includes(searchLower) || 
        item.deletedByName?.toLowerCase().includes(searchLower) ||
        item.reason?.toLowerCase().includes(searchLower) ||
        (item.originalData?.name && item.originalData.name.toLowerCase().includes(searchLower)) ||
        (item.originalData?.question && item.originalData.question.toLowerCase().includes(searchLower)) ||
        (item.originalData?.referenceNumber && item.originalData.referenceNumber.toLowerCase().includes(searchLower));
      
      const matchesType = typeFilter === 'all' || item.entityType === typeFilter;
      
      const itemDate = item.deletedAt?.toDate();
      const itemDateStr = itemDate ? format(itemDate, 'yyyy-MM-dd') : '';
      const matchesFrom = !dateFrom || itemDateStr >= dateFrom;
      const matchesTo = !dateTo || itemDateStr <= dateTo;

      return matchesSearch && matchesType && matchesFrom && matchesTo;
    });
  }, [trashItems, search, typeFilter, dateFrom, dateTo]);

  const handleRestore = async (item: any) => {
    if (!firestore) return;
    
    // Check 30 days rule
    const deletedAt = item.deletedAt?.toDate();
    if (deletedAt && differenceInDays(new Date(), deletedAt) > 30) {
      toast({
        variant: "destructive",
        title: isRtl ? "انتهت مهلة الاستعادة" : "Restore Period Expired",
        description: isRtl ? "مر أكثر من 30 يوماً على حذف هذا العنصر. لا يمكن استعادته برمجياً." : "More than 30 days have passed. Manual restore is required."
      });
      return;
    }

    setIsProcessing(item.id);
    try {
      // 1. Put back to original path
      await setDoc(doc(firestore, item.originalPath), {
        ...item.originalData,
        updatedAt: serverTimestamp(),
        restoredAt: serverTimestamp(),
        restoredBy: userProfile?.uid
      });

      // 2. Delete from trash
      await deleteDoc(doc(firestore, 'trash', item.id));

      toast({
        variant: "success",
        title: isRtl ? 'تمت الاستعادة' : 'Restored',
        description: isRtl ? 'تمت إعادة العنصر لمكانه الأصلي بنجاح' : 'Item restored successfully'
      });
    } catch (e) {
      console.error(e);
      toast({ variant: "destructive", title: "Error", description: "Failed to restore item" });
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePermanentDelete = async (item: any) => {
    if (!firestore) return;
    const confirmed = window.confirm(isRtl ? 'هل أنت متأكد من الحذف النهائي؟ سيتم مسح البيانات بشكل قطعي من خوادم البنك.' : 'Are you sure? Data will be permanently removed from bank servers.');
    if (!confirmed) return;

    setIsProcessing(item.id);
    try {
      await deleteDoc(doc(firestore, 'trash', item.id));
      toast({
        variant: "success",
        title: isRtl ? 'تم الحذف النهائي' : 'Permanently Deleted',
        description: isRtl ? 'تم تطهير البيانات من النظام تماماً' : 'Item purged from system successfully'
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    } finally {
      setIsProcessing(null);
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

  const handleExport = () => {
    if (filteredItems.length === 0) return;
    const headers = isRtl 
      ? "النوع,حذف بواسطة,التاريخ,المسار الأصلي,السبب\n"
      : "Type,Deleted By,Date,Original Path,Reason\n";
    
    const rows = filteredItems.map(item => 
      `${item.entityType},"${item.deletedByName}",${item.deletedAt ? format(item.deletedAt.toDate(), 'yyyy-MM-dd') : ''},"${item.originalPath}","${item.reason || ''}"`
    ).join("\n");
    
    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `recycle_bin_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  if (!mounted) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-4 animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header */}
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

      {/* Filters Bar */}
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
              isRtl ? "pr-10" : "pl-10"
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

        <Button variant="outline" onClick={handleExport} className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted rounded-md shadow-sm shrink-0">
          <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
        </Button>

        <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive" onClick={() => {setSearch(''); setTypeFilter('all'); setDateFrom(''); setDateTo('');}}>
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      {/* Trash Table */}
      <Card className="flex-1 border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50 flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
          <table className="relative border-separate border-spacing-0 w-full text-sm">
            <thead className="sticky top-0 z-40 bg-muted">
              <tr className="h-14 border-b-border/30">
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{isRtl ? 'المحتوى والمسار' : 'Content & Path'}</th>
                <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] shadow-[0_1px_0_rgba(0,0,0,0.05)]">{isRtl ? 'النوع' : 'Type'}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{isRtl ? 'حُذف بواسطة' : 'Deleted By'}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{isRtl ? 'تاريخ الحذف' : 'Date'}</th>
                <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] shadow-[0_1px_0_rgba(0,0,0,0.05)] w-24 px-4">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-card">
              {isLoading ? (
                <tr><td colSpan={5} className="h-48 text-center opacity-30"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></td></tr>
              ) : filteredItems.length > 0 ? filteredItems.map((item) => {
                const deletedDate = item.deletedAt?.toDate();
                const daysDiff = deletedDate ? differenceInDays(new Date(), deletedDate) : 0;
                const isExpired = daysDiff > 30;

                return (
                  <tr key={item.id} className="hover:bg-muted/5 transition-colors h-16 border-b-border/20 last:border-0 group">
                    <td className="px-4 border-b border-border/30">
                       <div className="flex flex-col gap-0.5 max-w-[350px]">
                          <span className="text-[12px] font-black text-foreground truncate">{item.originalData?.name || item.originalData?.question || item.originalData?.referenceNumber || item.originalData?.staffName || item.id}</span>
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
                    <td className="px-4 border-b border-border/30">
                       <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary font-black text-[10px]">{item.deletedByName?.charAt(0)}</div>
                          <span className="text-[11px] font-bold">{item.deletedByName}</span>
                       </div>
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
                            disabled={isProcessing === item.id || isExpired}
                            onClick={() => handleRestore(item)}
                            className={cn(
                              "h-9 px-4 text-[10px] font-black gap-2 transition-all rounded-lg",
                              isExpired ? "text-muted-foreground opacity-30 cursor-not-allowed" : "text-green-600 hover:bg-green-50"
                            )}
                          >
                             {isProcessing === item.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                             {t('restore')}
                          </Button>
                          
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                               <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg hover:bg-muted"><MoreVertical className="w-4 h-4 text-muted-foreground" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-60 font-bold border-primary/5 shadow-2xl p-1.5 rounded-xl">
                               <DropdownMenuItem className="gap-2 text-[11px] py-3 rounded-lg hover:bg-primary/5 cursor-pointer">
                                  <Info className="w-4 h-4 text-blue-500" /> 
                                  <div className="flex flex-col gap-0.5">
                                     <span>{isRtl ? 'سبب الحذف' : 'Deletion Reason'}</span>
                                     <span className="text-[9px] text-muted-foreground">{item.reason || (isRtl ? 'لم يذكر سبب' : 'No reason')}</span>
                                  </div>
                               </DropdownMenuItem>
                               {isExpired && (
                                 <DropdownMenuItem className="gap-2 text-[9px] py-3 text-destructive bg-destructive/5 cursor-default opacity-80">
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    <span>{isRtl ? 'انتهت مدة الاستعادة (30 يوم)' : 'Expired (30 days passed)'}</span>
                                 </DropdownMenuItem>
                               )}
                               <div className="h-px bg-muted my-1" />
                               <DropdownMenuItem 
                                  onClick={() => handlePermanentDelete(item)}
                                  className="gap-2 text-[11px] py-3 rounded-lg text-destructive hover:bg-destructive/5 cursor-pointer font-black"
                               >
                                  <Trash2 className="w-4 h-4" /> {isRtl ? 'تطهير نهائي' : 'Purge Permanent'}
                               </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                       </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                   <td colSpan={5} className="h-48 text-center text-muted-foreground/40 italic font-bold">
                      <div className="flex flex-col items-center gap-3">
                         <Inbox className="w-12 h-12 opacity-20" />
                         <p className="text-sm">{isRtl ? 'سلة المحذوفات فارغة حالياً' : 'Recycle Bin is empty'}</p>
                      </div>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Note Area */}
      <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl flex items-start gap-4 shadow-sm transition-colors">
         <div className="p-2.5 bg-background rounded-lg shadow-sm text-primary shrink-0 border border-border/50">
            <ShieldCheck className="w-5 h-5" />
         </div>
         <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-tight">{isRtl ? 'بروتوكول إدارة البيانات المؤقتة' : 'Data Retention Protocol'}</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              {isRtl 
                ? 'تحفظ المحذوفات هنا لمدة 30 يوماً فقط كفترة سماح للاستعادة. بعد ذلك، يجب على المسؤول إجراء التطهير النهائي لضمان امتثال البنك لسياسات تخزين البيانات.' 
                : 'Deleted items are kept for 30 days. After this period, permanent purge is recommended to ensure compliance with data retention policies.'}
            </p>
         </div>
      </div>
    </div>
  );
}
