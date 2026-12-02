'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, serverTimestamp, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { 
  ArrowRight, 
  MessageSquare, 
  Send,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Image as ImageIcon,
  MoreVertical,
  Trash2,
  Pencil,
  Paperclip,
  X,
  Camera,
  Check,
  ChevronDown,
  XCircle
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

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
  
  // States for Actions
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editDesc, setEditDesc] = useState('');
  const [isUpdatingDesc, setIsUpdatingDesc] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // جلب بيانات البلاغ
  const complaintRef = useMemoFirebase(() => 
    (complaintId && user) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  // جلب المحادثة والأحداث
  const eventsQuery = useMemoFirebase(() => 
    (complaintId && user) ? query(collection(firestore, 'complaints', complaintId, 'events'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId, user]);
  const { data: events } = useCollection<ComplaintEvent>(eventsQuery);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [events]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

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
      const base64 = await fileToBase64(file);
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

  const handleSend = () => {
    if ((!msgInput.trim() && replyAttachments.length === 0) || !user || !complaintId || !firestore) return;
    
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
    
    setMsgInput('');
    setReplyAttachments([]);
    setIsSending(false);
    
    if (replyInputRef.current) replyInputRef.current.focus();
  };

  const handleUpdateDescription = async () => {
    if (!complaintRef || !editDesc.trim() || !user || !complaint || !firestore) return;
    setIsUpdatingDesc(true);
    
    await updateDoc(complaintRef, { description: editDesc, updatedAt: serverTimestamp() });

    await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
      type: 'MESSAGE',
      actorId: user.uid,
      actorName: user.displayName || (isRtl ? 'أنت' : 'You'),
      actorType: 'CUSTOMER',
      descriptionAr: `قام العميل بتعديل وصف المشكلة: ${editDesc}`,
      descriptionEn: `Customer updated problem description: ${editDesc}`,
      createdAt: serverTimestamp(),
    });

    setIsUpdatingDesc(false);
    setIsEditDialogOpen(false);
    toast({ title: isRtl ? "تم التحديث" : "Updated" });
  };

  const handleCancelComplaint = async () => {
    if (!complaintRef || !user || !firestore) return;
    setIsCanceling(true);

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

    setIsCanceling(false);
    setIsCancelDialogOpen(false);
    toast({ title: isRtl ? "تم إلغاء البلاغ" : "Complaint Cancelled" });
  };

  const handleDeleteComplaint = async () => {
    if (!complaintRef || !firestore) return;
    await deleteDoc(complaintRef);
    toast({ title: isRtl ? "تم حذف البلاغ" : "Complaint Deleted" });
    router.push('/customer/complaints');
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

  if (!complaint) return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-8 text-center bg-background transition-colors">
      <AlertCircle className="w-12 h-12 text-muted-foreground/30" />
      <p className="font-bold text-sm">{t('no_results_found')}</p>
      <Button variant="outline" onClick={() => router.back()} className="rounded-md font-bold">
        {isRtl ? 'العودة للخلف' : 'Go Back'}
      </Button>
    </div>
  );

  return (
    <div className="flex flex-col min-h-full bg-background animate-in fade-in duration-500 transition-colors pb-32">
      {/* Header */}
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
            <DropdownMenuItem 
              onClick={() => { setEditDesc(complaint.description); setIsEditDialogOpen(true); }}
              className="gap-2 py-3 cursor-pointer text-xs font-bold rounded-md"
            >
              <Pencil className="w-4 h-4 text-primary" /> {t('edit')}
            </DropdownMenuItem>
            
            {complaint.status !== 'CANCELLED' && complaint.status !== 'CLOSED' && (
              <DropdownMenuItem 
                onClick={() => setIsCancelDialogOpen(true)}
                className="gap-2 py-3 cursor-pointer text-xs font-bold rounded-md text-orange-600"
              >
                <XCircle className="w-4 h-4" /> {t('cancel_complaint')}
              </DropdownMenuItem>
            )}

            <div className="h-px bg-muted my-1" />
            
            <DropdownMenuItem 
              onClick={() => setIsDeleteDialogOpen(true)}
              className="gap-2 py-3 cursor-pointer text-xs font-bold rounded-md text-destructive"
            >
              <Trash2 className="w-4 h-4" /> {t('delete_complaint')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="p-4 flex flex-col gap-6">
        {/* Info Card */}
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

        {/* Chat Stream */}
        <div className="flex flex-col gap-4">
           <h3 className={cn("text-[10px] font-black uppercase flex items-center gap-2 px-1 tracking-widest text-foreground", isRtl ? "flex-row" : "flex-row-reverse")}>
              <MessageSquare className="w-4 h-4 text-primary" /> {t('timeline_chat')}
           </h3>
           
           <div className="flex flex-col gap-6">
              {events?.filter(e => e.type !== 'INTERNAL_NOTE').map(event => {
                const isMe = event.actorType === 'CUSTOMER';
                const isSystem = event.type === 'STATUS_CHANGE' || event.type === 'CREATE';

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
                        
                        {(event as any).attachments && (event as any).attachments.length > 0 && (
                          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-current/10">
                            {(event as any).attachments.map((b64: string, idx: number) => (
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

      {/* Reply Bar - Chat Style */}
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
                      <X className="w-3 h-3" />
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

      {/* Edit Description Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-[340px] rounded-xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-premium-gradient p-5 text-white">
            <DialogHeader>
              <DialogTitle className="text-sm font-black flex items-center gap-2">
                <Pencil className="w-4 h-4" /> {isRtl ? 'تعديل الوصف' : 'Edit Description'}
              </DialogTitle>
            </DialogHeader>
          </div>
          <div className="p-4">
             <Textarea 
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="min-h-[140px] rounded-lg bg-muted/20 border-primary/5 text-xs font-bold leading-relaxed resize-none focus:ring-4 focus:ring-primary/5"
             />
          </div>
          <DialogFooter className="p-4 bg-muted/10 border-t flex flex-row justify-end gap-2">
            <Button variant="ghost" onClick={() => setIsEditDialogOpen(false)} className="h-9 px-4 text-[10px] font-bold rounded-lg">
              {t('cancel')}
            </Button>
            <Button 
              onClick={handleUpdateDescription}
              disabled={isUpdatingDesc || !editDesc.trim()}
              className="h-9 bg-premium-gradient text-white font-black text-[10px] rounded-lg px-6 shadow-lg"
            >
              {isUpdatingDesc ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : t('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation */}
      <AlertDialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <AlertDialogContent className="max-w-[320px] rounded-2xl" dir={isRtl ? 'rtl' : 'ltr'}>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-black">{t('confirm_cancel_title')}</AlertDialogTitle>
            <AlertDialogDescription className="text-xs font-medium leading-relaxed">
              {t('confirm_cancel_desc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel className="rounded-xl font-bold text-xs">{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleCancelComplaint}
              disabled={isCanceling}
              className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-black text-xs"
            >
              {isCanceling ? <Loader2 className="w-4 h-4 animate-spin" /> : t('cancel_complaint')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="max-w-[320px] rounded-2xl" dir={isRtl ? 'rtl' : 'ltr'}>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-black">{t('confirm_delete_title')}</AlertDialogTitle>
            <AlertDialogDescription className="text-xs font-medium leading-relaxed">
              {t('confirm_delete_desc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel className="rounded-xl font-bold text-xs">{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteComplaint}
              className="bg-destructive hover:bg-destructive/90 text-white rounded-xl font-black text-xs"
            >
              {t('delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
