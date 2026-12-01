'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  MessageSquare, 
  Clock, 
  ChevronLeft,
  Plus,
  Hash,
  Loader2,
  Inbox
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Complaint } from '@/lib/types/wissal';
import { format } from 'date-fns';
import { useCustomer } from '@/context/customer-context';

const statusColorMap: Record<string, string> = {
  'NEW': 'bg-purple-500/10 text-purple-600 border-purple-100',
  'IN_REVIEW': 'bg-blue-500/10 text-blue-600 border-blue-100',
  'SOLVED': 'bg-green-500/10 text-green-600 border-green-100',
  'CLOSED': 'bg-slate-500/10 text-slate-600 border-slate-100',
  'REJECTED': 'bg-red-500/10 text-red-600 border-red-100'
};

export default function ComplaintsList() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang } = useCustomer();
  const isRtl = lang === 'ar';
  const [searchQuery, setSearchQuery] = useState('');

  // استعلام بسيط يتجنب الحاجة للفهارس المركبة حالياً
  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'complaints'),
      where('customerId', '==', user.uid)
    );
  }, [firestore, user?.uid]);

  const { data: complaints, isLoading } = useCollection<Complaint>(complaintsQuery);

  // الفلترة والترتيب يتمان في الذاكرة لضمان السرعة وتجنب أخطاء الفهارس
  const filteredComplaints = useMemo(() => {
    if (!complaints) return [];
    return complaints
      .filter(c => c.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => {
        const dateA = a.createdAt?.toMillis() || 0;
        const dateB = b.createdAt?.toMillis() || 0;
        return dateB - dateA;
      });
  }, [complaints, searchQuery]);

  return (
    <div className="flex flex-col gap-4 p-4 pt-2 pb-20 relative min-h-full overflow-hidden animate-in fade-in duration-500 transition-colors">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.04]" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
            backgroundSize: '52px 45px'
          }} 
        />
      </div>

      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex justify-between items-center px-1">
          <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
            <h1 className="text-xl font-bold tracking-tight text-foreground">{t('my_complaints_nav' as any)}</h1>
            <p className="text-muted-foreground text-[11px]">{isRtl ? 'تتبع حالة طلباتك الحقيقية وتفاعل مع البنك' : 'Track your complaints status and interact with the bank'}</p>
          </div>
          <Link href="/customer/complaints/new">
            <button className="flex items-center gap-1.5 px-4 py-2 bg-premium-gradient text-white rounded-md shadow-lg shadow-primary/20 active:scale-95 transition-all">
              <Plus className="w-4 h-4" />
              <span className="text-[11px] font-bold">{t('new' as any)}</span>
            </button>
          </Link>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1 group">
            <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors", isRtl ? "right-3" : "left-3")} />
            <input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn(
                "w-full h-12 bg-white/80 dark:bg-card/80 backdrop-blur-sm border border-primary/10 rounded-md text-sm focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none shadow-sm",
                isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
              )}
              placeholder={isRtl ? 'بحث برقم البلاغ...' : 'Search by reference...'}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 opacity-50">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-xs font-bold">{isRtl ? 'جاري جلب البيانات...' : 'Fetching data...'}</p>
          </div>
        ) : filteredComplaints.length > 0 ? (
          <div className="flex flex-col gap-3.5">
            {filteredComplaints.map((comp) => (
              <Link href={`/customer/complaints/${comp.id}`} key={comp.id}>
                <Card className="border-none shadow-sm hover:shadow-md transition-all active:scale-[0.99] relative overflow-hidden group rounded-md bg-white/80 dark:bg-card/80 backdrop-blur-sm border border-primary/5">
                  <CardContent className="p-4 flex flex-col gap-4">
                    <div className="flex justify-between items-start">
                      <div className={cn("flex flex-col gap-1.5", isRtl ? "text-right" : "text-left")}>
                        <div className="flex items-center gap-1.5">
                           <div className="p-1 bg-primary/5 rounded-md">
                             <Hash className="w-3 h-3 text-primary" />
                           </div>
                           <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
                             {comp.referenceNumber}
                           </span>
                        </div>
                        <h3 className="font-bold text-[14px] text-foreground group-hover:text-primary transition-colors leading-tight">
                          {comp.description.length > 40 ? comp.description.substring(0, 40) + '...' : comp.description}
                        </h3>
                      </div>
                      <Badge variant="outline" className={cn("px-2.5 py-1 rounded-md text-[9px] font-bold border-none", statusColorMap[comp.status] || 'bg-muted')}>
                        {t(comp.status.toLowerCase() as any)}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-dashed border-primary/10">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium">
                          <Clock className="w-3 h-3" />
                          {comp.createdAt ? format(comp.createdAt.toDate(), 'yyyy-MM-dd') : '...'}
                        </div>
                      </div>
                      <ChevronLeft className={cn("w-4 h-4 text-muted-foreground/30 group-hover:translate-x-[-2px] transition-transform", !isRtl && "rotate-180")} />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center">
              <Inbox className="w-8 h-8 text-muted-foreground/40" />
            </div>
            <div className="space-y-1">
              <p className="font-bold text-sm">{isRtl ? 'لا توجد بلاغات مسجلة' : 'No complaints recorded'}</p>
              <p className="text-[11px] text-muted-foreground px-10 leading-relaxed">
                {isRtl ? 'أي بلاغ ترسلونه سيظهر هنا فوراً مع إمكانية تتبع المعالجة والرد.' : 'Any complaint you submit will appear here immediately with tracking options.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
