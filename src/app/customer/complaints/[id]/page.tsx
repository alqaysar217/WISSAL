'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, serverTimestamp, updateDoc, addDoc } from 'firebase/firestore';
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
  Bot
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

export default function ComplaintDetail({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = React.use(params);
  const complaintId = resolvedParams.id;
  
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
  
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const complaintRef = useMemoFirebase(() => 
    (complaintId && user && firestore) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  const eventsQuery = useMemoFirebase(() => 
    (complaintId && user && firestore) ? query(collection(firestore, 'complaints', complaintId, 'events'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId, user]);
  const { data: events } = useCollection<ComplaintEvent>(eventsQuery);

  const filteredEvents = useMemo(() => {
    if (!events) return [];
    return events.filter(e => e.type !== 'INTERNAL_NOTE');
  }, [events]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [filteredEvents]);

  const handleReplyFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (replyAttachments.length + files.length > 4) {
      toast({ variant: "destructive", title: isRtl ? "الحد الأقصى 4 صور" : "Max 4 images" });
      return;
    }
    for (const file of files) {
      try {
        const b64 = await compressImage(file);
        setReplyAttachments(prev => [...prev, {
          id: Math.random().toString(36).substr(2, 9),
          file,
          preview: b64,
          base64: b64
        }]);
      } catch (err) {
        console.error("Image processing error", err);
      }
    }
    if (replyFileInputRef.current) replyFileInputRef.current.value = '';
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

    await addDoc(collection(firestore, 'complaints', complaintId, 'events'), eventData);
    
    // إرسال إشعار للموظف المسؤول (أو قسم خدمة العملاء حصراً كما طلب العميل)
    await addDoc(collection(firestore, 'notifications'), {
      userId: complaint.assignedTo || null, // إذا كان مستلماً يصله هو فقط
      targetDepartment: complaint.assignedTo ? null : 'customer_service', // إذا لم يكن مستلماً يروح للقسم العام
      titleAr: `رد جديد من العميل: ${complaint.referenceNumber}`,
      titleEn: `New Reply from Customer: ${complaint.referenceNumber}`,
      bodyAr: msgInput.substring(0, 50) + '...',
      bodyEn: msgInput.substring(0, 50) + '...',
      type: 'MESSAGE',
      complaintId: complaintId,
      isRead: false,
      createdAt: serverTimestamp()
    });

    setMsgInput('');
    setReplyAttachments([]);
    setIsSending(false);
  };

  const handleCancelComplaint = async () => {
    if (!complaintRef) return;
    setIsCanceling(true);
    try {
      await updateDoc(complaintRef, { status: 'CANCELLED', updatedAt: serverTimestamp() });
      setIsCancelDialogOpen(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    } finally {
      setIsCanceling(false);
    }
  };

  const handleDeleteComplaint = async () => {
    if (!complaintRef) return;
    setIsDeleting(true);
    try {
      await updateDoc(complaintRef, { status: 'DELETED_BY_CUSTOMER', updatedAt: serverTimestamp() });
      router.push('/customer/complaints');
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    } finally {
      setIsDeleting(false);
    }
  };

  if (!mounted || isCompLoading) return (
    <div className="flex items-center justify-center min-h-screen opacity-50"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
  );

  if (!complaint || complaint.status === 'DELETED_BY_CUSTOMER') return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-8">
      <AlertCircle className="w-12 h-12 text-muted-foreground/30 mb-4" />
      <p className="font-bold text-sm mb-4">{t('no_results_found')}</p>
      <Button variant="outline" onClick={() => router.push('/customer/complaints')}>{isRtl ? 'العودة للقائمة' : 'Back'}</Button>
    </div>
  );

  return (
    <div className="flex flex-col min-h-full bg-background pb-32">
      <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
             {isRtl ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
          </Button>
          <div className={cn("flex flex-col", isRtl ? "text-right" : "text-left")}>
             <div className="flex items-center gap-2">
                <span className="text-sm font-black text-primary uppercase">{complaint.referenceNumber}</span>
                <Badge variant="outline" className="text-[9px] font-black border-none bg-primary/5 text-primary uppercase">
                   {t(`status_${complaint.status.toLowerCase()}` as any)}
                </Badge>
             </div>
             <span className="text-[10px] text-muted-foreground font-bold">
                {t('submitted_on')}: {complaint.createdAt ? format(complaint.createdAt.toDate(), 'yyyy-MM-dd') : '...'}
             </span>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="text-muted-foreground">
              <MoreVertical className="w-5 h-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-56 font-bold shadow-2xl">
            {complaint.status !== 'CANCELLED' && complaint.status !== 'CLOSED' && (
              <DropdownMenuItem onClick={() => setIsCancelDialogOpen(true)} className="gap-2 text-orange-600">
                <XCircle className="w-4 h-4" /> {t('cancel_complaint')}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => setIsDeleteDialogOpen(true)} className="gap-2 text-destructive">
              <Trash2 className="w-4 h-4" /> {t('delete_complaint')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="p-4 flex flex-col gap-6">
        <Card className="border-none shadow-sm bg-card rounded-xl overflow-hidden border border-primary/5">
           <CardHeader className="bg-muted/10 p-3 border-b">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                 <AlertCircle className="w-4 h-4 text-primary" /> {t('complaint_details')}
              </CardTitle>
           </CardHeader>
           <CardContent className="p-4 space-y-4">
              <div className={cn("space-y-1", isRtl ? "text-right" : "text-left")}>
                 <span className="text-[9px] font-black text-muted-foreground uppercase">{t('problem_description')}</span>
                 <p className="text-[13px] leading-relaxed font-medium text-foreground/80">{complaint.description}</p>
              </div>

              {complaint.attachments && complaint.attachments.length > 0 && (
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-dashed">
                  {complaint.attachments.map((att: string, idx: number) => (
                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-border">
                      <img src={att} alt="att" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
           </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
           <h3 className="text-[10px] font-black uppercase flex items-center gap-2 px-1 text-muted-foreground">
              <MessageSquare className="w-4 h-4 text-primary" /> {t('timeline_chat')}
           </h3>
           
           <div className="flex flex-col gap-6">
              {filteredEvents.map(event => {
                const isMe = event.actorType === 'CUSTOMER';
                const isAI = event.actorType === 'AI';
                const isSystem = event.type === 'STATUS_CHANGE' || event.type === 'CREATE' || event.type === 'TRANSFER';

                if (isSystem) {
                  return (
                    <div key={event.id} className="flex justify-center py-1">
                      <div className="bg-muted/30 px-4 py-1 rounded-full text-[10px] font-bold text-muted-foreground uppercase border">
                        {isRtl ? event.descriptionAr : event.descriptionEn} • {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm') : '...'}
                      </div>
                    </div>
                  );
                }
                
                return (
                  <div key={event.id} className={cn(
                    "flex flex-col gap-1.5 max-w-[90%]",
                    isMe ? (isRtl ? "mr-auto items-end" : "ml-auto items-end") : (isRtl ? "ml-auto items-start" : "mr-auto items-start")
                  )}>
                     <div className={cn(
                       "p-4 rounded-2xl text-[13px] leading-relaxed shadow-md border",
                       isMe ? "bg-premium-gradient text-white border-transparent" : isAI ? "bg-primary/5 border-primary/20 text-foreground" : "bg-card border-border text-foreground"
                     )}>
                        {isAI && (
                          <div className="flex items-center gap-2 mb-2 pb-1 border-b border-primary/10">
                             <Bot className="w-4 h-4 text-primary" />
                             <span className="text-[10px] font-black uppercase text-primary">{t('wissal_ai_nav')}</span>
                          </div>
                        )}
                        <div className="markdown-body">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{isRtl ? event.descriptionAr : event.descriptionEn}</ReactMarkdown>
                        </div>
                        {event.attachments && event.attachments.length > 0 && (
                          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-current/10">
                            {event.attachments.map((b64: string, idx: number) => (
                              <img key={idx} src={b64} alt="att" className="rounded-lg w-full aspect-square object-cover" />
                            ))}
                          </div>
                        )}
                     </div>
                     <span className="text-[9px] text-muted-foreground font-black uppercase px-2 opacity-60">
                        {event.createdAt ? format(event.createdAt.toDate(), 'hh:mm a') : '...'}
                     </span>
                  </div>
                );
              })}
              <div ref={scrollRef} className="h-4" />
           </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur-xl border-t z-50">
         <div className="max-w-md mx-auto space-y-3">
            {replyAttachments.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {replyAttachments.map(a => (
                  <div key={a.id} className="relative shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 border-primary/20 bg-muted">
                    <img src={a.preview} className="w-full h-full object-cover" alt="prev" />
                    <button onClick={() => removeReplyAttachment(a.id)} className="absolute top-1 right-1 p-1 bg-destructive text-white rounded-full"><X className="w-3 h-3" /></button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2 items-center">
              <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl border-primary/10 bg-card" onClick={() => replyFileInputRef.current?.click()}><Paperclip className="w-5 h-5 text-primary" /></Button>
              <input type="file" ref={replyFileInputRef} className="hidden" accept="image/*" multiple onChange={handleReplyFileChange} />
              <div className="flex-1 h-12 bg-muted/40 rounded-xl border border-border/50 flex items-center px-4 shadow-inner">
                 <input className="w-full bg-transparent outline-none text-sm font-bold" placeholder={isRtl ? 'اكتب ردك هنا...' : 'Type your reply...'} value={msgInput} onChange={(e) => setMsgInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} disabled={isSending} />
              </div>
              <Button size="icon" className="h-12 w-12 rounded-xl bg-premium-gradient shadow-lg" onClick={handleSend} disabled={(!msgInput.trim() && replyAttachments.length === 0) || isSending}>
                 {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className={cn("w-5 h-5", isRtl ? "-rotate-[135deg]" : "rotate-45")} />}
              </Button>
            </div>
         </div>
      </div>

      <AlertDialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <AlertDialogContent className="max-w-[300px] rounded-xl" dir={isRtl ? 'rtl' : 'ltr'}>
          <AlertDialogHeader className="flex flex-col items-center text-center">
            <XCircle className="w-12 h-12 text-orange-500 mb-2" />
            <AlertDialogTitle>{t('confirm_cancel_title')}</AlertDialogTitle>
            <AlertDialogDescription>{t('confirm_cancel_desc')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="grid grid-cols-2 gap-3 mt-4">
            <AlertDialogCancel className="rounded-md">{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancelComplaint} className="bg-orange-600 rounded-md">{t('cancel_complaint')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="max-w-[300px] rounded-xl" dir={isRtl ? 'rtl' : 'ltr'}>
          <AlertDialogHeader className="flex flex-col items-center text-center">
            <Trash2 className="w-12 h-12 text-destructive mb-2" />
            <AlertDialogTitle>{t('confirm_delete_title')}</AlertDialogTitle>
            <AlertDialogDescription>{t('confirm_delete_desc')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="grid grid-cols-2 gap-3 mt-4">
            <AlertDialogCancel className="rounded-md">{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteComplaint} className="bg-destructive rounded-md">{t('delete_btn')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
