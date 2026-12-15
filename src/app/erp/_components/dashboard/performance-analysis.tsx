'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useERP } from '@/context/erp-context';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

/**
 * بيانات أداء الموظفات المطلوبة - بيانات تجريبية
 */
const PERFORMANCE_DATA = [
  { name: 'عبير مقرم', solved: 48 },
  { name: 'آسيا بن عبيد', solved: 32 },
  { name: 'فاطمة بازياد', solved: 55 },
  { name: 'فاطمة باطويل', solved: 29 },
  { name: 'حنين باوزير', solved: 41 },
  { name: 'ساره بن جوبح', solved: 15 },
];

export function PerformanceAnalysis() {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
        <CardHeader className="border-b bg-muted/20 pb-4">
          <CardTitle className="text-sm font-black uppercase tracking-tight">{t('staff_performance_chart')}</CardTitle>
          <CardDescription className="text-[10px] font-bold">
            {isRtl ? 'إحصائيات حل البلاغات للفترة الحالية للطاقم الفني' : 'Staff ticket resolution stats for current period'}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-10">
           <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={PERFORMANCE_DATA} margin={{ top: 10, right: 30, left: 10, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis 
                        dataKey="name" 
                        axisLine={{ stroke: 'hsl(var(--border))' }} 
                        tickLine={false} 
                        tick={{ fontSize: 10, fontWeight: 800, fill: 'hsl(var(--primary))' }} 
                        dy={10} 
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} 
                        dx={isRtl ? 10 : -10} 
                      />
                      <Tooltip 
                        cursor={{fill: 'hsl(var(--primary)/0.05)'}} 
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}} 
                      />
                      <Bar 
                        dataKey="solved" 
                        fill="hsl(var(--primary))" 
                        radius={[4, 4, 0, 0]} 
                        name={t('solved_count')} 
                        barSize={40} 
                      >
                         {PERFORMANCE_DATA.map((entry, index) => (
                            <Cell key={`cell-${index}`} fillOpacity={entry.solved > 30 ? 1 : 0.6} />
                         ))}
                      </Bar>
                   </BarChart>
                </ResponsiveContainer>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
