
'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  AlertTriangle, 
  Clock, 
  ShieldAlert, 
  Search,
  Timer,
  ChevronLeft,
  User,
  Zap,
  Loader2,
  Inbox,
  ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { COMPLAINT_CATEGORIES } from '@/lib/constants/categories';
import { Complaint } from '@/lib/types/wissal';
import Link from 'next/link';

export default function EscalationsHub() {
  const { t, lang, getDeptName, userProfile, normalizeDept } = useERP();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 1. جلب كافة البلاغات المفتوحة (غير المغلقة أو المحلولة)
  const openComplaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'complaints');
    
    // الأقسام الرقابية تري الكل، الموظف يرى قسمه فقط للامتثال للقواعد
    const userDept = normalizeDept(userProfile.department || '');
    const isControlCenter = 
      userProfile.role === 'ADMIN' || 
      userProfile.role === 'TOP_MANAGEMENT' || 
      userDept === 'customer_service' || 
      userDept === 'call_center';

    if (isControlCenter) return query(baseCol, where('status', 'in', ['NEW', 'IN_PROGRESS', 'IN_REVIEW', 'TRANSFERRED', 'ASSIGNED', 'PENDING_REVIEW']));
    return query(baseCol, 
      where('assignedDepartment', '==', userDept),
      where('status', 'in', ['NEW', 'IN_PROGRESS', 'IN_REVIEW', 'TRANSFERRED', 'ASSIGNED', 'PENDING_REVIEW'])
    );
  }, [firestore, userProfile, normalizeDept]);

  const { data: complaints, isLoading } = useCollection<Complaint>(openComplaintsQuery);

  // 2. محرك تحليل الـ SLA
  const processedData = useMemo(() => {
    if (!complaints) return { breached: [], atRisk: [], stats: { breachedCount: 0, atRiskCount: 0, avgDelay: 0 } };

    const now = Date.now();
    const breached: any[] = [];
    const atRisk: any[] = [];
    let totalDelayMillis = 0;

    complaints.forEach(c => {
      // البحث عن تعريف النوع لجلب ساعات الـ SLA
      const category = COMPLAINT_CATEGORIES.find(cat => cat.id === c.categoryId);
      const type = category?.types.find(t => t.id === c.typeId);
      const slaHours = type?.slaHours || 48; // الافتراضي 48 ساعة إذا لم يوجد تعريف
      const slaMillis = slaHours * 3600000;
      
      const createdAt = c.createdAt?.toMillis() || now;
      const elapsed = now - createdAt;
      const remaining = slaMillis - elapsed;
      const progress = Math.min(Math.round((elapsed / slaMillis) * 100), 100);

      const item = {
        ...c,
        progress,
        remainingHours: Math.max(Math.round(remaining / 3600000), 0),
        delayHours: Math.max(Math.round((elapsed - slaMillis) / 3600000), 0)
      };

      if (elapsed > slaMillis) {
        breached.push(item);
        totalDelayMillis += (elapsed - slaMillis);
      } else if (remaining < (6 * 3600000)) { // أقل من 6 ساعات تعتبر "تحت التهديد"
        atRisk.push(item);
      }
    });

    const avgDelay = breached.length > 0 ? (totalDelayMillis / breached.length / 3600000).toFixed(1) : 0;

    return { 
      breached: breached.sort((a, b) => b.delayHours - a.delayHours), 
      atRisk: atRisk.sort((a, b) => a.remainingHours - b.remainingHours),
      stats: {
        breachedCount: breached.length,
        atRiskCount: atRisk.length,
        avgDelay
      }
    };
  }, [complaints]);

  if (!mounted || isLoading) return (
    <div className="h-64 flex flex-col items-center justify-center gap-4 opacity-40">
       <Loader2 className="w-8 h-8 animate-spin text-primary" />
       <p className="text-[10px] font-black uppercase tracking-widest">{isRtl ? 'جاري فحص مؤشرات الـ SLA...' : 'Checking SLA Indices...'}</p>
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-700 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-destructive/10 rounded-xl flex items-center justify-center text-destructive border border-destructive/10 shadow-sm">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight uppercase leading-none mb-1">{t('escalations')}</h1>
            <p className="text-muted-foreground text-xs font-medium max-w-2xl leading-relaxed">
              {isRtl ? 'مراقبة مركزية للبلاغات المتعثرة التي تجاوزت المهلة المحددة للمعالجة (SLA)' : 'Central monitoring for tickets that exceeded processing deadlines (SLA)'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-destructive/5 border-destructive/10 shadow-none border-t-4 border-t-destructive">
          <CardContent className="p-6 flex flex-col gap-2">
             <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-destructive tracking-widest">{isRtl ? 'تجاوز الـ SLA' : 'SLA Breached'}</span>
                <AlertTriangle className="w-5 h-5 text-destructive" />
             </div>
             <p className="text-3xl font-black font-mono">{processedData.stats.breachedCount}</p>
             <p className="text-[10px] text-muted-foreground font-bold">{isRtl ? 'بلاغات متعثرة تجاوزت المهلة' : 'Delayed tickets past deadline'}</p>
          </CardContent>
        </Card>
        
        <Card className="bg-orange-500/5 border-orange-500/10 shadow-none border-t-4 border-t-orange-500">
          <CardContent className="p-6 flex flex-col gap-2">
             <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-orange-600 tracking-widest">{isRtl ? 'تحت التهديد' : 'At Risk'}</span>
                <Timer className="w-5 h-5 text-orange-500" />
             </div>
             <p className="text-3xl font-black font-mono">{processedData.stats.atRiskCount}</p>
             <p className="text-[10px] text-muted-foreground font-bold">{isRtl ? 'بلاغات متبقي لها أقل من 6 ساعات' : 'Less than 6 hours remaining'}</p>
          </CardContent>
        </Card>

        <Card className="bg-primary/5 border-primary/10 shadow-none border-t-4 border-t-primary">
          <CardContent className="p-6 flex flex-col gap-2">
             <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-primary tracking-widest">{isRtl ? 'متوسط التأخير' : 'Avg Delay'}</span>
                <Clock className="w-5 h-5 text-primary" />
             </div>
             <p className="text-3xl font-black font-mono">{processedData.stats.avgDelay} <span className="text-sm">h</span></p>
             <p className="text-[10px] text-muted-foreground font-bold">{isRtl ? 'معدل التأخير للبلاغات المتعثرة' : 'Avg delay for breached tickets'}</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-black uppercase flex items-center gap-2 text-foreground tracking-widest">
          <Zap className="w-4 h-4 text-primary" /> {isRtl ? 'قائمة البلاغات المتعثرة' : 'Breached Tickets List'}
        </h2>
        
        <div className="grid grid-cols-1 gap-4">
           {processedData.breached.length > 0 ? processedData.breached.map((c) => (
             <Link href={`/erp/complaints/${c.id}`} key={c.id}>
                <Card className="border-none shadow-sm hover:shadow-md transition-all relative overflow-hidden group bg-card border-border/50">
                    <div className={cn("absolute top-0 w-1 h-full", isRtl ? "right-0" : "left-0", "bg-destructive")} />
                    <CardContent className="p-5 flex flex-col md:flex-row items-center justify-between gap-6">
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                          <div className="w-12 h-12 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                            <AlertTriangle className="w-6 h-6" />
                          </div>
                          <div className="flex flex-col gap-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-black text-primary uppercase tracking-tighter">{c.referenceNumber}</span>
                                <Badge variant="outline" className="text-[8px] font-black border-none bg-muted uppercase px-2">{getDeptName(c.assignedDepartment || c.categoryId)}</Badge>
                            </div>
                            <h3 className="text-sm font-bold truncate pr-4">{c.customerName} - {c.description}</h3>
                          </div>
                      </div>

                      <div className="flex flex-col gap-2 min-w-[200px] w-full md:w-auto">
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{isRtl ? 'زمن التأخير' : 'Delay Time'}</span>
                            <span className="text-[10px] font-black text-destructive font-mono">+{c.delayHours} h</span>
                          </div>
                          <Progress value={100} className="h-1.5 [&>div]:bg-destructive rounded-full" />
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                          <Button variant="ghost" size="sm" className="h-10 text-[10px] font-black gap-2 hover:bg-primary/5 text-primary">
                             {isRtl ? 'فتح الملف' : 'Open Ticket'} <ArrowRight className={cn("w-3.5 h-3.5", isRtl ? "rotate-180" : "")} />
                          </Button>
                      </div>
                    </CardContent>
                </Card>
             </Link>
           )) : (
             <div className="py-20 text-center bg-card rounded-2xl border border-dashed border-border/50 opacity-40">
                <div className="flex flex-col items-center gap-3">
                   <Inbox className="w-10 h-10 text-muted-foreground" />
                   <p className="text-sm font-bold">{isRtl ? 'لا توجد بلاغات متأخرة حالياً، الأداء ممتاز.' : 'No breached tickets, excellent performance.'}</p>
                </div>
             </div>
           )}
        </div>
      </div>
      
      {/* قسم البلاغات تحت التهديد */}
      {processedData.atRisk.length > 0 && (
        <div className="space-y-4 pt-6">
          <h2 className="text-sm font-black uppercase flex items-center gap-2 text-foreground tracking-widest">
            <Timer className="w-4 h-4 text-orange-500" /> {isRtl ? 'بلاغات قاربت على الانتهاء' : 'Tickets at Risk'}
          </h2>
          <div className="grid grid-cols-1 gap-4">
             {processedData.atRisk.map((c) => (
               <Link href={`/erp/complaints/${c.id}`} key={c.id}>
                  <Card className="border-none shadow-sm hover:shadow-md transition-all relative overflow-hidden group bg-card border-border/50">
                      <div className={cn("absolute top-0 w-1 h-full", isRtl ? "right-0" : "left-0", "bg-orange-500")} />
                      <CardContent className="p-5 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                            <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center shrink-0 shadow-sm">
                              <Timer className="w-6 h-6" />
                            </div>
                            <div className="flex flex-col gap-1 min-w-0">
                              <div className="flex items-center gap-2">
                                  <span className="text-xs font-black text-primary uppercase tracking-tighter">{c.referenceNumber}</span>
                                  <Badge variant="outline" className="text-[8px] font-black border-none bg-muted uppercase px-2">{getDeptName(c.assignedDepartment || c.categoryId)}</Badge>
                              </div>
                              <h3 className="text-sm font-bold truncate pr-4">{c.customerName} - {c.description}</h3>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 min-w-[200px] w-full md:w-auto">
                            <div className="flex justify-between items-center">
                              <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{isRtl ? 'الوقت المتبقي' : 'Time Left'}</span>
                              <span className="text-[10px] font-black text-orange-600 font-mono">{c.remainingHours} h</span>
                            </div>
                            <Progress value={c.progress} className="h-1.5 [&>div]:bg-orange-500 rounded-full" />
                        </div>
                      </CardContent>
                  </Card>
               </Link>
             ))}
          </div>
        </div>
      )}
    </div>
  );
}

