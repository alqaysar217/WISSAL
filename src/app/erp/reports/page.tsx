'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Clock, 
  Download, 
  Calendar,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  PieChart as PieIcon,
  Filter,
  RefreshCcw,
  Zap,
  Inbox
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { 
  Bar, 
  BarChart, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  Area,
  AreaChart,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export default function SystemReports() {
  const { t, lang } = useERP();
  const [mounted, setMounted] = useState(false);
  const isRtl = lang === 'ar';

  useEffect(() => {
    setMounted(true);
  }, []);

  // Updated to Monthly Data (Jan - Dec)
  const volumeData = useMemo(() => [
    { name: t('jan'), complaints: 450, solved: 380 },
    { name: t('feb'), complaints: 520, solved: 480 },
    { name: t('mar'), complaints: 610, solved: 420 },
    { name: t('apr'), complaints: 380, solved: 550 },
    { name: t('may'), complaints: 480, solved: 450 },
    { name: t('jun'), complaints: 550, solved: 500 },
    { name: t('jul'), complaints: 600, solved: 580 },
    { name: t('aug'), complaints: 720, solved: 680 },
    { name: t('sep'), complaints: 680, solved: 640 },
    { name: t('oct'), complaints: 590, solved: 540 },
    { name: t('nov'), complaints: 620, solved: 590 },
    { name: t('dec'), complaints: 750, solved: 710 },
  ], [t]);

  const channelData = useMemo(() => [
    { name: t('channel_app'), value: 400, color: 'hsl(var(--primary))' },
    { name: t('channel_whatsapp'), value: 300, color: '#25D366' },
    { name: t('channel_call'), value: 200, color: '#f59e0b' },
    { name: t('channel_branch'), value: 100, color: '#ef4444' },
  ], [t]);

  const statusData = useMemo(() => [
    { name: t('new'), value: 120, color: '#A855F7' },
    { name: t('solved'), value: 450, color: '#22C55E' },
    { name: t('rejected'), value: 45, color: '#EF4444' },
    { name: t('referred'), value: 85, color: '#F59E0B' },
    { name: t('in_progress'), value: 110, color: '#3B82F6' },
  ].sort((a, b) => b.value - a.value), [t]);

  const deptLoadData = useMemo(() => [
    { name: 'it', incoming: 45, solved: 40 },
    { name: 'customer_service', incoming: 120, solved: 110 },
    { name: 'finance', incoming: 30, solved: 28 },
    { name: 'accounts', incoming: 95, solved: 85 },
    { name: 'app', incoming: 150, solved: 130 },
    { name: 'wallets', incoming: 75, solved: 65 },
    { name: 'transfers', incoming: 110, solved: 105 },
    { name: 'cards', incoming: 85, solved: 75 },
    { name: 'financing', incoming: 55, solved: 45 },
    { name: 'security', incoming: 40, solved: 38 },
    { name: 'branches', incoming: 65, solved: 60 },
    { name: 'hr', incoming: 20, solved: 20 },
    { name: 'agents', incoming: 50, solved: 45 },
    { name: 'call_center', incoming: 180, solved: 175 },
    { name: 'compliance', incoming: 25, solved: 24 },
  ].sort((a, b) => b.incoming - a.incoming), []);

  const staffPerformanceData = useMemo(() => [
    { name: 'Ahmed', solved: 142 },
    { name: 'Sarah', solved: 125 },
    { name: 'Omar', solved: 98 },
    { name: 'Khaled', solved: 110 },
    { name: 'Fatima', solved: 115 },
  ].sort((a, b) => b.solved - a.solved), []);

  if (!mounted) return null;

  return (
    <div className="space-y-6 animate-in fade-in duration-700 pb-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('reports')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{t('reports_desc')}</p>
          </div>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <Button className="flex-1 md:flex-none bg-premium-gradient border-none font-black gap-2 h-10 px-6 shadow-lg shadow-primary/20 text-white text-xs rounded-md">
            <Download className="w-4 h-4" /> {t('export')}
          </Button>
        </div>
      </div>

      {/* KPI Cards Row - Compact Design */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPIItem title={t('complaints_count')} value="1,240" trend="+12%" up={true} icon={Inbox} color="text-primary" bg="bg-primary/10" />
        <KPIItem title={t('solved_count')} value="1,120" trend="+18%" up={true} icon={CheckCircle2} color="text-green-600" bg="bg-green-500/10" />
        <KPIItem title={t('avg_resolution_time')} value="14.2h" trend="-2.5h" up={true} icon={Clock} color="text-blue-600" bg="bg-blue-500/10" />
        <KPIItem title={t('growth_rate')} value="9.4%" trend="+4%" up={true} icon={TrendingUp} color="text-purple-600" bg="bg-purple-500/10" />
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* 1. Monthly Volume Trend Chart */}
        <Card className="lg:col-span-12 border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
          <CardHeader className="border-b bg-muted/20 pb-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 p-1 bg-background/50 rounded-lg border border-border/50 shadow-inner">
                   <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-primary/10 text-primary transition-all">
                      <Calendar className="w-3.5 h-3.5" />
                   </Button>
                   <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-primary/10 text-primary transition-all">
                      <Filter className="w-3.5 h-3.5" />
                   </Button>
                </div>
                <div className="flex flex-col">
                  <CardTitle className="text-sm font-black uppercase tracking-tight">{t('monthly_volume')}</CardTitle>
                  <CardDescription className="text-[10px] font-bold">{t('volume_comparison_desc')}</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-4 text-[9px] font-black uppercase hidden sm:flex">
                 <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-primary" /> {t('complaints_count')}</div>
                 <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-green-500" /> {t('solved_count')}</div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-8">
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={volumeData} margin={{ top: 10, right: 30, left: 10, bottom: 20 }}>
                  <defs>
                    <linearGradient id="colorComplaints" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorSolved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis 
                    dataKey="name" 
                    axisLine={{ stroke: 'hsl(var(--border))' }}
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }}
                    dx={isRtl ? 10 : -10}
                  />
                  <Tooltip 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}}
                  />
                  <Area type="monotone" dataKey="complaints" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorComplaints)" strokeWidth={3} />
                  <Area type="monotone" dataKey="solved" stroke="#22c55e" fillOpacity={1} fill="url(#colorSolved)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* 2. Volume by Channel Chart */}
        <Card className="lg:col-span-4 border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
          <CardHeader className="border-b bg-muted/20 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 p-1 bg-background/50 rounded-lg border border-border/50 shadow-inner">
                 <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-primary/10 text-primary">
                    <Calendar className="w-3.5 h-3.5" />
                 </Button>
                 <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-primary/10 text-primary">
                    <Filter className="w-3.5 h-3.5" />
                 </Button>
              </div>
              <div className="flex flex-col">
                <CardTitle className="text-sm font-black uppercase tracking-tight">{t('by_channel')}</CardTitle>
                <CardDescription className="text-[10px] font-bold">{t('channel_dist_desc')}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-8 flex flex-col items-center">
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={channelData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {channelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px'}}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    align="center"
                    iconType="circle"
                    formatter={(value) => <span className="text-[10px] font-bold text-muted-foreground mr-2 ltr:ml-2">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 p-3 bg-muted/30 rounded-xl w-full flex items-center justify-between border border-border/20 shadow-inner">
               <div className="flex flex-col gap-0.5">
                  <span className="text-[9px] font-black text-muted-foreground uppercase">{t('most_used')}</span>
                  <span className="text-xs font-black text-primary">{t('channel_app')}</span>
               </div>
               <TrendingUp className="w-4 h-4 text-green-500" />
            </div>
          </CardContent>
        </Card>

        {/* 3. Volume by Status Chart (Order: Volume, Channel, THEN Status) */}
        <Card className="lg:col-span-8 border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
          <CardHeader className="border-b bg-muted/20 pb-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 p-1 bg-background/50 rounded-lg border border-border/50 shadow-inner">
                   <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-primary/10 text-primary transition-all">
                      <Calendar className="w-3.5 h-3.5" />
                   </Button>
                   <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-primary/10 text-primary transition-all">
                      <Filter className="w-3.5 h-3.5" />
                   </Button>
                </div>
                <div className="flex flex-col">
                  <CardTitle className="text-sm font-black uppercase tracking-tight">{t('by_status')}</CardTitle>
                  <CardDescription className="text-[10px] font-bold">{t('status_dist_desc')}</CardDescription>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-10">
             <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={statusData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis dataKey="name" axisLine={{ stroke: 'hsl(var(--border))' }} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dx={isRtl ? 10 : -10} />
                      <Tooltip cursor={{fill: 'hsl(var(--primary)/0.05)'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={40}>
                         {statusData.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                         ))}
                      </Bar>
                   </BarChart>
                </ResponsiveContainer>
             </div>
          </CardContent>
        </Card>

        {/* 4. Department Performance Chart (SORTED DESC) */}
        <Card className="lg:col-span-12 border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
          <CardHeader className="border-b bg-muted/20 pb-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 p-1 bg-background/50 rounded-lg border border-border/50 shadow-inner">
                   <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-primary/10 text-primary">
                      <Calendar className="w-3.5 h-3.5" />
                   </Button>
                   <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-primary/10 text-primary">
                    <Filter className="w-3.5 h-3.5" />
                   </Button>
                </div>
                <div className="flex flex-col">
                  <CardTitle className="text-sm font-black uppercase tracking-tight">{t('dept_performance')}</CardTitle>
                  <CardDescription className="text-[10px] font-bold">{t('dept_performance_desc')}</CardDescription>
                </div>
              </div>
              <Button variant="ghost" size="sm" className="h-8 gap-2 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/5 rounded-md">
                <RefreshCcw className="w-3.5 h-3.5" /> {t('update_data')}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-8">
            <div className="h-[600px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptLoadData} layout="vertical" barGap={4} margin={{ top: 10, right: 30, left: 10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis type="number" axisLine={{ stroke: 'hsl(var(--border))' }} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} />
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
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}}
                    formatter={(value: any, name: any, props: any) => [value, t(name as any)]}
                  />
                  <Bar dataKey="incoming" fill="hsl(var(--primary)/0.2)" radius={[0, 4, 4, 0]} name="complaints_count" barSize={12} />
                  <Bar dataKey="solved" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} name="solved_count" barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* 5. Staff Performance Chart (NEW & SORTED DESC) */}
        <Card className="lg:col-span-12 border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
          <CardHeader className="border-b bg-muted/20 pb-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 p-1 bg-background/50 rounded-lg border border-border/50 shadow-inner">
                   <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-primary/10 text-primary transition-all">
                      <Calendar className="w-3.5 h-3.5" />
                   </Button>
                   <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-primary/10 text-primary transition-all">
                      <Filter className="w-3.5 h-3.5" />
                   </Button>
                </div>
                <div className="flex flex-col">
                  <CardTitle className="text-sm font-black uppercase tracking-tight">{t('staff_performance_chart')}</CardTitle>
                  <CardDescription className="text-[10px] font-bold">{t('staff_perf_desc')}</CardDescription>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-10">
             <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={staffPerformanceData} margin={{ top: 10, right: 30, left: 10, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis dataKey="name" axisLine={{ stroke: 'hsl(var(--border))' }} tickLine={false} tick={{ fontSize: 11, fontWeight: 800, fill: 'hsl(var(--primary))' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dx={isRtl ? 10 : -10} />
                      <Tooltip cursor={{fill: 'hsl(var(--primary)/0.05)'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}} />
                      <Bar dataKey="solved" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name={t('solved_count')} barSize={35} />
                   </BarChart>
                </ResponsiveContainer>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Insight Section */}
      <div className="bg-[#0a192f] p-6 rounded-2xl text-white relative overflow-hidden shadow-2xl border-l-4 border-primary">
         <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5">
               <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20">
                  <Zap className="w-8 h-8 text-white animate-pulse" />
               </div>
               <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-black uppercase tracking-widest">{t('smart_monitoring_alert')}</h3>
                  <p className="text-white/60 text-[11px] font-medium max-w-xl leading-relaxed">
                     {t('smart_alert_desc')}
                  </p>
               </div>
            </div>
            <Button className="bg-white text-primary hover:bg-white/90 font-black border-none px-10 h-11 shadow-2xl transition-transform active:scale-95 text-xs rounded-md">
               {t('view_analysis')}
            </Button>
         </div>
         <div className="absolute top-0 right-0 w-64 h-full bg-white/5 skew-x-[30deg] translate-x-32 opacity-20" />
      </div>
    </div>
  );
}

function KPIItem({ title, value, trend, up, icon: Icon, color, bg }: any) {
  const { t } = useERP();
  return (
    <Card className="border-none shadow-sm relative group overflow-hidden bg-card/80 backdrop-blur-sm transition-all hover:shadow-md border border-border/50 rounded-xl">
      <CardContent className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn("p-2 rounded-lg shadow-sm transition-transform group-hover:scale-105", bg)}>
            <Icon className={cn("w-4.5 h-4.5", color)} />
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{title}</span>
            <p className="text-lg font-black tracking-tight font-mono">{value}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
           <div className={cn(
             "flex items-center gap-0.5 text-[9px] font-black px-1.5 py-0.5 rounded-md",
             up ? "bg-green-500/10 text-green-600" : "bg-destructive/10 text-destructive"
           )}>
             {up ? <ArrowUpRight className="w-2.5 h-2.5" /> : <ArrowDownRight className="w-2.5 h-2.5" />}
             {trend}
           </div>
           <span className="text-[8px] text-muted-foreground/60 font-bold uppercase">{t('vs_last_month')}</span>
        </div>
      </CardContent>
      <div className={cn("absolute bottom-0 left-0 w-full h-0.5 opacity-30", up ? "bg-green-500" : "bg-destructive")} />
    </Card>
  );
}
