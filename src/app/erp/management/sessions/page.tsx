
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  History, 
  Smartphone, 
  Monitor, 
  Globe, 
  Search, 
  MapPin, 
  Clock, 
  ShieldCheck,
  Terminal,
  Laptop,
  Calendar,
  Filter,
  Download,
  RotateCcw,
  LogOut,
  Loader2,
  Inbox,
  Check,
  MoreVertical,
  Eye,
  Key,
  ShieldAlert,
  Lock
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, where, orderBy, Timestamp } from 'firebase/firestore';
import { format, formatDistance } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';

/**
 * بيانات تجريبية مؤقتة بأسماء الموظفات المطلوبة
 * سيتم دمجها مع البيانات الحقيقية من Firestore
 */
const MOCK_SESSIONS = [
  { id: 'm1', staffName: 'عبير محمد مقرم', role: 'EMPLOYEE', staffDept: 'customer_service', loginTime: Timestamp.fromDate(new Date(Date.now() - 3600000)), logoutTime: null, status: 'active', deviceInfo: { platform: 'Windows 11' }, location: 'المكلا، حضرموت', ip: '192.168.1.15', browser: 'Chrome' },
  { id: 'm2', staffName: 'آسيا سعيد بن عبيد', role: 'MANAGER', staffDept: 'cards', loginTime: Timestamp.fromDate(new Date(Date.now() - 7200000)), logoutTime: Timestamp.fromDate(new Date(Date.now() - 600000)), status: 'completed', deviceInfo: { platform: 'macOS Sonoma' }, location: 'عدن، اليمن', ip: '10.0.0.42', browser: 'Safari' },
  { id: 'm3', staffName: 'فاطمة عمر بازياد', role: 'EMPLOYEE', staffDept: 'banking-app', loginTime: Timestamp.fromDate(new Date(Date.now() - 14400000)), logoutTime: null, status: 'active', deviceInfo: { platform: 'Linux Ubuntu' }, location: 'المكلا، اليمن', ip: '172.16.0.5', browser: 'Firefox' },
  { id: 'm4', staffName: 'فاطمة عصام باطويل', role: 'MANAGER', staffDept: 'transfers', loginTime: Timestamp.fromDate(new Date(Date.now() - 18000000)), logoutTime: null, status: 'active', deviceInfo: { platform: 'Windows 10' }, location: 'عدن، كريتر', ip: '192.168.1.88', browser: 'Edge' },
  { id: 'm5', staffName: 'حنين عبدالعزيز باوزير', role: 'EMPLOYEE', staffDept: 'bindowal-pay', loginTime: Timestamp.fromDate(new Date(Date.now() - 86400000)), logoutTime: Timestamp.fromDate(new Date(Date.now() - 50000000)), status: 'completed', deviceInfo: { platform: 'Android 14' }, location: 'المكلا، الشحر', ip: '45.12.88.2', browser: 'Chrome Mobile' },
  { id: 'm6', staffName: 'ساره عوض بن جوبح', role: 'ADMIN', staffDept: 'customer_service', loginTime: Timestamp.fromDate(new Date(Date.now() - 300000)), logoutTime: null, status: 'active', deviceInfo: { platform: 'Windows 11' }, location: 'المكلا، فوة', ip: '192.168.1.200', browser: 'Chrome' },
  { id: 'm7', staffName: 'سالم بن علي', role: 'EMPLOYEE', staffDept: 'it', loginTime: Timestamp.fromDate(new Date(Date.now() - 3600000 * 5)), logoutTime: null, status: 'active', deviceInfo: { platform: 'Linux Debian' }, location: 'عدن، المعلا', ip: '1.2.3.4', browser: 'Terminal' },
];

