'use client';

import { useERP } from '@/context/erp-context';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { 
  Inbox, 
  CheckCircle2, 
  Clock, 
  TrendingUp,
  Loader2
} from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { useMemo } from 'react';

/**
 * ملخص الـ KPIs - قراءة حقيقية من Firestore مع مراعاة صلاحيات القسم
 */
export function KPISummary() {
  const { t, isControlCenter, userDept, userProfile } = useERP();
  const firestore = useFirestore();

  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'complaints');
    if (isControlCenter && (userProfile.role === 'ADMIN' || userProfile.role === 'TOP_MANAGEMENT')) {
      return query(baseCol);
    }
    return query(baseCol, where('assignedDepartment', '==', userDept));
  }, [firestore, userProfile, isControlCenter, userDept]);

  const { data: complaints, isLoading } = useCollection(complaintsQuery);

  const stats = useMemo(() => {
    if (!complaints) return { total: 0, solved: 0, avgTime: '---', growth: '---' };
    
    const total = complaints.filter(c => c.status !== 'DELETED_BY_CUSTOMER').length;
    const solvedItems = complaints.filter(c => c.status === 'SOLVED' || c.status === 'CLOSED');
    const solved = solvedItems.length;
    
    // حساب متوسط زمن الحل
    let totalTime = 0;
    let count = 0;
    solvedItems.forEach(c => {
      if (c.createdAt && c.updatedAt) {
        const diff = c.updatedAt.toMillis() - c.createdAt.toMillis();
        if (diff > 0) {
          totalTime += diff;
          count++;
        }
      }
    });
    
    const avgHours = count > 0 ? (totalTime / count / 3600000).toFixed(1) : '---';

    return {
      total,
      solved,
      avgTime: avgHours === '---' ? '---' : `${avgHours}h`,
      growth: total > 0 ? `+${Math.round((solved / total) * 100)}%` : '0%'
    };
  }, [complaints]);

  if (isLoading) return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 opacity-50"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <KPIItem title={t('complaints_count')} value={stats.total.toLocaleString()} icon={Inbox} color="text-primary" bg="bg-primary/5" />
      <KPIItem title={t('solved_count')} value={stats.solved.toLocaleString()} icon={CheckCircle2} color="text-green-600" bg="bg-green-500/5" />
      <KPIItem title={t('avg_resolution_time')} value={stats.avgTime} icon={Clock} color="text-blue-600" bg="bg-blue-500/5" />
      <KPIItem title={t('growth_rate')} value={stats.growth} icon={TrendingUp} color="text-purple-600" bg="bg-purple-500/5" />
    </div>
  );
}

function KPIItem({ title, value, icon: Icon, color, bg }: any) {
  return (
    <Card className="border-none shadow-sm relative group overflow-hidden bg-card/80 backdrop-blur-sm transition-all hover:shadow-xl hover:-translate-y-1 rounded-md border-t-4 border-primary/20">
      <CardContent className="p-5 flex flex-col gap-4">
        <div className="flex justify-between items-start">
           <div className={cn("p-2.5 rounded-md shadow-sm transition-transform group-hover:scale-110", bg)}>
              <Icon className={cn("w-5 h-5", color)} />
           </div>
        </div>
        
        <div className="flex flex-col gap-0.5">
           <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">{title}</span>
           <p className="text-2xl font-black tracking-tight font-mono text-foreground">{value}</p>
        </div>
      </CardContent>
      <div className={cn("absolute bottom-0 left-0 w-full h-1 opacity-40 transition-all group-hover:h-1.5 bg-primary")} />
    </Card>
  );
}
