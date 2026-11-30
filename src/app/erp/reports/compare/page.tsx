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
  PieChart as PieIcon,
  LayoutGrid,
  Users,
  Target,
  ChevronDown,
  Clock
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

const volumeComparisonData = [
  { name: 'Jan', periodA: 120, periodB: 95 },
  { name: 'Feb', periodA: 150, periodB: 110 },
  { name: 'Mar', periodA: 110, periodB: 140 },
  { name: 'Apr', periodA: 180, periodB: 125 },
  { name: 'May', periodA: 160, periodB: 170 },
  { name: 'Jun', periodA: 190, periodB: 155 },
];

const statusComparisonData = [
  { name: 'new', periodA: 450, periodB: 380 },
  { name: 'solved', periodA: 820, periodB: 910 },
  { name: 'rejected', periodA: 85, periodB: 45 },
  { name: 'referred', periodA: 110, periodB: 95 },
  { name: 'in_progress', periodA: 140, periodB: 120 },
];

const deptLoadData = [
  { name: 'it', periodA: 185, periodB: 140 },
  { name: 'customer_service', periodA: 420, periodB: 390 },
  { name: 'finance', periodA: 110, periodB: 115 },
  { name: 'accounts', periodA: 290, periodB: 310 },
  { name: 'app', periodA: 580, periodB: 620 },
  { name: 'transfers', periodA: 310, periodB: 280 },
  { name: 'cards', periodA: 240, periodB: 210 },
  { name: 'security', periodA: 120, periodB: 95 },
].sort((a, b) => b.periodA - a.periodA);

const staffPerformanceData = [
  { name: 'Ahmed', periodA: 142, periodB: 160 },
  { name: 'Sarah', periodA: 125, periodB: 110 },
  { name: 'Omar', periodA: 98, periodB: 105 },
  { name: 'Khaled', periodA: 110, periodB: 130 },
  { name: 'Fatima', periodA: 115, periodB: 120 },
].sort((a, b) => b.periodA - a.periodA);

