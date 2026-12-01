
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useFirestore, useDoc, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { doc, collection, query, orderBy, addDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { 
  ArrowRight, 
  Clock, 
  User, 
  Building2, 
  MessageSquare, 
  History, 
  ArrowLeftRight, 
  CheckCircle2, 
  AlertTriangle,
  Send,
  Paperclip,
  FileText,
  Smartphone,
  ShieldAlert,
  Loader2,
  Image as ImageIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

  // 1. Fetch Complaint Data
  const complaintRef = useMemoFirebase(() => 
    (complaintId && user) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  // 2. Fetch Timeline Events
  const eventsQuery = useMemoFirebase(() => 
    (complaintId && user) ? query(collection(firestore, 'complaints', complaintId, 'events'), orderBy('createdAt', 'desc')) : null
  , [firestore, complaintId, user]);
  const { data: events, isLoading: isEventsLoading } = useCollection<ComplaintEvent>(eventsQuery);

  const handleSendMessage = async () => {
    if (!msgInput.trim() || !user || !complaintId) return;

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
      setMsgInput('');
    } catch (e) {
      console.error(e);
    }
  };

  const handleStatusChange = async (newStatus: ComplaintStatus, label: string) => {
    if (!complaintRef || !user) return;
    
    await updateDoc(complaintRef, { status: newStatus, updatedAt: serverTimestamp() });
    
    await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
      type: 'STATUS_CHANGE',
      actorId: user.uid,
      actorName: user.displayName || (isRtl ? 'موظف وصال' : 'Wissal Employee'),
      actorType: 'EMPLOYEE',
      descriptionAr: label,
      descriptionEn: `Status changed to "${newStatus}"`,
      createdAt: serverTimestamp(),
    });
  };

  if (isCompLoading) return <div className="flex items-center justify-center h-screen bg-background"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;
  if (!complaint) return <div className="p-8 text-center bg-background min-h-screen font-bold">{t('not_found' as any)}</div>;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500 max-w-[1600px] mx-auto pb-8">
      {/* Top Header Actions */}
      <div className="flex justify-between items-center bg-card p-4 rounded-md shadow-sm border-t-4 border-primary sticky top-0 z-30 transition-all">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-md hover:bg-primary/5">
            {isRtl ? <ArrowRight className="w-5 h-5" /> : <ArrowRight className="w-5 h-5 rotate-180" />}
          </Button>
          <div className="flex flex-col">
             <div className="flex items-center gap-2">
                <h1 className="text-lg font-black text-primary uppercase tracking-tighter">{complaint.referenceNumber}</h1>
                <Badge variant="outline" className="text-[10px] font-black uppercase py-1 px-3 bg-blue-500/10 text-blue-600 border-none rounded-md">
                  {t(complaint.status.toLowerCase() as any)}
                </Badge>
                <Badge className={cn(
                  "text-white border-none text-[10px] font-black px-3 rounded-md",
                  complaint.priority === 'CRITICAL' ? "bg-destructive animate-pulse shadow-lg shadow-destructive/20" : "bg-orange-500"
                )}>
                  {t(complaint.priority.toLowerCase() as any)}
                </Badge>
             </div>
             <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-70">
                {t('departments')}: {t(complaint.categoryId as any) || t('pending_tasks')}
             </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-10 text-[10px] font-black gap-2 border-primary/10 bg-muted/20 rounded-md" onClick={() => handleStatusChange('IN_REVIEW', t('in_review'))}>
            <ShieldAlert className="w-4 h-4 text-blue-500" /> {t('in_review')}
          </Button>
          <Button className="h-10 text-[10px] font-black gap-2 bg-green-600 hover:bg-green-700 border-none shadow-lg shadow-green-500/20 text-white rounded-md" onClick={() => handleStatusChange('SOLVED', t('solved'))}>
            <CheckCircle2 className="w-4 h-4" /> {t('solved')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Data */}
        <div className="lg:col-span-1 flex flex-col gap-6">
           <Card className="border-none shadow-sm overflow-hidden bg-card rounded-md border-t-2 border-primary/20">
              <CardHeader className="bg-muted/30 pb-3 border-b border-border/50">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-foreground">
                  <User className="w-4 h-4 text-primary" /> {t('customer')}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 flex flex-col gap-5">
                 <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-md bg-premium-gradient flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary/20">
                      {complaint.customerName.charAt(0)}
                    </div>
                    <div className="flex flex-col">
                       <span className="text-sm font-black text-foreground">{complaint.customerName}</span>
                       <span className="text-[11px] text-muted-foreground font-bold ltr opacity-70">{complaint.customerPhone}</span>
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="flex flex-col gap-1 p-3 bg-muted/20 rounded-md border border-border/30">
                       <span className="text-[8px] text-muted-foreground font-black uppercase tracking-tighter">CUSTOMER UID</span>
                       <span className="text-[10px] font-black font-mono truncate">{complaint.customerId.substring(0, 12)}...</span>
                    </div>
                    <div className="flex flex-col gap-1 p-3 bg-muted/20 rounded-md border border-border/30">
                       <span className="text-[8px] text-muted-foreground font-black uppercase tracking-tighter">{t('entry_channel')}</span>
                       <span className="text-[10px] font-black flex items-center gap-1.5 uppercase">
                          <Smartphone className="w-3 h-3 text-primary" /> {t('channel_app')}
                       </span>
                    </div>
                 </div>
              </CardContent>
           </Card>

           <Card className="border-none shadow-sm overflow-hidden bg-card rounded-md border-t-2 border-primary/20">
              <CardHeader className="pb-3 border-b bg-muted/30 border-border/50">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-foreground">
                  <FileText className="w-4 h-4 text-primary" /> {t('complaint_details')}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                 {Object.entries(complaint.dynamicFields || {}).map(([key, value]) => (
                   <div key={key} className="flex flex-col gap-1 border-b border-border/50 pb-3 last:border-0 last:pb-0">
                      <span className="text-[9px] text-muted-foreground font-black uppercase tracking-wider">{key}</span>
                      <span className="text-xs font-bold text-foreground">{String(value)}</span>
                   </div>
                 ))}
                 <div className="pt-2">
                    <span className="text-[9px] text-muted-foreground font-black uppercase tracking-widest mb-2 block">{t('problem_description')}</span>
                    <p className="text-xs leading-relaxed text-foreground/80 bg-primary/5 p-4 rounded-md border border-primary/10 shadow-inner font-medium">
                      {complaint.description}
                    </p>
                 </div>

                 {/* المرفقات المباشرة */}
                 {(complaint as any).attachments && (complaint as any).attachments.length > 0 && (
                    <div className="pt-4 space-y-3">
                       <span className="text-[9px] font-black text-primary uppercase tracking-widest flex items-center gap-2">
                          <ImageIcon className="w-3.5 h-3.5" /> {t('attachments')}
                       </span>
                       <div className="grid grid-cols-2 gap-2">
                          {(complaint as any).attachments.map((base64: string, i: number) => (
                            <div key={i} className="relative aspect-square rounded-md overflow-hidden border border-border/50 bg-muted cursor-pointer hover:opacity-90 transition-all group">
                              <img src={base64} alt={`Attachment ${i}`} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                            </div>
                          ))}
                       </div>
                    </div>
                 )}
              </CardContent>
           </Card>
        </div>

        {/* Interaction & Timeline */}
        <div className="lg:col-span-2 flex flex-col gap-6">
           <Tabs defaultValue="interaction" className="w-full">
              <TabsList className="w-full bg-card border h-14 p-1 justify-start gap-1 shadow-sm mb-4 rounded-md border-border/50">
                 <TabsTrigger value="interaction" className="data-[state=active]:bg-primary data-[state=active]:text-white text-[11px] font-black rounded-md px-6 h-full transition-all gap-2">
                   <MessageSquare className="w-4 h-4" /> {isRtl ? 'المحادثة والحل' : 'Interaction & Solution'}
                 </TabsTrigger>
                 <TabsTrigger value="timeline" className="data-[state=active]:bg-primary data-[state=active]:text-white text-[11px] font-black rounded-md px-6 h-full transition-all gap-2">
                   <History className="w-4 h-4" /> {isRtl ? 'سجل العمليات' : 'Timeline & Events'}
                 </TabsTrigger>
              </TabsList>

              <TabsContent value="interaction" className="flex flex-col gap-4 m-0 animate-in slide-in-from-bottom-2 duration-300">
                 <Card className="border-none shadow-sm h-[650px] flex flex-col bg-card overflow-hidden rounded-md border border-border/50">
                    <div className="p-3 border-b bg-muted/20 flex justify-between items-center shrink-0">
                       <div className="flex items-center gap-2 bg-muted/40 p-1 rounded-md">
                          <button 
                            onClick={() => setIsInternalMode(false)}
                            className={cn("text-[9px] font-black px-4 py-2 rounded-md transition-all uppercase tracking-widest", !isInternalMode ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-muted/50")}
                          >{isRtl ? 'رسالة للعميل' : 'Public Message'}</button>
                          <button 
                            onClick={() => setIsInternalMode(true)}
                            className={cn("text-[9px] font-black px-4 py-2 rounded-md transition-all uppercase tracking-widest", isInternalMode ? "bg-orange-500 text-white shadow-lg" : "text-muted-foreground hover:bg-muted/50")}
                          >{isRtl ? 'ملاحظة داخلية' : 'Internal Note'}</button>
                       </div>
                       <div className="flex items-center gap-2">
                          <Badge variant="outline" className={cn("text-[8px] font-black uppercase tracking-tighter border-none px-2", isInternalMode ? "bg-orange-500/10 text-orange-600" : "bg-primary/10 text-primary")}>
                             {isInternalMode ? 'Internal Only' : 'Client Visible'}
                          </Badge>
                       </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-muted/5 custom-scrollbar">
                       {events?.map(event => (
                         <div key={event.id} className={cn("flex flex-col gap-1.5 max-w-[90%]", event.actorType === 'CUSTOMER' ? (isRtl ? "mr-auto items-end text-right" : "ml-auto items-start text-left") : (isRtl ? "ml-auto items-start text-left" : "mr-auto items-end text-right"))}>
                            <div className={cn(
                              "p-4 rounded-md text-[13px] leading-relaxed shadow-sm transition-all border",
                              event.type === 'INTERNAL_NOTE' ? "bg-orange-50/80 dark:bg-orange-950/20 border-orange-200/50 dark:border-orange-900/50 text-orange-900 dark:text-orange-400 italic" : 
                              event.actorType === 'CUSTOMER' ? "bg-primary text-white border-primary shadow-md" : 
                              event.actorType === 'AI' ? "bg-blue-50/50 dark:bg-blue-950/10 border-blue-100/50 dark:border-blue-900/50 text-blue-900 dark:text-blue-400" :
                              "bg-card border-border/50 text-foreground"
                            )}>
                              <div className="markdown-body">
                                 <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                   {isRtl ? event.descriptionAr : event.descriptionEn}
                                 </ReactMarkdown>
                              </div>

                              {/* عرض المرفقات في المحادثة */}
                              {(event as any).attachments && (event as any).attachments.length > 0 && (
                                <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-current/10">
                                  {(event as any).attachments.map((b64: string, idx: number) => (
                                    <img key={idx} src={b64} alt="attachment" className="rounded-md w-full aspect-square object-cover bg-black/10" />
                                  ))}
                                </div>
                              )}
                            </div>
                            <div className={cn("flex items-center gap-2 px-1", isRtl ? (event.actorType === 'CUSTOMER' ? "flex-row-reverse" : "flex-row") : (event.actorType === 'CUSTOMER' ? "flex-row" : "flex-row-reverse"))}>
                               <span className="text-[9px] text-muted-foreground font-black uppercase tracking-tighter opacity-60">
                                 {event.actorName} • {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm a') : '...'}
                               </span>
                               {event.type === 'INTERNAL_NOTE' && <Badge className="bg-orange-500 text-white text-[7px] font-black h-3 px-1 rounded-sm uppercase">Private</Badge>}
                            </div>
                         </div>
                       ))}
                    </div>

                    <div className="p-4 border-t bg-card shrink-0">
                       <div className="flex gap-3">
                          <div className={cn(
                            "flex-1 flex gap-2 p-2 border rounded-md transition-all items-center shadow-inner",
                            isInternalMode ? "bg-orange-500/5 border-orange-500/20 ring-orange-500/5 focus-within:ring-4" : "bg-muted/10 border-border focus-within:ring-4 focus-within:ring-primary/5 focus-within:border-primary/40"
                          )}>
                             <Input 
                                className="border-none shadow-none focus-visible:ring-0 text-sm font-bold bg-transparent placeholder:text-muted-foreground/30" 
                                placeholder={isInternalMode ? (isRtl ? "اكتب ملاحظة داخلية سرية..." : "Type internal confidential note...") : (isRtl ? "اكتب ردك هنا للعميل..." : "Type your reply to customer...")}
                                value={msgInput}
                                onChange={(e) => setMsgInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                             />
                             <Button variant="ghost" size="icon" className="h-9 w-9 rounded-md hover:bg-muted shrink-0"><Paperclip className="w-4 h-4" /></Button>
                          </div>
                          <Button 
                            className={cn(
                              "w-14 h-14 rounded-md shadow-xl transition-all active:scale-95 shrink-0 border-none", 
                              isInternalMode ? "bg-orange-600 hover:bg-orange-700 shadow-orange-500/20" : "bg-premium-gradient shadow-primary/20"
                            )}
                            onClick={handleSendMessage}
                            disabled={!msgInput.trim()}
                          >
                             <Send className={cn("w-6 h-6 text-white", isRtl ? "-rotate-[135deg]" : "rotate-45")} />
                          </Button>
                       </div>
                    </div>
                 </Card>
              </TabsContent>

              <TabsContent value="timeline" className="m-0 animate-in fade-in duration-500">
                 <Card className="border-none shadow-sm bg-card overflow-hidden min-h-[600px] rounded-md border border-border/50">
                    <CardHeader className="border-b bg-muted/10 border-border/50">
                       <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                          <History className="w-4 h-4 text-primary" /> {isRtl ? 'سجل العمليات والتحويلات' : 'Detailed Timeline'}
                       </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 relative">
                       <div className={cn("absolute top-10 bottom-10 w-0.5 bg-border/40", isRtl ? "right-11" : "left-11")} />
                       <div className="space-y-10 relative">
                          {events?.map((event) => (
                            <div key={event.id} className="flex gap-5 items-start relative z-10 group">
                               <div className={cn(
                                 "w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-4 border-card shrink-0 transition-transform group-hover:scale-125",
                                 event.type === 'CREATE' ? "bg-purple-500" :
                                 event.type === 'STATUS_CHANGE' ? "bg-green-500" :
                                 event.type === 'INTERNAL_NOTE' ? "bg-orange-500" :
                                 "bg-blue-500"
                               )}>
                                  <div className="w-1.5 h-1.5 bg-white rounded-full" />
                               </div>
                               <div className="flex-1 flex flex-col gap-1.5 pt-0.5">
                                  <div className="flex justify-between items-center">
                                     <span className="text-[12px] font-black text-foreground/80">{isRtl ? event.descriptionAr : event.descriptionEn}</span>
                                     <span className="text-[9px] text-muted-foreground font-mono bg-muted/50 px-2 py-1 rounded-md border border-border/30">
                                       {event.createdAt ? format(event.createdAt.toDate(), 'yyyy-MM-dd HH:mm') : '...'}
                                     </span>
                                  </div>
                                  <div className="flex items-center gap-3">
                                     <span className="text-[8px] font-black uppercase flex items-center gap-1.5 bg-primary/5 text-primary px-2 py-1 rounded-md border border-primary/10">
                                        <User className="w-3 h-3" /> {event.actorName} ({t(event.actorType.toLowerCase() as any)})
                                     </span>
                                  </div>
                               </div>
                            </div>
                          ))}
                       </div>
                    </CardContent>
                 </Card>
              </TabsContent>
           </Tabs>
        </div>
      </div>
    </div>
  );
}
