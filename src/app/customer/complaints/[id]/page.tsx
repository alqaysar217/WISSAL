'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase, deleteDocumentNonBlocking } from '@/firebase';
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
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Complaint, ComplaintEvent } from '@/lib/types/wissal';
import { format } from 'date-fns';
import { useCustomer } from '@/context/customer-context';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function ComplaintDetail() {
  const router = useRouter();
  const params = useParams();
  const complaintId = params.id as string;
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang } = useCustomer();
  const isRtl = lang === 'ar';

  const [msgInput, setMsgInput] = useState('');
  const [isSending, setIsSending] = useState(false);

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

  const handleSend = async () => {
    if (!msgInput.trim() || !user || !complaintId) return;
    setIsSending(true);
    try {
      await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
        type: 'MESSAGE',
        actorId: user.uid,
        actorName: user.displayName || (isRtl ? 'العميل' : 'Customer'),
        actorType: 'CUSTOMER',
        descriptionAr: msgInput,
        descriptionEn: msgInput,
        createdAt: serverTimestamp(),
      });
      setMsgInput('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = () => {
    if (!complaintRef || !complaintId) return;
    deleteDocumentNonBlocking(complaintRef);
    router.push('/customer/complaints');
  };

  const getStatusLabel = (status: string) => {
    return t(`status_${status.toLowerCase()}` as any) || status;
  };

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
    <div className="flex flex-col min-h-full bg-background animate-in fade-in duration-500 transition-colors">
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

        {/* Action Menu (More Options) */}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:bg-primary/5 rounded-md">
              <MoreVertical className="w-5 h-5" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent 
            className="max-w-[310px] rounded-md border-none shadow-2xl p-0 overflow-hidden bg-white/95 dark:bg-card/95 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4 duration-300 ring-1 ring-primary/5" 
            dir={isRtl ? 'rtl' : 'ltr'}
          >
            {/* Side Accent Bar (Toast Style) */}
            <div className={cn("absolute top-0 w-1 h-full bg-destructive transition-colors", isRtl ? "right-0" : "left-0")} />
            
            <div className="p-4 flex gap-3.5 items-start">
              {/* Expressive Warning Icon */}
              <div className="shrink-0 w-9 h-9 rounded-md bg-destructive/10 flex items-center justify-center shadow-sm">
                <AlertCircle className="w-5 h-5 text-destructive" />
              </div>
              <div className="flex-1 flex flex-col gap-1 pt-0.5">
                <AlertDialogTitle className="text-[13px] font-black leading-tight text-foreground">
                  {t('delete_confirm_title')}
                </AlertDialogTitle>
                <AlertDialogDescription className="text-[10px] font-medium leading-relaxed text-muted-foreground/80">
                  {t('delete_confirm_desc')}
                </AlertDialogDescription>
              </div>
            </div>

            <div className="px-4 pb-4 flex gap-2 justify-end">
              <AlertDialogCancel className="h-8 px-3 rounded-md font-bold text-[9px] border-none bg-muted/40 hover:bg-muted text-muted-foreground transition-all">
                {t('cancel')}
              </AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDelete} 
                className="h-8 px-4 bg-destructive text-white hover:bg-destructive/90 rounded-md font-black text-[9px] shadow-lg shadow-destructive/10 border-none transition-all active:scale-95 flex items-center gap-1.5"
              >
                <Trash2 className="w-3 h-3" />
                {t('delete_btn')}
              </AlertDialogAction>
            </div>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="p-4 flex flex-col gap-6 pb-32">
        {/* Info Card */}
        <Card className="border-none shadow-sm bg-card/80 backdrop-blur-sm rounded-md overflow-hidden border border-primary/5 transition-colors">
           <CardHeader className="bg-muted/10 p-3 border-b border-border/50">
              <CardTitle className={cn("text-[10px] font-black uppercase tracking-widest flex items-center gap-2", isRtl ? "flex-row" : "flex-row-reverse")}>
                 <AlertCircle className="w-4 h-4 text-primary" /> {t('complaint_details')}
              </CardTitle>
           </CardHeader>
           <CardContent className="p-4 space-y-4">
              <div className={cn("space-y-1", isRtl ? "text-right" : "text-left")}>
                 <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{t('problem_description')}</span>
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

              {/* المرفقات المحفوظة فعلياً */}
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
                return (
                  <div key={event.id} className={cn(
                    "flex flex-col gap-1.5 max-w-[85%] transition-all",
                    isCustomer ? (isRtl ? "mr-auto items-end" : "ml-auto items-end") : (isRtl ? "ml-auto items-start" : "mr-auto items-start")
                  )}>
                     <div className={cn(
                       "p-3.5 rounded-md text-[13px] leading-relaxed shadow-sm transition-colors",
                       isCustomer 
                         ? "bg-premium-gradient text-white rounded-tr-none rtl:rounded-tr-none ltr:rounded-tl-none shadow-primary/10" 
                         : "bg-card border border-primary/5 text-foreground rounded-tl-none rtl:rounded-tl-none ltr:rounded-tr-none"
                     )}>
                        {isRtl ? event.descriptionAr : event.descriptionEn}
                     </div>
                     <span className={cn(
                       "text-[9px] text-muted-foreground font-bold px-1 uppercase tracking-tighter opacity-70",
                       isRtl ? (isCustomer ? "text-right" : "text-left") : (isCustomer ? "text-left" : "text-right")
                     )}>
                        {event.actorName} • {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm a') : '...'}
                     </span>
                  </div>
                );
              })}
           </div>
        </div>
      </div>

      {/* Reply Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/90 dark:bg-card/90 backdrop-blur-xl border-t border-border z-50 transition-colors">
         <div className="max-w-md mx-auto flex gap-2 items-center">
            <div className={cn(
              "flex-1 h-12 bg-muted/30 rounded-md border border-border/50 flex items-center px-4 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/5 transition-all shadow-inner",
              isRtl ? "text-right" : "text-left"
            )}>
               <input 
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
              className="h-12 w-12 rounded-md bg-premium-gradient shadow-lg shadow-primary/20 active:scale-95 transition-all border-none"
              onClick={handleSend}
              disabled={!msgInput.trim() || isSending}
            >
               {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className={cn("w-5 h-5", isRtl ? "-rotate-[135deg]" : "rotate-45")} />}
            </Button>
         </div>
      </div>
    </div>
  );
}
