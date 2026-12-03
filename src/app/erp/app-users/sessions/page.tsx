
'use client';

import { useState, useEffect, useMemo } from 'react';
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
  MoreVertical,
  Eye,
  UserX,
  Trash2,
  Key,
  User as UserIcon,
  CheckCircle2,
  Phone,
  Mail,
  Loader2,
  Inbox,
  Check,
  Info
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { format } from 'date-fns';

const OSIcon = ({ os, className }: { os: string, className?: string }) => {
  const osLower = os?.toLowerCase() || '';
  if (osLower.includes('android')) return <Smartphone className={cn("w-4 h-4 text-green-500", className)} />;
  if (osLower.includes('ios') || osLower.includes('iphone') || osLower.includes('ipad')) return <Smartphone className={cn("w-4 h-4 text-slate-400", className)} />;
  if (osLower.includes('win')) return <Monitor className={cn("w-4 h-4 text-blue-500", className)} />;
  if (osLower.includes('mac')) return <Laptop className={cn("w-4 h-4 text-slate-500", className)} />;
  return <Globe className={cn("w-4 h-4 text-primary", className)} />;
};

export default function LoginSessions() {
  const { t, lang } = useERP();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [osFilter, setOsFilter] = useState('all');

  // State for Viewing Customer from Session
  const [viewUser, setViewUser] = useState<any>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  
  const isRtl = lang === 'ar';

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch only Customer Sessions
  const sessionsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'loginSessions'), where('role', '==', 'CUSTOMER'));
  }, [firestore]);

  const { data: rawSessions, isLoading } = useCollection(sessionsQuery);

  // In-memory sorting and filtering to avoid complex composite index errors
  const filteredSessions = useMemo(() => {
    if (!rawSessions) return [];
    
    return [...rawSessions]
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
        return dateB - dateA; // Sort descending (newest first)
      });
  }, [rawSessions, search, osFilter, dateFrom, dateTo]);

  const handleReset = () => {
    setSearch('');
    setDateFrom('');
    setDateTo('');
    setOsFilter('all');
  };

  const handleExport = () => {
    if (filteredSessions.length === 0) return;
    const headers = isRtl 
      ? "العميل,وقت الدخول,الجهاز,الموقع,IP,المتصفح\n"
      : "Customer,Login Time,Device,Location,IP,Browser\n";
    
    const rows = filteredSessions.map(s => {
      const login = s.loginTime ? format(s.loginTime.toDate(), 'yyyy-MM-dd HH:mm') : '---';
      return `"${s.staffName}","${login}","${s.deviceInfo?.platform || 'N/A'}","${s.location || 'N/A'}","${s.ip || 'N/A'}","${t(s.browser as any) || s.browser}"`;
    }).join("\n");

    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `customer_sessions_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  // Helper to format OS and Browser names correctly
  const formatTechName = (name: string) => {
    if (!name) return t('unknown_device');
    const clean = name.toLowerCase().trim().replace(/\s+/g, '_');
    const translated = t(clean as any);
    return translated === clean ? name : translated;
  };

  if (!mounted) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-4 animate-in fade-in duration-700 overflow-hidden pb-4" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
          <History className="w-6 h-6" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">{t('customer_sessions')}</h1>
          <p className="text-muted-foreground text-xs font-medium">{t('customer_sessions_desc')}</p>
        </div>
      </div>

      {/* Info Alert */}
      <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl flex gap-4 items-start shadow-sm">
         <div className="p-2 bg-background rounded-lg shadow-sm text-primary border border-border/50 shrink-0"><ShieldCheck className="w-5 h-5" /></div>
         <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-tight">{t('session_protection')}</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              {t('session_protection_desc')}
            </p>
         </div>
      </div>

      {/* Unified Filters Bar */}
      <div className="bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-md border border-border shadow-sm flex flex-wrap items-center gap-3 transition-colors">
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
            placeholder={t('search_sessions_placeholder')} 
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
             {['all', 'iOS', 'Android', 'Windows', 'MacOS'].map((os) => (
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

        <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive transition-colors rounded-md shrink-0" onClick={handleReset}>
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      {/* Sessions Table */}
      <Card className="flex-1 border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50 transition-colors flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
          <table className="relative border-separate border-spacing-0 w-full text-sm">
            <thead className="sticky top-0 z-40 bg-muted">
              <tr className="h-14 border-b-border/30 hover:bg-transparent">
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 py-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>{t('customer')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 py-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>{t('device_type')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 py-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>{t('location_and_ip')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 py-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>{t('login_time')}</th>
                <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] px-4 py-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]">{t('browser')}</th>
                <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] px-4 py-4 shadow-[0_1px_0_rgba(0,0,0,0.05)] w-24">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-card">
              {isLoading ? (
                <tr>
                   <td colSpan={6} className="h-48 text-center">
                      <div className="flex flex-col items-center justify-center gap-3 opacity-50">
                         <Loader2 className="w-8 h-8 animate-spin text-primary" />
                         <p className="text-xs font-black uppercase tracking-widest">{t('loading')}</p>
                      </div>
                   </td>
                </tr>
              ) : filteredSessions.length > 0 ? filteredSessions.map((s) => (
                <tr key={s.id} className="hover:bg-muted/10 transition-colors h-16 border-b-border/20 last:border-0">
                  <td className="px-4 border-b border-border/30">
                    <span className="text-xs font-black text-foreground">{s.staffName}</span>
                  </td>
                  <td className="px-4 border-b border-border/30">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-muted rounded shadow-sm border border-border/20">
                        <OSIcon os={s.deviceInfo?.platform || ''} />
                      </div>
                      <div className="flex flex-col min-w-0">
                         <span className="text-[11px] font-bold truncate">{formatTechName(s.deviceInfo?.platform)}</span>
                         <span className="text-[9px] text-muted-foreground uppercase font-black opacity-60 tracking-tighter">
                           {s.deviceInfo?.platform?.toLowerCase().includes('win') || s.deviceInfo?.platform?.toLowerCase().includes('mac') ? t('desktop') : t('mobile')}
                         </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 border-b border-border/30">
                    <div className="flex flex-col gap-0.5 min-w-[120px]">
                      <span className="text-[10px] font-bold flex items-center gap-1"><MapPin className="w-2.5 h-2.5 text-primary" /> {s.location || t('unknown_location')}</span>
                      <span className="text-[9px] font-mono text-muted-foreground opacity-70 ltr text-right">{s.ip || '---'}</span>
                    </div>
                  </td>
                  <td className="px-4 border-b border-border/30 text-[10px] font-mono font-bold text-muted-foreground ltr whitespace-nowrap">
                     <div className="flex items-center gap-1.5"><Clock className="w-3 h-3 text-green-500" /> {s.loginTime ? format(s.loginTime.toDate(), 'yyyy-MM-dd HH:mm') : '---'}</div>
                  </td>
                  <td className="px-4 border-b border-border/30 text-center">
                     <Badge variant="outline" className="text-[9px] font-black border-muted-foreground/20 rounded-md uppercase py-1 px-2.5">{formatTechName(s.browser)}</Badge>
                  </td>
                  <td className="px-4 border-b border-border/30 text-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                         <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted transition-colors rounded-md">
                            <MoreVertical className="w-4 h-4 text-muted-foreground" />
                         </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-60 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5 bg-card">
                         <DropdownMenuItem 
                            onClick={() => { setViewUser({ name: s.staffName, status: 'active', joined: '---', phone: '---', email: '---' }); setIsViewOpen(true); }}
                            className="gap-2 text-[11px] py-3 cursor-pointer rounded-lg hover:bg-primary/5 transition-colors"
                          >
                            <Eye className="w-4 h-4 text-blue-500" /> 
                            {t('view_details')}
                         </DropdownMenuItem>
                         
                         <DropdownMenuItem className="gap-2 text-[11px] py-3 cursor-pointer rounded-lg hover:bg-primary/5 transition-colors">
                            <Key className="w-4 h-4 text-primary" /> 
                            {t('reset_pass_link')}
                         </DropdownMenuItem>
                         
                         <div className="h-px bg-muted my-1" />
                         
                         <DropdownMenuItem className="gap-2 text-[11px] py-3 cursor-pointer rounded-lg text-orange-600 hover:bg-orange-50 transition-colors">
                            <UserX className="w-4 h-4" /> 
                            {t('ban_account')}
                         </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="h-48 text-center">
                    <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground/40 italic">
                      <Inbox className="w-12 h-12" />
                      <p className="text-sm font-bold">{isRtl ? 'لا توجد جلسات مسجلة حالياً' : 'No recorded sessions found'}</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* View User Dialog (Simplified for sessions context) */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-xl rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-premium-gradient p-8 text-white relative">
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
            <div className="flex items-center gap-5 relative z-10">
               <Avatar className="h-20 w-20 rounded-xl border-4 border-white/20 shadow-2xl">
                  <AvatarFallback className="bg-white/10 backdrop-blur-md text-2xl font-black">{viewUser?.name?.charAt(0)}</AvatarFallback>
               </Avatar>
               <div className={cn("flex flex-col gap-1", isRtl ? "text-right" : "text-left")}>
                  <DialogTitle className="text-2xl font-black">{viewUser?.name}</DialogTitle>
                  <div className="flex items-center gap-2">
                    <Badge className="text-[10px] font-black border-none bg-green-500 text-white uppercase">{t('status_active')}</Badge>
                    <Badge variant="outline" className="text-[10px] font-black border-white/20 text-white/80 uppercase">{t('customer')}</Badge>
                  </div>
               </div>
            </div>
          </div>
          <div className="p-8 text-center opacity-60">
             <Info className="w-12 h-12 mx-auto mb-4 text-primary/40" />
             <p className="text-sm font-bold text-foreground">{isRtl ? 'يرجى مراجعة صفحة "حسابات العملاء" للحصول على السجل الإجرائي والبيانات الشخصية الكاملة.' : 'Please visit the "Customer Accounts" page for full history and personal records.'}</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
