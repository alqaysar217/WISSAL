
'use client';

import { useMemo } from 'react';
import { useERP } from '@/context/erp-context';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Inbox, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  Timer, 
  UserCheck,
  Zap,
  TrendingUp,
  Loader2,
  Calendar,
  Users
} from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Complaint } from '@/lib/types/wissal';

/**
 * واجهة الموظف الفني - تركيز على الإنتاجية الشخصية والمهام المباشرة
 */
export function StaffDashboardView() {
  const { t, lang, userProfile } = useERP();
  const { user } = useUser();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  // 1. جلب مهام الموظف الحالية (أول 5 مهام نشطة)
  const myTasksQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'complaints'),
      where('assignedTo', '==', user.uid),
      where('status', 'in', ['IN_PROGRESS', 'ASSIGNED', 'IN_REVIEW', 'TRANSFERRED']),
      orderBy('updatedAt', 'desc'),
      limit(5)
    );
  }, [firestore, user?.uid]);

  const { data: myTasks, isLoading: isTasksLoading } = useCollection<Complaint>(myTasksQuery);

  // 2. حساب إحصائيات الموظف الشخصية (من كافة البلاغات التي شارك فيها)
  const myHistoryQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'complaints'),
      where('involvedStaff', 'array-contains', user.uid)
    );
  }, [firestore, user?.uid]);

  const { data: myHistory } = useCollection<Complaint>(myHistoryQuery);

  const stats = useMemo(() => {
    if (!myHistory) return { active: 0, solved: 0, efficiency: 0 };
    const active = myHistory.filter(c => ['IN_PROGRESS', 'ASSIGNED', 'IN_REVIEW', 'TRANSFERRED'].includes(c.status)).length;
    const solved = myHistory.filter(c => c.status === 'SOLVED' || c.status === 'CLOSED').length;
    const total = myHistory.length;
    const efficiency = total > 0 ? Math.round((solved / total) * 100) : 0;
    return { active, solved, efficiency };
  }, [myHistory]);

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700 pb-10">
      {/* الترحيب الشخصي */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-premium-gradient flex items-center justify-center text-white shadow-xl shadow-primary/20 shrink-0">
             <UserCheck className="w-7 h-7" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">
              أهلاً {userProfile?.name?.split(' ')[0]}، يوم عمل مثمراً!
            </h1>
            <p className="text-muted-foreground text-xs font-medium">
               لديك {stats.active} مهام نشطة تتطلب اهتمامك اليوم.
            </p>
          </div>
        </div>
        <Link href="/erp/complaints/my-ops">
          <Button variant="outline" className="h-11 px-6 font-bold gap-2 border-primary/10 hover:bg-primary/5 rounded-md text-xs">
             عرض كافة مهامي <ArrowRight className={cn("w-4 h-4", isRtl ? "rotate-180" : "")} />
          </Button>
        </Link>
      </div>

      {/* بطاقات الإنجاز الشخصي */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <PersonalKPI icon={Inbox} label="بلاغاتي النشطة" value={stats.active.toString()} color="text-blue-600" bg="bg-blue-500/10" />
        <PersonalKPI icon={CheckCircle2} label="إجمالي البلاغات المحلولة" value={stats.solved.toString()} color="text-green-600" bg="bg-green-500/10" />
        <PersonalKPI icon={TrendingUp} label="مؤشر إنجازك الشخصي" value={`${stats.efficiency}%`} color="text-primary" bg="bg-primary/10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* قائمة المهام الحالية */}
        <div className="lg:col-span-2 space-y-4">
           <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <Zap className="w-4 h-4 text-orange-500" /> قائمة المهام المباشرة
              </h2>
           </div>
           
           <div className="flex flex-col gap-3">
              {isTasksLoading ? (
                <div className="p-20 flex justify-center opacity-20"><Loader2 className="animate-spin w-8 h-8" /></div>
              ) : myTasks && myTasks.length > 0 ? myTasks.map(task => (
                <Link href={`/erp/complaints/${task.id}`} key={task.id}>
                  <Card className="border-none shadow-sm hover:shadow-md transition-all active:scale-[0.99] group overflow-hidden bg-card border border-border/50">
                    <div className={cn("absolute top-0 w-1 h-full bg-primary opacity-40", isRtl ? "right-0" : "left-0")} />
                    <CardContent className="p-4 flex items-center justify-between">
                       <div className="flex items-center gap-4 flex-1 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0 group-hover:bg-primary/5 transition-colors">
                            <Clock className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
                          </div>
                          <div className="flex flex-col gap-0.5 min-w-0">
                             <div className="flex items-center gap-2">
                                <span className="text-[11px] font-black text-primary uppercase tracking-tighter">{task.referenceNumber}</span>
                                <Badge variant="secondary" className="text-[8px] font-bold uppercase py-0 px-2 h-4 rounded-sm">{t(('status_' + task.status.toLowerCase()) as any)}</Badge>
                             </div>
                             <h3 className="text-xs font-bold text-foreground truncate">{task.description}</h3>
                          </div>
                       </div>
                       <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className="text-[9px] font-mono text-muted-foreground font-bold">
                            تحديث: {task.updatedAt ? format(task.updatedAt.toDate(), 'HH:mm') : '...'}
                          </span>
                          <ArrowRight className={cn("w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-all", isRtl ? "rotate-180 translate-x-2" : "translate-x-[-8px]")} />
                       </div>
                    </CardContent>
                  </Card>
                </Link>
              )) : (
                <div className="p-20 text-center bg-muted/20 rounded-2xl border-2 border-dashed border-border/50 opacity-40">
                  <p className="text-xs font-bold">لا توجد مهام مسندة إليك حالياً. يمكنك تصفح "صندوق الشكاوى" لاستلام مهام جديدة.</p>
                </div>
              )}
           </div>
        </div>

        {/* معلومات الفريق والوردية */}
        <div className="flex flex-col gap-6">
           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
             <CardHeader className="bg-muted/10 border-b p-4">
                <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                   <Calendar className="w-4 h-4 text-primary" /> ورديتي ومهامي
                </CardTitle>
             </CardHeader>
             <CardContent className="p-4 space-y-4">
                <div className="space-y-1">
                   <p className="text-[10px] font-black text-muted-foreground uppercase">الوردية الحالية</p>
                   <div className="p-3 bg-primary/5 border border-primary/10 rounded-lg flex items-center gap-3">
                      <Timer className="w-5 h-5 text-primary" />
                      <span className="text-sm font-black">الوردية الصباحية</span>
                      <span className="text-[10px] font-mono font-bold opacity-50 ml-auto">08:00 - 16:00</span>
                   </div>
                </div>
                
                <div className="p-4 bg-orange-500/5 border border-orange-500/10 rounded-lg flex gap-3 items-start">
                   <Timer className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                   <p className="text-[10px] font-medium text-orange-900 leading-relaxed">
                      تذكير: يرجى استكمال كافة المهام العاجلة أو "تسليم الوردية" قبل انتهاء فترة عملك لضمان عدم تأخر حل بلاغات العملاء.
                   </p>
                </div>
             </CardContent>
           </Card>

           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
             <CardHeader className="bg-muted/10 border-b p-4">
                <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-green-600">
                   <Users className="w-4 h-4" /> الفريق المناوب معك
                </CardTitle>
             </CardHeader>
             <CardContent className="p-4 space-y-3">
                <p className="text-[9px] font-bold text-muted-foreground">زملاء من نفس القسم (قيد الاتصال):</p>
                <div className="flex flex-col gap-2">
                   <div className="flex items-center gap-3 p-2 hover:bg-muted/30 rounded-md transition-colors">
                      <div className="w-8 h-8 rounded-full bg-green-500/10 text-green-600 flex items-center justify-center font-black text-[10px]">S</div>
                      <span className="text-[11px] font-bold">سارة باوزير</span>
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full ml-auto animate-pulse" />
                   </div>
                   <div className="flex items-center gap-3 p-2 hover:bg-muted/30 rounded-md transition-colors">
                      <div className="w-8 h-8 rounded-full bg-green-500/10 text-green-600 flex items-center justify-center font-black text-[10px]">A</div>
                      <span className="text-[11px] font-bold">أحمد الكثيري</span>
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full ml-auto animate-pulse" />
                   </div>
                </div>
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}

function PersonalKPI({ icon: Icon, label, value, color, bg }: any) {
  return (
    <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 group hover:shadow-md transition-all">
       <CardContent className="p-5 flex items-center gap-5">
          <div className={cn("w-14 h-14 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110", bg)}>
             <Icon className={cn("w-7 h-7", color)} />
          </div>
          <div className="flex flex-col gap-0.5">
             <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{label}</span>
             <p className="text-2xl font-black tracking-tight font-mono">{value}</p>
          </div>
       </CardContent>
    </Card>
  );
}
