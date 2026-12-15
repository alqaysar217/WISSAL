'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useERP } from '@/context/erp-context';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { useMemo } from 'react';

/**
 * تحليل توزيع الحالات الحقيقي من Firestore
 */
export function DistributionAnalysis() {
  const { t, lang, isControlCenter, userDept, userProfile } = useERP();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'complaints');
    if (isControlCenter && (userProfile.role === 'ADMIN' || userProfile.role === 'TOP_MANAGEMENT')) {
      return query(baseCol);
    }
    return query(baseCol, where('assignedDepartment', '==', userDept));
  }, [firestore, userProfile, isControlCenter, userDept]);

  const { data: complaints } = useCollection(complaintsQuery);

  const statusData = useMemo(() => {
    if (!complaints) return [];

    const statusMap = [
      { id: 'SOLVED', label: isRtl ? 'المحلولة' : 'Solved', color: '#22C55E' },
      { id: 'NEW', label: isRtl ? 'جديدة' : 'New', color: '#A855F7' },
      { id: 'IN_PROGRESS', label: isRtl ? 'قيد المعالجة' : 'Processing', color: '#3B82F6' },
      { id: 'TRANSFERRED', label: isRtl ? 'محولة' : 'Transferred', color: '#F59E0B' },
      { id: 'REJECTED', label: isRtl ? 'مرفوضة' : 'Rejected', color: '#EF4444' },
    ];

    return statusMap.map(s => ({
      name: s.label,
      value: complaints.filter(c => c.status === s.id).length,
      color: s.color
    }));
  }, [complaints, isRtl]);

  return (
    <div className="grid grid-cols-1 gap-6">
      <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
        <CardHeader className="border-b bg-muted/20 pb-4">
          <CardTitle className="text-sm font-black uppercase tracking-tight">{t('by_status')}</CardTitle>
          <CardDescription className="text-[10px] font-bold">
            {isRtl ? 'تحليل توزيع البلاغات حسب حالة المعالجة الحالية في النظام' : 'Ticket distribution analysis by current status'}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-10">
           <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={statusData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis dataKey="name" axisLine={{ stroke: 'hsl(var(--border))' }} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dx={isRtl ? 10 : -10} />
                      <Tooltip cursor={{fill: 'hsl(var(--primary)/0.05)'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={50}>
                         {statusData.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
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
