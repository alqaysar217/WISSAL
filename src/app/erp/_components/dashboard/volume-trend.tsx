'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useERP } from '@/context/erp-context';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

/**
 * بيانات حجم العمل الشهري - بيانات تجريبية (Mock)
 */
const VOLUME_DATA = [
  { name: 'يناير', complaints: 450, solved: 380 },
  { name: 'فبراير', complaints: 520, solved: 490 },
  { name: 'مارس', complaints: 610, solved: 580 },
  { name: 'أبريل', complaints: 480, solved: 460 },
  { name: 'مايو', complaints: 700, solved: 650 },
  { name: 'يونيو', complaints: 820, solved: 790 },
];

export function VolumeTrend() {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  return (
    <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
      <CardHeader className="border-b bg-muted/20 pb-4">
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <CardTitle className="text-sm font-black uppercase tracking-tight">{t('monthly_volume')}</CardTitle>
            <CardDescription className="text-[10px] font-bold">{t('volume_comparison_desc')}</CardDescription>
          </div>
          <div className="flex items-center gap-4 text-[9px] font-black uppercase">
             <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-primary" /> {t('complaints_count')}</div>
             <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-green-500" /> {t('solved_count')}</div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-8">
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={VOLUME_DATA} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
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
                />
                <Area type="monotone" dataKey="complaints" name="الواردة" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorComplaints)" strokeWidth={3} />
                <Area type="monotone" dataKey="solved" name="المحلولة" stroke="#22c55e" fillOpacity={1} fill="url(#colorSolved)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
