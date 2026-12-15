'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useERP } from '@/context/erp-context';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

/**
 * عبء عمل الأقسام - بيانات تجريبية لمعرفة الأقسام الأكثر استقبالاً للمشاكل
 */
const DEPT_WORKLOAD_DATA = [
  { name: 'خدمة العملاء', count: 145, color: '#3b82f6' },
  { name: 'البطائق', count: 122, color: '#8b5cf6' },
  { name: 'تطبيق البنك', count: 98, color: '#ef4444' },
  { name: 'الحوالات', count: 65, color: '#10b981' },
  { name: 'بن دول باي', count: 84, color: '#f59e0b' },
  { name: 'الأمن', count: 32, color: '#000000' },
];

export function DepartmentWorkload() {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  return (
    <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
      <CardHeader className="border-b bg-muted/20 pb-4">
        <CardTitle className="text-sm font-black uppercase tracking-tight">
          {isRtl ? 'تحليل ضغط عمل الأقسام' : 'Department Workload Analysis'}
        </CardTitle>
        <CardDescription className="text-[10px] font-bold">
          {isRtl ? 'مقارنة حجم البلاغات الواردة لكل إدارة فنية' : 'Comparing ticket volume per technical department'}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-10">
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              layout="vertical" 
              data={DEPT_WORKLOAD_DATA} 
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} opacity={0.2} />
              <XAxis type="number" hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fontWeight: 800, fill: 'currentColor' }} 
                width={90}
                orientation={isRtl ? 'right' : 'left'}
              />
              <Tooltip 
                cursor={{ fill: 'hsl(var(--primary)/0.05)' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold' }}
              />
              <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
                {DEPT_WORKLOAD_DATA.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
