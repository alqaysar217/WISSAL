'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, serverTimestamp, addDoc } from 'firebase/firestore';
import { 
  ArrowRight, 
  Clock, 
  Hash, 
  MessageSquare, 
  History, 
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Complaint, ComplaintEvent } from '@/lib/types/wissal';
import { format } from 'date-fns';

const statusTranslation: Record<string, string> = {
  'NEW': 'جديد',
  'IN_REVIEW': 'قيد المراجعة',
  'SOLVED': 'تم الحل',
  'CLOSED': 'مغلق',
  'REJECTED': 'مرفوض'
};

export default function ComplaintDetail() {
  const router = useRouter();
  const params = useParams();
  const complaintId = params.id as string;
  const { user } = useUser();
  const firestore = useFirestore();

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
  const { data: events, isLoading: isEventsLoading } = useCollection<ComplaintEvent>(eventsQuery);

  const handleSend = async () => {
    if (!msgInput.trim() || !user || !complaintId) return;
    setIsSending(true);
    try {
      await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
        type: 'MESSAGE',
        actorId: user.uid,
        actorName: user.displayName || 'العميل',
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

  if (isCompLoading) return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 opacity-50">
       <Loader2 className="w-8 h-8 animate-spin text-primary" />
       <p className="text-xs font-bold">جاري فتح ملف البلاغ...</p>
    </div>
  );

  if (!complaint) return <div className="p-8 text-center font-bold">عذراً، البلاغ غير موجود.</div>;

  return (
    <div className="flex flex-col min-h-full bg-background animate-in fade-in duration-500">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b p-4 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-md">
           <ArrowRight className="w-5 h-5" />
        </Button>
        <div className="flex flex-col">
           <div className="flex items-center gap-2">
              <span className="text-sm font-black text-primary uppercase">{complaint.referenceNumber}</span>
              <Badge variant="outline" className="text-[9px] font-black border-none bg-primary/5 text-primary">
                 {statusTranslation[complaint.status] || complaint.status}
              </Badge>
           </div>
           <span className="text-[10px] text-muted-foreground font-medium">تقديم: {format(complaint.createdAt.toDate(), 'yyyy-MM-dd')}</span>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-6 pb-32">
        {/* Info Card */}
        <Card className="border-none shadow-sm bg-white/80 rounded-md overflow-hidden border border-primary/5">
           <CardHeader className="bg-muted/10 p-3 border-b">
              <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                 <AlertCircle className="w-4 h-4 text-primary" /> تفاصيل الطلب
              </CardTitle>
           </CardHeader>
           <CardContent className="p-4 space-y-4">
              <div className="space-y-1">
                 <span className="text-[10px] font-black text-muted-foreground uppercase">وصف المشكلة</span>
                 <p className="text-xs leading-relaxed font-medium text-foreground/80">{complaint.description}</p>
              </div>
              {Object.keys(complaint.dynamicFields || {}).length > 0 && (
                <div className="pt-2 grid grid-cols-1 gap-2">
                   {Object.entries(complaint.dynamicFields).map(([key, val]) => (
                     <div key={key} className="flex justify-between items-center p-2 bg-muted/20 rounded">
                        <span className="text-[10px] font-bold opacity-60 uppercase">{key}</span>
                        <span className="text-[10px] font-black">{String(val)}</span>
                     </div>
                   ))}
                </div>
              )}
           </CardContent>
        </Card>

        {/* Chat / Events */}
        <div className="flex flex-col gap-4">
           <h3 className="text-xs font-black uppercase flex items-center gap-2 px-1">
              <MessageSquare className="w-4 h-4 text-primary" /> الجدول الزمني والمحادثة
           </h3>
           
           <div className="flex flex-col gap-4">
              {events?.filter(e => e.type !== 'INTERNAL_NOTE').map(event => (
                <div key={event.id} className={cn(
                  "flex flex-col gap-1 max-w-[85%]",
                  event.actorType === 'CUSTOMER' ? "mr-auto items-end" : "ml-auto items-start"
                )}>
                   <div className={cn(
                     "p-3 rounded-md text-[12px] leading-relaxed shadow-sm",
                     event.actorType === 'CUSTOMER' ? "bg-premium-gradient text-white" : "bg-white border text-foreground"
                   )}>
                      {event.descriptionAr}
                   </div>
                   <span className="text-[9px] text-muted-foreground font-bold px-1 uppercase tracking-tighter">
                      {event.actorName} • {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm a') : '...'}
                   </span>
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* Reply Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-md border-t z-50">
         <div className="max-w-md mx-auto flex gap-2 items-center">
            <div className="flex-1 h-12 bg-muted/30 rounded-md border flex items-center px-3 focus-within:border-primary transition-all">
               <input 
                 className="w-full bg-transparent outline-none text-sm font-bold placeholder:text-muted-foreground/50" 
                 placeholder="اكتب ردك هنا..."
                 value={msgInput}
                 onChange={(e) => setMsgInput(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && handleSend()}
               />
            </div>
            <Button 
              size="icon" 
              className="h-12 w-12 rounded-md bg-premium-gradient shadow-lg"
              onClick={handleSend}
              disabled={!msgInput.trim() || isSending}
            >
               {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-5 h-5 -rotate-[135deg]" />}
            </Button>
         </div>
      </div>
    </div>
  );
}
