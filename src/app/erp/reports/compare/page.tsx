'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  ArrowRightLeft, 
  Calendar, 
  Download, 
  RefreshCcw,
  BarChart3,
  LayoutGrid,
  Target,
  ChevronDown,
  Clock,
  Star,
  Loader2,
  Zap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { 
  Area, 
  AreaChart, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from '@/components/ui/label';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { format, startOfYear, endOfYear, subYears } from 'date-fns';
import { COMPLAINT_CATEGORIES } from '@/lib/constants/categories';
import { Complaint } from '@/lib/types/wissal';
import { useToast } from '@/hooks/use-toast';

export default function ComparisonEngine() {
  const { t, lang, getDeptName, userProfile, isControlCenter, userDept } = useERP();
  const firestore = useFirestore();
  const { toast } = useToast();
  const isRtl = lang === 'ar';
  
  const [mounted, setMounted] = useState(false);

  // Period Selection State (Defaults: Current Year vs Previous Year)
  const [periodAStart, setPeriodAStart] = useState(format(startOfYear(subYears(new Date(), 1)), 'yyyy-MM-dd'));
  const [periodAEnd, setPeriodAEnd] = useState(format(endOfYear(subYears(new Date(), 1)), 'yyyy-MM-dd'));
  const [periodBStart, setPeriodBStart] = useState(format(startOfYear(new Date()), 'yyyy-MM-dd'));
  const [periodBEnd, setPeriodBEnd] = useState(format(endOfYear(new Date()), 'yyyy-MM-dd'));

  useEffect(() => {
    setMounted(true);
  }, []);

  // 1. Fetch Real Data
  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'complaints');
    if (isControlCenter) return query(baseCol);
    return query(baseCol, where('assignedDepartment', '==', userDept));
  }, [firestore, userProfile, isControlCenter, userDept]);

  const { data: complaints, isLoading } = useCollection<Complaint>(complaintsQuery);

  // 2. Aggregation Logic
  const comparisonData = useMemo(() => {
    if (!complaints) return null;

    const filterByDate = (items: Complaint[], start: string, end: string) => {
      const s = new Date(start).getTime();
      const e = new Date(end).getTime();
      return items.filter(c => {
        const createdAt = c.createdAt?.toMillis() || 0;
        return createdAt >= s && createdAt <= e;
      });
    };

    const bucketA = filterByDate(complaints, periodAStart, periodAEnd);
    const bucketB = filterByDate(complaints, periodBStart, periodBEnd);

    const getStats = (items: Complaint[]) => {
      const total = items.length;
      const solvedItems = items.filter(c => c.status === 'SOLVED' || c.status === 'CLOSED');
      const solved = solvedItems.length;
      
      let totalTime = 0;
      let slaBreaches = 0;

      solvedItems.forEach(c => {
        if (c.createdAt && c.updatedAt) {
          const duration = c.updatedAt.toMillis() - c.createdAt.toMillis();
          totalTime += duration;
          const category = COMPLAINT_CATEGORIES.find(cat => cat.id === c.categoryId);
          const type = category?.types.find(t => t.id === c.typeId);
          if (type && type.slaHours && duration > (type.slaHours * 3600000)) slaBreaches++;
        }
      });

      const avgTimeValue = solved > 0 ? (totalTime / solved / 3600000) : 0;
      const avgTimeStr = avgTimeValue < 1 ? (avgTimeValue * 60).toFixed(0) + 'm' : avgTimeValue.toFixed(1) + 'h';

      const statusMap: Record<string, number> = {};
      const deptMap: Record<string, number> = {};
      const monthlyMap: Record<string, number> = {
        'Jan': 0, 'Feb': 0, 'Mar': 0, 'Apr': 0, 'May': 0, 'Jun': 0,
        'Jul': 0, 'Aug': 0, 'Sep': 0, 'Oct': 0, 'Nov': 0, 'Dec': 0
      };

      items.forEach(c => {
        statusMap[c.status] = (statusMap[c.status] || 0) + 1;
        const dName = c.assignedDepartment || c.categoryId;
        deptMap[dName] = (deptMap[dName] || 0) + 1;
        if (c.createdAt) {
          const m = format(c.createdAt.toDate(), 'MMM');
          if (monthlyMap[m] !== undefined) monthlyMap[m]++;
        }
      });

      return { total, solved, avgTimeStr, avgTimeValue, slaBreaches, statusMap, deptMap, monthlyMap };
    };

    const statsA = getStats(bucketA);
    const statsB = getStats(bucketB);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const volumeChart = months.map(m => ({
      name: m,
      periodA: statsA.monthlyMap[m] || 0,
      periodB: statsB.monthlyMap[m] || 0
    }));

    const statusChart = ['NEW', 'IN_PROGRESS', 'SOLVED', 'TRANSFERRED', 'REJECTED'].map(s => ({
      name: 'status_' + s.toLowerCase(),
      periodA: statsA.statusMap[s] || 0,
      periodB: statsB.statusMap[s] || 0
    }));

    const allDepts = Array.from(new Set([...Object.keys(statsA.deptMap), ...Object.keys(statsB.deptMap)]));
    const deptChart = allDepts.map(d => ({
      name: d,
      periodA: statsA.deptMap[d] || 0,
      periodB: statsB.deptMap[d] || 0
    })).sort((x, y) => y.periodB - x.periodB).slice(0, 8);

    return { statsA, statsB, volumeChart, statusChart, deptChart };
  }, [complaints, periodAStart, periodAEnd, periodBStart, periodBEnd]);

  const handleExport = () => {
    if (!comparisonData) return;
    const { statsA, statsB } = comparisonData;
    const headers = isRtl ? "المؤشر,الفترة A,الفترة B\n" : "KPI,Period A,Period B\n";
    const rows = [
      [`${t('complaints_count')}`, statsA.total, statsB.total],
      [`${t('solved_count')}`, statsA.solved, statsB.solved],
      [`${t('avg_resolution_time')}`, statsA.avgTimeStr, statsB.avgTimeStr],
      [`${t('sla_breach_count' as any)}`, statsA.slaBreaches, statsB.slaBreaches]
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'comparison_report.csv';
    link.click();
  };

  if (!mounted || isLoading) return <div className="h-64 flex flex-col items-center justify-center gap-4 opacity-40"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-8 animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card p-4 rounded-xl shadow-sm border border-border/50 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary border border-primary/10">
            <ArrowRightLeft className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-black text-foreground tracking-tight uppercase">{t('period_comparison')}</h1>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter opacity-70">{isRtl ? 'مقارنة وتحليل كفاءة العمليات بين فترتين زمنيتين مختلفتين' : 'Compare operational efficiency between two periods'}</p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="flex-1 md:flex-none h-10 px-4 gap-2 border-primary/20 font-black text-xs hover:bg-primary/5 transition-all rounded-md">
                <Calendar className="w-4 h-4 text-primary" /> {t('period')} <ChevronDown className="w-3 h-3 opacity-30" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[450px] p-0 shadow-2xl rounded-xl border-none overflow-hidden bg-card" align={isRtl ? "start" : "end"}>
              <div className="p-6 grid grid-cols-2 gap-6">
                <div className={cn("space-y-4 px-2", isRtl ? "border-l border-border/50" : "border-r border-border/50")}>
                  <span className="text-[10px] font-black uppercase text-primary">Period A</span>
                  <div className="space-y-3">
                    <div className="space-y-1"><Label className="text-[8px] font-black uppercase">{t('date_from')}</Label><input type="date" value={periodAStart} onChange={e => setPeriodAStart(e.target.value)} className="w-full h-8 px-2 rounded-md bg-muted/40 text-xs font-bold outline-none" /></div>
                    <div className="space-y-1"><Label className="text-[8px] font-black uppercase">{t('date_to')}</Label><input type="date" value={periodAEnd} onChange={e => setPeriodAEnd(e.target.value)} className="w-full h-8 px-2 rounded-md bg-muted/40 text-xs font-bold outline-none" /></div>
                  </div>
                </div>
                <div className="space-y-4 px-2">
                  <span className="text-[10px] font-black uppercase text-purple-600">Period B</span>
                  <div className="space-y-3">
                    <div className="space-y-1"><Label className="text-[8px] font-black uppercase">{t('date_from')}</Label><input type="date" value={periodBStart} onChange={e => setPeriodBStart(e.target.value)} className="w-full h-8 px-2 rounded-md bg-muted/40 text-xs font-bold outline-none" /></div>
                    <div className="space-y-1"><Label className="text-[8px] font-black uppercase">{t('date_to')}</Label><input type="date" value={periodBEnd} onChange={e => setPeriodBEnd(e.target.value)} className="w-full h-8 px-2 rounded-md bg-muted/40 text-xs font-bold outline-none" /></div>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button variant="outline" onClick={() => window.location.reload()} className="h-10 px-4 border-border bg-card text-xs font-black rounded-md"><RefreshCcw className="w-4 h-4 text-primary" /></Button>
          <Button onClick={handleExport} className="h-10 px-6 bg-premium-gradient border-none font-black gap-2 shadow-lg text-white text-xs rounded-md">{t('export')}</Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-8 pb-10">
        {comparisonData && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
               <CompareKPI title={t('complaints_count')} valA={comparisonData.statsA.total} valB={comparisonData.statsB.total} icon={Target} />
               <CompareKPI title={t('solved_count')} valA={comparisonData.statsA.solved} valB={comparisonData.statsB.solved} icon={Star} />
               <CompareKPI title={t('avg_resolution_time')} valA={comparisonData.statsA.avgTimeStr} valB={comparisonData.statsB.avgTimeStr} icon={Clock} />
               <CompareKPI title={isRtl ? 'تجاوزات الـ SLA' : 'SLA Breaches'} valA={comparisonData.statsA.slaBreaches} valB={comparisonData.statsB.slaBreaches} icon={Zap} />
            </div>

            <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
               <CardHeader className="border-b bg-muted/10 pb-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" /> {isRtl ? 'مقارنة حجم البلاغات' : 'Volume Comparison'}</CardTitle>
                    <div className="flex items-center gap-4 text-[9px] font-black uppercase">
                       <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-primary" /> Period A</div>
                       <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-purple-500" /> Period B</div>
                    </div>
                  </div>
               </CardHeader>
               <CardContent className="pt-10">
                  <div className="h-[320px] w-full">
                     <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={comparisonData.volumeChart}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} dy={10} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                          <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}} />
                          <Area type="monotone" dataKey="periodA" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.1} strokeWidth={3} />
                          <Area type="monotone" dataKey="periodB" stroke="#a855f7" fill="#a855f7" fillOpacity={0.1} strokeWidth={3} />
                        </AreaChart>
                     </ResponsiveContainer>
                  </div>
               </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

function CompareKPI({ title, valA, valB, icon: Icon }: any) {
  return (
    <Card className="border-none shadow-sm relative overflow-hidden bg-card border border-border/50 rounded-xl">
      <CardContent className="p-4 flex flex-col gap-3">
        <div className="flex justify-between items-start">
           <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{title}</span>
           <Icon className="w-3.5 h-3.5 text-primary opacity-40" />
        </div>
        <div className="flex items-end justify-between">
           <div className="flex flex-col">
              <span className="text-[8px] font-bold text-primary opacity-60">A: {valA}</span>
              <span className="text-lg font-black tracking-tight font-mono">B: {valB}</span>
           </div>
        </div>
      </CardContent>
    </Card>
  );
}
