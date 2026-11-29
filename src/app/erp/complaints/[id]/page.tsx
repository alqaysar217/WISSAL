'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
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
  MoreVertical,
  Send,
  Paperclip,
  FileText,
  BadgeCheck,
  ShieldAlert,
  Smartphone
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

// Mock Data representing Section 7 (Timeline) and Section 4.2 (Dynamic Fields)
const complaintData = {
  id: '1',
  ref: 'WD-2023-8842',
  status: 'IN_REVIEW',
  priority: 'HIGH',
  category: 'الحسابات المصرفية',
  type: 'مشكلة رصيد',
  customer: { name: 'سالم بن علي', phone: '0555123456', id: 'C-9902' },
  sla: { total: 24, used: 4, remaining: 20 },
  dynamicFields: [
    { label: 'رقم الحساب', value: '100299388422', sensitive: true },
    { label: 'نوع الحساب', value: 'جاري - أفراد' },
    { label: 'تاريخ العملية المشكو منها', value: '2023-11-25' },
    { label: 'المبلغ المتأثر', value: '250,000 ريال يمني' },
  ],
  timeline: [
    { type: 'CREATE', user: 'العميل', text: 'تم إنشاء الشكوى عبر التطبيق', date: '2023-11-28 09:00', department: 'العملاء' },
    { type: 'ASSIGN', user: 'النظام', text: 'تم إسناد الشكوى آلياً لقسم الحسابات', date: '2023-11-28 09:05', department: 'تقنية المعلومات' },
    { type: 'STATUS_CHANGE', user: 'أحمد (أنت)', text: 'تغيير الحالة إلى "قيد المراجعة"', date: '2023-11-28 10:00', department: 'الحسابات' },
    { type: 'MESSAGE', user: 'أحمد (أنت)', text: 'تم طلب كشف حساب يدوي من قسم العمليات', date: '2023-11-28 11:30', department: 'الحسابات', isInternal: true },
  ]
};

