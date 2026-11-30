'use client';

import { useState, useEffect } from 'react';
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
  Info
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
import { useToast } from '@/hooks/use-toast';

const mockDeletedItems = [
  { id: '1', ref: 'WD-2023-9110', type: 'مشكلة رصيد', deletedBy: 'أحمد المطور', date: '2024-05-20', reason: 'مكرر من العميل' },
  { id: '2', ref: 'WD-2023-8842', type: 'احتيال مالي', deletedBy: 'سارة محمد', date: '2024-05-18', reason: 'بلاغ خاطئ' },
  { id: '3', ref: 'WD-2023-7521', type: 'تطبيق البنك', deletedBy: 'عمر المختار', date: '2024-05-15', reason: 'تم الحل هاتفياً' },
];

export default function TrashBin() {
  const { t, lang } = useERP();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isRtl = lang === 'ar';

  const handleRestore = (ref: string) => {
    toast({
      title: isRtl ? 'تمت الاستعادة' : 'Restored',
      description: isRtl ? `تمت استعادة البلاغ ${ref} بنجاح` : `Complaint ${ref} restored successfully`,
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-destructive/10 rounded-xl flex items-center justify-center text-destructive border border-destructive/10 shadow-sm">
            <Trash2 className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('trash_bin')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{t('trash_desc')}</p>
          </div>
        </div>
        <Button variant="outline" className="font-black gap-2 h-11 border-primary/10 px-6 text-xs shadow-sm">
           <Download className="w-4 h-4" /> {t('export')}
        </Button>
      </div>

      {/* Info Warning */}
      <div className="p-4 bg-orange-500/5 border border-orange-500/10 rounded-xl flex gap-4 items-start shadow-sm animate-pulse">
         <div className="p-2.5 bg-white rounded-lg shadow-sm text-orange-600"><AlertCircle className="w-5 h-5" /></div>
         <div className="space-y-1">
            <p className="text-xs font-black">{isRtl ? 'تنبيه تنظيف السلة' : 'Trash Cleanup Alert'}</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              {isRtl ? 'يتم حذف العناصر في السلة تلقائياً بعد مرور 30 يوماً من تاريخ الحذف ما لم يتم استعادتها.' : 'Items in trash are automatically deleted permanently after 30 days unless restored.'}
            </p>
         </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-card/80 backdrop-blur-md p-3 rounded-md border border-border shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
          <Input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn("h-11 bg-background border-border/50 text-xs font-bold", isRtl ? "pr-10" : "pl-10")} 
            placeholder={isRtl ? 'البحث برقم المرجع أو المنفذ...' : 'Search by ref or actor...'} 
          />
        </div>
        <Button variant="outline" className="h-11 px-6 gap-2 border-border font-black text-xs">
          <Filter className="w-4 h-4 text-primary" /> {t('filters')}
        </Button>
      </div>

      {/* Trash Table */}
      <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="h-14 border-b-border/30">
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('reference')}</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('type')}</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('deleted_by')}</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('deletion_date')}</TableHead>
              <TableHead className={cn("text-center font-black uppercase tracking-widest text-[10px]")}>{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockDeletedItems.map((item) => (
              <TableRow key={item.id} className="hover:bg-destructive/[0.02] transition-colors h-16 border-b-border/20">
                <TableCell>
                   <span className="text-[13px] font-black text-destructive uppercase tracking-tighter">{item.ref}</span>
                </TableCell>
                <TableCell>
                   <span className="text-xs font-bold text-foreground">{item.type}</span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary font-black text-[10px]">{item.deletedBy.charAt(0)}</div>
                    <span className="text-xs font-bold">{item.deletedBy}</span>
                  </div>
                </TableCell>
                <TableCell className="text-xs font-mono text-muted-foreground ltr">{item.date}</TableCell>
                <TableCell className="text-center">
                   <div className="flex items-center justify-center gap-1">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleRestore(item.ref)}
                        className="h-9 px-4 text-[10px] font-black gap-2 text-green-600 hover:bg-green-50 hover:text-green-700"
                      >
                         <RotateCcw className="w-3.5 h-3.5" /> {t('restore')}
                      </Button>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                           <Button variant="ghost" size="icon" className="h-9 w-9 rounded-md"><MoreVertical className="w-4 h-4 text-muted-foreground" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-48 font-bold border-primary/5 shadow-2xl p-1.5 rounded-xl">
                           <DropdownMenuItem className="gap-2 text-xs py-3 rounded-lg hover:bg-primary/5 cursor-pointer">
                              <Info className="w-4 h-4 text-blue-500" /> {isRtl ? 'سبب الحذف' : 'Deletion Reason'}
                           </DropdownMenuItem>
                           <div className="h-px bg-muted my-1" />
                           <DropdownMenuItem className="gap-2 text-xs py-3 rounded-lg text-destructive hover:bg-destructive/5 cursor-pointer font-black">
                              <Trash2 className="w-4 h-4" /> {t('permanent_delete')}
                           </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                   </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
