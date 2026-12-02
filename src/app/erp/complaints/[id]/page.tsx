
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
  FileText,
  ShieldAlert,
  Loader2,
  Image as ImageIcon,
  Lock,
  ArrowRightLeft,
  Trash2,
  UserCheck,
  UserPlus,
  Clock,
  Zap,
  ChevronDown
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
  const { t, lang } = useERP();
  const { toast } = useToast();
  const isRtl = lang === 'ar';
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [msgInput, setMsgInput] = useState('');
  const [isInternalMode, setIsInternalMode] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState('');
  const [transferReason, setTransferReason] = useState('');

  // 1. Fetch Complaint Data
  const complaintRef = useMemoFirebase(() => 
    (complaintId && user) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  // 2. Fetch All Events
  const eventsQuery = useMemoFirebase(() => 
    (complaintId && user) ? query(collection(firestore, 'complaints', complaintId, 'events'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId, user]);
  const { data: events } = useCollection<ComplaintEvent>(eventsQuery);

  const isDeleted = complaint?.status === 'DELETED_BY_CUSTOMER';

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events]);

  // 3. Procedural Lifecycle Tracking (Chronological Staff Path)
  const proceduralSteps = useMemo(() => {
    if (!events) return [];
    
    const steps: any[] = [];
    const seenStaff = new Set<string>();

    events.forEach((event) => {
      // Step: First Receipt/Review
      if (event.actorType === 'EMPLOYEE' && !seenStaff.has(event.actorId) && steps.length === 0) {
        steps.push({
          id: 'step-receive-' + event.id,
          icon: UserPlus,
          title: isRtl ? 'تم الاستلام والمراجعة' : 'Received & Reviewed',
          actor: event.actorName,
          time: event.createdAt,
          type: 'RECEIVE'
        });
        seenStaff.add(event.actorId);
      }

      // Step: Transfers
      if (event.type === 'TRANSFER') {
        steps.push({
          id: 'step-transfer-' + event.id,
          icon: ArrowRightLeft,
          title: isRtl ? 'تم التحويل بواسطة' : 'Transferred by',
          actor: event.actorName,
          time: event.createdAt,
          desc: isRtl ? event.descriptionAr : event.descriptionEn,
          type: 'TRANSFER'
        });
        
        // After a transfer, identify who received it (next employee action)
        const nextAction = events.find(e => 
          e.actorType === 'EMPLOYEE' && 
          e.createdAt > event.createdAt && 
          e.actorId !== event.actorId
        );
        
        if (nextAction && !steps.some(s => s.actor === nextAction.actorName && s.type === 'DEPT_RECEIVE')) {
          steps.push({
            id: 'step-dept-receive-' + nextAction.id,
            icon: UserCheck,
            title: isRtl ? 'استلم المتابعة' : 'Received by Dept',
            actor: nextAction.actorName,
            time: nextAction.createdAt,
            type: 'DEPT_RECEIVE'
          });
        }
      }

      // Step: Final Solution
      if (event.type === 'STATUS_CHANGE' && event.metadata?.status === 'SOLVED') {
        steps.push({
          id: 'step-solve-' + event.id,
          icon: CheckCircle2,
          title: isRtl ? 'تم الحل النهائي' : 'Solved by',
          actor: event.actorName,
          time: event.createdAt,
          type: 'SOLVE',
          active: true
        });
      }
    });

    return steps;
  }, [events, isRtl]);

  const handleSendMessage = async () => {
    if (!msgInput.trim() || !user || !complaintId || isDeleted || !complaint) return;

    try {
      await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
        type: isInternalMode ? 'INTERNAL_NOTE' : 'MESSAGE',
        actorId: user.uid,
        actorName: user.displayName || (isRtl ? 'موظف وصال' : 'Wissal Employee'),
        actorType: 'EMPLOYEE',
        descriptionAr: msgInput,
        descriptionEn: msgInput,
        createdAt: serverTimestamp(),
        metadata: { isInternal: isInternalMode }
      });

      if (!isInternalMode) {
        await addDoc(collection(firestore, 'notifications'), {
          userId: complaint.customerId,
          complaintId: complaintId,
          titleAr: 'رد جديد من البنك',
          titleEn: 'New response from bank',
          bodyAr: `قام موظف البنك بالرد على بلاغك رقم ${complaint.referenceNumber}`,
          bodyEn: `A bank employee responded to your complaint ${complaint.referenceNumber}`,
          type: 'MESSAGE',
          isRead: false,
          createdAt: serverTimestamp()
        });
      }

      setMsgInput('');
    } catch (e) {
      console.error(e);
    }
  };

  const handleStatusChange = async (newStatus: ComplaintStatus, label: string) => {
    if (!complaintRef || !user || isDeleted || !complaint) return;
    
    await updateDoc(complaintRef, { status: newStatus, updatedAt: serverTimestamp() });
    
    await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
      type: 'STATUS_CHANGE',
      actorId: user.uid,
      actorName: user.displayName || (isRtl ? 'موظف وصال' : 'Wissal Employee'),
      actorType: 'EMPLOYEE',
      descriptionAr: `تغيير الحالة إلى: ${label}`,
      descriptionEn: `Status changed to: ${newStatus}`,
      createdAt: serverTimestamp(),
      metadata: { status: newStatus }
    });

    await addDoc(collection(firestore, 'notifications'), {
      userId: complaint.customerId,
      complaintId: complaintId,
      titleAr: 'تحديث في حالة البلاغ',
      titleEn: 'Complaint Status Update',
      bodyAr: `تم تغيير حالة بلاغك رقم ${complaint.referenceNumber} إلى "${label}"`,
      bodyEn: `Your complaint ${complaint.referenceNumber} status changed to "${newStatus}"`,
      type: 'STATUS',
      isRead: false,
      createdAt: serverTimestamp()
    });
    
    toast({ title: isRtl ? "تم التحديث" : "Updated", description: label });
  };

  const handleTransfer = async () => {
    if (!complaintRef || !selectedDept || isDeleted || !complaint) return;

    const deptObj = COMPLAINT_CATEGORIES.find(c => c.id === selectedDept);

    await updateDoc(complaintRef, { 
      assignedDepartment: selectedDept, 
      status: 'TRANSFERRED',
      updatedAt: serverTimestamp() 
    });

    await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
      type: 'TRANSFER',
      actorId: user?.uid || '',
      actorName: user?.displayName || (isRtl ? 'موظف وصال' : 'Wissal Employee'),
      actorType: 'EMPLOYEE',
      descriptionAr: `تحويل البلاغ إلى قسم: ${deptObj?.nameAr}. السبب: ${transferReason}`,
      descriptionEn: `Complaint transferred to: ${deptObj?.nameEn}. Reason: ${transferReason}`,
      createdAt: serverTimestamp(),
      metadata: { targetDept: selectedDept }
    });

    setIsTransferOpen(false);
    setSelectedDept('');
    setTransferReason('');
    toast({ 
      title: isRtl ? "تم التحويل" : "Transferred", 
      description: isRtl ? `تم توجيه البلاغ إلى ${deptObj?.nameAr}` : `Complaint routed to ${deptObj?.nameEn}` 
    });
  };

  if (isCompLoading) return <div className="flex items-center justify-center h-screen bg-background"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;
  if (!complaint) return <div className="p-8 text-center bg-background min-h-screen font-bold">{t('not_found' as any)}</div>;

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-500 max-w-[1600px] mx-auto pb-4 h-[calc(100vh-120px)]" dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* 1. Integrated Header Area */}
      <div className="flex items-center gap-4 bg-card p-3 rounded-md shadow-sm border border-border/50 shrink-0">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8 rounded-md hover:bg-primary/5">
          {isRtl ? <ArrowRight className="w-4 h-4" /> : <ArrowRight className="w-4 h-4 rotate-180" />}
        </Button>
        <div className="flex items-center gap-3">
          <h1 className="text-sm font-black text-primary uppercase tracking-tighter">{complaint.referenceNumber}</h1>
          <Badge className={cn(
            "text-[9px] font-black uppercase border-none rounded-md px-3 py-1",
            isDeleted ? "bg-red-500/10 text-red-600" : "bg-primary/10 text-primary"
          )}>
            {t(('status_' + complaint.status.toLowerCase()) as any)}
          </Badge>
          <span className="text-[9px] text-muted-foreground font-black uppercase opacity-60">
             {t(complaint.assignedDepartment as any || complaint.categoryId as any)}
          </span>
        </div>
      </div>

      {isDeleted && (
        <div className="p-2.5 bg-red-500/5 border border-red-500/10 rounded-md flex items-center gap-3 text-red-600 shrink-0">
           <Trash2 className="w-4 h-4 shrink-0" />
           <p className="text-[10px] font-black">{isRtl ? 'تنبيه: البلاغ محذوف بواسطة العميل (للقراءة فقط)' : 'Alert: Complaint deleted by customer (Read-only)'}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0">
        
        {/* 2. Left Sidebar (Identity & Path) */}
        <div className="lg:col-span-3 flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-1">
           
           {/* Customer Profile Card */}
           <Card className="border-none shadow-sm bg-card rounded-md border-t-2 border-primary/20 shrink-0">
              <CardContent className="p-4 space-y-4">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-premium-gradient flex items-center justify-center text-white font-black text-lg">
                      {complaint.customerName.charAt(0)}
                    </div>
                    <div className="flex flex-col min-w-0">
                       <span className="text-xs font-black text-foreground truncate">{complaint.customerName}</span>
                       <span className="text-[10px] text-muted-foreground font-bold ltr text-left">{complaint.customerPhone}</span>
                    </div>
                 </div>
                 
                 <div className="grid grid-cols-1 gap-2 pt-2 border-t border-dashed border-border/50">
                    <div className="flex justify-between items-center p-2.5 bg-muted/20 rounded-md border border-border/30">
                       <span className="text-[9px] font-black text-muted-foreground uppercase">{t('entry_channel_label')}</span>
                       <span className="text-[9px] font-black text-primary">
                          {complaint.entryChannel 
                            ? t(`channel_${complaint.entryChannel.toLowerCase()}` as any) 
                            : (isRtl ? 'تطبيق الجوال' : 'Mobile App')}
                       </span>
                    </div>
                 </div>
                 
                 <div className="space-y-2">
                    <span className="text-[9px] font-black text-primary uppercase tracking-widest flex items-center gap-2">
                       <ImageIcon className="w-3.5 h-3.5" /> {t('attachments')}
                    </span>
                    {(complaint as any).attachments && (complaint as any).attachments.length > 0 ? (
                       <div className="grid grid-cols-2 gap-2">
                          {(complaint as any).attachments.map((base64: string, i: number) => (
                            <img key={i} src={base64} alt="att" className="rounded-md border border-border/50 bg-muted aspect-square object-cover hover:scale-105 transition-transform cursor-pointer" />
                          ))}
                       </div>
                    ) : (
                      <p className="text-[9px] text-muted-foreground italic text-center py-4 bg-muted/10 rounded-md border border-dashed border-border/40 opacity-50">
                        {isRtl ? 'لا توجد مرفقات' : 'No attachments'}
                      </p>
                    )}
                 </div>
              </CardContent>
           </Card>

           {/* Real Procedural Path (Automated Logic) */}
           <Card className="border-none shadow-sm bg-card rounded-md border-t-2 border-orange-500/20 shrink-0">
              <CardHeader className="bg-muted/10 p-3 border-b">
                 <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-orange-500" /> {isRtl ? 'المسار الإجرائي الحقيقي' : 'Procedural Path'}
                 </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                 <div className="flex flex-col gap-4 relative">
                    <div className={cn("absolute top-1 w-0.5 h-[calc(100%-10px)] bg-border/50", isRtl ? "right-3" : "left-3")} />
                    
                    {proceduralSteps.length > 0 ? proceduralSteps.map((step) => (
                      <LifecycleStep 
                        key={step.id} 
                        icon={step.icon} 
                        title={step.title} 
                        actor={step.actor} 
                        time={step.time} 
                        desc={step.desc} 
                        isRtl={isRtl} 
                        active={step.active !== false}
                      />
                    )) : (
                      <div className="flex flex-col items-center py-6 opacity-30 gap-2">
                         <Clock className="w-6 h-6" />
                         <span className="text-[9px] font-black uppercase">{isRtl ? 'بانتظار بدء المعالجة' : 'Awaiting Processing'}</span>
                      </div>
                    )}
                 </div>
              </CardContent>
           </Card>
        </div>

        {/* 3. Main Action Chat Area */}
        <div className="lg:col-span-9 flex flex-col bg-card rounded-md shadow-sm border border-border/50 overflow-hidden">
           
           {/* Chat Stream View */}
           <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-muted/5 custom-scrollbar flex flex-col">
              
              {/* Message Block 1: Original Complaint Bubble */}
              <div className={cn(
                "flex flex-col gap-1.5 max-w-[90%] animate-in fade-in duration-700",
                isRtl ? "mr-auto items-end" : "ml-auto items-start"
              )}>
                 <div className="p-5 rounded-2xl text-[13px] leading-relaxed shadow-lg border bg-primary text-white border-primary relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-2 opacity-5"><Zap className="w-20 h-20" /></div>
                    <div className="flex items-center gap-2 mb-3 border-b border-white/20 pb-2">
                       <Badge className="bg-white/20 text-white border-none text-[8px] font-black uppercase px-2">{isRtl ? 'البلاغ الأصلي' : 'Original Report'}</Badge>
                       <span className="text-[10px] font-black opacity-60">#{complaint.referenceNumber}</span>
                    </div>
                    
                    <p className="font-medium whitespace-pre-wrap leading-relaxed mb-4">{complaint.description}</p>
                    
                    {/* Dynamic Technical Data Points */}
                    {Object.keys(complaint.dynamicFields || {}).length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-3 border-t border-white/10">
                        {Object.entries(complaint.dynamicFields).map(([key, val]) => (
                          <div key={key} className="bg-white/10 px-3 py-1.5 rounded-lg flex items-center gap-2 hover:bg-white/20 transition-colors">
                             <span className="text-[9px] font-black uppercase opacity-60">{t(key as any) || key}:</span>
                             <span className="text-[11px] font-black">{String(val)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                 </div>
                 <div className={cn("flex items-center gap-2 px-1", isRtl ? "flex-row-reverse" : "flex-row")}>
                    <span className="text-[9px] text-muted-foreground font-black uppercase tracking-tighter opacity-70">
                      {complaint.customerName} • {complaint.createdAt ? format(complaint.createdAt.toDate(), 'HH:mm a') : '...'}
                    </span>
                 </div>
              </div>

              {/* Sequential Event Timeline */}
              {events?.filter(e => e.type !== 'CREATE').map((event) => {
                const isSystem = event.type === 'STATUS_CHANGE' || event.type === 'TRANSFER';
                const isInternal = event.type === 'INTERNAL_NOTE';
                const isCustomer = event.actorType === 'CUSTOMER';
                const isAI = event.actorType === 'AI';

                if (isSystem) {
                  return (
                    <div key={event.id} className="flex justify-center items-center py-2 animate-in zoom-in-95 duration-300">
                       <div className="bg-muted/40 border border-border/50 px-5 py-2 rounded-full flex items-center gap-3 shadow-sm group hover:shadow-md transition-all">
                          <div className={cn("w-1.5 h-1.5 rounded-full", event.type === 'TRANSFER' ? "bg-orange-500 animate-pulse" : "bg-green-500")} />
                          <span className="text-[10px] font-black text-muted-foreground uppercase opacity-80">
                             {isRtl ? event.descriptionAr : event.descriptionEn} • {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm') : '...'}
                          </span>
                       </div>
                    </div>
                  );
                }

                return (
                  <div key={event.id} className={cn(
                    "flex flex-col gap-1.5 max-w-[85%] animate-in slide-in-from-bottom-2 duration-300",
                    isCustomer ? (isRtl ? "mr-auto items-end" : "ml-auto items-start") : (isRtl ? "ml-auto items-start" : "mr-auto items-end")
                  )}>
                     <div className={cn(
                       "p-4 rounded-xl text-[13px] leading-relaxed shadow-sm border transition-all",
                       isInternal ? "bg-orange-50/80 dark:bg-orange-950/10 border-orange-200/50 text-orange-900 dark:text-orange-400" : 
                       isCustomer ? "bg-primary/5 border-primary/20 text-foreground shadow-inner" : 
                       isAI ? "bg-blue-50/50 dark:bg-blue-950/10 border-blue-100/50 text-blue-900 dark:text-blue-400" :
                       "bg-card border-border/50 text-foreground"
                     )}>
                        {isInternal && <div className="flex items-center gap-2 mb-2 pb-2 border-b border-orange-200/30 text-[9px] font-black uppercase"><Lock className="w-3.5 h-3.5" /> {isRtl ? 'ملاحظة داخلية' : 'Internal Note'}</div>}
                        
                        <div className="markdown-body">
                           <ReactMarkdown remarkPlugins={[remarkGfm]}>
                             {isRtl ? (event.descriptionAr || event.descriptionEn) : (event.descriptionEn || event.descriptionAr)}
                           </ReactMarkdown>
                        </div>
                     </div>
                     <div className={cn("flex items-center gap-2 px-1", isRtl ? (isCustomer ? "flex-row-reverse" : "flex-row") : (isCustomer ? "flex-row" : "flex-row-reverse"))}>
                        <span className="text-[9px] text-muted-foreground font-black uppercase tracking-tighter opacity-60">
                          {event.actorName} {isAI && `(${t('wissal_ai_nav')})`} • {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm a') : '...'}
                        </span>
                     </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
           </div>

           {/* Integrated Control Panel (Replies & States) */}
           <div className="p-4 border-t bg-card shrink-0 space-y-4">
              
              {!isDeleted && (
                <div className="flex flex-wrap gap-2 items-center">
                   <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleStatusChange('IN_REVIEW', t('status_in_review'))}
                      className="h-8 text-[10px] font-black border-blue-500/20 text-blue-600 hover:bg-blue-50 rounded-md gap-1.5"
                   >
                      <ShieldAlert className="w-3.5 h-3.5" /> {t('status_in_review')}
                   </Button>
                   <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleStatusChange('SOLVED', t('status_solved'))}
                      className="h-8 text-[10px] font-black border-green-500/20 text-green-600 hover:bg-green-50 rounded-md gap-1.5"
                   >
                      <CheckCircle2 className="w-3.5 h-3.5" /> {t('status_solved')}
                   </Button>
                   <div className="h-4 w-px bg-border/50 mx-1" />
                   
                   <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="h-8 text-[10px] font-black border-orange-500/20 text-orange-600 hover:bg-orange-50 rounded-md gap-1.5">
                         <ArrowRightLeft className="w-3.5 h-3.5" /> {isRtl ? 'تحويل القسم' : 'Transfer Dept'}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md rounded-xl bg-card border-none shadow-2xl">
                       <DialogHeader><DialogTitle className="text-xl font-black">{isRtl ? 'تحويل البلاغ لقسم متخصص' : 'Route Complaint'}</DialogTitle></DialogHeader>
                       <div className="space-y-4 py-4" dir={isRtl ? 'rtl' : 'ltr'}>
                          <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase text-muted-foreground">{isRtl ? 'القسم المستهدف' : 'Target Department'}</label>
                             <select className="w-full h-11 bg-muted/20 border-border rounded-md px-3 font-bold text-xs outline-none" value={selectedDept} onChange={e => setSelectedDept(e.target.value)}>
                                <option value="">{isRtl ? '-- اختر القسم --' : '-- Select Dept --'}</option>
                                {COMPLAINT_CATEGORIES.filter(c => c.id !== 'general-inquiry').map(c => <option key={c.id} value={c.id}>{isRtl ? c.nameAr : c.nameEn}</option>)}
                             </select>
                          </div>
                          <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase text-muted-foreground">{isRtl ? 'سبب التحويل (يوثق في النظام)' : 'Reason for routing'}</label>
                             <textarea className="w-full min-h-[80px] bg-muted/20 border-border rounded-md p-3 font-medium text-xs resize-none outline-none" value={transferReason} onChange={e => setTransferReason(e.target.value)} />
                          </div>
                       </div>
                       <DialogFooter className="gap-2">
                          <Button variant="ghost" onClick={() => setIsTransferOpen(false)} className="font-bold">{isRtl ? 'إلغاء' : 'Cancel'}</Button>
                          <Button onClick={handleTransfer} disabled={!selectedDept || !transferReason} className="bg-premium-gradient border-none font-black px-8">{isRtl ? 'تأكيد التحويل' : 'Confirm Routing'}</Button>
                       </DialogFooter>
                    </DialogContent>
                   </Dialog>
                </div>
              )}

              <div className="flex flex-col gap-3">
                 <div className="flex items-center gap-2 bg-muted/40 p-1 rounded-md w-fit shadow-inner">
                    <button 
                      onClick={() => setIsInternalMode(false)}
                      disabled={isDeleted}
                      className={cn("text-[9px] font-black px-4 py-1.5 rounded-md transition-all uppercase tracking-widest flex items-center gap-2", !isInternalMode ? "bg-primary text-white shadow-md" : "text-muted-foreground hover:bg-muted/50", isDeleted && "opacity-50")}
                    ><MessageSquare className="w-3 h-3" /> {isRtl ? 'رد للعميل' : 'Public Reply'}</button>
                    <button 
                      onClick={() => setIsInternalMode(true)}
                      className={cn("text-[9px] font-black px-4 py-1.5 rounded-md transition-all uppercase tracking-widest flex items-center gap-2", isInternalMode ? "bg-orange-600 text-white shadow-md" : "text-muted-foreground hover:bg-muted/50")}
                    ><Lock className="w-3 h-3" /> {isRtl ? 'ملاحظة داخلية' : 'Internal Note'}</button>
                 </div>

                 <div className="flex gap-3">
                    <div className={cn(
                      "flex-1 flex gap-2 p-2 border rounded-xl transition-all items-center shadow-inner",
                      isInternalMode ? "bg-orange-500/5 border-orange-500/20" : "bg-muted/10 border-border focus-within:border-primary/40",
                      isDeleted && !isInternalMode && "opacity-50 pointer-events-none"
                    )}>
                       <Input 
                          className="border-none shadow-none focus-visible:ring-0 text-sm font-bold bg-transparent" 
                          placeholder={isInternalMode ? (isRtl ? "اكتب ملاحظة داخلية (للموظفين فقط)..." : "Type internal note...") : (isRtl ? "اكتب ردك للعميل هنا..." : "Type direct reply...")}
                          value={msgInput}
                          onChange={(e) => setMsgInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                          disabled={isDeleted && !isInternalMode}
                       />
                       <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md shrink-0"><Paperclip className="w-4 h-4" /></Button>
                    </div>
                    <Button 
                      className={cn(
                        "w-12 h-12 rounded-xl shadow-lg transition-all active:scale-95 shrink-0 border-none", 
                        isInternalMode ? "bg-orange-600 shadow-orange-500/20" : "bg-premium-gradient shadow-primary/20",
                        isDeleted && !isInternalMode && "opacity-50 pointer-events-none"
                      )}
                      onClick={handleSendMessage}
                      disabled={!msgInput.trim() || (isDeleted && !isInternalMode)}
                    >
                       <Send className={cn("w-5 h-5 text-white", isRtl ? "-rotate-[135deg]" : "rotate-45")} />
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
       <div className={cn(
         "w-7 h-7 rounded-full flex items-center justify-center border-2 border-background shadow-sm shrink-0 transition-all duration-300",
         active ? "bg-primary/10 text-primary border-primary/20 scale-110" : "bg-muted text-muted-foreground border-muted"
       )}>
          <Icon className="w-3.5 h-3.5" />
       </div>
       <div className="flex flex-col gap-0.5 min-w-0 flex-1">
          <span className={cn("text-[9px] font-black uppercase truncate", active ? "text-primary" : "text-muted-foreground")}>{title}</span>
          <span className="text-[11px] font-black leading-none truncate block text-foreground/90">{actor || (isRtl ? 'بانتظار الإجراء' : 'Pending')}</span>
          {time && <span className="text-[8px] text-muted-foreground font-mono mt-0.5">{format(time.toDate(), 'MM/dd HH:mm')}</span>}
          {desc && <p className="text-[9px] text-muted-foreground leading-tight italic mt-1.5 opacity-80 line-clamp-2">{desc}</p>}
       </div>
    </div>
  );
}
