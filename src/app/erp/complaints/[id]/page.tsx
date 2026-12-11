'use client';

import { useState, useMemo, useRef, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, addDoc, serverTimestamp, updateDoc, arrayUnion } from 'firebase/firestore';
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
  FilePlus,
  ShieldCheck,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Complaint, ComplaintEvent } from '@/lib/types/wissal';
import { format } from 'date-fns';
import { useERP } from '@/context/erp-context';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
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
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function ComplaintDetails({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const complaintId = resolvedParams.id;
  
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang, userProfile, normalizeDept, getDeptName, allRealDepts, hasPermission } = useERP();
  const { toast } = useToast();
  const isRtl = lang === 'ar';
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const hasLoggedView = useRef<string | null>(null);

  const [msgInput, setMsgInput] = useState('');
  const [isInternalMode, setIsInternalMode] = useState(false); 
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  const [selectedDept, setSelectedDept] = useState('');
  const [transferReason, setTransferReason] = useState('');

  const [isSending, setIsSending] = useState(false);
  const [replyAttachments, setReplyAttachments] = useState<{ id: string, file: File, preview: string, base64: string }[]>([]);

  const canUpdate = hasPermission('all_complaints', 'u');
  const canDelete = hasPermission('all_complaints', 'd');

  const complaintRef = useMemoFirebase(() => 
    (complaintId && user && firestore) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  useEffect(() => {
    if (complaint && userProfile && hasLoggedView.current !== complaintId) {
      hasLoggedView.current = complaintId;
      logAuditAction(firestore, { uid: userProfile.uid, name: userProfile.name }, `معاينة البلاغ: ${complaint.referenceNumber}`, 'VIEW_SENSITIVE', complaintId, 'low');
    }
  }, [complaint, userProfile, complaintId, firestore]);

  const eventsQuery = useMemoFirebase(() => 
    (complaintId && user && firestore) ? query(collection(firestore, 'complaints', complaintId, 'events'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId, user]);
  const { data: events } = useCollection<ComplaintEvent>(eventsQuery);

  const filteredEvents = useMemo(() => {
    if (!events) return [];
    return events.filter(e => e.type !== 'INTERNAL_NOTE' || isInternalMode);
  }, [events, isInternalMode]);

  // استخراج سجل الإجراءات فقط للعمود الجانبي (بدون الرسائل)
  const auditTrailEvents = useMemo(() => {
    if (!events) return [];
    return [...events].filter(e => 
      e.type === 'CREATE' || 
      e.type === 'STATUS_CHANGE' || 
      e.type === 'TRANSFER' || 
      e.type === 'ASSIGN' || 
      e.type === 'SOLUTION' || 
      e.type === 'CLOSE' ||
      e.type === 'RETURN'
    ).reverse(); // الأحدث أولاً في السجل الجانبي
  }, [events]);

  const isInternalChatAvailable = useMemo(() => {
    if (!complaint) return false;
    return complaint.status === 'TRANSFERRED' || (complaint.involvedStaff && complaint.involvedStaff.length > 1);
  }, [complaint]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [filteredEvents]);

  const handleSendMessage = async () => {
    if (!canUpdate || isSending || !msgInput.trim() || !complaint || !userProfile || !firestore) return;
    setIsSending(true);
    
    try {
      // 1. الاستلام التلقائي المطور (تغيير ملكية + إشعار حالة للعميل)
      if (!complaint.assignedTo && !isInternalMode) {
        await takeOwnershipTransaction(firestore, complaintId, userProfile.uid, userProfile.name, userProfile.department);
      }

      const base64List = replyAttachments.map(a => a.base64);
      
      // 2. إضافة الرسالة في التايم لاين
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

      // 3. إرسال إشعار الرد (للمستلم الصحيح)
      if (!isInternalMode) {
        // تنبيه للعميل (CUSTOMER)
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
      } else {
        // تنبيه داخلي للموظفين (STAFF)
        const isSenderCS = normalizeDept(userProfile.department) === 'customer_service';
        await addDoc(collection(firestore, 'notifications'), {
          userId: complaint.assignedTo || null,
          targetDepartment: complaint.assignedTo ? null : (isSenderCS ? complaint.assignedDepartment : 'customer_service'), 
          recipientType: 'STAFF',
          titleAr: `ملاحظة داخلية جديدة: ${complaint.referenceNumber}`,
          titleEn: `New Internal Note: ${complaint.referenceNumber}`,
          bodyAr: `قام الموظف بإضافة ملاحظة داخلية.`,
          bodyEn: `Staff added an internal note.`,
          type: 'MESSAGE',
          complaintId: complaintId,
          isRead: false,
          createdAt: serverTimestamp()
        });
      }

      setMsgInput('');
      setReplyAttachments([]);
    } catch (e) {
      toast({ variant: "destructive", title: "Error sending message" });
    } finally {
      setIsSending(false);
    }
  };

  const handleTransfer = async () => {
    if (!selectedDept || !complaint || !userProfile || !firestore) return;
    try {
      await updateDoc(doc(firestore, 'complaints', complaintId), {
        assignedDepartment: selectedDept,
        assignedTo: null, 
        status: 'TRANSFERRED',
        updatedAt: serverTimestamp()
      });

      await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
        type: 'TRANSFER',
        actorId: userProfile.uid,
        actorName: userProfile.name,
        actorType: 'EMPLOYEE',
        descriptionAr: `قام ${userProfile.name} بتحويل البلاغ إلى قسم: ${getDeptName(selectedDept)}. السبب: ${transferReason}`,
        descriptionEn: `${userProfile.name} transferred ticket to: ${getDeptName(selectedDept)}. Reason: ${transferReason}`,
        createdAt: serverTimestamp(),
      });

      // إرسال تنبيه للقسم المستلم (STAFF)
      await addDoc(collection(firestore, 'notifications'), {
        targetDepartment: selectedDept,
        recipientType: 'STAFF',
        titleAr: `بلاغ محول لقسمكم: ${complaint.referenceNumber}`,
        titleEn: `Complaint Transferred to Dept: ${complaint.referenceNumber}`,
        bodyAr: `قام الموظف ${userProfile.name} بتحويل بلاغ بانتظار المراجعة.`,
        bodyEn: `Staff ${userProfile.name} transferred a complaint for review.`,
        type: 'TRANSFER',
        complaintId: complaintId,
        isRead: false,
        createdAt: serverTimestamp()
      });

      setIsTransferOpen(false);
      toast({ variant: "success", title: isRtl ? 'تم التحويل' : 'Transferred' });
    } catch (e) {
       toast({ variant: "destructive", title: "Transfer Failed" });
    }
  };

  if (isCompLoading) return <div className="h-64 flex items-center justify-center opacity-40"><Loader2 className="animate-spin text-primary" /></div>;
  if (!complaint) return <div className="p-20 text-center font-bold text-muted-foreground">{isRtl ? 'البلاغ غير موجود' : 'Complaint not found'}</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-500 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between bg-card p-3 rounded-md border border-border/50 shrink-0 mb-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-md">
            {isRtl ? <ArrowRight className="w-5 h-5" /> : <ArrowRight className="w-5 h-5 rotate-180" />}
          </Button>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-primary uppercase">{complaint.referenceNumber}</span>
              <Badge className="text-[9px] font-black uppercase">{t(`status_${complaint.status.toLowerCase()}` as any)}</Badge>
            </div>
            <span className="text-[10px] text-muted-foreground font-bold">{complaint.customerName}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
           {!complaint.assignedTo && (
             <Button onClick={() => takeOwnershipTransaction(firestore, complaintId, userProfile.uid, userProfile.name, userProfile.department)} className="h-8 bg-blue-600 text-white font-black text-[10px] rounded-lg gap-1.5 px-4 shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5" /> {isRtl ? 'استلام المهمة' : 'Take Task'}
             </Button>
           )}
           <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="w-4 h-4 text-muted-foreground" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5 bg-card">
                 <DropdownMenuItem onClick={() => setIsTransferOpen(true)} className="gap-2 text-[11px] py-2.5 rounded-lg hover:bg-primary/5 cursor-pointer">
                    <ArrowRightLeft className="w-4 h-4" /> {isRtl ? 'تحويل لقسم آخر' : 'Transfer'}
                 </DropdownMenuItem>
                 <DropdownMenuItem onClick={() => updateStatusTransaction(firestore, complaintId, userProfile, 'SOLVED', `قام ${userProfile.name} بحل البلاغ`, `Solved by ${userProfile.name}`)} className="gap-2 text-green-600 text-[11px] py-2.5 rounded-lg hover:bg-green-50 cursor-pointer">
                    <CheckCircle2 className="w-4 h-4" /> {t('status_solved')}
                 </DropdownMenuItem>
                 <div className="h-px bg-muted my-1" />
                 <DropdownMenuItem onClick={() => setIsDeleteDialogOpen(true)} className="gap-2 text-destructive text-[11px] py-2.5 rounded-lg hover:bg-destructive/5 cursor-pointer">
                    <Trash2 className="w-4 h-4" /> {t('delete')}
                 </DropdownMenuItem>
              </DropdownMenuContent>
           </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        {/* Sidebar Log and Info */}
        <div className="lg:col-span-3 overflow-y-auto custom-scrollbar space-y-4">
           {/* بطاقة العميل */}
           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50">
              <CardHeader className="bg-muted/10 p-3 border-b"><CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest"><User className="w-3.5 h-3.5 text-primary" /> {t('customer')}</CardTitle></CardHeader>
              <CardContent className="p-4 space-y-3">
                 <p className="text-xs font-black text-foreground">{complaint.customerName}</p>
                 <p className="text-[10px] font-bold text-muted-foreground ltr text-left">{complaint.customerPhone}</p>
              </CardContent>
           </Card>
           
           {/* بطاقة المرفقات */}
           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50">
              <CardHeader className="bg-muted/10 p-3 border-b"><CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest"><ImageIcon className="w-3.5 h-3.5 text-primary" /> {t('attachments')}</CardTitle></CardHeader>
              <CardContent className="p-4">
                 <div className="grid grid-cols-2 gap-2">
                    {complaint.attachments?.map((a, i) => (
                      <img key={i} src={a} className="rounded-md border border-border bg-muted aspect-square object-cover" alt="att" />
                    ))}
                    {(!complaint.attachments || complaint.attachments.length === 0) && <p className="col-span-2 text-center text-[10px] text-muted-foreground italic py-4 opacity-50">لا توجد مرفقات</p>}
                 </div>
              </CardContent>
           </Card>

           {/* سجل الإجراءات الإداري (Action Log) */}
           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
              <CardHeader className="bg-muted/10 p-3 border-b flex flex-row items-center justify-between">
                 <CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest">
                    <History className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'سجل الإجراءات' : 'Action Log'}
                 </CardTitle>
                 <Badge variant="outline" className="text-[8px] font-black border-none bg-primary/5 text-primary">{auditTrailEvents.length}</Badge>
              </CardHeader>
              <CardContent className="p-0">
                 <div className="flex flex-col">
                    {auditTrailEvents.length > 0 ? auditTrailEvents.map((event, idx) => {
                      let Icon = History;
                      let color = "text-muted-foreground";
                      
                      if (event.type === 'CREATE') { Icon = FilePlus; color = "text-purple-600"; }
                      else if (event.type === 'STATUS_CHANGE') { Icon = ShieldCheck; color = "text-blue-600"; }
                      else if (event.type === 'TRANSFER') { Icon = ArrowRightLeft; color = "text-orange-600"; }
                      else if (event.type === 'SOLUTION') { Icon = CheckCircle2; color = "text-green-600"; }

                      return (
                        <div key={event.id} className={cn(
                          "p-3 flex gap-3 border-b border-border/30 last:border-0 hover:bg-muted/10 transition-colors",
                          idx === 0 && "bg-primary/[0.02]"
                        )}>
                           <div className={cn("w-7 h-7 rounded-md bg-background border flex items-center justify-center shrink-0 shadow-sm", color.replace('text-', 'border-') + '/20')}>
                              <Icon className={cn("w-3.5 h-3.5", color)} />
                           </div>
                           <div className="flex flex-col gap-0.5 min-w-0">
                              <span className="text-[10px] font-black text-foreground truncate">{isRtl ? event.descriptionAr : event.descriptionEn}</span>
                              <div className="flex items-center gap-2 text-[8px] font-bold text-muted-foreground uppercase opacity-60">
                                 <span className="truncate max-w-[80px]">{event.actorName}</span>
                                 <span>•</span>
                                 <span className="flex items-center gap-1"><Clock className="w-2.5 h-2.5" /> {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm') : '...'}</span>
                              </div>
                           </div>
                        </div>
                      );
                    }) : (
                      <p className="p-6 text-center text-[10px] text-muted-foreground italic opacity-50">لا يوجد سجل عمليات بعد</p>
                    )}
                 </div>
              </CardContent>
           </Card>
        </div>

        {/* Chat and Conversation Area */}
        <div className="lg:col-span-9 flex flex-col bg-card rounded-xl border border-border/50 overflow-hidden h-full">
           <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-muted/5 custom-scrollbar">
              <div className="p-4 rounded-xl border bg-primary text-white shadow-lg space-y-2 mb-4 relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-24 h-full bg-white/5 skew-x-[-20deg] translate-x-12" />
                 <span className="text-[10px] font-black uppercase opacity-60 relative z-10">{isRtl ? 'البلاغ الأصلي' : 'Original Ticket'}</span>
                 <p className="text-sm font-bold leading-relaxed relative z-10">{complaint.description}</p>
              </div>

              {filteredEvents.map((event) => {
                const isMe = event.actorId === userProfile?.uid;
                const isAI = event.actorType === 'AI';
                const isSystem = event.type === 'STATUS_CHANGE' || event.type === 'CREATE' || event.type === 'TRANSFER' || event.type === 'SOLUTION';

                if (isSystem) {
                  return (
                    <div key={event.id} className="flex justify-center py-2 animate-in fade-in zoom-in-95 duration-500">
                      <div className="bg-muted/40 px-4 py-1.5 rounded-full text-[9px] font-black text-muted-foreground uppercase border border-border/50 shadow-sm flex items-center gap-2">
                         <History className="w-3 h-3 opacity-50" />
                         {isRtl ? event.descriptionAr : event.descriptionEn} 
                         <span className="opacity-30 mx-1">•</span> 
                         {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm') : '...'}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={event.id} className={cn("flex flex-col gap-1.5 max-w-[85%]", isMe ? "ms-auto items-end" : "me-auto items-start")}>
                     <div className={cn("p-4 rounded-2xl text-[13px] leading-relaxed shadow-md border relative transition-all", isMe ? "bg-primary text-white border-primary rounded-tr-none" : "bg-card border-border rounded-tl-none")}>
                        <div className={cn("flex items-center gap-2 mb-3 pb-2 border-b", isMe ? "border-white/10" : "border-border/50")}>
                           {isAI ? <Bot className={cn("w-3.5 h-3.5", isMe ? "text-white" : "text-primary")} /> : <UserIcon className={cn("w-3.5 h-3.5", isMe ? "text-white/60" : "text-muted-foreground")} />}
                           <span className={cn("text-[10px] font-black uppercase tracking-widest", isMe ? "text-white" : isAI ? "text-primary" : "text-muted-foreground")}>
                              {isAI ? t('wissal_ai_nav') : (isMe ? (isRtl ? 'أنت' : 'You') : (isRtl ? 'موظف خدمة العملاء' : 'Customer Service Staff'))}
                           </span>
                        </div>
                        <div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{isRtl ? event.descriptionAr : event.descriptionEn}</ReactMarkdown></div>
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
                    <button 
                      onClick={() => setIsInternalMode(false)} 
                      className={cn("p-2 rounded-lg transition-all", !isInternalMode ? "bg-primary text-white shadow-md" : "text-muted-foreground hover:bg-primary/5")} 
                      title="رد للعميل"
                    >
                      <MessageSquare className="w-4.5 h-4.5" />
                    </button>
                    <button 
                      disabled={!isInternalChatAvailable}
                      onClick={() => setIsInternalMode(true)} 
                      className={cn(
                        "p-2 rounded-lg transition-all", 
                        isInternalMode ? "bg-orange-600 text-white shadow-md" : "text-muted-foreground hover:bg-orange-50",
                        !isInternalChatAvailable && "opacity-20 cursor-not-allowed grayscale"
                      )} 
                      title={isInternalChatAvailable ? "ملاحظة داخلية" : "مقفل - يتطلب تحويل البلاغ أولاً"}
                    >
                      <Lock className="w-4.5 h-4.5" />
                    </button>
                 </div>
                 <div className="flex-1 flex gap-2 p-1.5 border rounded-xl items-center shadow-inner h-12 bg-muted/10 transition-all focus-within:bg-background focus-within:border-primary/30">
                    <input 
                      className="flex-1 bg-transparent border-none outline-none text-sm font-bold px-3 placeholder:text-muted-foreground/40" 
                      placeholder={isInternalMode ? 'أضف ملاحظة داخلية يراها الموظفون فقط...' : 'اكتب رداً مباشراً يظهر للعميل في تطبيقه...'} 
                      value={msgInput} 
                      onChange={e => setMsgInput(e.target.value)} 
                      onKeyDown={e => e.key === 'Enter' && handleSendMessage()} 
                    />
                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg hover:bg-primary/5 text-primary" onClick={() => fileInputRef.current?.click()}><Paperclip className="w-4.5 h-4.5" /></Button>
                    <input type="file" ref={fileInputRef} className="hidden" multiple accept="image/*" />
                 </div>
                 <Button size="icon" className={cn("w-12 h-12 rounded-xl shadow-lg border-none transition-all active:scale-90", isInternalMode ? "bg-orange-600 shadow-orange-500/20" : "bg-premium-gradient shadow-primary/20")} onClick={handleSendMessage} disabled={isSending || !msgInput.trim()}>
                    {isSending ? <Loader2 className="w-5 h-5 animate-spin text-white" /> : <Send className={cn("w-5 h-5 text-white", isRtl ? "-rotate-[135deg]" : "rotate-45")} />}
                 </Button>
              </div>
              {!isInternalChatAvailable && (
                <p className="text-[8px] font-bold text-muted-foreground mt-2 px-1 opacity-50 uppercase tracking-tighter">
                  {isRtl ? '* الدردشة الداخلية مغلقة حتى يتم تحويل البلاغ لقسم مختص.' : '* Internal chat is locked until the ticket is transferred.'}
                </p>
              )}
           </div>
        </div>
      </div>

      <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
        <DialogContent className="max-w-md rounded-2xl bg-card border-none shadow-2xl p-0 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-premium-gradient p-6 text-white shrink-0">
             <DialogHeader><DialogTitle className="text-xl font-black uppercase tracking-tight">تحويل البلاغ لقسم مختص</DialogTitle></DialogHeader>
          </div>
          <div className="p-8 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest px-1">اختر القسم المستلم</Label>
                <Select value={selectedDept} onValueChange={setSelectedDept}>
                   <SelectTrigger className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl">
                      <SelectValue placeholder="اختر القسم..." />
                   </SelectTrigger>
                   <SelectContent className="font-bold">
                      {allRealDepts.filter(d => d.id !== 'customer_service').map(d => (
                        <SelectItem key={d.id} value={d.id}>{isRtl ? d.nameAr : d.nameEn}</SelectItem>
                      ))}
                   </SelectContent>
                </Select>
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest px-1">سبب التحويل</Label>
                <Textarea value={transferReason} onChange={e => setTransferReason(e.target.value)} placeholder="اكتب سبباً مختصراً للتحويل لمساعدة القسم المستلم..." className="min-h-[100px] font-medium text-xs bg-muted/20 border-primary/5 rounded-xl resize-none" />
             </div>
          </div>
          <DialogFooter className="p-6 bg-muted/20 border-t gap-3 flex flex-row justify-end">
             <Button variant="ghost" onClick={() => setIsTransferOpen(false)} className="font-bold text-xs h-11 px-8 rounded-xl">إلغاء</Button>
             <Button onClick={handleTransfer} disabled={!selectedDept} className="bg-premium-gradient px-12 h-11 text-xs font-black shadow-lg text-white border-none rounded-xl active:scale-95 transition-all">تأكيد التحويل</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
