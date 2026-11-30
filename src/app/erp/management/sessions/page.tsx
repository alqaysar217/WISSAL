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
  User as UserIcon,
  LogOut,
  ArrowRight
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

const mockStaffSessions = [
  { id: '1', staff: 'أحمد المطور', role: 'admin', device: 'MacBook Pro M3', os: 'macos', location: 'Mukalla, Yemen', ip: '10.0.0.45', login: '2024-05-20 08:00', logout: '2024-05-20 16:05', duration: '8h 5m' },
  { id: '2', staff: 'سارة محمد', role: 'manager', device: 'iPad Pro', os: 'ios', location: 'Mukalla, Yemen', ip: '10.0.0.12', login: '2024-05-20 08:02', logout: '2024-05-20 16:10', duration: '8h 8m' },
  { id: '3', staff: 'عمر المختار', role: 'employee', device: 'Windows 11 PC', os: 'windows', location: 'Seiyun, Yemen', ip: '192.168.10.5', login: '2024-05-20 16:00', logout: '---', duration: 'Active' },
  { id: '4', staff: 'خالد بن علي', role: 'employee', device: 'Windows 11 PC', os: 'windows', location: 'Aden, Yemen', ip: '172.16.0.4', login: '2024-05-20 16:05', logout: '---', duration: 'Active' },
];

const OSIcon = ({ os, className }: { os: string, className?: string }) => {
  switch (os) {
    case 'android': return <Smartphone className={cn("w-4 h-4", className)} />;
    case 'ios': return <Smartphone className={cn("w-4 h-4 text-slate-400", className)} />;
    case 'windows': return <Monitor className={cn("w-4 h-4 text-blue-500", className)} />;
    case 'macos': return <Laptop className={cn("w-4 h-4 text-slate-500", className)} />;
    default: return <Globe className={cn("w-4 h-4", className)} />;
  }
};

