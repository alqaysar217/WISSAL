'use client';

import { useState, useMemo, useRef, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, addDoc, serverTimestamp, updateDoc, arrayUnion, getDocs, where } from 'firebase/firestore';
import { takeOwnershipTransaction, updateStatusTransaction, logAuditAction, moveToTrash } from '@/firebase/non-blocking-updates';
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
  UserCheck,
  PlayCircle,
  X,
  MoreVertical,
  Edit3,
  Archive,
  AlertTriangle,
  Check,
  UserCog,
  ChevronDown,
  Search,
  XCircle,
  RefreshCcw,
  Building2,
  FileText,
  Trash2,
  FilePlus,
  Bot
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Complaint, ComplaintEvent, ComplaintStatus, ComplaintPriority } from '@/lib/types/wissal';
import { format } from 'date-fns';
import { useERP } from '@/context/erp-context';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
import { compressImage } from '@/lib/image-utils';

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
  const [isInternalMode, setIsInternalMode] = useState(true); 
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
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

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [filteredEvents]);

  const handleSendMessage = async () => {
    if (!canUpdate || isSending || !msgInput.trim() || !complaint) return;
    setIsSending(true);
    try {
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

      // منطق التنبيهات المحدث: توجيه للبشر المعنيين
      if (isInternalMode) {
        // رسالة داخلية: الموظف يراسل موظفاً آخر
        const isSenderCS = normalizeDept(userProfile.department) === 'customer_service';
        
        await addDoc(collection(firestore, 'notifications'), {
          userId: complaint.assignedTo || null, // التوجيه للموظف المستلم حصراً
          targetDepartment: complaint.assignedTo ? null : (isSenderCS ? complaint.assignedDepartment : 'customer_service'), 
          titleAr: `ملاحظة داخلية جديدة: ${complaint.referenceNumber}`,
          titleEn: `New Internal Note: ${complaint.referenceNumber}`,
          bodyAr: `قام الموظف بإضافة ملاحظة داخلية.`,
          bodyEn: `Staff added an internal note.`,
          type: 'MESSAGE',
          complaintId: complaintId,
          isRead: false,
          createdAt: serverTimestamp()
        });
      } else {
        // رسالة خارجية: الموظف يراسل العميل
        await addDoc(collection(firestore, 'notifications'), {
          userId: complaint.customerId,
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
      toast({ variant: "destructive", title: "Error sending message" });
    } finally {
      setIsSending(false);
    }
  };

  const handleTransfer = async () => {
    if (!selectedDept || !complaint) return;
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
        descriptionAr: `تم تحويل البلاغ إلى قسم: ${getDeptName(selectedDept)}. السبب: ${transferReason}`,
        descriptionEn: `Transferred to: ${getDeptName(selectedDept)}. Reason: ${transferReason}`,
        createdAt: serverTimestamp(),
      });

      // إشعار عام للقسم الجديد
      await addDoc(collection(firestore, 'notifications'), {
        targetDepartment: selectedDept,
        titleAr: `بلاغ محول لقسمكم: ${complaint.referenceNumber}`,
        titleEn: `Complaint Transferred to Dept: ${complaint.referenceNumber}`,
        bodyAr: `قام موظف بتحويل بلاغ بانتظار استلامكم للمسؤولية.`,
        bodyEn: `A complaint was transferred to your dept.`,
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
                <PlayCircle className="w-3.5 h-3.5" /> {isRtl ? 'استلام المهمة' : 'Take Task'}
             </Button>
           )}
           <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="w-4 h-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 font-bold">
                 <DropdownMenuItem onClick={() => setIsTransferOpen(true)} className="gap-2"><ArrowRightLeft className="w-4 h-4" /> {isRtl ? 'تحويل لقسم آخر' : 'Transfer'}</DropdownMenuItem>
                 <DropdownMenuItem onClick={() => updateStatusTransaction(firestore, complaintId, userProfile, 'SOLVED', 'تم الحل', 'Solved')} className="gap-2 text-green-600"><CheckCircle2 className="w-4 h-4" /> {t('status_solved')}</DropdownMenuItem>
                 <DropdownMenuItem onClick={() => setIsDeleteDialogOpen(true)} className="gap-2 text-destructive"><Trash2 className="w-4 h-4" /> {t('delete')}</DropdownMenuItem>
              </DropdownMenuContent>
           </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        <div className="lg:col-span-3 overflow-y-auto custom-scrollbar space-y-4">
           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50">
              <CardHeader className="bg-muted/10 p-3 border-b"><CardTitle className="text-[10px] font-black uppercase flex items-center gap-2"><User className="w-3.5 h-3.5 text-primary" /> {t('customer')}</CardTitle></CardHeader>
              <CardContent className="p-4 space-y-3">
                 <p className="text-xs font-black">{complaint.customerName}</p>
                 <p className="text-[10px] font-bold text-muted-foreground ltr text-left">{complaint.customerPhone}</p>
              </CardContent>
           </Card>
           
           <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50">
              <CardHeader className="bg-muted/10 p-3 border-b"><CardTitle className="text-[10px] font-black uppercase flex items-center gap-2"><ImageIcon className="w-3.5 h-3.5 text-primary" /> {t('attachments')}</CardTitle></CardHeader>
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
              <div className="p-4 rounded-xl border bg-primary text-white shadow-lg space-y-2 mb-4">
                 <span className="text-[10px] font-black uppercase opacity-60">{isRtl ? 'البلاغ الأصلي' : 'Original Ticket'}</span>
                 <p className="text-sm font-bold leading-relaxed">{complaint.description}</p>
              </div>

              {filteredEvents.map((event) => {
                const isMe = event.actorId === userProfile?.uid;
                const isAI = event.actorType === 'AI';
                const isSystem = event.type === 'STATUS_CHANGE' || event.type === 'CREATE' || event.type === 'TRANSFER';

                if (isSystem) return <div key={event.id} className="flex justify-center"><div className="bg-muted/40 px-4 py-1 rounded-full text-[9px] font-black text-muted-foreground uppercase">{isRtl ? event.descriptionAr : event.descriptionEn} • {format(event.createdAt.toDate(), 'HH:mm')}</div></div>;

                return (
                  <div key={event.id} className={cn("flex flex-col gap-1.5 max-w-[85%]", isMe ? "ms-auto items-end" : "me-auto items-start")}>
                     <div className={cn("p-3.5 rounded-2xl text-[12px] leading-relaxed shadow-sm border", isMe ? "bg-primary text-white border-primary" : isAI ? "bg-card border-border" : "bg-card border-border")}>
                        <div className="flex items-center justify-between mb-2 pb-1 border-b border-current/10">
                          <span className="text-[10px] font-black uppercase">
                            {isAI ? t('wissal_ai_nav') : (isMe ? (isRtl ? 'أنت' : 'You') : (isRtl ? 'موظف خدمة العملاء' : 'Customer Service Staff'))}
                          </span>
                          {isAI ? <Bot className="w-3.5 h-3.5 text-primary" /> : <UserIcon className="w-3.5 h-3.5 text-muted-foreground" />}
                        </div>
                        <div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{isRtl ? event.descriptionAr : event.descriptionEn}</ReactMarkdown></div>
                     </div>
                     <span className="text-[9px] text-muted-foreground font-black uppercase px-1">{format(event.createdAt.toDate(), 'hh:mm a')}</span>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
           </div>

           <div className="p-2 border-t bg-card shrink-0">
              <div className="flex gap-2 items-center">
                 <div className="flex bg-muted/60 p-1 rounded-lg border border-border/50 shrink-0">
                    <button onClick={() => setIsInternalMode(false)} className={cn("p-2 rounded-md", !isInternalMode ? "bg-primary text-white shadow-md" : "text-muted-foreground")}><MessageSquare className="w-4 h-4" /></button>
                    <button onClick={() => setIsInternalMode(true)} className={cn("p-2 rounded-md", isInternalMode ? "bg-orange-600 text-white shadow-md" : "text-muted-foreground")}><Lock className="w-4 h-4" /></button>
                 </div>
                 <div className="flex-1 flex gap-2 p-1.5 border rounded-xl items-center shadow-inner h-11 bg-muted/10">
                    <input className="flex-1 bg-transparent border-none outline-none text-xs font-bold px-2" placeholder={isInternalMode ? 'ملاحظة داخلية...' : 'رد مباشر للعميل...'} value={msgInput} onChange={e => setMsgInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendMessage()} />
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => fileInputRef.current?.click()}><Paperclip className="w-4 h-4" /></Button>
                    <input type="file" ref={fileInputRef} className="hidden" multiple accept="image/*" />
                 </div>
                 <Button size="icon" className={cn("w-11 h-11 rounded-xl shadow-lg border-none", isInternalMode ? "bg-orange-600" : "bg-premium-gradient")} onClick={handleSendMessage} disabled={isSending || !msgInput.trim()}>
                    {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className={cn("w-5 h-5 text-white", isRtl ? "-rotate-[135deg]" : "rotate-45")} />}
                 </Button>
              </div>
           </div>
        </div>
      </div>

      <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
        <DialogContent dir={isRtl ? 'rtl' : 'ltr'}>
          <DialogHeader><DialogTitle>تحويل البلاغ لقسم مختص</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
             <div className="space-y-2">
                <Label>اختر القسم</Label>
                <Select value={selectedDept} onValueChange={setSelectedDept}>
                   <SelectTrigger><SelectValue placeholder="اختر القسم..." /></SelectTrigger>
                   <SelectContent>
                      {allRealDepts.filter(d => d.id !== 'customer_service').map(d => (
                        <SelectItem key={d.id} value={d.id}>{isRtl ? d.nameAr : d.nameEn}</SelectItem>
                      ))}
                   </SelectContent>
                </Select>
             </div>
             <div className="space-y-2">
                <Label>سبب التحويل</Label>
                <Textarea value={transferReason} onChange={e => setTransferReason(e.target.value)} placeholder="اكتب سبباً مختصراً للتحويل..." />
             </div>
          </div>
          <DialogFooter>
             <Button variant="ghost" onClick={() => setIsTransferOpen(false)}>إلغاء</Button>
             <Button onClick={handleTransfer} disabled={!selectedDept}>تحويل الآن</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}