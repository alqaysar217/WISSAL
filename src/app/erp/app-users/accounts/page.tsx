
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
  XCircle,
  ArrowRight,
  UserMinus,
  AlertTriangle,
  Lock,
  Smartphone,
  Globe,
  MapPin,
  Terminal,
  Activity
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
import { useFirestore, useCollection, useMemoFirebase, deleteDocumentNonBlocking, updateDocumentNonBlocking, useUser, logAuditAction } from '@/firebase';
import { collection, query, where, doc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

/**
 * بيانات عملاء تجريبية بملفات تعريفية مناسبة (Yemeni/Arabic context)
 */
const MOCK_CUSTOMERS = [
  { 
    id: 'c1', 
    name: 'سالم أحمد بازياد', 
    phone: '967777000111', 
    email: 's.bazyad@bank.com', 
    status: 'active', 
    verified: true, 
    createdAt: Timestamp.fromDate(new Date('2025-10-01')),
    photoURL: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
    deviceInfo: { platform: 'iPhone 15 Pro' },
    location: 'المكلا، اليمن'
  },
  { 
    id: 'c2', 
    name: 'فاطمة عمر العمودي', 
    phone: '967770222333', 
    email: 'f.amoudi@bank.com', 
    status: 'active', 
    verified: true, 
    createdAt: Timestamp.fromDate(new Date('2025-11-15')),
    photoURL: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop',
    deviceInfo: { platform: 'Android Samsung S24' },
    location: 'عدن، اليمن'
  },
  { 
    id: 'c3', 
    name: 'خالد صالح اليافعي', 
    phone: '967733444555', 
    email: 'k.yafei@bank.com', 
    status: 'active', 
    verified: false, 
    createdAt: Timestamp.fromDate(new Date('2026-01-20')),
    photoURL: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
    deviceInfo: { platform: 'Windows 11 Desktop' },
    location: 'صنعاء، اليمن'
  },
  { 
    id: 'c4', 
    name: 'مريم سعيد باوزير', 
    phone: '967711222888', 
    email: 'm.wazir@bank.com', 
    status: 'inactive', 
    verified: true, 
    createdAt: Timestamp.fromDate(new Date('2025-08-10')),
    photoURL: 'https://images.unsplash.com/photo-1531123897727-8f129e16fd35?w=400&h=400&fit=crop',
    deviceInfo: { platform: 'iOS iPad' },
    location: 'سيئون، اليمن'
  },
  { 
    id: 'c5', 
    name: 'عمر المختار المحضار', 
    phone: '967775666999', 
    email: 'o.mahdar@bank.com', 
    status: 'active', 
    verified: false, 
    createdAt: Timestamp.fromDate(new Date('2026-03-05')),
    photoURL: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
    deviceInfo: { platform: 'Android Google Pixel' },
    location: 'الشحر، حضرموت'
  },
  { 
    id: 'c6', 
    name: 'سعيد عبدالله بن دول', 
    phone: '967770000000', 
    email: 's.bindowal@bank.com', 
    status: 'active', 
    verified: true, 
    createdAt: Timestamp.fromDate(new Date('2024-05-12')), 
    photoURL: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop', 
    deviceInfo: { platform: 'iPhone 15 Pro Max' }, 
    location: 'المكلا، حضرموت' 
  },
  { 
    id: 'c7', 
    name: 'آمنة عوض باقطيان', 
    phone: '967733999888', 
    email: 'a.baqtian@bank.com', 
    status: 'active', 
    verified: true, 
    createdAt: Timestamp.fromDate(new Date('2025-02-28')), 
    photoURL: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop', 
    deviceInfo: { platform: 'Samsung S23 Ultra' }, 
    location: 'الشحر، اليمن' 
  },
  { 
    id: 'c8', 
    name: 'أحمد علي المشجري', 
    phone: '967771555444', 
    email: 'a.moshjari@bank.com', 
    status: 'active', 
    verified: false, 
    createdAt: Timestamp.fromDate(new Date('2026-02-15')), 
    photoURL: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&h=400&fit=crop', 
    deviceInfo: { platform: 'Windows 10' }, 
    location: 'عدن، اليمن' 
  },
  { 
    id: 'c9', 
    name: 'ليلى مبارك بن عثمان', 
    phone: '967711777333', 
    email: 'l.othman@bank.com', 
    status: 'active', 
    verified: true, 
    createdAt: Timestamp.fromDate(new Date('2025-09-01')), 
    photoURL: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop', 
    deviceInfo: { platform: 'iOS iPad Air' }, 
    location: 'سيئون، حضرموت' 
  },
  { 
    id: 'c10', 
    name: 'ناصر سالم الكثيري', 
    phone: '967770888111', 
    email: 'n.kathiri@bank.com', 
    status: 'active', 
    verified: false, 
    createdAt: Timestamp.fromDate(new Date('2026-01-10')), 
    photoURL: 'https://images.unsplash.com/photo-1500648767791-00cc994a43e?w=400&h=400&fit=crop', 
    deviceInfo: { platform: 'Android Huawei' }, 
    location: 'تريم، اليمن' 
  },
  { 
    id: 'c11', 
    name: 'هدى محمد الحداد', 
    phone: '967772444555', 
    email: 'h.haddad@bank.com', 
    status: 'active', 
    verified: true, 
    createdAt: Timestamp.fromDate(new Date('2025-12-05')), 
    photoURL: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop', 
    deviceInfo: { platform: 'MacBook Air M2' }, 
    location: 'المكلا، فوة' 
  },
  { 
    id: 'c12', 
    name: 'صالح عبيد الجابري', 
    phone: '967733000777', 
    email: 's.jabri@bank.com', 
    status: 'inactive', 
    verified: false, 
    createdAt: Timestamp.fromDate(new Date('2025-06-20')), 
    photoURL: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop', 
    deviceInfo: { platform: 'Android Redmi' }, 
    location: 'القطن، اليمن' 
  }
];

type ConfirmAction = 'BAN' | 'ACTIVATE' | 'VERIFY' | 'UNVERIFY' | 'DELETE' | null;

export default function CustomerAccounts() {
  const { t, lang, userProfile, hasPermission } = useERP();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const canUpdate = hasPermission('customer_accounts', 'u');
  const canDelete = hasPermission('customer_accounts', 'd');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [viewUser, setViewUser] = useState<any>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [activeAction, setActiveAction] = useState<ConfirmAction>(null);
  const [targetUser, setTargetUser] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const customersQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    return query(collection(firestore, 'users'), where('role', '==', 'CUSTOMER'));
  }, [firestore, userProfile]);

  const { data: customers, isLoading } = useCollection(customersQuery);

  const combinedUsers = useMemo(() => {
    const firestoreUsers = customers || [];
    // دمج البيانات الحقيقية مع البيانات التجريبية
    const combined = [...firestoreUsers, ...MOCK_CUSTOMERS];
    
    // إزالة التكرار بناءً على الـ ID (إذا وجد)
    const uniqueMap = new Map();
    combined.forEach(u => uniqueMap.set(u.id, u));
    
    return Array.from(uniqueMap.values()).filter(u => {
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

  const openConfirm = (user: any, action: ConfirmAction) => {
    if ((action === 'BAN' || action === 'ACTIVATE' || action === 'VERIFY' || action === 'UNVERIFY') && !canUpdate) {
      toast({ variant: "destructive", title: isRtl ? "صلاحيات محدودة" : "Permission Denied" });
      return;
    }
    if (action === 'DELETE' && !canDelete) {
      toast({ variant: "destructive", title: isRtl ? "صلاحيات محدودة" : "Permission Denied" });
      return;
    }

    setTargetUser(user);
    setActiveAction(action);
    setIsConfirmOpen(true);
  };

  const executeAction = async () => {
    if (!firestore || !targetUser || !activeAction || !user || !userProfile) return;
    setIsProcessing(true);

    const userDocRef = doc(firestore, 'users', targetUser.id);

    try {
      if (activeAction === 'DELETE' && canDelete) {
        deleteDocumentNonBlocking(userDocRef);
        logAuditAction(firestore, { uid: user.uid, name: userProfile.name }, `حذف حساب عميل نهائياً: ${targetUser.name}`, 'DELETE_USER', targetUser.id, 'high');
        toast({ variant: "success", title: t('delete'), description: t('account_deleted_toast') });
      } else if ((activeAction === 'BAN' || activeAction === 'ACTIVATE') && canUpdate) {
        const newStatus = activeAction === 'BAN' ? 'inactive' : 'active';
        updateDocumentNonBlocking(userDocRef, { status: newStatus, updatedAt: serverTimestamp() });
        
        logAuditAction(
          firestore, 
          { uid: user.uid, name: userProfile.name }, 
          newStatus === 'inactive' ? `حظر حساب العميل: ${targetUser.name}` : `إعادة تفعيل حساب العميل: ${targetUser.name}`, 
          'UPDATE_USER_STATUS', 
          targetUser.id, 
          'medium'
        );

        toast({ 
          variant: newStatus === 'active' ? "success" : "destructive", 
          title: newStatus === 'active' ? t('account_activated_toast') : t('account_banned_toast'), 
          description: t('status_updated_desc') 
        });
      } else if ((activeAction === 'VERIFY' || activeAction === 'UNVERIFY') && canUpdate) {
        const newVerified = activeAction === 'VERIFY';
        updateDocumentNonBlocking(userDocRef, { verified: newVerified, updatedAt: serverTimestamp() });
        
        logAuditAction(
          firestore, 
          { uid: user.uid, name: userProfile.name }, 
          newVerified ? `توثيق هوية العميل: ${targetUser.name}` : `إلغاء توثيق هوية العميل: ${targetUser.name}`, 
          'UPDATE_USER_VERIFICATION', 
          targetUser.id, 
          'low'
        );

        toast({ 
          variant: "success", 
          title: newVerified ? t('identity_verified_toast') : t('identity_unverified_toast'), 
          description: t('identity_updated_desc') 
        });
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to perform action" });
    } finally {
      setIsProcessing(false);
      setIsConfirmOpen(false);
      setActiveAction(null);
      setTargetUser(null);
    }
  };

  const handleExport = () => {
    if (combinedUsers.length === 0 || !user || !userProfile) return;
    const headers = isRtl 
      ? "الاسم,الهاتف,البريد,الحالة,التوثيق,تاريخ الانضمام\n"
      : "Name,Phone,Email,Status,Verified,Joined\n";
    
    const rows = combinedUsers.map(u => {
      const dateStr = u.createdAt ? format(u.createdAt.toDate(), 'yyyy-MM-dd') : '---';
      return `"${u.name}","${u.phone}","${u.email}",${u.status === 'active' ? (isRtl ? 'نشط' : 'Active') : (isRtl ? 'موقف' : 'Inactive')},${u.verified ? (isRtl ? 'موثق' : 'Verified') : (isRtl ? 'غير موثق' : 'Unverified')},${dateStr}`;
    }).join("\n");

    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `customers_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();

    logAuditAction(firestore, { uid: user.uid, name: userProfile.name }, 'تصدير بيانات العملاء إلى ملف CSV', 'EXPORT_DATA', 'Customer Accounts List', 'medium');
  };

  if (!mounted || isLoading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-4 opacity-40">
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

      <div className="shrink-0 bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-md border border-border shadow-sm flex flex-wrap items-center gap-3 transition-colors">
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
                    <SelectItem value="active">{t('status_active')}</SelectItem>
                    <SelectItem value="inactive">{t('status_inactive')}</SelectItem>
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
            <thead className="sticky top-0 z-40 bg-muted transition-colors">
              <tr className="h-14 border-b-border/30 hover:bg-transparent">
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4 py-4", isRtl ? "text-right" : "text-left")}>{t('customer')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4 py-4", isRtl ? "text-right" : "text-left")}>{t('account_status')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4 py-4", isRtl ? "text-right" : "text-left")}>{t('identity')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4 py-4", isRtl ? "text-right" : "text-left")}>{t('joined_date')}</th>
                <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4 py-4 w-24">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-card">
              {combinedUsers.length > 0 ? combinedUsers.map((u) => (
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
                      {u.status !== 'inactive' ? t('status_active') : t('status_inactive')}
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
                           disabled={!canUpdate}
                           onClick={() => openConfirm(u, u.verified ? 'UNVERIFY' : 'VERIFY')}
                           className={cn("gap-2 text-[11px] py-3 cursor-pointer rounded-lg transition-colors", !canUpdate ? "opacity-50 grayscale" : "hover:bg-primary/5")}
                          >
                            {canUpdate ? <UserCheck className="w-4 h-4 text-green-600" /> : <Lock className="w-4 h-4 opacity-40" />} 
                            {u.verified ? t('unverify') : t('verify_account')}
                         </DropdownMenuItem>

                         <DropdownMenuItem 
                           disabled={!canUpdate}
                           onClick={() => openConfirm(u, u.status === 'active' ? 'BAN' : 'ACTIVATE')}
                           className={cn("gap-2 text-[11px] py-3 cursor-pointer rounded-lg transition-colors", !canUpdate ? "opacity-50 grayscale" : u.status === 'active' ? "text-orange-600 hover:bg-orange-50" : "text-green-600 hover:bg-green-50")}
                          >
                            {!canUpdate ? <Lock className="w-4 h-4 opacity-40" /> : u.status === 'active' ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                            {u.status === 'active' ? t('ban_account') : t('activate_account')}
                         </DropdownMenuItem>

                         <div className="h-px bg-muted my-1" />
                         
                         <DropdownMenuItem 
                           disabled={!canDelete}
                           onClick={() => openConfirm(u, 'DELETE')}
                           className={cn("gap-2 text-[11px] py-3 cursor-pointer rounded-lg transition-colors", !canDelete ? "opacity-50 grayscale" : "text-destructive hover:bg-destructive/5")}
                         >
                            {canDelete ? <Trash2 className="w-4 h-4" /> : <Lock className="w-4 h-4 opacity-40" />} 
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

      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] border-none shadow-2xl p-0 overflow-hidden rounded-2xl bg-card transition-colors flex flex-col">
          <div className="bg-premium-gradient p-8 text-white relative shrink-0">
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
            <div className="relative z-10">
              <div className="flex items-center gap-6">
                 <div className="relative">
                    <Avatar className="h-24 w-24 rounded-2xl border-4 border-white/20 shadow-2xl overflow-hidden bg-white/10">
                       <AvatarImage src={viewUser?.photoURL} className="object-cover" />
                       <AvatarFallback className="bg-white/10 backdrop-blur-md text-3xl font-black">{viewUser?.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    {viewUser?.verified && (
                       <div className="absolute -bottom-2 -right-2 bg-blue-500 p-1.5 rounded-lg border-4 border-card shadow-lg">
                          <CheckCircle2 className="w-4 h-4 text-white" />
                       </div>
                    )}
                 </div>
                 <div className={cn("flex flex-col gap-2", isRtl ? "text-right" : "text-left")}>
                    <DialogTitle className="text-2xl font-black tracking-tight">{viewUser?.name}</DialogTitle>
                    <div className="flex items-center gap-2">
                      <Badge className={cn("text-[10px] font-black border-none uppercase px-3 py-1 rounded-md shadow-sm", viewUser?.status === 'active' ? "bg-green-50 text-white" : "bg-destructive text-white")}>
                        {viewUser?.status === 'active' ? t('status_active') : t('status_inactive')}
                      </Badge>
                      <Badge variant="outline" className="border-white/20 text-white/80 font-black text-[10px] uppercase px-3 py-1 rounded-md">
                        {viewUser?.verified ? t('verified') : t('unverified')}
                      </Badge>
                    </div>
                 </div>
              </div>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-10" dir={isRtl ? 'rtl' : 'ltr'}>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                {/* 1. Basic Info (First Section) */}
                <div className="space-y-6">
                   <div className="space-y-1.5">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 mb-2">
                         <Phone className="w-3.5 h-3.5 text-primary" /> {t('phone')}
                      </Label>
                      <p className="font-black text-sm ltr text-left bg-muted/30 p-3 rounded-lg border border-primary/5">{viewUser?.phone}</p>
                   </div>
                   <div className="space-y-1.5">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 mb-2">
                         <Mail className="w-3.5 h-3.5 text-primary" /> {t('email')}
                      </Label>
                      <p className="font-bold text-sm ltr text-left text-primary bg-muted/30 p-3 rounded-lg border border-primary/5 truncate">{viewUser?.email}</p>
                   </div>
                </div>

                <div className="space-y-6">
                   <div className="space-y-1.5">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 mb-2">
                         <ShieldCheck className="w-3.5 h-3.5 text-primary" /> {t('account_security_status')}
                      </Label>
                      <div className="bg-muted/30 p-3 rounded-lg border border-primary/5 flex items-center justify-between">
                         <span className="text-xs font-bold">{isRtl ? 'حالة التوثيق:' : 'Verification:'}</span>
                         {viewUser?.verified ? (
                           <div className="flex items-center gap-1.5 text-green-600 font-black text-[10px] uppercase">
                             <CheckCircle2 className="w-3.5 h-3.5" /> {t('verified')}
                           </div>
                         ) : (
                           <div className="flex items-center gap-1.5 text-muted-foreground font-bold text-[10px] uppercase italic opacity-60">
                             <ShieldAlert className="w-3.5 h-3.5" /> {t('unverified')}
                           </div>
                         )}
                      </div>
                   </div>
                   <div className="space-y-1.5">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 mb-2">
                         <Activity className="w-3.5 h-3.5 text-primary" /> {t('account_status')}
                      </Label>
                      <div className="bg-muted/30 p-3 rounded-lg border border-primary/5 flex items-center justify-between">
                         <span className="text-xs font-bold">{isRtl ? 'حالة الحساب:' : 'Account Status:'}</span>
                         <Badge className={cn("text-[9px] font-black border-none uppercase px-2 py-0.5", viewUser?.status === 'active' ? "bg-green-500 text-white" : "bg-destructive text-white")}>
                            {viewUser?.status === 'active' ? t('status_active') : t('status_inactive')}
                         </Badge>
                      </div>
                   </div>
                </div>

                {/* Divider */}
                <div className="md:col-span-2 h-px bg-border/50 my-2" />

                {/* 2. Technical & Context Info (Second Section) */}
                <div className="space-y-6">
                   <div className="space-y-1.5">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 mb-2">
                         <Smartphone className="w-3.5 h-3.5 text-primary" /> {t('device_type')}
                      </Label>
                      <p className="font-bold text-sm bg-muted/30 p-3 rounded-lg border border-primary/5 truncate">
                        {viewUser?.deviceInfo?.platform || (isRtl ? 'جهاز غير معروف' : 'Unknown Device')}
                      </p>
                   </div>
                   <div className="space-y-1.5">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 mb-2">
                         <Calendar className="w-3.5 h-3.5 text-primary" /> {t('joined_date')}
                      </Label>
                      <p className="font-bold text-sm bg-muted/30 p-3 rounded-lg border border-primary/5">
                        {viewUser?.createdAt ? format(viewUser.createdAt.toDate(), 'yyyy-MM-dd') : '---'}
                      </p>
                   </div>
                </div>

                <div className="space-y-6">
                   <div className="space-y-1.5">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 mb-2">
                         <MapPin className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'الموقع الجغرافي' : 'Location'}
                      </Label>
                      <p className="font-bold text-sm bg-muted/30 p-3 rounded-lg border border-primary/5 truncate">
                        {viewUser?.location || (isRtl ? 'اليمن' : 'Yemen')}
                      </p>
                   </div>
                   <div className="space-y-1.5">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 mb-2">
                         <Globe className="w-3.5 h-3.5 text-primary" /> {t('browser')}
                      </Label>
                      <p className="font-bold text-sm bg-muted/30 p-3 rounded-lg border border-primary/5 truncate">
                        {viewUser?.deviceInfo?.browser || viewUser?.browser || (isRtl ? 'متصفح غير محدد' : 'Unknown Browser')}
                      </p>
                   </div>
                </div>

                {/* Full Width IP */}
                <div className="md:col-span-2 space-y-1.5">
                   <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 mb-2">
                      <Terminal className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'عنوان IP الأخير' : 'Last IP Address'}
                   </Label>
                   <p className="font-mono text-sm bg-muted/30 p-3 rounded-lg border border-primary/5 ltr text-left">
                     {viewUser?.ip || '---.---.---.---'}
                   </p>
                </div>

                {/* 3. Compliance Note */}
                <div className="md:col-span-2 pt-6 border-t border-dashed">
                   <div className="bg-primary/5 p-5 rounded-xl border border-primary/10 flex gap-4 items-start shadow-inner transition-all hover:bg-primary/10">
                      <div className="p-2.5 bg-background rounded-xl shadow-sm text-primary shrink-0 border border-border/50">
                         <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                         <p className="text-[11px] font-black uppercase tracking-tight text-foreground">{isRtl ? 'ملاحظة أمنية ورقابية' : 'Security & Compliance Note'}</p>
                         <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
                           {isRtl 
                             ? 'بيانات العميل مسجلة وموثقة وفقاً لسياسة الخصوصية الصارمة في بنك بن دول. أي تغيير في حالة الحساب أو التوثيق يتم تسجيله فوراً في سجل التدقيق (Audit Log) لضمان المساءلة.' 
                             : 'Customer data is documented according to strict privacy policies. Any change in account status or verification is recorded immediately in the Audit Log for accountability.'}
                         </p>
                      </div>
                   </div>
                </div>
             </div>
             
             <div className="mt-8 flex justify-end sticky bottom-0 bg-background/50 backdrop-blur-sm py-4 border-t border-dashed">
                <Button variant="outline" className="h-10 px-8 rounded-lg font-black text-xs gap-2 border-primary/10 hover:bg-primary/5" onClick={() => setIsViewOpen(false)}>
                   <XCircle className="w-4 h-4" /> {isRtl ? 'إغلاق البطاقة' : 'Close Card'}
                </Button>
             </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog for All Actions */}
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
                    {isRtl ? `أنت على وشك تنفيذ إجراء على حساب "${targetUser?.name}"` : `You are about to perform an action on "${targetUser?.name}"`}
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
