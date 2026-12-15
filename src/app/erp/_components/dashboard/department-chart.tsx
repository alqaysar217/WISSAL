'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { useERP } from '@/context/erp-context';

export function DepartmentChart() {
  const { t, lang } = useERP();

  const chartData = [
    { name: 'خدمة العملاء', count: 85 },
    { name: 'البطائق', count: 42 },
    { name: 'تطبيق البنك', count: 68 },
    { name: 'الحوالات', count: 35 },
    { name: 'بن دول باي', count: 54 },
    { name: 'الأمن والخصوصية', count: 18 },
  ];

  return (
    <Card className="border-none shadow-sm bg-card rounded-md h-full border border-border/50">
      <CardHeader className="flex flex-row items-center justify-between pb-2 border-b bg-muted/10 mb-4">
        <CardTitle className="text-xs font-black uppercase tracking-widest">{t('dept_load')}</CardTitle>
        <span className="text-[10px] text-muted-foreground font-bold">{t('active_now')}</span>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
              <XAxis type="number" hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                axisLine={false} 
                tickLine={false} 
                tick={{fontSize: 10, fontWeight: 800, fill: 'currentColor'}} 
                width={100}
                orientation={lang === 'ar' ? 'right' : 'left'}
              />
              <Tooltip 
                contentStyle={{
                  borderRadius: '12px', 
                  border: 'none', 
                  boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  backgroundColor: 'hsl(var(--card))'
                }} 
                cursor={{fill: 'hsl(var(--primary)/0.05)'}}
              />
              <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
