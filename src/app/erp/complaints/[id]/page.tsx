'use client';

import { useState, useMemo, useRef, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, addDoc, serverTimestamp, updateDoc, arrayUnion, getDocs, where } from 'firebase/firestore';
import { takeOwnershipTransaction, updateStatusTransaction, logAuditAction, sendNotification } from '@/firebase/non-blocking-updates';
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
  
  // 1. جلب بيانات البلاغ
  const complaintRef = useMemoFirebase(() => 
    (complaintId && user && firestore) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  // 2. جلب ملف العميل لضمان صورته المحدثة
  const customerProfileRef = useMemoFirebase(() => 
    (complaint?.customerId && firestore) ? doc(firestore, 'users', complaint.customerId) : null
  , [firestore, complaint?.customerId]);
  const { data: customerProfile } = useDoc<UserProfile>(customerProfileRef);

  // 3. جلب الجداول المنفصلة
  const auditLogsQuery = useMemoFirebase(() => 
    (complaintId && firestore) ? query(collection(firestore, 'complaints', complaintId, 'audit_logs'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId]);
  const { data: auditLogs } = useCollection(auditLogsQuery);

  const messagesQuery = useMemoFirebase(() => 
    (complaintId && firestore) ? query(collection(firestore, 'complaints', complaintId, 'messages'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId]);
  const { data: allMessages } = useCollection(messagesQuery);

  // 4. الصلاحيات
  const userDept = useMemo(() => normalizeDept(userProfile?.department || ''), [userProfile, normalizeDept]);
  const isOwner = useMemo(() => complaint?.assignedTo === user?.uid, [complaint, user]);
  const isUnassigned = useMemo(() => !complaint?.assignedTo, [complaint]);
  const isSolved = useMemo(() => complaint?.status === 'SOLVED' || complaint?.status === 'CLOSED', [complaint]);
  
  // جدار حماية الخصوصية: موظف خدمة العملاء يرى كل شيء، بينما القسم المختص يرى المداولات الداخلية فقط
  const isCS = useMemo(() => userDept === 'customer_service' || userProfile?.role === 'ADMIN' || userProfile?.role === 'TOP_MANAGEMENT' || !!userProfile?.isDeveloper, [userDept, userProfile]);
  const canSeeCustomerChat = useMemo(() => isCS || isOwner, [isCS, isOwner]);

  // States
  const [msgInput, setMsgInput] = useState('');
  const [activeChannel, setActiveChannel] = useState<'CUSTOMER' | 'INTERNAL'>('CUSTOMER'); 
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isHandoverOpen, setIsHandoverOpen] = useState(false);
  const [isArchiveDialogOpen, setIsArchiveDialogOpen] = useState(false);
  const [isSolveDialogOpen, setIsSolveDialogOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isSolving, setIsSolving] = useState(false);
  
  const [selectedDept, setSelectedDept] = useState('');
  const [targetStaffId, setTargetStaffId] = useState('');
  const [staffInDept, setStaffInDept] = useState<any[]>([]);

  // فلترة الرسائل حسب القناة وجدار الحماية
  const filteredMessages = useMemo(() => {
    if (!allMessages) return [];
    return allMessages.filter(m => {
      if (activeChannel === 'CUSTOMER') {
        return m.channel === 'CUSTOMER' && canSeeCustomerChat;
      }
      return m.channel === 'INTERNAL';
    });
  }, [allMessages, activeChannel, canSeeCustomerChat]);

  // جلب موظفي القسم عند الحاجة لتسليم الوردية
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

  const handleSendMessage = async () => {
    if (isSending || !msgInput.trim() || !complaint || !userProfile || !firestore) return;
    
    // بروتوكول حماية الملكية
    if (!isOwner && !isUnassigned && !userProfile.isDeveloper) {
      toast({ variant: "destructive", title: isRtl ? "مهمة مستلمة" : "Task Owned", description: isRtl ? "هذا البلاغ في عهدة موظف آخر حالياً." : "Owned by another staff member." });
      return;
    }

    setIsSending(true);
    
    try {
      // أتمتة الاستلام إذا لم يكن مسنداً
      if (isUnassigned) {
        await takeOwnershipTransaction(firestore, complaintId, userProfile.uid, userProfile.name, userProfile.department);
      }

      const channel = activeChannel === 'INTERNAL' ? 'INTERNAL' : 'CUSTOMER';
      const flow = channel === 'CUSTOMER' ? 'CUSTOMER_CS' : 'INTERNAL_DEPT';
      
      await addDoc(collection(firestore, 'complaints', complaintId, 'messages'), {
        channel: channel,
        actorId: userProfile.uid,
        actorName: userProfile.name,
        actorType: 'EMPLOYEE',
        text: msgInput,
        createdAt: serverTimestamp(),
      });

      // إرسال تنبيهات (Flow-based routing)
      if (channel === 'CUSTOMER') {
        sendNotification(firestore, {
          userId: complaint.customerId,
          recipientType: 'CUSTOMER',
          flow: 'CUSTOMER_CS',
          titleAr: `رد جديد من البنك: ${complaint.referenceNumber}`,
          titleEn: `New Bank Reply: ${complaint.referenceNumber}`,
          bodyAr: msgInput.substring(0, 100) + '...',
          bodyEn: msgInput.substring(0, 100) + '...',
          type: 'MESSAGE',
          complaintId: complaintId
        });
      } else {
        // تنبيه خاص بالقسم المختص أو الموظف المستلم منه
        sendNotification(firestore, {
          userId: (complaint.assignedDepartment === userDept) ? null : complaint.assignedTo,
          targetDepartment: complaint.assignedDepartment,
          recipientType: 'STAFF',
          flow: 'INTERNAL_DEPT',
          titleAr: `ملاحظة فنية جديدة: ${complaint.referenceNumber}`,
          titleEn: `New Technical Note: ${complaint.referenceNumber}`,
          bodyAr: msgInput.substring(0, 50) + '...',
          bodyEn: msgInput.substring(0, 50) + '...',
          type: 'MESSAGE',
          complaintId: complaintId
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
      toast({ variant: "success", title: isRtl ? "تم حل البلاغ وإخطار العميل" : "Solved & Notified" });
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    } finally {
      setIsSolving(false);
    }
  };

  if (isCompLoading) return <div className="h-64 flex items-center justify-center opacity-40"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header Bar */}
      <div className="flex items-center justify-between bg-card p-3 rounded-md border border-border/50 shrink-0 mb-4 shadow-sm">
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
                 {(isOwner || userProfile?.isDeveloper) && !isSolved ? (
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
                 ) : isSolved ? (
                   <div className="p-3 text-[9px] text-muted-foreground text-center italic bg-muted/20 rounded-md mb-1">
                      <Lock className="w-3 h-3 mx-auto mb-1 opacity-50" /> {isRtl ? 'الملف محلول ومقفل إدارياً' : 'File solved and locked'}
                   </div>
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
        {/* العمود الجانبي: هوية العميل + سجل الإجراءات */}
        <div className="lg:col-span-3 overflow-y-auto custom-scrollbar space-y-4">
           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
              <CardHeader className="bg-muted/10 p-3 border-b">
                 <CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest">
                    <UserIcon className="w-3.5 h-3.5 text-primary" /> {t('customer')}
                 </CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex items-center gap-4">
                 <Avatar className="h-14 w-14 rounded-xl border-2 border-primary/10 shadow-sm">
                    <AvatarImage src={customerProfile?.photoURL} className="object-cover" />
                    <AvatarFallback className="bg-primary/5 text-primary text-xl font-black">{complaint?.customerName?.charAt(0)}</AvatarFallback>
                 </Avatar>
                 <div className={cn("flex flex-col min-w-0", isRtl ? "text-right" : "text-left")}>
                    <p className="text-sm font-black text-foreground truncate">{complaint?.customerName}</p>
                    <p className="text-[10px] text-muted-foreground font-bold ltr flex items-center gap-1.5"><Phone className="w-2.5 h-2.5" /> {complaint?.customerPhone}</p>
                 </div>
              </CardContent>
           </Card>
           
           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden flex flex-col max-h-[500px]">
              <CardHeader className="bg-muted/10 p-3 border-b flex flex-row items-center justify-between">
                 <CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest">
                    <History className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'سجل الإجراءات الرقابي' : 'Action Log'}
                 </CardTitle>
                 <Badge variant="outline" className="text-[8px] font-black border-none bg-primary/5 text-primary">{auditLogs?.length || 0}</Badge>
              </CardHeader>
              <CardContent className="p-0 overflow-y-auto custom-scrollbar bg-background/20">
                 {auditLogs?.slice().reverse().map((log: any, idx: number) => (
                   <div key={log.id} className={cn("p-3 flex gap-3 border-b border-border/30 last:border-0 hover:bg-muted/10 transition-colors", idx === 0 && "bg-primary/[0.02]")}>
                      <div className="w-7 h-7 rounded-md bg-background border border-primary/20 flex items-center justify-center shrink-0 shadow-sm"><Activity className="w-3.5 h-3.5 text-primary" /></div>
                      <div className="flex flex-col gap-0.5 min-w-0">
                         <span className="text-[10px] font-black text-foreground leading-tight">{isRtl ? log.descriptionAr : log.descriptionEn}</span>
                         <div className="flex items-center gap-1.5 text-[8px] font-bold text-muted-foreground uppercase opacity-60">
                            <span className="truncate max-w-[80px]">{log.actorName}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1"><Clock className="w-2.5 h-2.5" /> {log.createdAt ? format(log.createdAt.toDate(), 'HH:mm') : '...'}</span>
                         </div>
                      </div>
                   </div>
                 ))}
              </CardContent>
           </Card>
        </div>

        {/* مساحة المحادثة المنفصلة */}
        <div className="lg:col-span-9 flex flex-col bg-card rounded-xl border border-border/50 overflow-hidden h-full shadow-sm">
           <Tabs value={activeChannel} onValueChange={(v: any) => setActiveChannel(v)} className="flex flex-col h-full">
              <div className="px-4 border-b bg-muted/10 flex items-center justify-between h-12 shrink-0">
                 <TabsList className="bg-transparent border-none p-0 gap-6 h-full">
                    <TabsTrigger value="CUSTOMER" className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary text-[11px] font-black rounded-none h-full px-0 gap-2 border-b-2 border-transparent transition-all">
                       <MessageSquare className="w-4 h-4" /> {isRtl ? 'قناة العميل' : 'Customer Chat'}
                    </TabsTrigger>
                    <TabsTrigger value="INTERNAL" className="data-[state=active]:bg-transparent data-[state=active]:text-orange-600 data-[state=active]:border-b-2 data-[state=active]:border-orange-600 text-[11px] font-black rounded-none h-full px-0 gap-2 border-b-2 border-transparent transition-all">
                       <ShieldCheck className="w-4 h-4" /> {isRtl ? 'المداولات الفنية للأقسام' : 'Tech-Room'}
                    </TabsTrigger>
                 </TabsList>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-muted/5 custom-scrollbar relative">
                 {/* وصف البلاغ الثابت */}
                 <div className="p-4 rounded-xl border bg-primary text-white shadow-lg space-y-2 mb-6 relative overflow-hidden shrink-0">
                    <div className="absolute top-0 right-0 w-24 h-full bg-white/5 skew-x-[-20deg] translate-x-12" />
                    <span className="text-[10px] font-black uppercase opacity-60">{isRtl ? 'وصف البلاغ الأصلي' : 'Problem Description'}</span>
                    <p className="text-sm font-bold leading-relaxed">{complaint?.description}</p>
                 </div>

                 {activeChannel === 'CUSTOMER' && !canSeeCustomerChat && (
                    <div className="flex flex-col items-center justify-center h-48 gap-4 text-center opacity-40">
                       <EyeOff className="w-12 h-12 text-muted-foreground" />
                       <p className="text-sm font-black text-muted-foreground max-w-xs">{isRtl ? 'شات العميل معزول عن قسمك لضمان السرية المصرفية.' : 'Customer chat is isolated from your department for privacy.'}</p>
                    </div>
                 )}

                 {(activeChannel === 'INTERNAL' || canSeeCustomerChat) && filteredMessages.map((msg: any) => {
                    const isMe = msg.actorId === user?.uid;
                    return (
                      <div key={msg.id} className={cn("flex flex-col gap-1.5 max-w-[85%]", isMe ? "ms-auto items-end" : "me-auto items-start")}>
                         <div className={cn(
                           "p-4 rounded-2xl text-[13px] leading-relaxed shadow-md border relative transition-all", 
                           isMe ? "bg-primary text-white border-primary rounded-tr-none shadow-primary/10" : "bg-card border-border rounded-tl-none",
                           msg.channel === 'INTERNAL' && "border-orange-500 bg-orange-50/50 dark:bg-orange-950/20 text-orange-900"
                         )}>
                            {!isMe && (
                               <div className={cn("flex items-center gap-2 mb-2 pb-1.5 border-b", isMe ? "border-white/10" : "border-border/50")}>
                                  <span className="text-[9px] font-black uppercase tracking-widest opacity-60">{msg.actorName}</span>
                               </div>
                            )}
                            <div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown></div>
                         </div>
                         <span className="text-[9px] text-muted-foreground font-black uppercase px-2 opacity-50">
                            {msg.createdAt ? format(msg.createdAt.toDate(), 'hh:mm a') : '...'}
                         </span>
                      </div>
                    );
                 })}
                 <div ref={chatEndRef} />
              </div>

              {(isOwner || isUnassigned || userProfile?.isDeveloper) && !isSolved && (
                <div className="p-3 border-t bg-card shrink-0">
                   <div className="flex gap-3 items-center">
                      <div className="flex-1 flex gap-2 p-1.5 border rounded-xl items-center shadow-inner h-12 bg-muted/10 focus-within:bg-background focus-within:border-primary/30 transition-all">
                         <input 
                           className="flex-1 bg-transparent border-none outline-none text-sm font-bold px-3 placeholder:text-muted-foreground/40" 
                           placeholder={activeChannel === 'INTERNAL' ? (isRtl ? 'اكتب ملاحظة فنية للأقسام...' : 'Type tech note...') : (isRtl ? 'اكتب رداً رسمياً للعميل...' : 'Type customer reply...')} 
                           value={msgInput} 
                           onChange={e => setMsgInput(e.target.value)} 
                           onKeyDown={e => e.key === 'Enter' && handleSendMessage()} 
                         />
                      </div>
                      <Button 
                        size="icon" 
                        className={cn("w-12 h-12 rounded-xl shadow-lg border-none transition-all active:scale-90", activeChannel === 'INTERNAL' ? "bg-orange-600 shadow-orange-500/20" : "bg-premium-gradient shadow-primary/20")} 
                        onClick={handleSendMessage} 
                        disabled={isSending || !msgInput.trim()}
                      >
                         {isSending ? <Loader2 className="w-5 h-5 animate-spin text-white" /> : <Send className={cn("w-5 h-5 text-white", isRtl ? "-rotate-[135deg]" : "rotate-45")} />}
                      </Button>
                   </div>
                </div>
              )}
           </Tabs>
        </div>
      </div>

      {/* نافذة تأكيد الحل النهائي */}
      <AlertDialog open={isSolveDialogOpen} onOpenChange={setIsSolveDialogOpen}>
        <AlertDialogContent className="max-w-[340px] rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
           <div className="bg-green-600 p-6 text-white flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-xl"><CheckCircle2 className="w-8 h-8" /></div>
              <h3 className="text-lg font-black">{isRtl ? 'تأكيد الحل النهائي' : 'Confirm Solution'}</h3>
           </div>
           <div className="p-6 space-y-4">
              <p className="text-xs font-bold text-center text-foreground leading-relaxed">{isRtl ? 'بمجرد التأكيد، سيتم إغلاق البلاغ وإخطار العميل رسمياً بالحل. لن تتمكن من التحويل أو التعديل لاحقاً.' : 'Once confirmed, the ticket will be closed and the customer officially notified. No further edits allowed.'}</p>
              <div className="flex flex-col gap-2">
                 <Button onClick={handleConfirmSolve} disabled={isSolving} className="w-full h-12 rounded-xl font-black text-xs bg-green-600 hover:bg-green-700 border-none shadow-lg text-white">
                    {isSolving ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRtl ? 'نعم، تم حل المشكلة' : 'Yes, solved')}
                 </Button>
                 <Button variant="ghost" onClick={() => setIsSolveDialogOpen(false)} className="w-full h-10 text-[11px] font-bold text-muted-foreground">{t('cancel')}</Button>
              </div>
           </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