export default function ComparisonEngine() {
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
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
            <ArrowRightLeft className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('period_comparison')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{t('period_comparison_desc')}</p>
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Button className="flex-1 md:flex-none bg-premium-gradient border-none font-bold gap-2 h-11 px-8 shadow-xl shadow-primary/20 text-white rounded-md text-xs">
            <RefreshCcw className="w-4 h-4" /> {isRtl ? 'تحديث كافة المقارنات' : 'Refresh All Comparisons'}
          </Button>
          <Button variant="outline" className="flex-1 md:flex-none font-bold gap-2 h-11 border-border bg-card text-xs rounded-md">
            <Download className="w-4 h-4" /> {t('export')}
          </Button>
        </div>
      </div>

      {/* Advanced Period Selectors - COMPACT INTERACTIVE VERSION */}
      <div className="flex justify-center">
        <Popover>
          <PopoverTrigger asChild>
            <Card className="w-full max-w-4xl border-none shadow-sm bg-card/80 backdrop-blur-sm cursor-pointer hover:bg-card transition-all border border-primary/10 group">
              <CardContent className="p-4 flex items-center justify-between gap-6">
                {/* Baseline Period A View */}
                <div className="flex items-center gap-4 flex-1">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary group-hover:scale-110 transition-transform">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
                    <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('baseline_period')} (A)</span>
                    <span className="text-xs font-black font-mono ltr tracking-tighter">2023-01-01 &rarr; 2023-12-31</span>
                  </div>
                </div>

                {/* Divider Arrow */}
                <div className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center text-muted-foreground/30">
                  <ArrowRightLeft className="w-4 h-4" />
                </div>

                {/* Comparison Period B View */}
                <div className="flex items-center gap-4 flex-1 justify-end">
                  <div className={cn("flex flex-col gap-0.5", isRtl ? "text-left" : "text-right")}>
                    <span className="text-[10px] font-black uppercase text-purple-600 tracking-widest">{t('comparison_period')} (B)</span>
                    <span className="text-xs font-black font-mono ltr tracking-tighter">2024-01-01 &rarr; 2024-12-31</span>
                  </div>
                  <div className="p-2 bg-purple-500/10 rounded-lg text-purple-600 group-hover:scale-110 transition-transform">
                    <Calendar className="w-5 h-5" />
                  </div>
                </div>

                <div className="h-8 w-px bg-border/50 mx-2" />
                <ChevronDown className="w-4 h-4 text-muted-foreground opacity-50 group-hover:text-primary transition-colors" />
              </CardContent>
            </Card>
          </PopoverTrigger>
          <PopoverContent className="w-[500px] p-0 shadow-2xl rounded-xl border-none overflow-hidden bg-card" align="center" sideOffset={10}>
            <div className="bg-muted/30 p-4 border-b">
               <p className="text-xs font-black uppercase tracking-widest text-foreground">{isRtl ? 'إعداد فترات المقارنة' : 'Configure Comparison Periods'}</p>
            </div>
            <div className="p-6 grid grid-cols-2 gap-8" dir={isRtl ? 'rtl' : 'ltr'}>
              {/* Period A Inputs */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b pb-2 border-primary/20">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                  <span className="text-[11px] font-black uppercase tracking-tight text-primary">{t('baseline_period')}</span>
                </div>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">{t('date_from')}</Label>
                    <input type="date" className="w-full h-10 px-3 rounded-md bg-muted/40 border-none font-bold text-xs ltr focus:ring-2 focus:ring-primary/20 outline-none" defaultValue="2023-01-01" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">{t('date_to')}</Label>
                    <input type="date" className="w-full h-10 px-3 rounded-md bg-muted/40 border-none font-bold text-xs ltr focus:ring-2 focus:ring-primary/20 outline-none" defaultValue="2023-12-31" />
                  </div>
                </div>
              </div>
              
              {/* Period B Inputs */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b pb-2 border-purple-200">
                  <div className="w-2 h-2 rounded-full bg-purple-500" />
                  <span className="text-[11px] font-black uppercase tracking-tight text-purple-600">{t('comparison_period')}</span>
                </div>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">{t('date_from')}</Label>
                    <input type="date" className="w-full h-10 px-3 rounded-md bg-muted/40 border-none font-bold text-xs ltr focus:ring-2 focus:ring-purple-200 outline-none" defaultValue="2024-01-01" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">{t('date_to')}</Label>
                    <input type="date" className="w-full h-10 px-3 rounded-md bg-muted/40 border-none font-bold text-xs ltr focus:ring-2 focus:ring-purple-200 outline-none" defaultValue="2024-12-31" />
                  </div>
                </div>
              </div>
            </div>
            <div className="p-4 bg-muted/30 border-t flex justify-between items-center">
               <p className="text-[10px] text-muted-foreground font-medium italic">{isRtl ? '* كافة الأرقام تظهر بالتنسيق اللاتيني' : '* All dates use Latin format'}</p>
               <Button className="h-9 px-8 text-xs font-black bg-premium-gradient border-none shadow-lg shadow-primary/20 rounded-md">
                 {t('save')}
               </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* KPI Comparison Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
         <CompareKPI title={t('complaints_count')} valA="12,450" valB="14,210" trend="+14%" isUp={true} />
         <CompareKPI title={t('solved_count')} valA="11,200" valB="13,450" trend="+20%" isUp={true} />
         <CompareKPI title={t('avg_resolution_time')} valA="18.5h" valB="14.2h" trend="-23%" isUp={true} />
         <CompareKPI title={t('sla_breach_count')} valA="45" valB="12" trend="-73%" isUp={true} />
      </div>

      {/* Chart Section 1: Volume Trend */}
      <Card className="border-none shadow-xl bg-card rounded-2xl overflow-hidden border border-border/50">
         <CardHeader className="border-b bg-muted/20 pb-6">
            <div className="flex justify-between items-center">
               <div>
                  <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-primary" /> {t('cumulative_volume_comparison')}
                  </CardTitle>
                  <CardDescription className="text-[10px] font-bold">{isRtl ? 'تحليل حجم البلاغات التراكمي بين الفترتين' : 'Cumulative volume analysis between periods'}</CardDescription>
               </div>
               <div className="flex items-center gap-4 text-[9px] font-black uppercase">
                  <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-primary" /> {t('baseline_period')}</div>
                  <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-purple-500" /> {t('comparison_period')}</div>
               </div>
            </div>
         </CardHeader>
         <CardContent className="pt-10">
            <div className="h-[350px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={volumeComparisonData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart Section 2: Status Comparison */}
        <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50">
          <CardHeader className="border-b bg-muted/10 pb-4">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" /> {t('status_comparison')}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-8">
             <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={statusComparisonData} margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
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

        {/* Chart Section 3: Staff Performance Comparison */}
        <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50">
          <CardHeader className="border-b bg-muted/10 pb-4">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" /> {t('staff_comparison')}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-8">
             <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={staffPerformanceData} margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--primary))' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dx={isRtl ? 10 : -10} />
                      <Tooltip cursor={{fill: 'hsl(var(--primary)/0.05)'}} contentStyle={{borderRadius: '12px', border: 'none', fontSize: '11px', fontWeight: 'bold'}} />
                      <Bar dataKey="periodA" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={20} />
                      <Bar dataKey="periodB" fill="#a855f7" radius={[4, 4, 0, 0]} barSize={20} />
                   </BarChart>
                </ResponsiveContainer>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart Section 4: Total Dept Load Comparison */}
      <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50">
         <CardHeader className="border-b bg-muted/10 pb-4">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
               <LayoutGrid className="w-4 h-4 text-primary" /> {t('total_load_comparison')}
            </CardTitle>
         </CardHeader>
         <CardContent className="pt-10">
            <div className="h-[500px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptLoadData} layout="vertical" margin={{ top: 0, right: 40, left: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis type="number" axisLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={(props) => {
                        const { x, y, payload } = props;
                        return (
                          <text x={x} y={y} dy={4} textAnchor={isRtl ? "start" : "end"} fill="hsl(var(--muted-foreground))" fontSize={10} fontWeight={800}>
                            {t(payload.value as any)}
                          </text>
                        );
                      }} 
                      width={140}
                      orientation={isRtl ? 'right' : 'left'}
                    />
                    <Tooltip 
                      cursor={{fill: 'hsl(var(--primary)/0.05)'}}
                      contentStyle={{borderRadius: '12px', border: 'none', fontSize: '11px', fontWeight: 'bold'}}
                      formatter={(value: any, name: any, props: any) => [value, t(props.payload.name as any)]}
                    />
                    <Bar dataKey="periodA" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={14} />
                    <Bar dataKey="periodB" fill="#a855f7" radius={[0, 4, 4, 0]} barSize={14} />
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </CardContent>
      </Card>

      {/* Regulatory Insight Banner */}
      <div className="bg-[#0a192f] p-6 rounded-2xl text-white relative overflow-hidden shadow-2xl border-r-4 border-primary rtl:border-l-4 rtl:border-r-0">
         <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5">
               <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20">
                  <TrendingUp className="w-8 h-8 text-primary" />
               </div>
               <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-black uppercase tracking-widest">{isRtl ? 'تحليل النمو والتحسن التشغيلي' : 'Growth & Operational Improvement Analysis'}</h3>
                  <p className="text-white/60 text-[11px] font-medium max-w-xl leading-relaxed">
                     {isRtl ? 'تظهر البيانات تحسناً ملحوظاً في زمن حل البلاغات (Avg Resolution Time) بنسبة 23% في الفترة الحالية مقارنة بالفترة السابقة، مع زيادة قدرها 14% في إجمالي حجم العمل، مما يشير إلى زيادة كفاءة الموظفين والأقسام بنسبة عالية.' : 'Data shows a notable 23% improvement in Avg Resolution Time in the current period compared to the previous, despite a 14% increase in workload, indicating high efficiency gains across staff and departments.'}
                  </p>
               </div>
            </div>
         </div>
         <div className="absolute top-0 right-0 w-64 h-full bg-white/5 skew-x-[30deg] translate-x-32 opacity-10" />
      </div>
    </div>
  );
}

function CompareKPI({ title, valA, valB, trend, isUp }: any) {
  return (
    <Card className="border-none shadow-sm relative group overflow-hidden bg-card/80 backdrop-blur-sm transition-all border border-border/50 rounded-xl">
      <CardContent className="p-4 flex flex-col gap-3">
        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{title}</span>
        <div className="flex items-end justify-between">
           <div className="flex flex-col">
              <span className="text-[8px] font-bold text-primary opacity-60">A: {valA}</span>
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
