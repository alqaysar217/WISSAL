'use client';

import { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  UserX, 
  Key, 
  Download, 
  CheckCircle2, 
  AlertCircle,
  MoreVertical,
  Phone,
  Mail,
  Calendar,
  RotateCcw,
  Eye,
  Trash2,
  User as UserIcon
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const mockUsers = [
  { id: '1', name: 'سالم بن علي', phone: '777000111', email: 'salem@example.com', status: 'active', verified: true, joined: '2024-01-15' },
  { id: '2', name: 'فاطمة باوزير', phone: '777222333', email: 'fatima.b@example.com', status: 'active', verified: true, joined: '2024-02-10' },
  { id: '3', name: 'خالد اليافعي', phone: '770111222', email: 'khaled.y@example.com', status: 'banned', verified: false, joined: '2024-03-05' },
  { id: '4', name: 'سعيد بن ماضي', phone: '771444555', email: 'saeed.m@example.com', status: 'active', verified: false, joined: '2024-04-20' },
];

export default function CustomerAccounts() {
  const { t, lang } = useERP();
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [status, setStatus] = useState('all');

  // State for User Details View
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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
            <Users className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('customer_accounts')}</h1>
            <p className="text-muted-foreground text-xs font-medium">إدارة كافة حسابات العملاء المسجلين في تطبيق وصال بنك بن دول</p>
          </div>
        </div>
      </div>

      {/* Stats Summary - Compact */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
         <Card className="bg-card shadow-sm border-none">
            <CardContent className="p-4 flex items-center gap-4">
               <div className="p-2.5 bg-green-500/10 rounded-lg text-green-600"><CheckCircle2 className="w-5 h-5" /></div>
               <div>
                  <p className="text-[10px] font-black uppercase text-muted-foreground">{t('verified')}</p>
                  <p className="text-xl font-black font-mono">1,240</p>
               </div>
            </CardContent>
         </Card>
         <Card className="bg-card shadow-sm border-none">
            <CardContent className="p-4 flex items-center gap-4">
               <div className="p-2.5 bg-orange-500/10 rounded-lg text-orange-600"><AlertCircle className="w-5 h-5" /></div>
               <div>
                  <p className="text-[10px] font-black uppercase text-muted-foreground">{t('unverified')}</p>
                  <p className="text-xl font-black font-mono">342</p>
               </div>
            </CardContent>
         </Card>
         <Card className="bg-card shadow-sm border-none">
            <CardContent className="p-4 flex items-center gap-4">
               <div className="p-2.5 bg-destructive/10 rounded-lg text-destructive"><UserX className="w-5 h-5" /></div>
               <div>
                  <p className="text-[10px] font-black uppercase text-muted-foreground">المحظورون</p>
                  <p className="text-xl font-black font-mono">12</p>
               </div>
            </CardContent>
         </Card>
      </div>

      {/* Unified Filters Bar */}
      <div className="bg-card/80 backdrop-blur-md p-3 rounded-md border border-border shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          
          <div className="relative flex-1 min-w-[200px] group">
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
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">حالة الحساب</label>
                  <Select value={status} onValueChange={setStatus} dir={isRtl ? 'rtl' : 'ltr'}>
                    <SelectTrigger className="h-9 font-bold text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">كل الحالات</SelectItem>
                      <SelectItem value="active">نشط</SelectItem>
                      <SelectItem value="banned">محظور</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button variant="outline" className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
            <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
          </Button>

          <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive rounded-md" onClick={() => { setSearch(''); setDateFrom(''); setDateTo(''); setStatus('all'); }}>
            <RotateCcw className="w-4 h-4" />
          </Button>

        </div>
      </div>

      {/* Table */}
      <Card className="border-none shadow-sm overflow-hidden bg-card">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="h-14">
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('customer')}</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>حالة الحساب</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>الهوية</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>تاريخ الانضمام</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockUsers.map((u) => (
              <TableRow key={u.id} className="hover:bg-muted/10 transition-colors h-16 border-b-border/30">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 rounded-md">
                      <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">{u.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-xs font-black">{u.name}</span>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-[9px] text-muted-foreground ltr flex items-center gap-1"><Phone className="w-2.5 h-2.5" /> {u.phone}</span>
                        <span className="text-[9px] text-muted-foreground ltr flex items-center gap-1 opacity-60"><Mail className="w-2.5 h-2.5" /> {u.email}</span>
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={cn(
                    "text-[9px] font-black border-none rounded-md uppercase",
                    u.status === 'active' ? "bg-green-600/10 text-green-600" : "bg-destructive/10 text-destructive"
                  )}>
                    {u.status === 'active' ? 'نشط' : 'محظور'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    {u.verified ? (
                      <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-100 text-[9px] font-black">موثق</Badge>
                    ) : (
                      <Badge variant="outline" className="bg-slate-50 text-slate-400 border-slate-200 text-[9px] font-black">غير موثق</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-[11px] font-mono text-muted-foreground">
                  <div className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /> {u.joined}</div>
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
                         onClick={() => { setViewUser(u); setIsViewOpen(true); }}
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

      {/* User Details Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-2xl border-none shadow-2xl p-0 overflow-hidden rounded-xl bg-card">
          <div className="bg-premium-gradient p-8 text-white relative">
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
            <DialogHeader className="relative z-10">
              <div className="flex items-center gap-5">
                 <Avatar className="h-20 w-20 rounded-xl border-4 border-white/20 shadow-2xl">
                    <AvatarFallback className="bg-white/10 backdrop-blur-md text-2xl font-black">{viewUser?.name?.charAt(0)}</AvatarFallback>
                 </Avatar>
                 <div className={cn("flex flex-col gap-1", isRtl ? "text-right" : "text-left")}>
                    <DialogTitle className="text-2xl font-black">{viewUser?.name}</DialogTitle>
                    <div className="flex items-center gap-2">
                      <Badge className={cn("text-[10px] font-black border-none", viewUser?.status === 'active' ? "bg-green-500 text-white" : "bg-destructive text-white")}>
                         {viewUser?.status === 'active' ? 'حساب نشط' : 'حساب محظور'}
                      </Badge>
                      <Badge variant="outline" className="text-[10px] font-black border-white/20 text-white/80">
                         {viewUser?.verified ? 'عميل موثق' : 'غير موثق'}
                      </Badge>
                    </div>
                 </div>
              </div>
            </DialogHeader>
          </div>

          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8" dir={isRtl ? 'rtl' : 'ltr'}>
             <div className="space-y-6">
                <div className="space-y-1">
                   <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-primary" /> رقم التواصل المعتمد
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
                      <Calendar className="w-3.5 h-3.5 text-primary" /> تاريخ التسجيل في وصال
                   </Label>
                   <p className="font-bold text-sm">{viewUser?.joined}</p>
                </div>
                <div className="space-y-1">
                   <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> نظام التحقق من الهوية
                   </Label>
                   <p className="font-bold text-sm text-muted-foreground">
                      {viewUser?.verified ? 'تم التحقق عبر الوثائق الرسمية' : 'بانتظار رفع وثائق الهوية'}
                   </p>
                </div>
             </div>

             <div className="md:col-span-2 pt-6 border-t">
                <div className="bg-primary/5 p-4 rounded-lg border border-primary/10 flex gap-4 items-start">
                   <div className="p-2 bg-white rounded shadow-sm text-primary"><UserIcon className="w-4 h-4" /></div>
                   <div className="space-y-1">
                      <p className="text-xs font-black">ملاحظة أمنية</p>
                      <p className="text-[10px] text-muted-foreground leading-relaxed">
                         يتم تتبع كافة العمليات التي يقوم بها هذا العميل لضمان أمان الحساب. يمكنك حظر الحساب فوراً في حال الاشتباه بأي نشاط غير قانوني.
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
