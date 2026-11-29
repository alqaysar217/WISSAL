'use client';

import { useState, useEffect } from 'react';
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
  Mail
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

const mockSessions = [
  { id: '1', customer: 'سالم بن علي', device: 'iPhone 15 Pro', os: 'ios', location: 'Mukalla, Yemen', ip: '192.168.1.1', time: '2024-05-20 10:30', browser: 'Safari Mobile', email: 'salem@example.com', phone: '777000111' },
  { id: '2', customer: 'فاطمة باوزير', device: 'Samsung Galaxy S24', os: 'android', location: 'Seiyun, Yemen', ip: '172.16.0.42', time: '2024-05-20 09:12', browser: 'Chrome Mobile', email: 'fatima.b@example.com', phone: '777222333' },
  { id: '3', customer: 'خالد اليافعي', device: 'Windows 11 Pro', os: 'windows', location: 'Aden, Yemen', ip: '10.0.0.8', time: '2024-05-19 22:45', browser: 'Edge Desktop', email: 'khaled.y@example.com', phone: '770111222' },
  { id: '4', customer: 'سعيد بن ماضي', device: 'MacBook Air M2', os: 'macos', location: 'Sana\'a, Yemen', ip: '192.168.0.55', time: '2024-05-19 15:20', browser: 'Safari Desktop', email: 'saeed.m@example.com', phone: '771444555' },
  { id: '5', customer: 'أحمد المطور', device: 'Ubuntu Linux', os: 'linux', location: 'Remote', ip: '127.0.0.1', time: '2024-05-19 12:00', browser: 'Firefox', email: 'admin@bindowal.com', phone: '777111222' },
];

const OSIcon = ({ os, className }: { os: string, className?: string }) => {
  switch (os) {
    case 'android': return <Smartphone className={cn("w-4 h-4", className)} />;
    case 'ios': return <Smartphone className={cn("w-4 h-4 text-slate-400", className)} />;
    case 'windows': return <Monitor className={cn("w-4 h-4 text-blue-500", className)} />;
    case 'macos': return <Laptop className={cn("w-4 h-4 text-slate-500", className)} />;
    case 'linux': return <Terminal className={cn("w-4 h-4 text-orange-500", className)} />;
    default: return <Globe className={cn("w-4 h-4", className)} />;
  }
};

