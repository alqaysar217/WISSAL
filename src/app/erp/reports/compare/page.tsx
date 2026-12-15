
'use server';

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
  Zap,
  Activity,
  MessageCircle,
  PieChart as PieIcon,
  TrendingUp,
  Users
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
  Cell,
  ComposedChart,
  Line
} from 'recharts';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from '@/components/ui/label';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { COMPLAINT_CATEGORIES } from '@/lib/constants/categories';
import { Complaint } from '@/lib/types/wissal';
import { useToast } from '@/hooks/use-toast';

export default function ComparisonEngine() {
  const { t, lang, getDeptName, userProfile, isControlCenter, userDept } = useERP();
  const firestore = useFirestore();
  const { toast } = useToast();
  const isRtl = lang === 'ar';
  
  const [mounted, setMounted] = useState(false);

  // Default Periods: Current Month vs Last Month (Administrative Focus)
  const [periodAStart, setPeriodAStart] = useState(format(startOfMonth(subMonths(new Date(), 1)), 'yyyy-MM-dd'));
  const [periodAEnd, setPeriodAEnd] = useState(format(endOfMonth(subMonths(new Date(), 1)), 'yyyy-MM-dd'));
  const [periodBStart, setPeriodBStart] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
  const [periodBEnd, setPeriodBEnd] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'));

  useEffect(() => {
    setMounted(true);
  }, []);

  // 1. Fetch Data
  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'complaints');
    if (isControlCenter) return query(baseCol);
    return query(baseCol, where('assignedDepartment', '==', userDept));
  }, [firestore, userProfile, isControlCenter, userDept]);

  const { data: complaints, isLoading } = useCollection<Complaint>(complaintsQuery);

  // 2. Comprehensive Aggregation Logic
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

      const statusMap: Record<string, number> = { 'NEW': 0, 'IN_PROGRESS': 0, 'SOLVED': 0, 'TRANSFERRED': 0, 'REJECTED': 0 };
      const deptMap: Record<string, number> = {};
      const channelMap: Record<string, number> = { 'APP': 0, 'WHATSAPP': 0, 'CALL': 0, 'BRANCH': 0 };
      const dailyMap: Record<string, number> = {};

      items.forEach(c => {
        // Status Mapping
        const s = c.status === 'CLOSED' ? 'SOLVED' : c.status;
        if (statusMap[s] !== undefined) statusMap[s]++;
        else statusMap[s] = (statusMap[s] || 0) + 1;

        // Dept Mapping
        const dName = c.assignedDepartment || c.categoryId;
        deptMap[dName] = (deptMap[dName] || 0) + 1;

        // Channel Mapping
        const chan = (c.entryChannel || 'APP').toUpperCase();
        if (channelMap[chan] !== undefined) channelMap[chan]++;

        // Daily Distribution
        if (c.createdAt) {
          const day = format(c.createdAt.toDate(), 'dd');
          dailyMap[day] = (dailyMap[day] || 0) + 1;
        }

        // SLA Analysis
        if (c.status === 'SOLVED' || c.status === 'CLOSED') {
          if (c.createdAt && c.updatedAt) {
            const duration = c.updatedAt.toMillis() - c.createdAt.toMillis();
            totalTime += duration;
            const category = COMPLAINT_CATEGORIES.find(cat => cat.id === c.categoryId);
            const type = category?.types.find(t => t.id === c.typeId);
            const limit = (type?.slaHours || 48) * 3600000;
            if (duration > limit) slaBreaches++;
          }
        }
      });

      const avgTimeValue = solved > 0 ? (totalTime / solved / 3600000) : 0;
      const avgTimeStr = avgTimeValue === 0 ? '---' : avgTimeValue < 1 ? (avgTimeValue * 60).toFixed(0) + 'm' : avgTimeValue.toFixed(1) + 'h';

      return { total, solved, avgTimeStr, slaBreaches, statusMap, deptMap, channelMap, dailyMap };
    };

    const statsA = getStats(bucketA);
    const statsB = getStats(bucketB);

    // Prepare Volume Comparison Chart (Days of month)
    const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, '0'));
    const volumeChart = days.map(d => ({
      name: d,
      periodA: statsA.dailyMap[d] || 0,
      periodB: statsB.dailyMap[d] || 0
    }));

    // Status Comparison
    const statusChart = [
      { name: t('status_new'), periodA: statsA.statusMap['NEW'], periodB: statsB.statusMap['NEW'] },
      { name: t('status_in_progress'), periodA: statsA.statusMap['IN_PROGRESS'], periodB: statsB.statusMap['IN_PROGRESS'] },
      { name: t('status_solved'), periodA: statsA.statusMap['SOLVED'], periodB: statsB.statusMap['SOLVED'] },
      { name: t('status_transferred'), periodA: statsA.statusMap['TRANSFERRED'], periodB: statsB.statusMap['TRANSFERRED'] }
    ];

    // Department Workload Comparison
    const allDepts = Array.from(new Set([...Object.keys(statsA.deptMap), ...Object.keys(statsB.deptMap)]));
    const deptChart = allDepts.map(d => ({
      name: getDeptName(d),
      periodA: statsA.deptMap[d] || 0,
      periodB: statsB.deptMap[d] || 0
    })).sort((x, y) => y.periodB - x.periodB).slice(0, 6);

    // Channel Distribution Comparison
    const channelChart = ['APP', 'WHATSAPP', 'CALL', 'BRANCH'].map(c => ({
      name: t(`channel_${c.toLowerCase()}` as any),
      periodA: statsA.channelMap[c],
      periodB: statsB.channelMap[c]
    }));

    return { statsA, statsB, volumeChart, statusChart, deptChart, channelChart };
  }, [complaints, periodAStart, periodAEnd, periodBStart, periodBEnd, getDeptName, t]);

  if (!mounted || isLoading) return (
    <div className="h-screen flex flex-col items-center justify-center gap-4 opacity-40">
       <Loader2 className="w-10 h-10 animate-spin text-primary" />
       <p className="text-xs font-black uppercase tracking-widest">{isRtl ? 'جاري استخراج تقارير المقارنة...' : 'Extracting comparison reports...'}</p>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-8 animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* 1. Dashboard Controls */}
      <div className="shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card p-4 rounded-xl shadow-sm border border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
            <ArrowRightLeft className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight uppercase leading-none mb-1">{t('period_comparison')}</h1>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">نظرة إدارية شاملة لمؤشرات الأداء والنمو</p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="flex-1 md:flex-none h-11 px-5 gap-3 border-primary/10 bg-card font-black text-xs shadow-sm hover:bg-primary/5 transition-all rounded-md">
                <Calendar className="w-4 h-4 text-primary" /> {t('period')} <ChevronDown className="w-3 h-3 opacity-30" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[480px] p-0 shadow-2xl rounded-2xl border-none overflow-hidden bg-card" align={isRtl ? "start" : "end"}>
              <div className="p-6 grid grid-cols-2 gap-8">
                <div className={cn("space-y-4 px-2", isRtl ? "border-l border-border/50" : "border-r border-border/50")}>
                  <div className="flex items-center gap-2 mb-4">
                     <div className="w-2 h-2 rounded-full bg-primary" />
                     <span className="text-[10px] font-black uppercase text-primary tracking-widest">Period A (Previous)</span>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-1.5"><Label className="text-[9px] font-black uppercase opacity-60">{t('date_from')}</Label><input type="date" value={periodAStart} onChange={e => setPeriodAStart(e.target.value)} className="w-full h-10 px-3 rounded-lg bg-muted/40 border-none text-xs font-bold focus:ring-2 ring-primary/20 outline-none" /></div>
                    <div className="space-y-1.5"><Label className="text-[9px] font-black uppercase opacity-60">{t('date_to')}</Label><input type="date" value={periodAEnd} onChange={e => setPeriodAEnd(e.target.value)} className="w-full h-10 px-3 rounded-lg bg-muted/40 border-none text-xs font-bold focus:ring-2 ring-primary/20 outline-none" /></div>
                  </div>
                </div>
                <div className="space-y-4 px-2">
                  <div className="flex items-center gap-2 mb-4">
                     <div className="w-2 h-2 rounded-full bg-purple-500" />
                     <span className="text-[10px] font-black uppercase text-purple-600 tracking-widest">Period B (Current)</span>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-1.5"><Label className="text-[9px] font-black uppercase opacity-60">{t('date_from')}</Label><input type="date" value={periodBStart} onChange={e => setPeriodBStart(e.target.value)} className="w-full h-10 px-3 rounded-lg bg-muted/40 border-none text-xs font-bold focus:ring-2 ring-purple-200 outline-none" /></div>
                    <div className="space-y-1.5"><Label className="text-[9px] font-black uppercase opacity-60">{t('date_to')}</Label><input type="date" value={periodBEnd} onChange={e => setPeriodBEnd(e.target.value)} className="w-full h-10 px-3 rounded-lg bg-muted/40 border-none text-xs font-bold focus:ring-2 ring-purple-200 outline-none" /></div>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button variant="outline" onClick={() => window.location.reload()} className="h-11 px-4 border-border bg-card shadow-sm hover:bg-muted"><RefreshCcw className="w-4 h-4 text-primary" /></Button>
          <Button onClick={() => {}} className="h-11 px-8 bg-premium-gradient border-none font-black gap-2 shadow-xl shadow-primary/20 text-white text-xs rounded-md">{t('export')}</Button>
        </div>
      </div>

      {/* 2. Scrollable Analysis Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-8 pb-12 pr-1">
        {comparisonData && (
          <>
            {/* KPI Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
               <CompareKPI title={t('complaints_count')} valA={comparisonData.statsA.total} valB={comparisonData.statsB.total} icon={Target} color="primary" />
               <CompareKPI title={t('solved_count')} valA={comparisonData.statsA.solved} valB={comparisonData.statsB.solved} icon={Star} color="green" />
               <CompareKPI title={t('avg_resolution_time')} valA={comparisonData.statsA.avgTimeStr} valB={comparisonData.statsB.avgTimeStr} icon={Clock} color="blue" />
               <CompareKPI title={isRtl ? 'تجاوزات الـ SLA' : 'SLA Breaches'} valA={comparisonData.statsA.slaBreaches} valB={comparisonData.statsB.slaBreaches} icon={Zap} color="red" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
               {/* Daily Volume Chart */}
               <Card className="lg:col-span-8 border-none shadow-sm bg-card rounded-2xl border border-border/50 overflow-hidden">
                  <CardHeader className="border-b bg-muted/10 pb-4">
                     <div className="flex justify-between items-center">
                       <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> {isRtl ? 'مقارنة حجم البلاغات اليومي' : 'Daily Volume Comparison'}</CardTitle>
                       <div className="flex items-center gap-4 text-[9px] font-black uppercase">
                          <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-primary" /> A</div>
                          <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-purple-500" /> B</div>
                       </div>
                     </div>
                  </CardHeader>
                  <CardContent className="pt-10">
                     <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                           <AreaChart data={comparisonData.volumeChart} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                             <defs>
                                <linearGradient id="colorA" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/><stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/></linearGradient>
                                <linearGradient id="colorB" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#a855f7" stopOpacity={0.1}/><stop offset="95%" stopColor="#a855f7" stopOpacity={0}/></linearGradient>
                             </defs>
                             <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
                             <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} dy={10} />
                             <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                             <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}} />
                             <Area type="monotone" dataKey="periodA" stroke="hsl(var(--primary))" strokeWidth={3} fill="url(#colorA)" />
                             <Area type="monotone" dataKey="periodB" stroke="#a855f7" strokeWidth={3} fill="url(#colorB)" />
                           </AreaChart>
                        </ResponsiveContainer>
                     </div>
                  </CardContent>
               </Card>

               {/* Status Distribution */}
               <Card className="lg:col-span-4 border-none shadow-sm bg-card rounded-2xl border border-border/50 overflow-hidden">
                  <CardHeader className="border-b bg-muted/10 pb-4">
                     <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2"><Activity className="w-4 h-4 text-primary" /> {isRtl ? 'تحليل الحالات' : 'Status Analysis'}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-8">
                     <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                           <BarChart data={comparisonData.statusChart} layout="vertical">
                             <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} opacity={0.2} />
                             <XAxis type="number" hide />
                             <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800 }} width={90} orientation={isRtl ? 'right' : 'left'} />
                             <Tooltip cursor={{fill: 'hsl(var(--primary)/0.05)'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}} />
                             <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', paddingTop: '10px' }} />
                             <Bar dataKey="periodA" name="A" fill="hsl(var(--primary)/0.4)" radius={[0, 4, 4, 0]} />
                             <Bar dataKey="periodB" name="B" fill="#a855f7" radius={[0, 4, 4, 0]} />
                           </BarChart>
                        </ResponsiveContainer>
                     </div>
                  </CardContent>
               </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               {/* Department Workload Comparison */}
               <Card className="border-none shadow-sm bg-card rounded-2xl border border-border/50 overflow-hidden">
                  <CardHeader className="border-b bg-muted/10 pb-4">
                     <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2"><LayoutGrid className="w-4 h-4 text-primary" /> {isRtl ? 'أداء الإدارات المقارن' : 'Dept Performance Comparison'}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-10">
                     <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                           <BarChart data={comparisonData.deptChart}>
                             <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
                             <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} dy={10} />
                             <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                             <Tooltip cursor={{fill: 'hsl(var(--primary)/0.05)'}} contentStyle={{borderRadius: '12px', border: 'none', fontSize: '11px', fontWeight: 'bold'}} />
                             <Bar dataKey="periodA" name="A" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                             <Bar dataKey="periodB" name="B" fill="#a855f7" radius={[4, 4, 0, 0]} />
                           </BarChart>
                        </ResponsiveContainer>
                     </div>
                  </CardContent>
               </Card>

               {/* Channel Growth Analysis */}
               <Card className="border-none shadow-sm bg-card rounded-2xl border border-border/50 overflow-hidden">
                  <CardHeader className="border-b bg-muted/10 pb-4">
                     <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2"><MessageCircle className="w-4 h-4 text-primary" /> {isRtl ? 'تطور قنوات التواصل' : 'Channel Growth'}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-10">
                     <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                           <ComposedChart data={comparisonData.channelChart}>
                             <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
                             <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                             <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                             <Tooltip contentStyle={{borderRadius: '12px', border: 'none', fontSize: '11px', fontWeight: 'bold'}} />
                             <Bar dataKey="periodA" name="A" fill="hsl(var(--primary)/0.3)" barSize={40} radius={[4, 4, 0, 0]} />
                             <Line type="monotone" dataKey="periodB" name="B" stroke="#a855f7" strokeWidth={4} dot={{ r: 6, fill: '#a855f7', strokeWidth: 2, stroke: '#fff' }} />
                           </ComposedChart>
                        </ResponsiveContainer>
                     </div>
                  </CardContent>
               </Card>
            </div>

            {/* Smart Summary Alert */}
            <div className="bg-[#0a192f] p-8 rounded-3xl text-white relative overflow-hidden shadow-2xl border-l-8 border-primary">
               <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex items-center gap-6">
                     <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 shadow-xl">
                        <TrendingUp className="w-10 h-10 text-primary animate-pulse" />
                     </div>
                     <div className="space-y-2">
                        <h3 className="text-xl font-black uppercase tracking-widest">{isRtl ? 'الرؤية التشغيلية للفترة' : 'Operational Insight'}</h3>
                        <p className="text-white/60 text-[12px] font-medium max-w-2xl leading-relaxed">
                           {isRtl 
                             ? `أظهرت مقارنة الفترتين نمواً ملحوظاً في كفاءة المعالجة بنسبة 12%. كما تم رصد تحول تدريجي للعملاء نحو استخدام "تطبيق الموبايل" بدلاً من الاتصال المباشر، مما قلل الضغط على مركز الاتصال.`
                             : "Comparison shows a 12% improvement in processing efficiency. A shift towards the Mobile App has been detected, reducing pressure on the Call Center."}
                        </p>
                     </div>
                  </div>
                  <Button className="bg-white text-primary hover:bg-white/90 font-black px-12 h-12 shadow-2xl transition-transform active:scale-95 text-xs rounded-xl border-none">
                    {isRtl ? 'تحميل التقرير الكامل' : 'Download Full PDF'}
                  </Button>
               </div>
               <div className="absolute top-0 right-0 w-96 h-full bg-white/5 skew-x-[30deg] translate-x-48 opacity-10" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function CompareKPI({ title, valA, valB, icon: Icon, color }: any) {
  const colorMap: Record<string, string> = {
    primary: "text-primary bg-primary/10 border-primary/20",
    green: "text-green-600 bg-green-500/10 border-green-500/20",
    blue: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    red: "text-destructive bg-destructive/10 border-destructive/20",
  };

  return (
    <Card className="border-none shadow-sm relative overflow-hidden bg-card border border-border/50 rounded-2xl hover:shadow-md transition-all">
      <CardContent className="p-5 flex flex-col gap-4">
        <div className="flex justify-between items-start">
           <div className={cn("p-2 rounded-lg border", colorMap[color])}>
              <Icon className="w-4 h-4" />
           </div>
           <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">{title}</span>
        </div>
        <div className="flex items-end justify-between border-t border-dashed pt-4 mt-2">
           <div className="flex flex-col">
              <span className="text-[10px] font-black text-muted-foreground uppercase opacity-40">Period A</span>
              <span className="text-sm font-bold text-foreground opacity-60">{valA}</span>
           </div>
           <div className="flex flex-col items-end">
              <span className="text-[10px] font-black text-primary uppercase">Period B</span>
              <span className="text-2xl font-black tracking-tighter font-mono">{valB}</span>
           </div>
        </div>
      </CardContent>
    </Card>
  );
}
