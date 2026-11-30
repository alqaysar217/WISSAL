'use client';

import { useState, useEffect } from 'react';
import { 
  ArrowRightLeft, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  Download, 
  Clock, 
  AlertCircle,
  BarChart3,
  Search,
  RefreshCcw,
  CheckCircle2,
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
  Legend
} from 'recharts';

const comparisonData = [
  { name: 'Week 1', period1: 120, period2: 95 },
  { name: 'Week 2', period1: 150, period2: 110 },
  { name: 'Week 3', period1: 110, period2: 140 },
  { name: 'Week 4', period1: 180, period2: 125 },
  { name: 'Week 5', period1: 160, period2: 170 },
  { name: 'Week 6', period1: 190, period2: 155 },
];

export default function HistoricalComparisonReport() {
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
        <Button className="bg-premium-gradient border-none font-bold gap-2 h-11 px-8 shadow-xl shadow-primary/20 text-white">
          <RefreshCcw className="w-4 h-4" /> {lang === 'ar' ? 'تحديث المقارنة' : 'Update Comparison'}
        </Button>
      </div>

      {/* Period Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <Card className="border-none shadow-sm bg-card/80 backdrop-blur-sm border-l-4 border-primary">
            <CardHeader className="pb-3">
               <CardTitle className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" /> {t('baseline_period')}
               </CardTitle>
            </CardHeader>
            <CardContent className="flex gap-4">
               <input type="date" className="h-10 px-3 rounded-md bg-muted/30 border-none font-bold text-xs flex-1" defaultValue="2023-05-01" />
               <input type="date" className="h-10 px-3 rounded-md bg-muted/30 border-none font-bold text-xs flex-1" defaultValue="2023-05-31" />
            </CardContent>
         </Card>

         <Card className="border-none shadow-sm bg-card/80 backdrop-blur-sm border-l-4 border-purple-500">
            <CardHeader className="pb-3">
               <CardTitle className="text-[10px] font-black uppercase tracking-widest text-purple-600 flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" /> {t('comparison_period')}
               </CardTitle>
            </CardHeader>
            <CardContent className="flex gap-4">
               <input type="date" className="h-10 px-3 rounded-md bg-muted/30 border-none font-bold text-xs flex-1" defaultValue="2024-05-01" />
               <input type="date" className="h-10 px-3 rounded-md bg-muted/30 border-none font-bold text-xs flex-1" defaultValue="2024-05-31" />
            </CardContent>
         </Card>
      </div>

      {/* Comparison Growth Indicators */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
         <GrowthItem title={t('complaints_count')} value="1,240" prevValue="1,050" growth="+18%" isUp={false} />
         <GrowthItem title={t('avg_resolution_time')} value="14.2h" prevValue="18.5h" growth="-23%" isUp={true} />
         <GrowthItem title={t('fcr_rate')} value="88%" prevValue="82%" growth="+6%" isUp={true} />
         <GrowthItem title={t('sla_breach_count')} value="5" prevValue="12" growth="-58%" isUp={true} />
      </div>

      {/* Side-by-Side Area Chart */}
      <Card className="border-none shadow-xl bg-card rounded-2xl overflow-hidden">
         <CardHeader className="border-b bg-muted/20 pb-6">
            <div className="flex justify-between items-center">
               <div>
                  <CardTitle className="text-sm font-black uppercase tracking-widest">{t('cumulative_volume_comparison')}</CardTitle>
                  <CardDescription className="text-[10px] font-bold">{lang === 'ar' ? 'مقارنة أداء الفترة الحالية مقابل الفترة المرجعية المحددة' : 'Compare current performance against reference period'}</CardDescription>
               </div>
               <div className="flex items-center gap-4 text-[9px] font-black uppercase">
                  <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-primary" /> {t('baseline_period')}</div>
                  <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-purple-500" /> {t('comparison_period')}</div>
               </div>
            </div>
         </CardHeader>
         <CardContent className="pt-10">
            <div className="h-[400px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={comparisonData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                    <defs>
                      <linearGradient id="colorP1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorP2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#a855f7" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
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
                    <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}} />
                    <Area type="monotone" dataKey="period1" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorP1)" strokeWidth={4} />
                    <Area type="monotone" dataKey="period2" stroke="#a855f7" fillOpacity={1} fill="url(#colorP2)" strokeWidth={4} />
                  </AreaChart>
               </ResponsiveContainer>
            </div>
         </CardContent>
      </Card>
    </div>
  );
}

function GrowthItem({ title, value, prevValue, growth, isUp }: any) {
  return (
    <Card className="border-none shadow-sm bg-card">
       <CardContent className="p-4 flex flex-col gap-1">
          <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{title}</span>
          <div className="flex justify-between items-end">
             <p className="text-xl font-black font-mono">{value}</p>
             <div className={cn(
                "flex items-center gap-0.5 text-[10px] font-black px-1.5 py-0.5 rounded-md",
                isUp ? "bg-green-500/10 text-green-600" : "bg-destructive/10 text-destructive"
             )}>
                {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {growth}
             </div>
          </div>
          <span className="text-[8px] text-muted-foreground/60 font-bold uppercase mt-1">PREVIOUS: {prevValue}</span>
       </CardContent>
    </Card>
  );
}
