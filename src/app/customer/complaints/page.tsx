
'use client';

import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Clock, 
  ChevronLeft,
  Plus,
  Hash,
  Loader2,
  Inbox,
  Filter,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  Check
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Complaint } from '@/lib/types/wissal';
import { format } from 'date-fns';
import { useCustomer } from '@/context/customer-context';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const statusColorMap: Record<string, string> = {
  'NEW': 'bg-purple-500/10 text-purple-600 border-purple-100',
  'IN_REVIEW': 'bg-blue-500/10 text-blue-600 border-blue-100',
  'SOLVED': 'bg-green-500/10 text-green-600 border-green-100',
  'CLOSED': 'bg-slate-500/10 text-slate-600 border-slate-100',
  'REJECTED': 'bg-red-500/10 text-red-600 border-red-100',
  'CANCELLED': 'bg-orange-500/10 text-orange-600 border-orange-100'
};

const actionBarColorMap: Record<string, string> = {
  'NEW': 'bg-purple-500',
  'IN_REVIEW': 'bg-blue-500',
  'SOLVED': 'bg-green-500',
  'CLOSED': 'bg-slate-500',
  'REJECTED': 'bg-red-500',
  'CANCELLED': 'bg-orange-500'
};

export default function ComplaintsList() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang } = useCustomer();
  const isRtl = lang === 'ar';
  
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    setMounted(true);
  }, []);

  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'complaints'),
      where('customerId', '==', user.uid)
    );
  }, [firestore, user?.uid]);

  const { data: complaints, isLoading } = useCollection<Complaint>(complaintsQuery);

  const filteredComplaints = useMemo(() => {
    if (!complaints) return [];
    return complaints
      .filter(c => {
        // Exclude complaints deleted by customer
        if (c.status === 'DELETED_BY_CUSTOMER') return false;

        const searchLower = searchQuery.toLowerCase();
        const matchesSearch = 
          c.referenceNumber.toLowerCase().includes(searchLower) ||
          (c.description && c.description.toLowerCase().includes(searchLower));
        
        const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
        
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const dateA = a.createdAt?.toMillis() || 0;
        const dateB = b.createdAt?.toMillis() || 0;
        return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
      });
  }, [complaints, searchQuery, sortOrder, statusFilter]);

  const toggleSort = () => {
    setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
  };

  const statusOptions = ['all', 'NEW', 'IN_REVIEW', 'SOLVED', 'CLOSED', 'REJECTED', 'CANCELLED'];

  if (!mounted) return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-3 opacity-30">
       <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="flex flex-col gap-4 p-4 pt-2 pb-24 relative min-h-full overflow-hidden animate-in fade-in duration-500 transition-colors">
      <div className="bg-hex-pattern" />

      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex justify-between items-center px-1">
          <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
            <h1 className="text-xl font-bold tracking-tight text-foreground">{t('my_complaints_nav')}</h1>
            <p className="text-muted-foreground text-[11px]">
              {t('my_complaints_desc')}
            </p>
          </div>
          <Link href="/customer/complaints/new">
            <button className="flex items-center gap-1.5 px-4 py-2.5 bg-premium-gradient text-white rounded-md shadow-lg shadow-primary/20 active:scale-95 transition-all">
              <Plus className="w-4 h-4" />
              <span className="text-[11px] font-bold">{t('new')}</span>
            </button>
          </Link>
        </div>

        <div className="flex gap-2 items-center">
          <div className="relative flex-1 group">
            <Search className={cn(
              "absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors", 
              isRtl ? "right-3" : "left-3"
            )} />
            <input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn(
                "w-full h-12 bg-card/80 dark:bg-card/40 backdrop-blur-md border border-primary/10 rounded-md text-sm font-bold focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none shadow-sm",
                isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
              )}
              placeholder={t('search_complaints_placeholder')}
            />
          </div>

          <button 
            onClick={toggleSort}
            className={cn(
              "w-12 h-12 flex items-center justify-center rounded-md border border-primary/10 transition-all active:scale-90 shadow-sm backdrop-blur-md",
              sortOrder === 'asc' ? "bg-primary text-white" : "bg-card/80 text-primary"
            )}
            title={t('sort_by_date')}
          >
            {sortOrder === 'desc' ? <ArrowDownWideNarrow className="w-5 h-5" /> : <ArrowUpNarrowWide className="w-5 h-5" />}
          </button>

          <Popover>
            <PopoverTrigger asChild>
              <button 
                className={cn(
                  "w-12 h-12 flex items-center justify-center rounded-md border border-primary/10 transition-all active:scale-90 shadow-sm backdrop-blur-md",
                  statusFilter !== 'all' ? "bg-primary text-white" : "bg-card/80 text-primary"
                )}
              >
                <Filter className="w-5 h-5" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-56 p-1 rounded-md border-none shadow-2xl bg-card" align={isRtl ? "start" : "end"}>
              <div className="p-2 border-b bg-muted/20 rounded-t-md mb-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('filter_by_status')}</span>
              </div>
              {statusOptions.map((opt) => (
                <button 
                  key={opt}
                  onClick={() => setStatusFilter(opt)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2.5 text-xs font-bold rounded-md transition-all mb-0.5 last:mb-0",
                    statusFilter === opt ? "bg-primary/10 text-primary" : "hover:bg-primary/5 text-foreground"
                  )}
                >
                  {opt === 'all' ? t('all') : t(`status_${opt.toLowerCase()}` as any)}
                  {statusFilter === opt && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 opacity-50">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-xs font-black uppercase tracking-widest">{t('loading')}</p>
          </div>
        ) : filteredComplaints.length > 0 ? (
          <div className="flex flex-col gap-3 animate-in slide-in-from-bottom-2 duration-500">
            {filteredComplaints.map((comp) => (
              <Link href={`/customer/complaints/${comp.id}`} key={comp.id}>
                <Card className="border-none shadow-sm hover:shadow-md transition-all active:scale-[0.99] relative overflow-hidden group rounded-md bg-card/80 backdrop-blur-sm border border-primary/5">
                  <div className={cn(
                    "absolute top-0 w-1.5 h-full transition-colors",
                    isRtl ? "right-0" : "left-0",
                    actionBarColorMap[comp.status] || "bg-muted"
                  )} />

                  <CardContent className="p-4 flex flex-col gap-4">
                    <div className="flex justify-between items-start">
                      <div className={cn("flex flex-col gap-1.5 flex-1", isRtl ? "text-right" : "text-left")}>
                        <div className="flex items-center gap-1.5">
                           <div className="p-1 bg-primary/5 rounded">
                             <Hash className="w-3 h-3 text-primary" />
                           </div>
                           <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none">
                             {comp.referenceNumber}
                           </span>
                        </div>
                        <h3 className="font-bold text-[14px] text-foreground group-hover:text-primary transition-colors leading-relaxed line-clamp-1">
                          {comp.description}
                        </h3>
                      </div>
                      <Badge variant="outline" className={cn("px-2 py-1 rounded text-[8px] font-black border-none shrink-0", statusColorMap[comp.status] || 'bg-muted')}>
                        {t(`status_${comp.status.toLowerCase()}` as any)}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-dashed border-primary/10">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground font-bold uppercase tracking-tighter">
                          <Clock className="w-3 h-3 text-primary/40" />
                          {comp.createdAt ? format(comp.createdAt.toDate(), 'yyyy-MM-dd') : '...'}
                        </div>
                      </div>
                      <ChevronLeft className={cn("w-4 h-4 text-primary/40 group-hover:translate-x-[-3px] transition-transform duration-300", !isRtl && "rotate-180")} />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center">
              <Inbox className="w-10 h-10 text-primary/20" />
            </div>
            <div className="space-y-1.5">
              <p className="font-black text-sm">{t('no_results_found')}</p>
              <p className="text-[11px] text-muted-foreground px-10 leading-relaxed font-medium">
                {t('no_results_desc')}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
