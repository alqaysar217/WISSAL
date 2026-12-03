
'use client';

import { useState, useMemo, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  UserX, 
  CheckCircle2, 
  AlertCircle,
  MoreVertical,
  Phone,
  Mail,
  Calendar,
  RotateCcw,
  Eye,
  Trash2,
  User as UserIcon,
  Loader2,
  Download,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  XCircle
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { useFirestore, useCollection, useMemoFirebase, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, where, doc, serverTimestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

export default function CustomerAccounts() {
  const { t, lang } = useERP();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [viewUser, setViewUser] = useState<any>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);

  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // جلب كافة المستخدمين بدور "عميل"
  const customersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'users'), where('role', '==', 'CUSTOMER'));
  }, [firestore]);

  const { data: customers, isLoading } = useCollection(customersQuery);

  const filteredUsers = useMemo(() => {
    if (!customers) return [];
    return customers.filter(u => {
      const searchLower = search.toLowerCase();
      const matchesSearch = 
        u.name?.toLowerCase().includes(searchLower) || 
        u.phone?.includes(search) ||
        u.email?.toLowerCase().includes(searchLower);
      
      const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
      
      const itemDate = u.createdAt ? (typeof u.createdAt === 'string' ? new Date(u.createdAt) : u.createdAt.toDate()) : null;
      const matchesFrom = !dateFrom || (itemDate && itemDate >= new Date(dateFrom));
      const matchesTo = !dateTo || (itemDate && itemDate <= new Date(dateTo));

      return matchesSearch && matchesStatus && matchesFrom && matchesTo;
    }).sort((a, b) => {
      const dateA = a.createdAt ? (typeof a.createdAt === 'string' ? new Date(a.createdAt).getTime() : a.createdAt.seconds * 1000) : 0;
      const dateB = b.createdAt ? (typeof b.createdAt === 'string' ? new Date(b.createdAt).getTime() : b.createdAt.seconds * 1000) : 0;
      return dateB - dateA;
    });
  }, [customers, search, statusFilter, dateFrom, dateTo]);

  const handleUpdateStatus = (userId: string, currentStatus: string) => {
    if (!firestore) return;
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    const userDocRef = doc(firestore, 'users', userId);
    
    updateDocumentNonBlocking(userDocRef, {
      status: newStatus,
      updatedAt: serverTimestamp()
    });

    toast({
      variant: newStatus === 'active' ? "success" : "destructive",
      title: newStatus === 'active' ? (isRtl ? "تم تفعيل الحساب" : "Account Activated") : (isRtl ? "تم حظر الحساب" : "Account Banned"),
      description: isRtl ? "تم تحديث حالة العميل بنجاح في النظام." : "Customer status updated successfully.",
    });
  };

  const handleToggleVerification = (userId: string, isVerified: boolean) => {
    if (!firestore) return;
    const userDocRef = doc(firestore, 'users', userId);
    
    updateDocumentNonBlocking(userDocRef, {
      verified: !isVerified,
      updatedAt: serverTimestamp()
    });

    toast({
      variant: "success",
      title: !isVerified ? (isRtl ? "تم التوثيق" : "Verified") : (isRtl ? "إلغاء التوثيق" : "Unverified"),
      description: isRtl ? "تم تحديث حالة توثيق الهوية للعميل." : "Identity verification status updated.",
    });
  };

  const handleDelete = (userId: string, userName: string) => {
    if (!window.confirm(isRtl ? `هل أنت متأكد من حذف حساب ${userName} نهائياً من النظام؟` : `Are you sure you want to permanently delete ${userName}?`)) return;
    
    const docRef = doc(firestore, 'users', userId);
    deleteDocumentNonBlocking(docRef);
    
    toast({
      variant: "success",
      title: isRtl ? "تم الحذف" : "Deleted",
      description: isRtl ? "تمت إزالة سجل العميل نهائياً من قاعدة البيانات." : "Customer record removed permanently.",
    });
  };

  const handleExport = () => {
    if (filteredUsers.length === 0) return;
    const headers = isRtl 
      ? "الاسم,الهاتف,البريد,الحالة,التوثيق,تاريخ الانضمام\n"
      : "Name,Phone,Email,Status,Verified,Joined\n";
    
    const rows = filteredUsers.map(u => {
      const dateStr = u.createdAt ? format(u.createdAt.toDate(), 'yyyy-MM-dd') : '---';
      return `"${u.name}","${u.phone}","${u.email}",${u.status === 'active' ? (isRtl ? 'نشط' : 'Active') : (isRtl ? 'موقف' : 'Inactive')},${u.verified ? (isRtl ? 'موثق' : 'Verified') : (isRtl ? 'غير موثق' : 'Unverified')},${dateStr}`;
    }).join("\n");

    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `customers_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  if (!mounted || isLoading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-4 opacity-50">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase tracking-widest">{t('loading')}</p>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-4 animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
            <Users className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">{t('customer_accounts')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{isRtl ? 'إدارة سجلات العملاء والتحقق من حالاتهم في النظام' : 'Manage customer records and verify status'}</p>
          </div>
        </div>
      </div>

      <div className="shrink-0 bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-md border border-border shadow-sm flex flex-wrap items-center gap-3">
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
            <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted rounded-md shadow-sm shrink-0">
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
            <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted rounded-md shadow-sm shrink-0">
              <Filter className="w-3.5 h-3.5 text-primary" /> {t('filters')}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-muted-foreground">{t('account_status')}</label>
                <Select value={statusFilter} onValueChange={setStatusFilter} dir={isRtl ? 'rtl' : 'ltr'}>
                  <SelectTrigger className="h-9 font-bold text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="font-bold">
                    <SelectItem value="all">{t('all_statuses')}</SelectItem>
                    <SelectItem value="active">{t('active')}</SelectItem>
                    <SelectItem value="inactive">{t('inactive')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <Button 
          variant="outline" 
          onClick={handleExport}
          className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
        </Button>

        <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive rounded-md" onClick={() => { setSearch(''); setStatusFilter('all'); setDateFrom(''); setDateTo(''); }}>
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      <Card className="flex-1 border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50 flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
          <table className="relative border-separate border-spacing-0 w-full text-sm">
            <thead className="sticky top-0 z-40 bg-muted">
              <tr className="h-14 border-b-border/30 hover:bg-transparent">
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('customer')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('account_status')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('identity')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('joined_date')}</th>
                <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4 w-24">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-card">
              {filteredUsers.length > 0 ? filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-primary/[0.02] transition-colors h-16 border-b-border/20 last:border-0">
                  <td className="px-4 border-b border-border/30">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 rounded-md shadow-sm border border-border/50">
                        <AvatarImage src={u.photoURL} className="object-cover" />
                        <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">{u.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-black text-foreground truncate">{u.name}</span>
                        <span className="text-[9px] text-muted-foreground ltr flex items-center gap-1 opacity-70 truncate"><Phone className="w-2.5 h-2.5" /> {u.phone}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 border-b border-border/30">
                    <Badge className={cn(
                      "text-[9px] font-black border-none rounded-md uppercase px-2 py-1",
                      u.status !== 'inactive' ? "bg-green-600/10 text-green-600" : "bg-destructive/10 text-destructive"
                    )}>
                      {u.status !== 'inactive' ? t('active') : t('inactive')}
                    </Badge>
                  </td>
                  <td className="px-4 border-b border-border/30">
                    <Badge variant="outline" className={cn(
                      "text-[9px] font-black border-none rounded-md px-2 py-1",
                      u.verified ? "bg-blue-50 text-blue-600 border-blue-100" : "bg-slate-50 text-slate-400"
                    )}>
                      {u.verified ? t('verified') : t('unverified')}
                    </Badge>
                  </td>
                  <td className="px-4 border-b border-border/30 text-[10px] font-mono font-bold text-muted-foreground ltr whitespace-nowrap">
                    {u.createdAt ? format(u.createdAt.toDate(), 'yyyy-MM-dd') : '---'}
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
                           onClick={() => { setViewUser(u); setIsViewOpen(true); }}
                           className="gap-2 text-[11px] py-3 cursor-pointer rounded-lg hover:bg-primary/5 transition-colors"
                          >
                            <Eye className="w-4 h-4 text-blue-500" /> 
                            {t('view_details')}
                         </DropdownMenuItem>
                         
                         <DropdownMenuItem 
                           onClick={() => handleToggleVerification(u.id, u.verified)}
                           className="gap-2 text-[11px] py-3 cursor-pointer rounded-lg hover:bg-primary/5 transition-colors"
                          >
                            <UserCheck className="w-4 h-4 text-green-600" /> 
                            {u.verified ? (isRtl ? "إلغاء التوثيق" : "Unverify") : t('verify_account')}
                         </DropdownMenuItem>

                         <DropdownMenuItem 
                           onClick={() => handleUpdateStatus(u.id, u.status)}
                           className={cn("gap-2 text-[11px] py-3 cursor-pointer rounded-lg transition-colors", u.status === 'active' ? "text-orange-600 hover:bg-orange-50" : "text-green-600 hover:bg-green-50")}
                          >
                            {u.status === 'active' ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                            {u.status === 'active' ? (isRtl ? "حظر / إيقاف الحساب" : "Ban Account") : (isRtl ? "تنشيط الحساب" : "Activate Account")}
                         </DropdownMenuItem>

                         <div className="h-px bg-muted my-1" />
                         
                         <DropdownMenuItem 
                           onClick={() => handleDelete(u.id, u.name)}
                           className="gap-2 text-[11px] py-3 cursor-pointer rounded-lg text-destructive hover:bg-destructive/5 transition-colors"
                         >
                            <Trash2 className="w-4 h-4" /> 
                            {t('delete_account')}
                         </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="h-48 text-center text-muted-foreground italic opacity-50 font-bold">
                     <div className="flex flex-col items-center justify-center gap-3">
                        <Users className="w-12 h-12 opacity-20" />
                        <span>{isRtl ? 'لا يوجد عملاء متاحون في النظام حالياً.' : 'No customers available in the system.'}</span>
                     </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* بطاقة بيانات العميل التقنية */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-2xl border-none shadow-2xl p-0 overflow-hidden rounded-xl bg-card">
          <div className="bg-premium-gradient p-8 text-white relative">
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
            <div className="relative z-10">
              <div className="flex items-center gap-5">
                 <Avatar className="h-20 w-20 rounded-xl border-4 border-white/20 shadow-2xl overflow-hidden bg-white/10">
                    <AvatarImage src={viewUser?.photoURL} className="object-cover" />
                    <AvatarFallback className="bg-white/10 backdrop-blur-md text-2xl font-black">{viewUser?.name?.charAt(0)}</AvatarFallback>
                 </Avatar>
                 <div className={cn("flex flex-col gap-1", isRtl ? "text-right" : "text-left")}>
                    <DialogTitle className="text-2xl font-black">{viewUser?.name}</DialogTitle>
                    <div className="flex items-center gap-2">
                      <Badge className={cn("text-[10px] font-black border-none uppercase", viewUser?.status === 'active' ? "bg-green-500" : "bg-destructive")}>
                        {viewUser?.status === 'active' ? t('active') : t('inactive')}
                      </Badge>
                      <Badge variant="outline" className="border-white/20 text-white/80 font-black text-[10px] uppercase">
                        {viewUser?.verified ? t('verified') : t('unverified')}
                      </Badge>
                    </div>
                 </div>
              </div>
            </div>
          </div>
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8" dir={isRtl ? 'rtl' : 'ltr'}>
             <div className="space-y-6">
                <div className="space-y-1">
                   <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-primary" /> {t('phone')}
                   </Label>
                   <p className="font-black text-sm ltr text-right">{viewUser?.phone}</p>
                </div>
                <div className="space-y-1">
                   <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-primary" /> {t('email')}
                   </Label>
                   <p className="font-bold text-sm ltr text-right text-primary">{viewUser?.email}</p>
                </div>
             </div>
             <div className="space-y-6">
                <div className="space-y-1">
                   <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-primary" /> {t('joined_date')}
                   </Label>
                   <p className="font-bold text-sm">{viewUser?.createdAt ? format(viewUser.createdAt.toDate(), 'yyyy-MM-dd') : '---'}</p>
                </div>
                <div className="space-y-1">
                   <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'حالة الهوية' : 'ID Status'}
                   </Label>
                   <div className="flex items-center gap-2">
                      {viewUser?.verified ? (
                        <div className="flex items-center gap-1.5 text-green-600 font-bold text-xs">
                          <CheckCircle2 className="w-4 h-4" /> {t('verified')}
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-muted-foreground font-bold text-xs italic">
                          <ShieldAlert className="w-4 h-4" /> {t('unverified')}
                        </div>
                      )}
                   </div>
                </div>
             </div>

             <div className="md:col-span-2 pt-6 border-t">
                <div className="bg-primary/5 p-4 rounded-lg border border-primary/10 flex gap-4 items-start shadow-inner">
                   <div className="p-2 bg-background rounded-lg shadow-sm text-primary shrink-0 border border-border/50">
                      <ShieldCheck className="w-4 h-4" />
                   </div>
                   <div className="space-y-1">
                      <p className="text-[11px] font-black uppercase tracking-tight">{isRtl ? 'ملاحظة أمنية' : 'Security Note'}</p>
                      <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
                        {isRtl 
                          ? 'بيانات العميل مسجلة وموثقة وفقاً لسياسة الخصوصية الصارمة في بنك بن دول. يتم مراقبة أي وصول لهذه البيانات في سجل التدقيق.' 
                          : 'Customer data is documented according to strict privacy policies. Any access to this data is monitored in the audit log.'}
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
