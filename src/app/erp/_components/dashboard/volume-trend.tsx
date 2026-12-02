
'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';
import { Calendar, Filter } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export function VolumeTrend() {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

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

  return (
    <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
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
              <XAxis dataKey="name" axisLine={{ stroke: 'hsl(var(--border))' }} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dx={isRtl ? 10 : -10} />
              <Tooltip 
                contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}} 
                formatter={(value: any, name: any) => [value, t(name as any)]}
              />
              <Area type="monotone" dataKey="complaints" name="complaints_count" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorComplaints)" strokeWidth={3} />
              <Area type="monotone" dataKey="solved" name="solved_count" stroke="#22c55e" fillOpacity={1} fill="url(#colorSolved)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