export default function ComplaintDetails() {
  const router = useRouter();
  const [msgInput, setMsgInput] = useState('');
  const [isInternalMode, setIsInternalMode] = useState(false);

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500 max-w-[1600px] mx-auto">
      {/* Top Header Actions */}
      <div className="flex justify-between items-center bg-white p-4 rounded-md shadow-sm border border-slate-50 sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-md">
            <ArrowRight className="w-5 h-5" />
          </Button>
          <div className="flex flex-col">
             <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-primary">{complaintData.ref}</h1>
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100 text-[10px] font-bold">قيد المراجعة</Badge>
                <Badge className="bg-orange-500 text-white border-none text-[10px] font-bold">أولوية عالية</Badge>
             </div>
             <p className="text-[11px] text-muted-foreground font-medium">القسم الحالي: إدارة الحسابات والعمليات المصرفية</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-9 text-[11px] font-bold gap-2 border-primary/10">
            <ArrowLeftRight className="w-3.5 h-3.5" /> تحويل لقسم آخر
          </Button>
          <Button variant="outline" className="h-9 text-[11px] font-bold gap-2 border-primary/10">
            <AlertTriangle className="w-3.5 h-3.5 text-orange-500" /> تصعيد للمشرف
          </Button>
          <Button className="h-9 text-[11px] font-bold gap-2 bg-green-600 hover:bg-green-700 border-none">
            <CheckCircle2 className="w-3.5 h-3.5" /> تقديم الحل النهائي
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Complaint & Customer Data */}
        <div className="lg:col-span-1 flex flex-col gap-6">
           {/* Customer Info Card */}
           <Card className="border-none shadow-sm overflow-hidden bg-white">
              <CardHeader className="bg-slate-50/50 pb-3 border-b">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" /> بيانات العميل
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex flex-col gap-4">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-md bg-premium-gradient flex items-center justify-center text-white font-bold text-lg">س</div>
                    <div className="flex flex-col">
                       <span className="text-sm font-bold">{complaintData.customer.name}</span>
                       <span className="text-[11px] text-muted-foreground ltr">{complaintData.customer.phone}</span>
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="flex flex-col gap-1 p-2 bg-slate-50 rounded-md">
                       <span className="text-[9px] text-muted-foreground font-bold">رقم العميل</span>
                       <span className="text-[11px] font-bold">{complaintData.customer.id}</span>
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

           {/* Dynamic Fields - Section 4.2 */}
           <Card className="border-none shadow-sm overflow-hidden bg-white">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" /> حقول الشكوى التفصيلية
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                 {complaintData.dynamicFields.map((field, idx) => (
                   <div key={idx} className="flex flex-col gap-1 border-b border-slate-50 pb-2 last:border-0 last:pb-0">
                      <span className="text-[10px] text-muted-foreground font-bold">{field.label}</span>
                      <span className={cn("text-xs font-bold", field.sensitive ? "text-primary tracking-widest" : "text-foreground")}>
                        {field.value}
                      </span>
                   </div>
                 ))}
                 <div className="pt-2">
                    <span className="text-[10px] text-muted-foreground font-bold mb-1 block">وصف المشكلة</span>
                    <p className="text-xs leading-relaxed text-slate-700 bg-blue-50/30 p-3 rounded-md border border-blue-100/50">
                      لقد تم خصم مبلغ ٢٥٠ ألف ريال من حسابي دون أن تظهر لي رسالة تأكيد، وعند مراجعة الصراف أخبرني أن العملية معلقة. يرجى إعادة المبلغ بأسرع وقت.
                    </p>
                 </div>
              </CardContent>
           </Card>

           {/* SLA Tracker - Section 6 */}
           <Card className="border-none shadow-sm bg-premium-gradient text-white">
              <CardContent className="p-5 flex flex-col gap-4">
                 <div className="flex justify-between items-center">
                    <span className="text-xs font-bold opacity-80 flex items-center gap-2">
                       <Clock className="w-4 h-4" /> مؤقت اتفاقية الخدمة (SLA)
                    </span>
                    <span className="text-xs font-bold">باقي {complaintData.sla.remaining} ساعة</span>
                 </div>
                 <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                    <div className="h-full bg-white animate-pulse" style={{ width: '25%' }} />
                 </div>
                 <p className="text-[10px] font-medium opacity-70">
                    تم استهلاك ٤ ساعات من إجمالي ٢٤ ساعة مخصصة لمعالجة هذا النوع من البلاغات.
                 </p>
              </CardContent>
           </Card>
        </div>

        {/* Center/Right Column: Main Work Area - Tabs & Interaction */}
        <div className="lg:col-span-2 flex flex-col gap-6">
           <Tabs defaultValue="interaction" className="w-full">
              <TabsList className="w-full bg-white border border-slate-100 h-12 p-1 justify-start gap-2 shadow-sm mb-4">
                 <TabsTrigger value="interaction" className="data-[state=active]:bg-primary data-[state=active]:text-white text-xs font-bold rounded-md px-6">
                   <MessageSquare className="w-4 h-4 ml-2" /> المحادثة والحل
                 </TabsTrigger>
                 <TabsTrigger value="timeline" className="data-[state=active]:bg-primary data-[state=active]:text-white text-xs font-bold rounded-md px-6">
                   <History className="w-4 h-4 ml-2" /> السجل الزمني (Timeline)
                 </TabsTrigger>
              </TabsList>

              <TabsContent value="interaction" className="flex flex-col gap-4 m-0">
                 {/* Communication Area */}
                 <Card className="border-none shadow-sm h-[600px] flex flex-col bg-white overflow-hidden">
                    <div className="p-3 border-b bg-slate-50/50 flex justify-between items-center">
                       <div className="flex items-center gap-4">
                          <button 
                            onClick={() => setIsInternalMode(false)}
                            className={cn("text-[10px] font-bold px-3 py-1.5 rounded-md transition-all", !isInternalMode ? "bg-primary text-white" : "text-muted-foreground hover:bg-slate-100")}
                          >رسالة للعميل</button>
                          <button 
                            onClick={() => setIsInternalMode(true)}
                            className={cn("text-[10px] font-bold px-3 py-1.5 rounded-md transition-all", isInternalMode ? "bg-orange-500 text-white" : "text-muted-foreground hover:bg-slate-100")}
                          >ملاحظة داخلية (سري)</button>
                       </div>
                       <Badge variant="outline" className="text-[9px] font-bold text-slate-400 border-slate-200">
                          {isInternalMode ? 'وضع المناقشة الداخلية' : 'وضع التواصل المباشر'}
                       </Badge>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30">
                       {/* Sample Interactions */}
                       <div className="flex flex-col gap-1 items-start max-w-[80%]">
                          <div className="p-3 bg-white border rounded-md text-[13px] leading-relaxed shadow-sm">
                             مرحباً بكم في بنك بن دول. نعتذر عن الإزعاج، لقد تم استلام بلاغكم وجاري التحقق من العملية مع النظام الرئيسي.
                          </div>
                          <span className="text-[9px] text-muted-foreground px-1 font-bold">أحمد • قسم الحسابات • 10:15 ص</span>
                       </div>

                       <div className="flex flex-col gap-1 items-end mr-auto max-w-[80%]">
                          <div className="p-3 bg-primary/10 border border-primary/10 rounded-md text-[13px] leading-relaxed shadow-sm text-primary font-medium">
                             شكراً لكم. أرجو إفادتي إذا كنتم بحاجة لأي مستند إضافي من تطبيقي.
                          </div>
                          <span className="text-[9px] text-muted-foreground px-1 font-bold">العميل • 10:20 ص</span>
                       </div>

                       <div className="flex flex-col gap-1 items-start max-w-[80%]">
                          <div className="p-3 bg-orange-50 border border-orange-100 rounded-md text-[12px] leading-relaxed shadow-sm text-orange-800 italic">
                             [ملاحظة داخلية]: يرجى من قسم العمليات مطابقة كشف الحساب المرفق مع رصيد العميل الحالي في Core Banking.
                          </div>
                          <span className="text-[9px] text-orange-600 px-1 font-bold">أحمد • ملاحظة فنية • 11:30 ص</span>
                       </div>
                    </div>

                    <div className="p-4 border-t bg-white">
                       <div className="flex gap-2">
                          <div className="flex-1 flex gap-2 p-1.5 border rounded-md focus-within:ring-2 ring-primary/10 transition-all items-center">
                             <Input 
                                className="border-none shadow-none focus-visible:ring-0 text-sm" 
                                placeholder={isInternalMode ? "اكتب ملاحظة داخلية للأقسام..." : "اكتب رسالة للعميل تظهر في تطبيقه..."}
                                value={msgInput}
                                onChange={(e) => setMsgInput(e.target.value)}
                             />
                             <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                                <Paperclip className="w-4 h-4" />
                             </Button>
                          </div>
                          <Button 
                            className={cn("w-12 h-12 rounded-md transition-all shrink-0", isInternalMode ? "bg-orange-500 hover:bg-orange-600" : "bg-primary")}
                            disabled={!msgInput.trim()}
                          >
                             <Send className="w-5 h-5 -rotate-[135deg]" />
                          </Button>
                       </div>
                    </div>
                 </Card>
              </TabsContent>

              <TabsContent value="timeline" className="m-0">
                 <Card className="border-none shadow-sm bg-white overflow-hidden min-h-[600px]">
                    <CardHeader className="border-b">
                       <CardTitle className="text-sm font-bold">التسلسل الزمني الكامل للأحداث (Audit Trail)</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 relative">
                       <div className="absolute right-9 top-6 bottom-6 w-0.5 bg-slate-100" />
                       <div className="space-y-8 relative">
                          {complaintData.timeline.map((event, idx) => (
                            <div key={idx} className="flex gap-4 items-start relative z-10">
                               <div className={cn(
                                 "w-6 h-6 rounded-full flex items-center justify-center shadow-sm border-2 border-white shrink-0",
                                 event.type === 'CREATE' ? "bg-purple-500" :
                                 event.type === 'ASSIGN' ? "bg-blue-500" :
                                 event.type === 'STATUS_CHANGE' ? "bg-green-500" : "bg-slate-400"
                               )}>
                                  <div className="w-1.5 h-1.5 bg-white rounded-full" />
                               </div>
                               <div className="flex-1 flex flex-col gap-1 pt-0.5">
                                  <div className="flex justify-between items-center">
                                     <span className="text-[11px] font-bold text-foreground">{event.text}</span>
                                     <span className="text-[10px] text-muted-foreground font-medium">{event.date}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                                     <span className="flex items-center gap-1 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                                        <User className="w-2.5 h-2.5" /> {event.user}
                                     </span>
                                     <span className="flex items-center gap-1 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                                        <Building2 className="w-2.5 h-2.5" /> {event.department}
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
