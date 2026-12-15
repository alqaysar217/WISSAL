'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, limit } from 'firebase/firestore';
import { useMemo } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';

/**
 * تنبيهات أمنية حقيقية من Firestore (البلاغات الحرجة)
 */
export function SecurityAlerts() {
  const { t, lang, isControlCenter, userDept, userProfile } = useERP();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  const alertsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'complaints');
    const q = query(
      baseCol, 
      where('priority', 'in', ['CRITICAL', 'HIGH']), 
      where('status', 'in', ['NEW', 'IN_PROGRESS', 'TRANSFERRED']),
      orderBy('updatedAt', 'desc'),
      limit(5)
    );
    return q;
  }, [firestore, userProfile]);

  const { data: alerts, isLoading } = useCollection(alertsQuery);

  const filteredAlerts = useMemo(() => {
    if (!alerts) return [];
    if (isControlCenter && (userProfile?.role === 'ADMIN' || userProfile?.role === 'TOP_MANAGEMENT')) {
      return alerts;
    }
    return alerts.filter(a => a.assignedDepartment === userDept);
  }, [alerts, isControlCenter, userDept, userProfile]);

  if (isLoading) return <div className="p-10 text-center opacity-20"><Loader2 className="animate-spin mx-auto" /></div>;

  return (
    <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
      <CardHeader className="pb-3 border-b border-border/30 bg-destructive/5">
        <CardTitle className="text-[10px] font-black flex items-center gap-2 uppercase tracking-widest text-destructive">
          <AlertCircle className="w-4 h-4" /> {t('urgent_security_alerts')}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {filteredAlerts.length > 0 ? filteredAlerts.map((item) => (
          <Link href={`/erp/complaints/${item.id}`} key={item.id}>
            <div className="p-3 border-b border-border/30 last:border-0 hover:bg-destructive/[0.02] transition-colors cursor-pointer group">
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] font-black text-primary uppercase tracking-tighter">{item.referenceNumber}</span>
                <span className="text-[8px] text-muted-foreground font-bold uppercase">
                  {item.updatedAt ? formatDistanceToNow(item.updatedAt.toDate(), { locale: isRtl ? ar : enUS, addSuffix: true }) : ''}
                </span>
              </div>
              <p className="text-[11px] font-black text-foreground line-clamp-1 group-hover:text-destructive transition-colors">
                {item.description}
              </p>
              <div className="flex items-center justify-between mt-1">
                 <p className="text-[9px] text-muted-foreground font-medium">{item.customerName}</p>
                 <div className={cn(
                   "px-1.5 py-0.5 rounded text-[7px] font-black uppercase",
                   item.priority === 'CRITICAL' ? "bg-destructive text-white" : "bg-orange-500 text-white"
                 )}>
                   {t(item.priority.toLowerCase() as any)}
                 </div>
              </div>
            </div>
          </Link>
        )) : (
          <div className="p-8 text-center opacity-30 italic text-[10px] font-bold">
            {isRtl ? 'لا توجد بلاغات طارئة حالياً' : 'No urgent tickets found'}
          </div>
        )}
        
        <Link href="/erp/escalations">
          <Button variant="ghost" className="w-full h-10 text-[9px] font-black text-primary rounded-t-none border-t border-border/30 hover:bg-primary/5 uppercase tracking-widest">
            {t('handle_critical')} <ArrowRight className={cn("w-3 h-3 ml-2", isRtl ? "rotate-180" : "")} />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
