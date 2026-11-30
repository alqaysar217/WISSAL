'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Zap, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Download,
  Filter,
  Search,
  ChevronLeft,
  Calendar,
  RotateCcw,
  ArrowRightLeft,
  History,
  XCircle,
  Timer,
  BarChart3,
  Table as TableIcon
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
import { Progress } from '@/components/ui/progress';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Bar, 
  BarChart, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  Cell
} from 'recharts';

const mockStaffStats = [
  { id: '1', name: 'أحمد المطور', solved: 142, inProgress: 8, rejected: 2, referred: 10, shift: 2, efficiency: 98 },
  { id: '2', name: 'سارة محمد', solved: 125, inProgress: 12, rejected: 5, referred: 8, shift: 7, efficiency: 94 },
  { id: '3', name: 'عمر المختار', solved: 98, inProgress: 24, rejected: 1, referred: 5, shift: 3, efficiency: 88 },
  { id: '4', name: 'خالد بن علي', solved: 110, inProgress: 5, rejected: 0, referred: 15, shift: 5, efficiency: 96 },
];

export default function StaffPerformanceReport() {
  const { t, lang } = useERP();
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'chart'>('table');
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
    const headers = isRtl 
      ? "الموظف,تم الحل,قيد التنفيذ,مرفوض,محالة,وردية,مؤشر الكفاءة\n"
      : "Staff Name,Solved,In Progress,Rejected,Referred,Shift,Efficiency Score\n";
    
    const rows = filteredStaff.map(s => 
      `"${s.name}",${s.solved},${s.inProgress},${s.rejected},${s.referred},${s.shift},${s.efficiency}%`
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
        
        {/* Toggle View Mode Button */}
        <Button 
          onClick={() => setViewMode(viewMode === 'table' ? 'chart' : 'table')}
          className="bg-premium-gradient border-none font-black gap-2 h-11 px-8 shadow-xl shadow-primary/20 text-white text-xs hover:scale-[1.02] transition-transform"
        >
          {viewMode === 'table' ? (
            <><BarChart3 className="w-4 h-4" /> {lang === 'ar' ? 'التحليل البياني' : 'View Analytics'}</>
          ) : (
            <><TableIcon className="w-4 h-4" /> {lang === 'ar' ? 'عرض الجدول' : 'View Table'}</>
          )}
        </Button>
      </div>

      {/* Compact KPI Stats Strip */}
      <div className="bg-card/50 backdrop-blur-sm border rounded-xl p-4 flex flex-wrap gap-x-8 gap-y-4 justify-between items-center shadow-sm">
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <CompactStat label={t('solved')} value="475" color="text-green-600" icon={CheckCircle2} />
          <CompactStat label={t('in_progress')} value="49" color="text-blue-500" icon={Clock} />
          <CompactStat label={t('rejected')} value="8" color="text-destructive" icon={XCircle} />
          <CompactStat label={t('referred')} value="38" color="text-orange-500" icon={ArrowRightLeft} />
          <CompactStat label={t('shift')} value="17" color="text-purple-500" icon={History} />
        </div>
        <div className="h-8 w-px bg-border/50 hidden md:block" />
        <div className="flex items-center gap-3">
           <div className="p-2 bg-primary/5 rounded-lg text-primary">
              <Timer className="w-4 h-4" />
           </div>
           <div className="flex flex-col">
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{t('avg_response_time')}</span>
              <span className="text-lg font-black text-primary font-mono tracking-tighter">14.2h</span>
           </div>
        </div>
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
                    !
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
                     <button key={dept} className={cn("px-3 py-2 text-xs font-bold hover:bg-primary/5 rounded-md transition-all text-right")}>{dept}</button>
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

      {/* Main View Area */}
      {viewMode === 'table' ? (
        <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl animate-in slide-in-from-bottom-2 duration-500">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="h-14 border-b-border/30">
                <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('customer')}</TableHead>
                <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('solved')}</TableHead>
                <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('in_progress')}</TableHead>
                <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('rejected')}</TableHead>
                <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('referred')}</TableHead>
                <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('shift')}</TableHead>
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
                  <TableCell className="text-center font-bold text-xs text-orange-500 font-mono">{s.referred}</TableCell>
                  <TableCell className="text-center font-bold text-xs text-purple-500 font-mono">{s.shift}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex flex-col gap-1 items-center px-4">
                      <span className="text-[10px] font-black font-mono">{s.efficiency}%</span>
                      <Progress value={s.efficiency} className={cn("h-1 w-24 [&>div]:bg-green-500")} />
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
      ) : (
        <Card className="border-none shadow-xl bg-card rounded-2xl overflow-hidden animate-in zoom-in-95 duration-500">
           <CardHeader className="border-b bg-muted/20 pb-4">
              <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                 <BarChart3 className="w-4 h-4 text-primary" /> {lang === 'ar' ? 'مقارنة أداء العاملين' : 'Staff Performance Chart'}
              </CardTitle>
           </CardHeader>
           <CardContent className="pt-10">
              <div className="h-[450px] w-full">
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={filteredStaff} barGap={8} margin={{ top: 20, right: 30, left: 0, bottom: 40 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                      <XAxis 
                        dataKey="name" 
                        axisLine={{ stroke: 'hsl(var(--border))' }}
                        tickLine={false} 
                        tick={{ fontSize: 11, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }}
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 11, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }}
                        dx={isRtl ? 10 : -10}
                      />
                      <Tooltip 
                        cursor={{fill: 'hsl(var(--primary)/0.05)'}}
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}}
                      />
                      <Legend 
                         verticalAlign="top" 
                         align="right" 
                         iconType="circle"
                         wrapperStyle={{ paddingTop: 10, paddingBottom: 20 }}
                         formatter={(value) => <span className="text-[10px] font-black uppercase text-muted-foreground ml-2">{t(value as any)}</span>}
                      />
                      <Bar dataKey="solved" fill="#22c55e" radius={[4, 4, 0, 0]} name="solved" />
                      <Bar dataKey="inProgress" fill="#3b82f6" radius={[4, 4, 0, 0]} name="in_progress" />
                      <Bar dataKey="rejected" fill="#ef4444" radius={[4, 4, 0, 0]} name="rejected" />
                      <Bar dataKey="referred" fill="#f59e0b" radius={[4, 4, 0, 0]} name="referred" />
                      <Bar dataKey="shift" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="shift" />
                    </BarChart>
                 </ResponsiveContainer>
              </div>
           </CardContent>
        </Card>
      )}

      {/* Regulatory Note */}
      <div className="p-5 bg-primary/5 border border-primary/10 rounded-2xl flex gap-4 items-start">
         <div className="p-3 bg-white rounded-xl shadow-sm text-primary"><Target className="w-6 h-6" /></div>
         <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-tight">{lang === 'ar' ? 'بروتوكول قياس الكفاءة التشغيلية' : 'Efficiency Measurement Protocol'}</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              {lang === 'ar' 
                ? 'يتم احتساب مؤشر الكفاءة بناءً على عدد البلاغات المحلولة مقارنة بالبلاغات المرفوضة أو المحالة. يتم رصد كافة التحركات عبر سجل التدقيق لضمان دقة التقارير الرقابية وفصل تسليم الورديات عن التوجيه الفني بين الأقسام.' 
                : 'Efficiency score is calculated based on solved cases vs rejected or referred cases. All movements are recorded in the Audit Log to ensure regulatory accuracy and distinguish between shift handovers and technical routing between departments.'}
            </p>
         </div>
      </div>
    </div>
  );
}

function CompactStat({ label, value, color, icon: Icon }: any) {
  return (
    <div className="flex items-center gap-2.5">
       <div className={cn("p-1.5 rounded-md", color.replace('text-', 'bg-') + '/10')}>
         <Icon className={cn("w-4 h-4", color)} />
       </div>
       <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-tight">{label}:</span>
          <span className={cn("text-sm font-black font-mono tracking-tighter", color)}>{value}</span>
       </div>
    </div>
  );
}

function Target({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}
