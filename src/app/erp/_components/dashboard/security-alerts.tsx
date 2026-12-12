'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, limit } from 'firebase/firestore';
import { Complaint } from '@/lib/types/wissal';
import { formatDistanceToNow } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function SecurityAlerts() {
  const { t, lang, userProfile, normalizeDept } = useERP();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);
  const isRtl = lang === 'ar';

  useEffect(() => {
    setMounted(true);
  }, []);

  // جلب البلاغات الحرجة الحقيقية للقسم
  // تم تصحيح الاستعلام: لا يمكن الجمع بين 'in' و 'not-in' في استعلام واحد في Firestore
  // سنقوم بالفلترة حسب الأولوية برمجياً والفلترة حسب الحالة في الذاكرة
  const criticalQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const dept = normalizeDept(userProfile.department || '');
    return query(
      collection(firestore, 'complaints'),
      where('assignedDepartment', '==', dept),
      where('priority', 'in', ['CRITICAL', 'HIGH']),
      orderBy('createdAt', 'desc'),
      limit(20) // جلب كمية كافية لفلترتها في الذاكرة
    );
  }, [firestore, userProfile, normalizeDept]);

  const { data: rawAlerts, isLoading } = useCollection<Complaint>(criticalQuery);

  // تصفية البلاغات النشطة فقط (غير المغلقة أو المحلولة) في الذاكرة
  const alerts = useMemo(() => {
    if (!rawAlerts) return [];
    const activeStatuses = ['NEW', 'IN_PROGRESS', 'IN_REVIEW', 'TRANSFERRED', 'ASSIGNED', 'PENDING_REVIEW'];
    return rawAlerts
      .filter(item => activeStatuses.includes(item.status))
      .slice(0, 5); // عرض أول 5 بلاغات فقط
  }, [rawAlerts]);

  if (!mounted) return null;

  return (
    <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
      <CardHeader className="pb-3 border-b border-border/30 bg-destructive/5">
        <CardTitle className="text-[10px] font-black flex items-center gap-2 uppercase tracking-widest text-destructive">
          <AlertCircle className="w-4 h-4" /> {t('urgent_security_alerts')}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="p-10 flex justify-center opacity-20"><Loader2 className="animate-spin" /></div>
        ) : alerts && alerts.length > 0 ? (
          alerts.map((item) => (
            <Link href={`/erp/complaints/${item.id}`} key={item.id}>
              <div className="p-3 border-b border-border/30 last:border-0 hover:bg-destructive/[0.02] transition-colors cursor-pointer group">
                <div className="flex justify-between items-start mb-1">
                  <span className="text-[10px] font-black text-primary uppercase tracking-tighter">{item.referenceNumber}</span>
                  <span className="text-[8px] text-muted-foreground font-bold uppercase">
                    {item.createdAt ? formatDistanceToNow(item.createdAt.toDate(), { addSuffix: true, locale: isRtl ? ar : enUS }) : ''}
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
          ))
        ) : (
          <div className="p-10 text-center opacity-30 italic text-[10px] font-bold">
            {isRtl ? 'لا توجد بلاغات عاجلة حالياً' : 'No urgent alerts currently'}
          </div>
        )}
        
        {alerts && alerts.length > 0 && (
          <Link href="/erp/escalations">
            <Button variant="ghost" className="w-full h-10 text-[9px] font-black text-primary rounded-t-none border-t border-border/30 hover:bg-primary/5 uppercase tracking-widest">
              {t('handle_critical')} <ArrowRight className={cn("w-3 h-3 ml-2", isRtl ? "rotate-180" : "")} />
            </Button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
