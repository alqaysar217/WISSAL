
'use client';

import { 
  ShieldCheck, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  User, 
  Globe, 
  Lock,
  ArrowRight,
  Database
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

const mockLogs = [
  { id: '1', actor: 'أحمد المطور', action: 'تغيير حالة الشكوى', target: 'WD-2023-8842', time: 'منذ دقيقتين', type: 'UPDATE', severity: 'low' },
  { id: '2', actor: 'سارة محمد', action: 'عرض مرفق حساس (هوية)', target: 'C-9902', time: 'منذ ١٠ دقائق', type: 'READ', severity: 'high' },
  { id: '3', actor: 'النظام', action: 'إغلاق تلقائي للوردية', target: 'Shift-22', time: 'منذ ساعة', type: 'SYSTEM', severity: 'medium' },
  { id: '4', actor: 'أحمد المطور', action: 'تعديل صلاحيات موظف', target: 'عمر المختار', time: 'منذ ساعتين', type: 'SECURITY', severity: 'critical' },
];

export default function AuditLog() {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('audit_log')}</h1>
            <p className="text-muted-foreground text-xs font-medium">سجل رقابي كامل لكافة العمليات والتحركات داخل النظام لضمان الامتثال</p>
          </div>
        </div>
        <Button variant="outline" className="font-bold gap-2 h-11 border-primary/10">
          <Download className="w-4 h-4" /> {t('export')}
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground", isRtl ? "right-3" : "left-3")} />
          <Input className={cn("h-12 bg-card border-border/50", isRtl ? "pr-10" : "pl-10")} placeholder="البحث في سجل التدقيق..." />
        </div>
        <Button variant="outline" className="h-12 px-6 gap-2 border-border/50 bg-card">
          <Filter className="w-4 h-4" /> {t('filters')}
        </Button>
      </div>

      <Card className="border-none shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="h-14">
              <TableHead className={cn("font-black text-[10px] uppercase", isRtl ? "text-right" : "text-left")}>{t('actor')}</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase", isRtl ? "text-right" : "text-left")}>{t('action_type')}</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase", isRtl ? "text-right" : "text-left")}>{t('details')}</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase", isRtl ? "text-right" : "text-left")}>{t('timestamp')}</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase">الأمان</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockLogs.map((log) => (
              <TableRow key={log.id} className="hover:bg-muted/10 transition-colors h-16">
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded bg-primary/5 flex items-center justify-center text-primary font-bold text-[10px]">{log.actor.charAt(0)}</div>
                    <span className="text-xs font-black">{log.actor}</span>
                  </div>
                </TableCell>
                <TableCell>
                   <Badge variant="secondary" className="text-[9px] font-bold border-none uppercase">{log.type}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-foreground">{log.action}</span>
                    <span className="text-[10px] text-muted-foreground italic">{log.target}</span>
                  </div>
                </TableCell>
                <TableCell className="text-xs font-medium text-muted-foreground">{log.time}</TableCell>
                <TableCell className="text-center">
                   <div className={cn(
                     "w-2 h-2 rounded-full mx-auto",
                     log.severity === 'critical' ? "bg-destructive shadow-[0_0_8px_rgba(239,68,68,0.5)] animate-pulse" :
                     log.severity === 'high' ? "bg-orange-500" :
                     log.severity === 'medium' ? "bg-blue-400" : "bg-slate-300"
                   )} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <div className="p-4 bg-primary/5 border border-primary/10 rounded-md flex gap-4 items-start">
         <div className="p-2 bg-white rounded shadow-sm text-primary"><Lock className="w-5 h-5" /></div>
         <div className="space-y-1">
            <p className="text-xs font-black">بروتوكول حماية سجل التدقيق</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              هذا السجل للقراءة فقط ومحمي من التعديل أو الحذف حتى من قبل مديري النظام. يتم تشفير البيانات وتوقيعها رقمياً لضمان سلامتها وعدم التلاعب بها وفقاً لمعايير الامتثال البنكي الدولية.
            </p>
         </div>
      </div>
    </div>
  );
}
