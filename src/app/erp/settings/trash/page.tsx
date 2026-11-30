'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Trash2, 
  RotateCcw, 
  Search, 
  Filter, 
  User, 
  Calendar, 
  AlertCircle,
  MoreVertical,
  CheckCircle2,
  Download,
  Info,
  Inbox,
  MessageSquare,
  Users,
  UserCheck,
  ShieldAlert,
  Loader2,
  XCircle,
  Clock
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
import { useToast } from '@/hooks/use-toast';

// أنواع البيانات المحذوفة
type EntityType = 'COMPLAINT' | 'FAQ' | 'EMPLOYEE' | 'CUSTOMER';

interface DeletedItem {
  id: string;
  ref: string;
  name: string;
  type: EntityType;
  deletedBy: string;
  date: string;
  reason: string;
}

const mockDeletedItems: DeletedItem[] = [
  { id: '1', ref: 'WD-2023-9110', name: 'مشكلة رصيد - خالد بن علي', type: 'COMPLAINT', deletedBy: 'أحمد المطور', date: '2024-05-20', reason: 'بلاغ مكرر من العميل' },
  { id: '2', ref: 'FAQ-002', name: 'كيف أغير رقم الجوال؟', type: 'FAQ', deletedBy: 'سارة محمد', date: '2024-05-18', reason: 'تحديث السياسة البنكية' },
  { id: '3', ref: 'EMP-442', name: 'عمر المختار - قسم الحوالات', type: 'EMPLOYEE', deletedBy: 'أحمد المطور', date: '2024-05-15', reason: 'استقالة الموظف' },
  { id: '4', ref: 'CUS-990', name: 'سالم بن ماضي', type: 'CUSTOMER', deletedBy: 'النظام', date: '2024-05-10', reason: 'إغلاق الحساب نهائياً' },
];

