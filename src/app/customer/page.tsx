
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
  CheckCircle2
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
    <div className="flex flex-col gap-5 p-4 pt-4 pb-24 relative min-h-full overflow-hidden transition-colors">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.04]" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
            backgroundSize: '52px 45px'
          }} 
        />
        <div className="absolute top-[-5%] left-[-10%] w-[300px] h-[300px] bg-primary/5 rounded-full blur-[80px]" />
        <div className="absolute bottom-[10%] right-[-5%] w-[250px] h-[250px] bg-primary/5 rounded-full blur-[80px]" />
      </div>

      <div className="relative z-10 flex flex-col gap-5">
        <div className={cn("flex items-center justify-between", isRtl ? "flex-row" : "flex-row-reverse")}>
          <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
            <h1 className="text-xl font-bold tracking-tight">{t('welcome_back')}</h1>
            <div className="flex items-center gap-1.5 mt-0.5">
               <p className="text-muted-foreground text-[13px]">{userProfile?.name || '...'}</p>
            </div>
          </div>
        </div>

        <Link href="/customer/complaints/new">
          <Card className="bg-premium-gradient border-none text-white overflow-hidden relative group active:scale-[0.98] transition-all duration-200 shadow-lg shadow-primary/20 rounded-2xl">
            <CardContent className="p-6">
              <div className="flex justify-between items-center relative z-10">
                <div className={cn("flex flex-col gap-1.5", isRtl ? "text-right" : "text-left")}>
                  <h2 className="text-lg font-bold">{t('submit_new_complaint')}</h2>
                  <p className="text-white/80 text-[11px] max-w-[180px]">{t('tell_us_details')}</p>
                  <div className="mt-2 inline-flex items-center gap-1.5 bg-white/20 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider">
                    {t('start_now')} <ArrowRight className={cn("w-3.5 h-3.5", isRtl ? "" : "rotate-180")} />
                  </div>
                </div>
                <div className="bg-white/15 p-4 rounded-2xl backdrop-blur-md border border-white/10 shadow-inner group-hover:scale-110 transition-transform duration-500">
                  <PlusCircle className="w-10 h-10" />
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <div className="grid grid-cols-2 gap-4">
          <Link href="/customer/ai" className="block h-full">
            <Card className="bg-white/90 dark:bg-card/90 backdrop-blur-md border border-primary/10 shadow-lg shadow-primary/5 hover:shadow-primary/10 transition-all active:scale-[0.96] rounded-2xl overflow-hidden h-full group">
              <CardContent className="p-5 flex flex-col items-center gap-4 text-center h-full justify-center">
                <div className="relative w-20 h-20 group-hover:scale-110 transition-transform duration-500">
                  <div className="absolute inset-0 bg-primary/10 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  <Image 
                    src={placeholderImages.aiChatIcon.src} 
                    alt="Wissal AI" 
                    fill 
                    unoptimized 
                    className="object-contain relative z-10" 
                  />
                </div>
                <div className="space-y-1">
                  <h3 className="font-black text-[14px] text-primary leading-tight uppercase tracking-tight">{t('wissal_ai_nav')}</h3>
                  <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-[0.15em] opacity-50 ltr">Smart Engine</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/customer/complaints" className="block h-full">
            <Card className="bg-white/90 dark:bg-card/90 backdrop-blur-md border border-primary/10 shadow-lg shadow-primary/5 hover:shadow-primary/10 transition-all active:scale-[0.96] rounded-2xl overflow-hidden h-full group">
              <CardContent className="p-5 flex flex-col items-center gap-4 text-center h-full justify-center">
                <div className="relative w-20 h-20 group-hover:scale-110 transition-transform duration-500">
                   <div className="absolute inset-0 bg-primary/10 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                   <Image 
                    src={placeholderImages.callCenterIcon.src} 
                    alt="Complaints List" 
                    fill 
                    unoptimized 
                    className="object-contain relative z-10" 
                  />
                </div>
                <div className="space-y-1">
                  <h3 className="font-black text-[14px] text-primary leading-tight uppercase tracking-tight">{t('follow_up_complaints')}</h3>
                  <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-[0.15em] opacity-50 ltr">Track Status</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="flex flex-col gap-3 mt-2">
          <div className="flex justify-between items-center px-1">
            <h3 className="font-black text-[15px] tracking-tight">{t('recent_activity')}</h3>
            <Link href="/customer/complaints" className="text-primary text-[11px] flex items-center gap-0.5 font-black uppercase tracking-tighter">
              {t('view_history')}
              <ChevronLeft className={cn("w-3.5 h-3.5", !isRtl && "rotate-180")} />
            </Link>
          </div>
          
          {isLoading ? (
            <div className="p-10 flex justify-center opacity-30">
               <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : latestComplaints && latestComplaints.length > 0 ? (
            <div className="flex flex-col gap-3">
               {latestComplaints.map(comp => (
                 <Link href={`/customer/complaints/${comp.id}`} key={comp.id}>
                    <Card className="bg-white/60 dark:bg-card/60 backdrop-blur-sm border border-primary/5 rounded-xl shadow-sm hover:shadow-md transition-all active:scale-[0.99]">
                       <CardContent className="p-4 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center border border-primary/10">
                                <Inbox className="w-5 h-5 text-primary" />
                             </div>
                             <div className="flex flex-col gap-0.5">
                                <span className="text-[13px] font-bold text-foreground line-clamp-1">{comp.description}</span>
                                <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-medium">
                                   <Clock className="w-3 h-3 text-primary/40" /> {comp.createdAt ? format(comp.createdAt.toDate(), 'yyyy-MM-dd') : '...'}
                                </span>
                             </div>
                          </div>
                          <Badge variant="outline" className="text-[9px] font-black border-none bg-primary/5 text-primary px-3 py-1 rounded-md uppercase tracking-tight">
                             {t(`status_${comp.status.toLowerCase()}` as any)}
                          </Badge>
                       </CardContent>
                    </Card>
                 </Link>
               ))}
            </div>
          ) : (
            <Card className="border-dashed border-2 bg-secondary/20 dark:bg-secondary/5 backdrop-blur-sm rounded-2xl">
              <CardContent className="p-8 flex flex-col items-center text-center gap-4">
                <div className="w-12 h-12 bg-white dark:bg-card rounded-xl flex items-center justify-center shadow-md">
                  <AlertCircle className="w-6 h-6 text-muted-foreground/40" />
                </div>
                <div className="flex flex-col gap-1">
                  <p className="font-bold text-[14px]">{t('no_active_requests')}</p>
                  <p className="text-[11px] text-muted-foreground px-4 leading-relaxed font-medium">
                    {isRtl ? 'سيظهر سجل تفاعلك الحقيقي هنا عند تقديم أول بلاغ.' : 'Your actual interaction history will appear here once you submit your first complaint.'}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="bg-primary/5 border-none mt-auto rounded-2xl border border-primary/10">
          <CardContent className="p-4 flex gap-4 items-center">
            <div className="p-3 bg-white dark:bg-card rounded-xl shadow-md shrink-0 border border-primary/5">
              <ShieldCheck className="w-5 h-5 text-primary" />
            </div>
            <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
              <h4 className="text-[12px] font-black uppercase tracking-tight text-primary">{t('security_important')}</h4>
              <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
                {t('security_desc')}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
