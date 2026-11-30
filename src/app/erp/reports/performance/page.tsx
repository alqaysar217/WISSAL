'use client';

import { useState, useEffect } from 'react';
import { 
  Zap, 
  TrendingUp, 
  Target, 
  Award, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  ArrowRightLeft, 
  Download,
  Filter,
  Search,
  ChevronLeft,
  User,
  BadgeDollarSign
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { Progress } from '@/components/ui/progress';

const mockStaffStats = [
  { id: '1', name: 'أحمد المطور', solved: 142, inProgress: 8, rejected: 2, transferred: 12, efficiency: 98, commissionable: 130 },
  { id: '2', name: 'سارة محمد', solved: 125, inProgress: 12, rejected: 5, transferred: 15, efficiency: 94, commissionable: 110 },
  { id: '3', name: 'عمر المختار', solved: 98, inProgress: 24, rejected: 1, transferred: 8, efficiency: 88, commissionable: 90 },
  { id: '4', name: 'خالد بن علي', solved: 110, inProgress: 5, rejected: 0, transferred: 20, efficiency: 96, commissionable: 105 },
];

export default function StaffPerformanceReport() {
  const { t, lang } = useERP();
  const [mounted, setMounted] = useState(false);
  const isRtl = lang === 'ar';

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
            <Zap className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('staff_performance')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{t('staff_performance_desc')}</p>
          </div>
        </div>
        <Button className="bg-premium-gradient border-none font-bold gap-2 h-11 px-6 shadow-xl shadow-primary/20 text-white">
          <Download className="w-4 h-4" /> {t('export')}
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card shadow-sm border-none overflow-hidden relative group">
           <CardContent className="p-6">
              <div className="flex justify-between items-center mb-4">
                 <span className="text-[10px] font-black uppercase text-primary tracking-widest">{t('top_performer')}</span>
                 <Award className="w-5 h-5 text-yellow-500" />
              </div>
              <p className="text-xl font-black mb-1">أحمد المطور</p>
              <p className="text-[10px] text-muted-foreground font-bold uppercase">142 SOLVED | 98% EFFICIENCY</p>
           </CardContent>
           <div className="absolute bottom-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl -translate-x-[-20%] translate-y-[20%]" />
        </Card>

        <Card className="bg-card shadow-sm border-none">
           <CardContent className="p-6">
              <div className="flex justify-between items-center mb-4">
                 <span className="text-[10px] font-black uppercase text-green-600 tracking-widest">{t('commissionable_ops')}</span>
                 <BadgeDollarSign className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-3xl font-black font-mono">435</p>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">TOTAL ELIGIBLE ACTIONS THIS MONTH</p>
           </CardContent>
        </Card>

        <Card className="bg-card shadow-sm border-none">
           <CardContent className="p-6">
              <div className="flex justify-between items-center mb-4">
                 <span className="text-[10px] font-black uppercase text-orange-500 tracking-widest">{t('fcr_rate')}</span>
                 <TrendingUp className="w-5 h-5 text-orange-500" />
              </div>
              <p className="text-3xl font-black font-mono">82.4%</p>
              <Progress value={82.4} className="h-1 mt-2" />
           </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 bg-card/50 p-3 rounded-lg border">
        <div className="relative flex-1 group">
          <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground", isRtl ? "right-3" : "left-3")} />
          <Input className={cn("h-11 bg-background border-none", isRtl ? "pr-10" : "pl-10")} placeholder={t('search_placeholder')} />
        </div>
        <Button variant="outline" className="h-11 px-6 font-bold gap-2 border-border/50 bg-card">
           <Filter className="w-4 h-4" /> {t('filters')}
        </Button>
      </div>

      {/* Main Performance Table */}
      <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="h-14 border-b-border/30">
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('customer')}</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('solved')}</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('in_progress')}</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('rejected')}</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('transferred')}</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest text-primary">{t('commissionable_ops')}</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('performance_score')}</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockStaffStats.map((s) => (
              <TableRow key={s.id} className="hover:bg-muted/10 transition-colors h-16 border-b-border/20">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/5 flex items-center justify-center text-primary font-black text-xs">{s.name.charAt(0)}</div>
                    <span className="text-xs font-black">{s.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-center font-black text-xs text-green-600 font-mono">{s.solved}</TableCell>
                <TableCell className="text-center font-bold text-xs text-blue-500 font-mono">{s.inProgress}</TableCell>
                <TableCell className="text-center font-bold text-xs text-destructive font-mono">{s.rejected}</TableCell>
                <TableCell className="text-center font-bold text-xs text-orange-500 font-mono">{s.transferred}</TableCell>
                <TableCell className="text-center font-black text-xs text-primary font-mono bg-primary/5">{s.commissionable}</TableCell>
                <TableCell className="text-center">
                  <div className="flex flex-col gap-1 items-center px-4">
                    <span className="text-[10px] font-black font-mono">{s.efficiency}%</span>
                    <Progress value={s.efficiency} className={cn("h-1", s.efficiency > 90 ? "[&>div]:bg-green-500" : "[&>div]:bg-orange-500")} />
                  </div>
                </TableCell>
                <TableCell className="text-center">
                   <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md hover:bg-muted">
                      <ChevronLeft className="w-4 h-4 text-muted-foreground" />
                   </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Regulatory Note */}
      <div className="p-5 bg-primary/5 border border-primary/10 rounded-2xl flex gap-4 items-start">
         <div className="p-3 bg-white rounded-xl shadow-sm text-primary"><Target className="w-6 h-6" /></div>
         <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-tight">نظام الحوافز والامتثال (Incentive Compliance)</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              يتم احتساب "عمليات العمولة" بناءً على البلاغات التي تم حلها بنجاح دون إرجاع أو اعتراض من العميل خلال 48 ساعة. أي تلاعب في إغلاق البلاغات دون حل حقيقي يتم رصده عبر سجل التدقيق (Audit Log) ويؤدي لاستبعاد العملية من العمولة وتنبيه المشرف آلياً.
            </p>
         </div>
      </div>
    </div>
  );
}

