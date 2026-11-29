
'use client';

import { MoreHorizontal, User, History, ShieldAlert, CheckCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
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
  { id: '1', ref: 'WD-2023-8842', customer: 'سالم بن علي', type: 'مشكلة رصيد', status: 'IN_REVIEW', priority: 'HIGH', date: '2023-11-28', assignee: 'أحمد المشرف' },
  { id: '2', ref: 'WD-2023-9110', customer: 'خالد اليافعي', type: 'احتيال مالي', status: 'NEW', priority: 'CRITICAL', date: '2023-11-28', assignee: 'غير مسند' },
];

export function DataTable({ search }: { search: string }) {
  const { t, permissions } = useERP();

  return (
    <Card className="border-none shadow-xl bg-card rounded-xl overflow-hidden">
      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-muted/50 border-b">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-16 text-center">#</TableHead>
              <TableHead className="text-right">{t('reference')}</TableHead>
              <TableHead className="text-right">{t('customer')}</TableHead>
              <TableHead className="text-right">نوع البلاغ</TableHead>
              <TableHead className="text-right">{t('status')}</TableHead>
              <TableHead className="text-right">{t('priority')}</TableHead>
              <TableHead className="text-right">{t('assignee')}</TableHead>
              <TableHead className="text-center">{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockData.map((comp, idx) => (
              <TableRow key={comp.id} className="hover:bg-primary/[0.02] transition-colors border-b-border/30 cursor-pointer">
                <TableCell className="text-center text-xs font-bold text-muted-foreground">{idx + 1}</TableCell>
                <TableCell className="text-right">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-extrabold text-primary">{comp.ref}</span>
                    <span className="text-[10px] text-muted-foreground">{comp.date}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/5 flex items-center justify-center text-primary border border-primary/10 shadow-sm">
                      <User className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-bold">{comp.customer}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium text-sm">{comp.type}</TableCell>
                <TableCell className="text-right">
                  <Badge variant="outline" className="rounded-md border-none bg-blue-500/10 text-blue-600 text-[10px] font-bold py-1 px-2.5">
                    {t(comp.status.toLowerCase() as any)}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                   <Badge className={cn("rounded-md text-[9px] font-bold border-none shadow-sm", 
                     comp.priority === 'CRITICAL' ? "bg-destructive text-white" : "bg-orange-500 text-white")}>
                     {t(comp.priority.toLowerCase() as any)}
                   </Badge>
                </TableCell>
                <TableCell className="text-right text-xs font-bold text-muted-foreground">{comp.assignee}</TableCell>
                <TableCell className="text-center">
                   <Button variant="ghost" size="icon" className="hover:bg-primary/10 hover:text-primary rounded-lg transition-all">
                     <MoreHorizontal className="w-5 h-5" />
                   </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
