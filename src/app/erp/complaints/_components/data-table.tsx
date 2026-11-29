
'use client';

import { MoreHorizontal, User, Clock, AlertCircle } from 'lucide-react';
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

const mockData = [
  { id: '1', ref: 'WD-2023-8842', customer: 'سالم بن علي', type: 'مشكلة رصيد', status: 'IN_REVIEW', priority: 'HIGH', date: '2023-11-28', price: '1,700' },
  { id: '2', ref: 'WD-2023-9110', customer: 'خالد اليافعي', type: 'احتيال مالي', status: 'NEW', priority: 'CRITICAL', date: '2023-11-28', price: '7,000' },
  { id: '3', ref: 'WD-2023-7521', customer: 'عمر القحطاني', type: 'تطبيق البنك', status: 'SOLVED', priority: 'MEDIUM', date: '2023-11-25', price: '1,200' },
];

export function DataTable() {
  const { t, lang } = useERP();

  const alignment = lang === 'ar' ? 'text-right' : 'text-left';

  return (
    <div className="bg-white rounded-md border shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/30">
          <TableRow>
            <TableHead className="w-12 text-center"></TableHead>
            <TableHead className={alignment}>{t('reference')}</TableHead>
            <TableHead className={alignment}>{t('customer')}</TableHead>
            <TableHead className={alignment}>{t('status')}</TableHead>
            <TableHead className={alignment}>{t('priority')}</TableHead>
            <TableHead className={cn("w-32", alignment)}>القيمة</TableHead>
            <TableHead className="w-12 text-center"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {mockData.map((comp) => (
            <TableRow key={comp.id} className="hover:bg-muted/10 transition-colors border-b-border/30 cursor-pointer group">
              <TableCell className="text-center">
                <div className="w-8 h-8 rounded bg-muted/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
              </TableCell>
              <TableCell className={alignment}>
                <div className="flex flex-col">
                  <span className="text-[13px] font-black text-primary uppercase">{comp.ref}</span>
                  <span className="text-[10px] text-muted-foreground font-medium">{comp.date}</span>
                </div>
              </TableCell>
              <TableCell className={alignment}>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center text-muted-foreground">
                    <User className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold">{comp.customer}</span>
                </div>
              </TableCell>
              <TableCell className={alignment}>
                <Badge variant="outline" className="rounded-sm border-none bg-blue-50 text-blue-600 text-[10px] font-black py-1 px-2">
                  {t(comp.status.toLowerCase() as any)}
                </Badge>
              </TableCell>
              <TableCell className={alignment}>
                 <div className="flex items-center gap-1.5">
                   <div className={cn("w-1.5 h-1.5 rounded-full", 
                     comp.priority === 'CRITICAL' ? "bg-destructive" : "bg-orange-400"
                   )} />
                   <span className="text-[10px] font-bold">{t(comp.priority.toLowerCase() as any)}</span>
                 </div>
              </TableCell>
              <TableCell className={cn("font-black text-xs", alignment)}>
                {comp.price} <span className="text-[9px] text-muted-foreground font-medium">USD</span>
              </TableCell>
              <TableCell className="text-center">
                 <Button variant="ghost" size="icon" className="h-8 w-8 rounded hover:bg-muted">
                   <MoreHorizontal className="w-4 h-4" />
                 </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
