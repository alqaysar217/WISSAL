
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
  Info,
  ShieldAlert,
  UserCheck,
  UserMinus,
  XCircle,
  AlertTriangle
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { useFirestore, useCollection, useMemoFirebase, useAuth, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, where, doc, getDoc, serverTimestamp } from 'firebase/firestore';
import { sendPasswordResetEmail } from 'firebase/auth';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

type ConfirmAction = 'BAN' | 'ACTIVATE' | 'VERIFY' | 'UNVERIFY' | 'DELETE' | null;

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
  const auth = useAuth();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [osFilter, setOsFilter] = useState('all');

  // State for View Details
  const [viewUser, setViewUser] = useState<any>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  // Confirmation States
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [activeAction, setActiveAction] = useState<ConfirmAction>(null);
  const [targetUser, setTargetUser] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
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
        return dateB - dateA;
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
      return `"${s.staffName}","${login}","${s.deviceInfo?.platform || 'N/A'}","${s.location || 'N/A'}","${s.ip || 'N/A'}","${s.browser || 'N/A'}"`;
    }).join("\n");

    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `customer_sessions_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  const openViewDetails = async (session: any) => {
    setViewUser(session);
    setIsViewOpen(true);
    setIsLoadingProfile(true);
    
    if (firestore && session.staffId) {
      try {
        const userDoc = await getDoc(doc(firestore, 'users', session.staffId));
        if (userDoc.exists()) {
          setViewUser({ ...session, ...userDoc.data() });
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoadingProfile(false);
      }
    } else {
      setIsLoadingProfile(false);
    }
  };

  const openConfirm = (session: any, action: ConfirmAction) => {
    setTargetUser(session);
    setActiveAction(action);
    setIsConfirmOpen(true);
  };

  const executeAction = async () => {
    if (!firestore || !targetUser || !activeAction) return;
    setIsProcessing(true);

    const userId = targetUser.staffId;
    if (!userId) {
       toast({ variant: "destructive", title: "Error", description: "Missing User ID" });
       setIsProcessing(false);
       return;
    }

    const userDocRef = doc(firestore, 'users', userId);

    try {
      if (activeAction === 'DELETE') {
        deleteDocumentNonBlocking(userDocRef);
        toast({ variant: "success", title: t('delete'), description: t('account_deleted_toast') });
      } else if (activeAction === 'BAN' || activeAction === 'ACTIVATE') {
        const newStatus = activeAction === 'BAN' ? 'inactive' : 'active';
        updateDocumentNonBlocking(userDocRef, { status: newStatus, updatedAt: serverTimestamp() });
        toast({ 
          variant: newStatus === 'active' ? "success" : "destructive", 
          title: newStatus === 'active' ? t('account_activated_toast') : t('account_banned_toast'), 
          description: t('status_updated_desc') 
        });
      } else if (activeAction === 'VERIFY' || activeAction === 'UNVERIFY') {
        const newVerified = activeAction === 'VERIFY';
        updateDocumentNonBlocking(userDocRef, { verified: newVerified, updatedAt: serverTimestamp() });
        toast({ 
          variant: "success", 
          title: newVerified ? t('identity_verified_toast') : t('identity_unverified_toast'), 
          description: t('identity_updated_desc') 
        });
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Action failed" });
    } finally {
      setIsProcessing(false);
      setIsConfirmOpen(false);
      setActiveAction(null);
      setTargetUser(null);
    }
  };

  const handleResetPassword = async (email?: string) => {
    if (!auth || !email) return;
    try {
      await sendPasswordResetEmail(auth, email);
      toast({
        variant: "success",
        title: t('reset_pass_link'),
        description: isRtl ? `تم إرسال الرابط إلى: ${email}` : `Reset link sent to: ${email}`,
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to send email" });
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
                            onClick={() => openViewDetails(s)}
                            className="gap-2 text-[11px] py-3 cursor-pointer rounded-lg hover:bg-primary/5 transition-colors"
                          >
                            <Eye className="w-4 h-4 text-blue-500" /> 
                            {t('view_details')}
                         </DropdownMenuItem>

                         <DropdownMenuItem 
                           onClick={() => openConfirm(s, s.verified ? 'UNVERIFY' : 'VERIFY')}
                           className="gap-2 text-[11px] py-3 cursor-pointer rounded-lg hover:bg-primary/5 transition-colors"
                          >
                            <UserCheck className="w-4 h-4 text-green-600" /> 
                            {s.verified ? t('unverify') : t('verify_account')}
                         </DropdownMenuItem>

                         <DropdownMenuItem 
                           onClick={() => openConfirm(s, s.status === 'active' ? 'BAN' : 'ACTIVATE')}
                           className={cn("gap-2 text-[11px] py-3 cursor-pointer rounded-lg transition-colors", s.status === 'active' ? "text-orange-600 hover:bg-orange-50" : "text-green-600 hover:bg-green-50")}
                          >
                            {s.status === 'active' ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                            {s.status === 'active' ? t('ban_account') : t('activate_account')}
                         </DropdownMenuItem>
                         
                         <DropdownMenuItem 
                           onClick={() => handleResetPassword(s.email)}
                           className="gap-2 text-[11px] py-3 cursor-pointer rounded-lg hover:bg-primary/5 transition-colors"
                          >
                            <Key className="w-4 h-4 text-primary" /> 
                            {t('reset_pass_link')}
                         </DropdownMenuItem>
                         
                         <div className="h-px bg-muted my-1" />
                         
                         <DropdownMenuItem 
                           onClick={() => openConfirm(s, 'DELETE')}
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

      {/* Expanded View Details Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-2xl border-none shadow-2xl p-0 overflow-hidden rounded-2xl bg-card transition-colors">
          <div className="bg-premium-gradient p-8 text-white relative">
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
            <div className="relative z-10">
              <div className="flex items-center gap-6">
                 <div className="relative">
                    <Avatar className="h-24 w-24 rounded-2xl border-4 border-white/20 shadow-2xl overflow-hidden bg-white/10">
                       <AvatarImage src={viewUser?.photoURL} className="object-cover" />
                       <AvatarFallback className="bg-white/10 backdrop-blur-md text-3xl font-black">{viewUser?.staffName?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    {viewUser?.verified && (
                       <div className="absolute -bottom-2 -right-2 bg-blue-500 p-1.5 rounded-lg border-4 border-card shadow-lg">
                          <CheckCircle2 className="w-4 h-4 text-white" />
                       </div>
                    )}
                 </div>
                 <div className={cn("flex flex-col gap-2", isRtl ? "text-right" : "text-left")}>
                    <DialogTitle className="text-2xl font-black tracking-tight">{viewUser?.staffName}</DialogTitle>
                    <div className="flex items-center gap-2">
                      <Badge className={cn("text-[10px] font-black border-none uppercase px-3 py-1 rounded-md shadow-sm", viewUser?.status !== 'inactive' ? "bg-green-500 text-white" : "bg-destructive text-white")}>
                        {viewUser?.status !== 'inactive' ? t('status_active') : t('status_inactive')}
                      </Badge>
                      <Badge variant="outline" className="border-white/20 text-white/80 font-black text-[10px] uppercase px-3 py-1 rounded-md">
                        {t('customer')}
                      </Badge>
                    </div>
                 </div>
              </div>
            </div>
          </div>
          
          <div className="p-8 md:p-10 overflow-y-auto max-h-[60vh] custom-scrollbar" dir={isRtl ? 'rtl' : 'ltr'}>
             {isLoadingProfile ? (
               <div className="flex flex-col items-center justify-center py-12 gap-4 opacity-50">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-[10px] font-black uppercase">{t('loading')}</p>
               </div>
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                  {/* Account Information */}
                  <div className="space-y-6">
                     <h3 className="text-xs font-black uppercase text-primary border-b pb-2 flex items-center gap-2">
                        <UserIcon className="w-4 h-4" /> {isRtl ? 'معلومات الحساب' : 'Account Info'}
                     </h3>
                     <div className="space-y-4">
                        <div className="space-y-1">
                           <Label className="text-[9px] font-black uppercase text-muted-foreground">{t('phone')}</Label>
                           <p className="font-black text-sm ltr text-left bg-muted/30 p-2.5 rounded-lg border border-primary/5">{viewUser?.phone || '---'}</p>
                        </div>
                        <div className="space-y-1">
                           <Label className="text-[9px] font-black uppercase text-muted-foreground">{t('email')}</Label>
                           <p className="font-bold text-sm ltr text-left text-primary bg-muted/30 p-2.5 rounded-lg border border-primary/5">{viewUser?.email || '---'}</p>
                        </div>
                        <div className="space-y-1">
                           <Label className="text-[9px] font-black uppercase text-muted-foreground">{t('joined_date')}</Label>
                           <p className="font-bold text-sm bg-muted/30 p-2.5 rounded-lg border border-primary/5">{viewUser?.createdAt ? format(viewUser.createdAt.toDate(), 'yyyy-MM-dd') : '---'}</p>
                        </div>
                     </div>
                  </div>

                  {/* Session & Device Technical Data */}
                  <div className="space-y-6">
                     <h3 className="text-xs font-black uppercase text-orange-600 border-b pb-2 flex items-center gap-2">
                        <Terminal className="w-4 h-4" /> {isRtl ? 'البيانات الفنية للجلسة' : 'Technical Details'}
                     </h3>
                     <div className="space-y-4">
                        <div className="space-y-1">
                           <Label className="text-[9px] font-black uppercase text-muted-foreground">{isRtl ? 'الموقع و IP' : 'Location & IP'}</Label>
                           <div className="bg-muted/30 p-2.5 rounded-lg border border-primary/5 flex flex-col gap-1">
                              <span className="text-xs font-bold flex items-center gap-1"><MapPin className="w-3 h-3 text-primary" /> {viewUser?.location || t('unknown_location')}</span>
                              <span className="text-[10px] font-mono text-muted-foreground ltr text-right">{viewUser?.ip || '---'}</span>
                           </div>
                        </div>
                        <div className="space-y-1">
                           <Label className="text-[9px] font-black uppercase text-muted-foreground">{isRtl ? 'بصمة الجهاز' : 'Device Footprint'}</Label>
                           <div className="bg-muted/30 p-2.5 rounded-lg border border-primary/5 flex items-center justify-between">
                              <span className="text-xs font-bold flex items-center gap-2">
                                 <OSIcon os={viewUser?.deviceInfo?.platform || ''} />
                                 {formatTechName(viewUser?.deviceInfo?.platform)}
                              </span>
                              <Badge variant="outline" className="text-[8px] font-black uppercase">{viewUser?.deviceInfo?.platform?.toLowerCase().includes('win') ? t('desktop') : t('mobile')}</Badge>
                           </div>
                        </div>
                        <div className="space-y-1">
                           <Label className="text-[9px] font-black uppercase text-muted-foreground">{t('browser')}</Label>
                           <div className="bg-muted/30 p-2.5 rounded-lg border border-primary/5 flex items-center gap-2">
                              <Globe className="w-3.5 h-3.5 text-blue-500" />
                              <span className="text-xs font-bold">{formatTechName(viewUser?.browser)}</span>
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="md:col-span-2 pt-6 border-t border-dashed">
                     <div className="bg-primary/5 p-5 rounded-xl border border-primary/10 flex gap-4 items-start shadow-inner">
                        <div className="p-2.5 bg-background rounded-xl shadow-sm text-primary shrink-0 border border-border/50">
                           <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div className="space-y-1">
                           <p className="text-[11px] font-black uppercase tracking-tight text-foreground">{isRtl ? 'بروتوكول الأمان والامتثال' : 'Security & Compliance'}</p>
                           <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
                             {isRtl 
                               ? 'يتم رصد هذه البيانات لضمان عدم تعرض حساب العميل لمحاولات دخول مشبوهة. في حال لاحظت نشاطاً من موقع غريب أو جهاز غير مألوف، يرجى التواصل مع العميل فوراً وتجميد الحساب احترازياً.' 
                               : 'This data is monitored to ensure the account is not subject to suspicious login attempts. If you notice activity from an odd location or device, please contact the customer and freeze the account.'}
                           </p>
                        </div>
                     </div>
                  </div>
               </div>
             )}
             
             <div className="mt-8 flex justify-end">
                <Button variant="outline" className="h-10 px-8 rounded-lg font-black text-xs gap-2 border-primary/10 hover:bg-primary/5" onClick={() => setIsViewOpen(false)}>
                   <XCircle className="w-4 h-4" /> {isRtl ? 'إغلاق البطاقة' : 'Close Card'}
                </Button>
             </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Unified Action Confirmation Dialog */}
      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent className="max-w-[340px] rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card animate-in fade-in zoom-in-95 duration-300">
           <div className={cn(
             "p-6 text-white flex flex-col items-center text-center gap-4",
             activeAction === 'DELETE' ? "bg-gradient-to-br from-red-600 to-red-800" :
             activeAction === 'BAN' ? "bg-gradient-to-br from-orange-500 to-orange-700" :
             "bg-premium-gradient"
           )}>
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-xl">
                 {activeAction === 'DELETE' && <Trash2 className="w-8 h-8" />}
                 {activeAction === 'BAN' && <XCircle className="w-8 h-8" />}
                 {activeAction === 'ACTIVATE' && <CheckCircle2 className="w-8 h-8" />}
                 {activeAction === 'VERIFY' && <ShieldCheck className="w-8 h-8" />}
                 {activeAction === 'UNVERIFY' && <UserMinus className="w-8 h-8" />}
              </div>
              <div className="space-y-1">
                 <h3 className="text-lg font-black">{isRtl ? 'تأكيد الإجراء المصرفي' : 'Confirm Action'}</h3>
                 <p className="text-white/70 text-[11px] font-medium leading-relaxed">
                    {isRtl ? `أنت على وشك تنفيذ إجراء على حساب "${targetUser?.staffName}"` : `You are about to perform an action on "${targetUser?.staffName}"`}
                 </p>
              </div>
           </div>

           <div className="p-6 space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
              <div className="p-4 bg-muted/40 rounded-xl border border-border/50 text-center">
                 <p className="text-xs font-bold text-foreground leading-relaxed">
                    {activeAction === 'DELETE' && (isRtl ? 'حذف الحساب نهائياً من قاعدة البيانات؟ لا يمكن التراجع عن هذا الفعل.' : 'Delete account permanently? This cannot be undone.')}
                    {activeAction === 'BAN' && (isRtl ? 'هل تريد حظر العميل؟ سيتم منعه من الدخول للتطبيق فوراً.' : 'Do you want to ban the customer? They will be logged out immediately.')}
                    {activeAction === 'ACTIVATE' && (isRtl ? 'هل تريد إعادة تفعيل الحساب؟ سيتمكن العميل من الدخول مجدداً.' : 'Do you want to reactivate the account? The customer will be able to log in again.')}
                    {activeAction === 'VERIFY' && (isRtl ? 'هل تأكدت من وثائق الهوية؟ سيظهر العميل كـ "موثق" في النظام.' : 'Have you verified the ID documents? Customer will appear as "Verified".')}
                    {activeAction === 'UNVERIFY' && (isRtl ? 'إلغاء توثيق الحساب؟ سيفقد العميل شارة التحقق الزرقاء.' : 'Unverify account? The customer will lose the verified badge.')}
                 </p>
              </div>

              <div className="flex flex-col gap-2">
                 <Button 
                   disabled={isProcessing}
                   onClick={executeAction}
                   className={cn(
                     "w-full h-12 rounded-xl font-black text-xs shadow-lg transition-all active:scale-95 border-none",
                     activeAction === 'DELETE' ? "bg-red-600 hover:bg-red-700 shadow-red-500/20" :
                     activeAction === 'BAN' ? "bg-orange-600 hover:bg-orange-700 shadow-orange-500/20" :
                     "bg-premium-gradient shadow-primary/20"
                   )}
                 >
                   {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRtl ? 'تأكيد التنفيذ' : 'Confirm & Execute')}
                 </Button>
                 <Button 
                   variant="ghost" 
                   disabled={isProcessing}
                   onClick={() => setIsConfirmOpen(false)}
                   className="w-full h-10 text-[11px] font-bold text-muted-foreground hover:bg-muted/50"
                 >
                   {t('cancel')}
                 </Button>
              </div>
           </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
