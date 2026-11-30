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
  LayoutGrid
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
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
  { name: 'Accounts', total: 420, handled: 380, avgTime: '12h', efficiency: 92, color: '#3b82f6' },
  { name: 'Banking App', total: 580, handled: 450, avgTime: '24h', efficiency: 78, color: '#ef4444' },
  { name: 'Transfers', total: 310, handled: 295, avgTime: '6h', efficiency: 95, color: '#10b981' },
  { name: 'Cards', total: 240, handled: 210, avgTime: '18h', efficiency: 85, color: '#f59e0b' },
  { name: 'Security', total: 120, handled: 118, avgTime: '2h', efficiency: 98, color: '#8b5cf6' },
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
            <p className="text-muted-foreground text-xs font-medium">تحليل حمولة العمل وسرعة الاستجابة لكل قسم مختص في البنك</p>
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Button variant="outline" className="flex-1 md:flex-none font-bold gap-2 border-primary/10 bg-card h-11"><Filter className="w-4 h-4" /> {t('filters')}</Button>
          <Button className="flex-1 md:flex-none bg-premium-gradient border-none font-bold gap-2 h-11 px-8 shadow-xl shadow-primary/20 text-white"><Download className="w-4 h-4" /> {t('export')}</Button>
        </div>
      </div>

      {/* Department Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {deptData.map((dept, i) => (
          <Card key={i} className="border-none shadow-sm overflow-hidden bg-card hover:shadow-md transition-all">
            <div className="h-1.5 w-full" style={{ backgroundColor: dept.color }} />
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start">
                 <CardTitle className="text-sm font-black uppercase tracking-tight">{t(dept.name.toLowerCase().replace(' ', '_') as any)}</CardTitle>
                 <Badge variant="outline" className="text-[9px] font-black uppercase font-mono border-muted-foreground/20">{dept.avgTime}</Badge>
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
                  <Progress value={dept.efficiency} className={cn("h-1.5", dept.efficiency < 80 ? "[&>div]:bg-destructive" : "")} />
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
      <Card className="border-none shadow-sm bg-card overflow-hidden rounded-2xl">
         <CardHeader className="border-b bg-muted/20 pb-4">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
               <BarChart3 className="w-4 h-4 text-primary" /> {lang === 'ar' ? 'مقارنة الحمولة الكلية' : 'Total Load Comparison'}
            </CardTitle>
         </CardHeader>
         <CardContent className="pt-8">
            <div className="h-[350px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                    <XAxis type="number" hide />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fontSize: 11, fontWeight: 900, fill: 'currentColor'}} 
                      width={100}
                    />
                    <Tooltip 
                      cursor={{fill: 'hsl(var(--primary)/0.05)'}}
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}}
                    />
                    <Bar dataKey="total" radius={[0, 4, 4, 0]} barSize={25}>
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
                     التأخير الحاصل في قسم "تطبيق البنك" يؤدي إلى زيادة بنسبة 15% في المكالمات المتكررة لمركز الاتصال. تحسين زمن الحل في هذا القسم سيوفر ما يقارب 40 ساعة عمل أسبوعياً لفريق الدعم الهاتفي.
                  </p>
               </div>
            </div>
         </div>
         <div className="absolute top-0 right-0 w-64 h-full bg-white/5 skew-x-[30deg] translate-x-32" />
      </div>
    </div>
  );
}

