'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  ArrowRightLeft, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  Download, 
  RefreshCcw,
  BarChart3,
  LayoutGrid,
  Users,
  Target,
  ChevronDown,
  Clock,
  Star,
  Loader2,
  Zap,
  Timer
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
  Bar,
  Legend,
  Cell
} from 'recharts';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from '@/components/ui/label';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { format, startOfYear, endOfYear, subYears } from 'date-fns';
import { COMPLAINT_CATEGORIES } from '@/lib/constants/categories';
import { Complaint } from '@/lib/types/wissal';
import { useToast } from '@/hooks/use-toast';

export default function ComparisonEngine() {
  const { t, lang, getDeptName, userProfile, normalizeDept } = useERP();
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

  // 1. Fetch Real Data with proper filtering based on role to avoid Permission Denied
  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'complaints');
    const userDept = normalizeDept(userProfile.department || '');
    const isControlCenter = userProfile.role === 'ADMIN' || userProfile.role === 'TOP_MANAGEMENT' || userDept === 'customer_service' || userDept === 'call_center' || !!userProfile.isDeveloper;

    if (isControlCenter) return query(baseCol);
    return query(baseCol, where('assignedDepartment', '==', userDept));
  }, [firestore, userProfile, normalizeDept]);

  const { data: complaints, isLoading } = useCollection<Complaint>(complaintsQuery);

  // 2. Calculation & Aggregation Logic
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
          
          // Check SLA against category definitions
          const category = COMPLAINT_CATEGORIES.find(cat => cat.id === c.categoryId);
          const type = category?.types.find(t => t.id === c.typeId);
          if (type && type.slaHours) {
            if (duration > (type.slaHours * 3600000)) slaBreaches++;
          }
        }
      });

      const avgTimeValue = solved > 0 ? (totalTime / solved / 3600000) : 0;
      const avgTimeStr = avgTimeValue < 1 ? (avgTimeValue * 60).toFixed(0) + 'm' : avgTimeValue.toFixed(1) + 'h';

      // Aggregations for charts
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

    const calcTrend = (a: number, b: number) => {
      if (a === 0) return b > 0 ? '+100%' : '0%';
      const diff = ((b - a) / a) * 100;
      return (diff > 0 ? '+' : '') + Math.round(diff) + '%';
    };

    // Combine monthly data for Volume Area Chart
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const volumeChart = months.map(m => ({
      name: m,
      periodA: statsA.monthlyMap[m] || 0,
      periodB: statsB.monthlyMap[m] || 0
    }));

    // Combine Status for Bar Chart
    const statuses = ['NEW', 'IN_PROGRESS', 'SOLVED', 'TRANSFERRED', 'REJECTED'];
    const statusChart = statuses.map(s => ({
      name: 'status_' + s.toLowerCase(),
      periodA: statsA.statusMap[s] || 0,
      periodB: statsB.statusMap[s] || 0
    }));

    // Combine Depts for Horizontal Bar Chart
    const allDepts = Array.from(new Set([...Object.keys(statsA.deptMap), ...Object.keys(statsB.deptMap)]));
    const deptChart = allDepts.map(d => ({
      name: d,
      periodA: statsA.deptMap[d] || 0,
      periodB: statsB.deptMap[d] || 0
    })).sort((x, y) => y.periodB - x.periodB).slice(0, 8);

    return { statsA, statsB, volumeChart, statusChart, deptChart, calcTrend };
  }, [complaints, periodAStart, periodAEnd, periodBStart, periodBEnd]);

  const handleExport = () => {
    if (!comparisonData) return;
    const { statsA, statsB } = comparisonData;
    
    const headers = isRtl 
      ? "المؤشر,الفترة A (المرجعية),الفترة B (المقارنة),نسبة التغير\n"
      : "KPI,Period A (Baseline),Period B (Comparison),Change %\n";
    
    const rows = [
      [`${t('complaints_count')}`, statsA.total, statsB.total, comparisonData.calcTrend(statsA.total, statsB.total)],
      [`${t('solved_count')}`, statsA.solved, statsB.solved, comparisonData.calcTrend(statsA.solved, statsB.solved)],
      [`${t('avg_resolution_time')}`, statsA.avgTimeStr, statsB.avgTimeStr, comparisonData.calcTrend(statsA.avgTimeValue, statsB.avgTimeValue)],
      [`${t('sla_breach_count' as any)}`, statsA.slaBreaches, statsB.slaBreaches, comparisonData.calcTrend(statsA.slaBreaches, statsB.slaBreaches)]
    ].map(r => r.join(",")).join("\n");

    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `comparison_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
    toast({ title: isRtl ? "تم التصدير بنجاح" : "Exported Successfully" });
  };

  if (!mounted || isLoading) return <div className="h-64 flex flex-col items-center justify-center gap-4 opacity-40"><Loader2 className="w-8 h-8 animate-spin text-primary" /><p className="text-[10px] font-black uppercase tracking-widest">{isRtl ? 'جاري تحليل بيانات المقارنة...' : 'Analyzing comparison data...'}</p></div>;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-8 animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* 1. Fixed Header Section */}
      <div className="shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card p-4 rounded-xl shadow-sm border border-border/50 sticky top-0 z-30 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary border border-primary/10">
            <ArrowRightLeft className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-black text-foreground tracking-tight uppercase">{t('period_comparison')}</h1>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter opacity-70">{t('period_comparison_desc' as any)}</p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="flex-1 md:flex-none h-10 px-4 gap-2 border-primary/20 font-black text-xs hover:bg-primary/5 transition-all rounded-md group">
                <Calendar className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
                {t('period')}
                <ChevronDown className="w-3 h-3 opacity-30" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[450px] p-0 shadow-2xl rounded-xl border-none overflow-hidden bg-card" align={isRtl ? "start" : "end"} sideOffset={10} dir={isRtl ? 'rtl' : 'ltr'}>
              <div className="bg-muted/30 p-4 border-b">
                 <p className="text-[10px] font-black uppercase tracking-widest text-foreground">{t('configure_comparison_periods' as any)}</p>
              </div>
              <div className="p-6 grid grid-cols-2 gap-6">
                {/* Period A */}
                <div className={cn("space-y-4 px-2", isRtl ? "border-l border-border/50" : "border-r border-border/50")}>
                  <div className="flex items-center gap-2 border-b pb-2 border-primary/20">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-[10px] font-black uppercase tracking-tight text-primary">{t('baseline_period' as any)} (A)</span>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">{t('date_from')}</Label>
                      <input type="date" value={periodAStart} onChange={e => setPeriodAStart(e.target.value)} className="w-full h-9 px-2 rounded-md bg-muted/40 border-none font-bold text-xs ltr focus:ring-2 ring-primary/10 outline-none" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">{t('date_to')}</Label>
                      <input type="date" value={periodAEnd} onChange={e => setPeriodAEnd(e.target.value)} className="w-full h-9 px-2 rounded-md bg-muted/40 border-none font-bold text-xs ltr focus:ring-2 ring-primary/10 outline-none" />
                    </div>
                  </div>
                </div>
                
                {/* Period B */}
                <div className="space-y-4 px-2">
                  <div className="flex items-center gap-2 border-b pb-2 border-purple-200">
                    <div className="w-2 h-2 rounded-full bg-purple-500" />
                    <span className="text-[10px] font-black uppercase tracking-tight text-purple-600">{t('comparison_period' as any)} (B)</span>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">{t('date_from')}</Label>
                      <input type="date" value={periodBStart} onChange={e => setPeriodBStart(e.target.value)} className="w-full h-9 px-2 rounded-md bg-muted/40 border-none font-bold text-xs ltr focus:ring-2 ring-purple-100 outline-none" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">{t('date_to')}</Label>
                      <input type="date" value={periodBEnd} onChange={e => setPeriodBEnd(e.target.value)} className="w-full h-9 px-2 rounded-md bg-muted/40 border-none font-bold text-xs ltr focus:ring-2 ring-purple-100 outline-none" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-3 bg-muted/30 border-t flex justify-end gap-2">
                 <Button className="h-8 px-8 text-[10px] font-black bg-premium-gradient border-none rounded-md shadow-lg shadow-primary/20 text-white">
                   {t('save_periods' as any)}
                 </Button>
              </div>
            </PopoverContent>
          </Popover>

          <Button variant="outline" onClick={() => window.location.reload()} className="flex-1 md:flex-none h-10 px-4 gap-2 border-border bg-card text-xs font-black rounded-md hover:bg-muted transition-all">
            <RefreshCcw className="w-4 h-4 text-primary" /> {isRtl ? 'تحديث' : 'Refresh'}
          </Button>
          
          <Button onClick={handleExport} className="flex-1 md:flex-none h-10 px-6 bg-premium-gradient border-none font-black gap-2 shadow-lg shadow-primary/20 text-white text-xs rounded-md hover:scale-[1.02] transition-transform">
            <Download className="w-4 h-4" /> {t('export')}
          </Button>
        </div>
      </div>

      {/* 2. Scrollable Body Area */}
      <div className="flex-1 overflow-y-auto min-h-0 space-y-8 pr-1 custom-scrollbar pb-10">
        {comparisonData && (
          <>
            {/* KPI Comparison Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
               <CompareKPI 
                title={t('complaints_count')} 
                valA={comparisonData.statsA.total.toLocaleString()} 
                valB={comparisonData.statsB.total.toLocaleString()} 
                trend={comparisonData.calcTrend(comparisonData.statsA.total, comparisonData.statsB.total)} 
                isUp={comparisonData.statsB.total >= comparisonData.statsA.total} 
                t={t} 
                icon={Target}
                baselineLabel={t('baseline_period_a' as any)}
               />
               <CompareKPI 
                title={t('solved_count')} 
                valA={comparisonData.statsA.solved.toLocaleString()} 
                valB={comparisonData.statsB.solved.toLocaleString()} 
                trend={comparisonData.calcTrend(comparisonData.statsA.solved, comparisonData.statsB.solved)} 
                isUp={comparisonData.statsB.solved >= comparisonData.statsA.solved} 
                t={t} 
                icon={Star}
                baselineLabel={t('baseline_period_a' as any)}
               />
               <CompareKPI 
                title={t('avg_resolution_time')} 
                valA={comparisonData.statsA.avgTimeStr} 
                valB={comparisonData.statsB.avgTimeStr} 
                trend={comparisonData.calcTrend(comparisonData.statsA.avgTimeValue, comparisonData.statsB.avgTimeValue)} 
                isUp={comparisonData.statsB.avgTimeValue <= comparisonData.statsA.avgTimeValue} 
                t={t} 
                icon={Clock}
                baselineLabel={t('baseline_period_a' as any)}
               />
               <CompareKPI 
                title={t('sla_breach_count' as any)} 
                valA={comparisonData.statsA.slaBreaches.toLocaleString()} 
                valB={comparisonData.statsB.slaBreaches.toLocaleString()} 
                trend={comparisonData.calcTrend(comparisonData.statsA.slaBreaches, comparisonData.statsB.slaBreaches)} 
                isUp={comparisonData.statsB.slaBreaches <= comparisonData.statsA.slaBreaches} 
                t={t} 
                icon={Zap}
                baselineLabel={t('baseline_period_a' as any)}
               />
            </div>

            {/* Chart Sections */}
            <div className="grid grid-cols-1 gap-8">
              {/* 1. Volume Trend */}
              <Card className="border-none shadow-sm bg-card rounded-xl overflow-hidden border border-border/50">
                 <CardHeader className="border-b bg-muted/10 pb-4">
                    <div className="flex justify-between items-center">
                       <div>
                          <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                            <BarChart3 className="w-4 h-4 text-primary" /> {t('cumulative_volume_comparison' as any)}
                          </CardTitle>
                          <CardDescription className="text-[10px] font-bold text-muted-foreground/60">{isRtl ? 'تحليل حجم البلاغات التراكمي بين الفترتين' : 'Cumulative volume analysis between periods'}</CardDescription>
                       </div>
                       <div className="flex items-center gap-4 text-[9px] font-black uppercase">
                          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-primary" /> {t('baseline_period' as any)}</div>
                          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-purple-500" /> {t('comparison_period' as any)}</div>
                       </div>
                    </div>
                 </CardHeader>
                 <CardContent className="pt-10">
                    <div className="h-[320px] w-full">
                       <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={comparisonData.volumeChart} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorA" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                              </linearGradient>
                              <linearGradient id="colorB" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#a855f7" stopOpacity={0.1}/>
                                <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dx={isRtl ? 10 : -10} />
                            <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}} />
                            <Area type="monotone" dataKey="periodA" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorA)" strokeWidth={3} />
                            <Area type="monotone" dataKey="periodB" stroke="#a855f7" fillOpacity={1} fill="url(#colorB)" strokeWidth={3} />
                          </AreaChart>
                       </ResponsiveContainer>
                    </div>
                 </CardContent>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* 2. Status Comparison */}
                <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50">
                  <CardHeader className="border-b bg-muted/10 pb-4">
                    <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                      <Target className="w-4 h-4 text-primary" /> {t('status_comparison' as any)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-8">
                     <div className="h-[280px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                           <BarChart data={comparisonData.statusChart} margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                              <XAxis dataKey="name" tickFormatter={(v) => t(v as any)} axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dx={isRtl ? 10 : -10} />
                              <Tooltip formatter={(val, name, props) => [val, t(props.payload.name as any)]} cursor={{fill: 'hsl(var(--primary)/0.05)'}} contentStyle={{borderRadius: '12px', border: 'none', fontSize: '11px', fontWeight: 'bold'}} />
                              <Bar dataKey="periodA" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={20} />
                              <Bar dataKey="periodB" fill="#a855f7" radius={[4, 4, 0, 0]} barSize={20} />
                           </BarChart>
                        </ResponsiveContainer>
                     </div>
                  </CardContent>
                </Card>

                {/* 3. Total Dept Load Comparison */}
                <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50">
                  <CardHeader className="border-b bg-muted/10 pb-4">
                    <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                      <LayoutGrid className="w-4 h-4 text-primary" /> {t('total_load_comparison' as any)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-8">
                     <div className="h-[280px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                           <BarChart data={comparisonData.deptChart} layout="vertical" margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                              <XAxis type="number" axisLine={false} tick={{ fontSize: 9, fontWeight: 700 }} />
                              <YAxis 
                                dataKey="name" 
                                type="category" 
                                tickFormatter={(v) => getDeptName(v)}
                                axisLine={false} 
                                tickLine={false} 
                                tick={{ fontSize: 8, fontWeight: 800 }} 
                                width={80}
                                orientation={isRtl ? 'right' : 'left'}
                              />
                              <Tooltip cursor={{fill: 'hsl(var(--primary)/0.05)'}} contentStyle={{borderRadius: '12px', border: 'none', fontSize: '11px', fontWeight: 'bold'}} />
                              <Bar dataKey="periodA" fill="hsl(var(--primary)/0.3)" radius={[0, 4, 4, 0]} barSize={10} />
                              <Bar dataKey="periodB" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={10} />
                           </BarChart>
                        </ResponsiveContainer>
                     </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Insight Section */}
            <div className="bg-[#0a192f] p-6 rounded-2xl text-white relative overflow-hidden shadow-2xl border-l-4 border-primary transition-all hover:shadow-primary/10">
               <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-5">
                     <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 shrink-0">
                        <TrendingUp className="w-8 h-8 text-primary" />
                     </div>
                     <div className="flex flex-col gap-1">
                        <h3 className="text-lg font-black uppercase tracking-widest">{t('growth_operational_analysis' as any)}</h3>
                        <p className="text-white/60 text-[11px] font-medium max-w-xl leading-relaxed">
                           {comparisonData.statsB.avgTimeValue < comparisonData.statsA.avgTimeValue 
                             ? (isRtl ? `تظهر البيانات تحسناً ملحوظاً في زمن حل البلاغات بنسبة ${comparisonData.calcTrend(comparisonData.statsA.avgTimeValue, comparisonData.statsB.avgTimeValue)} في الفترة الحالية، مما يشير إلى زيادة الكفاءة.` : `Data shows a significant improvement in resolution time by ${comparisonData.calcTrend(comparisonData.statsA.avgTimeValue, comparisonData.statsB.avgTimeValue)}, indicating higher efficiency.`)
                             : (isRtl ? 'تشير الأرقام الحالية إلى زيادة في ضغط العمل؛ يُنصح بمراجعة توزيع الموارد في الأقسام المتأثرة.' : 'Current numbers suggest an increase in workload; resource reallocation in affected departments is recommended.')}
                        </p>
                     </div>
                  </div>
                  <Button onClick={handleExport} className="bg-white/10 hover:bg-white/20 text-white font-black border-white/20 px-8 h-11 text-[10px] rounded-md backdrop-blur-md transition-all active:scale-95">
                     {t('download_detailed_analysis' as any)}
                  </Button>
               </div>
               <div className="absolute top-0 right-0 w-64 h-full bg-white/5 skew-x-[30deg] translate-x-32 opacity-10" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function CompareKPI({ title, valA, valB, trend, isUp, t, icon: Icon, baselineLabel }: any) {
  return (
    <Card className="border-none shadow-sm relative group overflow-hidden bg-card transition-all border border-border/50 rounded-xl hover:shadow-md">
      <CardContent className="p-4 flex flex-col gap-3">
        <div className="flex justify-between items-start">
           <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{title}</span>
           <div className="p-1.5 rounded-lg bg-primary/5 text-primary opacity-40"><Icon className="w-3.5 h-3.5" /></div>
        </div>
        <div className="flex items-end justify-between">
           <div className="flex flex-col">
              <span className="text-[8px] font-bold text-primary opacity-60">{baselineLabel}: {valA}</span>
              <span className="text-lg font-black tracking-tight font-mono ltr">{valB}</span>
           </div>
           <div className={cn(
             "flex items-center gap-0.5 text-[10px] font-black px-1.5 py-0.5 rounded-md",
             isUp ? "bg-green-500/10 text-green-600" : "bg-destructive/10 text-destructive"
           )}>
             {trend}
           </div>
        </div>
      </CardContent>
      <div className={cn("absolute bottom-0 left-0 w-full h-0.5 opacity-30", isUp ? "bg-green-500" : "bg-destructive")} />
    </Card>
  );
}