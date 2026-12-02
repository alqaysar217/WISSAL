
'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useFirestore, useDoc, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { doc, collection, query, orderBy, addDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { 
  ArrowRight, 
  User, 
  MessageSquare, 
  CheckCircle2, 
  Send,
  Paperclip,
  Loader2,
  Image as ImageIcon,
  Lock,
  ArrowRightLeft,
  UserCheck,
  UserPlus,
  Zap,
  PlayCircle,
  X,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Complaint, ComplaintEvent, ComplaintStatus } from '@/lib/types/wissal';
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
} from "@/components/ui/dialog";
import { COMPLAINT_CATEGORIES } from '@/lib/constants/categories';
import { useToast } from '@/hooks/use-toast';

export default function ComplaintDetails() {
  const router = useRouter();
  const params = useParams();
  const complaintId = params.id as string;
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang, userProfile } = useERP();
  const { toast } = useToast();
  const isRtl = lang === 'ar';
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [msgInput, setMsgInput] = useState('');
  const [isInternalMode, setIsInternalMode] = useState(true); 
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [replyAttachments, setReplyAttachments] = useState<{ id: string, file: File, preview: string, base64: string }[]>([]);

  const complaintRef = useMemoFirebase(() => 
    (complaintId && user) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  const eventsQuery = useMemoFirebase(() => 
    (complaintId && user) ? query(collection(firestore, 'complaints', complaintId, 'events'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId, user]);
  const { data: events } = useCollection<ComplaintEvent>(eventsQuery);

  const isDeleted = complaint?.status === 'DELETED_BY_CUSTOMER';
  const isStaffOriginated = complaint && complaint.entryChannel && complaint.entryChannel !== 'APP';

  const canChatWithCustomer = useMemo(() => {
    if (!userProfile) return false;
    const isAuthorizedDept = userProfile.department === 'customer_service' || userProfile.department === 'call_center';
    const isAuthorizedRole = userProfile.role === 'ADMIN' || userProfile.role === 'MANAGER';
    return !!userProfile.isDeveloper || isAuthorizedRole || isAuthorizedDept;
  }, [userProfile]);

  useEffect(() => {
    if (isStaffOriginated) {
      setIsInternalMode(true);
    } else {
      if (canChatWithCustomer) setIsInternalMode(false);
      else setIsInternalMode(true);
    }
  }, [isStaffOriginated, canChatWithCustomer]);

  const filteredEvents = useMemo(() => {
    if (!events) return [];
    return events.filter(e => {
      // إخفاء رسائل العميل عن الأقسام الفنية غير المخولة
      if (e.type === 'MESSAGE' && !canChatWithCustomer) return false;
      if (e.type === 'CREATE' && !canChatWithCustomer) return false;
      
      if (isInternalMode) {
        // في الوضع الداخلي نعرض الملاحظات والتحويلات وتغيير الحالة
        return (e.type === 'INTERNAL_NOTE' || e.type === 'TRANSFER' || e.type === 'STATUS_CHANGE');
      }
      // في وضع العميل نعرض الرسائل المتبادلة والإنشاء وتغيير الحالة
      return (e.type === 'MESSAGE' || e.type === 'CREATE' || e.type === 'STATUS_CHANGE');
    });
  }, [events, isInternalMode, canChatWithCustomer]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [filteredEvents]);

  const sendNotification = async (targetId: string | null, targetDept: string | null, titleAr: string, titleEn: string, bodyAr: string, bodyEn: string, type: string) => {
    if (!firestore) return;
    await addDoc(collection(firestore, 'notifications'), {
      userId: targetId,
      targetDepartment: targetDept,
      titleAr,
      titleEn,
      bodyAr,
      bodyEn,
      type: type,
      complaintId: complaintId,
      isRead: false,
      createdAt: serverTimestamp()
    });
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (replyAttachments.length + files.length > 6) {
      toast({ variant: "destructive", title: isRtl ? "تجاوز الحد المسموح" : "Limit Exceeded" });
      return;
    }
    const newAttachments = await Promise.all(files.map(async file => {
      const base64 = await fileToBase64(file);
      return { id: Math.random().toString(36).substr(2, 9), file, preview: file.type.startsWith('image/') ? base64 : '', base64 };
    }));
    setReplyAttachments(prev => [...prev, ...newAttachments]);
  };

  const removeAttachment = (id: string) => {
    setReplyAttachments(prev => prev.filter(a => a.id !== id));
  };

  const handleSendMessage = async () => {
    if ((!msgInput.trim() && replyAttachments.length === 0) || !user || !complaintId || isDeleted || !complaint) return;
    setIsSending(true);
    try {
      const base64List = replyAttachments.map(a => a.base64);
      await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
        type: isInternalMode ? 'INTERNAL_NOTE' : 'MESSAGE',
        actorId: user.uid,
        actorName: userProfile?.name || user.displayName || (isRtl ? 'موظف وصال' : 'Wissal Employee'),
        actorType: 'EMPLOYEE',
        descriptionAr: msgInput,
        descriptionEn: msgInput,
        attachments: base64List,
        createdAt: serverTimestamp(),
        metadata: { isInternal: isInternalMode, staffDept: userProfile?.department }
      });

      if (isInternalMode) {
        const isFromTechnical = userProfile?.department !== 'customer_service' && userProfile?.department !== 'call_center';
        if (isFromTechnical) {
          // الرد قادم من قسم فني -> نخطر موظفي CS/CC
          ['customer_service', 'call_center'].forEach(async (dept) => {
            await sendNotification(null, dept, `رد داخلي من قسم ${t(userProfile?.department as any)}`, `New internal reply from ${t(userProfile?.department as any)}`, `تم إضافة ملاحظة جديدة على البلاغ ${complaint.referenceNumber}`, `New internal note added to ${complaint.referenceNumber}`, 'MESSAGE');
          });
        } else {
          // الرد قادم من CS/CC -> نخطر القسم المستهدف بالبلاغ
          await sendNotification(null, complaint.assignedDepartment || complaint.categoryId, `استفسار جديد من خدمة العملاء`, `New inquiry from Customer Service`, `تم إضافة استفسار داخلي جديد على البلاغ ${complaint.referenceNumber}`, `New internal inquiry added to ${complaint.referenceNumber}`, 'MESSAGE');
        }
      } else {
        // رد مباشر للعميل -> إخطار العميل
        await addDoc(collection(firestore, 'notifications'), { 
          userId: complaint.customerId, 
          titleAr: `رد جديد من البنك`, 
          titleEn: `New Message from Bank`, 
          bodyAr: `لديك رد جديد على بلاغك رقم ${complaint.referenceNumber}.`, 
          bodyEn: `You have a new message regarding your complaint ${complaint.referenceNumber}.`, 
          type: 'MESSAGE', 
          complaintId: complaintId, 
          isRead: false, 
          createdAt: serverTimestamp() 
        });
      }
      setMsgInput('');
      setReplyAttachments([]);
    } catch (e) {
      toast({ variant: "destructive", title: isRtl ? "فشل الإرسال" : "Send Failed" });
    } finally {
      setIsSending(false);
    }
  };

  const handleStatusChange = async (newStatus: ComplaintStatus, label: string) => {
    if (!complaintRef || !user || isDeleted || !complaint) return;
    await updateDoc(complaintRef, { status: newStatus, updatedAt: serverTimestamp() });
    await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
      type: 'STATUS_CHANGE', 
      actorId: user.uid, 
      actorName: userProfile?.name || user.displayName || (isRtl ? 'موظف وصال' : 'Wissal Employee'), 
      actorType: 'EMPLOYEE', 
      descriptionAr: `تغيير الحالة إلى: ${label}`, 
      descriptionEn: `Status changed to: ${newStatus}`, 
      createdAt: serverTimestamp(), 
      metadata: { status: newStatus }
    });
    
    // إخطار خدمة العملاء والكول سنتر بتغييرات الحالة من الأقسام الفنية
    if (userProfile?.department !== 'customer_service' && userProfile?.department !== 'call_center') {
      ['customer_service', 'call_center'].forEach(async (dept) => {
        await sendNotification(null, dept, `تحديث حالة: ${complaint.referenceNumber}`, `Status Update: ${complaint.referenceNumber}`, `قام قسم ${t(userProfile?.department as any)} بتغيير حالة البلاغ إلى ${label}.`, `Department ${t(userProfile?.department as any)} changed status to ${newStatus}.`, 'STATUS');
      });
    }
    
    // إخطار العميل بتغيير الحالة
    await addDoc(collection(firestore, 'notifications'), {
      userId: complaint.customerId,
      titleAr: `تحديث حالة بلاغك`,
      titleEn: `Complaint Status Update`,
      bodyAr: `تم تغيير حالة بلاغك رقم ${complaint.referenceNumber} إلى ${label}.`,
      bodyEn: `Your complaint ${complaint.referenceNumber} status has been updated to ${newStatus}.`,
      type: 'STATUS',
      complaintId: complaintId,
      isRead: false,
      createdAt: serverTimestamp()
    });

    toast({ title: isRtl ? "تم التحديث" : "Updated" });
  };

  const handleTransfer = async () => {
    if (!complaintRef || !selectedDept || isDeleted || !complaint) return;
    
    // Get department object to find the label
    const deptObj = COMPLAINT_CATEGORIES.find(c => c.id === selectedDept);
    
    await updateDoc(complaintRef, { 
      assignedDepartment: selectedDept, 
      status: 'TRANSFERRED', 
      updatedAt: serverTimestamp() 
    });

    await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
      type: 'TRANSFER', 
      actorId: user?.uid || '', 
      actorName: userProfile?.name || user?.displayName || (isRtl ? 'موظف وصال' : 'Wissal Employee'), 
      actorType: 'EMPLOYEE', 
      descriptionAr: `تم توجيه البلاغ إلى قسم: ${deptObj?.nameAr || selectedDept}`, 
      descriptionEn: `Routed to: ${deptObj?.nameEn || selectedDept}`, 
      createdAt: serverTimestamp(), 
      metadata: { targetDept: selectedDept, reason: transferReason }
    });

    // Notify the target technical department
    await sendNotification(null, selectedDept, `بلاغ محول: ${complaint.referenceNumber}`, `New Transferred Complaint: ${complaint.referenceNumber}`, `تم تحويل بلاغ جديد لقسمكم بواسطة ${userProfile?.name}. السبب: ${transferReason}`, `A new complaint has been routed to your department by ${userProfile?.name}. Reason: ${transferReason}`, 'TRANSFER');
    
    setIsTransferOpen(false);
    setTransferReason('');
    toast({ title: isRtl ? "تم التحويل" : "Transferred" });
  };

  const proceduralSteps = useMemo(() => {
    if (!events) return [];
    const steps: any[] = [];
    events.forEach((event) => {
      if (event.type === 'TRANSFER') steps.push({ id: 'step-transfer-' + event.id, icon: ArrowRightLeft, title: isRtl ? 'تم التحويل بواسطة' : 'Transferred by', actor: event.actorName, time: event.createdAt, desc: isRtl ? event.descriptionAr : event.descriptionEn, type: 'TRANSFER' });
      if (event.type === 'STATUS_CHANGE' && event.metadata?.status === 'SOLVED') steps.push({ id: 'step-solve-' + event.id, icon: CheckCircle2, title: isRtl ? 'تم الحل النهائي' : 'Solved by', actor: event.actorName, time: event.createdAt, type: 'SOLVE', active: true });
    });
    return steps;
  }, [events, isRtl]);

  if (isCompLoading) return <div className="flex items-center justify-center h-screen bg-background"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;
  if (!complaint) return <div className="p-8 text-center bg-background min-h-screen font-bold">{t('not_found' as any)}</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-500 max-w-[1600px] mx-auto overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Fixed Sticky Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-card p-3 rounded-md shadow-sm border border-border/50 shrink-0 mb-3 z-40 sticky top-0">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8 rounded-md hover:bg-primary/5">
            {isRtl ? <ArrowRight className="w-4 w-4" /> : <ArrowRight className="w-4 w-4 rotate-180" />}
          </Button>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-black text-primary uppercase tracking-tighter">{complaint.referenceNumber}</h1>
            <Badge className={cn("text-[9px] font-black uppercase border-none rounded-md px-2 py-0.5", isDeleted ? "bg-red-500/10 text-red-600" : "bg-primary/10 text-primary")}>
              {t(('status_' + complaint.status.toLowerCase()) as any)}
            </Badge>
            <Badge variant="outline" className="text-[9px] font-black uppercase border-border bg-muted/30">
               {t(complaint.assignedDepartment as any || complaint.categoryId as any)}
            </Badge>
          </div>
        </div>

        {!isDeleted && (
          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="sm" onClick={() => handleStatusChange('IN_REVIEW', t('status_in_review'))} className="h-8 text-[10px] font-black border-blue-500/20 text-blue-600 hover:bg-blue-50 rounded-lg gap-1.5 px-3 shadow-sm">
                <PlayCircle className="w-3.5 h-3.5" /> {t('status_in_review')}
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleStatusChange('SOLVED', t('status_solved'))} className="h-8 text-[10px] font-black border-green-500/20 text-green-600 hover:bg-green-50 rounded-lg gap-1.5 px-3 shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5" /> {t('status_solved')}
            </Button>
            
            <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 text-[10px] font-black border-orange-500/20 text-orange-600 hover:bg-orange-50 rounded-lg gap-1.5 px-3 shadow-sm">
                   <ArrowRightLeft className="w-3.5 h-3.5" /> {isRtl ? 'تحويل القسم' : 'Transfer'}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md rounded-2xl bg-card border-none shadow-2xl">
                 <DialogHeader><DialogTitle className="text-xl font-black">{isRtl ? 'تحويل البلاغ لقسم متخصص' : 'Route Complaint'}</DialogTitle></DialogHeader>
                 <div className="space-y-4 py-4" dir={isRtl ? 'rtl' : 'ltr'}>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase text-muted-foreground">{isRtl ? 'القسم المستهدف' : 'Target Department'}</label>
                       <select 
                         className="w-full h-12 bg-muted/20 border-border rounded-xl px-3 font-bold text-xs outline-none" 
                         value={selectedDept} 
                         onChange={e => setSelectedDept(e.target.value)}
                       >
                          <option value="">{isRtl ? '-- اختر القسم --' : '-- Select Dept --'}</option>
                          {COMPLAINT_CATEGORIES.filter(c => c.id !== 'general-inquiry').map(c => (
                            <option key={c.id} value={c.id}>{isRtl ? c.nameAr : c.nameEn}</option>
                          ))}
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase text-muted-foreground">{isRtl ? 'سبب التحويل' : 'Reason'}</label>
                       <textarea className="w-full min-h-[100px] bg-muted/20 border-border rounded-xl p-4 font-medium text-xs resize-none outline-none" value={transferReason} onChange={e => setTransferReason(e.target.value)} />
                    </div>
                 </div>
                 <DialogFooter className="gap-3">
                    <Button variant="ghost" onClick={() => setIsTransferOpen(false)} className="font-bold">{isRtl ? 'إلغاء' : 'Cancel'}</Button>
                    <Button onClick={handleTransfer} disabled={!selectedDept || !transferReason} className="bg-premium-gradient border-none font-black px-10 h-11 shadow-lg shadow-primary/20">{isRtl ? 'تأكيد وتحويل' : 'Confirm'}</Button>
                 </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        {/* Left Side: Customer Data & Progress */}
        <div className="lg:col-span-3 flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-1 pb-4">
           <Card className="border-none shadow-sm bg-card rounded-md border border-border/50 shrink-0 overflow-hidden">
              <CardHeader className="bg-muted/10 p-3 border-b">
                 <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><User className="w-3.5 h-3.5 text-primary" /> {t('customer')}</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-premium-gradient flex items-center justify-center text-white font-black text-lg shadow-md">{complaint.customerName.charAt(0)}</div>
                    <div className="flex flex-col min-w-0">
                       <span className="text-xs font-black text-foreground truncate">{complaint.customerName}</span>
                       <span className="text-[10px] text-muted-foreground font-bold ltr text-left tracking-tight">{complaint.customerPhone}</span>
                    </div>
                 </div>
                 <div className="grid grid-cols-1 gap-2 pt-2">
                    <div className="flex justify-between items-center p-2 bg-muted/20 rounded-md border border-border/30">
                       <span className="text-[9px] font-black text-muted-foreground uppercase">{t('entry_channel_label')}</span>
                       <span className="text-[10px] font-black text-primary">
                         {complaint.entryChannel ? t(('channel_' + complaint.entryChannel.toLowerCase()) as any) : (isRtl ? 'تطبيق الجوال' : 'Mobile App')}
                       </span>
                    </div>
                 </div>
                 <div className="space-y-2">
                    <span className="text-[9px] font-black text-primary uppercase tracking-widest flex items-center gap-2"><ImageIcon className="w-3.5 h-3.5" /> {t('attachments')}</span>
                    {(complaint as any).attachments && (complaint as any).attachments.length > 0 ? (
                       <div className="grid grid-cols-2 gap-2">
                          {(complaint as any).attachments.map((base64: string, i: number) => (
                            <img key={i} src={base64} alt="att" className="rounded-md border border-border/50 bg-muted aspect-square object-cover hover:scale-105 transition-transform cursor-pointer shadow-sm" />
                          ))}
                       </div>
                    ) : <p className="text-[9px] text-muted-foreground italic text-center py-4 bg-muted/10 rounded-md border border-dashed border-border/40 opacity-50">{isRtl ? 'لا توجد مرفقات' : 'No attachments'}</p>}
                 </div>
              </CardContent>
           </Card>

           <Card className="border-none shadow-sm bg-card rounded-md border border-border/50 shrink-0 overflow-hidden">
              <CardHeader className="bg-muted/10 p-3 border-b">
                 <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><UserCheck className="w-3.5 h-3.5 text-orange-500" /> {isRtl ? 'المسار الإجرائي' : 'Procedural Path'}</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                 <div className="flex flex-col gap-4 relative">
                    <div className={cn("absolute top-1 w-0.5 h-[calc(100%-10px)] bg-border/50", isRtl ? "right-3" : "left-3")} />
                    {proceduralSteps.map((step) => <LifecycleStep key={step.id} icon={step.icon} title={step.title} actor={step.actor} time={step.time} desc={step.desc} isRtl={isRtl} active={step.active !== false} />)}
                 </div>
              </CardContent>
           </Card>
        </div>

        {/* Right Side: Conversation Area */}
        <div className="lg:col-span-9 flex flex-col bg-card rounded-md shadow-sm border border-border/50 overflow-hidden h-full">
           <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-muted/5 custom-scrollbar flex flex-col">
              
              {/* ALWAYS SHOW INITIAL PROBLEM DATA BUBBLE */}
              <div className={cn("flex flex-col gap-1.5 max-w-[95%] animate-in fade-in duration-700 mb-4", isRtl ? "mr-auto items-end" : "ml-auto items-start")}>
                <div className="p-4 rounded-xl text-[13px] leading-relaxed shadow-lg border bg-primary text-white border-primary relative overflow-hidden group w-full">
                    <div className="absolute top-0 right-0 p-1 opacity-5"><Zap className="w-16 h-16" /></div>
                    <div className="flex items-center justify-between mb-3 border-b border-white/20 pb-2">
                      <div className="flex items-center gap-2">
                          <Badge className="bg-white/20 text-white border-none text-[8px] font-black uppercase px-2 py-0.5">
                            {isStaffOriginated ? (isRtl ? 'بيانات البلاغ المرفوع' : 'Raised Ticket') : (isRtl ? 'البلاغ الأصلي' : 'Original')}
                          </Badge>
                          <span className="text-[10px] font-black opacity-60 tracking-wider">#{complaint.referenceNumber}</span>
                      </div>
                      {isStaffOriginated && (
                        <div className="flex items-center gap-2 bg-orange-500/30 px-2 py-0.5 rounded">
                          <Lock className="w-3 h-3" />
                          <span className="text-[10px] font-black uppercase">{isRtl ? 'بلاغ يدوي/داخلي' : 'Manual/Internal'}</span>
                        </div>
                      )}
                    </div>
                    <div className="space-y-4">
                      <div className="bg-white/10 p-3 rounded-lg border border-white/5 space-y-2">
                          <p className="font-bold text-xs flex items-center gap-2"><User className="w-3.5 h-3.5" /> {isRtl ? 'بيانات العميل صاحب المشكلة:' : 'Customer Details:'}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="flex items-center gap-2 bg-black/10 p-2 rounded">
                              <span className="text-[9px] font-black opacity-60 uppercase">{isRtl ? 'الاسم:' : 'Name:'}</span>
                              <span className="text-[11px] font-black">{complaint.customerName}</span>
                            </div>
                            <div className="flex items-center gap-2 bg-black/10 p-2 rounded">
                              <span className="text-[9px] font-black opacity-60 uppercase">{isRtl ? 'الهاتف:' : 'Phone:'}</span>
                              <span className="text-[11px] font-black ltr">{complaint.customerPhone}</span>
                            </div>
                          </div>
                      </div>
                      <div className="space-y-1">
                          <span className="text-[10px] font-black opacity-60 uppercase">{isRtl ? 'وصف المشكلة من العميل:' : 'Problem Description:'}</span>
                          <p className="font-medium whitespace-pre-wrap leading-snug text-xs">{complaint.description}</p>
                      </div>
                      
                      {(Object.keys(complaint.dynamicFields || {}).length > 0) && (
                        <div className="space-y-3 pt-3 border-t border-white/10">
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(complaint.dynamicFields).map(([key, val]) => (
                              <div key={key} className="bg-white/10 px-3 py-1.5 rounded-lg flex items-center gap-2 shadow-inner">
                                <span className="text-[9px] font-black uppercase opacity-60">{t(key as any) || key}:</span>
                                <span className="text-[11px] font-black tracking-tight">{String(val)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                </div>
              </div>

              {/* Filtered Conversation Events */}
              {filteredEvents.filter(e => e.type !== 'CREATE').map((event) => {
                const isSystem = event.type === 'STATUS_CHANGE' || event.type === 'TRANSFER';
                const isInternal = event.type === 'INTERNAL_NOTE';
                const isCustomer = event.actorType === 'CUSTOMER';
                const isMe = event.actorId === user.uid;

                if (isSystem) return <div key={event.id} className="flex justify-center items-center py-1"><div className="bg-muted/40 border border-border/50 px-4 py-1.5 rounded-full flex items-center gap-3"><div className={cn("w-1.5 h-1.5 rounded-full", event.type === 'TRANSFER' ? "bg-orange-500" : "bg-green-500")} /><span className="text-[9px] font-black text-muted-foreground uppercase opacity-80">{isRtl ? (event.descriptionAr || event.descriptionEn) : (event.descriptionEn || event.descriptionAr)} • {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm') : '...'}</span></div></div>;

                return (
                  <div key={event.id} className={cn(
                    "flex flex-col gap-1 max-w-[85%]", 
                    isCustomer ? (isRtl ? "mr-auto items-end" : "ml-auto items-start") : 
                    isMe ? (isRtl ? "ml-auto items-start" : "mr-auto items-end") : (isRtl ? "mr-auto items-end" : "ml-auto items-start")
                  )}>
                     <div className={cn(
                       "p-3.5 rounded-2xl text-[12px] leading-relaxed shadow-sm border transition-all relative overflow-hidden", 
                       isMe ? "bg-primary text-white border-primary" : 
                       isInternal ? "bg-orange-50 dark:bg-orange-950/20 border-orange-200 text-orange-900 dark:text-orange-400" : 
                       isCustomer ? "bg-primary/5 border-primary/20 text-foreground" : "bg-card border-border/50 text-foreground"
                     )}>
                        <div className="flex items-center justify-between gap-4 mb-2 pb-1.5 border-b border-current/10">
                           <span className="text-[10px] font-black uppercase tracking-tight">
                              {isMe ? (isRtl ? 'أنت' : 'You') : event.actorName}
                           </span>
                           {isInternal && <Lock className="w-3 h-3 opacity-60" />}
                        </div>
                        <div className="markdown-body text-xs font-medium">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{isRtl ? (event.descriptionAr || event.descriptionEn) : (event.descriptionEn || event.descriptionAr)}</ReactMarkdown>
                        </div>
                        {(event as any).attachments?.map((b64: string, idx: number) => <img key={idx} src={b64} alt="att" className="rounded-lg w-full mt-2 aspect-video object-cover bg-black/10" />)}
                     </div>
                     <span className="text-[9px] text-muted-foreground font-black uppercase tracking-tighter opacity-60 px-1">
                        {event.createdAt ? format(event.createdAt.toDate(), 'hh:mm a') : '...'}
                     </span>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
           </div>

           {/* Input Controls Bar */}
           <div className="p-2 border-t bg-card shrink-0 shadow-xl z-20 sticky bottom-0">
              <div className="max-w-6xl mx-auto space-y-2">
                 {/* Attachment Previews */}
                 {replyAttachments.length > 0 && (
                   <div className="flex gap-2 overflow-x-auto pb-2 px-2 scrollbar-hide">
                     {replyAttachments.map(a => (
                       <div key={a.id} className="relative shrink-0 w-12 h-12 rounded-lg overflow-hidden border-2 border-primary/20 shadow-md bg-muted">
                         {a.preview ? <img src={a.preview} className="w-full h-full object-cover" /> : <Paperclip className="w-4 h-4" />}
                         <button onClick={() => removeAttachment(a.id)} className="absolute -top-1 -right-1 p-0.5 bg-destructive text-white rounded-full shadow-lg">
                           <X className="w-3 h-3" />
                         </button>
                       </div>
                     ))}
                   </div>
                 )}
                 
                 <div className="flex items-center gap-2">
                    {/* Source Toggle for Authorized Staff */}
                    {!isStaffOriginated && (
                      <div className="flex bg-muted/60 p-1 rounded-lg border border-border/50 shrink-0">
                          <button 
                            onClick={() => canChatWithCustomer && setIsInternalMode(false)} 
                            className={cn("p-2 rounded-md transition-all", !isInternalMode ? "bg-primary text-white shadow-md" : "text-muted-foreground hover:bg-muted", (!canChatWithCustomer || isDeleted) && "opacity-30 cursor-not-allowed")}
                            title={isRtl ? 'التواصل مع العميل' : 'Chat with Customer'}
                            disabled={!canChatWithCustomer || isDeleted}
                          >
                            <MessageSquare className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => setIsInternalMode(true)} 
                            className={cn("p-2 rounded-md transition-all", isInternalMode ? "bg-orange-600 text-white shadow-md" : "text-muted-foreground hover:bg-muted")}
                            title={isRtl ? 'الحوار الداخلي' : 'Internal Discussion'}
                          >
                            <Lock className="w-4 h-4" />
                          </button>
                      </div>
                    )}

                    {isStaffOriginated && (
                      <div className="bg-orange-500/10 border border-orange-500/20 px-3 h-10 rounded-lg flex items-center gap-2 text-orange-600 shrink-0">
                        <Info className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-black uppercase tracking-tight">{isRtl ? 'حوار داخلي بين الأقسام' : 'Internal Dept Hub'}</span>
                      </div>
                    )}

                    <div className={cn(
                      "flex-1 flex gap-2 p-1 border rounded-xl transition-all items-center shadow-inner h-10", 
                      isInternalMode ? "bg-orange-500/5 border-orange-500/20" : "bg-muted/10 border-border focus-within:border-primary/40", 
                      (isDeleted && !isInternalMode) && "opacity-50 pointer-events-none"
                    )}>
                        <Input 
                          className="border-none shadow-none focus-visible:ring-0 text-xs font-bold bg-transparent h-8" 
                          placeholder={isInternalMode ? (isRtl ? "اكتب ملاحظة للقسم المختص..." : "Note for specialized dept...") : (isRtl ? "رد مباشر للعميل..." : "Customer Reply...")} 
                          value={msgInput} 
                          onChange={e => setMsgInput(e.target.value)} 
                          onKeyDown={e => e.key === 'Enter' && handleSendMessage()} 
                          disabled={(isDeleted && !isInternalMode) || isSending} 
                        />
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-7 w-7 rounded-lg text-muted-foreground hover:text-primary" 
                          onClick={() => fileInputRef.current?.click()} 
                          disabled={isSending}
                        >
                          <Paperclip className="w-4 h-4" />
                        </Button>
                        <input type="file" ref={fileInputRef} className="hidden" multiple accept="image/*,application/pdf" onChange={handleFileChange} />
                    </div>
                    <Button 
                      size="icon" 
                      className={cn(
                        "w-10 h-10 rounded-xl shadow-lg active:scale-90 shrink-0 border-none", 
                        isInternalMode ? "bg-orange-600 shadow-orange-500/10" : "bg-premium-gradient shadow-primary/10", 
                        (isDeleted && !isInternalMode) ? "opacity-50 pointer-events-none" : ""
                      )} 
                      onClick={handleSendMessage} 
                      disabled={(!msgInput.trim() && replyAttachments.length === 0) || (isDeleted && !isInternalMode) || isSending}
                    >
                      {isSending ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : <Send className={cn("w-4.5 h-4.5 text-white", isRtl ? "-rotate-[135deg]" : "rotate-45")} />}
                    </Button>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function LifecycleStep({ icon: Icon, title, actor, time, desc, isRtl, active = true }: any) {
  return (
    <div className="flex items-start gap-3 relative z-10 group">
       <div className={cn("w-6 h-6 rounded-lg flex items-center justify-center border border-background shadow-sm shrink-0 transition-all", active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
          <Icon className="w-3.5 h-3.5" />
       </div>
       <div className="flex flex-col gap-0.5 min-w-0 flex-1">
          <span className={cn("text-[8px] font-black uppercase truncate tracking-tighter", active ? "text-primary" : "text-muted-foreground")}>{title}</span>
          <span className="text-[11px] font-bold leading-none truncate block text-foreground/80">{actor || (isRtl ? 'بانتظار الإجراء' : 'Pending')}</span>
          {time && <span className="text-[8px] text-muted-foreground font-mono mt-0.5 opacity-60">{format(time.toDate(), 'MM/dd HH:mm')}</span>}
          {desc && <p className="text-[9px] text-muted-foreground leading-snug italic mt-1.5 opacity-80 line-clamp-2 bg-muted/30 p-1.5 rounded-md">{desc}</p>}
       </div>
    </div>
  );
}
