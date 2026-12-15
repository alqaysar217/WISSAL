'use client';

import { useERP } from '@/context/erp-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Inbox, 
  CheckCircle2, 
  Clock, 
  Timer, 
  UserCheck,
  XCircle,
  ArrowRightLeft,
  BarChart3,
  ChevronLeft,
  ArrowDownCircle
} from 'lucide-react';
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis, 
  YAxis, 
  CartesianGrid 
} from 'recharts';
import Link from 'next/link';
import { cn } from '@/lib/utils';

/**
 * بيانات تجريبية لواجهة الموظف الفني
 */
const MOCK_PERSONAL_CHART = [
  { day: '01', count: 4 }, { day: '05', count: 8 }, { day: '10', count: 5 },
  { day: '15', count: 12 }, { day: '20', count: 9 }, { day: '25', count: 15 },
  { day: '30', count: 11 }
];

const MOCK_SHIFT_TASKS = [
  { id: 'c1', referenceNumber: 'WD-2026-0342', status: 'IN_PROGRESS', description: 'اعتراض على عملية سحب دولية' },
  { id: 'c2', referenceNumber: 'WD-2026-0355', status: 'NEW', description: 'تعديل بيانات الحساب الجاري' },
];

export function StaffDashboardView() {
  const { t, lang, userProfile } = useERP();
  const isRtl = lang === 'ar';

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700 pb-10">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center text-primary shrink-0 border border-primary/10 shadow-sm">
           <UserCheck className="w-6 h-6" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-xl font-black text-foreground uppercase">
            {isRtl ? `أهلاً ${userProfile?.name?.split(' ')[0] || 'عبير'}` : `Hello ${userProfile?.name?.split(' ')[0] || 'Abeer'}`}
          </h1>
          <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest opacity-60">
             {isRtl ? `تحليلات الوردية والأداء الشخصي` : `Shift Analytics & Performance`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <PersonalKPI icon={Inbox} label="المستلمة" value="14" color="text-blue-600" bg="bg-blue-500/10" />
        <PersonalKPI icon={ArrowRightLeft} label="المحوّلة" value="5" color="text-orange-500" bg="bg-orange-500/10" />
        <PersonalKPI icon={CheckCircle2} label="المحلولة" value="86" color="text-green-600" bg="bg-green-500/10" />
        <PersonalKPI icon={XCircle} label="المرفوضة" value="2" color="text-destructive" bg="bg-destructive/10" />
      </div>

      <Card className="border-none shadow-sm bg-card rounded-xl border border-border/30 overflow-hidden">
        <CardHeader className="bg-muted/5 border-b p-4">
           <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" /> {isRtl ? "التقدم اليومي خلال الشهر" : "Monthly Daily Progress"}
           </CardTitle>
        </CardHeader>
        <CardContent className="pt-8">
           <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={MOCK_PERSONAL_CHART}>
                    <defs>
                       <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                       </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeights: 700}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeights: 700}} dx={isRtl ? 10 : -10} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold' }} />
                    <Area type="monotone" dataKey="count" name="العمليات" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorCount)" strokeWidth={3} />
                 </AreaChart>
              </ResponsiveContainer>
           </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
           <h2 className="text-sm font-black uppercase flex items-center gap-2 text-foreground tracking-widest">
             <ArrowDownCircle className="w-4 h-4 text-primary" /> 
             {isRtl ? "مهام مُستلمة من الوردية السابقة" : "Tasks from Previous Shift"}
           </h2>
        </div>

        <div className="grid grid-cols-1 gap-3">
           {MOCK_SHIFT_TASKS.map(task => (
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
           ))}
        </div>
      </div>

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
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-card rounded-xl border border-border/30 overflow-hidden">
           <CardHeader className="bg-muted/5 border-b p-4">
              <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                 <UserCheck className="w-4 h-4" /> {isRtl ? "مؤشر الكفاءة الشخصي" : "Productivity Rate"}
              </CardTitle>
           </CardHeader>
           <CardContent className="p-6">
              <div className="flex items-center justify-between">
                 <div className="flex flex-col gap-1">
                    <span className="text-2xl font-black font-mono text-primary">94%</span>
                    <span className="text-[10px] font-black uppercase text-muted-foreground opacity-60">{isRtl ? 'مؤشر الكفاءة' : 'Efficiency Score'}</span>
                 </div>
                 <div className="h-12 w-px bg-border/50" />
                 <div className="flex flex-col gap-1 items-end">
                    <span className="text-2xl font-black font-mono">142</span>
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
    <Card className="border shadow-sm bg-card rounded-xl border-border/30 group hover:shadow-md transition-all overflow-hidden">
       <CardContent className="p-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 shadow-sm border border-current/5", bg)}>
               <Icon className={cn("w-4.5 h-4.5", color)} />
            </div>
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60 truncate">
              {label}
            </span>
          </div>
          <p className={cn("text-lg font-black tracking-tighter font-mono leading-none shrink-0", color)}>
            {value}
          </p>
       </CardContent>
    </Card>
  );
}
