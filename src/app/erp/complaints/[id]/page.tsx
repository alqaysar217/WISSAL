
'use client';

import { useState, useEffect } from 'react';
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
  UserCog,
  Trash2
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

export default function ComplaintDetails() {
  const router = useRouter();
  const params = useParams();
  const complaintId = params.id as string;
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  const [msgInput, setMsgInput] = useState('');
  const [isInternalMode, setIsInternalMode] = useState(false);

  // 1. جلب بيانات البلاغ
  const complaintRef = useMemoFirebase(() => 
    (complaintId && user) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  // 2. جلب كافة أحداث الشكوى
  const eventsQuery = useMemoFirebase(() => 
    (complaintId && user) ? query(collection(firestore, 'complaints', complaintId, 'events'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId, user]);
  const { data: events, isLoading: isEventsLoading } = useCollection<ComplaintEvent>(eventsQuery);

  const isDeleted = complaint?.status === 'DELETED_BY_CUSTOMER';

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

      // إرسال تنبيه للعميل إذا كانت الرسالة عامة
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
    });

    // إرسال تنبيه للعميل بتحديث الحالة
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
  };

  if (isCompLoading) return <div className="flex items-center justify-center h-screen bg-background"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;
  if (!complaint) return <div className="p-8 text-center bg-background min-h-screen font-bold">{t('not_found' as any)}</div>;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500 max-w-[1600px] mx-auto pb-8">
      {/* Header Area */}
      <div className="flex justify-between items-center bg-card p-4 rounded-md shadow-sm border-t-4 border-primary sticky top-0 z-30 transition-all">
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
                  {t(complaint.status.toLowerCase() as any)}
                </Badge>
             </div>
             <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-70">
                {isRtl ? 'القسم الحالي:' : 'Current Dept:'} {t(complaint.categoryId as any)}
             </p>
          </div>
        </div>
        {!isDeleted && (
          <div className="flex gap-2">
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
        <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-md flex items-center gap-3 text-red-600">
           <Trash2 className="w-5 h-5 shrink-0" />
           <p className="text-xs font-black">
              {isRtl 
                ? 'تم حذف هذا البلاغ من قبل العميل. يمكنك الاطلاع على السجل ولكن لا يمكن إرسال رسائل أو تغيير الحالة.' 
                : 'This complaint was deleted by the customer. You can view the history but cannot send messages or change status.'}
           </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Info */}
        <div className="lg:col-span-4 flex flex-col gap-6">
           <Card className="border-none shadow-sm overflow-hidden bg-card rounded-md border-t-2 border-primary/20">
              <CardHeader className="bg-muted/30 pb-3 border-b border-border/50">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-foreground">
                  <User className="w-4 h-4 text-primary" /> {t('customer')}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 flex flex-col gap-4">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-md bg-premium-gradient flex items-center justify-center text-white font-black text-xl shadow-lg">
                      {complaint.customerName.charAt(0)}
                    </div>
                    <div className="flex flex-col">
                       <span className="text-sm font-black text-foreground">{complaint.customerName}</span>
                       <span className="text-[11px] text-muted-foreground font-bold ltr opacity-70">{complaint.customerPhone}</span>
                    </div>
                 </div>
                 <div className="pt-2 space-y-3">
                    <div className="flex justify-between items-center text-[10px] border-b pb-2">
                       <span className="text-muted-foreground font-bold uppercase">{t('entry_channel_label')}</span>
                       <span className="font-black text-primary flex items-center gap-1.5">
                          <Smartphone className="w-3 h-3" /> {t('channel_app')}
                       </span>
                    </div>
                    <div className="flex flex-col gap-1">
                       <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{t('problem_description')}</span>
                       <p className="text-xs leading-relaxed text-foreground/80 bg-primary/5 p-3 rounded-md border border-primary/10 font-medium">
                         {complaint.description}
                       </p>
                    </div>
                 </div>
              </CardContent>
           </Card>

           <Card className="border-none shadow-sm overflow-hidden bg-card rounded-md border-t-2 border-primary/20">
              <CardHeader className="pb-3 border-b bg-muted/30 border-border/50">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-foreground">
                  <FileText className="w-4 h-4 text-primary" /> {isRtl ? 'المعلومات الفنية' : 'Technical Info'}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                 {Object.entries(complaint.dynamicFields || {}).map(([key, value]) => (
                   <div key={key} className="flex flex-col gap-1 border-b border-border/50 pb-2 last:border-0 last:pb-0">
                      <span className="text-[9px] text-muted-foreground font-black uppercase tracking-wider">{t(key as any)}</span>
                      <span className="text-xs font-bold text-foreground">{String(value)}</span>
                   </div>
                 ))}
                 
                 {(complaint as any).attachments && (complaint as any).attachments.length > 0 && (
                    <div className="pt-2 space-y-3">
                       <span className="text-[9px] font-black text-primary uppercase tracking-widest flex items-center gap-2">
                          <ImageIcon className="w-3.5 h-3.5" /> {t('attachments')}
                       </span>
                       <div className="grid grid-cols-2 gap-2">
                          {(complaint as any).attachments.map((base64: string, i: number) => (
                            <img key={i} src={base64} alt="attachment" className="rounded-md border border-border/50 bg-muted aspect-square object-cover" />
                          ))}
                       </div>
                    </div>
                 )}
              </CardContent>
           </Card>
        </div>

        {/* Right Column: Chat Stream */}
        <div className="lg:col-span-8 flex flex-col h-[750px] bg-card rounded-md shadow-sm border border-border/50 overflow-hidden">
           <div className="p-4 border-b bg-muted/10 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                 <MessageSquare className="w-5 h-5 text-primary" />
                 <h2 className="text-sm font-black uppercase tracking-widest">{isRtl ? 'النشاط العملياتي والمحادثة' : 'Activity & Chat Stream'}</h2>
              </div>
              <div className="flex items-center gap-2">
                 <Badge variant="outline" className="bg-primary/5 text-primary border-none text-[9px] font-black px-3 uppercase tracking-tighter">
                   {isRtl ? 'عرض سجل كامل' : 'Full History View'}
                 </Badge>
              </div>
           </div>

           <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-muted/5 custom-scrollbar flex flex-col">
              {events?.map((event) => {
                const isSystemEvent = event.type === 'STATUS_CHANGE' || event.type === 'CREATE';
                const isInternal = event.type === 'INTERNAL_NOTE';
                const isCustomer = event.actorType === 'CUSTOMER';
                const isAI = event.actorType === 'AI';

                if (isSystemEvent) {
                  return (
                    <div key={event.id} className="flex justify-center items-center py-2 animate-in fade-in zoom-in-95 duration-300">
                       <div className="bg-muted/40 border border-border/50 px-4 py-1.5 rounded-full flex items-center gap-3 shadow-sm transition-all hover:bg-muted/60">
                          <div className={cn("w-2 h-2 rounded-full", event.type === 'CREATE' ? "bg-purple-500" : "bg-green-500")} />
                          <span className="text-[10px] font-bold text-muted-foreground uppercase">
                             {isRtl ? event.descriptionAr : event.descriptionEn} • {event.actorName} • {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm') : '...'}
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
                       "p-4 rounded-md text-[13px] leading-relaxed shadow-sm border transition-all",
                       isInternal ? "bg-orange-50/80 dark:bg-orange-950/10 border-orange-200/50 text-orange-900 dark:text-orange-400 italic" : 
                       isCustomer ? "bg-primary text-white border-primary shadow-md" : 
                       isAI ? "bg-blue-50/50 dark:bg-blue-950/10 border-blue-100/50 text-blue-900 dark:text-blue-400" :
                       "bg-card border-border/50 text-foreground"
                     )}>
                        {isInternal && <div className="flex items-center gap-2 mb-2 pb-2 border-b border-orange-200/30 text-[9px] font-black uppercase not-italic"><Lock className="w-3 h-3" /> {isRtl ? 'ملاحظة داخلية سرية' : 'Private Internal Note'}</div>}
                        
                        <div className="markdown-body">
                           <ReactMarkdown remarkPlugins={[remarkGfm]}>
                             {isRtl ? event.descriptionAr : event.descriptionEn}
                           </ReactMarkdown>
                        </div>
                        
                        {(event as any).attachments && (event as any).attachments.length > 0 && (
                          <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-current/10">
                            {(event as any).attachments.map((b64: string, idx: number) => (
                              <img key={idx} src={b64} alt="attachment" className="rounded-md w-full aspect-square object-cover" />
                            ))}
                          </div>
                        )}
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

           <div className="p-4 border-t bg-card shrink-0">
              <div className="flex flex-col gap-3">
                 <div className="flex items-center gap-2 bg-muted/40 p-1 rounded-md w-fit">
                    <button 
                      onClick={() => setIsInternalMode(false)}
                      disabled={isDeleted}
                      className={cn("text-[9px] font-black px-4 py-2 rounded-md transition-all uppercase tracking-widest flex items-center gap-2", !isInternalMode ? "bg-primary text-white shadow-md" : "text-muted-foreground hover:bg-muted/50", isDeleted && "opacity-50 cursor-not-allowed")}
                    ><MessageSquare className="w-3 h-3" /> {isRtl ? 'رسالة للعميل' : 'Public Message'}</button>
                    <button 
                      onClick={() => setIsInternalMode(true)}
                      className={cn("text-[9px] font-black px-4 py-2 rounded-md transition-all uppercase tracking-widest flex items-center gap-2", isInternalMode ? "bg-orange-600 text-white shadow-md" : "text-muted-foreground hover:bg-muted/50")}
                    ><Lock className="w-3 h-3" /> {isRtl ? 'ملاحظة داخلية' : 'Internal Note'}</button>
                 </div>

                 <div className="flex gap-3">
                    <div className={cn(
                      "flex-1 flex gap-2 p-2 border rounded-md transition-all items-center shadow-inner",
                      isInternalMode ? "bg-orange-500/5 border-orange-500/20 ring-orange-500/5 focus-within:ring-4" : "bg-muted/10 border-border focus-within:ring-4 focus-within:ring-primary/5 focus-within:border-primary/40",
                      isDeleted && !isInternalMode && "opacity-50 pointer-events-none"
                    )}>
                       <Input 
                          className="border-none shadow-none focus-visible:ring-0 text-sm font-bold bg-transparent placeholder:text-muted-foreground/30" 
                          placeholder={isInternalMode ? (isRtl ? "اكتب ملاحظة داخلية سرية للموظفين..." : "Type internal confidential note...") : (isRtl ? "اكتب رسالة ستظهر للعميل في تطبيقه..." : "Type message for the customer...")}
                          value={msgInput}
                          onChange={(e) => setMsgInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                          disabled={isDeleted && !isInternalMode}
                       />
                       <Button variant="ghost" size="icon" className="h-9 w-9 rounded-md hover:bg-muted shrink-0"><Paperclip className="w-4 h-4" /></Button>
                    </div>
                    <Button 
                      className={cn(
                        "w-14 h-14 rounded-md shadow-xl transition-all active:scale-95 shrink-0 border-none", 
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