const OSIcon = ({ os, className }: { os: string, className?: string }) => {
  const osLower = os?.toLowerCase() || '';
  if (osLower.includes('android')) return <Smartphone className={cn("w-4 h-4 text-green-500", className)} />;
  if (osLower.includes('ios') || osLower.includes('iphone') || osLower.includes('ipad')) return <Smartphone className={cn("w-4 h-4 text-slate-400", className)} />;
  if (osLower.includes('win')) return <Monitor className={cn("w-4 h-4 text-blue-500", className)} />;
  if (osLower.includes('mac')) return <Laptop className={cn("w-4 h-4 text-slate-500", className)} />;
  if (osLower.includes('linux')) return <Terminal className={cn("w-4 h-4 text-orange-500", className)} />;
  return <Globe className={cn("w-4 h-4 text-primary", className)} />;
};

export default function StaffSessions() {
  const { t, lang, userProfile, getDeptName, isControlCenter, normalizeDept } = useERP();
  const { user } = useUser();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);
  
  // Filter States
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [osFilter, setOsFilter] = useState('all');
  
  const isRtl = lang === 'ar';

  useEffect(() => {
    setMounted(true);
  }, []);

  // جلب جلسات الموظفين الحقيقية
  const sessionsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    return query(collection(firestore, 'loginSessions'), where('role', '!=', 'CUSTOMER'));
  }, [firestore, userProfile]);

  const { data: rawSessions, isLoading } = useCollection(sessionsQuery);

  // دمج البيانات الحقيقية مع التجريبية وتطبيق فلترة الرتبة (مدير vs رئيس قسم)
  const filteredSessions = useMemo(() => {
    // دمج البيانات
    let combined = [...(rawSessions || []), ...MOCK_SESSIONS];
    
    // 1. فلترة الصلاحيات: إذا كان رئيس قسم، يرى فقط قسمه
    const userRole = userProfile?.role;
    const userDept = normalizeDept(userProfile?.department || '');
    
    if (userRole === 'MANAGER') {
      combined = combined.filter(s => normalizeDept(s.staffDept || '') === userDept);
    } 
    // ملاحظة: الـ ADMIN والـ TOP_MANAGEMENT يرون الكل (isControlCenter)

    return combined
      .filter(s => {
        const matchesSearch = 
          s.staffName?.toLowerCase().includes(search.toLowerCase()) || 
          s.deviceInfo?.platform?.toLowerCase().includes(search.toLowerCase()) ||
          s.ip?.includes(search);
        
        const matchesOS = osFilter === 'all' || s.deviceInfo?.platform?.toLowerCase().includes(osFilter.toLowerCase());
        
        const sessionDate = s.loginTime?.toDate();
        const sessionDateStr = sessionDate ? format(sessionDate, 'yyyy-MM-dd') : '';
        const matchesFrom = !dateFrom || sessionDateStr >= dateFrom;
        const matchesTo = !dateTo || sessionDateStr <= dateTo;

        return matchesSearch && matchesOS && matchesFrom && matchesTo;
      })
      .sort((a, b) => {
        const dateA = a.loginTime?.toMillis() || 0;
        const dateB = b.loginTime?.toMillis() || 0;
        return dateB - dateA;
      });
  }, [rawSessions, search, osFilter, dateFrom, dateTo, userProfile, normalizeDept]);

  const handleReset = () => {
    setSearch('');
    setDateFrom('');
    setDateTo('');
    setOsFilter('all');
  };

  const handleExport = () => {
    if (filteredSessions.length === 0) return;
    const headers = isRtl 
      ? "الموظف,القسم,وقت الدخول,وقت الخروج,الجهاز,الموقع,IP\n"
      : "Staff Name,Dept,Login Time,Logout Time,Device,Location,IP\n";
    
    const rows = filteredSessions.map(s => {
      const login = s.loginTime ? format(s.loginTime.toDate(), 'yyyy-MM-dd HH:mm') : '---';
      const logout = s.logoutTime ? format(s.logoutTime.toDate(), 'yyyy-MM-dd HH:mm') : (isRtl ? 'نشط' : 'Active');
      return `"${s.staffName}","${getDeptName(s.staffDept)}","${login}","${logout}","${s.deviceInfo?.platform || 'N/A'}","${s.location || 'N/A'}","${s.ip || 'N/A'}"`;
    }).join("\n");

    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `staff_sessions_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  const getDuration = (login: any, logout: any) => {
    if (!login) return '---';
    if (!logout) return isRtl ? 'نشط حالياً' : 'Online Now';
    
    try {
      return formatDistance(login.toDate(), logout.toDate(), { 
        locale: isRtl ? ar : enUS,
        addSuffix: false 
      });
    } catch (e) {
      return '---';
    }
  };

  const formatTechName = (name: string) => {
    if (!name) return t('unknown_device');
    const clean = name.toLowerCase().trim().replace(/\s+/g, '_');
    const translated = t(clean as any);
    return translated === clean ? name : translated;
  };

  if (!mounted) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-4 animate-in fade-in duration-700 overflow-hidden pb-4" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm transition-colors">
            <History className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">{t('staff_sessions')}</h1>
            <p className="text-muted-foreground text-xs font-medium">
              {userProfile?.role === 'MANAGER' 
                ? (isRtl ? `مراقبة نشاط موظفي إدارة ${getDeptName(userProfile.department)}` : `Monitoring staff activity in ${getDeptName(userProfile.department)}`)
                : t('login_sessions_desc')
              }
            </p>
          </div>
        </div>
      </div>

      <div className="shrink-0 p-4 bg-primary/5 border border-primary/10 rounded-xl flex items-start gap-4 shadow-sm transition-colors">
         <div className="p-2.5 bg-background rounded-lg shadow-sm text-primary shrink-0 border border-border/50">
            <ShieldCheck className="w-5 h-5" />
         </div>
         <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-tight">{t('session_protection')}</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              {t('session_protection_desc')}
            </p>
         </div>
      </div>

      <div className="shrink-0 bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-md border border-border shadow-sm transition-colors">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[250px] group">
            <Search className={cn(
              "absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary",
              isRtl ? "right-3" : "left-3"
            )} />
            <Input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={cn(
                "h-10 bg-background border-border/50 focus:ring-4 focus:ring-primary/5 rounded-md text-[11px] font-bold placeholder:text-muted-foreground/40 transition-all",
                isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
              )} 
              placeholder={t('search_placeholder')} 
            />
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
                <Calendar className="w-3.5 h-3.5 text-primary" /> {t('period')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</label>
                  <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full h-9 px-2 rounded-md border border-border bg-background text-xs font-bold outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</label>
                  <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full h-9 px-2 rounded-md border border-border bg-background text-xs font-bold outline-none" />
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
                <Filter className="w-3.5 h-3.5 text-primary" /> {t('tasefih')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56 p-1 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
               <div className="p-3 border-b bg-muted/20 rounded-t-xl mb-1"><span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('operating_system')}</span></div>
               {['all', 'Windows', 'macOS', 'Linux', 'Android', 'iOS'].map((os) => (
                 <button key={os} onClick={() => setOsFilter(os)} className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors flex items-center justify-between", osFilter === os ? "bg-primary/5 text-primary" : "text-foreground")}>
                   {os === 'all' ? t('all') : os}
                   {osFilter === os && <Check className="w-3.5 h-3.5" />}
                 </button>
               ))}
            </PopoverContent>
          </Popover>

          <Button 
            variant="outline" 
            onClick={handleExport}
            className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
          </Button>

          <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive rounded-md transition-all shrink-0" onClick={handleReset}>
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Card className="flex-1 border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50 transition-colors flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
          <table className="relative border-separate border-spacing-0 w-full text-sm">
            <thead className="sticky top-0 z-40 bg-muted">
              <tr className="h-14 border-b-border/30 hover:bg-transparent">
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('staff_member')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('departments')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('login_time')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('logout_time')}</th>
                <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4">{t('duration')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('device_type')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('location_and_ip')}</th>
                <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4 w-20">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-card">
              {isLoading ? (
                <tr>
                   <td colSpan={8} className="h-48 text-center">
                      <div className="flex flex-col items-center justify-center gap-3 opacity-50">
                         <Loader2 className="w-8 h-8 animate-spin text-primary" />
                         <p className="text-xs font-black uppercase tracking-widest">{t('loading')}</p>
                      </div>
                   </td>
                </tr>
              ) : filteredSessions.length > 0 ? filteredSessions.map((s) => (
                <tr key={s.id} className="hover:bg-muted/10 transition-colors h-16 border-b-border/20 last:border-0">
                  <td className="px-4 border-b border-border/30">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 rounded-md shadow-sm">
                        <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">{s.staffName?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-xs font-black">{s.staffName}</span>
                        <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter opacity-60">{t(s.role?.toLowerCase() as any)}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 border-b border-border/30">
                     <Badge variant="outline" className="text-[9px] font-black border-none bg-primary/5 text-primary rounded-md uppercase px-2 py-0.5">
                        {getDeptName(s.staffDept)}
                     </Badge>
                  </td>
                  <td className="px-4 border-b border-border/30 text-[10px] font-mono font-bold text-muted-foreground ltr whitespace-nowrap">
                     <div className="flex items-center gap-1.5"><Clock className="w-3 h-3 text-green-500" /> {s.loginTime ? format(s.loginTime.toDate(), 'yyyy-MM-dd HH:mm') : '---'}</div>
                  </td>
                  <td className="px-4 border-b border-border/30 text-[10px] font-mono font-bold text-muted-foreground ltr whitespace-nowrap">
                     <div className="flex items-center gap-1.5"><LogOut className="w-3 h-3 text-destructive" /> {s.logoutTime ? format(s.logoutTime.toDate(), 'yyyy-MM-dd HH:mm') : (isRtl ? '---' : '---')}</div>
                  </td>
                  <td className="px-4 border-b border-border/30 text-center">
                     <Badge variant="outline" className={cn(
                       "text-[9px] font-black border-none rounded-md px-3 py-1",
                       s.status === 'active' ? "bg-green-500/10 text-green-600 animate-pulse" : "bg-muted text-muted-foreground"
                     )}>
                        {getDuration(s.loginTime, s.logoutTime)}
                     </Badge>
                  </td>
                  <td className="px-4 border-b border-border/30">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-muted rounded shadow-sm border border-border/20">
                        <OSIcon os={s.deviceInfo?.platform || ''} />
                      </div>
                      <span className="text-[10px] font-bold text-foreground truncate max-w-[100px]">{formatTechName(s.deviceInfo?.platform)}</span>
                    </div>
                  </td>
                  <td className="px-4 border-b border-border/30">
                    <div className="flex flex-col gap-0.5 min-w-[120px]">
                      <span className="text-[10px] font-bold flex items-center gap-1"><MapPin className="w-2.5 h-2.5 text-primary" /> {s.location || t('unknown_location')}</span>
                      <span className="text-[9px] font-mono text-muted-foreground opacity-70 ltr text-right">{s.ip || '---'}</span>
                    </div>
                  </td>
                  <td className="px-4 border-b border-border/30 text-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                         <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted transition-colors rounded-md">
                            <MoreVertical className="w-4 h-4 text-muted-foreground" />
                         </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-56 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5 bg-card">
                         <DropdownMenuItem className="gap-2 text-[11px] py-3 cursor-pointer rounded-lg hover:bg-primary/5 transition-colors">
                            <Eye className="w-4 h-4 text-blue-500" /> {t('view_details')}
                         </DropdownMenuItem>
                         {isControlCenter && (
                           <DropdownMenuItem className="gap-2 text-[11px] py-3 cursor-pointer rounded-lg text-destructive hover:bg-destructive/5 transition-colors">
                              <ShieldAlert className="w-4 h-4" /> {isRtl ? 'إنهاء الجلسة قسراً' : 'Force Terminate'}
                           </DropdownMenuItem>
                         )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={8} className="h-48 text-center">
                    <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground/40 italic">
                      <Inbox className="w-12 h-12" />
                      <p className="text-sm font-bold">{isRtl ? 'لا توجد سجلات حالياً' : 'No records found'}</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
