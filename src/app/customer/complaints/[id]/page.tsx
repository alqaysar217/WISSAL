'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, serverTimestamp, updateDoc, addDoc } from 'firebase/firestore';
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
  Bot,
  User as UserIcon,
  ChevronDown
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
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 1. جلب بيانات البلاغ
  const complaintRef = useMemoFirebase(() => 
    (complaintId && user && firestore) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  // 2. جلب الأحداث النظامية (تغيير الحالة، التحويل، إلخ)
  const eventsQuery = useMemoFirebase(() => 
    (complaintId && user && firestore) ? query(collection(firestore, 'complaints', complaintId, 'events'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId, user]);
  const { data: events } = useCollection<ComplaintEvent>(eventsQuery);

  // 3. جلب المراسلات الفعلية (ردود الموظفين والذكاء الاصطناعي الموجهة للعميل)
  const messagesQuery = useMemoFirebase(() => 
    (complaintId && user && firestore) ? query(collection(firestore, 'complaints', complaintId, 'messages'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId, user]);
  const { data: messages } = useCollection(messagesQuery);

  // 4. دمج وتصفية التايم لاين الموحد
  const unifiedTimeline = useMemo(() => {
    const systemEvents = (events || []).filter(e => e.type !== 'INTERNAL_NOTE').map(e => ({
      ...e,
      isSystem: true,
      text: isRtl ? e.descriptionAr : e.descriptionEn
    }));

    const chatMessages = (messages || []).filter(m => m.channel === 'CUSTOMER').map(m => ({
      ...m,
      isSystem: false,
      descriptionAr: m.text,
      descriptionEn: m.text
    }));

    return [...systemEvents, ...chatMessages].sort((a, b) => {
      const dateA = a.createdAt?.toMillis() || 0;
      const dateB = b.createdAt?.toMillis() || 0;
      return dateA - dateB;
    });
  }, [events, messages, isRtl]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [unifiedTimeline]);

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
    
    // إرسال الرد لقناة المراسلات الموحدة
    const messageData = {
      channel: 'CUSTOMER',
      actorId: user.uid,
      actorName: user.displayName || (isRtl ? 'أنت' : 'You'),
      actorType: 'CUSTOMER',
      text: msgInput,
      attachments: base64List,
      createdAt: serverTimestamp(),
    };

    await addDoc(collection(firestore, 'complaints', complaintId, 'messages'), messageData);
    
    // إرسال تنبيه للموظف المسؤول
    await addDoc(collection(firestore, 'notifications'), {
      userId: complaint.assignedTo || null,
      targetDepartment: complaint.assignedTo ? complaint.assignedDepartment : 'customer_service',
      recipientType: 'STAFF',
      titleAr: `رد جديد من العميل: ${complaint.referenceNumber}`,
      titleEn: `New Reply from Customer: ${complaint.referenceNumber}`,
      bodyAr: msgInput.substring(0, 50) + (msgInput.length > 50 ? '...' : ''),
      bodyEn: msgInput.substring(0, 50) + (msgInput.length > 50 ? '...' : ''),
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

  const getDisplayStatus = (status: string) => {
    if (['IN_PROGRESS', 'IN_REVIEW', 'TRANSFERRED', 'ASSIGNED', 'PENDING_REVIEW'].includes(status)) {
      return t('status_in_progress');
    }
    return t(`status_${status.toLowerCase()}` as any);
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
    <div className="flex flex-col min-h-full bg-background pb-32 transition-colors">
      <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
             {isRtl ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
          </Button>
          <div className={cn("flex flex-col", isRtl ? "text-right" : "text-left")}>
             <div className="flex items-center gap-2">
                <span className="text-sm font-black text-primary uppercase">{complaint.referenceNumber}</span>
                <Badge variant="outline" className="text-[9px] font-black border-none bg-primary/5 text-primary uppercase">
                   {getDisplayStatus(complaint.status)}
                </Badge>
             </div>
             <span className="text-[10px] text-muted-foreground font-bold">
                {t('submitted_on')}: {complaint.createdAt ? format(complaint.createdAt.toDate(), 'yyyy-MM-dd') : '...'}
             </span>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:bg-primary/5 rounded-full transition-all">
              <MoreVertical className="w-5 h-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-56 font-bold shadow-2xl rounded-xl p-1.5 bg-card">
            {complaint.status !== 'CANCELLED' && complaint.status !== 'CLOSED' && (
              <DropdownMenuItem onClick={() => setIsCancelDialogOpen(true)} className="gap-2 text-orange-600 rounded-lg py-2.5">
                <XCircle className="w-4 h-4" /> {t('cancel_complaint')}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => setIsDeleteDialogOpen(true)} className="gap-2 text-destructive rounded-lg py-2.5">
              <Trash2 className="w-4 h-4" /> {t('delete_complaint')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="p-4 flex flex-col gap-8 max-w-2xl mx-auto w-full">
        <Card className="border-none shadow-sm bg-card rounded-2xl overflow-hidden border border-primary/5">
           <CardHeader className="bg-muted/10 p-4 border-b">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                 <AlertCircle className="w-4 h-4 text-primary" /> {t('complaint_details')}
              </CardTitle>
           </CardHeader>
           <CardContent className="p-5 space-y-4">
              <div className={cn("space-y-1.5", isRtl ? "text-right" : "text-left")}>
                 <span className="text-[9px] font-black text-muted-foreground uppercase opacity-60">{t('problem_description')}</span>
                 <p className="text-[14px] leading-relaxed font-bold text-foreground/90">{complaint.description}</p>
              </div>

              {complaint.attachments && complaint.attachments.length > 0 && (
                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-dashed border-border/50">
                  {complaint.attachments.map((att: string, idx: number) => (
                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-border/50 shadow-sm group">
                      <img src={att} alt="att" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                    </div>
                  ))}
                </div>
              )}
           </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
           <div className="flex items-center justify-between px-1">
             <h3 className="text-[11px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest">
                <MessageSquare className="w-4 h-4 text-primary" /> {isRtl ? 'المحادثة والحل' : 'Chat & Resolution'}
             </h3>
             <div className="h-px flex-1 bg-border/50 mx-4" />
           </div>
           
           <div className="flex flex-col gap-5">
              {unifiedTimeline.map((item: any) => {
                const isMe = item.actorType === 'CUSTOMER';
                const isAI = item.actorType === 'AI';
                const isSystem = item.isSystem;

                if (isSystem) {
                  let displayDesc = isRtl ? item.descriptionAr : item.descriptionEn;
                  
                  if (item.type === 'STATUS_CHANGE') {
                    if (displayDesc.includes('استلام') || displayDesc.includes('ownership')) {
                      displayDesc = isRtl ? 'بدأ الموظف المختص بمراجعة بلاغك' : 'Specialized staff started reviewing your ticket';
                    } else if (displayDesc.includes('حل') || displayDesc.includes('Solved')) {
                      displayDesc = isRtl ? 'تم حل البلاغ واعتماد النتيجة' : 'Ticket solved and result approved';
                    }
                  } else if (item.type === 'TRANSFER') {
                    displayDesc = isRtl ? 'تم توجيه بلاغك للقسم الفني المختص للمراجعة' : 'Your ticket routed to specialized tech dept';
                  }

                  return (
                    <div key={item.id} className="flex justify-center py-2 animate-in fade-in zoom-in-95 duration-500">
                      <div className="bg-muted/40 px-4 py-1.5 rounded-full text-[10px] font-black text-muted-foreground uppercase border border-border/50 shadow-sm">
                        {displayDesc} • {item.createdAt ? format(item.createdAt.toDate(), 'HH:mm') : '...'}
                      </div>
                    </div>
                  );
                }
                
                return (
                  <div key={item.id} className={cn(
                    "flex flex-col gap-1.5 max-w-[85%]",
                    isMe ? "ms-auto items-end" : "me-auto items-start",
                    "animate-in fade-in slide-in-from-bottom-2 duration-500"
                  )}>
                     <div className={cn(
                       "p-4 rounded-2xl text-[14px] leading-relaxed shadow-md relative group transition-all",
                       isMe 
                         ? "bg-premium-gradient text-white rounded-tr-none shadow-primary/10" 
                         : "bg-card border border-border text-foreground rounded-tl-none"
                     )}>
                        {!isMe && (
                          <div className={cn(
                            "flex items-center gap-2 mb-3 pb-2 border-b border-border/50"
                          )}>
                             {isAI ? <Bot className="w-4 h-4 text-primary" /> : <UserIcon className="w-4 h-4 text-muted-foreground" />}
                             <span className={cn(
                               "text-[10px] font-black uppercase tracking-widest",
                               isAI ? "text-primary" : "text-muted-foreground"
                             )}>
                                {isAI ? t('wissal_ai_nav') : (isRtl ? 'الموظف المختص' : 'Assigned Staff')}
                             </span>
                          </div>
                        )}

                        <div className="markdown-body">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {isRtl ? item.descriptionAr : item.descriptionEn}
                          </ReactMarkdown>
                        </div>

                        {item.attachments && item.attachments.length > 0 && (
                          <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-current/10">
                            {item.attachments.map((b64: string, idx: number) => (
                              <img key={idx} src={b64} alt="att" className="rounded-xl w-full aspect-square object-cover shadow-sm border border-current/5" />
                            ))}
                          </div>
                        )}
                     </div>

                     <span className="text-[9px] text-muted-foreground font-black uppercase px-2 opacity-50 flex items-center gap-1.5">
                        {item.createdAt ? format(item.createdAt.toDate(), 'hh:mm a') : '...'}
                        {isMe && <div className="w-1 h-1 rounded-full bg-primary/40" />}
                     </span>
                  </div>
                );
              })}
              <div ref={messagesEndRef} className="h-4" />
           </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md p-4 bg-background/95 backdrop-blur-xl border-t z-50 transition-all duration-300 pb-safe shadow-2xl">
         <div className="flex flex-col gap-4">
            {replyAttachments.length > 0 && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide animate-in slide-in-from-bottom-2 duration-300">
                {replyAttachments.map(a => (
                  <div key={a.id} className="relative shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 border-primary/20 bg-muted shadow-lg">
                    <img src={a.preview} className="w-full h-full object-cover" alt="prev" />
                    <button onClick={() => removeReplyAttachment(a.id)} className="absolute top-1 right-1 p-1.5 bg-destructive text-white rounded-full shadow-lg hover:scale-110 transition-transform"><X className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-3 items-center">
              <Button 
                variant="outline" 
                size="icon" 
                className="h-12 w-12 rounded-2xl border-primary/10 bg-card shadow-sm text-primary hover:bg-primary/5 transition-all" 
                onClick={() => replyFileInputRef.current?.click()}
              >
                <Paperclip className="w-5.5 h-5.5" />
              </Button>
              <input type="file" ref={replyFileInputRef} className="hidden" accept="image/*" multiple onChange={handleReplyFileChange} />
              
              <div className="flex-1 h-12 bg-muted/40 rounded-2xl border border-border/40 flex items-center px-4 shadow-inner group focus-within:bg-background focus-within:border-primary/30 transition-all">
                 <input 
                   className="w-full bg-transparent outline-none text-sm font-bold placeholder:text-muted-foreground/50" 
                   placeholder={isRtl ? 'اكتب ردك هنا...' : 'Type your reply...'} 
                   value={msgInput} 
                   onChange={(e) => setMsgInput(e.target.value)} 
                   onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
                   disabled={isSending} 
                 />
              </div>

              <Button 
                size="icon" 
                className="h-12 w-12 rounded-2xl bg-premium-gradient shadow-xl shadow-primary/20 transition-all active:scale-90" 
                onClick={handleSend} 
                disabled={(!msgInput.trim() && replyAttachments.length === 0) || isSending}
              >
                 {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className={cn("w-5.5 h-5.5", isRtl ? "-rotate-[135deg]" : "rotate-45")} />}
              </Button>
            </div>
         </div>
      </div>

      <AlertDialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <AlertDialogContent className="max-w-[340px] rounded-2xl border-none shadow-2xl p-0 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-orange-500 p-6 text-white text-center flex flex-col items-center gap-4">
             <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20">
                <XCircle className="w-8 h-8" />
             </div>
             <h3 className="text-xl font-black">{t('confirm_cancel_title')}</h3>
          </div>
          <div className="p-6 space-y-4">
            <AlertDialogDescription className="text-xs font-bold text-center leading-relaxed text-muted-foreground">
              {t('confirm_cancel_desc')}
            </AlertDialogDescription>
            <div className="flex flex-col gap-2">
              <Button onClick={handleCancelComplaint} disabled={isCanceling} className="w-full h-12 bg-orange-600 hover:bg-orange-700 text-white font-black text-xs rounded-xl shadow-lg border-none">
                {isCanceling ? <Loader2 className="w-4 h-4 animate-spin" /> : t('cancel_complaint')}
              </Button>
              <Button variant="ghost" onClick={() => setIsCancelDialogOpen(false)} className="w-full h-10 text-[11px] font-bold text-muted-foreground">
                {t('cancel')}
              </Button>
            </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="max-w-[340px] rounded-2xl border-none shadow-2xl p-0 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-destructive p-6 text-white text-center flex flex-col items-center gap-4">
             <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20">
                <Trash2 className="w-8 h-8" />
             </div>
             <h3 className="text-xl font-black">{t('confirm_delete_title')}</h3>
          </div>
          <div className="p-6 space-y-4">
            <AlertDialogDescription className="text-xs font-bold text-center leading-relaxed text-muted-foreground">
              {t('confirm_delete_desc')}
            </AlertDialogDescription>
            <div className="flex flex-col gap-2">
              <Button onClick={handleDeleteComplaint} disabled={isDeleting} className="w-full h-12 bg-destructive hover:bg-destructive/90 text-white font-black text-xs rounded-xl shadow-lg border-none">
                {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : t('delete_btn')}
              </Button>
              <Button variant="ghost" onClick={() => setIsDeleteDialogOpen(false)} className="w-full h-10 text-[11px] font-bold text-muted-foreground">
                {t('cancel')}
              </Button>
            </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
