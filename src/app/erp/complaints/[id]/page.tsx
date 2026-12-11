
'use client';

import { useState, useMemo, useRef, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, addDoc, serverTimestamp, updateDoc, arrayUnion, getDocs, hardships, where } from 'firebase/firestore';
import { takeOwnershipTransaction, updateStatusTransaction, logAuditAction } from '@/firebase/non-blocking-updates';
import { 
  ArrowRight, 
  User, 
  MessageSquare, 
  CheckCircle2, 
  Send,
  Paperclip,
  Loader2,
  ImageIcon,
  Lock,
  ArrowRightLeft,
  MoreVertical,
  Trash2,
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
  ShieldCheck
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
  const [isInternalMode, setIsInternalMode] = useState(false); 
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

  // 1. Fetch Core Data
  const complaintRef = useMemoFirebase(() => 
    (complaintId && user && firestore) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  const customerProfileRef = useMemoFirebase(() => 
    (complaint?.customerId && firestore) ? doc(firestore, 'users', complaint.customerId) : null
  , [firestore, complaint?.customerId]);
  const { data: customerProfile } = useDoc<UserProfile>(customerProfileRef);

  const eventsQuery = useMemoFirebase(() => 
    (complaintId && user && firestore) ? query(collection(firestore, 'complaints', complaintId, 'events'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId, user]);
  const { data: events } = useCollection<ComplaintEvent>(eventsQuery);

  // 2. Logic & Visibility Configuration (MOVED AFTER complaint DEFINITION TO FIX ReferenceError)
  const isOwner = complaint?.assignedTo === user?.uid;
  const isUnassigned = !complaint?.assignedTo;
  const userDept = normalizeDept(userProfile?.department || '');
  const isCS = userDept === 'customer_service';
  const isAdmin = userProfile?.role === 'ADMIN' || userProfile?.role === 'TOP_MANAGEMENT' || userProfile?.isDeveloper;
  const isSolved = complaint?.status === 'SOLVED' || complaint?.status === 'CLOSED';
  
  // هل القسم الحالي هو القسم المختص الذي تم تحويل البلاغ إليه؟
  const isTargetDept = normalizeDept(complaint?.assignedDepartment || '') === userDept;

  // جلب موظفي نفس القسم لعملية التسليم (Handover)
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

  // فلترة سجل الإجراءات الجانبي (Advanced Audit Log)
  const auditTrailEvents = useMemo(() => {
    if (!events || !complaint) return [];
    return [...events].filter(e => 
      ['CREATE', 'STATUS_CHANGE', 'TRANSFER', 'ASSIGN', 'SOLUTION', 'CLOSE', 'RETURN'].includes(e.type)
    ).reverse();
  }, [events, complaint]);

  // جدار حماية المحادثة (Chat Firewall Implementation)
  const filteredChatEvents = useMemo(() => {
    if (!events || !userProfile || !complaint) return [];
    
    return events.filter(e => {
      // 1. الأحداث النظامية مرئية للجميع
      if (['STATUS_CHANGE', 'TRANSFER', 'CREATE', 'ASSIGN'].includes(e.type)) return true;
      
      // 2. الملاحظات الداخلية (INTERNAL_NOTE) مرئية لكافة الموظفين، ومخفية عن العميل
      if (e.type === 'INTERNAL_NOTE') return true;

      // 3. رسائل العميل (MESSAGE):
      // إدارة خدمة العملاء والمديرين يرون رسائل العميل.
      // الأقسام الفنية لا ترى شات العميل لضمان الخصوصية.
      if (e.type === 'MESSAGE') {
        if (isCS || isAdmin) return true;
        return false;
      }

      return false;
    });
  }, [events, userProfile, complaint, isCS, isAdmin]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [filteredChatEvents]);

  const handleSendMessage = async () => {
    if (isSending || !msgInput.trim() || !complaint || !userProfile || !firestore) return;
    
    // منع التداخل: إذا استلم شخص آخر البلاغ، لا يمكن لزميله الرد
    if (!isOwner && !isUnassigned && !isAdmin) {
      toast({ variant: "destructive", title: "مهمة مستلمة", description: "البلاغ قيد المعالجة من قبل موظف آخر." });
      return;
    }

    setIsSending(true);
    
    try {
      // أتمتة الاستلام الفوري عند الرد
      if (isUnassigned) {
        await takeOwnershipTransaction(firestore, complaintId, userProfile.uid, userProfile.name, userProfile.department);
      } else if (complaint.status === 'NEW') {
        await updateDoc(doc(firestore, 'complaints', complaintId), { status: 'IN_PROGRESS', updatedAt: serverTimestamp() });
      }

      const base64List = replyAttachments.map(a => a.base64);
      
      await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
        type: isInternalMode ? 'INTERNAL_NOTE' : 'MESSAGE',
        actorId: userProfile.uid,
        actorName: userProfile.name,
        actorType: 'EMPLOYEE',
        descriptionAr: msgInput,
        descriptionEn: msgInput,
        attachments: base64List,
        createdAt: serverTimestamp(),
      });

      // إشعار العميل إذا كان الرد رسمياً
      if (!isInternalMode) {
        await addDoc(collection(firestore, 'notifications'), {
          userId: complaint.customerId,
          recipientType: 'CUSTOMER',
          titleAr: `رد جديد من بنك بن دول: ${complaint.referenceNumber}`,
          titleEn: `New Reply from Bank: ${complaint.referenceNumber}`,
          bodyAr: msgInput.substring(0, 50) + '...',
          bodyEn: msgInput.substring(0, 50) + '...',
          type: 'MESSAGE',
          complaintId: complaintId,
          isRead: false,
          createdAt: serverTimestamp()
        });
      }

      setMsgInput('');
      setReplyAttachments([]);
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
        'تم حل البلاغ واعتماد النتيجة', 
        'Solved and outcome approved'
      );
      setIsSolveDialogOpen(false);
      toast({ variant: "success", title: isRtl ? "تم حل البلاغ بنجاح" : "Complaint Solved" });
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    } finally {
      setIsSolving(false);
    }
  };

  const handleTransfer = async () => {
    if (!selectedDept || !complaint || !userProfile || !firestore) return;
    try {
      // الملكية تظل للموظف الحالي (coordinator) ولكن القسم المستهدف يتغير للمراجعة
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
        descriptionAr: `تم تحويل البلاغ للمراجعة الفنية في قسم: ${getDeptName(selectedDept)}`,
        descriptionEn: `Transferred for tech review to: ${getDeptName(selectedDept)}`,
        createdAt: serverTimestamp(),
      });

      setIsTransferOpen(false);
      toast({ variant: "success", title: "تم التحويل للمراجعة الفنية" });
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
        descriptionAr: `تسليم وردية من ${userProfile.name} إلى الزميل: ${targetStaff?.name}`,
        descriptionEn: `Handover from ${userProfile.name} to: ${targetStaff?.name}`,
        createdAt: serverTimestamp(),
      });

      setIsHandoverOpen(false);
      toast({ variant: "success", title: "تم تسليم المهمة للزميل" });
    } catch (e) {
      toast({ variant: "destructive", title: "Handover Failed" });
    }
  };

  const handleArchive = async () => {
    if (!complaintRef) return;
    try {
      await updateDoc(complaintRef, { status: 'CLOSED', updatedAt: serverTimestamp() });
      toast({ variant: "success", title: "تم نقل البلاغ للأرشيف بنجاح" });
      router.push('/erp/complaints');
    } catch (e) {
      toast({ variant: "destructive", title: "Archive Failed" });
    }
  };

  if (isCompLoading) return <div className="h-64 flex items-center justify-center opacity-40"><Loader2 className="animate-spin text-primary" /></div>;
  if (!complaint) return <div className="p-20 text-center font-bold text-muted-foreground">{isRtl ? 'البلاغ غير موجود' : 'Complaint not found'}</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-500 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header Bar */}
      <div className="flex items-center justify-between bg-card p-3 rounded-md border border-border/50 shrink-0 mb-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-md">
            {isRtl ? <ArrowRight className="w-5 h-5" /> : <ArrowRight className="w-5 h-5 rotate-180" />}
          </Button>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-primary uppercase">{complaint.referenceNumber}</span>
              <Badge className={cn("text-[9px] font-black uppercase", isSolved && "bg-green-600 text-white")}>
                {t(`status_${complaint.status.toLowerCase()}` as any)}
              </Badge>
            </div>
            <span className="text-[10px] text-muted-foreground font-bold">{complaint.customerName}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
           {isUnassigned && !isSolved && (
             <Button 
               onClick={() => takeOwnershipTransaction(firestore, complaintId, userProfile.uid, userProfile.name, userProfile.department)} 
               className="h-8 bg-blue-600 text-white font-black text-[10px] rounded-lg gap-1.5 px-4 shadow-sm"
             >
                <CheckCircle2 className="w-3.5 h-3.5" /> {isRtl ? 'استلام المهمة' : 'Take Task'}
             </Button>
           )}
           
           <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="w-4 h-4 text-muted-foreground" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5 bg-card">
                 {!isUnassigned && !isSolved && (isOwner || isAdmin) ? (
                   <>
                    <DropdownMenuItem onClick={() => setIsSolveDialogOpen(true)} className="gap-2 text-green-600 text-[11px] py-2.5 rounded-lg hover:bg-green-50 cursor-pointer">
                        <CheckCircle2 className="w-4 h-4" /> {t('status_solved')}
                    </DropdownMenuItem>
                    
                    <DropdownMenuItem onClick={() => setIsTransferOpen(true)} className="gap-2 text-[11px] py-2.5 rounded-lg hover:bg-primary/5 cursor-pointer">
                        <ArrowRightLeft className="w-4 h-4" /> {isRtl ? 'تحويل لقسم فني' : 'Internal Transfer'}
                    </DropdownMenuItem>
                    
                    <DropdownMenuItem onClick={() => setIsHandoverOpen(true)} className="gap-2 text-[11px] py-2.5 rounded-lg hover:bg-primary/5 cursor-pointer">
                        <UserPlus className="w-4 h-4" /> {isRtl ? 'تسليم وردية' : 'Handover'}
                    </DropdownMenuItem>
                   </>
                 ) : isUnassigned ? (
                   <div className="p-3 text-[9px] text-muted-foreground text-center italic bg-muted/20 rounded-md mb-1">
                      <AlertCircle className="w-3 h-3 mx-auto mb-1 opacity-50" />
                      {isRtl ? 'يجب استلام المهمة أولاً لتفعيل الخيارات' : 'Must take ownership first'}
                   </div>
                 ) : isSolved ? (
                   <div className="p-3 text-[9px] text-muted-foreground text-center italic bg-muted/20 rounded-md mb-1">
                      <CheckCircle2 className="w-3 h-3 mx-auto mb-1 text-green-500" />
                      {isRtl ? 'تم حل البلاغ وإغلاقه' : 'Ticket Solved & Closed'}
                   </div>
                 ) : (
                   <div className="p-3 text-[9px] text-muted-foreground text-center italic bg-muted/20 rounded-md mb-1">
                      <Lock className="w-3 h-3 mx-auto mb-1 opacity-50" />
                      {isRtl ? 'المهمة في عهدة موظف آخر' : 'Task owned by someone else'}
                   </div>
                 )}
                 <div className="h-px bg-muted my-1" />
                 <DropdownMenuItem onClick={() => setIsArchiveDialogOpen(true)} className="gap-2 text-primary text-[11px] py-2.5 rounded-lg hover:bg-primary/5 cursor-pointer">
                    <Archive className="w-4 h-4" /> {isRtl ? 'نقل للأرشيف' : 'Archive'}
                 </DropdownMenuItem>
              </DropdownMenuContent>
           </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        <div className="lg:col-span-3 overflow-y-auto custom-scrollbar space-y-4">
           {/* Customer Profile Card */}
           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50">
              <CardHeader className="bg-muted/10 p-3 border-b">
                 <CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest">
                    <User className="w-3.5 h-3.5 text-primary" /> {t('customer')}
                 </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                 <div className="flex items-center gap-4">
                    <Avatar className="h-14 w-14 rounded-xl border-2 border-primary/10 shrink-0 shadow-sm overflow-hidden bg-muted">
                       <AvatarImage src={customerProfile?.photoURL} className="object-cover" />
                       <AvatarFallback className="bg-primary/5 text-primary text-xl font-black">
                         {complaint.customerName?.charAt(0)}
                       </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col gap-0.5 min-w-0">
                       <p className="text-sm font-black text-foreground truncate">{complaint.customerName}</p>
                       <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
                          <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-bold ltr">
                             <Phone className="w-2.5 h-2.5" /> {complaint.customerPhone}
                          </div>
                       </div>
                    </div>
                 </div>
              </CardContent>
           </Card>
           
           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
              <CardHeader className="bg-muted/10 p-3 border-b flex flex-row items-center justify-between">
                 <CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest">
                    <History className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'سجل الإجراءات' : 'Action Log'}
                 </CardTitle>
                 <Badge variant="outline" className="text-[8px] font-black border-none bg-primary/5 text-primary">{auditTrailEvents.length}</Badge>
              </CardHeader>
              <CardContent className="p-0">
                 <div className="flex flex-col max-h-[400px] overflow-y-auto custom-scrollbar">
                    {auditTrailEvents.length > 0 ? auditTrailEvents.map((event, idx) => {
                      let color = "text-muted-foreground";
                      let displayActor = event.actorName;
                      let displayDesc = isRtl ? event.descriptionAr : event.descriptionEn;

                      if (event.type === 'CREATE') {
                        color = "text-purple-600";
                        if (event.actorType === 'CUSTOMER' || event.actorId === 'system' || !event.actorId) {
                           displayActor = complaint.customerName;
                           displayDesc = isRtl ? `تم إنشاء البلاغ بواسطة العميل: ${complaint.customerName}` : `Created by Customer: ${complaint.customerName}`;
                        } else {
                           displayDesc = isRtl ? `تم تأسيس البلاغ بواسطة الموظف: ${event.actorName}` : `Raised by Staff: ${event.actorName}`;
                        }
                      }
                      else if (event.type === 'STATUS_CHANGE' || event.type === 'ASSIGN') color = "text-blue-600";
                      else if (event.type === 'TRANSFER') color = "text-orange-600";
                      else if (event.type === 'SOLUTION') color = "text-green-600";

                      return (
                        <div key={event.id} className={cn("p-3 flex gap-3 border-b border-border/30 last:border-0 hover:bg-muted/10 transition-colors", idx === 0 && "bg-primary/[0.02]")}>
                           <div className={cn("w-7 h-7 rounded-md bg-background border flex items-center justify-center shrink-0 shadow-sm", color.replace('text-', 'border-') + '/20')}>
                              <Activity className={cn("w-3.5 h-3.5", color)} />
                           </div>
                           <div className="flex flex-col gap-0.5 min-w-0">
                              <span className="text-[10px] font-black text-foreground leading-tight">{displayDesc}</span>
                              <div className="flex items-center gap-2 text-[8px] font-bold text-muted-foreground uppercase opacity-60">
                                 <span className="truncate max-w-[100px]">{displayActor}</span>
                                 <span>•</span>
                                 <span className="flex items-center gap-1"><Clock className="w-2.5 h-2.5" /> {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm') : '...'}</span>
                              </div>
                           </div>
                        </div>
                      );
                    }) : <p className="p-6 text-center text-[10px] text-muted-foreground italic opacity-50">لا يوجد سجل بعد</p>}
                 </div>
              </CardContent>
           </Card>

           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50">
              <CardHeader className="bg-muted/10 p-3 border-b">
                 <CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest">
                    <ImageIcon className="w-3.5 h-3.5 text-primary" /> {t('attachments')}
                 </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                 <div className="grid grid-cols-2 gap-2">
                    {complaint.attachments?.map((a, i) => (
                      <img key={i} src={a} className="rounded-md border border-border bg-muted aspect-square object-cover" alt="att" />
                    ))}
                    {(!complaint.attachments || complaint.attachments.length === 0) && <p className="col-span-2 text-center text-[10px] text-muted-foreground italic py-4 opacity-50">لا توجد مرفقات</p>}
                 </div>
              </CardContent>
           </Card>
        </div>

        <div className="lg:col-span-9 flex flex-col bg-card rounded-xl border border-border/50 overflow-hidden h-full">
           <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-muted/5 custom-scrollbar">
              <div className="p-4 rounded-xl border bg-primary text-white shadow-lg space-y-2 mb-4 relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-24 h-full bg-white/5 skew-x-[-20deg] translate-x-12" />
                 <span className="text-[10px] font-black uppercase opacity-60 relative z-10">{isRtl ? 'وصف البلاغ الأصلي' : 'Original Description'}</span>
                 <p className="text-sm font-bold leading-relaxed relative z-10">{complaint.description}</p>
              </div>

              {filteredChatEvents.map((event) => {
                const isMe = event.actorId === userProfile?.uid;
                const isAI = event.actorType === 'AI';
                const isSystem = ['STATUS_CHANGE', 'TRANSFER', 'CREATE', 'ASSIGN'].includes(event.type);

                if (isSystem) {
                  let label = "";
                  if (event.type === 'STATUS_CHANGE') {
                    if (event.descriptionAr.includes('حل')) label = isRtl ? 'تم الحل' : 'Solved';
                    else if (event.descriptionAr.includes('استلام')) label = isRtl ? 'قيد العمل' : 'In Progress';
                  } else if (event.type === 'TRANSFER') {
                    label = isRtl ? 'محوّل للقسم' : 'Transferred';
                  } else if (event.type === 'CREATE') {
                    label = isRtl ? 'جديد' : 'New';
                  } else if (event.type === 'ASSIGN') {
                    label = isRtl ? 'استلام وردية' : 'Handover';
                  }

                  if (!label) return null;

                  return (
                    <div key={event.id} className="flex justify-center py-2 animate-in fade-in zoom-in-95 duration-500">
                      <div className="bg-muted/40 px-4 py-1.5 rounded-full text-[9px] font-black text-muted-foreground uppercase border border-border/50 shadow-sm flex items-center gap-2">
                         {label} • {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm') : '...'}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={event.id} className={cn("flex flex-col gap-1.5 max-w-[85%]", isMe ? "ms-auto items-end" : "me-auto items-start")}>
                     <div className={cn(
                       "p-4 rounded-2xl text-[13px] leading-relaxed shadow-md border relative transition-all", 
                       isMe ? "bg-primary text-white border-primary rounded-tr-none" : "bg-card border-border rounded-tl-none",
                       event.type === 'INTERNAL_NOTE' && "border-orange-500 bg-orange-50/50 dark:bg-orange-950/20 text-orange-900 dark:text-orange-200"
                     )}>
                        {!isMe && (
                          <div className={cn("flex items-center gap-2 mb-3 pb-2 border-b", isMe ? "border-white/10" : "border-border/50")}>
                             {isAI ? <Bot className={cn("w-3.5 h-3.5", isMe ? "text-white" : "text-primary")} /> : <UserIcon className={cn("w-3.5 h-3.5", isMe ? "text-white/60" : "text-muted-foreground")} />}
                             <span className={cn("text-[10px] font-black uppercase tracking-widest", isMe ? "text-white" : isAI ? "text-primary" : "text-muted-foreground")}>
                                {isAI ? t('wissal_ai_nav') : event.type === 'INTERNAL_NOTE' ? (isRtl ? 'ملاحظة إدارية' : 'Internal Note') : (isRtl ? 'رد موظف البنك' : 'Bank Staff Reply')}
                             </span>
                          </div>
                        )}
                        <div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{isRtl ? event.descriptionAr : event.descriptionEn}</ReactMarkdown></div>
                        {event.attachments && event.attachments.length > 0 && (
                          <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-current/10">
                            {event.attachments.map((b64: string, idx: number) => (
                              <img key={idx} src={b64} alt="att" className="rounded-xl w-full aspect-square object-cover shadow-sm border border-current/5" />
                            ))}
                          </div>
                        )}
                     </div>
                     <span className="text-[9px] text-muted-foreground font-black uppercase px-2 opacity-50">
                        {event.createdAt ? format(event.createdAt.toDate(), 'hh:mm a') : '...'}
                     </span>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
           </div>

           <div className="p-3 border-t bg-card shrink-0">
              <div className="flex gap-3 items-center">
                 <div className="flex bg-muted/60 p-1.5 rounded-xl border border-border/50 shrink-0 shadow-inner">
                    <button onClick={() => setIsInternalMode(false)} className={cn("p-2 rounded-lg transition-all", !isInternalMode ? "bg-primary text-white shadow-md" : "text-muted-foreground hover:bg-primary/5")}><MessageSquare className="w-4.5 h-4.5" /></button>
                    <button 
                      disabled={isSolved} 
                      onClick={() => setIsInternalMode(true)} 
                      className={cn(
                        "p-2 rounded-lg transition-all", 
                        isInternalMode ? "bg-orange-600 text-white shadow-md" : "text-muted-foreground", 
                        isSolved && "opacity-20 cursor-not-allowed"
                      )}
                    >
                      <Lock className="w-4.5 h-4.5" />
                    </button>
                 </div>
                 <div className="flex-1 flex gap-2 p-1.5 border rounded-xl items-center shadow-inner h-12 bg-muted/10 focus-within:bg-background focus-within:border-primary/30 transition-all">
                    <input className="flex-1 bg-transparent border-none outline-none text-sm font-bold px-3 placeholder:text-muted-foreground/40" placeholder={isInternalMode ? 'ملاحظة إدارية داخلية (مخفية عن العميل)...' : 'رد رسمي سيظهر للعميل فوراً...'} value={msgInput} onChange={e => setMsgInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendMessage()} />
                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg hover:bg-primary/5 text-primary" onClick={() => fileInputRef.current?.click()}><Paperclip className="w-4.5 h-4.5" /></Button>
                    <input type="file" ref={fileInputRef} className="hidden" multiple accept="image/*" />
                 </div>
                 <Button size="icon" className={cn("w-12 h-12 rounded-xl shadow-lg border-none transition-all active:scale-90", isInternalMode ? "bg-orange-600 shadow-orange-500/20" : "bg-premium-gradient shadow-primary/20")} onClick={handleSendMessage} disabled={isSending || !msgInput.trim() || isSolved}>
                    {isSending ? <Loader2 className="w-5 h-5 animate-spin text-white" /> : <Send className={cn("w-5 h-5 text-white", isRtl ? "-rotate-[135deg]" : "rotate-45")} />}
                 </Button>
              </div>
           </div>
        </div>
      </div>

      {/* Dialogs */}
      <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
        <DialogContent className="max-w-md rounded-2xl bg-card border-none shadow-2xl p-0 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-premium-gradient p-6 text-white shrink-0"><DialogHeader><DialogTitle className="text-xl font-black uppercase">تحويل للمراجعة الفنية</DialogTitle></DialogHeader></div>
          <div className="p-8 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest px-1">اختر القسم المستلم</Label>
                <Select value={selectedDept} onValueChange={setSelectedDept}>
                   <SelectTrigger className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl"><SelectValue placeholder="اختر القسم..." /></SelectTrigger>
                   <SelectContent className="font-bold">
                     {allRealDepts.filter(d => d.id !== 'customer_service').map(d => (
                       <SelectItem key={d.id} value={d.id}>{isRtl ? d.nameAr : d.nameEn}</SelectItem>
                     ))}
                   </SelectContent>
                </Select>
             </div>
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest px-1">سبب التحويل والملاحظات</Label><Textarea value={transferReason} onChange={e => setTransferReason(e.target.value)} placeholder="اكتب التعليمات الفنية للقسم الآخر..." className="min-h-[100px] font-medium text-xs bg-muted/20 border-primary/5 rounded-xl resize-none" /></div>
          </div>
          <DialogFooter className="p-6 bg-muted/20 border-t gap-3 flex flex-row justify-end"><Button variant="ghost" onClick={() => setIsTransferOpen(false)} className="font-bold text-xs h-11 px-8 rounded-xl">إلغاء</Button><Button onClick={handleTransfer} disabled={!selectedDept} className="bg-premium-gradient px-12 h-11 text-xs font-black shadow-lg text-white border-none rounded-xl active:scale-95 transition-all">تأكيد التحويل</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isHandoverOpen} onOpenChange={setIsHandoverOpen}>
        <DialogContent className="max-w-md rounded-2xl bg-card border-none shadow-2xl p-0 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-premium-gradient p-6 text-white shrink-0">
            <DialogHeader><DialogTitle className="text-xl font-black uppercase">تسليم الوردية لزميل</DialogTitle></DialogHeader>
          </div>
          <div className="p-8 space-y-6">
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest px-1">اختر الموظف المستلم في قسمك</Label>
                <Select value={targetStaffId} onValueChange={setTargetStaffId}>
                   <SelectTrigger className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl"><SelectValue placeholder="اختر الموظف..." /></SelectTrigger>
                   <SelectContent className="font-bold">
                     {staffInDept.map(s => (<SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>))}
                   </SelectContent>
                </Select>
             </div>
          </div>
          <DialogFooter className="p-6 bg-muted/20 border-t gap-3 flex flex-row justify-end"><Button variant="ghost" onClick={() => setIsHandoverOpen(false)} className="font-bold text-xs h-11 px-8 rounded-xl">إلغاء</Button><Button onClick={handleHandover} disabled={!targetStaffId} className="bg-premium-gradient px-12 h-11 text-xs font-black shadow-lg text-white border-none rounded-xl active:scale-95 transition-all">إتمام التسليم</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isSolveDialogOpen} onOpenChange={setIsSolveDialogOpen}>
        <AlertDialogContent className="max-w-[340px] rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
           <div className="bg-green-600 p-6 text-white flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20"><CheckCircle2 className="w-8 h-8" /></div>
              <h3 className="text-lg font-black">{isRtl ? 'تأكيد حل البلاغ' : 'Confirm Resolution'}</h3>
           </div>
           <div className="p-6 space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
              <p className="text-xs font-bold text-center text-foreground leading-relaxed">بمجرد تأكيد الحل، سيتم إخطار العميل فوراً ولن تتمكن من تحويل البلاغ أو تعديله لاحقاً. هل أنت متأكد؟</p>
              <div className="flex flex-col gap-2">
                 <Button onClick={handleConfirmSolve} disabled={isSolving} className="w-full h-12 rounded-xl font-black text-xs bg-green-600 hover:bg-green-700 border-none shadow-lg text-white">
                    {isSolving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'نعم، تم الحل بنجاح'}
                 </Button>
                 <Button variant="ghost" onClick={() => setIsSolveDialogOpen(false)} className="w-full h-10 text-[11px] font-bold text-muted-foreground">تراجع</Button>
              </div>
           </div>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isArchiveDialogOpen} onOpenChange={setIsArchiveDialogOpen}>
        <DialogContent className="max-w-[340px] rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card animate-in fade-in zoom-in-95 duration-300">
           <div className="bg-premium-gradient p-6 text-white flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-xl"><Archive className="w-8 h-8" /></div>
              <h3 className="text-lg font-black">{isRtl ? 'أرشفة البلاغ' : 'Archive Ticket'}</h3>
           </div>
           <div className="p-6 space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
              <p className="text-xs font-bold text-center text-foreground leading-relaxed">سيتم نقل هذا البلاغ إلى "أرشيف الشكاوى" وإغلاقه نهائياً. هل أنت متأكد؟</p>
              <div className="flex flex-col gap-2">
                 <Button onClick={handleArchive} className="w-full h-12 rounded-xl font-black text-xs bg-premium-gradient border-none shadow-lg shadow-primary/20 text-white">تأكيد الأرشفة</Button>
                 <Button variant="ghost" onClick={() => setIsArchiveDialogOpen(false)} className="w-full h-10 text-[11px] font-bold text-muted-foreground">إلغاء</Button>
              </div>
           </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
