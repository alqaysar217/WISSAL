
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
  LogOut,
  Loader2,
  Inbox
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { format, formatDistance } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';

const OSIcon = ({ os, className }: { os: string, className?: string }) => {
  const osLower = os?.toLowerCase() || '';
  if (osLower.includes('android')) return <Smartphone className={cn("w-4 h-4 text-green-500", className)} />;
  if (osLower.includes('ios') || osLower.includes('iphone') || osLower.includes('ipad')) return <Smartphone className={cn("w-4 h-4 text-slate-400", className)} />;
  if (osLower.includes('win')) return <Monitor className={cn("w-4 h-4 text-blue-500", className)} />;
  if (osLower.includes('mac')) return <Laptop className={cn("w-4 h-4 text-slate-500", className)} />;
  return <Globe className={cn("w-4 h-4 text-primary", className)} />;
};

export default function StaffSessions() {
  const { t, lang } = useERP();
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

  // جلب الجلسات الحقيقية من Firestore
  const sessionsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'loginSessions'), orderBy('loginTime', 'desc'));
  }, [firestore]);

  const { data: realSessions, isLoading } = useCollection(sessionsQuery);

  const filteredSessions = useMemo(() => {
    if (!realSessions) return [];
    return realSessions.filter(s => {
      const matchesSearch = 
        s.staffName?.toLowerCase().includes(search.toLowerCase()) || 
        s.deviceInfo?.platform?.toLowerCase().includes(search.toLowerCase());
      
      const matchesOS = osFilter === 'all' || s.deviceInfo?.platform?.toLowerCase().includes(osFilter.toLowerCase());
      
      const sessionDate = s.loginTime?.toDate();
      const matchesFrom = !dateFrom || (sessionDate && sessionDate >= new Date(dateFrom));
      const matchesTo = !dateTo || (sessionDate && sessionDate <= new Date(dateTo));

      return matchesSearch && matchesOS && matchesFrom && matchesTo;
    });
  }, [search, osFilter, dateFrom, dateTo, realSessions]);

  const handleReset = () => {
    setSearch('');
    setDateFrom('');
    setDateTo('');
    setOsFilter('all');
  };

  const getDuration = (login: any, logout: any) => {
    if (!login) return '---';
    if (!logout) return isRtl ? 'نشط' : 'Active';
    
    try {
      return formatDistance(login.toDate(), logout.toDate(), { 
        locale: isRtl ? ar : enUS,
        addSuffix: false 
      });
    } catch (e) {
      return '---';
    }
  };

  if (!mounted) return null;

  return (
    <div className="space-y-4 animate-in fade-in duration-700 pb-10" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm transition-colors">
            <History className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">{t('staff_sessions')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{t('login_sessions_desc')}</p>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="p-5 bg-primary/5 border border-primary/10 rounded-xl flex items-start gap-4 shadow-sm transition-colors">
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

      {/* Filter Bar */}
      <div className="bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-md border border-border shadow-sm transition-colors">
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
                "h-10 bg-background border-border/50 focus:ring-4 focus:ring-primary/5 rounded-md text-xs font-bold placeholder:text-muted-foreground/40 transition-all",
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

          <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive rounded-md transition-all shrink-0" onClick={handleReset}>
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Sessions Table */}
      <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50 transition-colors">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="h-14 border-b-border/30 hover:bg-transparent">
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('staff_member')}</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('login_time')}</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('logout_time')}</TableHead>
              <TableHead className="text-center font-black uppercase tracking-widest text-[10px]">{t('duration')}</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('device_type')}</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('location_and_ip')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                 <TableCell colSpan={6} className="h-48 text-center">
                    <div className="flex flex-col items-center justify-center gap-3 opacity-50">
                       <Loader2 className="w-8 h-8 animate-spin text-primary" />
                       <p className="text-xs font-black uppercase tracking-widest">{t('loading')}</p>
                    </div>
                 </TableCell>
              </TableRow>
            ) : filteredSessions.length > 0 ? filteredSessions.map((s) => (
              <TableRow key={s.id} className="hover:bg-muted/10 transition-colors h-16 border-b-border/20 last:border-0">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 rounded-md shadow-sm">
                      <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">{s.staffName?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-xs font-black">{s.staffName}</span>
                      <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter opacity-60">{t(s.role?.toLowerCase() as any)}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-[10px] font-mono font-bold text-muted-foreground ltr whitespace-nowrap">
                   <div className="flex items-center gap-1.5"><Clock className="w-3 h-3 text-green-500" /> {s.loginTime ? format(s.loginTime.toDate(), 'yyyy-MM-dd HH:mm') : '---'}</div>
                </TableCell>
                <TableCell className="text-[10px] font-mono font-bold text-muted-foreground ltr whitespace-nowrap">
                   <div className="flex items-center gap-1.5"><LogOut className="w-3 h-3 text-destructive" /> {s.logoutTime ? format(s.logoutTime.toDate(), 'yyyy-MM-dd HH:mm') : '---'}</div>
                </TableCell>
                <TableCell className="text-center">
                   <Badge variant="outline" className={cn(
                     "text-[9px] font-black border-none rounded-md px-3 py-1",
                     s.status === 'active' ? "bg-green-500/10 text-green-600 animate-pulse" : "bg-muted text-muted-foreground"
                   )}>
                      {getDuration(s.loginTime, s.logoutTime)}
                   </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-muted rounded shadow-sm border border-border/20">
                      <OSIcon os={s.deviceInfo?.platform || ''} />
                    </div>
                    <span className="text-[10px] font-bold text-foreground truncate max-w-[100px]">{s.deviceInfo?.platform || 'Desktop'}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold flex items-center gap-1"><MapPin className="w-2.5 h-2.5 text-primary" /> {s.location}</span>
                    <span className="text-[9px] font-mono text-muted-foreground opacity-70 ltr text-right">{s.ip}</span>
                  </div>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={6} className="h-48 text-center">
                  <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground/40 italic">
                    <Inbox className="w-12 h-12" />
                    <p className="text-sm font-bold">{isRtl ? 'لا توجد سجلات حالياً' : 'No records found'}</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
