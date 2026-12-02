
'use client';

import { MoreHorizontal, User, Clock, Calendar as CalendarIcon, ChevronLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import Link from 'next/link';
import { format } from 'date-fns';

interface DataTableProps {
  data: any[];
  isLoading?: boolean;
}

export function DataTable({ data, isLoading }: DataTableProps) {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';
  const alignment = isRtl ? 'text-right' : 'text-left';

  if (isLoading) {
    return (
      <div className="h-64 flex items-center justify-center bg-card rounded-md border border-dashed border-border">
        <div className="flex flex-col items-center gap-3">
           <Clock className="w-8 h-8 text-primary/30 animate-pulse" />
           <span className="text-xs font-bold text-muted-foreground tracking-widest uppercase">{t('loading')}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-md border border-border shadow-sm overflow-hidden transition-colors flex flex-col">
      {/* حاوية الجدول مع تمرير داخلي ورأس ثابت */}
      <div className="overflow-auto max-h-[calc(100vh-380px)] relative custom-scrollbar">
        <Table className="relative border-separate border-spacing-0">
          <TableHeader className="bg-muted/95 backdrop-blur-md sticky top-0 z-20 shadow-sm">
            <TableRow className="h-14 hover:bg-transparent border-none">
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest border-b", alignment)}>{t('reference')}</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest border-b", alignment)}>{t('customer')}</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest border-b", alignment)}>{t('status')}</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest border-b", alignment)}>{t('priority')}</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest border-b", alignment)}>{t('date')}</TableHead>
              <TableHead className={cn("w-12 text-center font-black text-[10px] uppercase tracking-widest border-b")}>{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length > 0 ? (
              data.map((comp) => (
                <TableRow key={comp.id} className="hover:bg-primary/[0.02] transition-colors border-b-border/50 h-16">
                  <TableCell className={alignment}>
                    <Link href={`/erp/complaints/${comp.id}`} className="flex flex-col group">
                      <span className="text-[13px] font-black text-primary uppercase tracking-tighter hover:underline decoration-2 underline-offset-4">{comp.referenceNumber}</span>
                    </Link>
                  </TableCell>
                  <TableCell className={alignment}>
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-primary/40">
                        <User className="w-4 h-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-foreground">{comp.customerName}</span>
                        <span className="text-[9px] text-muted-foreground font-bold ltr opacity-70">{comp.customerPhone}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className={alignment}>
                    <Badge variant="outline" className={cn(
                      "rounded-md border-none text-[9px] font-black py-1.5 px-3 uppercase tracking-wider",
                      getStatusStyles(comp.status)
                    )}>
                      {t(('status_' + comp.status.toLowerCase()) as any)}
                    </Badge>
                  </TableCell>
                  <TableCell className={alignment}>
                     <div className="flex items-center gap-2">
                       <div className={cn("w-2 h-2 rounded-full", 
                         comp.priority === 'CRITICAL' ? "bg-destructive animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]" : 
                         comp.priority === 'HIGH' ? "bg-orange-500" : "bg-blue-400"
                       )} />
                       <span className="text-[10px] font-black uppercase tracking-tight">{t(comp.priority.toLowerCase() as any)}</span>
                     </div>
                  </TableCell>
                  <TableCell className={cn("font-mono text-[11px] text-muted-foreground", alignment)}>
                    {comp.createdAt ? format(comp.createdAt.toDate(), 'yyyy-MM-dd') : '...'}
                  </TableCell>
                  <TableCell className="text-center">
                     <Link href={`/erp/complaints/${comp.id}`}>
                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-md hover:bg-muted group">
                          <ChevronLeft className={cn("w-4 h-4 text-muted-foreground group-hover:text-primary transition-all", !isRtl && "rotate-180")} />
                        </Button>
                     </Link>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground font-bold italic opacity-60">
                  {isRtl ? 'لا توجد بلاغات مسجلة...' : 'No complaints found...'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function getStatusStyles(status: string) {
  switch (status) {
    case 'NEW': return 'bg-purple-500/10 text-purple-600';
    case 'IN_REVIEW': 
    case 'IN_PROGRESS': return 'bg-blue-500/10 text-blue-600';
    case 'SOLVED': return 'bg-green-500/10 text-green-600';
    case 'CLOSED': return 'bg-slate-500/10 text-slate-600';
    case 'CANCELLED': return 'bg-orange-500/10 text-orange-600';
    case 'DELETED_BY_CUSTOMER': return 'bg-red-500/10 text-red-600';
    default: return 'bg-muted text-muted-foreground';
  }
}
