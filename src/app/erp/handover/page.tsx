'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  BellRing, 
  ArrowLeftRight, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  UserPlus,
  ArrowRight,
  ClipboardCheck,
  Send,
  History,
  Clock,
  ArrowDownCircle,
  ShieldCheck,
  Loader2,
  Search,
  User,
  Plus
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, where, serverTimestamp, addDoc, doc, updateDoc, getDocs, orderBy } from 'firebase/firestore';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

export default function HandoverManagement() {
  const { t, lang, userProfile } = useERP();
  const { user } = useUser();
  const { toast } = useToast();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);

  // States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [staffSearch, setStaffSearch] = useState('');
  const [activeStaff, setActiveStaff] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // جلب الموظفين النشطين في نفس القسم
  useEffect(() => {
    if (mounted && firestore && userProfile?.department) {
      const fetchStaff = async () => {
        const q = query(
          collection(firestore, 'users'), 
          where('department', '==', userProfile.department),
          where('role', 'in', ['ADMIN', 'MANAGER', 'EMPLOYEE'])
        );
        const snap = await getDocs(q);
        setActiveStaff(snap.docs.map(d => ({ id: d.id, ...d.data() })).filter((s: any) => s.id !== user?.uid));
      };
      fetchStaff();
    }
  }, [mounted, firestore, userProfile?.department, user?.uid]);

  // جلب الشكاوى المفتوحة المسندة للموظف الحالي ليتم تسليمها
  const myOpenTasksQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'complaints'),
      where('assignedTo', '==', user.uid),
      where('status', 'not-in', ['SOLVED', 'CLOSED', 'REJECTED', 'CANCELLED'])
    );
  }, [firestore, user?.uid]);
  const { data: myTasks } = useCollection(myOpenTasksQuery);

  // جلب تقارير التسليم الواردة (بانتظار التأكيد)
  const incomingHandoverQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'handovers'),
      where('targetStaffId', '==', user.uid),
      where('status', '==', 'PENDING')
    );
  }, [firestore, user?.uid]);
  const { data: incomingHandovers } = useCollection(incomingHandoverQuery);

  const handleCreateHandover = async () => {
    if (!selectedStaff || !firestore || !user || !myTasks) return;
    setIsSending(true);
    try {
      const taskIds = myTasks.map(t => t.id);
      await addDoc(collection(firestore, 'handovers'), {
        sourceStaffId: user.uid,
        sourceStaffName: userProfile?.name || 'Staff',
        targetStaffId: selectedStaff.id,
        targetStaffName: selectedStaff.name,
        department: userProfile?.department,
        taskIds: taskIds,
        status: 'PENDING',
        createdAt: serverTimestamp()
      });

      toast({ variant: "success", title: isRtl ? "تم إرسال التقرير" : "Handover Sent" });
      setIsCreateOpen(false);
      setSelectedStaff(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Error creating handover" });
    } finally {
      setIsSending(false);
    }
  };

  const handleAcceptHandover = async (handover: any) => {
    if (!firestore || !user || isAccepting) return;
    setIsAccepting(true);
    try {
      // 1. تحديث حالة التقرير
      await updateDoc(doc(firestore, 'handovers', handover.id), {
        status: 'ACCEPTED',
        acceptedAt: serverTimestamp()
      });

      // 2. نقل ملكية الشكاوى للموظف الجديد
      for (const taskId of handover.taskIds) {
        await updateDoc(doc(firestore, 'complaints', taskId), {
          assignedTo: user.uid,
          updatedAt: serverTimestamp()
        });

        await addDoc(collection(firestore, 'complaints', taskId, 'events'), {
          type: 'TRANSFER',
          actorId: user.uid,
          actorName: userProfile?.name || 'Staff',
          actorType: 'EMPLOYEE',
          descriptionAr: `تم استلام البلاغ عبر نظام تسليم الورديات من الموظف: ${handover.sourceStaffName}`,
          descriptionEn: `Task accepted via Shift Handover from: ${handover.sourceStaffName}`,
          createdAt: serverTimestamp(),
          metadata: { fromHandover: handover.id }
        });
      }

      toast({ variant: "success", title: isRtl ? "تم استلام المسؤولية" : "Handover Accepted" });
    } catch (e) {
      toast({ variant: "destructive", title: "Error accepting handover" });
    } finally {
      setIsAccepting(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="space-y-4 animate-in fade-in duration-700 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
            <ArrowLeftRight className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('handover')}</h1>
            <p className="text-muted-foreground text-xs font-medium">إدارة تبديل الورديات ونقل المسؤوليات بين طاقم العمل</p>
          </div>
        </div>
        <Button 
          onClick={() => setIsCreateOpen(true)}
          className="bg-premium-gradient border-none font-bold gap-2 h-11 px-6 shadow-lg shadow-primary/20 text-white"
        >
          <Send className="w-5 h-5" /> إنشاء تقرير تسليم
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {incomingHandovers && incomingHandovers.length > 0 ? incomingHandovers.map((h) => (
            <Card key={h.id} className="border-none shadow-xl relative overflow-hidden bg-card rounded-2xl border-t-4 border-orange-500">
              <CardHeader className="pb-6 border-b bg-muted/10">
                <div className="flex justify-between items-start">
                   <div className="space-y-1">
                      <CardTitle className="text-xl font-black">تقرير تسليم وارد</CardTitle>
                      <CardDescription className="text-xs font-bold text-primary flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> {h.createdAt ? format(h.createdAt.toDate(), 'HH:mm a') : '...'}
                      </CardDescription>
                   </div>
                   <Badge className="bg-orange-500 text-white animate-pulse px-3 py-1.5 rounded-lg text-[9px] font-black uppercase">بانتظار قبولك</Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-8 space-y-8">
                 <div className="flex items-center gap-8 justify-center">
                    <div className="text-center space-y-2">
                       <Avatar className="w-16 h-16 mx-auto"><AvatarFallback className="bg-primary/10 text-primary font-black">{h.sourceStaffName.charAt(0)}</AvatarFallback></Avatar>
                       <p className="text-xs font-black">{h.sourceStaffName}</p>
                       <p className="text-[9px] text-muted-foreground uppercase">الموظف المُسلّم</p>
                    </div>
                    <ArrowRight className={cn("w-8 h-8 text-primary/30", isRtl ? "rotate-180" : "")} />
                    <div className="text-center space-y-2">
                       <Avatar className="w-16 h-16 mx-auto border-2 border-primary"><AvatarFallback className="bg-primary text-white font-black">{userProfile?.name.charAt(0)}</AvatarFallback></Avatar>
                       <p className="text-xs font-black">أنت (المستلم)</p>
                       <p className="text-[9px] text-primary uppercase font-bold">وردية الاستلام</p>
                    </div>
                 </div>

                 <div className="p-4 bg-muted/30 rounded-xl border border-border/50">
                    <p className="text-[10px] font-black uppercase mb-3 flex items-center gap-2"><FileText className="w-4 h-4 text-primary" /> قائمة المهام المحولة ({h.taskIds?.length || 0})</p>
                    <div className="flex flex-col gap-2">
                       {h.taskIds?.slice(0, 3).map((tid: string, idx: number) => (
                         <div key={idx} className="bg-background p-2 rounded border border-border/30 text-[10px] font-bold">بلاك كود: {tid.substring(0, 8)}...</div>
                       ))}
                       {h.taskIds?.length > 3 && <p className="text-[9px] text-muted-foreground italic">+ {h.taskIds.length - 3} مهام أخرى</p>}
                    </div>
                 </div>

                 <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button onClick={() => handleAcceptHandover(h)} disabled={isAccepting} className="bg-green-600 hover:bg-green-700 text-white px-10 h-12 font-black shadow-lg shadow-green-500/20 rounded-xl">
                       {isAccepting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><ClipboardCheck className="w-5 h-5 ml-2" /> تأكيد استلام المسؤولية</>}
                    </Button>
                 </div>
              </CardContent>
            </Card>
          )) : (
            <Card className="border-none shadow-sm bg-card/50 rounded-2xl p-20 text-center border border-dashed opacity-40">
               <div className="flex flex-col items-center gap-4">
                  <ShieldCheck className="w-12 h-12 text-muted-foreground" />
                  <p className="text-sm font-bold">لا توجد تقارير تسليم معلقة حالياً في بريدك الوارد.</p>
               </div>
            </Card>
          )}
        </div>

        <div className="lg:col-span-4 space-y-6">
           <Card className="bg-premium-gradient border-none text-white rounded-2xl overflow-hidden relative shadow-2xl">
              <CardContent className="p-6 relative z-10">
                 <div className="flex flex-col gap-4">
                    <div className="p-3 bg-white/10 rounded-xl w-fit"><ShieldCheck className="w-6 h-6" /></div>
                    <p className="text-xl font-black">نظام المناوبات الآمن</p>
                    <p className="text-xs leading-relaxed opacity-70 font-medium">يضمن هذا النظام عدم ضياع أي بلاغ مصرفي عند تبديل الورديات، حيث يتم توثيق نقل الملكية في سجل التدقيق فور القبول.</p>
                 </div>
              </CardContent>
              <div className="absolute top-0 right-0 w-32 h-full bg-white/5 skew-x-[-20deg] translate-x-16" />
           </Card>

           <Card className="border-none shadow-sm rounded-2xl bg-card border border-border/50 overflow-hidden">
              <CardHeader className="bg-muted/10 border-b p-4">
                 <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2"><History className="w-4 h-4 text-primary" /> مهامك الحالية (بانتظار التسليم)</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                 {myTasks && myTasks.length > 0 ? (
                   <div className="p-4 flex flex-col gap-3">
                      <p className="text-[10px] font-bold text-muted-foreground italic">لديك {myTasks.length} بلاغات مفتوحة بانتظار تسليمها لزميلك في الوردية التالية.</p>
                      <Button variant="outline" onClick={() => setIsCreateOpen(true)} className="h-10 text-[10px] font-black w-full border-primary/20 text-primary hover:bg-primary/5 rounded-lg">بدء إجراء التسليم الآن</Button>
                   </div>
                 ) : (
                   <p className="p-8 text-center text-[10px] font-bold text-muted-foreground opacity-50 italic">ليس لديك مهام مفتوحة حالياً.</p>
                 )}
              </CardContent>
           </Card>
        </div>
      </div>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md rounded-2xl bg-card border-none shadow-2xl p-0 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-premium-gradient p-6 text-white shrink-0">
            <DialogHeader><DialogTitle className="text-xl font-black uppercase">إنشاء تقرير تسليم</DialogTitle></DialogHeader>
            <DialogDescription className="text-white/70 text-xs font-medium">اختر زميلك المناوب في الفترة التالية لنقل كافة بلاغاتك المفتوحة إليه.</DialogDescription>
          </div>
          <div className="p-8 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">اختيار الموظف المستلم</Label>
                <div className="relative">
                   <Search className="absolute top-1/2 -translate-y-1/2 right-3 w-4 h-4 text-muted-foreground" />
                   <Input value={staffSearch} onChange={e => setStaffSearch(e.target.value)} className="h-12 pr-10 font-bold bg-muted/20 border-primary/5 rounded-xl" placeholder="ابحث بالاسم..." />
                </div>
                <div className="max-h-48 overflow-y-auto custom-scrollbar border rounded-xl mt-2">
                   {activeStaff.filter(s => s.name.includes(staffSearch)).map(s => (
                     <button key={s.id} onClick={() => setSelectedStaff(s)} className={cn("w-full text-right p-3 hover:bg-primary/5 border-b last:border-0 flex items-center justify-between", selectedStaff?.id === s.id && "bg-primary/10 text-primary")}>
                        <div className="flex items-center gap-3">
                           <Avatar className="h-8 w-8"><AvatarFallback className="bg-muted text-[10px] font-black">{s.name.charAt(0)}</AvatarFallback></Avatar>
                           <span className="text-xs font-bold">{s.name}</span>
                        </div>
                        {selectedStaff?.id === s.id && <CheckCircle2 className="w-4 h-4" />}
                     </button>
                   ))}
                </div>
             </div>
          </div>
          <DialogFooter className="p-6 bg-muted/20 border-t gap-3 flex flex-row justify-end">
             <Button variant="ghost" onClick={() => setIsCreateOpen(false)} className="font-bold text-xs">إلغاء</Button>
             <Button onClick={handleCreateHandover} disabled={isSending || !selectedStaff} className="bg-premium-gradient px-12 h-11 text-xs font-black shadow-lg text-white border-none rounded-xl">
                {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'تأكيد وإرسال التقرير'}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CompactStat({ label, value, color, icon: Icon }: any) {
  return (
    <div className="flex items-center gap-2.5">
       <div className={cn("p-1.5 rounded-md", color.replace('text-', 'bg-') + '/10')}>
         <Icon className={cn("w-4 h-4", color)} />
       </div>
       <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-tight">{label}:</span>
          <span className={cn("text-sm font-black font-mono tracking-tighter", color)}>{value}</span>
       </div>
    </div>
  );
}
