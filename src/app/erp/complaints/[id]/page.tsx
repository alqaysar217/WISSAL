
'use client';

import { useState, useMemo, useRef, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, addDoc, serverTimestamp, updateDoc, arrayUnion, getDocs, where } from 'firebase/firestore';
import { takeOwnershipTransaction, updateStatusTransaction, logAuditAction } from '@/firebase/non-blocking-updates';
import { 
  ArrowRight, 
  MessageSquare, 
  CheckCircle2, 
  Send,
  Paperclip,
  Loader2,
  Lock,
  ArrowRightLeft,
  MoreVertical,
  Check,
  XCircle,
  Bot,
  User as UserIcon,
  Activity,
  History,
  Archive,
  UserPlus,
  Phone,
  AlertCircle,
  Clock,
  ShieldCheck,
  MessagesSquare,
  EyeOff
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Complaint, ComplaintEvent, UserProfile } from '@/lib/types/wissal';
import { format } from 'date-fns';
import { useERP } from '@/context/erp-context';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function ComplaintDetails({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const complaintId = resolvedParams.id;
  
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang, userProfile, getDeptName, allRealDepts, normalizeDept } = useERP();
  const { toast } = useToast();
  const isRtl = lang === 'ar';
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const hasLoggedView = useRef<string | null>(null);

  // States
  const [msgInput, setMsgInput] = useState('');
  const [activeChannel, setActiveChannel] = useState<'CUSTOMER' | 'INTERNAL'>('CUSTOMER'); 
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isHandoverOpen, setIsHandoverOpen] = useState(false);
  const [isArchiveDialogOpen, setIsArchiveDialogOpen] = useState(false);
  const [isSolveDialogOpen, setIsSolveDialogOpen] = useState(false);
  
  const [selectedDept, setSelectedDept] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const [targetStaffId, setTargetStaffId] = useState('');
  const [staffInDept, setStaffInDept] = useState<any[]>([]);

  const [isSending, setIsSending] = useState(false);
  const [isSolving, setIsSolving] = useState(false);
  const [replyAttachments, setReplyAttachments] = useState<{ id: string, file: File, preview: string, base64: string }[]>([]);

  // 1. Core Data Retrieval
  const complaintRef = useMemoFirebase(() => 
    (complaintId && user && firestore) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  // جلب ملف العميل للحصول على صورته وبياناته المحدثة
  const customerProfileRef = useMemoFirebase(() => 
    (complaint?.customerId && firestore) ? doc(firestore, 'users', complaint.customerId) : null
  , [firestore, complaint?.customerId]);
  const { data: customerProfile } = useDoc<UserProfile>(customerProfileRef);

  const eventsQuery = useMemoFirebase(() => 
    (complaintId && user && firestore) ? query(collection(firestore, 'complaints', complaintId, 'events'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId, user]);
  const { data: events } = useCollection<ComplaintEvent>(eventsQuery);

  // 2. Logic & Visibility Handlers
  const isOwner = complaint?.assignedTo === user?.uid;
  const isUnassigned = !complaint?.assignedTo;
  const userDept = normalizeDept(userProfile?.department || '');
  const isCS = userDept === 'customer_service' || userProfile?.role === 'ADMIN' || userProfile?.role === 'TOP_MANAGEMENT' || userProfile?.isDeveloper;
  const isSolved = complaint?.status === 'SOLVED' || complaint?.status === 'CLOSED';
  const isTransferred = complaint?.status === 'TRANSFERRED';
  
  // جدار حماية الخصوصية: هل يحق للموظف رؤية شات العميل؟
  // يحق فقط لخدمة العملاء (CS) أو إذا كان البلاغ في قسم الموظف ولم يتم تحويله (المالك الأصلي)
  const canSeeCustomerChat = isCS || (complaint?.assignedDepartment === userDept && !isTransferred);

  useEffect(() => {
    if (isHandoverOpen && firestore && userProfile?.department) {
      const fetchStaff = async () => {
        const q = query(
          collection(firestore, 'users'), 
          where('department', '==', userProfile.department),
          where('role', 'in', ['ADMIN', 'MANAGER', 'EMPLOYEE'])
        );
        const snap = await getDocs(q);
        setStaffInDept(snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(s => s.id !== user?.uid));
      };
      fetchStaff();
    }
  }, [isHandoverOpen, firestore, userProfile?.department, user?.uid]);

  useEffect(() => {
    if (complaint && userProfile && hasLoggedView.current !== complaintId) {
      hasLoggedView.current = complaintId;
      logAuditAction(firestore, { uid: userProfile.uid, name: userProfile.name }, `فتح ملف البلاغ: ${complaint.referenceNumber}`, 'VIEW_SENSITIVE', complaintId, 'low');
    }
  }, [complaint, userProfile, complaintId, firestore]);

  // سجل الإجراءات الإداري (Audit Sidebar) - يوثق من رفع ومن استلم ومن حول
  const actionLogEvents = useMemo(() => {
    if (!events) return [];
    return [...events].filter(e => 
      ['CREATE', 'STATUS_CHANGE', 'TRANSFER', 'ASSIGN', 'SOLUTION', 'CLOSE'].includes(e.type)
    ).reverse();
  }, [events]);

  // تقسيم قنوات المحادثة (Chat Segregation)
  const filteredChatEvents = useMemo(() => {
    if (!events) return [];
    
    return events.filter(e => {
      // الأحداث النظامية المختصرة تظهر في قناة العميل للتوضيح
      if (['STATUS_CHANGE', 'TRANSFER', 'ASSIGN'].includes(e.type)) return true;
      
      // قناة العميل: تظهر فيها الرسائل الرسمية الموجهة له
      if (activeChannel === 'CUSTOMER' && canSeeCustomerChat) {
        return e.type === 'MESSAGE';
      }
      
      // القناة الداخلية: تظهر فيها المداولات الفنية بين الموظفين
      if (activeChannel === 'INTERNAL') {
        return e.type === 'INTERNAL_NOTE';
      }

      return false;
    });
  }, [events, activeChannel, canSeeCustomerChat]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [filteredChatEvents, activeChannel]);

  const handleSendMessage = async () => {
    if (isSending || !msgInput.trim() || !complaint || !userProfile || !firestore) return;
    
    // بروتوكول حماية الملكية: المالك الحالي فقط هو من يرد
    if (!isOwner && !isUnassigned && !userProfile.isDeveloper) {
      toast({ variant: "destructive", title: "مهمة مستلمة", description: "هذا البلاغ في عهدة موظف آخر حالياً." });
      return;
    }

    setIsSending(true);
    
    try {
      // محرك الاستلام التلقائي المطور: إذا رد الموظف على بلاغ غير مسند، يتم إسناده له فوراً
      if (isUnassigned) {
        await takeOwnershipTransaction(firestore, complaintId, userProfile.uid, userProfile.name, userProfile.department);
      }

      const isInternal = activeChannel === 'INTERNAL';
      
      await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
        type: isInternal ? 'INTERNAL_NOTE' : 'MESSAGE',
        actorId: userProfile.uid,
        actorName: userProfile.name,
        actorType: 'EMPLOYEE',
        descriptionAr: msgInput,
        descriptionEn: msgInput,
        createdAt: serverTimestamp(),
      });

      // إرسال تنبيهين للعميل عند الرد الرسمي
      if (!isInternal) {
        // 1. تنبيه بتحديث الحالة (تلقائي عبر Transaction الاستلام إذا كان جديداً)
        // 2. تنبيه بمحتوى الرسالة
        await addDoc(collection(firestore, 'notifications'), {
          userId: complaint.customerId,
          recipientType: 'CUSTOMER',
          titleAr: `رد جديد على بلاغك: ${complaint.referenceNumber}`,
          titleEn: `New Reply: ${complaint.referenceNumber}`,
          bodyAr: msgInput.substring(0, 100) + '...',
          bodyEn: msgInput.substring(0, 100) + '...',
          type: 'MESSAGE',
          complaintId: complaintId,
          isRead: false,
          createdAt: serverTimestamp()
        });
      }

      setMsgInput('');
    } catch (e) {
      toast({ variant: "destructive", title: "Error sending" });
    } finally {
      setIsSending(false);
    }
  };

  const handleConfirmSolve = async () => {
    if (!complaintId || !userProfile || !firestore || isSolving) return;
    setIsSolving(true);
    try {
      await updateStatusTransaction(
        firestore, 
        complaintId, 
        userProfile, 
        'SOLVED', 
        'تم حل البلاغ واعتماد النتيجة النهائية', 
        'Ticket Solved and approved'
      );
      setIsSolveDialogOpen(false);
      toast({ variant: "success", title: "تم حل البلاغ وإخطار العميل" });
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    } finally {
      setIsSolving(false);
    }
  };

  const handleTransfer = async () => {
    if (!selectedDept || !complaint || !userProfile || !firestore) return;
    try {
      await updateDoc(doc(firestore, 'complaints', complaintId), {
        assignedDepartment: selectedDept,
        status: 'TRANSFERRED',
        updatedAt: serverTimestamp()
      });

      await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
        type: 'TRANSFER',
        actorId: userProfile.uid,
        actorName: userProfile.name,
        actorType: 'EMPLOYEE',
        descriptionAr: `قام الموظف بتحويل البلاغ للمراجعة الفنية في قسم: ${getDeptName(selectedDept)}`,
        descriptionEn: `Transferred to: ${getDeptName(selectedDept)}`,
        createdAt: serverTimestamp(),
      });

      setIsTransferOpen(false);
      toast({ variant: "success", title: "تم تحويل البلاغ للقسم المختص" });
    } catch (e) {
       toast({ variant: "destructive", title: "Transfer Failed" });
    }
  };

  const handleHandover = async () => {
    if (!targetStaffId || !complaint || !userProfile || !firestore) return;
    const targetStaff = staffInDept.find(s => s.id === targetStaffId);
    try {
      await updateDoc(doc(firestore, 'complaints', complaintId), {
        assignedTo: targetStaffId,
        involvedStaff: arrayUnion(targetStaffId),
        updatedAt: serverTimestamp()
      });

      await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
        type: 'ASSIGN',
        actorId: userProfile.uid,
        actorName: userProfile.name,
        actorType: 'EMPLOYEE',
        descriptionAr: `قام الموظف ${userProfile.name} بتسليم عهدة البلاغ للزميل: ${targetStaff?.name}`,
        descriptionEn: `Handover from ${userProfile.name} to: ${targetStaff?.name}`,
        createdAt: serverTimestamp(),
      });

      setIsHandoverOpen(false);
      toast({ variant: "success", title: "تم تسليم الوردية بنجاح" });
    } catch (e) {
      toast({ variant: "destructive", title: "Handover Failed" });
    }
  };

  if (isCompLoading) return <div className="h-64 flex items-center justify-center opacity-40"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-500 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header Bar */}
      <div className="flex items-center justify-between bg-card p-3 rounded-md border border-border/50 shrink-0 mb-4 shadow-sm transition-colors">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-md">
            {isRtl ? <ArrowRight className="w-5 h-5" /> : <ArrowRight className="w-5 h-5 rotate-180" />}
          </Button>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-primary uppercase">{complaint?.referenceNumber}</span>
              <Badge className={cn("text-[9px] font-black uppercase", isSolved && "bg-green-600 text-white")}>
                {t(`status_${complaint?.status.toLowerCase()}` as any)}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
           {isUnassigned && !isSolved && (
             <Button 
               onClick={() => takeOwnershipTransaction(firestore, complaintId, userProfile.uid, userProfile.name, userProfile.department)} 
               className="h-8 bg-blue-600 text-white font-black text-[10px] rounded-lg gap-1.5 px-4 shadow-sm active:scale-95 transition-all"
             >
                <CheckCircle2 className="w-3.5 h-3.5" /> {isRtl ? 'استلام المهمة' : 'Take Ownership'}
             </Button>
           )}
           
           <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="w-4 h-4 text-muted-foreground" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5 bg-card">
                 {/* لا تظهر خيارات التحكم إلا لمالك البلاغ أو المدير */}
                 {(isOwner || userProfile?.role === 'ADMIN' || userProfile?.isDeveloper) ? (
                   <>
                    {!isSolved && (
                      <>
                        <DropdownMenuItem onClick={() => setIsSolveDialogOpen(true)} className="gap-2 text-green-600 text-[11px] py-2.5 rounded-lg hover:bg-green-50">
                            <CheckCircle2 className="w-4 h-4" /> {t('status_solved')}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setIsTransferOpen(true)} className="gap-2 text-[11px] py-2.5 rounded-lg hover:bg-primary/5">
                            <ArrowRightLeft className="w-4 h-4 text-blue-500" /> {isRtl ? 'تحويل لقسم فني' : 'Transfer'}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setIsHandoverOpen(true)} className="gap-2 text-[11px] py-2.5 rounded-lg hover:bg-primary/5">
                            <UserPlus className="w-4 h-4 text-orange-500" /> {isRtl ? 'تسليم وردية' : 'Handover'}
                        </DropdownMenuItem>
                      </>
                    )}
                   </>
                 ) : !isUnassigned && (
                   <div className="p-3 text-[9px] text-muted-foreground text-center italic bg-muted/20 rounded-md mb-1">
                      <Lock className="w-3 h-3 mx-auto mb-1 opacity-50" /> {isRtl ? 'المهمة في عهدة موظف آخر' : 'Owned by someone else'}
                   </div>
                 )}
                 <div className="h-px bg-muted my-1" />
                 <DropdownMenuItem onClick={() => setIsArchiveDialogOpen(true)} className="gap-2 text-primary text-[11px] py-2.5 rounded-lg hover:bg-primary/5">
                    <Archive className="w-4 h-4" /> {isRtl ? 'نقل للأرشيف' : 'Archive'}
                 </DropdownMenuItem>
              </DropdownMenuContent>
           </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        {/* Sidebar: Customer & Action Log */}
        <div className="lg:col-span-3 overflow-y-auto custom-scrollbar space-y-4">
           {/* Customer Card with Image */}
           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
              <CardHeader className="bg-muted/10 p-3 border-b">
                 <CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest">
                    <UserIcon className="w-3.5 h-3.5 text-primary" /> {t('customer')}
                 </CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex items-center gap-4">
                 <Avatar className="h-14 w-14 rounded-xl border-2 border-primary/10 shadow-sm overflow-hidden bg-muted">
                    <AvatarImage src={customerProfile?.photoURL || complaint?.customerPhoto} className="object-cover" />
                    <AvatarFallback className="bg-primary/5 text-primary text-xl font-black">{complaint?.customerName?.charAt(0)}</AvatarFallback>
                 </Avatar>
                 <div className={cn("flex flex-col min-w-0", isRtl ? "text-right" : "text-left")}>
                    <p className="text-sm font-black text-foreground truncate">{complaint?.customerName}</p>
                    <p className="text-[10px] text-muted-foreground font-bold ltr flex items-center gap-1.5"><Phone className="w-2.5 h-2.5" /> {complaint?.customerPhone}</p>
                 </div>
              </CardContent>
           </Card>
           
           {/* Professional Action Log (Audit Trail) */}
           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden flex flex-col max-h-[500px]">
              <CardHeader className="bg-muted/10 p-3 border-b flex flex-row items-center justify-between">
                 <CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest">
                    <History className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'سجل الإجراءات' : 'Action Log'}
                 </CardTitle>
                 <Badge variant="outline" className="text-[8px] font-black border-none bg-primary/5 text-primary">{actionLogEvents.length}</Badge>
              </CardHeader>
              <CardContent className="p-0 overflow-y-auto custom-scrollbar bg-background/20">
                 {actionLogEvents.map((event, idx) => (
                   <div key={event.id} className={cn("p-3 flex gap-3 border-b border-border/30 last:border-0 hover:bg-muted/10 transition-colors", idx === 0 && "bg-primary/[0.02]")}>
                      <div className="w-7 h-7 rounded-md bg-background border border-primary/20 flex items-center justify-center shrink-0 shadow-sm"><Activity className="w-3.5 h-3.5 text-primary" /></div>
                      <div className="flex flex-col gap-0.5 min-w-0">
                         <span className="text-[10px] font-black text-foreground leading-tight">
                            {event.type === 'CREATE' ? (
                              event.actorType === 'CUSTOMER' || event.actorId === 'system' 
                                ? (isRtl ? `تم إنشاء البلاغ بواسطة العميل: ${complaint?.customerName}` : `Created by Customer: ${complaint?.customerName}`)
                                : (isRtl ? `تم تأسيس البلاغ يدوياً بواسطة الموظف: ${event.actorName}` : `Manually raised by staff: ${event.actorName}`)
                            ) : (isRtl ? event.descriptionAr : event.descriptionEn)}
                         </span>
                         <div className="flex items-center gap-1.5 text-[8px] font-bold text-muted-foreground uppercase opacity-60">
                            <span className="truncate max-w-[80px]">{event.actorName}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1"><Clock className="w-2.5 h-2.5" /> {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm') : '...'}</span>
                         </div>
                      </div>
                   </div>
                 ))}
                 {actionLogEvents.length === 0 && <p className="p-8 text-center text-[10px] font-bold text-muted-foreground opacity-30 italic">لا توجد سجلات بعد</p>}
              </CardContent>
           </Card>
        </div>

        {/* Interaction Area: Customer Chat vs Internal Discussion */}
        <div className="lg:col-span-9 flex flex-col bg-card rounded-xl border border-border/50 overflow-hidden h-full shadow-sm">
           <Tabs value={activeChannel} onValueChange={(v: any) => setActiveChannel(v)} className="flex flex-col h-full">
              <div className="px-4 border-b bg-muted/10 flex items-center justify-between h-12 shrink-0">
                 <TabsList className="bg-transparent border-none p-0 gap-6 h-full">
                    <TabsTrigger value="CUSTOMER" className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary text-[11px] font-black rounded-none h-full px-0 gap-2 border-b-2 border-transparent transition-all">
                       <MessageSquare className="w-4 h-4" /> {isRtl ? 'قناة العميل الرسمية' : 'Customer Channel'}
                    </TabsTrigger>
                    <TabsTrigger value="INTERNAL" disabled={!isTransferred && !isCS} className="data-[state=active]:bg-transparent data-[state=active]:text-orange-600 data-[state=active]:border-b-2 data-[state=active]:border-orange-600 text-[11px] font-black rounded-none h-full px-0 gap-2 border-b-2 border-transparent transition-all disabled:opacity-30">
                       <ShieldCheck className="w-4 h-4" /> {isRtl ? 'المداولات الفنية للأقسام' : 'Internal Tech-Room'}
                    </TabsTrigger>
                 </TabsList>
                 {activeChannel === 'INTERNAL' && <Badge variant="outline" className="bg-orange-50 text-orange-600 border-orange-200 text-[9px] font-black uppercase">قناة إدارية مشفرة</Badge>}
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-muted/5 custom-scrollbar relative">
                 {/* Privacy Firewall Message */}
                 {activeChannel === 'CUSTOMER' && !canSeeCustomerChat && (
                    <div className="flex flex-col items-center justify-center h-full gap-4 text-center opacity-40">
                       <EyeOff className="w-12 h-12 text-muted-foreground" />
                       <p className="text-sm font-black text-muted-foreground max-w-xs">{isRtl ? 'شات العميل مغلق برمجياً عن قسمك لضمان السرية المصرفية. يرجى استخدام قناة المداولات الفنية.' : 'Customer chat is hidden from your dept for privacy. Please use the Tech-Room.'}</p>
                    </div>
                 )}

                 {/* Original Problem Header */}
                 {(!canSeeCustomerChat && activeChannel === 'CUSTOMER') ? null : (
                   <div className="p-4 rounded-xl border bg-primary text-white shadow-lg space-y-2 mb-6 relative overflow-hidden shrink-0">
                      <div className="absolute top-0 right-0 w-24 h-full bg-white/5 skew-x-[-20deg] translate-x-12" />
                      <span className="text-[10px] font-black uppercase opacity-60">{isRtl ? 'وصف البلاغ الأصلي' : 'Original Problem'}</span>
                      <p className="text-sm font-bold leading-relaxed">{complaint?.description}</p>
                   </div>
                 )}

                 {canSeeCustomerChat || activeChannel === 'INTERNAL' ? (
                   filteredChatEvents.map((event) => {
                     const isMe = event.actorId === user?.uid;
                     const isAI = event.actorType === 'AI';
                     const isSystem = ['STATUS_CHANGE', 'TRANSFER', 'ASSIGN'].includes(event.type);

                     if (isSystem) {
                       return (
                         <div key={event.id} className="flex justify-center py-2 animate-in fade-in zoom-in-95">
                           <div className="bg-muted/50 px-4 py-1.5 rounded-full text-[9px] font-black text-muted-foreground uppercase border border-border/50 shadow-sm">
                              {event.type === 'STATUS_CHANGE' ? (isRtl ? 'تحديث الحالة' : 'Status Update') : (isRtl ? 'تحرك إداري' : 'Admin Move')} 
                              • {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm') : '...'}
                           </div>
                         </div>
                       );
                     }

                     return (
                       <div key={event.id} className={cn("flex flex-col gap-1.5 max-w-[85%]", isMe ? "ms-auto items-end" : "me-auto items-start")}>
                          <div className={cn(
                            "p-4 rounded-2xl text-[13px] leading-relaxed shadow-md border relative transition-all", 
                            isMe ? "bg-primary text-white border-primary rounded-tr-none shadow-primary/10" : "bg-card border-border rounded-tl-none",
                            event.type === 'INTERNAL_NOTE' && "border-orange-500 bg-orange-50/50 dark:bg-orange-950/20 text-orange-900"
                          )}>
                             {!isMe && (
                               <div className={cn("flex items-center gap-2 mb-3 pb-2 border-b", isMe ? "border-white/10" : "border-border/50")}>
                                  {isAI ? <Bot className="w-3.5 h-3.5 text-primary" /> : <UserIcon className="w-3.5 h-3.5 text-muted-foreground" />}
                                  <span className={cn("text-[10px] font-black uppercase tracking-widest", isAI ? "text-primary" : "text-muted-foreground")}>
                                     {isAI ? 'وصال الذكي' : event.actorType === 'CUSTOMER' ? 'العميل' : 'موظف البنك'}
                                  </span>
                               </div>
                             )}
                             <div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{isRtl ? event.descriptionAr : event.descriptionEn}</ReactMarkdown></div>
                          </div>
                          <span className="text-[9px] text-muted-foreground font-black uppercase px-2 opacity-50">
                             {event.createdAt ? format(event.createdAt.toDate(), 'hh:mm a') : '...'}
                          </span>
                       </div>
                     );
                   })
                 ) : null}
                 <div ref={chatEndRef} />
              </div>

              {/* Input Area: Only available to owner or for internal notes */}
              {(isOwner || isUnassigned || userProfile?.isDeveloper) && (
                <div className="p-3 border-t bg-card shrink-0">
                   <div className="flex gap-3 items-center">
                      <div className="flex-1 flex gap-2 p-1.5 border rounded-xl items-center shadow-inner h-12 bg-muted/10 focus-within:bg-background focus-within:border-primary/30 transition-all">
                         <input 
                           className="flex-1 bg-transparent border-none outline-none text-sm font-bold px-3 placeholder:text-muted-foreground/40" 
                           placeholder={activeChannel === 'INTERNAL' ? 'اكتب ملاحظة فنية للأقسام الأخرى...' : 'اكتب رداً رسمياً للعميل...'} 
                           value={msgInput} 
                           onChange={e => setMsgInput(e.target.value)} 
                           onKeyDown={e => e.key === 'Enter' && handleSendMessage()} 
                           disabled={isSolved}
                         />
                         <Button variant="ghost" size="icon" className="h-9 w-9 text-primary" onClick={() => fileInputRef.current?.click()}><Paperclip className="w-4.5 h-4.5" /></Button>
                         <input type="file" ref={fileInputRef} className="hidden" multiple accept="image/*" />
                      </div>
                      <Button 
                        size="icon" 
                        className={cn("w-12 h-12 rounded-xl shadow-lg border-none transition-all active:scale-90", activeChannel === 'INTERNAL' ? "bg-orange-600 shadow-orange-500/20" : "bg-premium-gradient shadow-primary/20")} 
                        onClick={handleSendMessage} 
                        disabled={isSending || !msgInput.trim() || isSolved}
                      >
                         {isSending ? <Loader2 className="w-5 h-5 animate-spin text-white" /> : <Send className={cn("w-5 h-5 text-white", isRtl ? "-rotate-[135deg]" : "rotate-45")} />}
                      </Button>
                   </div>
                </div>
              )}
           </Tabs>
        </div>
      </div>

      {/* Confirmation Dialog: Solve Complaint */}
      <AlertDialog open={isSolveDialogOpen} onOpenChange={setIsSolveDialogOpen}>
        <AlertDialogContent className="max-w-[340px] rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card animate-in fade-in zoom-in-95 duration-300" dir={isRtl ? 'rtl' : 'ltr'}>
           <div className="bg-green-600 p-6 text-white flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-xl"><CheckCircle2 className="w-8 h-8" /></div>
              <h3 className="text-lg font-black">{isRtl ? 'تأكيد الحل النهائي' : 'Confirm Solution'}</h3>
           </div>
           <div className="p-6 space-y-4">
              <p className="text-xs font-bold text-center text-foreground leading-relaxed">بمجرد التأكيد، سيتم إغلاق البلاغ وإخطار العميل رسمياً بالحل. لن تتمكن من التحويل أو التعديل لاحقاً.</p>
              <div className="flex flex-col gap-2">
                 <Button onClick={handleConfirmSolve} disabled={isSolving} className="w-full h-12 rounded-xl font-black text-xs bg-green-600 hover:bg-green-700 border-none shadow-lg text-white">
                    {isSolving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'نعم، تم حل المشكلة'}
                 </Button>
                 <Button variant="ghost" onClick={() => setIsSolveDialogOpen(false)} className="w-full h-10 text-[11px] font-bold text-muted-foreground">تراجع</Button>
              </div>
           </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog: Transfer to Technical Dept */}
      <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
        <DialogContent className="max-w-md rounded-2xl bg-card border-none shadow-2xl p-0 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-premium-gradient p-6 text-white shrink-0"><DialogHeader><DialogTitle className="text-xl font-black uppercase">تحويل للمراجعة الفنية</DialogTitle></DialogHeader></div>
          <div className="p-8 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest px-1">القسم المستلم</Label>
                <Select value={selectedDept} onValueChange={setSelectedDept}>
                   <SelectTrigger className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl"><SelectValue placeholder="اختر القسم..." /></SelectTrigger>
                   <SelectContent className="font-bold">
                     {allRealDepts.filter(d => d.id !== 'customer_service').map(d => (
                       <SelectItem key={d.id} value={d.id}>{isRtl ? d.nameAr : d.nameEn}</SelectItem>
                     ))}
                   </SelectContent>
                </Select>
             </div>
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest px-1">تعليمات التحويل</Label><Textarea value={transferReason} onChange={e => setTransferReason(e.target.value)} placeholder="اكتب الملاحظات الفنية للقسم الآخر..." className="min-h-[100px] font-medium text-xs bg-muted/20 border-primary/5 rounded-xl resize-none" /></div>
          </div>
          <DialogFooter className="p-6 bg-muted/20 border-t gap-3 flex flex-row justify-end">
             <Button variant="ghost" onClick={() => setIsTransferOpen(false)} className="font-bold text-xs h-11 px-8 rounded-xl">إلغاء</Button>
             <Button onClick={handleTransfer} disabled={!selectedDept} className="bg-premium-gradient px-12 h-11 text-xs font-black shadow-lg text-white border-none rounded-xl active:scale-95 transition-all">تأكيد التحويل</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Handover (Within same Dept) */}
      <Dialog open={isHandoverOpen} onOpenChange={setIsHandoverOpen}>
        <DialogContent className="max-w-md rounded-2xl bg-card border-none shadow-2xl p-0 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-premium-gradient p-6 text-white shrink-0"><DialogHeader><DialogTitle className="text-xl font-black uppercase">تسليم الوردية لزميل</DialogTitle></DialogHeader></div>
          <div className="p-8 space-y-6">
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest px-1">الموظف المستلم في قسمك</Label>
                <Select value={targetStaffId} onValueChange={setTargetStaffId}>
                   <SelectTrigger className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl"><SelectValue placeholder="اختر الموظف..." /></SelectTrigger>
                   <SelectContent className="font-bold">
                     {staffInDept.map(s => (<SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>))}
                   </SelectContent>
                </Select>
             </div>
          </div>
          <DialogFooter className="p-6 bg-muted/20 border-t gap-3 flex flex-row justify-end">
             <Button variant="ghost" onClick={() => setIsHandoverOpen(false)} className="font-bold text-xs h-11 px-8 rounded-xl">إلغاء</Button>
             <Button onClick={handleHandover} disabled={!targetStaffId} className="bg-premium-gradient px-12 h-11 text-xs font-black shadow-lg text-white border-none rounded-xl active:scale-95 transition-all">إتمام التسليم</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Archive Complaint */}
      <Dialog open={isArchiveDialogOpen} onOpenChange={setIsArchiveDialogOpen}>
        <DialogContent className="max-w-[340px] rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
           <div className="bg-premium-gradient p-6 text-white flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-xl"><Archive className="w-8 h-8" /></div>
              <h3 className="text-lg font-black">أرشفة السجل</h3>
           </div>
           <div className="p-6 space-y-4">
              <p className="text-xs font-bold text-center text-foreground leading-relaxed">سيتم نقل هذا البلاغ إلى "أرشيف الشكاوى" وإيقاف كافة العمليات النشطة عليه. هل تود المتابعة؟</p>
              <div className="flex flex-col gap-2">
                 <Button onClick={async () => { if (complaintRef) { await updateDoc(complaintRef, { status: 'CLOSED', updatedAt: serverTimestamp() }); router.push('/erp/complaints'); } }} className="w-full h-12 rounded-xl font-black text-xs bg-premium-gradient border-none shadow-lg text-white">نقل للأرشيف</Button>
                 <Button variant="ghost" onClick={() => setIsArchiveDialogOpen(false)} className="w-full h-10 text-[11px] font-bold text-muted-foreground">إلغاء</Button>
              </div>
           </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
