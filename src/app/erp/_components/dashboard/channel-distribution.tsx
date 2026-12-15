'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useERP } from '@/context/erp-context';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

/**
 * تحليل قنوات الورود - بيانات تجريبية
 */
const CHANNEL_DATA = [
  { name: 'تطبيق الموبايل', value: 450, color: '#0c46b1' },
  { name: 'واتساب', value: 320, color: '#22c55e' },
  { name: 'مركز الاتصال', value: 180, color: '#3b82f6' },
  { name: 'زيارة الفرع', value: 90, color: '#f59e0b' },
];

export function ChannelDistribution() {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  return (
    <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
      <CardHeader className="border-b bg-muted/20 pb-4">
        <CardTitle className="text-sm font-black uppercase tracking-tight">
          {isRtl ? 'توزيع قنوات التواصل' : 'Channel Distribution'}
        </CardTitle>
        <CardDescription className="text-[10px] font-bold">
          {isRtl ? 'تحليل الوسائل الأكثر استخداماً من قبل العملاء' : 'Most used channels for submitting tickets'}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={CHANNEL_DATA}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {CHANNEL_DATA.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold' }}
              />
              <Legend 
                verticalAlign="bottom" 
                align="center"
                iconType="circle"
                wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', paddingTop: '20px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
