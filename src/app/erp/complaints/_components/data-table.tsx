
'use client';

import { MoreHorizontal, User, Clock, Hash, Calendar as CalendarIcon } from 'lucide-react';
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

interface DataTableProps {
  data: any[];
}

export function DataTable({ data }: DataTableProps) {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';
  const alignment = isRtl ? 'text-right' : 'text-left';

  return (
    <div className="bg-white rounded-md border border-primary/5 shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-slate-50/50">
          <TableRow className="h-14 hover:bg-transparent">
            <TableHead className="w-12 text-center"></TableHead>
            <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", alignment)}>{t('reference')}</TableHead>
            <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", alignment)}>{t('customer')}</TableHead>
            <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", alignment)}>{t('status')}</TableHead>
            <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", alignment)}>{t('priority')}</TableHead>
            <TableHead className={cn("w-32 font-black text-[10px] uppercase tracking-widest", alignment)}>{t('type')}</TableHead>
            <TableHead className={cn("w-12 text-center font-black text-[10px] uppercase tracking-widest")}>{t('actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length > 0 ? (
            data.map((comp) => (
              <TableRow key={comp.id} className="hover:bg-primary/[0.02] transition-colors border-b-slate-50 cursor-pointer group h-16">
                <TableCell className="text-center">
                  <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100">
                    <Clock className="w-4 h-4 text-primary/60" />
                  </div>
                </TableCell>
                <TableCell className={alignment}>
                  <Link href={`/erp/complaints/${comp.id}`} className="flex flex-col">
                    <span className="text-[13px] font-black text-primary uppercase tracking-tighter hover:underline decoration-2 underline-offset-4">{comp.ref}</span>
                    <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground font-bold opacity-60">
                      <CalendarIcon className="w-3 h-3" /> {comp.date}
                    </div>
                  </Link>
                </TableCell>
                <TableCell className={alignment}>
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-primary/40 shadow-inner">
                      <User className="w-4.5 h-4.5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-foreground">{comp.customer}</span>
                      <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-tight opacity-70">Client Profile</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className={alignment}>
                  <Badge variant="outline" className={cn(
                    "rounded-md border-none text-[9px] font-black py-1.5 px-3 uppercase tracking-wider",
                    comp.status === 'IN_REVIEW' ? "bg-blue-50 text-blue-600 shadow-[inset_0_0_0_1px_rgba(37,99,235,0.1)]" :
                    comp.status === 'NEW' ? "bg-purple-50 text-purple-600 shadow-[inset_0_0_0_1px_rgba(147,51,234,0.1)]" :
                    "bg-green-50 text-green-600 shadow-[inset_0_0_0_1px_rgba(22,163,74,0.1)]"
                  )}>
                    {t(comp.status.toLowerCase() as any)}
                  </Badge>
                </TableCell>
                <TableCell className={alignment}>
                   <div className="flex items-center gap-2">
                     <div className={cn("w-2 h-2 rounded-full", 
                       comp.priority === 'CRITICAL' ? "bg-destructive animate-pulse shadow-lg shadow-destructive/20" : 
                       comp.priority === 'HIGH' ? "bg-orange-500" : "bg-blue-400"
                     )} />
                     <span className="text-[10px] font-black uppercase tracking-tight">{t(comp.priority.toLowerCase() as any)}</span>
                   </div>
                </TableCell>
                <TableCell className={cn("font-bold text-[11px] text-muted-foreground", alignment)}>
                  {comp.type}
                </TableCell>
                <TableCell className="text-center">
                   <Button variant="ghost" size="icon" className="h-9 w-9 rounded-md hover:bg-slate-100 transition-colors">
                     <MoreHorizontal className="w-4.5 h-4.5 text-muted-foreground" />
                   </Button>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={7} className="h-32 text-center text-muted-foreground font-bold italic opacity-60">
                لا توجد نتائج مطابقة لخيارات التصفية المختارة...
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
