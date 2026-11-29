
'use client';

import { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  Clock, 
  ShieldAlert, 
  ArrowUpRight, 
  Search,
  Timer,
  ChevronLeft,
  User,
  Zap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

const breachedComplaints = [
  { id: '1', ref: 'WD-2023-8842', type: 'احتيال مالي', delay: '١٢ ساعة', dept: 'Security', priority: 'CRITICAL', status: 'OVERDUE' },
  { id: '2', ref: 'WD-2023-9110', type: 'مشكلة رصيد', delay: '٤ ساعات', dept: 'Accounts', priority: 'HIGH', status: 'BREACH_RISK' },
];

export default function EscalationsHub() {
  const { t, lang } = useERP();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-destructive/10 rounded-xl flex items-center justify-center text-destructive border border-destructive/10">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('escalations')}</h1>
            <p className="text-muted-foreground text-xs font-medium">مراقبة البلاغات التي تجاوزت الـ SLA وتحتاج تدخل الإدارة فوراً</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-destructive/5 border-destructive/10 shadow-none">
          <CardContent className="p-6 flex flex-col gap-2">
             <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-destructive tracking-widest">تجاوز الـ SLA</span>
                <AlertTriangle className="w-5 h-5 text-destructive" />
             </div>
             <p className="text-3xl font-black">١٢</p>
             <p className="text-[10px] text-muted-foreground font-bold">بلاغات متعثرة تجاوزت المهلة المحددة</p>
          </CardContent>
        </Card>
        <Card className="bg-orange-500/5 border-orange-500/10 shadow-none">
          <CardContent className="p-6 flex flex-col gap-2">
             <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-orange-600 tracking-widest">تحت التهديد</span>
                <Timer className="w-5 h-5 text-orange-500" />
             </div>
             <p className="text-3xl font-black">٨</p>
             <p className="text-[10px] text-muted-foreground font-bold">بلاغات متبقي لها أقل من ساعة واحدة</p>
          </CardContent>
        </Card>
        <Card className="bg-primary/5 border-primary/10 shadow-none">
          <CardContent className="p-6 flex flex-col gap-2">
             <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-primary tracking-widest">متوسط التأخير</span>
                <Clock className="w-5 h-5 text-primary" />
             </div>
             <p className="text-3xl font-black">٣.٥ س</p>
             <p className="text-[10px] text-muted-foreground font-bold">معدل التأخير في الاستجابة هذا الأسبوع</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-black uppercase flex items-center gap-2 text-foreground">
          <Zap className="w-4 h-4 text-primary" /> قائمة البلاغات الحرجة والمتأخرة
        </h2>
        
        <div className="grid grid-cols-1 gap-4">
           {breachedComplaints.map((c) => (
             <Card key={c.id} className="border-none shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
                <div className={cn("absolute top-0 right-0 w-1 h-full", c.status === 'OVERDUE' ? 'bg-destructive' : 'bg-orange-500')} />
                <CardContent className="p-5 flex flex-col md:flex-row items-center justify-between gap-6">
                   <div className="flex items-center gap-4 flex-1">
                      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm", c.status === 'OVERDUE' ? 'bg-destructive/10 text-destructive' : 'bg-orange-500/10 text-orange-600')}>
                         <AlertTriangle className="w-6 h-6" />
                      </div>
                      <div className="flex flex-col gap-1">
                         <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-primary uppercase">{c.ref}</span>
                            <Badge variant="outline" className="text-[9px] font-black border-none bg-muted">{c.dept}</Badge>
                         </div>
                         <h3 className="text-sm font-bold">{c.type}</h3>
                      </div>
                   </div>

                   <div className="flex flex-col gap-2 min-w-[200px]">
                      <div className="flex justify-between items-center">
                         <span className="text-[10px] font-black text-muted-foreground uppercase">{c.status === 'OVERDUE' ? 'زمن التأخير' : 'الوقت المتبقي'}</span>
                         <span className={cn("text-[10px] font-black", c.status === 'OVERDUE' ? 'text-destructive' : 'text-orange-600')}>{c.delay}</span>
                      </div>
                      <Progress value={c.status === 'OVERDUE' ? 100 : 85} className={cn("h-1.5", c.status === 'OVERDUE' ? "[&>div]:bg-destructive" : "[&>div]:bg-orange-500")} />
                   </div>

                   <div className="flex items-center gap-2">
                      <Button variant="outline" className="h-10 text-[10px] font-black gap-2 border-primary/10">
                         <User className="w-3.5 h-3.5" /> إعادة إسناد
                      </Button>
                      <Button className="h-10 bg-premium-gradient border-none text-[10px] font-black shadow-lg shadow-primary/20">
                         معالجة فورية
                      </Button>
                   </div>
                </CardContent>
             </Card>
           ))}
        </div>
      </div>
    </div>
  );
}
