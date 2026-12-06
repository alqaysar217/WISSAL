
'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, serverTimestamp, addDoc, updateDoc } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { 
  ArrowRight, 
  MessageSquare, 
  Send,
  Loader2,
  AlertCircle,
  ArrowLeft,
  MoreVertical,
  Trash2,
  Paperclip,
  X,
  XCircle,
  ImageIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Complaint, ComplaintEvent } from '@/lib/types/wissal';
import { format } from 'date-fns';
import { useCustomer } from '@/context/customer-context';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from '@/hooks/use-toast';
import { compressImage } from '@/lib/image-utils';

export default function ComplaintDetail() {
  const router = useRouter();
  const params = useParams();
  const complaintId = params.id as string;
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang } = useCustomer();
  const isRtl = lang === 'ar';
  const { toast } = useToast();

  const [mounted, setMounted] = useState(false);
  const [msgInput, setMsgInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [replyAttachments, setReplyAttachments] = useState<{ id: string, file: File, preview: string, base64: string }[]>([]);
  const replyFileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const replyInputRef = useRef<HTMLInputElement>(null);
  
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const complaintRef = useMemoFirebase(() => 
    (complaintId && user) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  const eventsQuery = useMemoFirebase(() => 
    (complaintId && user) ? query(collection(firestore, 'complaints', complaintId, 'events'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId, user]);
  const { data: events } = useCollection<ComplaintEvent>(eventsQuery);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [events]);

  const handleReplyFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (replyAttachments.length + files.length > 6) {
      toast({
        variant: "destructive",
        title: isRtl ? "تجاوز الحد المسموح" : "Limit Exceeded",
        description: isRtl ? "يمكنك إرسال 6 صور كحد أقصى في الرد الواحد." : "Maximum 6 images per reply.",
      });
      return;
    }

    const newAttachments = await Promise.all(files.map(async file => {
      const base64 = await compressImage(file);
      return {
        id: Math.random().toString(36).substr(2, 9),
        file,
        preview: file.type.startsWith('image/') ? base64 : '',
        base64
      };
    }));
    setReplyAttachments(prev => [...prev, ...newAttachments]);
  };

  const removeReplyAttachment = (id: string) => {
    setReplyAttachments(prev => prev.filter(a => a.id !== id));
  };

  const handleSend = async () => {
    if ((!msgInput.trim() && replyAttachments.length === 0) || !user || !complaintId || !firestore || !complaint) return;
    
    setIsSending(true);
    const base64List = replyAttachments.map(a => a.base64);
    
    const eventData = {
      type: 'MESSAGE',
      actorId: user.uid,
      actorName: user.displayName || (isRtl ? 'أنت' : 'You'),
      actorType: 'CUSTOMER',
      descriptionAr: msgInput,
      descriptionEn: msgInput,
      attachments: base64List,
      createdAt: serverTimestamp(),
    };

    addDocumentNonBlocking(collection(firestore, 'complaints', complaintId, 'events'), eventData);
    
    // إخطار خدمة العملاء والكول سنتر برد العميل
    const targetDepts = ['customer_service', 'call_center'];
    for (const dept of targetDepts) {
      await addDoc(collection(firestore, 'notifications'), {
        targetDepartment: dept,
        titleAr: `رد جديد من العميل: ${complaint.referenceNumber}`,
        titleEn: `New Customer Reply: ${complaint.referenceNumber}`,
        bodyAr: `قام العميل ${complaint.customerName} بإضافة رد جديد على البلاغ لمراجعته.`,
        bodyEn: `Customer ${complaint.customerName} has added a new reply to the complaint.`,
        type: 'MESSAGE',
        complaintId: complaintId,
        isRead: false,
        createdAt: serverTimestamp()
      });
    }

    setMsgInput('');
    setReplyAttachments([]);
    setIsSending(false);
    
    if (replyInputRef.current) replyInputRef.current.focus();
  };

  const handleCancelComplaint = async () => {
    if (!complaintRef || !user || !firestore) return;
    setIsCanceling(true);

    try {
      await updateDoc(complaintRef, { status: 'CANCELLED', updatedAt: serverTimestamp() });

      await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
        type: 'STATUS_CHANGE',
        actorId: user.uid,
        actorName: user.displayName || (isRtl ? 'أنت' : 'You'),
        actorType: 'CUSTOMER',
        descriptionAr: 'تم إلغاء البلاغ بواسطة العميل',
        descriptionEn: 'Complaint cancelled by customer',
        createdAt: serverTimestamp(),
      });

      // تنبيه خدمة العملاء بالإلغاء
      const targetDepts = ['customer_service', 'call_center'];
      for (const dept of targetDepts) {
        await addDoc(collection(firestore, 'notifications'), {
          targetDepartment: dept,
          titleAr: `إلغاء بلاغ: ${complaint?.referenceNumber}`,
          titleEn: `Ticket Cancelled: ${complaint?.referenceNumber}`,
          bodyAr: `قام العميل بإلغاء البلاغ من جانبه، يرجى إيقاف المعالجة.`,
          bodyEn: `Customer has cancelled the ticket. Please stop processing.`,
          type: 'STATUS',
          complaintId: complaintId,
          isRead: false,
          createdAt: serverTimestamp()
        });
      }

      toast({ 
        variant: "success",
        title: isRtl ? "تم الإلغاء" : "Cancelled",
        description: isRtl ? "تم إلغاء البلاغ بنجاح" : "Complaint cancelled successfully"
      });
    } catch (e) {
      toast({
        variant: "destructive",
        title: isRtl ? "خطأ" : "Error",
        description: isRtl ? "فشل إلغاء البلاغ" : "Failed to cancel complaint"
      });
    } finally {
      setIsCanceling(false);
      setIsCancelDialogOpen(false);
    }
  };

  const handleDeleteComplaint = async () => {
    if (!complaintRef || !user || !firestore) return;
    setIsDeleting(true);

    try {
      await updateDoc(complaintRef, { 
        status: 'DELETED_BY_CUSTOMER', 
        updatedAt: serverTimestamp() 
      });

      await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
        type: 'STATUS_CHANGE',
        actorId: user.uid,
        actorName: user.displayName || (isRtl ? 'أنت' : 'You'),
        actorType: 'CUSTOMER',
        descriptionAr: 'قام العميل بحذف البلاغ من واجهته',
        descriptionEn: 'Customer deleted the complaint from their view',
        createdAt: serverTimestamp(),
      });

      toast({ 
        variant: "success",
        title: isRtl ? "تم الحفظ" : "Deleted",
        description: isRtl ? "تم إخفاء البلاغ من قائمتك بنجاح" : "Complaint hidden from your list successfully"
      });
      router.push('/customer/complaints');
    } catch (e) {
      toast({
        variant: "destructive",
        title: isRtl ? "خطأ" : "Error",
        description: isRtl ? "فشل تنفيذ العملية" : "Failed to delete complaint"
      });
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  const getStatusLabel = (status: string) => {
    return t(`status_${status.toLowerCase()}` as any) || status;
  };

  if (!mounted || isCompLoading) return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 opacity-50 bg-background transition-colors">
       <Loader2 className="w-8 h-8 animate-spin text-primary" />
       <p className="text-xs font-bold uppercase tracking-widest">{t('loading')}</p>
    </div>
  );

  if (!complaint || complaint.status === 'DELETED_BY_CUSTOMER') return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-8 text-center bg-background transition-colors">
      <AlertCircle className="w-12 h-12 text-muted-foreground/30" />
      <p className="font-bold text-sm">{t('no_results_found')}</p>
      <Button variant="outline" onClick={() => router.push('/customer/complaints')} className="rounded-md font-bold">
        {isRtl ? 'العودة لقائمة البلاغات' : 'Go to Complaints'}
      </Button>
    </div>
  );

  return (
    <div className="flex flex-col min-h-full bg-background animate-in fade-in duration-500 transition-colors pb-32">
      <div className="sticky top-0 z-40 bg-background/80 dark:bg-card/80 backdrop-blur-md border-b p-4 flex items-center justify-between transition-colors">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-md hover:bg-primary/5">
             {isRtl ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
          </Button>
          <div className={cn("flex flex-col", isRtl ? "text-right" : "text-left")}>
             <div className="flex items-center gap-2">
                <span className="text-sm font-black text-primary uppercase tracking-tight">{complaint.referenceNumber}</span>
                <Badge variant="outline" className="text-[9px] font-black border-none bg-primary/5 text-primary uppercase rounded-md">
                   {getStatusLabel(complaint.status)}
                </Badge>
             </div>
             <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">
                {t('submitted_on')}: {complaint.createdAt ? format(complaint.createdAt.toDate(), 'yyyy-MM-dd') : '...'}
             </span>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:bg-primary/5 rounded-md">
              <MoreVertical className="w-5 h-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-56 font-bold rounded-md border-primary/5 shadow-2xl p-1">
            {complaint.status !== 'CANCELLED' && complaint.status !== 'CLOSED' && (
              <DropdownMenuItem 
                onClick={() => setIsCancelDialogOpen(true)}
                className="gap-2 py-3 cursor-pointer text-xs font-bold rounded-md text-orange-600 hover:bg-orange-50"
              >
                <XCircle className="w-4 h-4" /> {t('cancel_complaint')}
              </DropdownMenuItem>
            )}

            <DropdownMenuItem 
              onClick={() => setIsDeleteDialogOpen(true)}
              className="gap-2 py-3 cursor-pointer text-xs font-bold rounded-md text-destructive hover:bg-destructive/5"
            >
              <Trash2 className="w-4 h-4" /> {t('delete_complaint')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="p-4 flex flex-col gap-6">
        <Card className="border-none shadow-sm bg-card/80 backdrop-blur-sm rounded-xl overflow-hidden border border-primary/5 transition-colors">
           <CardHeader className="bg-muted/10 p-3 border-b border-border/50">
              <CardTitle className={cn("text-[10px] font-black uppercase tracking-widest flex items-center gap-2", isRtl ? "flex-row" : "flex-row-reverse")}>
                 <AlertCircle className="w-4 h-4 text-primary" /> 
                 {t('complaint_details')}
              </CardTitle>
           </CardHeader>
           <CardContent className="p-4 space-y-4">
              <div className={cn("space-y-1", isRtl ? "text-right" : "text-left")}>
                 <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">
                    {t('problem_description')}
                 </span>
                 <p className="text-[13px] leading-relaxed font-medium text-foreground/80">{complaint.description}</p>
              </div>

              {/* المرفقات الأصلية للبلاغ */}
              {complaint.attachments && complaint.attachments.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-dashed border-border/50">
                  <span className="text-[9px] font-black text-primary uppercase tracking-widest flex items-center gap-2">
                    <ImageIcon className="w-3.5 h-3.5" /> {t('attachments_label')}
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {complaint.attachments.map((att: string, idx: number) => (
                      <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-border shadow-sm bg-muted/30">
                        <img src={att} alt="attachment" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {Object.keys(complaint.dynamicFields || {}).length > 0 && (
                <div className="pt-2 border-t border-dashed border-border/50 space-y-3">
                   <p className={cn("text-[9px] font-black text-primary uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>
                      {t('technical_info')}
                   </p>
                   <div className="grid grid-cols-1 gap-2">
                      {Object.entries(complaint.dynamicFields).map(([key, val]) => (
                        <div key={key} className={cn("flex justify-between items-center p-2.5 bg-muted/20 dark:bg-muted/5 rounded-lg border border-border/30", !isRtl && "flex-row-reverse")}>
                           <span className="text-[10px] font-bold opacity-60 uppercase tracking-tighter">{t(key as any) || key}</span>
                           <span className="text-[11px] font-black text-foreground">{String(val)}</span>
                        </div>
                      ))}
                   </div>
                </div>
              )}
           </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
           <h3 className={cn("text-[10px] font-black uppercase flex items-center gap-2 px-1 tracking-widest text-foreground", isRtl ? "flex-row" : "flex-row-reverse")}>
              <MessageSquare className="w-4 h-4 text-primary" /> {t('timeline_chat')}
           </h3>
           
           <div className="flex flex-col gap-6">
              {events?.filter(e => e.type !== 'INTERNAL_NOTE').map(event => {
                const isMe = event.actorType === 'CUSTOMER';
                const isSystem = event.type === 'STATUS_CHANGE' || event.type === 'CREATE' || event.type === 'TRANSFER';

                if (isSystem) {
                  return (
                    <div key={event.id} className="flex justify-center py-1">
                      <div className="bg-muted/30 px-4 py-1.5 rounded-full text-[10px] font-bold text-muted-foreground uppercase tracking-tighter border border-border/50">
                        {isRtl ? event.descriptionAr : event.descriptionEn} • {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm') : '...'}
                      </div>
                    </div>
                  );
                }
                
                return (
                  <div key={event.id} className={cn(
                    "flex flex-col gap-1.5 max-w-[88%] transition-all",
                    isMe ? (isRtl ? "mr-auto items-end" : "ml-auto items-end") : (isRtl ? "ml-auto items-start" : "mr-auto items-start")
                  )}>
                     <div className={cn(
                       "p-4 rounded-2xl text-[13px] leading-relaxed shadow-sm transition-colors border",
                       isMe 
                         ? "bg-premium-gradient text-white border-transparent rounded-tr-none rtl:rounded-tr-none ltr:rounded-tl-none shadow-primary/10" 
                         : "bg-card border-primary/5 text-foreground rounded-tl-none rtl:rounded-tl-none ltr:rounded-tr-none shadow-md"
                     )}>
                        <div className="markdown-body">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {isRtl ? event.descriptionAr : event.descriptionEn}
                          </ReactMarkdown>
                        </div>
                        
                        {event.attachments && event.attachments.length > 0 && (
                          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-current/10">
                            {event.attachments.map((b64: string, idx: number) => (
                              <img key={idx} src={b64} alt="attachment" className="rounded-lg w-full aspect-square object-cover bg-black/10" />
                            ))}
                          </div>
                        )}
                     </div>
                     <div className={cn(
                       "flex items-center gap-2 px-1",
                       isRtl ? (isMe ? "flex-row-reverse" : "flex-row") : (isMe ? "flex-row" : "flex-row-reverse")
                     )}>
                        <span className={cn(
                          "text-[9px] text-muted-foreground font-bold uppercase tracking-tighter opacity-70"
                        )}>
                           {event.actorType === 'AI' ? t('wissal_ai_nav') : event.actorName} • {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm a') : '...'}
                        </span>
                     </div>
                  </div>
                );
              })}
              <div ref={scrollRef} className="h-4" />
           </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/95 dark:bg-card/95 backdrop-blur-xl border-t border-border z-[70] transition-all duration-300">
         <div className="max-w-md mx-auto space-y-3">
            {replyAttachments.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide animate-in slide-in-from-bottom-2">
                {replyAttachments.map(a => (
                  <div key={a.id} className="relative shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 border-primary/20 shadow-md bg-muted">
                    <img src={a.preview} className="w-full h-full object-cover" />
                    <button 
                      onClick={() => removeReplyAttachment(a.id)}
                      className="absolute top-1 right-1 p-1 bg-destructive text-white rounded-full shadow-lg hover:scale-110 transition-transform"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2 items-center">
              <Button 
                variant="outline" 
                size="icon" 
                className="h-12 w-12 rounded-xl border-primary/10 bg-card shrink-0 hover:bg-primary/5 active:scale-90 transition-all shadow-sm"
                onClick={() => replyFileInputRef.current?.click()}
              >
                <Paperclip className="w-5 h-5 text-primary" />
              </Button>
              <input 
                type="file" 
                ref={replyFileInputRef} 
                className="hidden" 
                accept="image/*" 
                multiple 
                onChange={handleReplyFileChange} 
              />
              
              <div className={cn(
                "flex-1 h-12 bg-muted/40 rounded-xl border border-border/50 flex items-center px-4 focus-within:border-primary focus-within:bg-card transition-all shadow-inner",
                isRtl ? "text-right" : "text-left"
              )}>
                 <input 
                   ref={replyInputRef}
                   className={cn("w-full bg-transparent outline-none text-sm font-bold placeholder:text-muted-foreground/30", isRtl ? "text-right" : "text-left")} 
                   placeholder={isRtl ? 'اكتب ردك هنا...' : 'Type your reply here...'}
                   value={msgInput}
                   onChange={(e) => setMsgInput(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                   disabled={isSending}
                 />
              </div>
              <Button 
                size="icon" 
                className="h-12 w-12 rounded-xl bg-premium-gradient shadow-lg shadow-primary/20 active:scale-95 transition-all border-none shrink-0"
                onClick={handleSend}
                disabled={(!msgInput.trim() && replyAttachments.length === 0) || isSending}
              >
                 {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className={cn("w-5 h-5", isRtl ? "-rotate-[135deg]" : "rotate-45")} />}
              </Button>
            </div>
         </div>
      </div>

      <AlertDialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <AlertDialogContent className="max-w-[300px] rounded-xl border-none border-t-4 border-orange-500 shadow-2xl p-6 flex flex-col items-center text-center bg-card backdrop-blur-xl animate-in fade-in zoom-in-95 duration-300" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center shadow-xl shadow-orange-900/10 mb-4 animate-in zoom-in duration-500">
            <XCircle className="w-8 h-8 text-white" />
          </div>
          <AlertDialogHeader className="space-y-1.5 mb-6 flex flex-col items-center">
            <AlertDialogTitle className="text-base font-black leading-tight text-foreground text-center">
              {t('confirm_cancel_title')}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[11px] font-bold leading-relaxed text-muted-foreground/70 px-1 text-center">
              {t('confirm_cancel_desc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="w-full grid grid-cols-2 gap-3">
            <AlertDialogCancel className="h-10 rounded-md font-bold text-xs border-none bg-muted hover:bg-muted/80 text-foreground transition-all">
              {t('cancel')}
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleCancelComplaint}
              disabled={isCanceling}
              className="h-10 bg-gradient-to-br from-orange-500 to-orange-700 text-white hover:opacity-90 rounded-md font-black text-xs shadow-lg shadow-orange-900/10 border-none transition-all active:scale-95"
            >
              {isCanceling ? <Loader2 className="w-4 h-4 animate-spin" /> : t('cancel_complaint')}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="max-w-[300px] rounded-xl border-none border-t-4 border-destructive shadow-2xl p-6 flex flex-col items-center text-center bg-card backdrop-blur-xl animate-in fade-in zoom-in-95 duration-300" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-destructive to-red-900 flex items-center justify-center shadow-xl shadow-red-900/10 mb-4 animate-in zoom-in duration-500">
            <Trash2 className="w-8 h-8 text-white" />
          </div>
          <AlertDialogHeader className="space-y-1.5 mb-6 flex flex-col items-center">
            <AlertDialogTitle className="text-base font-black leading-tight text-foreground text-center">
              {t('confirm_delete_title')}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[11px] font-bold leading-relaxed text-muted-foreground/70 px-1 text-center">
              {t('confirm_delete_desc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="w-full grid grid-cols-2 gap-3">
            <AlertDialogCancel className="h-10 rounded-md font-bold text-xs border-none bg-muted hover:bg-muted/80 text-foreground transition-all">
              {t('cancel')}
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteComplaint}
              disabled={isDeleting}
              className="h-10 bg-gradient-to-br from-destructive to-red-900 text-white hover:opacity-90 rounded-md font-black text-xs shadow-lg shadow-red-900/10 border-none transition-all active:scale-95"
            >
              {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : t('delete_btn')}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
