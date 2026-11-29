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
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Complaint, ComplaintEvent, ComplaintStatus } from '@/lib/types/wissal';
import { format } from 'date-fns';

export default function ComplaintDetails() {
  const router = useRouter();
  const params = useParams();
  const complaintId = params.id as string;
  const { user } = useUser();
  const firestore = useFirestore();

  const [msgInput, setMsgInput] = useState('');
  const [isInternalMode, setIsInternalMode] = useState(false);

  // 1. Fetch Complaint Data - Guard with user auth
  const complaintRef = useMemoFirebase(() => 
    (complaintId && user) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  // 2. Fetch Timeline Events - Guard with user auth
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
        actorName: user.displayName || 'موظف وصال',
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
      actorName: user.displayName || 'موظف وصال',
      actorType: 'EMPLOYEE',
      descriptionAr: `تغيير الحالة إلى "${label}"`,
      descriptionEn: `Status changed to "${newStatus}"`,
      createdAt: serverTimestamp(),
    });
  };

  if (isCompLoading) return <div className="flex items-center justify-center h-screen"><Loader2 className="animate-spin" /></div>;
  if (!complaint) return <div className="p-8 text-center">البلاغ غير موجود</div>;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500 max-w-[1600px] mx-auto pb-8">
      {/* Top Header Actions */}
      <div className="flex justify-between items-center bg-white p-4 rounded-md shadow-sm border border-slate-100 sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-md">
            <ArrowRight className="w-5 h-5" />
          </Button>
          <div className="flex flex-col">
             <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-primary">{complaint.referenceNumber}</h1>
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100 text-[10px] font-bold">
                  {complaint.status}
                </Badge>
                <Badge className={cn(
                  "text-white border-none text-[10px] font-bold",
                  complaint.priority === 'CRITICAL' ? "bg-destructive" : "bg-orange-500"
                )}>
                  {complaint.priority}
                </Badge>
             </div>
             <p className="text-[11px] text-muted-foreground font-medium">القسم الحالي: {complaint.assignedDepartment || 'بانتظار التوجيه'}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-9 text-[11px] font-bold gap-2 border-primary/10" onClick={() => handleStatusChange('IN_REVIEW', 'قيد المراجعة')}>
            <ShieldAlert className="w-3.5 h-3.5 text-blue-500" /> البدء بالمراجعة
          </Button>
          <Button variant="outline" className="h-9 text-[11px] font-bold gap-2 border-primary/10">
            <ArrowLeftRight className="w-3.5 h-3.5" /> تحويل لقسم آخر
          </Button>
          <Button className="h-9 text-[11px] font-bold gap-2 bg-green-600 hover:bg-green-700 border-none" onClick={() => handleStatusChange('SOLVED', 'تم الحل')}>
            <CheckCircle2 className="w-3.5 h-3.5" /> تقديم الحل النهائي
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Static & Dynamic Data */}
        <div className="lg:col-span-1 flex flex-col gap-6">
           <Card className="border-none shadow-sm overflow-hidden bg-white">
              <CardHeader className="bg-slate-50/50 pb-3 border-b">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" /> بيانات العميل
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex flex-col gap-4">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-md bg-premium-gradient flex items-center justify-center text-white font-bold text-lg">
                      {complaint.customerName.charAt(0)}
                    </div>
                    <div className="flex flex-col">
                       <span className="text-sm font-bold">{complaint.customerName}</span>
                       <span className="text-[11px] text-muted-foreground ltr">{complaint.customerPhone}</span>
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="flex flex-col gap-1 p-2 bg-slate-50 rounded-md">
                       <span className="text-[9px] text-muted-foreground font-bold">رقم العميل</span>
                       <span className="text-[11px] font-bold">{complaint.customerId.substring(0, 8)}</span>
                    </div>
                    <div className="flex flex-col gap-1 p-2 bg-slate-50 rounded-md">
                       <span className="text-[9px] text-muted-foreground font-bold">قناة الورود</span>
                       <span className="text-[11px] font-bold flex items-center gap-1">
                          <Smartphone className="w-3 h-3" /> تطبيق وصال
                       </span>
                    </div>
                 </div>
              </CardContent>
           </Card>

           <Card className="border-none shadow-sm overflow-hidden bg-white">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" /> الحقول التفصيلية
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                 {Object.entries(complaint.dynamicFields).map(([key, value]) => (
                   <div key={key} className="flex flex-col gap-1 border-b border-slate-50 pb-2 last:border-0 last:pb-0">
                      <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">{key}</span>
                      <span className="text-xs font-bold text-foreground">{String(value)}</span>
                   </div>
                 ))}
                 <div className="pt-2">
                    <span className="text-[10px] text-muted-foreground font-bold mb-1 block">وصف المشكلة</span>
                    <p className="text-xs leading-relaxed text-slate-700 bg-blue-50/30 p-3 rounded-md border border-blue-100/50">
                      {complaint.description}
                    </p>
                 </div>
              </CardContent>
           </Card>
        </div>

        {/* Center/Right Column: Timeline & Interaction */}
        <div className="lg:col-span-2 flex flex-col gap-6">
           <Tabs defaultValue="interaction" className="w-full">
              <TabsList className="w-full bg-white border border-slate-100 h-12 p-1 justify-start gap-2 shadow-sm mb-4">
                 <TabsTrigger value="interaction" className="data-[state=active]:bg-primary data-[state=active]:text-white text-xs font-bold rounded-md px-6">
                   <MessageSquare className="w-4 h-4 ml-2" /> المحادثة والحل
                 </TabsTrigger>
                 <TabsTrigger value="timeline" className="data-[state=active]:bg-primary data-[state=active]:text-white text-xs font-bold rounded-md px-6">
                   <History className="w-4 h-4 ml-2" /> سجل الأحداث (Timeline)
                 </TabsTrigger>
              </TabsList>

              <TabsContent value="interaction" className="flex flex-col gap-4 m-0">
                 <Card className="border-none shadow-sm h-[550px] flex flex-col bg-white overflow-hidden">
                    <div className="p-3 border-b bg-slate-50/50 flex justify-between items-center">
                       <div className="flex items-center gap-4">
                          <button 
                            onClick={() => setIsInternalMode(false)}
                            className={cn("text-[10px] font-bold px-3 py-1.5 rounded-md transition-all", !isInternalMode ? "bg-primary text-white" : "text-muted-foreground hover:bg-slate-100")}
                          >رسالة للعميل</button>
                          <button 
                            onClick={() => setIsInternalMode(true)}
                            className={cn("text-[10px] font-bold px-3 py-1.5 rounded-md transition-all", isInternalMode ? "bg-orange-500 text-white" : "text-muted-foreground hover:bg-slate-100")}
                          >ملاحظة داخلية</button>
                       </div>
                       <Badge variant="outline" className="text-[9px] font-bold text-slate-400 border-slate-200">
                          {isInternalMode ? 'الوضع السري' : 'الوضع العام'}
                       </Badge>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30">
                       {events?.filter(e => e.type === 'MESSAGE' || e.type === 'INTERNAL_NOTE').map(event => (
                         <div key={event.id} className={cn("flex flex-col gap-1 max-w-[80%]", event.actorType === 'CUSTOMER' ? "mr-auto items-end" : "items-start")}>
                            <div className={cn(
                              "p-3 rounded-md text-[13px] leading-relaxed shadow-sm",
                              event.type === 'INTERNAL_NOTE' ? "bg-orange-50 border-orange-100 text-orange-800 italic" : 
                              event.actorType === 'CUSTOMER' ? "bg-primary/10 border-primary/10 text-primary" : "bg-white border"
                            )}>
                              {event.descriptionAr}
                            </div>
                            <span className="text-[9px] text-muted-foreground px-1 font-bold">
                              {event.actorName} • {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm a') : '...'}
                            </span>
                         </div>
                       ))}
                    </div>

                    <div className="p-4 border-t bg-white">
                       <div className="flex gap-2">
                          <div className="flex-1 flex gap-2 p-1.5 border rounded-md focus-within:ring-2 ring-primary/10 items-center">
                             <Input 
                                className="border-none shadow-none focus-visible:ring-0 text-sm" 
                                placeholder={isInternalMode ? "اكتب ملاحظة داخلية للأقسام..." : "اكتب رسالة للعميل تظهر في تطبيقه..."}
                                value={msgInput}
                                onChange={(e) => setMsgInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                             />
                             <Button variant="ghost" size="icon" className="h-8 w-8"><Paperclip className="w-4 h-4" /></Button>
                          </div>
                          <Button 
                            className={cn("w-12 h-12 rounded-md", isInternalMode ? "bg-orange-500 hover:bg-orange-600" : "bg-primary")}
                            onClick={handleSendMessage}
                            disabled={!msgInput.trim()}
                          >
                             <Send className="w-5 h-5 -rotate-[135deg]" />
                          </Button>
                       </div>
                    </div>
                 </Card>
              </TabsContent>

              <TabsContent value="timeline" className="m-0">
                 <Card className="border-none shadow-sm bg-white overflow-hidden min-h-[550px]">
                    <CardHeader className="border-b">
                       <CardTitle className="text-sm font-bold">التسلسل الزمني الكامل للأحداث (Audit Trail)</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 relative">
                       <div className="absolute right-9 top-6 bottom-6 w-0.5 bg-slate-100" />
                       <div className="space-y-8 relative">
                          {events?.map((event) => (
                            <div key={event.id} className="flex gap-4 items-start relative z-10">
                               <div className={cn(
                                 "w-6 h-6 rounded-full flex items-center justify-center shadow-sm border-2 border-white shrink-0",
                                 event.type === 'CREATE' ? "bg-purple-500" :
                                 event.type === 'STATUS_CHANGE' ? "bg-green-500" : "bg-blue-500"
                               )}>
                                  <div className="w-1.5 h-1.5 bg-white rounded-full" />
                               </div>
                               <div className="flex-1 flex flex-col gap-1 pt-0.5">
                                  <div className="flex justify-between items-center">
                                     <span className="text-[11px] font-bold text-foreground">{event.descriptionAr}</span>
                                     <span className="text-[10px] text-muted-foreground font-medium">
                                       {event.createdAt ? format(event.createdAt.toDate(), 'yyyy-MM-dd HH:mm') : '...'}
                                     </span>
                                  </div>
                                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                                     <span className="flex items-center gap-1 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                                        <User className="w-2.5 h-2.5" /> {event.actorName} ({event.actorType})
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
