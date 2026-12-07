'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useERP } from '@/context/erp-context';
import { TrendingUp, Loader2 } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Complaint } from '@/lib/types/wissal';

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

  const channelData = useMemo(() => {
    const counts = { APP: 0, WHATSAPP: 0, CALL: 0, BRANCH: 0 };
    complaints?.forEach(c => {
      const channel = (c.entryChannel || 'APP').toUpperCase();
      if (counts[channel as keyof typeof counts] !== undefined) counts[channel as keyof typeof counts]++;
      else counts.APP++;
    });

    return [
      { name: t('channel_app'), value: counts.APP, color: 'hsl(var(--primary))' },
      { name: t('channel_whatsapp'), value: counts.WHATSAPP, color: '#25D366' },
      { name: t('channel_call'), value: counts.CALL, color: '#f59e0b' },
      { name: t('channel_branch'), value: counts.BRANCH, color: '#ef4444' },
    ].filter(d => d.value > 0);
  }, [complaints, t]);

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

  const mostUsedChannel = useMemo(() => {
    if (channelData.length === 0) return t('channel_app');
    return channelData.reduce((prev, current) => (prev.value > current.value) ? prev : current).name;
  }, [channelData, t]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* 1. Channel Distribution */}
      <Card className="lg:col-span-4 border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
        <CardHeader className="border-b bg-muted/20 pb-4">
          <CardTitle className="text-sm font-black uppercase tracking-tight">{t('by_channel')}</CardTitle>
          <CardDescription className="text-[10px] font-bold">{t('channel_dist_desc')}</CardDescription>
        </CardHeader>
        <CardContent className="pt-8 flex flex-col items-center">
          <div className="h-[240px] w-full">
            {isLoading ? (
              <div className="h-full flex items-center justify-center opacity-20"><Loader2 className="animate-spin" /></div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={channelData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={8} dataKey="value">
                    {channelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px'}} />
                  <Legend verticalAlign="bottom" align="center" iconType="circle" formatter={(value) => <span className="text-[10px] font-bold text-muted-foreground mr-2 ltr:ml-2">{value}</span>} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="mt-4 p-3 bg-muted/30 rounded-xl w-full flex items-center justify-between border border-border/20 shadow-inner">
             <div className="flex flex-col gap-0.5">
                <span className="text-[9px] font-black text-muted-foreground uppercase">{t('most_used')}</span>
                <span className="text-xs font-black text-primary">{mostUsedChannel}</span>
             </div>
             <TrendingUp className="w-4 h-4 text-green-500" />
          </div>
        </CardContent>
      </Card>

      {/* 2. Status Distribution */}
      <Card className="lg:col-span-8 border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
        <CardHeader className="border-b bg-muted/20 pb-4">
          <CardTitle className="text-sm font-black uppercase tracking-tight">{t('by_status')}</CardTitle>
          <CardDescription className="text-[10px] font-bold">{t('status_dist_desc')}</CardDescription>
        </CardHeader>
        <CardContent className="pt-10">
           <div className="h-[240px] w-full">
              {isLoading ? (
                <div className="h-full flex items-center justify-center opacity-20"><Loader2 className="animate-spin" /></div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={statusData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis dataKey="name" axisLine={{ stroke: 'hsl(var(--border))' }} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dx={isRtl ? 10 : -10} />
                      <Tooltip cursor={{fill: 'hsl(var(--primary)/0.05)'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={40}>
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