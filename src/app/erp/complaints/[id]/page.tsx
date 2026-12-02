
'use client';

import { useState, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useFirestore, useDoc, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { doc, collection, query, orderBy, addDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { 
  ArrowRight, 
  User, 
  MessageSquare, 
  History, 
  CheckCircle2, 
  Send,
  Paperclip,
  FileText,
  Smartphone,
  ShieldAlert,
  Loader2,
  Image as ImageIcon,
  Lock,
  ArrowRightLeft,
  Trash2,
  LayoutGrid,
  UserCheck,
  UserPlus,
  Clock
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

  // 3. Document Lifecycle Tracking Logic
  const lifecycle = useMemo(() => {
    if (!events) return { receiver: null, solver: null, transfers: [] };
    
    // الموظف الذي استلم البلاغ (أول إجراء لموظف)
    const receiver = events.find(e => e.actorType === 'EMPLOYEE');
    
    // الموظف الذي حل المشكلة
    const solver = [...events].reverse().find(e => e.type === 'STATUS_CHANGE' && e.metadata?.status === 'SOLVED' || (e.descriptionEn?.toLowerCase().includes('solved') && e.actorType === 'EMPLOYEE'));
    
    // عمليات التحويل
    const transfers = events.filter(e => e.type === 'TRANSFER');

    return { receiver, solver, transfers };
  }, [events]);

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

    const deptName = COMPLAINT_CATEGORIES.find(c => c.id === selectedDept)?.[isRtl ? 'nameAr' : 'nameEn'];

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
      descriptionAr: `تحويل البلاغ إلى قسم: ${deptName}. السبب: ${transferReason}`,
      descriptionEn: `Complaint transferred to: ${deptName}. Reason: ${transferReason}`,
      createdAt: serverTimestamp(),
      metadata: { targetDept: selectedDept }
    });

    setIsTransferOpen(false);
    setSelectedDept('');
    setTransferReason('');
    toast({ 
      title: isRtl ? "تم التحويل" : "Transferred", 
      description: isRtl ? `تم توجيه البلاغ إلى ${deptName}` : `Complaint routed to ${deptName}` 
    });
  };

  if (isCompLoading) return <div className="flex items-center justify-center h-screen bg-background"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;
  if (!complaint) return <div className="p-8 text-center bg-background min-h-screen font-bold">{t('not_found' as any)}</div>;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500 max-w-[1600px] mx-auto pb-8" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-card p-4 rounded-md shadow-sm border-t-4 border-primary sticky top-0 z-30 transition-all gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-md hover:bg-primary/5">
            {isRtl ? <ArrowRight className="w-5 h-5" /> : <ArrowRight className="w-5 h-5 rotate-180" />}
          </Button>
          <div className="flex flex-col">
             <div className="flex items-center gap-2">
                <h1 className="text-lg font-black text-primary uppercase tracking-tighter">{complaint.referenceNumber}</h1>
                <Badge variant="outline" className={cn(
                  "text-[10px] font-black uppercase py-1 px-3 border-none rounded-md",
                  isDeleted ? "bg-red-500/10 text-red-600" : "bg-blue-500/10 text-blue-600"
                )}>
                  {t(('status_' + complaint.status.toLowerCase()) as any)}
                </Badge>
             </div>
             <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-70">
                {isRtl ? 'القسم المالك حالياً:' : 'Current Dept:'} {t(complaint.assignedDepartment as any || complaint.categoryId as any)}
             </p>
          </div>
        </div>

        {!isDeleted && (
          <div className="flex flex-wrap gap-2">
            <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="h-10 text-[10px] font-black gap-2 border-primary/10 bg-muted/20 rounded-md">
                   <ArrowRightLeft className="w-4 h-4 text-orange-500" /> {isRtl ? 'تحويل لقسم آخر' : 'Transfer Dept'}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md rounded-xl bg-card border-none shadow-2xl">
                 <DialogHeader>
                    <DialogTitle className="text-xl font-black">{isRtl ? 'تحويل البلاغ لقسم مختص' : 'Transfer Complaint'}</DialogTitle>
                 </DialogHeader>
                 <div className="space-y-4 py-4" dir={isRtl ? 'rtl' : 'ltr'}>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase text-muted-foreground">{isRtl ? 'اختر القسم المستلم' : 'Select Target Dept'}</label>
                       <select 
                         className="w-full h-11 bg-muted/20 border-border rounded-md px-3 font-bold text-xs outline-none focus:ring-2 ring-primary/10"
                         value={selectedDept}
                         onChange={(e) => setSelectedDept(e.target.value)}
                       >
                          <option value="">{isRtl ? '-- اختر القسم --' : '-- Select Dept --'}</option>
                          {COMPLAINT_CATEGORIES.filter(c => c.id !== 'general-inquiry').map(c => (
                            <option key={c.id} value={c.id}>{isRtl ? c.nameAr : c.nameEn}</option>
                          ))}
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase text-muted-foreground">{isRtl ? 'سبب التحويل (ملاحظة داخلية)' : 'Reason (Internal Note)'}</label>
                       <textarea 
                          className="w-full min-h-[100px] bg-muted/20 border-border rounded-md p-3 font-medium text-xs resize-none outline-none focus:ring-2 ring-primary/10"
                          placeholder={isRtl ? 'لماذا يتم تحويل البلاغ؟' : 'Why are you transferring this?'}
                          value={transferReason}
                          onChange={(e) => setTransferReason(e.target.value)}
                       />
                    </div>
                 </div>
                 <DialogFooter className="gap-2">
                    <Button variant="ghost" onClick={() => setIsTransferOpen(false)} className="font-bold">{isRtl ? 'إلغاء' : 'Cancel'}</Button>
                    <Button onClick={handleTransfer} disabled={!selectedDept || !transferReason} className="bg-premium-gradient border-none font-black px-8">{isRtl ? 'تأكيد التحويل' : 'Confirm Transfer'}</Button>
                 </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button variant="outline" className="h-10 text-[10px] font-black gap-2 border-primary/10 bg-muted/20 rounded-md" onClick={() => handleStatusChange('IN_REVIEW', t('status_in_review'))}>
              <ShieldAlert className="w-4 h-4 text-blue-500" /> {t('status_in_review')}
            </Button>
            <Button className="h-10 text-[10px] font-black gap-2 bg-green-600 hover:bg-green-700 border-none shadow-lg shadow-green-500/20 text-white rounded-md" onClick={() => handleStatusChange('SOLVED', t('status_solved'))}>
              <CheckCircle2 className="w-4 h-4" /> {t('status_solved')}
            </Button>
          </div>
        )}
      </div>

      {isDeleted && (
        <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-md flex items-center gap-3 text-red-600 animate-pulse">
           <Trash2 className="w-5 h-5 shrink-0" />
           <p className="text-xs font-black">
              {isRtl 
                ? 'تنبيه: قام العميل بحذف هذا البلاغ من واجهته. السجل للقراءة فقط لأغراض الرقابة.' 
                : 'Alert: Customer has deleted this complaint from their view. Record is read-only for audit purposes.'}
           </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Customer Profile & Staff Lifecycle */}
        <div className="lg:col-span-4 flex flex-col gap-6">
           {/* 1. Customer Card */}
           <Card className="border-none shadow-sm overflow-hidden bg-card rounded-md border-t-2 border-primary/20">
              <CardHeader className="bg-muted/30 pb-3 border-b border-border/50">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-foreground">
                  <User className="w-4 h-4 text-primary" /> {t('customer')}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 flex flex-col gap-5">
                 <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-premium-gradient flex items-center justify-center text-white font-black text-2xl shadow-lg">
                      {complaint.customerName.charAt(0)}
                    </div>
                    <div className="flex flex-col">
                       <span className="text-sm font-black text-foreground">{complaint.customerName}</span>
                       <span className="text-[11px] text-muted-foreground font-bold ltr opacity-70">{complaint.customerPhone}</span>
                    </div>
                 </div>
                 
                 <div className="space-y-4 pt-2">
                    <div className="flex justify-between items-center p-3 bg-muted/20 rounded-lg border border-border/30">
                       <span className="text-[9px] font-black text-muted-foreground uppercase">{t('entry_channel_label')}</span>
                       <Badge className="bg-primary/10 text-primary border-none text-[10px] font-black uppercase px-2.5 py-1">
                          {t(`channel_${complaint.entryChannel?.toLowerCase()}` as any) || (isRtl ? 'تطبيق الجوال' : 'Mobile App')}
                       </Badge>
                    </div>

                    <div className="space-y-3">
                       <div className="flex items-center justify-between px-1">
                          <span className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-2">
                             <ImageIcon className="w-3.5 h-3.5" /> {t('attachments')}
                          </span>
                          <span className="text-[9px] font-bold text-muted-foreground">{(complaint as any).attachments?.length || 0} ملف</span>
                       </div>
                       
                       {(complaint as any).attachments && (complaint as any).attachments.length > 0 ? (
                         <div className="grid grid-cols-2 gap-2">
                            {(complaint as any).attachments.map((base64: string, i: number) => (
                              <div key={i} className="relative aspect-square rounded-md border border-border/50 bg-muted overflow-hidden group cursor-pointer">
                                 <img src={base64} alt="attachment" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                              </div>
                            ))}
                         </div>
                       ) : (
                         <div className="p-8 text-center bg-muted/10 rounded-lg border-2 border-dashed border-border/50 opacity-40">
                            <ImageIcon className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                            <p className="text-[9px] font-bold uppercase">{isRtl ? 'لا توجد مرفقات' : 'No attachments'}</p>
                         </div>
                       )}
                    </div>
                 </div>
              </CardContent>
           </Card>

           {/* 2. Staff Lifecycle Tracking Card */}
           <Card className="border-none shadow-sm overflow-hidden bg-card rounded-md border-t-2 border-orange-500/20">
              <CardHeader className="bg-muted/30 pb-3 border-b border-border/50">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-foreground">
                  <UserCheck className="w-4 h-4 text-orange-500" /> {isRtl ? 'مسار معالجة الموظفين' : 'Staff Processing Path'}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-5">
                 <div className="flex flex-col gap-6 relative">
                    {/* Visual Vertical Line */}
                    <div className={cn("absolute top-2 w-0.5 h-[calc(100%-16px)] bg-border/50", isRtl ? "right-4" : "left-4")} />

                    {/* Step 1: Received */}
                    <div className="flex items-start gap-4 relative z-10">
                       <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center border-2 border-background shadow-sm shrink-0">
                          <UserPlus className="w-3.5 h-3.5 text-primary" />
                       </div>
                       <div className="flex flex-col gap-0.5">
                          <span className="text-[10px] font-black text-muted-foreground uppercase">{isRtl ? 'الاستقبال والمراجعة' : 'Received By'}</span>
                          <span className="text-xs font-black">{lifecycle.receiver?.actorName || (isRtl ? 'بانتظار الاستلام' : 'Pending')}</span>
                          {lifecycle.receiver && <span className="text-[9px] text-muted-foreground font-mono">{format(lifecycle.receiver.createdAt.toDate(), 'yyyy-MM-dd HH:mm')}</span>}
                       </div>
                    </div>

                    {/* Step 2: Transferred (If any) */}
                    {lifecycle.transfers.length > 0 && lifecycle.transfers.map((tEvent, idx) => (
                      <div key={tEvent.id} className="flex items-start gap-4 relative z-10">
                        <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center border-2 border-background shadow-sm shrink-0">
                           <ArrowRightLeft className="w-3.5 h-3.5 text-orange-600" />
                        </div>
                        <div className="flex flex-col gap-0.5">
                           <span className="text-[10px] font-black text-orange-600 uppercase">{isRtl ? `عملية تحويل #${idx + 1}` : `Transfer #${idx + 1}`}</span>
                           <span className="text-xs font-black">{tEvent.actorName}</span>
                           <span className="text-[9px] text-muted-foreground leading-relaxed italic">{isRtl ? tEvent.descriptionAr : tEvent.descriptionEn}</span>
                        </div>
                      </div>
                    ))}

                    {/* Step 3: Solved */}
                    <div className="flex items-start gap-4 relative z-10">
                       <div className={cn("w-8 h-8 rounded-full flex items-center justify-center border-2 border-background shadow-sm shrink-0", lifecycle.solver ? "bg-green-500/10" : "bg-muted")}>
                          <CheckCircle2 className={cn("w-3.5 h-3.5", lifecycle.solver ? "text-green-600" : "text-muted-foreground")} />
                       </div>
                       <div className="flex flex-col gap-0.5">
                          <span className="text-[10px] font-black text-muted-foreground uppercase">{isRtl ? 'حل وإغلاق المشكلة' : 'Solved By'}</span>
                          <span className="text-xs font-black">{lifecycle.solver?.actorName || (isRtl ? 'قيد المعالجة' : 'In Progress')}</span>
                          {lifecycle.solver && <span className="text-[9px] text-muted-foreground font-mono">{format(lifecycle.solver.createdAt.toDate(), 'yyyy-MM-dd HH:mm')}</span>}
                       </div>
                    </div>
                 </div>
              </CardContent>
           </Card>
        </div>

        {/* Right Column: Activity Stream */}
        <div className="lg:col-span-8 flex flex-col h-[850px] bg-card rounded-md shadow-sm border border-border/50 overflow-hidden">
           <div className="p-4 border-b bg-muted/10 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                 <MessageSquare className="w-5 h-5 text-primary" />
                 <h2 className="text-sm font-black uppercase tracking-widest">{isRtl ? 'تفاصيل المشكلة والنشاط' : 'Issue Details & Activity'}</h2>
              </div>
              <Badge variant="outline" className="bg-primary/5 text-primary border-none text-[9px] font-black px-3 uppercase">
                {isRtl ? 'سجل زمني موحد' : 'Unified Timeline'}
              </Badge>
           </div>

           <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-muted/5 custom-scrollbar flex flex-col">
              {/* Original Submission Entry */}
              <div className="flex flex-col gap-4 animate-in slide-in-from-top-4 duration-700">
                 <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-border/50" />
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{isRtl ? 'وصف المشكلة الأصلي' : 'Original Description'}</span>
                    <div className="h-px flex-1 bg-border/50" />
                 </div>
                 
                 <Card className="border-2 border-primary/10 shadow-lg bg-card/50 backdrop-blur-sm overflow-hidden">
                    <CardHeader className="bg-primary/5 p-4 border-b border-primary/5">
                       <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                          <FileText className="w-4 h-4 text-primary" /> {isRtl ? 'تفاصيل البيانات الفنية' : 'Description & Technical Info'}
                       </CardTitle>
                    </CardHeader>
                    <CardContent className="p-5 space-y-6">
                       <div className="space-y-1.5">
                          <p className="text-sm font-medium leading-relaxed text-foreground bg-muted/20 p-4 rounded-lg border border-border/40 whitespace-pre-wrap">
                             {complaint.description}
                          </p>
                       </div>

                       {Object.keys(complaint.dynamicFields || {}).length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                             {Object.entries(complaint.dynamicFields).map(([key, val]) => (
                               <div key={key} className="flex justify-between items-center p-3 bg-muted/30 rounded-lg border border-border/20 transition-all hover:bg-muted/50 group">
                                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-tighter group-hover:text-primary transition-colors">{t(key as any) || key}</span>
                                  <span className="text-[11px] font-black text-foreground font-mono">{String(val)}</span>
                               </div>
                             ))}
                          </div>
                       )}
                    </CardContent>
                 </Card>
              </div>

              {/* Chat Timeline Events */}
              {events?.filter(e => e.type !== 'CREATE').map((event) => {
                const isSystemEvent = event.type === 'STATUS_CHANGE' || event.type === 'TRANSFER';
                const isInternal = event.type === 'INTERNAL_NOTE';
                const isCustomer = event.actorType === 'CUSTOMER';
                const isAI = event.actorType === 'AI';

                if (isSystemEvent) {
                  return (
                    <div key={event.id} className="flex justify-center items-center py-2 animate-in fade-in zoom-in-95 duration-300">
                       <div className="bg-muted/40 border border-border/50 px-5 py-2 rounded-full flex items-center gap-3 shadow-sm hover:shadow-md transition-all">
                          <div className={cn("w-2 h-2 rounded-full", event.type === 'TRANSFER' ? "bg-orange-500 animate-pulse" : "bg-green-500")} />
                          <span className="text-[10px] font-black text-muted-foreground uppercase">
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
                       isInternal ? "bg-orange-50/80 dark:bg-orange-950/10 border-orange-200/50 text-orange-900 dark:text-orange-400 italic" : 
                       isCustomer ? "bg-primary text-white border-primary shadow-md" : 
                       isAI ? "bg-blue-50/50 dark:bg-blue-950/10 border-blue-100/50 text-blue-900 dark:text-blue-400" :
                       "bg-card border-border/50 text-foreground"
                     )}>
                        {isInternal && <div className="flex items-center gap-2 mb-2 pb-2 border-b border-orange-200/30 text-[9px] font-black uppercase not-italic"><Lock className="w-3.5 h-3.5" /> {isRtl ? 'ملاحظة داخلية سرية' : 'Internal Note'}</div>}
                        
                        <div className="markdown-body">
                           <ReactMarkdown remarkPlugins={[remarkGfm]}>
                             {isRtl ? event.descriptionAr : event.descriptionEn}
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
           </div>

           {/* Reply Bar */}
           <div className="p-4 border-t bg-card shrink-0">
              <div className="flex flex-col gap-3">
                 <div className="flex items-center gap-2 bg-muted/40 p-1 rounded-md w-fit shadow-inner">
                    <button 
                      onClick={() => setIsInternalMode(false)}
                      disabled={isDeleted}
                      className={cn("text-[9px] font-black px-5 py-2 rounded-md transition-all uppercase tracking-widest flex items-center gap-2", !isInternalMode ? "bg-primary text-white shadow-md" : "text-muted-foreground hover:bg-muted/50", isDeleted && "opacity-50 cursor-not-allowed")}
                    ><MessageSquare className="w-3.5 h-3.5" /> {isRtl ? 'رد للعميل' : 'Public Reply'}</button>
                    <button 
                      onClick={() => setIsInternalMode(true)}
                      className={cn("text-[9px] font-black px-5 py-2 rounded-md transition-all uppercase tracking-widest flex items-center gap-2", isInternalMode ? "bg-orange-600 text-white shadow-md" : "text-muted-foreground hover:bg-muted/50")}
                    ><Lock className="w-3.5 h-3.5" /> {isRtl ? 'ملاحظة للموظفين' : 'Staff Note'}</button>
                 </div>

                 <div className="flex gap-3">
                    <div className={cn(
                      "flex-1 flex gap-2 p-2 border rounded-xl transition-all items-center shadow-inner",
                      isInternalMode ? "bg-orange-500/5 border-orange-500/20 ring-orange-500/5 focus-within:ring-4" : "bg-muted/10 border-border focus-within:ring-4 focus-within:ring-primary/5 focus-within:border-primary/40",
                      isDeleted && !isInternalMode && "opacity-50 pointer-events-none"
                    )}>
                       <Input 
                          className="border-none shadow-none focus-visible:ring-0 text-sm font-bold bg-transparent placeholder:text-muted-foreground/30" 
                          placeholder={isInternalMode ? (isRtl ? "اكتب ملاحظة داخلية لطاقم العمل..." : "Type internal staff note...") : (isRtl ? "اكتب ردك المباشر للعميل هنا..." : "Type direct reply to customer...")}
                          value={msgInput}
                          onChange={(e) => setMsgInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                          disabled={isDeleted && !isInternalMode}
                       />
                       <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg hover:bg-muted shrink-0 transition-colors"><Paperclip className="w-4.5 h-4.5" /></Button>
                    </div>
                    <Button 
                      className={cn(
                        "w-14 h-14 rounded-xl shadow-xl transition-all active:scale-95 shrink-0 border-none", 
                        isInternalMode ? "bg-orange-600 hover:bg-orange-700 shadow-orange-500/20" : "bg-premium-gradient shadow-primary/20",
                        isDeleted && !isInternalMode && "opacity-50 pointer-events-none"
                      )}
                      onClick={handleSendMessage}
                      disabled={!msgInput.trim() || (isDeleted && !isInternalMode)}
                    >
                       <Send className={cn("w-6 h-6 text-white", isRtl ? "-rotate-[135deg]" : "rotate-45")} />
                    </Button>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