export default function LoginSessions() {
  const { t, lang } = useERP();
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // State for Viewing Customer from Session
  const [viewUser, setViewUser] = useState<any>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  
  const isRtl = lang === 'ar';

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
          <History className="w-6 h-6" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-2xl font-black text-foreground tracking-tight">{t('login_and_devices')}</h1>
          <p className="text-muted-foreground text-xs font-medium">مراقبة كافة عمليات تسجيل الدخول والأجهزة المرتبطة بحسابات العملاء</p>
        </div>
      </div>

      {/* Info Alert */}
      <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-lg flex gap-4 items-start">
         <div className="p-2 bg-white rounded shadow-sm text-blue-600"><ShieldCheck className="w-5 h-5" /></div>
         <div className="space-y-1">
            <p className="text-xs font-black">بروتوكول حماية الجلسات</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              يتم تسجيل هوية الجهاز والموقع الجغرافي لكل محاولة دخول. يتم إرسال تنبيه فوري للعميل عند تسجيل الدخول من جهاز جديد لم يسبق استخدامه.
            </p>
         </div>
      </div>

      {/* Unified Filters Bar */}
      <div className="bg-card/80 backdrop-blur-md p-3 rounded-md border border-border shadow-sm">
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
                "h-10 bg-background border-border/50 focus:ring-4 focus:ring-primary/5 rounded-md text-sm font-bold placeholder:text-muted-foreground/40 transition-all",
                isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
              )} 
              placeholder="البحث باسم العميل أو نوع الجهاز..." 
            />
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
                <Calendar className="w-3.5 h-3.5 text-primary" /> {t('period')}
                {(dateFrom || dateTo) && (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[8px] text-white animate-in zoom-in font-black">
                    {(dateFrom && dateTo) ? 2 : 1}
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 rounded-md border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</label>
                  <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-full h-9 px-3 rounded-md border border-input bg-background text-xs font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</label>
                  <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-full h-9 px-3 rounded-md border border-input bg-background text-xs font-bold" />
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
                <Filter className="w-3.5 h-3.5 text-primary" /> {t('filters')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 rounded-md border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
              <div className="space-y-4">
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">تصفية حسب النظام</p>
                <div className="grid grid-cols-1 gap-1">
                   {['iOS', 'Android', 'Windows', 'MacOS', 'Linux'].map(os => (
                     <button key={os} className="flex items-center gap-2 px-2 py-1.5 hover:bg-primary/5 rounded text-xs font-bold transition-colors">
                        <div className="w-4 h-4 border rounded border-primary/20" /> {os}
                     </button>
                   ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button variant="outline" className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
            <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
          </Button>

          <Button 
            variant="ghost" 
            size="icon" 
            className="h-10 w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/5 rounded-md transition-all shrink-0" 
            onClick={() => { setSearch(''); setDateFrom(''); setDateTo(''); }}
          >
            <RotateCcw className="w-4 h-4" />
          </Button>

        </div>
      </div>

      {/* Sessions Table */}
      <Card className="border-none shadow-sm overflow-hidden bg-card">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="h-14">
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('customer')}</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('device_type')}</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>الموقع والـ IP</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>وقت الدخول</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">المتصفح</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockSessions.map((s) => (
              <TableRow key={s.id} className="hover:bg-muted/10 transition-colors h-16 border-b-border/30 last:border-0">
                <TableCell>
                  <span className="text-xs font-black text-foreground">{s.customer}</span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-muted rounded">
                      <OSIcon os={s.os} />
                    </div>
                    <div className="flex flex-col">
                       <span className="text-[11px] font-bold">{s.device}</span>
                       <span className="text-[9px] text-muted-foreground uppercase">{s.os}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold flex items-center gap-1"><MapPin className="w-2.5 h-2.5 text-primary" /> {s.location}</span>
                    <span className="text-[9px] font-mono text-muted-foreground ltr text-right">{s.ip}</span>
                  </div>
                </TableCell>
                <TableCell>
                   <div className="flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground">
                      <Clock className="w-3 h-3" /> {s.time}
                   </div>
                </TableCell>
                <TableCell className="text-center">
                   <Badge variant="outline" className="text-[9px] font-bold border-muted-foreground/20">{s.browser}</Badge>
                </TableCell>
                <TableCell className="text-center">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                       <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted transition-colors rounded-md">
                          <MoreVertical className="w-4 h-4 text-muted-foreground" />
                       </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-60 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5">
                       <DropdownMenuItem 
                          onClick={() => { setViewUser({ name: s.customer, email: s.email, phone: s.phone, status: 'active', verified: true, joined: '2023-11-20' }); setIsViewOpen(true); }}
                          className="gap-2 text-xs py-3 cursor-pointer rounded-lg hover:bg-primary/5 transition-colors"
                        >
                          <Eye className="w-4 h-4 text-blue-500" /> 
                          {lang === 'ar' ? 'عرض بيانات العميل' : 'View Customer Details'}
                       </DropdownMenuItem>
                       
                       <DropdownMenuItem className="gap-2 text-xs py-3 cursor-pointer rounded-lg hover:bg-primary/5 transition-colors">
                          <Key className="w-4 h-4 text-primary" /> 
                          {t('reset_pass_link')}
                       </DropdownMenuItem>
                       
                       <div className="h-px bg-muted my-1" />
                       
                       <DropdownMenuItem className="gap-2 text-xs py-3 cursor-pointer rounded-lg text-orange-600 hover:bg-orange-50 transition-colors">
                          <UserX className="w-4 h-4" /> 
                          {t('ban_user')}
                       </DropdownMenuItem>
                       
                       <DropdownMenuItem className="gap-2 text-xs py-3 cursor-pointer rounded-lg text-destructive hover:bg-destructive/5 transition-colors">
                          <Trash2 className="w-4 h-4" /> 
                          {lang === 'ar' ? 'حذف الحساب نهائياً' : 'Delete Account Permanently'}
                       </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Customer View Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-2xl border-none shadow-2xl p-0 overflow-hidden rounded-xl bg-card">
          <div className="bg-premium-gradient p-8 text-white relative">
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
            <div className="flex items-center gap-5 relative z-10">
               <Avatar className="h-20 w-20 rounded-xl border-4 border-white/20 shadow-2xl">
                  <AvatarFallback className="bg-white/10 backdrop-blur-md text-2xl font-black">{viewUser?.name?.charAt(0)}</AvatarFallback>
               </Avatar>
               <div className={cn("flex flex-col gap-1", isRtl ? "text-right" : "text-left")}>
                  <DialogTitle className="text-2xl font-black">{viewUser?.name}</DialogTitle>
                  <div className="flex items-center gap-2">
                    <Badge className="text-[10px] font-black border-none bg-green-500 text-white">حساب نشط</Badge>
                    <Badge variant="outline" className="text-[10px] font-black border-white/20 text-white/80">عميل موثق</Badge>
                  </div>
               </div>
            </div>
          </div>

          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8" dir={isRtl ? 'rtl' : 'ltr'}>
             <div className="space-y-6">
                <div className="space-y-1">
                   <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-primary" /> رقم التواصل
                   </Label>
                   <p className="font-black text-sm ltr text-right">{viewUser?.phone}</p>
                </div>
                <div className="space-y-1">
                   <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-primary" /> البريد الإلكتروني
                   </Label>
                   <p className="font-bold text-sm ltr text-right text-primary">{viewUser?.email}</p>
                </div>
             </div>

             <div className="space-y-6">
                <div className="space-y-1">
                   <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-primary" /> تاريخ الانضمام
                   </Label>
                   <p className="font-bold text-sm">{viewUser?.joined}</p>
                </div>
                <div className="space-y-1">
                   <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> حالة التوثيق
                   </Label>
                   <p className="font-bold text-sm text-muted-foreground">موثق بالهوية الوطنية</p>
                </div>
             </div>

             <div className="md:col-span-2 pt-6 border-t">
                <div className="bg-primary/5 p-4 rounded-lg border border-primary/10 flex gap-4 items-start">
                   <div className="p-2 bg-white rounded shadow-sm text-primary"><UserIcon className="w-4 h-4" /></div>
                   <div className="space-y-1">
                      <p className="text-xs font-black">سجل الأمان</p>
                      <p className="text-[10px] text-muted-foreground leading-relaxed">
                         هذا العميل قام بـ ١٢ عملية دخول ناجحة خلال الأسبوع الحالي من ٣ أجهزة مختلفة. لا توجد بلاغات أمنية مسجلة على الحساب حتى الآن.
                      </p>
                   </div>
                </div>
             </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