export default function StaffSessions() {
  const { t, lang } = useERP();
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

  const filteredSessions = useMemo(() => {
    return mockStaffSessions.filter(s => {
      const matchesSearch = s.staff.toLowerCase().includes(search.toLowerCase()) || s.device.toLowerCase().includes(search.toLowerCase());
      const matchesOS = osFilter === 'all' || s.os === osFilter;
      
      const sessionDate = new Date(s.login.split(' ')[0]);
      const matchesFrom = !dateFrom || sessionDate >= new Date(dateFrom);
      const matchesTo = !dateTo || sessionDate <= new Date(dateTo);

      return matchesSearch && matchesOS && matchesFrom && matchesTo;
    });
  }, [search, osFilter, dateFrom, dateTo]);

  const handleReset = () => {
    setSearch('');
    setDateFrom('');
    setDateTo('');
    setOsFilter('all');
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6 animate-in fade-in duration-700 pb-10" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
            <History className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('staff_sessions')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{isRtl ? 'مراقبة سجلات الدخول والخروج والنشاط العملياتي لموظفي النظام' : 'Monitor login/logout logs and operational activity of system staff'}</p>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl flex items-start gap-4 shadow-sm">
         <div className="p-2.5 bg-white rounded-lg shadow-sm text-primary shrink-0">
            <ShieldCheck className="w-5 h-5" />
         </div>
         <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-tight">{isRtl ? 'بروتوكول حماية جلسات الموظفين' : 'Staff Session Protection Protocol'}</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              {isRtl 
                ? 'يتم توثيق كافة الجلسات الإدارية آلياً مع تسجيل الموقع الجغرافي وبصمة الجهاز لضمان أعلى مستويات الأمان البنكي والامتثال للرقابة الداخلية.'
                : 'All administrative sessions are automatically documented with geo-location and device fingerprinting to ensure maximum banking security and compliance.'}
            </p>
         </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-card/80 backdrop-blur-md p-3 rounded-xl border border-border shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          
          {/* 1. Search */}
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
              placeholder={isRtl ? 'البحث باسم الموظف أو الجهاز...' : 'Search by staff or device...'} 
            />
          </div>

          {/* 2. Period Selection */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
                <Calendar className="w-3.5 h-3.5 text-primary" /> {t('period')}
                {(dateFrom || dateTo) && <span className="w-4 h-4 flex items-center justify-center bg-primary text-white text-[8px] rounded-full font-black">!</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</label>
                  <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full h-9 px-2 rounded-md border text-xs font-bold focus:ring-2 focus:ring-primary/20 outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</label>
                  <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full h-9 px-2 rounded-md border text-xs font-bold focus:ring-2 focus:ring-primary/20 outline-none" />
                </div>
              </div>
            </PopoverContent>
          </Popover>

          {/* 3. OS Filter */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
                <Filter className="w-3.5 h-3.5 text-primary" /> {t('filters')}
                {osFilter !== 'all' && <span className="w-4 h-4 flex items-center justify-center bg-primary text-white text-[8px] rounded-full font-black">1</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 p-1 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
               <p className="text-[9px] font-black uppercase text-muted-foreground p-2 border-b">{isRtl ? 'نظام التشغيل' : 'Operating System'}</p>
               {['all', 'ios', 'android', 'windows', 'macos'].map(os => (
                 <button 
                  key={os} 
                  onClick={() => setOsFilter(os)}
                  className={cn(
                    "w-full text-right px-3 py-2 text-[11px] font-bold hover:bg-primary/5 transition-colors rounded-md flex items-center justify-between",
                    osFilter === os ? "bg-primary/5 text-primary" : "text-foreground"
                  )}
                 >
                    {os === 'all' ? (isRtl ? 'كل الأنظمة' : 'All OS') : os.toUpperCase()}
                    {os !== 'all' && <OSIcon os={os} className="w-3 h-3 opacity-50" />}
                 </button>
               ))}
            </PopoverContent>
          </Popover>

          {/* 4. Export */}
          <Button variant="outline" className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm">
            <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
          </Button>

          {/* 5. Reset */}
          <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive rounded-md transition-all" onClick={handleReset}>
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Sessions Table */}
      <Card className="border-none shadow-xl overflow-hidden bg-card rounded-2xl border border-border/50">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="h-14 border-b-border/30">
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('customer')}</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('login_time')}</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('logout_time')}</TableHead>
              <TableHead className="text-center font-black uppercase tracking-widest text-[10px]">{t('duration')}</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('device_type')}</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('location_and_ip')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSessions.length > 0 ? filteredSessions.map((s) => (
              <TableRow key={s.id} className="hover:bg-muted/10 transition-colors h-16 border-b-border/20">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 rounded-md">
                      <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">{s.staff.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-xs font-black">{s.staff}</span>
                      <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter opacity-60">{t(s.role as any)}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-[10px] font-mono font-bold text-muted-foreground ltr whitespace-nowrap">
                   <div className="flex items-center gap-1.5"><Clock className="w-3 h-3 text-green-500" /> {s.login}</div>
                </TableCell>
                <TableCell className="text-[10px] font-mono font-bold text-muted-foreground ltr whitespace-nowrap">
                   <div className="flex items-center gap-1.5"><LogOut className="w-3 h-3 text-destructive" /> {s.logout}</div>
                </TableCell>
                <TableCell className="text-center">
                   <Badge variant="outline" className={cn(
                     "text-[9px] font-black border-none rounded-md px-3",
                     s.duration === 'Active' ? "bg-green-500/10 text-green-600 animate-pulse" : "bg-muted text-muted-foreground"
                   )}>
                      {s.duration}
                   </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-muted rounded shadow-sm">
                      <OSIcon os={s.os} />
                    </div>
                    <span className="text-[10px] font-bold text-foreground">{s.device}</span>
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
                    <History className="w-12 h-12" />
                    <p className="text-sm font-bold">{isRtl ? 'لا توجد سجلات مطابقة لخيارات التصفية' : 'No logs matching filter options'}</p>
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