export default function TrashBin() {
  const { t, lang } = useERP();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isRtl = lang === 'ar';

  const filteredItems = useMemo(() => {
    return mockDeletedItems.filter(item => {
      const matchesSearch = 
        item.ref.toLowerCase().includes(search.toLowerCase()) || 
        item.name.toLowerCase().includes(search.toLowerCase());
      const matchesType = typeFilter === 'all' || item.type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [search, typeFilter]);

  const handleRestore = (item: DeletedItem) => {
    setIsProcessing(item.id);
    setTimeout(() => {
      setIsProcessing(null);
      toast({
        title: isRtl ? 'تمت الاستعادة' : 'Restored',
        description: isRtl ? `تمت إعادة ${item.ref} إلى النظام بنجاح` : `Item ${item.ref} restored successfully`,
      });
    }, 1000);
  };

  const handlePermanentDelete = (item: DeletedItem) => {
    const confirmed = window.confirm(isRtl ? 'هل أنت متأكد من الحذف النهائي؟ لا يمكن التراجع عن هذا الإجراء.' : 'Are you sure about permanent deletion? This cannot be undone.');
    if (!confirmed) return;

    toast({
      variant: "destructive",
      title: isRtl ? 'تم الحذف النهائي' : 'Permanently Deleted',
      description: isRtl ? `تم حذف ${item.ref} من خوادم البنك نهائياً` : `Item ${item.ref} removed from servers permanently`,
    });
  };

  const getEntityBadge = (type: EntityType) => {
    switch (type) {
      case 'COMPLAINT':
        return <div className="flex items-center gap-2 text-purple-600 bg-purple-500/10 px-2 py-1 rounded-md"><Inbox className="w-3 h-3" /> <span className="text-[10px] font-black">{isRtl ? 'بلاغ' : 'Complaint'}</span></div>;
      case 'FAQ':
        return <div className="flex items-center gap-2 text-blue-600 bg-blue-500/10 px-2 py-1 rounded-md"><MessageSquare className="w-3 h-3" /> <span className="text-[10px] font-black">{isRtl ? 'سؤال' : 'FAQ'}</span></div>;
      case 'EMPLOYEE':
        return <div className="flex items-center gap-2 text-orange-600 bg-orange-500/10 px-2 py-1 rounded-md"><Users className="w-3 h-3" /> <span className="text-[10px] font-black">{isRtl ? 'موظف' : 'Staff'}</span></div>;
      case 'CUSTOMER':
        return <div className="flex items-center gap-2 text-green-600 bg-green-500/10 px-2 py-1 rounded-md"><UserCheck className="w-3 h-3" /> <span className="text-[10px] font-black">{isRtl ? 'عميل' : 'Customer'}</span></div>;
    }
  };

  if (!mounted) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-10" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-destructive/10 rounded-xl flex items-center justify-center text-destructive border border-destructive/10 shadow-sm">
            <Trash2 className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('trash_bin')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{isRtl ? 'المركز الرقابي النهائي لاستعادة أو حذف البيانات المصرفية بشكل قطعي' : 'Final control center to restore or permanently delete banking data'}</p>
          </div>
        </div>
        <Button variant="outline" className="font-black gap-2 h-11 px-8 shadow-sm border-primary/10 text-xs hover:bg-primary/5 transition-all">
           <Download className="w-4 h-4 text-primary" /> {t('export')}
        </Button>
      </div>

      {/* Security Protocol Alert */}
      <div className="p-5 bg-orange-500/5 border border-orange-500/10 rounded-2xl flex items-start gap-4 shadow-sm">
         <div className="p-2.5 bg-white rounded-xl shadow-sm text-orange-600 shrink-0">
            <ShieldAlert className="w-5 h-5" />
         </div>
         <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-tight">{isRtl ? 'بروتوكول الحذف المنطقي والنهائي' : 'Soft & Permanent Delete Protocol'}</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              {isRtl 
                ? 'أي عنصر يتم حذفه من واجهات النظام لا يُحذف فعلياً بل ينتقل لهذه السلة كأرشيف مؤقت. لا يتم الحذف القطعي من قواعد البيانات إلا من خلال هذه الواجهة لضمان سلامة السجلات البنكية.' 
                : 'Deleted items from other interfaces are only hidden and moved here. Permanent deletion from database happens only via this interface to ensure data integrity.'}
            </p>
         </div>
      </div>

      {/* Unified Filter Bar */}
      <div className="bg-card/80 backdrop-blur-md p-3 rounded-xl border border-border shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 group w-full">
          <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
          <Input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn("h-11 bg-background border-border/50 text-xs font-bold w-full", isRtl ? "pr-10" : "pl-10")} 
            placeholder={isRtl ? 'بحث برقم المرجع أو الاسم...' : 'Search by ref or name...'} 
          />
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Select value={typeFilter} onValueChange={setTypeFilter} dir={isRtl ? 'rtl' : 'ltr'}>
             <SelectTrigger className="h-11 w-full md:w-[180px] font-bold text-xs bg-background border-border/50">
                <SelectValue placeholder={isRtl ? 'كل الأنواع' : 'All Types'} />
             </SelectTrigger>
             <SelectContent className="font-bold">
                <SelectItem value="all">{isRtl ? 'كل الأنواع' : 'All Types'}</SelectItem>
                <SelectItem value="COMPLAINT">{isRtl ? 'البلاغات' : 'Complaints'}</SelectItem>
                <SelectItem value="FAQ">{isRtl ? 'الأسئلة الشائعة' : 'FAQs'}</SelectItem>
                <SelectItem value="EMPLOYEE">{isRtl ? 'الموظفين' : 'Employees'}</SelectItem>
                <SelectItem value="CUSTOMER">{isRtl ? 'العملاء' : 'Customers'}</SelectItem>
             </SelectContent>
          </Select>

          <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0 text-muted-foreground hover:text-destructive rounded-xl hover:bg-destructive/5 transition-all" onClick={() => { setSearch(''); setTypeFilter('all'); }}>
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Trash Table */}
      <Card className="border-none shadow-xl overflow-hidden bg-card rounded-2xl border border-border/50">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="h-14 border-b-border/30">
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{isRtl ? 'المحتوى' : 'Content'}</TableHead>
              <TableHead className={cn("text-center font-black uppercase tracking-widest text-[10px]")}>{isRtl ? 'النوع' : 'Type'}</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{isRtl ? 'حُذف بواسطة' : 'Deleted By'}</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{isRtl ? 'تاريخ الحذف' : 'Date'}</TableHead>
              <TableHead className={cn("text-center font-black uppercase tracking-widest text-[10px]")}>{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredItems.length > 0 ? filteredItems.map((item) => (
              <TableRow key={item.id} className="hover:bg-muted/10 transition-colors h-16 border-b-border/20">
                <TableCell>
                   <div className="flex flex-col gap-1">
                      <span className="text-[12px] font-black text-primary uppercase tracking-tighter">{item.ref}</span>
                      <span className="text-[11px] font-bold text-foreground line-clamp-1">{item.name}</span>
                   </div>
                </TableCell>
                <TableCell className="text-center">
                   <div className="flex justify-center">{getEntityBadge(item.type)}</div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary font-black text-[10px]">{item.deletedBy.charAt(0)}</div>
                    <span className="text-[11px] font-bold">{item.deletedBy}</span>
                  </div>
                </TableCell>
                <TableCell className="text-xs font-mono text-muted-foreground ltr whitespace-nowrap">{item.date}</TableCell>
                <TableCell className="text-center">
                   <div className="flex items-center justify-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        disabled={isProcessing === item.id}
                        onClick={() => handleRestore(item)}
                        className="h-9 px-4 text-[10px] font-black gap-2 text-green-600 hover:bg-green-50 hover:text-green-700 transition-all rounded-lg"
                      >
                         {isProcessing === item.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                         {t('restore')}
                      </Button>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                           <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg hover:bg-muted transition-colors"><MoreVertical className="w-4 h-4 text-muted-foreground" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-60 font-bold border-primary/5 shadow-2xl p-1.5 rounded-xl">
                           <DropdownMenuItem className="gap-2 text-[11px] py-3 rounded-lg hover:bg-primary/5 cursor-pointer">
                              <Info className={cn("w-4 h-4 text-blue-500", isRtl ? "ml-2" : "mr-2")} /> 
                              <div className="flex flex-col gap-0.5">
                                 <span>{isRtl ? 'سبب الحذف' : 'Deletion Reason'}</span>
                                 <span className="text-[9px] text-muted-foreground">{item.reason}</span>
                              </div>
                           </DropdownMenuItem>
                           <div className="h-px bg-muted my-1" />
                           <DropdownMenuItem 
                              onClick={() => handlePermanentDelete(item)}
                              className="gap-2 text-[11px] py-3 rounded-lg text-destructive hover:bg-destructive/5 cursor-pointer font-black"
                           >
                              <XCircle className={cn("w-4 h-4", isRtl ? "ml-2" : "mr-2")} /> {t('permanent_delete')}
                           </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                   </div>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                 <TableCell colSpan={5} className="h-48 text-center">
                    <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground/30 opacity-60 italic">
                       <Clock className="w-12 h-12" />
                       <p className="text-sm font-bold">{isRtl ? 'سلة المحذوفات فارغة حالياً' : 'Recycle bin is empty'}</p>
                    </div>
                 </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <div className="text-center pt-4">
         <p className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase">
            {isRtl ? 'يتم تنظيف السلة تلقائياً بعد مرور ٣٠ يوماً' : 'Trash is automatically cleared after 30 days'}
         </p>
      </div>
    </div>
  );
}
