'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useERP } from '@/context/erp-context';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { useMemo } from 'react';

/**
 * تحليل أداء الموظفات الحقيقي من Firestore
 */
export function PerformanceAnalysis() {
  const { t, lang, isControlCenter, userDept, userProfile } = useERP();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  const staffQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'users');
    const staffRoles = ['ADMIN', 'MANAGER', 'EMPLOYEE'];
    if (isControlCenter && (userProfile.role === 'ADMIN' || userProfile.role === 'TOP_MANAGEMENT')) {
      return query(baseCol, where('role', 'in', staffRoles));
    }
    return query(baseCol, where('role', 'in', staffRoles), where('department', '==', userDept));
  }, [firestore, userProfile, isControlCenter, userDept]);

  const { data: staffList } = useCollection(staffQuery);

  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    return query(collection(firestore, 'complaints'), where('status', 'in', ['SOLVED', 'CLOSED']));
  }, [firestore, userProfile]);

  const { data: complaints } = useCollection(complaintsQuery);

  const performanceData = useMemo(() => {
    if (!staffList || !complaints) return [];

    return staffList.map(s => {
      const solvedByStaff = complaints.filter(c => c.assignedTo === s.id).length;
      return {
        name: s.name.split(' ')[0],
        fullName: s.name,
        solved: solvedByStaff
      };
    }).sort((a, b) => b.solved - a.solved).slice(0, 6);
  }, [staffList, complaints]);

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
                   <BarChart data={performanceData} margin={{ top: 10, right: 30, left: 10, bottom: 20 }}>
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
                        formatter={(value) => [value, t('solved_count')]}
                      />
                      <Bar 
                        dataKey="solved" 
                        fill="hsl(var(--primary))" 
                        radius={[4, 4, 0, 0]} 
                        barSize={40} 
                      >
                         {performanceData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fillOpacity={entry.solved > 10 ? 1 : 0.6} />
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
