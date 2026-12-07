
'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Zap, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Download,
  Filter,
  Search,
  ChevronLeft,
  Calendar,
  RotateCcw,
  ArrowRightLeft,
  History,
  XCircle,
  Timer,
  BarChart3,
  Table as TableIcon,
  Loader2,
  ShieldCheck,
  User as UserIcon,
  Check
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from '@/components/ui/progress';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Bar, 
  BarChart, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { format } from 'date-fns';
import { Complaint, UserProfile } from '@/lib/types/wissal';
import { Label } from '@/components/ui/label';

export default function StaffPerformanceReport() {
  const { t, lang, dynamicDepartments, getDeptName, normalizeDept, userProfile } = useERP();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'chart'>('table');
  const isRtl = lang === 'ar';

  // Filter States
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');

  useEffect(() => {
    setMounted(true);
  }, []);

  // 1. Fetch Staff Members
  const staffQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseStaff = query(collection(firestore, 'users'), where('role', 'in', ['ADMIN', 'MANAGER', 'EMPLOYEE', 'TOP_MANAGEMENT']));
    
    const userDept = normalizeDept(userProfile.department || '');
    const isControlCenter = userProfile.role === 'ADMIN' || userProfile.role === 'TOP_MANAGEMENT' || userDept === 'customer_service' || userDept === 'call_center' || !!userProfile.isDeveloper;
    
    if (isControlCenter) return baseStaff;
    return query(baseStaff, where('department', '==', userDept));
  }, [firestore, userProfile, normalizeDept]);
  
  const { data: staffList, isLoading: isStaffLoading } = useCollection<UserProfile>(staffQuery);

  // 2. Fetch Complaints for Aggregation (With Security-Compliant Query)
  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'complaints');
    const userDept = normalizeDept(userProfile.department || '');
    const isControlCenter = userProfile.role === 'ADMIN' || userProfile.role === 'TOP_MANAGEMENT' || userDept === 'customer_service' || userDept === 'call_center' || !!userProfile.isDeveloper;

    if (isControlCenter) return query(baseCol);
    return query(baseCol, where('assignedDepartment', '==', userDept));
  }, [firestore, userProfile, normalizeDept]);
  
  const { data: complaints, isLoading: isComplaintsLoading } = useCollection<Complaint>(complaintsQuery);

  // 3. Real-time Aggregation Logic
  const realStaffStats = useMemo(() => {
    if (!staffList || !complaints) return [];

    return staffList.map(staff => {
      const staffActions = complaints.filter(c => {
        const isInvolved = c.involvedStaff?.includes(staff.id) || c.assignedTo === staff.id;
        if (!isInvolved) return false;

        const itemDate = c.createdAt?.toDate();
        const itemDateStr = itemDate ? itemDate.toISOString().split('T')[0] : '';
        const matchesFrom = !dateFrom || itemDateStr >= dateFrom;
        const matchesTo = !dateTo || itemDateStr <= dateTo;

        return matchesFrom && matchesTo;
      });

      const solved = staffActions.filter(c => c.status === 'SOLVED' || c.status === 'CLOSED').length;
      const inProgress = staffActions.filter(c => ['IN_PROGRESS', 'IN_REVIEW', 'TRANSFERRED', 'ASSIGNED'].includes(c.status)).length;
      const rejected = staffActions.filter(c => c.status === 'REJECTED').length;
      const referred = staffActions.filter(c => c.status === 'TRANSFERRED').length;
      
      const total = staffActions.length;
      const efficiency = total > 0 ? Math.round((solved / total) * 100) : 0;

      return {
        id: staff.id,
        name: staff.name,
        department: staff.department,
        solved,
        inProgress,
        rejected,
        referred,
        efficiency,
        total
      };
    }).sort((a, b) => b.solved - a.solved);
  }, [staffList, complaints, dateFrom, dateTo]);

  const filteredStaff = useMemo(() => {
    return realStaffStats.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase());
      const matchesDept = deptFilter === 'all' || normalizeDept(s.department || '') === normalizeDept(deptFilter);
      return matchesSearch && matchesDept;
    });
  }, [realStaffStats, search, deptFilter, normalizeDept]);

  const globalTotals = useMemo(() => {
    const solvedComplaints = complaints?.filter(c => {
      const isSolved = c.status === 'SOLVED' || c.status === 'CLOSED';
      if (!isSolved) return false;

      const itemDate = c.createdAt?.toDate();
      const itemDateStr = itemDate ? itemDate.toISOString().split('T')[0] : '';
      const matchesFrom = !dateFrom || itemDateStr >= dateFrom;
      const matchesTo = !dateTo || itemDateStr <= dateTo;

      return matchesFrom && matchesTo;
    }) || [];
    
    let totalResolutionTime = 0;
    let validCount = 0;

    solvedComplaints.forEach(c => {
      if (c.createdAt && c.updatedAt) {
        const start = c.createdAt.toMillis();
        const end = c.updatedAt.toMillis();
        const diff = end - start;
        if (diff > 0) {
          totalResolutionTime += diff;
          validCount++;
        }
      }
    });

    const avgMillis = validCount > 0 ? totalResolutionTime / validCount : 0;
    const avgHoursValue = avgMillis / (1000 * 60 * 60);
    const avgHoursFormatted = avgHoursValue === 0 ? '---' : avgHoursValue < 1 ? (avgHoursValue * 60).toFixed(0) + 'm' : avgHoursValue.toFixed(1) + 'h';

    return {
      solved: filteredStaff.reduce((acc, curr) => acc + curr.solved, 0),
      inProgress: filteredStaff.reduce((acc, curr) => acc + curr.inProgress, 0),
      rejected: filteredStaff.reduce((acc, curr) => acc + curr.rejected, 0),
      referred: filteredStaff.reduce((acc, curr) => acc + curr.referred, 0),
      avgTime: avgHoursFormatted
    };
  }, [filteredStaff, complaints, dateFrom, dateTo]);

  const handleExport = () => {
    const headers = isRtl 
      ? "الموظف,تم الحل,قيد التنفيذ,مرفوض,محالة,مؤشر الكفاءة\n"
      : "Staff Name,Solved,In Progress,Rejected,Referred,Efficiency Score\n";
    
    const rows = filteredStaff.map(s => 
      `"${s.name}",${s.solved},${s.inProgress},${s.rejected},${s.referred},${s.efficiency}%`
    ).join("\n");
    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `staff_performance_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    setSearch('');
    setDateFrom('');
    setDateTo('');
    setDeptFilter('all');
  };

  if (!mounted || isStaffLoading || isComplaintsLoading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-4 opacity-40">
       <Loader2 className="w-8 h-8 animate-spin text-primary" />
       <p className="text-[10px] font-black uppercase tracking-widest">{isRtl ? 'جاري تحليل البيانات الحقيقية...' : 'Analyzing Real Data...'}</p>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-4 animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Fixed Header Section */}
      <div className="shrink-0 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
              <Zap className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">{t('staff_performance')}</h1>
              <p className="text-muted-foreground text-xs font-medium">{t('staff_performance_desc')}</p>
            </div>
          </div>
          
          <Button 
            onClick={() => setViewMode(viewMode === 'table' ? 'chart' : 'table')}
            className="bg-premium-gradient border-none font-black gap-2 h-10 px-8 shadow-xl shadow-primary/20 text-white text-xs hover:scale-[1.02] transition-transform rounded-md"
          >
            {viewMode === 'table' ? (
              <><BarChart3 className="w-4 h-4" /> {t('view_analytics')}</>
            ) : (
              <><TableIcon className="w-4 h-4" /> {t('view_table')}</>
            )}
          </Button>
        </div>

        {/* Compact KPI Stats Strip */}
        <div className="bg-card/50 backdrop-blur-sm border rounded-xl p-4 flex flex-wrap gap-x-8 gap-y-4 justify-between items-center shadow-sm border-border/50">
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            <CompactStat label={t('solved')} value={globalTotals.solved.toString()} color="text-green-600" icon={CheckCircle2} isRtl={isRtl} />
            <CompactStat label={t('in_progress')} value={globalTotals.inProgress.toString()} color="text-blue-500" icon={Clock} isRtl={isRtl} />
            <CompactStat label={t('rejected')} value={globalTotals.rejected.toString()} color="text-destructive" icon={XCircle} isRtl={isRtl} />
            <CompactStat label={t('referred')} value={globalTotals.referred.toString()} color="text-orange-500" icon={ArrowRightLeft} isRtl={isRtl} />
            <CompactStat label={t('avg_response_time')} value={globalTotals.avgTime} color="text-primary" icon={Timer} isRtl={isRtl} />
          </div>
        </div>

        {/* Filters Bar */}
        <div className="bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-md border border-border shadow-sm flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[250px] group">
            <Search className={cn(
              "absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary",
              isRtl ? "right-3" : "left-3"
            )} />
            <Input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={cn(
                "h-10 bg-background border-border/50 focus:ring-4 focus:ring-primary/5 rounded-md text-sm font-bold placeholder:text-muted-foreground/40 transition-all",
                isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
              )} 
              placeholder={t('search_placeholder')} 
            />
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("h-10 px-3 gap-2 border-border font-bold text-xs bg-background transition-all rounded-md shadow-sm shrink-0", (dateFrom || dateTo) ? "bg-primary text-white" : "hover:bg-muted")}>
                <Calendar className="w-4 h-4 text-primary" /> {t('period')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"} dir={isRtl ? 'rtl' : 'ltr'}>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</label>
                  <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full h-9 px-2 rounded-md border text-xs font-bold bg-background focus:ring-2 ring-primary/20 outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</label>
                  <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full h-9 px-2 rounded-md border text-xs font-bold bg-background focus:ring-2 ring-primary/20 outline-none" />
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
             <PopoverTrigger asChild>
                <Button variant="outline" className={cn("h-10 px-3 gap-2 border-border font-bold text-xs bg-background transition-all rounded-md shadow-sm shrink-0", deptFilter !== 'all' ? "bg-primary text-white" : "hover:bg-muted")}>
                   <Filter className="w-3.5 h-3.5" /> {t('filters')}
                </Button>
             </PopoverTrigger>
             <PopoverContent className="w-56 p-1 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
                <div className="p-3 border-b bg-muted/20 rounded-t-xl mb-1"><span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('departments')}</span></div>
                {['all', ...(dynamicDepartments?.map(d => d.id) || [])].map((deptId) => (
                  <button key={deptId} onClick={() => setDeptFilter(deptId)} className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors flex items-center justify-between", deptFilter === deptId ? "bg-primary/10 text-primary" : "text-foreground")}>
                    {deptId === 'all' ? t('all') : getDeptName(deptId)}
                    {deptFilter === deptId && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
             </PopoverContent>
          </Popover>

          <Button variant="outline" onClick={handleExport} className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
            <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
          </Button>

          <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive rounded-md transition-all shrink-0" onClick={handleReset}>
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Main View Area - Scrollable */}
      <div className="flex-1 overflow-hidden flex flex-col min-h-0">
        {viewMode === 'table' ? (
          <Card className="flex-1 border-none shadow-sm overflow-hidden bg-card rounded-xl animate-in slide-in-from-bottom-2 duration-500 border border-border/50 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
              <table className="relative border-separate border-spacing-0 w-full text-sm">
                <thead className="sticky top-0 z-40 bg-muted">
                  <tr className="h-14 hover:bg-transparent">
                    <th className={cn("sticky top-0 z-40 bg-muted border-b h-14 font-black uppercase text-[10px] tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('staff_member')}</th>
                    <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4">{t('solved')}</th>
                    <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4">{t('in_progress')}</th>
                    <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4">{t('rejected')}</th>
                    <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4">{t('referred')}</th>
                    <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4">{t('performance_score')}</th>
                    <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4 w-24">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody className="bg-card">
                  {filteredStaff.length > 0 ? filteredStaff.map((s) => (
                    <tr key={s.id} className="hover:bg-primary/[0.02] transition-colors h-16 border-b-border/20 last:border-0">
                      <td className="px-4 border-b border-border/30">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-primary/5 flex items-center justify-center text-primary font-black text-xs">{s.name.charAt(0)}</div>
                          <div className="flex flex-col">
                            <span className="text-xs font-black">{s.name}</span>
                            <span className="text-[8px] text-muted-foreground font-bold uppercase tracking-tighter opacity-60">{getDeptName(s.department || '')}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 border-b border-border/30 text-center font-black text-xs text-green-600 font-mono">{s.solved}</td>
                      <td className="px-4 border-b border-border/30 text-center font-bold text-xs text-blue-500 font-mono">{s.inProgress}</td>
                      <td className="px-4 border-b border-border/30 text-center font-bold text-xs text-destructive font-mono">{s.rejected}</td>
                      <td className="px-4 border-b border-border/30 text-center font-bold text-xs text-orange-500 font-mono">{s.referred}</td>
                      <td className="px-4 border-b border-border/30">
                        <div className="flex flex-col gap-1 items-center px-4">
                          <span className="text-[10px] font-black font-mono">{s.efficiency}%</span>
                          <Progress value={s.efficiency} className={cn("h-1 w-24 [&>div]:bg-green-500 rounded-full")} />
                        </div>
                      </td>
                      <td className="px-4 border-b border-border/30 text-center">
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md hover:bg-muted group transition-all">
                            <ChevronLeft className={cn("w-4 h-4 text-muted-foreground group-hover:text-primary transition-all", !isRtl && "rotate-180")} />
                        </Button>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                       <td colSpan={7} className="h-48 text-center opacity-30 italic font-bold">
                          {isRtl ? 'لا توجد بيانات مطابقة للبحث' : 'No staff data matching the search'}
                       </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <Card className="flex-1 border-none shadow-xl bg-card rounded-2xl overflow-hidden animate-in zoom-in-95 duration-500 border border-border/50 flex flex-col min-h-0">
             <CardHeader className="border-b bg-muted/20 pb-4 shrink-0">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                     <div className="flex items-center gap-1.5 p-1 bg-background/50 rounded-lg border border-border/50 shadow-inner">
                        <Popover>
                           <PopoverTrigger asChild>
                             <Button variant="ghost" size="icon" className={cn("h-7 w-7 rounded-md transition-all", (dateFrom || dateTo) ? "bg-primary text-white" : "hover:bg-primary/10 text-primary")}>
                                <Calendar className="w-3.5 h-3.5" />
                             </Button>
                           </PopoverTrigger>
                           <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align="start" dir={isRtl ? 'rtl' : 'ltr'}>
                             <div className="space-y-4">
                                <div className="space-y-2">
                                   <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</label>
                                   <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full h-9 px-2 rounded-md border text-xs font-bold bg-background outline-none" />
                                </div>
                                <div className="space-y-2">
                                   <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</label>
                                   <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full h-9 px-2 rounded-md border text-xs font-bold bg-background outline-none" />
                                </div>
                             </div>
                           </PopoverContent>
                        </Popover>
                        
                        <Popover>
                           <PopoverTrigger asChild>
                              <Button variant="ghost" size="icon" className={cn("h-7 w-7 rounded-md transition-all", deptFilter !== 'all' ? "bg-primary text-white" : "hover:bg-primary/10 text-primary")}>
                                 <Filter className="w-3.5 h-3.5" />
                              </Button>
                           </PopoverTrigger>
                           <PopoverContent className="w-56 p-1 rounded-xl border-border bg-card shadow-2xl" align="start">
                              {['all', ...(dynamicDepartments?.map(d => d.id) || [])].map((deptId) => (
                                <button key={deptId} onClick={() => setDeptFilter(deptId)} className={cn("w-full text-right ltr:text-left px-3 py-2 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors flex items-center justify-between", deptFilter === deptId ? "bg-primary/10 text-primary" : "text-foreground")}>
                                  {deptId === 'all' ? t('all') : getDeptName(deptId)}
                                  {deptFilter === deptId && <Check className="w-3.5 h-3.5" />}
                                </button>
                              ))}
                           </PopoverContent>
                        </Popover>
                     </div>
                     <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-foreground">
                        <BarChart3 className="w-4 h-4 text-primary" /> {t('staff_performance_chart')}
                     </CardTitle>
                  </div>
                </div>
             </CardHeader>
             <CardContent className="pt-10 flex-1 min-h-0">
                <div className="h-full w-full">
                   <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={filteredStaff} barGap={8} margin={{ top: 20, right: 30, left: 10, bottom: 40 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                        <XAxis 
                          dataKey="name" 
                          axisLine={{ stroke: 'hsl(var(--border))' }}
                          tickLine={false} 
                          tick={{ fontSize: 11, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }}
                          dy={10}
                        />
                        <YAxis 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fontSize: 11, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }}
                          dx={isRtl ? 10 : -10}
                        />
                        <Tooltip 
                          cursor={{fill: 'hsl(var(--primary)/0.05)'}}
                          contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}}
                        />
                        <Legend 
                           verticalAlign="top" 
                           align="right" 
                           iconType="circle"
                           wrapperStyle={{ paddingTop: 10, paddingBottom: 20 }}
                           formatter={(value) => <span className="text-[10px] font-black uppercase text-muted-foreground ml-2 ltr:ml-2">{t(value as any)}</span>}
                        />
                        <Bar dataKey="solved" fill="#22c55e" radius={[4, 4, 0, 0]} name="solved" />
                        <Bar dataKey="inProgress" fill="#3b82f6" radius={[4, 4, 0, 0]} name="in_progress" />
                        <Bar dataKey="rejected" fill="#ef4444" radius={[4, 4, 0, 0]} name="rejected" />
                        <Bar dataKey="referred" fill="#f59e0b" radius={[4, 4, 0, 0]} name="referred" />
                      </BarChart>
                   </ResponsiveContainer>
                </div>
             </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function CompactStat({ label, value, color, icon: Icon, isRtl }: any) {
  return (
    <div className="flex items-center gap-2.5">
       <div className={cn("p-1.5 rounded-md", color.replace('text-', 'bg-') + '/10')}>
         <Icon className={cn("w-4 h-4", color)} />
       </div>
       <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-tight">
            {label}{isRtl ? ' :' : ':'}
          </span>
          <span className={cn("text-sm font-black font-mono tracking-tighter", color)}>{value}</span>
       </div>
    </div>
  );
}
