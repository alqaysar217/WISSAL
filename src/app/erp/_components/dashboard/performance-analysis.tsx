
'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';
import { RefreshCcw } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function PerformanceAnalysis() {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  const deptLoadData = useMemo(() => [
    { name: 'it', incoming: 45, solved: 40 },
    { name: 'customer_service', incoming: 120, solved: 110 },
    { name: 'finance', incoming: 30, solved: 28 },
    { name: 'accounts', incoming: 95, solved: 85 },
    { name: 'app', incoming: 150, solved: 130 },
    { name: 'transfers', incoming: 110, solved: 105 },
    { name: 'cards', incoming: 85, solved: 75 },
    { name: 'call_center', incoming: 180, solved: 175 },
  ].sort((a, b) => b.incoming - a.incoming), []);

  const staffPerformanceData = useMemo(() => [
    { name: 'Ahmed', solved: 142 },
    { name: 'Sarah', solved: 125 },
    { name: 'Omar', solved: 98 },
    { name: 'Khaled', solved: 110 },
    { name: 'Fatima', solved: 115 },
  ].sort((a, b) => b.solved - a.solved), []);

  return (
    <div className="space-y-6">
      {/* 1. Department Performance */}
      <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
        <CardHeader className="border-b bg-muted/20 pb-4">
          <div className="flex justify-between items-center">
            <div className="flex flex-col">
              <CardTitle className="text-sm font-black uppercase tracking-tight">{t('dept_performance')}</CardTitle>
              <CardDescription className="text-[10px] font-bold">{t('dept_performance_desc')}</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="h-8 gap-2 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/5 rounded-md">
              <RefreshCcw className="w-3.5 h-3.5" /> {t('update_data')}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-8">
          <div className="h-[400px] w-full">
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

      {/* 2. Staff Performance */}
      <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
        <CardHeader className="border-b bg-muted/20 pb-4">
          <CardTitle className="text-sm font-black uppercase tracking-tight">{t('staff_performance_chart')}</CardTitle>
          <CardDescription className="text-[10px] font-bold">{t('staff_perf_desc')}</CardDescription>
        </CardHeader>
        <CardContent className="pt-10">
           <div className="h-[250px] w-full">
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
  );
}
