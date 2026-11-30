'use client';

import { useState, useEffect } from 'react';
import { 
  Building2, 
  Clock, 
  AlertTriangle, 
  BarChart3, 
  TrendingDown, 
  Users, 
  CheckCircle2, 
  ArrowRightLeft, 
  Filter, 
  Download, 
  Zap, 
  LayoutGrid,
  Calendar
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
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
  Cell
} from 'recharts';

const deptData = [
  { name: 'it', total: 185, handled: 172, avgTime: '4h', efficiency: 93, color: '#6366f1' },
  { name: 'customer_service', total: 420, handled: 380, avgTime: '12h', efficiency: 90, color: '#3b82f6' },
  { name: 'finance', total: 110, handled: 105, avgTime: '8h', efficiency: 95, color: '#10b981' },
  { name: 'accounts', total: 290, handled: 245, avgTime: '24h', efficiency: 84, color: '#8b5cf6' },
  { name: 'app', total: 580, handled: 450, avgTime: '36h', efficiency: 77, color: '#ef4444' },
  { name: 'wallets', total: 310, handled: 285, avgTime: '6h', efficiency: 92, color: '#f59e0b' },
  { name: 'transfers', total: 310, handled: 295, avgTime: '6h', efficiency: 95, color: '#10b981' },
  { name: 'cards', total: 240, handled: 210, avgTime: '18h', efficiency: 85, color: '#f59e0b' },
  { name: 'financing', total: 120, handled: 100, avgTime: '48h', efficiency: 83, color: '#ec4899' },
  { name: 'security', total: 120, handled: 118, avgTime: '2h', efficiency: 98, color: '#06b6d4' },
  { name: 'branches', total: 150, handled: 140, avgTime: '24h', efficiency: 93, color: '#84cc16' },
  { name: 'hr', total: 45, handled: 45, avgTime: '12h', efficiency: 100, color: '#14b8a6' },
  { name: 'agents', total: 95, handled: 88, avgTime: '12h', efficiency: 92, color: '#f97316' },
  { name: 'call_center', total: 850, handled: 840, avgTime: '1h', efficiency: 99, color: '#3b82f6' },
  { name: 'compliance', total: 60, handled: 58, avgTime: '4h', efficiency: 96, color: '#64748b' },
];

export default function DepartmentEfficiencyReport() {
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
            <LayoutGrid className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('dept_performance')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{t('dept_performance_desc')}</p>
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Button variant="outline" className="flex-1 md:flex-none font-bold gap-2 border-primary/10 bg-card h-11 rounded-md shadow-sm"><Filter className="w-4 h-4" /> {t('filters')}</Button>
          <Button className="flex-1 md:flex-none bg-premium-gradient border-none font-bold gap-2 h-11 px-8 shadow-xl shadow-primary/20 text-white rounded-md text-xs"><Download className="w-4 h-4" /> {t('export')}</Button>
        </div>
      </div>

      {/* Department Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {deptData.map((dept, i) => (
          <Card key={i} className="border-none shadow-sm overflow-hidden bg-card hover:shadow-md transition-all rounded-xl border border-border/50">
            <div className="h-1.5 w-full" style={{ backgroundColor: dept.color }} />
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start">
                 <CardTitle className="text-sm font-black uppercase tracking-tight truncate ml-2">{t(dept.name as any)}</CardTitle>
                 <Badge variant="outline" className="text-[9px] font-black uppercase font-mono border-muted-foreground/20 rounded-md">{dept.avgTime}</Badge>
              </div>
              <CardDescription className="text-[10px] font-bold uppercase tracking-widest">{t('avg_stay_time')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                     <span className="text-[9px] font-black text-muted-foreground uppercase">{t('total_ops')}</span>
                     <p className="text-lg font-black font-mono">{dept.total}</p>
                  </div>
                  <div className="space-y-1 text-right">
                     <span className="text-[9px] font-black text-muted-foreground uppercase">{t('solved')}</span>
                     <p className="text-lg font-black font-mono text-green-600">{dept.handled}</p>
                  </div>
               </div>
               
               <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase">
                     <span>{t('dept_efficiency')}</span>
                     <span className={cn(dept.efficiency < 80 ? "text-destructive" : "text-primary")}>{dept.efficiency}%</span>
                  </div>
                  <Progress value={dept.efficiency} className={cn("h-1.5 rounded-full", dept.efficiency < 80 ? "[&>div]:bg-destructive" : "")} />
               </div>

               {dept.efficiency < 80 && (
                 <div className="mt-4 p-3 bg-destructive/5 border border-destructive/10 rounded-lg flex gap-2 items-center text-[10px] font-bold text-destructive animate-pulse">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    {t('bottleneck_alert')}
                 </div>
               )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Department Load Comparison Chart */}
      <Card className="border-none shadow-sm bg-card overflow-hidden rounded-xl border border-border/50">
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
                <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                   <BarChart3 className="w-4 h-4 text-primary" /> {t('total_load_comparison')}
                </CardTitle>
              </div>
            </div>
         </CardHeader>
         <CardContent className="pt-8">
            <div className="h-[550px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptData} layout="vertical" margin={{ top: 10, right: 40, left: 10, bottom: 10 }}>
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
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}}
                      formatter={(value: any, name: any, props: any) => [value, t(props.payload.name as any)]}
                    />
                    <Bar dataKey="total" radius={[0, 4, 4, 0]} barSize={20}>
                       {deptData.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                       ))}
                    </Bar>
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </CardContent>
      </Card>

      {/* Insight Section */}
      <div className="bg-[#0a192f] p-6 rounded-2xl text-white relative overflow-hidden shadow-2xl border-l-4 border-primary">
         <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5">
               <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20">
                  <TrendingDown className="w-8 h-8 text-primary" />
               </div>
               <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-black uppercase tracking-widest">{t('revenue_impact')}</h3>
                  <p className="text-white/60 text-[11px] font-medium max-w-xl leading-relaxed">
                     {t('dept_insight_desc')}
                  </p>
               </div>
            </div>
         </div>
         <div className="absolute top-0 right-0 w-64 h-full bg-white/5 skew-x-[30deg] translate-x-32 opacity-10" />
      </div>
    </div>
  );
}
