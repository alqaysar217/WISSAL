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
  Loader2,
  XCircle,
  ArrowRightLeft,
  Zap,
  BarChart3,
  ChevronLeft,
  ArrowDownCircle
} from 'lucide-react';
import { format, startOfMonth, eachDayOfInterval, endOfDay, isSameDay } from 'date-fns';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Complaint } from '@/lib/types/wissal';
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis, 
  YAxis, 
  CartesianGrid 
} from 'recharts';

/**
 * واجهة الموظف الفني المحدثة - تركيز على المهام المستلمة من الوردية السابقة والإنتاجية
 */
export function StaffDashboardView() {
  const { t, lang, userProfile, getDeptName } = useERP();
  const { user } = useUser();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  // 1. جلب تاريخ العمليات الشخصي
  const myHistoryQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'complaints'),
      where('involvedStaff', 'array-contains', user.uid),
      orderBy('updatedAt', 'desc'),
      limit(200)
    );
  }, [firestore, user?.uid]);

  const { data: myHistory, isLoading: isHistoryLoading } = useCollection<Complaint>(myHistoryQuery);

  // 2. جلب آخر تقرير تسليم (Handover) تم قبوله بواسطة هذا الموظف
  const lastHandoverQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'handovers'),
      where('targetStaffId', '==', user.uid),
      where('status', '==', 'ACCEPTED'),
      orderBy('createdAt', 'desc'),
      limit(1)
    );
  }, [firestore, user?.uid]);

  const { data: lastHandover, isLoading: isHandoverLoading } = useCollection(lastHandoverQuery);

  // حساب الإحصائيات الرباعية
  const stats = useMemo(() => {
    if (!myHistory || !user?.uid) return { received: 0, transferred: 0, solved: 0, rejected: 0 };
    return {
      received: myHistory.filter(c => c.assignedTo === user.uid && !['SOLVED', 'CLOSED', 'REJECTED', 'CANCELLED', 'DELETED_BY_CUSTOMER'].includes(c.status)).length,
      transferred: myHistory.filter(c => c.status === 'TRANSFERRED' && c.involvedStaff?.includes(user.uid) && c.assignedTo !== user.uid).length,
      solved: myHistory.filter(c => (c.status === 'SOLVED' || c.status === 'CLOSED') && (c.assignedTo === user.uid || c.involvedStaff?.includes(user.uid))).length,
      rejected: myHistory.filter(c => c.status === 'REJECTED' && c.involvedStaff?.includes(user.uid)).length
    };
  }, [myHistory, user?.uid]);

  // تجهيز بيانات الرسم البياني
  const chartData = useMemo(() => {
    if (!myHistory) return [];
    const start = startOfMonth(new Date());
    const end = endOfDay(new Date());
    const days = eachDayOfInterval({ start, end });
    return days.map(day => {
      const count = myHistory.filter(c => c.updatedAt && isSameDay(c.updatedAt.toDate(), day)).length;
      return { day: format(day, 'dd'), count };
    });
  }, [myHistory]);

  // تحديد مهام الوردية السابقة
  const shiftTasks = useMemo(() => {
    if (!lastHandover || lastHandover.length === 0 || !myHistory) return [];
    const handoverDoc = lastHandover[0];
    const taskIds = handoverDoc.taskIds || [];
    
    return myHistory.filter(c => 
      taskIds.includes(c.id) && 
      !['SOLVED', 'CLOSED', 'REJECTED', 'CANCELLED', 'DELETED_BY_CUSTOMER'].includes(c.status)
    );
  }, [lastHandover, myHistory]);

  if (isHistoryLoading || isHandoverLoading) {
    return (
      <div className="h-64 flex flex-col items-center justify-center gap-4 opacity-40">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-[10px] font-black uppercase tracking-widest">{isRtl ? 'جاري جلب بيانات الوردية والإنتاجية...' : 'Loading performance...'}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700 pb-10">
      {/* الترحيب */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center text-primary shrink-0 border border-primary/10">
           <UserCheck className="w-6 h-6" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-xl font-black text-foreground uppercase">
            {isRtl ? `أهلاً ${userProfile?.name?.split(' ')[0]}` : `Hello ${userProfile?.name?.split(' ')[0]}`}
          </h1>
          <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest opacity-60">
             {isRtl ? `تحليلات الوردية والأداء الشخصي` : `Shift Analytics & Performance`}
          </p>
        </div>
      </div>

      {/* الإحصائيات الأربعة */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <PersonalKPI icon={Inbox} label={isRtl ? "المستلمة" : "Received"} value={stats.received.toString()} color="text-blue-600" bg="bg-blue-500/10" />
        <PersonalKPI icon={ArrowRightLeft} label={isRtl ? "المحوّلة" : "Transferred"} value={stats.transferred.toString()} color="text-orange-500" bg="bg-orange-500/10" />
        <PersonalKPI icon={CheckCircle2} label={isRtl ? "المحلولة" : "Solved"} value={stats.solved.toString()} color="text-green-600" bg="bg-green-500/10" />
        <PersonalKPI icon={XCircle} label={isRtl ? "المرفوضة" : "Rejected"} value={stats.rejected.toString()} color="text-destructive" bg="bg-destructive/10" />
      </div>

      {/* الرسم البياني - عرض كامل */}
      <Card className="border-none shadow-sm bg-card rounded-xl border border-border/30 overflow-hidden">
        <CardHeader className="bg-muted/5 border-b p-4">
           <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" /> {isRtl ? "التقدم اليومي خلال الشهر" : "Monthly Daily Progress"}
           </CardTitle>
        </CardHeader>
        <CardContent className="pt-8">
           <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={chartData}>
                    <defs>
                       <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                       </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} dx={isRtl ? 10 : -10} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold' }} />
                    <Area type="monotone" dataKey="count" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorCount)" strokeWidth={3} />
                 </AreaChart>
              </ResponsiveContainer>
           </div>
        </CardContent>
      </Card>

      {/* مهام الوردية السابقة - عرض كامل ومختصر */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
           <h2 className="text-sm font-black uppercase flex items-center gap-2 text-foreground tracking-widest">
             <ArrowDownCircle className="w-4 h-4 text-primary" /> 
             {isRtl ? "مهام مُستلمة من الوردية السابقة" : "Tasks from Previous Shift"}
           </h2>
           {lastHandover && lastHandover.length > 0 && (
             <span className="text-[9px] font-black text-muted-foreground uppercase opacity-60">
                {isRtl ? `مُسلمة بواسطة: ${lastHandover[0].sourceStaffName}` : `By: ${lastHandover[0].sourceStaffName}`}
             </span>
           )}
        </div>

        <div className="grid grid-cols-1 gap-3">
           {shiftTasks.length > 0 ? shiftTasks.map(task => (
             <Link href={`/erp/complaints/${task.id}`} key={task.id}>
               <Card className="border shadow-sm hover:shadow-md transition-all active:scale-[0.99] group overflow-hidden bg-card border-border/30 rounded-xl">
                 <CardContent className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                       <div className="w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                         <Clock className="w-5 h-5 text-primary" />
                       </div>
                       <div className="flex flex-col gap-0.5 min-w-0">
                          <div className="flex items-center gap-2">
                             <span className="text-[12px] font-black text-primary uppercase tracking-tighter">{task.referenceNumber}</span>
                             <Badge variant="secondary" className="text-[8px] font-black uppercase py-0 px-2 h-4 rounded-sm">
                                {t(('status_' + task.status.toLowerCase()) as any)}
                             </Badge>
                          </div>
                          <h3 className="text-sm font-bold text-foreground truncate">{task.description}</h3>
                       </div>
                    </div>
                    <ChevronLeft className={cn("w-5 h-5 text-muted-foreground opacity-30 group-hover:opacity-100 transition-all", !isRtl && "rotate-180")} />
                 </CardContent>
               </Card>
             </Link>
           )) : (
             <div className="p-16 text-center bg-muted/5 rounded-2xl border-2 border-dashed border-border/50 opacity-40">
               <p className="text-[11px] font-bold uppercase tracking-widest">
                  {isRtl ? 'لا توجد مهام معلقة من الوردية السابقة.' : 'No pending tasks from previous shift.'}
               </p>
             </div>
           )}
        </div>
      </div>

      {/* نظام الورديات والمعلومات */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-none shadow-sm bg-card rounded-xl border border-border/30 overflow-hidden">
          <CardHeader className="bg-muted/5 border-b p-4">
             <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                <Timer className="w-4 h-4 text-primary" /> {isRtl ? "نظام الورديات" : "Shift Management"}
             </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
             <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl flex items-center gap-4">
                <Clock className="w-6 h-6 text-primary" />
                <div className="flex flex-col">
                   <span className="text-sm font-black">{isRtl ? "الوردية الصباحية" : "Morning Shift"}</span>
                   <span className="text-[10px] font-bold text-muted-foreground opacity-60">08:00 - 16:00</span>
                </div>
                <Badge className="mr-auto bg-green-500 text-white border-none text-[9px] font-black uppercase">{isRtl ? 'أنت مناوب' : 'Online'}</Badge>
             </div>
             <p className="text-[10px] text-muted-foreground font-medium leading-relaxed px-1">
                {isRtl ? 'يرجى إكمال "تسليم الوردية" عند نهاية فترة العمل لضمان استمرار خدمة العملاء.' : 'Please complete handover at the end of shift.'}
             </p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-card rounded-xl border border-border/30 overflow-hidden">
           <CardHeader className="bg-muted/5 border-b p-4">
              <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                 <UserCheck className="w-4 h-4" /> {isRtl ? "معدل الإنتاجية" : "Productivity Rate"}
              </CardTitle>
           </CardHeader>
           <CardContent className="p-6">
              <div className="flex items-center justify-between">
                 <div className="flex flex-col gap-1">
                    <span className="text-2xl font-black font-mono text-primary">
                      {stats.solved > 0 ? Math.round((stats.solved / (stats.solved + stats.rejected || 1)) * 100) : 0}%
                    </span>
                    <span className="text-[10px] font-black uppercase text-muted-foreground opacity-60">{isRtl ? 'مؤشر الكفاءة' : 'Efficiency Score'}</span>
                 </div>
                 <div className="h-12 w-px bg-border/50" />
                 <div className="flex flex-col gap-1 items-end">
                    <span className="text-2xl font-black font-mono">{myHistory?.length || 0}</span>
                    <span className="text-[10px] font-black uppercase text-muted-foreground opacity-60">{isRtl ? 'إجمالي العمليات' : 'Total History'}</span>
                 </div>
              </div>
           </CardContent>
        </Card>
      </div>
    </div>
  );
}

function PersonalKPI({ icon: Icon, label, value, color, bg }: any) {
  return (
    <Card className="border shadow-sm bg-card rounded-xl border-border/30 group hover:shadow-md transition-all">
       <CardContent className="p-4 flex flex-col items-center gap-2 text-center">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 shadow-sm border border-current/5", bg)}>
             <Icon className={cn("w-5 h-5", color)} />
          </div>
          <div className="flex flex-col gap-0.5">
             <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">{label}</span>
             <p className={cn("text-xl font-black tracking-tighter font-mono leading-none", color)}>{value}</p>
          </div>
       </CardContent>
    </Card>
  );
}
