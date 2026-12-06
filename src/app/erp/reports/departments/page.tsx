'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Building2, 
  Clock, 
  AlertTriangle, 
  BarChart3, 
  TrendingDown, 
  Users, 
  CheckCircle2, 
  ArrowRightLeft, 
  Filter, 
  Download, 
  Zap, 
  LayoutGrid,
  Calendar,
  Loader2,
  ChevronDown,
  Search,
  Check
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { 
  Bar, 
  BarChart, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { COMPLAINT_CATEGORIES } from '@/lib/constants/categories';
import { Complaint } from '@/lib/types/wissal';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

export default function DepartmentEfficiencyReport() {
  const { t, lang, normalizeDept, getDeptName, userProfile } = useERP();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);
  const isRtl = lang === 'ar';

  // Filter States
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    setMounted(true);
  }, []);

  // 1. Fetch Real Data with proper filtering based on role to avoid Permission Denied
  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'complaints');
    const userDept = normalizeDept(userProfile.department || '');
    const isControlCenter = userProfile.role === 'ADMIN' || userProfile.role === 'TOP_MANAGEMENT' || userDept === 'customer_service' || userDept === 'call_center' || !!userProfile.isDeveloper;

    if (isControlCenter) return query(baseCol);
    return query(baseCol, where('assignedDepartment', '==', userDept));
  }, [firestore, userProfile, normalizeDept]);

  const { data: complaints, isLoading: isComplaintsLoading } = useCollection<Complaint>(complaintsQuery);

  // 2. Real-time Aggregation Logic by Department
  const deptData = useMemo(() => {
    if (!complaints) return [];

    // Filter complaints by date and status if selected
    const filteredComplaints = complaints.filter(c => {
      // Exclude deleted items
      if (c.status === 'DELETED_BY_CUSTOMER') return false;

      const itemDate = c.createdAt?.toDate();
      const itemDateStr = itemDate ? itemDate.toISOString().split('T')[0] : '';
      
      const matchesFrom = !dateFrom || itemDateStr >= dateFrom;
      const matchesTo = !dateTo || itemDateStr <= dateTo;
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      
      return matchesFrom && matchesTo && matchesStatus;
    });

    // We aggregate data for each category defined in our system
    return COMPLAINT_CATEGORIES.map(cat => {
      const deptComplaints = filteredComplaints.filter(c => normalizeDept(c.assignedDepartment || c.categoryId) === normalizeDept(cat.id));
      
      const total = deptComplaints.length;
      const solvedItems = deptComplaints.filter(c => c.status === 'SOLVED' || c.status === 'CLOSED');
      const solved = solvedItems.length;
      
      let totalResTime = 0;
      let solvedWithTimestamps = 0;

      solvedItems.forEach(c => {
        if (c.createdAt && c.updatedAt) {
          const diff = c.updatedAt.toMillis() - c.createdAt.toMillis();
          if (diff > 0) {
            totalResTime += diff;
            solvedWithTimestamps++;
          }
        }
      });

      const avgHours = solvedWithTimestamps > 0 ? (totalResTime / solvedWithTimestamps / 3600000) : 0;
      const avgTimeStr = avgHours === 0 ? '---' : avgHours < 1 ? (avgHours * 60).toFixed(0) + 'm' : avgHours.toFixed(1) + 'h';
      
      const efficiency = total > 0 ? Math.round((solved / total) * 100) : 0;

      // Color mapping based on category
      const colors: Record<string, string> = {
        'bank-accounts': '#8b5cf6',
        'banking-app': '#ef4444',
        'bindowal-pay': '#f59e0b',
        'transfers': '#10b981',
        'bank-cards': '#f59e0b',
        'security-privacy': '#06b6d4',
        'customer_service': '#3b82f6',
        'general-inquiry': '#64748b'
      };

      return {
        id: cat.id,
        total,
        handled: solved,
        avgTime: avgTimeStr,
        efficiency,
        color: colors[cat.id] || '#6366f1'
      };
    }).sort((a, b) => b.total - a.total);
  }, [complaints, dateFrom, dateTo, statusFilter, normalizeDept]);

  const handleExport = () => {
    if (deptData.length === 0) return;
    const headers = isRtl 
      ? "القسم,إجمالي البلاغات,المحلولة,متوسط زمن الحل,الكفاءة\n"
      : "Department,Total,Solved,Avg Res Time,Efficiency\n";
    
    const rows = deptData.map(d => 
      `"${getDeptName(d.id)}",${d.total},${d.handled},"${d.avgTime}",${d.efficiency}%`
    ).join("\n");

    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `dept_efficiency_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  if (!mounted || isComplaintsLoading) return (
    <div className="h-64 flex flex-col items-center justify-center gap-4 opacity-40">
       <Loader2 className="w-8 h-8 animate-spin text-primary" />
       <p className="text-[10px] font-black uppercase tracking-widest">{isRtl ? 'جاري تحليل كفاءة الأقسام...' : 'Analyzing Dept Efficiency...'}</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-10">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm transition-colors">
            <LayoutGrid className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">{t('dept_performance')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{t('dept_performance_desc')}</p>
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Button onClick={handleExport} className="flex-1 md:flex-none bg-premium-gradient border-none font-black gap-2 h-11 px-8 shadow-xl shadow-primary/20 text-white rounded-md text-xs active:scale-95 transition-all">
            <Download className="w-4 h-4" /> {t('export')}
          </Button>
        </div>
      </div>

      {/* 1. Department Breakdown Grid (Only show depts with activity) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {deptData.filter(d => d.total > 0).map((dept, i) => (
          <Card key={i} className="border-none shadow-sm overflow-hidden bg-card hover:shadow-md transition-all rounded-xl border border-border/50">
            <div className="h-1.5 w-full" style={{ backgroundColor: dept.color }} />
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start">
                 <CardTitle className="text-sm font-black uppercase tracking-tight truncate ml-2">{getDeptName(dept.id)}</CardTitle>
                 <Badge variant="outline" className="text-[9px] font-black uppercase font-mono border-muted-foreground/20 rounded-md">{dept.avgTime}</Badge>
              </div>
              <CardDescription className="text-[10px] font-bold uppercase tracking-widest">{t('avg_stay_time')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                     <span className="text-[9px] font-black text-muted-foreground uppercase">{t('total_ops')}</span>
                     <p className="text-lg font-black font-mono">{dept.total}</p>
                  </div>
                  <div className="space-y-1 text-right">
                     <span className="text-[9px] font-black text-muted-foreground uppercase">{t('solved')}</span>
                     <p className="text-lg font-black font-mono text-green-600">{dept.handled}</p>
                  </div>
               </div>
               
               <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase">
                     <span>{t('dept_efficiency')}</span>
                     <span className={cn(dept.efficiency < 80 ? "text-destructive" : "text-primary")}>{dept.efficiency}%</span>
                  </div>
                  <Progress value={dept.efficiency} className={cn("h-1.5 rounded-full", dept.efficiency < 80 ? "[&>div]:bg-destructive" : "")} />
               </div>

               {dept.efficiency < 80 && (
                 <div className="mt-4 p-3 bg-destructive/5 border border-destructive/10 rounded-lg flex gap-2 items-center text-[10px] font-bold text-destructive animate-pulse">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    {isRtl ? "تنبيه: أداء منخفض يحتاج مراجعة فورية" : "Bottleneck Alert: Low efficiency detected"}
                 </div>
               )}
            </CardContent>
          </Card>
        ))}
        {deptData.filter(d => d.total > 0).length === 0 && (
          <div className="col-span-full py-20 text-center opacity-30 italic font-bold">
             {isRtl ? 'لا توجد بلاغات مسجلة في أي قسم للفترة المحددة.' : 'No complaints recorded in any department for the selected period.'}
          </div>
        )}
      </div>

      {/* 2. Graphical Analysis Area */}
      <Card className="border-none shadow-sm bg-card overflow-hidden rounded-xl border border-border/50">
         <CardHeader className="border-b bg-muted/20 pb-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 p-1 bg-background/50 rounded-lg border border-border/50 shadow-inner">
                   {/* Calendar Popover (Period Filter) */}
                   <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className={cn("h-7 w-7 rounded-md transition-all", (dateFrom || dateTo) ? "bg-primary text-white" : "hover:bg-primary/10 text-primary")}>
                           <Calendar className="w-3.5 h-3.5" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"} dir={isRtl ? 'rtl' : 'ltr'}>
                        <div className="space-y-4">
                           <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</label>
                              <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full h-9 px-2 rounded-md border text-xs font-bold bg-background outline-none" />
                           </div>
                           <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</label>
                              <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full h-9 px-2 rounded-md border text-xs font-bold bg-background outline-none" />
                           </div>
                           {(dateFrom || dateTo) && (
                             <Button variant="ghost" className="w-full h-8 text-[9px] font-black uppercase text-destructive hover:bg-destructive/5" onClick={() => { setDateFrom(''); setDateTo(''); }}>
                               {isRtl ? 'إعادة تعيين الفترة' : 'Reset Period'}
                             </Button>
                           )}
                        </div>
                      </PopoverContent>
                   </Popover>

                   {/* Filter Popover (Status Filter) */}
                   <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className={cn("h-7 w-7 rounded-md transition-all", statusFilter !== 'all' ? "bg-primary text-white" : "hover:bg-primary/10 text-primary")}>
                           <Filter className="w-3.5 h-3.5" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-56 p-1 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
                         <div className="p-3 border-b bg-muted/20 rounded-t-xl mb-1"><span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('status')}</span></div>
                         {['all', 'NEW', 'IN_PROGRESS', 'SOLVED', 'CLOSED'].map((s) => (
                           <button key={s} onClick={() => setStatusFilter(s)} className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors flex items-center justify-between", statusFilter === s ? "bg-primary/5 text-primary" : "text-foreground")}>
                             {s === 'all' ? t('all') : t(('status_' + s.toLowerCase()) as any)}
                             {statusFilter === s && <Check className="w-3.5 h-3.5" />}
                           </button>
                         ))}
                      </PopoverContent>
                   </Popover>
                </div>
                <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                   <BarChart3 className="w-4 h-4 text-primary" /> {t('total_load_comparison')}
                </CardTitle>
              </div>
            </div>
         </CardHeader>
         <CardContent className="pt-10">
            <div className="h-[650px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptData.filter(d => d.total > 0)} layout="vertical" margin={{ top: 10, right: 40, left: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis 
                      dataKey="id" 
                      type="category" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={(props) => {
                        const { x, y, payload } = props;
                        return (
                          <text x={x} y={y} dy={4} textAnchor={isRtl ? "start" : "end"} fill="hsl(var(--muted-foreground))" fontSize={10} fontWeight={800}>
                            {getDeptName(payload.value)}
                          </text>
                        );
                      }} 
                      width={140}
                      orientation={isRtl ? 'right' : 'left'}
                    />
                    <Tooltip 
                      cursor={{fill: 'hsl(var(--primary)/0.05)'}}
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}}
                      formatter={(value: any) => [value, t('complaints_count')]}
                    />
                    <Bar dataKey="total" radius={[0, 4, 4, 0]} barSize={16}>
                       {deptData.filter(d => d.total > 0).map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                       ))}
                    </Bar>
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </CardContent>
      </Card>

      {/* 3. Operational Insight Section */}
      <div className="bg-[#0a192f] p-6 rounded-2xl text-white relative overflow-hidden shadow-2xl border-l-4 border-primary transition-all hover:shadow-primary/10">
         <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5">
               <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 shrink-0">
                  <TrendingDown className="w-8 h-8 text-primary" />
               </div>
               <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-black uppercase tracking-widest">{t('revenue_impact' as any) || (isRtl ? "تحليل الكفاءة التشغيلية" : "Operational Efficiency Analysis")}</h3>
                  <p className="text-white/60 text-[11px] font-medium max-w-xl leading-relaxed">
                     {isRtl 
                       ? "يقوم النظام بمراقبة أداء الأقسام لحظياً. الأقسام ذات الكفاءة العالية تساهم في رفع رضا العملاء وتقليل التكاليف التشغيلية الناتجة عن تأخير حل المشكلات المالية والتقنية."
                       : "The system monitors department performance in real-time. High efficiency contributes to customer satisfaction and reduces operational costs from delayed resolutions."}
                  </p>
               </div>
            </div>
         </div>
         <div className="absolute top-0 right-0 w-64 h-full bg-white/5 skew-x-[30deg] translate-x-32 opacity-10" />
      </div>
    </div>
  );
}