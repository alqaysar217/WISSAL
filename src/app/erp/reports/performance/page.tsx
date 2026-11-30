'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Zap, 
  TrendingUp, 
  Target, 
  Award, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Download,
  Filter,
  Search,
  ChevronLeft,
  Calendar,
  RotateCcw,
  ArrowUpRight
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const mockStaffStats = [
  { id: '1', name: 'Ahmed Developer', solved: 142, inProgress: 8, rejected: 2, transferredDept: 10, transferredShift: 2, efficiency: 98 },
  { id: '2', name: 'Sarah Mohammed', solved: 125, inProgress: 12, rejected: 5, transferredDept: 8, transferredShift: 7, efficiency: 94 },
  { id: '3', name: 'Omar Al-Mukhtar', solved: 98, inProgress: 24, rejected: 1, transferredDept: 5, transferredShift: 3, efficiency: 88 },
  { id: '4', name: 'Khaled Bin Ali', solved: 110, inProgress: 5, rejected: 0, transferredDept: 15, transferredShift: 5, efficiency: 96 },
];

export default function StaffPerformanceReport() {
  const { t, lang } = useERP();
  const [mounted, setMounted] = useState(false);
  const isRtl = lang === 'ar';

  // Filter States
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredStaff = useMemo(() => {
    return mockStaffStats.filter(s => 
      s.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  const handleExport = () => {
    const headers = "Staff Name,Solved,In Progress,Rejected,Transferred Dept,Transferred Shift,Efficiency Score\n";
    const rows = filteredStaff.map(s => 
      `"${s.name}",${s.solved},${s.inProgress},${s.rejected},${s.transferredDept},${s.transferredShift},${s.efficiency}%`
    ).join("\n");
    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `staff_performance_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    setSearch('');
    setDateFrom('');
    setDateTo('');
  };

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
        <Button onClick={handleExport} className="bg-premium-gradient border-none font-bold gap-2 h-11 px-6 shadow-xl shadow-primary/20 text-white text-xs">
          <Download className="w-4 h-4" /> {t('export')}
        </Button>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card shadow-sm border-none overflow-hidden relative group">
           <CardContent className="p-6">
              <div className="flex justify-between items-center mb-4">
                 <span className="text-[10px] font-black uppercase text-primary tracking-widest">{t('top_performer')}</span>
                 <Award className="w-5 h-5 text-yellow-500" />
              </div>
              <p className="text-xl font-black mb-1">Ahmed Developer</p>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">142 SOLVED | 98% EFFICIENCY</p>
           </CardContent>
           <div className="absolute bottom-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl -translate-x-[-20%] translate-y-[20%]" />
        </Card>

        <Card className="bg-card shadow-sm border-none">
           <CardContent className="p-6">
              <div className="flex justify-between items-center mb-4">
                 <span className="text-[10px] font-black uppercase text-green-600 tracking-widest">{t('fcr_rate')}</span>
                 <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-3xl font-black font-mono">84.2%</p>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-[9px] text-green-600 font-bold bg-green-500/10 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                  <ArrowUpRight className="w-2 h-2" /> +4.2%
                </span>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">OVER LAST MONTH</p>
              </div>
           </CardContent>
        </Card>

        <Card className="bg-card shadow-sm border-none">
           <CardContent className="p-6">
              <div className="flex justify-between items-center mb-4">
                 <span className="text-[10px] font-black uppercase text-orange-500 tracking-widest">{lang === 'ar' ? 'متوسط زمن الحل' : 'Avg. Resolution Time'}</span>
                 <Clock className="w-5 h-5 text-orange-500" />
              </div>
              <p className="text-3xl font-black font-mono">18.5h</p>
              <Progress value={75} className="h-1 mt-3 [&>div]:bg-orange-500" />
           </CardContent>
        </Card>
      </div>

      {/* Unified Filters Bar */}
      <div className="bg-card/80 backdrop-blur-md p-3 rounded-md border border-border shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Search */}
          <div className="relative flex-1 min-w-[250px] group">
            <Search className={cn(
              "absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary",
              isRtl ? "right-3" : "left-3"
            )} />
            <Input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={cn(
                "h-10 bg-background border-border/50 focus:ring-4 focus:ring-primary/5 rounded-md text-xs font-bold placeholder:text-muted-foreground/40 transition-all",
                isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
              )} 
              placeholder={t('search_placeholder')} 
            />
          </div>

          {/* Period Selection */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
                <Calendar className="w-3.5 h-3.5 text-primary" /> {t('period')}
                {(dateFrom || dateTo) && (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[8px] text-white animate-in zoom-in font-black">
                    {(dateFrom && dateTo) ? 2 : 1}
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</label>
                  <input 
                    type="date" 
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full h-9 px-3 rounded-md border border-input bg-background text-xs font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</label>
                  <input 
                    type="date" 
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full h-9 px-3 rounded-md border border-input bg-background text-xs font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
                <Filter className="w-3.5 h-3.5 text-primary" /> {t('filters')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
              <div className="space-y-4">
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{lang === 'ar' ? 'تصفية حسب القسم' : 'Filter by Dept'}</p>
                <div className="flex flex-col gap-1">
                   {['IT', 'Customer Service', 'Finance', 'Security'].map(dept => (
                     <button key={dept} className={cn("px-3 py-2 text-xs font-bold hover:bg-primary/5 rounded-md transition-all", isRtl ? "text-right" : "text-left")}>{dept}</button>
                   ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button variant="outline" onClick={handleExport} className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
            <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
          </Button>

          <Button 
            variant="ghost" 
            size="icon" 
            className="h-10 w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/5 rounded-md transition-all shrink-0" 
            onClick={handleReset}
          >
            <RotateCcw className="w-4 h-4" />
          </Button>

        </div>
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
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('transferred_dept')}</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('transferred_shift')}</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('performance_score')}</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredStaff.map((s) => (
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
                <TableCell className="text-center font-bold text-xs text-orange-500 font-mono">{s.transferredDept}</TableCell>
                <TableCell className="text-center font-bold text-xs text-purple-500 font-mono">{s.transferredShift}</TableCell>
                <TableCell className="text-center">
                  <div className="flex flex-col gap-1 items-center px-4">
                    <span className="text-[10px] font-black font-mono">{s.efficiency}%</span>
                    <Progress value={s.efficiency} className={cn("h-1 w-24", s.efficiency > 90 ? "[&>div]:bg-green-500" : "[&>div]:bg-orange-500")} />
                  </div>
                </TableCell>
                <TableCell className="text-center">
                   <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md hover:bg-muted group">
                      <ChevronLeft className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-all" />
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
            <p className="text-xs font-black uppercase tracking-tight">{lang === 'ar' ? 'بروتوكول قياس الكفاءة التشغيلية' : 'Efficiency Measurement Protocol'}</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              {lang === 'ar' 
                ? 'يتم احتساب مؤشر الكفاءة بناءً على عدد البلاغات المحلولة مقارنة بالبلاغات المرفوضة أو المحولة. يتم رصد كافة التحركات عبر سجل التدقيق لضمان دقة التقارير الرقابية وفصل تسليم الورديات عن التوجيه الفني بين الأقسام.' 
                : 'Efficiency score is calculated based on solved cases vs rejected or transferred cases. All movements are recorded in the Audit Log to ensure regulatory accuracy and distinguish between shift handovers and technical routing between departments.'}
            </p>
         </div>
      </div>
    </div>
  );
}
