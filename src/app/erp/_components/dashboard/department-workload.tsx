'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useERP } from '@/context/erp-context';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { useMemo } from 'react';

/**
 * تحليل ضغط عمل الأقسام الحقيقي من Firestore
 */
export function DepartmentWorkload() {
  const { t, lang, getDeptName, userProfile } = useERP();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    return collection(firestore, 'complaints');
  }, [firestore, userProfile]);

  const { data: complaints } = useCollection(complaintsQuery);

  const workloadData = useMemo(() => {
    if (!complaints) return [];

    const depts = [
      { id: 'customer_service', color: '#3b82f6' },
      { id: 'bank-cards', color: '#8b5cf6' },
      { id: 'banking-app', color: '#ef4444' },
      { id: 'transfers', color: '#10b981' },
      { id: 'bindowal-pay', color: '#f59e0b' },
      { id: 'security-privacy', color: '#000000' },
    ];

    return depts.map(d => ({
      name: getDeptName(d.id),
      count: complaints.filter(c => (c.assignedDepartment || c.categoryId) === d.id).length,
      color: d.color
    })).sort((a, b) => b.count - a.count);
  }, [complaints, getDeptName]);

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
              data={workloadData} 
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
                width={100}
                orientation={isRtl ? 'right' : 'left'}
              />
              <Tooltip 
                cursor={{ fill: 'hsl(var(--primary)/0.05)' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold' }}
              />
              <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
                {workloadData.map((entry, index) => (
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
