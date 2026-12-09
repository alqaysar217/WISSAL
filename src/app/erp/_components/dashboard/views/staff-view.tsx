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
  TrendingUp,
  Loader2,
  Calendar,
  XCircle,
  ArrowRightLeft,
  Zap,
  BarChart3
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
 * واجهة الموظف الفني المحدثة - تركيز على الإحصائيات الأربع والتقدم الشهري
 */
export function StaffDashboardView() {
  const { t, lang, userProfile } = useERP();
  const { user } = useUser();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  // 1. جلب تاريخ العمليات الكامل للموظف للحسابات الإحصائية
  const myHistoryQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'complaints'),
      where('involvedStaff', 'array-contains', user.uid),
      orderBy('updatedAt', 'desc'),
      limit(100)
    );
  }, [firestore, user?.uid]);

  const { data: myHistory, isLoading: isHistoryLoading } = useCollection<Complaint>(myHistoryQuery);

  // 2. تحليل الإحصائيات الأربع (المستلمة، المحولة، المحلولة، المرفوضة)
  const stats = useMemo(() => {
    if (!myHistory || !user?.uid) return { received: 0, transferred: 0, solved: 0, rejected: 0 };
    
    return {
      received: myHistory.filter(c => c.assignedTo === user.uid && !['SOLVED', 'CLOSED', 'REJECTED', 'CANCELLED'].includes(c.status)).length,
      transferred: myHistory.filter(c => c.status === 'TRANSFERRED' && c.assignedTo !== user.uid).length,
      solved: myHistory.filter(c => c.status === 'SOLVED' || c.status === 'CLOSED').length,
      rejected: myHistory.filter(c => c.status === 'REJECTED').length
    };
  }, [myHistory, user?.uid]);

  // 3. محرك الرسم البياني الشهري (التقدم اليومي في الحل)
  const chartData = useMemo(() => {
    if (!myHistory) return [];
    
    const start = startOfMonth(new Date());
    const end = endOfDay(new Date());
    const days = eachDayOfInterval({ start, end });

    return days.map(day => {
      const solvedThatDay = myHistory.filter(c => {
        if (!c.updatedAt || (c.status !== 'SOLVED' && c.status !== 'CLOSED')) return false;
        return isSameDay(c.updatedAt.toDate(), day);
      }).length;

      return {
        day: format(day, 'dd'),
        count: solvedThatDay
      };
    });
  }, [myHistory]);

  // 4. استخراج المهام العاجلة (مختصرة)
  const immediateTasks = useMemo(() => {
    if (!myHistory || !user?.uid) return [];
    return myHistory
      .filter(c => c.assignedTo === user.uid && !['SOLVED', 'CLOSED', 'REJECTED', 'CANCELLED'].includes(c.status))
      .slice(0, 4);
  }, [myHistory, user?.uid]);

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700 pb-10">
      {/* الترحيب */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-premium-gradient flex items-center justify-center text-white shadow-xl shadow-primary/20 shrink-0">
             <UserCheck className="w-7 h-7" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">
              {isRtl ? `أهلاً ${userProfile?.name?.split(' ')[0]}، يوم عمل مثمراً!` : `Hello ${userProfile?.name?.split(' ')[0]}, productive day!`}
            </h1>
            <p className="text-muted-foreground text-xs font-medium opacity-70 uppercase tracking-widest">
               {isRtl ? `إحصائيات الأداء والمتابعة اللحظية` : `Performance stats & real-time tracking`}
            </p>
          </div>
        </div>
        <Link href="/erp/complaints/my-ops">
          <Button variant="outline" className="h-11 px-6 font-bold gap-2 border-primary/10 hover:bg-primary/5 rounded-md text-xs">
             {isRtl ? 'عرض كافة العمليات' : 'View all my ops'} <ArrowRight className={cn("w-4 h-4", isRtl ? "rotate-180" : "")} />
          </Button>
        </Link>
      </div>

      {/* المؤشرات الأربعة */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <PersonalKPI icon={Inbox} label={isRtl ? "المستلمة" : "Received"} value={stats.received.toString()} color="text-blue-600" bg="bg-blue-500/10" />
        <PersonalKPI icon={ArrowRightLeft} label={isRtl ? "المحوّلة" : "Transferred"} value={stats.transferred.toString()} color="text-orange-500" bg="bg-orange-500/10" />
        <PersonalKPI icon={CheckCircle2} label={isRtl ? "المحلولة" : "Solved"} value={stats.solved.toString()} color="text-green-600" bg="bg-green-500/10" />
        <PersonalKPI icon={XCircle} label={isRtl ? "المرفوضة" : "Rejected"} value={stats.rejected.toString()} color="text-destructive" bg="bg-destructive/10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* الرسم البياني الشهري */}
        <div className="lg:col-span-2 space-y-6">
           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
             <CardHeader className="bg-muted/10 border-b p-4">
                <div className="flex justify-between items-center">
                   <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-primary" /> {isRtl ? "تقدمك اليومي (هذا الشهر)" : "Monthly Daily Progress"}
                   </CardTitle>
                   <span className="text-[9px] font-black text-muted-foreground uppercase opacity-60">{isRtl ? "إجمالي البلاغات المحلولة" : "Total Solved Daily"}</span>
                </div>
             </CardHeader>
             <CardContent className="pt-8">
                <div className="h-[280px] w-full">
                   {isHistoryLoading ? (
                     <div className="h-full flex items-center justify-center opacity-20"><Loader2 className="animate-spin" /></div>
                   ) : (
                     <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                           <defs>
                              <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                 <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.15}/>
                                 <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                              </linearGradient>
                           </defs>
                           <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                           <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} dy={10} />
                           <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} dx={isRtl ? 10 : -10} />
                           <Tooltip 
                             contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold' }} 
                           />
                           <Area type="monotone" dataKey="count" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorCount)" strokeWidth={3} />
                        </AreaChart>
                     </ResponsiveContainer>
                   )}
                </div>
             </CardContent>
           </Card>

           {/* قائمة الوردية المختصرة */}
           <div className="space-y-4">
              <h2 className="text-sm font-black uppercase flex items-center gap-2 text-foreground tracking-widest px-1">
                <Zap className="w-4 h-4 text-orange-500" /> {isRtl ? "مهام الوردية المباشرة" : "Immediate Shift Tasks"}
              </h2>
              <div className="flex flex-col gap-3">
                 {isHistoryLoading ? (
                   <div className="p-10 flex justify-center opacity-20"><Loader2 className="animate-spin w-8 h-8" /></div>
                 ) : immediateTasks.length > 0 ? immediateTasks.map(task => (
                   <Link href={`/erp/complaints/${task.id}`} key={task.id}>
                     <Card className="border-none shadow-sm hover:shadow-md transition-all active:scale-[0.99] group overflow-hidden bg-card border border-border/50">
                       <div className={cn("absolute top-0 w-1 h-full bg-primary opacity-40", isRtl ? "right-0" : "left-0")} />
                       <CardContent className="p-3.5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                             <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0 group-hover:bg-primary/5 transition-colors">
                               <Clock className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                             </div>
                             <div className="flex flex-col gap-0.5 min-w-0">
                                <div className="flex items-center gap-2">
                                   <span className="text-[11px] font-black text-primary uppercase tracking-tighter">{task.referenceNumber}</span>
                                   <Badge variant="secondary" className="text-[8px] font-black uppercase py-0 px-2 h-4 rounded-sm">{t(('status_' + task.status.toLowerCase()) as any)}</Badge>
                                </div>
                                <h3 className="text-xs font-bold text-foreground truncate">{task.description}</h3>
                             </div>
                          </div>
                          <ArrowRight className={cn("w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-all", isRtl ? "rotate-180 translate-x-2" : "translate-x-[-8px]")} />
                       </CardContent>
                     </Card>
                   </Link>
                 )) : (
                   <div className="p-12 text-center bg-muted/10 rounded-2xl border-2 border-dashed border-border/50 opacity-40">
                     <p className="text-xs font-bold">{isRtl ? 'لا توجد مهام مسندة إليك حالياً.' : 'No tasks assigned to you.'}</p>
                   </div>
                 )}
              </div>
           </div>
        </div>

        {/* القسم الجانبي (الوردية والفريق) */}
        <div className="flex flex-col gap-6">
           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
             <CardHeader className="bg-muted/10 border-b p-4">
                <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                   <Calendar className="w-4 h-4 text-primary" /> {isRtl ? "نظام الورديات" : "Shift System"}
                </CardTitle>
             </CardHeader>
             <CardContent className="p-4 space-y-4">
                <div className="space-y-1">
                   <p className="text-[10px] font-black text-muted-foreground uppercase">{isRtl ? "فترة عملك الحالية" : "Current Shift"}</p>
                   <div className="p-3 bg-primary/5 border border-primary/10 rounded-lg flex items-center gap-3">
                      <Timer className="w-5 h-5 text-primary" />
                      <span className="text-sm font-black">{isRtl ? "الوردية الصباحية" : "Morning Shift"}</span>
                      <span className="text-[10px] font-mono font-bold opacity-50 ml-auto text-primary">08:00 - 16:00</span>
                   </div>
                </div>
                
                <div className="p-4 bg-orange-500/5 border border-orange-500/10 rounded-lg flex gap-3 items-start shadow-inner">
                   <Zap className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                   <p className="text-[10px] font-bold text-orange-900 leading-relaxed">
                      {isRtl 
                        ? 'يرجى مراجعة قائمة "المهام المباشرة" باستمرار لضمان حل البلاغات المسندة إليك ضمن المهلة المحددة.'
                        : 'Please check your "Immediate Tasks" regularly to ensure resolutions within SLA deadlines.'}
                   </p>
                </div>
             </CardContent>
           </Card>

           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
              <CardHeader className="bg-muted/10 border-b p-4">
                 <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-green-600">
                    <TrendingUp className="w-4 h-4" /> {isRtl ? "ملخص الإنتاجية" : "Productivity Summary"}
                 </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                 <div className="flex justify-between items-center bg-muted/20 p-2.5 rounded-lg border border-border/30">
                    <span className="text-[10px] font-black uppercase text-muted-foreground">{isRtl ? "مؤشر الإنجاز" : "Efficiency"}</span>
                    <span className="text-xs font-black text-green-600">{stats.solved > 0 ? Math.round((stats.solved / (stats.solved + stats.rejected || 1)) * 100) : 0}%</span>
                 </div>
                 <div className="flex justify-between items-center bg-muted/20 p-2.5 rounded-lg border border-border/30">
                    <span className="text-[10px] font-black uppercase text-muted-foreground">{isRtl ? "إجمالي التفاعل" : "Total Interactions"}</span>
                    <span className="text-xs font-black text-primary">{myHistory?.length || 0}</span>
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
       <CardContent className="p-4 flex flex-col items-center gap-2 text-center">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110", bg)}>
             <Icon className={cn("w-5 h-5", color)} />
          </div>
          <div className="flex flex-col gap-0.5">
             <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{label}</span>
             <p className={cn("text-xl font-black tracking-tighter font-mono leading-none", color)}>{value}</p>
          </div>
       </CardContent>
    </Card>
  );
}
