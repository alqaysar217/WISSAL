'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { doc, collection, query, orderBy, serverTimestamp, addDoc } from 'firebase/firestore';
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
  Camera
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
import { bankingInquiry } from '@/ai/flows/banking-inquiry';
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

  const [msgInput, setMsgInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [replyAttachments, setReplyAttachments] = useState<{ id: string, file: File, preview: string, base64: string }[]>([]);
  const replyFileInputRef = useRef<HTMLInputElement>(null);
  const replyInputRef = useRef<HTMLInputElement>(null);
  
  // States for Actions
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editDesc, setEditDesc] = useState('');
  const [isUpdatingDesc, setIsUpdatingDesc] = useState(false);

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

  const handleSend = async () => {
    if ((!msgInput.trim() && replyAttachments.length === 0) || !user || !complaintId) return;
    setIsSending(true);
    try {
      const base64List = replyAttachments.map(a => a.base64);
      await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
        type: 'MESSAGE',
        actorId: user.uid,
        actorName: user.displayName || (isRtl ? 'العميل' : 'Customer'),
        actorType: 'CUSTOMER',
        descriptionAr: msgInput,
        descriptionEn: msgInput,
        attachments: base64List,
        createdAt: serverTimestamp(),
      });
      setMsgInput('');
      setReplyAttachments([]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = () => {
    if (!complaintRef || !complaintId) return;
    deleteDocumentNonBlocking(complaintRef);
    
    toast({
      variant: "success",
      title: isRtl ? "تم حذف البلاغ" : "Complaint Deleted",
      description: isRtl ? "تمت إزالة البلاغ من سجلاتك بنجاح." : "The complaint has been successfully removed from your records.",
    });

    router.push('/customer/complaints');
  };

  const handleUpdateDescription = async () => {
    if (!complaintRef || !editDesc.trim() || !user || !complaint) return;
    setIsUpdatingDesc(true);
    
    // 1. تحديث الوصف الرئيسي
    updateDocumentNonBlocking(complaintRef, {
      description: editDesc,
      updatedAt: serverTimestamp()
    });
    
    // 2. تحليل الذكاء الاصطناعي الجديد بناءً على التعديل
    try {
      const aiResult = await bankingInquiry({ 
        message: `لقد قام العميل بتعديل وصف مشكلته إلى: ${editDesc}\nمجال الخدمة الحالي: ${complaint.categoryId}`
      });
      
      if (aiResult && aiResult.response) {
        // البحث عن آخر رد للذكاء الاصطناعي لتحديثه (نستخدم events الحالية من الحالة)
        const lastAIEvent = events?.slice().reverse().find(e => e.actorType === 'AI');
        
        if (lastAIEvent) {
          const eventRef = doc(firestore, 'complaints', complaintId, 'events', lastAIEvent.id);
          updateDocumentNonBlocking(eventRef, {
            descriptionAr: aiResult.response,
            descriptionEn: aiResult.response,
            updatedAt: serverTimestamp() // تحديث وقت التعديل
          });
        } else {
          // إذا لم يوجد رد سابق، نضيف واحداً جديداً
          await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
            type: 'MESSAGE',
            actorId: 'wissal-ai',
            actorName: isRtl ? 'وصال الذكي' : 'Wissal AI',
            actorType: 'AI',
            descriptionAr: aiResult.response,
            descriptionEn: aiResult.response,
            createdAt: serverTimestamp(),
          });
        }
      }
    } catch (aiErr) {
      console.error("AI Update Response Error:", aiErr);
    }

    setIsUpdatingDesc(false);
    setIsEditDialogOpen(false);
  };

  const scrollToReply = () => {
    replyInputRef.current?.focus();
    replyInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const getStatusLabel = (status: string) => {
    return t(`status_${status.toLowerCase()}` as any) || status;
  };

  const isEdited = complaint?.updatedAt && complaint?.createdAt && 
                   complaint.updatedAt.toMillis() > complaint.createdAt.toMillis();

  if (isCompLoading) return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 opacity-50 bg-background transition-colors">
       <Loader2 className="w-8 h-8 animate-spin text-primary" />
       <p className="text-xs font-bold uppercase tracking-widest">{t('loading_complaint')}</p>
    </div>
  );

  if (!complaint) return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-8 text-center bg-background transition-colors">
      <AlertCircle className="w-12 h-12 text-muted-foreground/30" />
      <p className="font-bold text-sm">{t('complaint_not_found')}</p>
      <Button variant="outline" onClick={() => router.back()} className="rounded-md font-bold">
        {isRtl ? 'العودة للخلف' : 'Go Back'}
      </Button>
    </div>
  );

  return (
    <div className="flex flex-col min-h-full bg-background animate-in fade-in duration-500 transition-colors pb-24">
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

        {/* Action Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:bg-primary/5 rounded-md">
              <MoreVertical className="w-5 h-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-48 font-bold rounded-md border-primary/5 shadow-2xl p-1">
            <DropdownMenuItem 
              onClick={() => { setEditDesc(complaint.description); setIsEditDialogOpen(true); }}
              className="gap-2 py-3 cursor-pointer text-xs font-bold rounded-md"
            >
              <Pencil className="w-4 h-4 text-primary" /> {t('edit_description')}
            </DropdownMenuItem>
            <div className="h-px bg-muted my-1" />
            <DropdownMenuItem 
              onClick={() => setIsDeleteDialogOpen(true)}
              className="gap-2 py-3 cursor-pointer text-xs font-bold text-destructive focus:text-destructive rounded-md"
            >
              <Trash2 className="w-4 h-4" /> {t('delete_complaint')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="p-4 flex flex-col gap-6">
        {/* Info Card */}
        <Card className="border-none shadow-sm bg-card/80 backdrop-blur-sm rounded-md overflow-hidden border border-primary/5 transition-colors">
           <CardHeader className="bg-muted/10 p-3 border-b border-border/50">
              <CardTitle className={cn("text-[10px] font-black uppercase tracking-widest flex items-center gap-2", isRtl ? "flex-row" : "flex-row-reverse")}>
                 <AlertCircle className="w-4 h-4 text-primary" /> 
                 {t('complaint_details')}
                 {isEdited && <span className="text-[8px] text-orange-500 font-black animate-pulse">{t('modified_label')}</span>}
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
                        <div key={key} className={cn("flex justify-between items-center p-2.5 bg-muted/20 dark:bg-muted/5 rounded-md border border-border/30", !isRtl && "flex-row-reverse")}>
                           <span className="text-[10px] font-bold opacity-60 uppercase tracking-tighter">{key}</span>
                           <span className="text-[11px] font-black text-foreground">{String(val)}</span>
                        </div>
                      ))}
                   </div>
                </div>
              )}

              {(complaint as any).attachments && (complaint as any).attachments.length > 0 && (
                <div className="pt-4 border-t border-dashed border-border/50 space-y-3">
                   <p className={cn("text-[9px] font-black text-primary uppercase tracking-widest flex items-center gap-2", isRtl ? "text-right" : "text-left")}>
                      <ImageIcon className="w-3.5 h-3.5" /> {t('attachments')}
                   </p>
                   <div className="grid grid-cols-2 gap-2">
                      {(complaint as any).attachments.map((base64: string, i: number) => (
                        <div key={i} className="relative aspect-square rounded-md overflow-hidden border bg-muted shadow-sm group">
                          <img src={base64} alt={`Attachment ${i}`} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                        </div>
                      ))}
                   </div>
                </div>
              )}
           </CardContent>
        </Card>

        {/* Chat / Events */}
        <div className="flex flex-col gap-4">
           <h3 className={cn("text-[10px] font-black uppercase flex items-center gap-2 px-1 tracking-widest text-foreground", isRtl ? "flex-row" : "flex-row-reverse")}>
              <MessageSquare className="w-4 h-4 text-primary" /> {t('timeline_chat')}
           </h3>
           
           <div className="flex flex-col gap-5">
              {events?.filter(e => e.type !== 'INTERNAL_NOTE').map(event => {
                const isCustomer = event.actorType === 'CUSTOMER';
                const isAI = event.actorType === 'AI';
                const isEmployee = event.actorType === 'EMPLOYEE';
                
                return (
                  <div key={event.id} className={cn(
                    "flex flex-col gap-1.5 max-w-[92%] transition-all",
                    isCustomer ? (isRtl ? "mr-auto items-end" : "ml-auto items-end") : (isRtl ? "ml-auto items-start" : "mr-auto items-start")
                  )}>
                     <div className={cn(
                       "p-3.5 rounded-md text-[13px] leading-relaxed shadow-sm transition-colors",
                       isCustomer 
                         ? "bg-premium-gradient text-white rounded-tr-none rtl:rounded-tr-none ltr:rounded-tl-none shadow-primary/10" 
                         : "bg-card border border-primary/5 text-foreground rounded-tl-none rtl:rounded-tl-none ltr:rounded-tr-none"
                     )}>
                        <div className="markdown-body">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {isRtl ? event.descriptionAr : event.descriptionEn}
                          </ReactMarkdown>
                        </div>
                        
                        {/* عرض المرفقات في المحادثة إن وجدت */}
                        {(event as any).attachments && (event as any).attachments.length > 0 && (
                          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/10">
                            {(event as any).attachments.map((b64: string, idx: number) => (
                              <img key={idx} src={b64} alt="attachment" className="rounded-md w-full aspect-square object-cover bg-black/10" />
                            ))}
                          </div>
                        )}
                     </div>
                     <div className={cn(
                       "flex items-center gap-2 px-1",
                       isRtl ? (isCustomer ? "flex-row-reverse" : "flex-row") : (isCustomer ? "flex-row" : "flex-row-reverse")
                     )}>
                        <span className={cn(
                          "text-[9px] text-muted-foreground font-bold uppercase tracking-tighter opacity-70"
                        )}>
                           {event.actorName} • {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm a') : '...'}
                        </span>
                        
                        {isEmployee && (
                          <Button 
                            variant="link" 
                            size="sm" 
                            onClick={scrollToReply}
                            className="h-auto p-0 text-[10px] font-black text-primary uppercase"
                          >
                            {t('reply')}
                          </Button>
                        )}
                     </div>
                  </div>
                );
              })}
           </div>
        </div>
      </div>

      {/* Reply Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/90 dark:bg-card/90 backdrop-blur-xl border-t border-border z-50 transition-colors">
         <div className="max-w-md mx-auto space-y-3">
            {/* معاينة المرفقات قبل الإرسال */}
            {replyAttachments.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {replyAttachments.map(a => (
                  <div key={a.id} className="relative shrink-0 w-16 h-16 rounded-md overflow-hidden border border-primary/10 shadow-sm bg-muted">
                    <img src={a.preview} className="w-full h-full object-cover" />
                    <button 
                      onClick={() => removeReplyAttachment(a.id)}
                      className="absolute top-0 right-0 p-1 bg-destructive text-white rounded-bl-md shadow-lg"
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
                className="h-12 w-12 rounded-md border-primary/10 bg-card shrink-0 hover:bg-primary/5"
                onClick={() => replyFileInputRef.current?.click()}
              >
                <Paperclip className="w-5 h-5 text-primary/60" />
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
                "flex-1 h-12 bg-muted/30 rounded-md border border-border/50 flex items-center px-4 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/5 transition-all shadow-inner",
                isRtl ? "text-right" : "text-left"
              )}>
                 <input 
                   ref={replyInputRef}
                   className={cn("w-full bg-transparent outline-none text-sm font-bold placeholder:text-muted-foreground/40", isRtl ? "text-right" : "text-left")} 
                   placeholder={t('reply_placeholder')}
                   value={msgInput}
                   onChange={(e) => setMsgInput(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                   disabled={isSending}
                 />
              </div>
              <Button 
                size="icon" 
                className="h-12 w-12 rounded-md bg-premium-gradient shadow-lg shadow-primary/20 active:scale-95 transition-all border-none shrink-0"
                onClick={handleSend}
                disabled={(!msgInput.trim() && replyAttachments.length === 0) || isSending}
              >
                 {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className={cn("w-5 h-5", isRtl ? "-rotate-[135deg]" : "rotate-45")} />}
              </Button>
            </div>
         </div>
      </div>

      {/* AlertDialog for Deletion */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent 
          className="max-w-[260px] rounded-md border-none border-t-4 border-red-600 shadow-2xl p-4 flex flex-col items-center text-center bg-white dark:bg-card backdrop-blur-xl animate-in fade-in zoom-in-95 duration-300" 
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-red-600 to-red-950 flex items-center justify-center shadow-xl shadow-red-900/10 mb-3 animate-in zoom-in duration-500">
            <Trash2 className="w-5 h-5 text-white" />
          </div>

          <AlertDialogHeader className="space-y-1 mb-4">
            <AlertDialogTitle className="text-[14px] font-black leading-tight text-foreground">
              {t('delete_confirm_title')}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[10px] font-bold leading-relaxed text-muted-foreground/70 px-1">
              {t('delete_confirm_desc')}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="w-full grid grid-cols-2 gap-2 mt-1">
            <AlertDialogCancel className="h-9 rounded-md font-bold text-[10px] border-none bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-foreground transition-all">
              {t('cancel')}
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete} 
              className="h-9 bg-gradient-to-br from-red-600 to-red-950 text-white hover:opacity-90 rounded-md font-black text-[10px] shadow-lg shadow-red-900/10 border-none transition-all active:scale-95"
            >
              {t('delete_btn')}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog for Editing Description */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-[340px] rounded-md border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-premium-gradient p-5 text-white">
            <DialogHeader>
              <DialogTitle className="text-sm font-black flex items-center gap-2">
                <Pencil className="w-4 h-4" /> {t('edit_desc_title')}
              </DialogTitle>
            </DialogHeader>
          </div>
          <div className="p-4 space-y-4">
             <Textarea 
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                placeholder={t('edit_desc_placeholder')}
                className="min-h-[140px] rounded-md bg-muted/20 border-primary/5 text-xs font-bold leading-relaxed resize-none focus:ring-4 focus:ring-primary/5 transition-all"
             />
          </div>
          <DialogFooter className="p-4 bg-muted/10 border-t flex flex-row justify-end gap-2">
            <Button variant="ghost" onClick={() => setIsEditDialogOpen(false)} className="h-9 px-4 text-[10px] font-bold rounded-md">
              {t('cancel')}
            </Button>
            <Button 
              onClick={handleUpdateDescription}
              disabled={isUpdatingDesc || !editDesc.trim()}
              className="h-9 bg-premium-gradient text-white font-black text-[10px] rounded-md px-6 shadow-lg shadow-primary/20"
            >
              {isUpdatingDesc ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : t('save_update')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
