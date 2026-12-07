'use client';

import { useMemo } from 'react';
import { useERP } from '@/context/erp-context';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { 
  Inbox, 
  CheckCircle2, 
  Clock, 
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Loader2
} from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Complaint } from '@/lib/types/wissal';
import { startOfMonth, subMonths } from 'date-fns';

export function KPISummary() {
  const { t, userProfile, normalizeDept } = useERP();
  const firestore = useFirestore();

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

  const stats = useMemo(() => {
    if (!complaints) return null;

    const total = complaints.length;
    const solvedItems = complaints.filter(c => c.status === 'SOLVED' || c.status === 'CLOSED');
    const solved = solvedItems.length;

    // Calculate Avg Resolution Time
    let totalResTime = 0;
    let solvedWithTime = 0;
    solvedItems.forEach(c => {
      if (c.createdAt && c.updatedAt) {
        const diff = c.updatedAt.toMillis() - c.createdAt.toMillis();
        if (diff > 0) {
          totalResTime += diff;
          solvedWithTime++;
        }
      }
    });
    const avgHours = solvedWithTime > 0 ? (totalResTime / solvedWithTime / 3600000) : 0;
    const avgTimeStr = avgHours === 0 ? '---' : avgHours < 1 ? (avgHours * 60).toFixed(0) + 'm' : avgHours.toFixed(1) + 'h';

    // Calculate Growth (vs last month)
    const thisMonthStart = startOfMonth(new Date()).getTime();
    const lastMonthStart = startOfMonth(subMonths(new Date(), 1)).getTime();
    
    const thisMonthCount = complaints.filter(c => c.createdAt?.toMillis() >= thisMonthStart).length;
    const lastMonthCount = complaints.filter(c => {
      const ms = c.createdAt?.toMillis() || 0;
      return ms >= lastMonthStart && ms < thisMonthStart;
    }).length;

    let growth = '0%';
    let isGrowthUp = true;
    if (lastMonthCount > 0) {
      const diff = ((thisMonthCount - lastMonthCount) / lastMonthCount) * 100;
      growth = (diff > 0 ? '+' : '') + Math.round(diff) + '%';
      isGrowthUp = diff >= 0;
    } else if (thisMonthCount > 0) {
      growth = '+100%';
    }

    return { total, solved, avgTimeStr, growth, isGrowthUp };
  }, [complaints]);

  if (isLoading) return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => (
        <Card key={i} className="h-32 bg-card/50 animate-pulse border-none shadow-sm rounded-md" />
      ))}
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <KPIItem title={t('complaints_count')} value={stats?.total.toLocaleString() || '0'} trend={stats?.growth || '0%'} up={stats?.isGrowthUp} icon={Inbox} color="text-primary" bg="bg-primary/5" />
      <KPIItem title={t('solved_count')} value={stats?.solved.toLocaleString() || '0'} trend="" up={true} icon={CheckCircle2} color="text-green-600" bg="bg-green-500/5" />
      <KPIItem title={t('avg_resolution_time')} value={stats?.avgTimeStr || '---'} trend="" up={true} icon={Clock} color="text-blue-600" bg="bg-blue-500/5" />
      <KPIItem title={t('growth_rate')} value={stats?.growth || '0%'} trend="" up={stats?.isGrowthUp} icon={TrendingUp} color="text-purple-600" bg="bg-purple-500/5" />
    </div>
  );
}

function KPIItem({ title, value, trend, up, icon: Icon, color, bg }: any) {
  return (
    <Card className="border-none shadow-sm relative group overflow-hidden bg-card/80 backdrop-blur-sm transition-all hover:shadow-xl hover:-translate-y-1 rounded-md border-t-4 border-primary/20">
      <CardContent className="p-5 flex flex-col gap-4">
        <div className="flex justify-between items-start">
           <div className={cn("p-2.5 rounded-md shadow-sm transition-transform group-hover:scale-110", bg)}>
              <Icon className={cn("w-5 h-5", color)} />
           </div>
           {trend && (
             <div className="flex flex-col items-end gap-1">
                <div className={cn(
                  "flex items-center gap-0.5 text-[10px] font-black px-2 py-0.5 rounded-md",
                  up ? "bg-green-500/10 text-green-600" : "bg-destructive/10 text-destructive"
                )}>
                  {up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {trend}
                </div>
             </div>
           )}
        </div>
        
        <div className="flex flex-col gap-0.5">
           <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">{title}</span>
           <p className="text-2xl font-black tracking-tight font-mono text-foreground">{value}</p>
        </div>
      </CardContent>
      <div className={cn("absolute bottom-0 left-0 w-full h-1 opacity-40 transition-all group-hover:h-1.5", up ? "bg-green-500" : "bg-destructive")} />
    </Card>
  );
}