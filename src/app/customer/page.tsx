'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  PlusCircle, 
  ChevronLeft, 
  ShieldCheck, 
  AlertCircle,
  ArrowRight,
  Clock,
  Loader2,
  Inbox,
  CheckCircle2,
  Layers
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Complaint } from '@/lib/types/wissal';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useCustomer } from '@/context/customer-context';

export default function CustomerHome() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang, userProfile } = useCustomer();
  const isRtl = lang === 'ar';
  
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // جلب البلاغات المرتبطة بالمستخدم
  const latestQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'complaints'),
      where('customerId', '==', user.uid)
    );
  }, [firestore, user?.uid]);

  const { data: rawComplaints, isLoading } = useCollection<Complaint>(latestQuery);

  // ترتيب وتحديد آخر بلاغين في الذاكرة
  const latestComplaints = useMemo(() => {
    if (!rawComplaints) return [];
    return [...rawComplaints]
      .filter(c => c.status !== 'DELETED_BY_CUSTOMER')
      .sort((a, b) => {
        const dateA = a.createdAt?.toMillis() || 0;
        const dateB = b.createdAt?.toMillis() || 0;
        return dateB - dateA;
      })
      .slice(0, 2);
  }, [rawComplaints]);

  if (!mounted) return (
    <div className="flex flex-col items-center justify-center min-h-screen opacity-30">
       <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="flex flex-col gap-5 p-4 pt-2 pb-24 relative min-h-full overflow-hidden transition-colors">
      {/* 1. الخلفية الهندسية المتطورة (Grid & Lines) */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {/* خطوط الشبكة التقنية */}
        <div className="absolute inset-0 opacity-[0.05] dark:opacity-[0.1]" 
          style={{ 
            backgroundImage: `linear-gradient(#0c46b1 1px, transparent 1px), linear-gradient(90deg, #0c46b1 1px, transparent 1px)`,
            backgroundSize: '40px 40px'
          }} 
        />
        {/* الوهج الديكوري */}
        <div className="absolute -top-[10%] -right-[20%] w-[300px] h-[300px] bg-primary/10 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute top-[40%] -left-[10%] w-[200px] h-[200px] bg-primary/5 rounded-full blur-[80px]" />
      </div>

      <div className="relative z-10 flex flex-col gap-5">
        {/* ترحيب المستخدم */}
        <div className={cn("flex items-center justify-between px-1", isRtl ? "flex-row" : "flex-row-reverse")}>
          <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
            <div className="flex items-center gap-2">
               <h1 className="text-lg font-black tracking-tight text-foreground">{t('welcome_back')}</h1>
            </div>
            <p className="text-muted-foreground text-[10px] font-bold opacity-70">{userProfile?.name || '...'}</p>
          </div>
        </div>

        {/* بطاقة تقديم بلاغ جديد (Hero) */}
        <Link href="/customer/complaints/new">
          <Card className="bg-premium-gradient border-none text-white overflow-hidden relative group active:scale-[0.98] transition-all duration-300 shadow-2xl shadow-primary/20 rounded-2xl min-h-[110px]">
            <CardContent className="p-5">
              <div className="flex justify-between items-center relative z-10 h-full">
                <div className={cn("flex flex-col gap-1 flex-1", isRtl ? "text-right" : "text-left")}>
                  <h2 className="text-base font-black leading-none">{t('submit_new_complaint')}</h2>
                  <p className="text-white/70 text-[9px] max-w-[180px] leading-relaxed font-medium">{t('tell_us_details')}</p>
                  <div className="mt-2 inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-md px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border border-white/10 hover:bg-white/20 transition-all w-fit">
                    {t('start_now')} <ArrowRight className={cn("w-3 h-3 transition-transform group-hover:translate-x-1", isRtl ? "rotate-180 group-hover:-translate-x-1" : "")} />
                  </div>
                </div>
                <div className="relative shrink-0">
                   {/* الحاوية البيضاء - زوايا حادة */}
                   <div className="w-14 h-14 bg-white rounded-sm flex items-center justify-center shadow-lg transform group-hover:rotate-12 transition-transform duration-500 overflow-hidden p-0.5">
                      <Image 
                        src={placeholderImages.newComplaintIcon.src} 
                        alt="New" 
                        fill 
                        unoptimized 
                        className="object-contain" 
                      />
                   </div>
                </div>
              </div>
            </CardContent>
            {/* زخرفة داخلية */}
            <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white/5 rounded-full blur-xl" />
          </Card>
        </Link>

        {/* شبكة البطاقات الإبداعية (وصال الذكي ومتابعة البلاغات) */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/customer/ai" className="block">
            <Card className="bg-card/40 backdrop-blur-md border border-primary/10 shadow-xl shadow-primary/5 hover:shadow-primary/15 transition-all active:scale-[0.95] rounded-2xl overflow-hidden group border-b-4 border-b-primary/40 h-full">
              <CardContent className="p-4 flex flex-col items-center gap-2 text-center h-full justify-center">
                {/* الدائرة المتوهجة للأيقونة */}
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl group-hover:blur-2xl transition-all scale-110" />
                  <div className="w-16 h-16 bg-background/80 rounded-full border-2 border-primary/10 shadow-xl flex items-center justify-center relative z-10 overflow-hidden group-hover:scale-105 transition-transform">
                    {/* استخدام حاوية داخلية بحجم محدد لضمان التصغير الفعلي */}
                    <div className="relative w-10 h-10">
                      <Image 
                        src={placeholderImages.aiChatIcon.src} 
                        alt="Wissal AI" 
                        fill 
                        unoptimized 
                        className="object-contain" 
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-0.5">
                  <h3 className="font-black text-[13px] text-primary uppercase tracking-tight">{t('wissal_ai_nav')}</h3>
                  <p className="text-[8px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">AI Assistant</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/customer/complaints" className="block">
            <Card className="bg-card/40 backdrop-blur-md border border-primary/10 shadow-xl shadow-primary/5 hover:shadow-primary/15 transition-all active:scale-[0.95] rounded-2xl overflow-hidden group border-b-4 border-b-primary/40 h-full">
              <CardContent className="p-4 flex flex-col items-center gap-2 text-center h-full justify-center">
                {/* الدائرة المتوهجة للأيقونة */}
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl group-hover:blur-2xl transition-all scale-110" />
                  <div className="w-16 h-16 bg-background/80 rounded-full border-2 border-primary/10 shadow-xl flex items-center justify-center relative z-10 overflow-hidden group-hover:scale-105 transition-transform">
                    {/* استخدام حاوية داخلية بحجم محدد لضمان التصغير الفعلي */}
                    <div className="relative w-10 h-10">
                      <Image 
                        src={placeholderImages.callCenterIcon.src} 
                        alt="Complaints" 
                        fill 
                        unoptimized 
                        className="object-contain" 
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-0.5">
                  <h3 className="font-black text-[13px] text-primary uppercase tracking-tight">{t('follow_up_complaints')}</h3>
                  <p className="text-[8px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">Track Status</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* النشاط الأخير بتصميم نقي */}
        <div className="flex flex-col gap-3 mt-1">
          <div className="flex justify-between items-center px-1">
            <div className="flex items-center gap-2">
               <Layers className="w-3.5 h-3.5 text-primary/60" />
               <h3 className="font-black text-[14px] tracking-tight">{t('recent_activity')}</h3>
            </div>
            <Link href="/customer/complaints" className="text-primary text-[9px] flex items-center gap-0.5 font-black uppercase tracking-tighter hover:underline">
              {t('view_history')}
              <ChevronLeft className={cn("w-3 h-3", !isRtl && "rotate-180")} />
            </Link>
          </div>
          
          {isLoading ? (
            <div className="p-10 flex justify-center opacity-30">
               <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : latestComplaints && latestComplaints.length > 0 ? (
            <div className="flex flex-col gap-2.5">
               {latestComplaints.map(comp => (
                 <Link href={`/customer/complaints/${comp.id}`} key={comp.id}>
                    <Card className="bg-card/60 backdrop-blur-sm border border-primary/5 rounded-xl shadow-sm hover:shadow-md transition-all active:scale-[0.99] group overflow-hidden">
                       <CardContent className="p-3.5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5 flex-1 min-w-0">
                             <div className="w-9 h-9 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-all">
                                <Inbox className="w-4.5 h-4.5" />
                             </div>
                             <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                                <span className="text-[12px] font-bold text-foreground line-clamp-1 group-hover:text-primary transition-colors">{comp.description}</span>
                                <div className="flex items-center gap-2">
                                   <span className="text-[8px] text-muted-foreground flex items-center gap-1 font-bold uppercase">
                                      <Clock className="w-2.5 h-2.5 opacity-40" /> {comp.createdAt ? format(comp.createdAt.toDate(), 'yyyy-MM-dd') : '...'}
                                   </span>
                                </div>
                             </div>
                          </div>
                          
                          <div className="flex items-center gap-2 shrink-0">
                            <Badge variant="outline" className="text-[8px] font-black border-none bg-primary/5 text-primary px-1.5 py-0.5 rounded uppercase">
                                {t(`status_${comp.status.toLowerCase()}` as any)}
                            </Badge>
                            <ChevronLeft className={cn("w-3.5 h-3.5 text-muted-foreground/30", !isRtl && "rotate-180")} />
                          </div>
                       </CardContent>
                    </Card>
                 </Link>
               ))}
            </div>
          ) : (
            <Card className="border-dashed border-2 bg-muted/20 backdrop-blur-sm rounded-2xl border-primary/10">
              <CardContent className="p-8 flex flex-col items-center text-center gap-3">
                <div className="w-12 h-12 bg-background rounded-2xl flex items-center justify-center shadow-lg border border-primary/5">
                  <AlertCircle className="w-6 h-6 text-muted-foreground/20" />
                </div>
                <div className="flex flex-col gap-1">
                  <p className="font-black text-xs">{t('no_active_requests')}</p>
                  <p className="text-[10px] text-muted-foreground px-6 leading-relaxed font-medium">
                    {isRtl ? 'سجل تفاعلك سيظهر هنا بمجرد البدء في استخدام خدماتنا.' : 'Your interaction history will appear here once you start using our services.'}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* تنبيه أمني بتصميم مميز */}
        <Card className="bg-primary/5 border-none mt-1 rounded-2xl border border-primary/10 relative overflow-hidden">
          <CardContent className="p-3.5 flex gap-3.5 items-center relative z-10">
            <div className="p-2.5 bg-background rounded-xl shadow-xl shadow-primary/5 shrink-0 border border-primary/5">
              <ShieldCheck className="w-4.5 h-4.5 text-primary" />
            </div>
            <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
              <h4 className="text-[11px] font-black uppercase tracking-tight text-primary">{t('security_important')}</h4>
              <p className="text-[9px] text-muted-foreground leading-relaxed font-medium opacity-80">
                {t('security_desc')}
              </p>
            </div>
          </CardContent>
          <div className="absolute top-0 right-0 w-1.5 h-full bg-primary/20" />
        </Card>
      </div>
    </div>
  );
}
