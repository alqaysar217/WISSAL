
'use client';

import { useState, useEffect } from 'react';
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
  Star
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
  { name: 'status_new', periodA: 450, periodB: 380 },
  { name: 'status_solved', periodA: 820, periodB: 910 },
  { name: 'status_rejected', periodA: 85, periodB: 45 },
  { name: 'status_transferred', periodA: 110, periodB: 95 },
  { name: 'status_in_progress', periodA: 140, periodB: 120 },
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
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-8 animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* 1. Fixed Header Section */}
      <div className="shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card p-4 rounded-xl shadow-sm border border-border/50 sticky top-0 z-30 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary border border-primary/10">
            <ArrowRightLeft className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-black text-foreground tracking-tight uppercase">{t('period_comparison')}</h1>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter opacity-70">{t('period_comparison_desc')}</p>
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
                 <p className="text-[10px] font-black uppercase tracking-widest text-foreground">{isRtl ? 'إعداد فترات المقارنة' : 'Configure Comparison Periods'}</p>
              </div>
              <div className="p-6 grid grid-cols-2 gap-6">
                {/* Period A */}
                <div className={cn("space-y-4 px-2", isRtl ? "border-l border-border/50" : "border-r border-border/50")}>
                  <div className="flex items-center gap-2 border-b pb-2 border-primary/20">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-[10px] font-black uppercase tracking-tight text-primary">{t('baseline_period')} (A)</span>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">{t('date_from')}</Label>
                      <input type="date" className="w-full h-9 px-2 rounded-md bg-muted/40 border-none font-bold text-xs ltr focus:ring-2 ring-primary/10 outline-none" defaultValue="2023-01-01" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">{t('date_to')}</Label>
                      <input type="date" className="w-full h-9 px-2 rounded-md bg-muted/40 border-none font-bold text-xs ltr focus:ring-2 ring-primary/10 outline-none" defaultValue="2023-12-31" />
                    </div>
                  </div>
                </div>
                
                {/* Period B */}
                <div className="space-y-4 px-2">
                  <div className="flex items-center gap-2 border-b pb-2 border-purple-200">
                    <div className="w-2 h-2 rounded-full bg-purple-500" />
                    <span className="text-[10px] font-black uppercase tracking-tight text-purple-600">{t('comparison_period')} (B)</span>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">{t('date_from')}</Label>
                      <input type="date" className="w-full h-9 px-2 rounded-md bg-muted/40 border-none font-bold text-xs ltr focus:ring-2 ring-purple-100 outline-none" defaultValue="2024-01-01" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">{t('date_to')}</Label>
                      <input type="date" className="w-full h-9 px-2 rounded-md bg-muted/40 border-none font-bold text-xs ltr focus:ring-2 ring-purple-100 outline-none" defaultValue="2024-12-31" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-3 bg-muted/30 border-t flex justify-end gap-2">
                 <Button variant="ghost" className="h-8 px-4 text-[10px] font-black uppercase">{t('cancel')}</Button>
                 <Button className="h-8 px-6 text-[10px] font-black bg-premium-gradient border-none rounded-md shadow-lg shadow-primary/20 text-white">
                   {t('save')}
                 </Button>
              </div>
            </PopoverContent>
          </Popover>

          <Button variant="outline" className="flex-1 md:flex-none h-10 px-4 gap-2 border-border bg-card text-xs font-black rounded-md hover:bg-muted transition-all">
            <RefreshCcw className="w-4 h-4 text-primary" /> {isRtl ? 'تحديث' : 'Refresh'}
          </Button>
          
          <Button className="flex-1 md:flex-none h-10 px-6 bg-premium-gradient border-none font-black gap-2 shadow-lg shadow-primary/20 text-white text-xs rounded-md hover:scale-[1.02] transition-transform">
            <Download className="w-4 h-4" /> {t('export')}
          </Button>
        </div>
      </div>

      {/* 2. Scrollable Body Area */}
      <div className="flex-1 overflow-y-auto min-h-0 space-y-8 pr-1 custom-scrollbar pb-10">
        {/* KPI Comparison Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
           <CompareKPI title={t('complaints_count')} valA="12,450" valB="14,210" trend="+14%" isUp={true} t={t} />
           <CompareKPI title={t('solved_count')} valA="11,200" valB="13,450" trend="+20%" isUp={true} t={t} />
           <CompareKPI title={t('avg_resolution_time')} valA="18.5h" valB="14.2h" trend="-23%" isUp={true} t={t} />
           <CompareKPI title={t('sla_breach_count')} valA="45" valB="12" trend="-73%" isUp={true} t={t} />
        </div>

        {/* Chart Sections */}
        <div className="grid grid-cols-1 gap-8">
          {/* 1. Volume Trend */}
          <Card className="border-none shadow-sm bg-card rounded-xl overflow-hidden border border-border/50">
             <CardHeader className="border-b bg-muted/10 pb-4">
                <div className="flex justify-between items-center">
                   <div>
                      <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-primary" /> {t('cumulative_volume_comparison')}
                      </CardTitle>
                      <CardDescription className="text-[10px] font-bold text-muted-foreground/60">{isRtl ? 'تحليل حجم البلاغات التراكمي بين الفترتين' : 'Cumulative volume analysis between periods'}</CardDescription>
                   </div>
                   <div className="flex items-center gap-4 text-[9px] font-black uppercase">
                      <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-primary" /> {t('baseline_period')}</div>
                      <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-purple-500" /> {t('comparison_period')}</div>
                   </div>
                </div>
             </CardHeader>
             <CardContent className="pt-10">
                <div className="h-[320px] w-full">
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* 2. Status Comparison */}
            <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50">
              <CardHeader className="border-b bg-muted/10 pb-4">
                <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" /> {t('status_comparison')}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-8">
                 <div className="h-[280px] w-full">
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

            {/* 3. Staff Performance Comparison */}
            <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50">
              <CardHeader className="border-b bg-muted/10 pb-4">
                <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" /> {t('staff_comparison')}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-8">
                 <div className="h-[280px] w-full">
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

          {/* 4. Total Dept Load Comparison */}
          <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50">
             <CardHeader className="border-b bg-muted/10 pb-4">
                <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                   <LayoutGrid className="w-4 h-4 text-primary" /> {t('total_load_comparison')}
                </CardTitle>
             </CardHeader>
             <CardContent className="pt-10">
                <div className="h-[600px] w-full">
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
                        <Bar dataKey="periodA" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={12} />
                        <Bar dataKey="periodB" fill="#a855f7" radius={[0, 4, 4, 0]} barSize={12} />
                      </BarChart>
                   </ResponsiveContainer>
                </div>
             </CardContent>
          </Card>
        </div>

        {/* Insight Section */}
        <div className="bg-[#0a192f] p-6 rounded-2xl text-white relative overflow-hidden shadow-2xl border-l-4 border-primary transition-all hover:shadow-primary/10">
           <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                 <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20">
                    <TrendingUp className="w-8 h-8 text-primary" />
                 </div>
                 <div className="flex flex-col gap-1">
                    <h3 className="text-lg font-black uppercase tracking-widest">{t('growth_operational_analysis')}</h3>
                    <p className="text-white/60 text-[11px] font-medium max-w-xl leading-relaxed">
                       {t('growth_operational_analysis_desc')}
                    </p>
                 </div>
              </div>
              <Button className="bg-white/10 hover:bg-white/20 text-white font-black border-white/20 px-8 h-11 text-[10px] rounded-md backdrop-blur-md transition-all active:scale-95">
                 {t('download_detailed_analysis')}
              </Button>
           </div>
           <div className="absolute top-0 right-0 w-64 h-full bg-white/5 skew-x-[30deg] translate-x-32 opacity-10" />
        </div>
      </div>
    </div>
  );
}

function CompareKPI({ title, valA, valB, trend, isUp, t }: any) {
  return (
    <Card className="border-none shadow-sm relative group overflow-hidden bg-card transition-all border border-border/50 rounded-xl hover:shadow-md">
      <CardContent className="p-4 flex flex-col gap-3">
        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{title}</span>
        <div className="flex items-end justify-between">
           <div className="flex flex-col">
              <span className="text-[8px] font-bold text-primary opacity-60">{t('baseline_period')} (A): {valA}</span>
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
