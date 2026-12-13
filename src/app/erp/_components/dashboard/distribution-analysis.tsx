'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useERP } from '@/context/erp-context';
import { Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Complaint } from '@/lib/types/wissal';

/**
 * تحليل توزيع الحالات - نسخة مبسطة ومركزة
 * تم إلغاء مخطط توزيع القنوات بناءً على طلب الإدارة للتركيز على حالات المعالجة.
 */
export function DistributionAnalysis() {
  const { t, lang, userProfile, normalizeDept } = useERP();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'complaints');
    const userDept = normalizeDept(userProfile.department || '');
    const isControlCenter = 
      userProfile.role === 'ADMIN' || 
      userProfile.role === 'TOP_MANAGEMENT' || 
      userDept === 'customer_service' || 
      userDept === 'call_center' || 
      !!userProfile.isDeveloper;

    if (isControlCenter) return query(baseCol);
    return query(baseCol, where('assignedDepartment', '==', userDept));
  }, [firestore, userProfile, normalizeDept]);

  const { data: complaints, isLoading } = useCollection<Complaint>(complaintsQuery);

  const statusData = useMemo(() => {
    const counts: Record<string, number> = {};
    const statuses = ['NEW', 'IN_PROGRESS', 'SOLVED', 'TRANSFERRED', 'REJECTED'];
    statuses.forEach(s => counts[s] = 0);

    complaints?.forEach(c => {
      if (counts[c.status] !== undefined) counts[c.status]++;
    });

    return [
      { name: t('status_solved'), value: counts.SOLVED, color: '#22C55E' },
      { name: t('status_new'), value: counts.NEW, color: '#A855F7' },
      { name: t('status_in_progress'), value: counts.IN_PROGRESS, color: '#3B82F6' },
      { name: t('status_transferred'), value: counts.TRANSFERRED, color: '#F59E0B' },
      { name: t('status_rejected'), value: counts.REJECTED, color: '#EF4444' },
    ].sort((a, b) => b.value - a.value);
  }, [complaints, t]);

  return (
    <div className="grid grid-cols-1 gap-6">
      {/* 1. Status Distribution - Full Width */}
      <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
        <CardHeader className="border-b bg-muted/20 pb-4">
          <CardTitle className="text-sm font-black uppercase tracking-tight">{t('by_status')}</CardTitle>
          <CardDescription className="text-[10px] font-bold">{t('status_dist_desc')}</CardDescription>
        </CardHeader>
        <CardContent className="pt-10">
           <div className="h-[280px] w-full">
              {isLoading ? (
                <div className="h-full flex items-center justify-center opacity-20"><Loader2 className="animate-spin" /></div>
              ) : (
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
              )}
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
