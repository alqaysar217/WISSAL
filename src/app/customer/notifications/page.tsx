'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Bell, 
  MessageCircle, 
  RefreshCcw, 
  CheckCircle2, 
  Clock, 
  ChevronLeft,
  ShieldAlert,
  CheckCheck,
  ChevronRight,
  Loader2,
  Inbox,
  Search,
  Filter,
  Check
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCustomer } from '@/context/customer-context';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, updateDoc, doc, writeBatch, and } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from '@/components/ui/input';

export default function NotificationsPage() {
  const { t, lang } = useCustomer();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    setMounted(true);
  }, []);

  // جلب التنبيهات الموجهة للعميل حصراً
  const notifQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'notifications'),
      and(
        where('userId', '==', user.uid),
        where('recipientType', '==', 'CUSTOMER')
      )
    );
  }, [firestore, user?.uid]);

  const { data: rawNotifications, isLoading } = useCollection(notifQuery);

  const notifications = useMemo(() => {
    if (!rawNotifications) return [];
    
    return [...rawNotifications]
      .filter(n => {
        const matchesSearch = searchQuery.trim() === '' || 
          (isRtl ? n.titleAr : n.titleEn).toLowerCase().includes(searchQuery.toLowerCase()) ||
          (isRtl ? n.bodyAr : n.bodyEn).toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesType = typeFilter === 'all' || n.type === typeFilter;
        
        return matchesSearch && matchesType;
      })
      .sort((a, b) => {
        const dateA = a.createdAt?.toMillis() || 0;
        const dateB = b.createdAt?.toMillis() || 0;
        return dateB - dateA;
      });
  }, [rawNotifications, searchQuery, typeFilter, isRtl]);

  const handleMarkAsRead = async (id: string, complaintId?: string) => {
    if (!firestore) return;
    const ref = doc(firestore, 'notifications', id);
    updateDoc(ref, { isRead: true });
    
    if (complaintId) {
      router.push(`/customer/complaints/${complaintId}`);
    }
  };

  const handleMarkAllRead = async () => {
    if (!firestore || !notifications) return;
    const batch = writeBatch(firestore);
    notifications.forEach(n => {
      if (!n.isRead) {
        batch.update(doc(firestore, 'notifications', n.id), { isRead: true });
      }
    });
    await batch.commit();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'STATUS': return RefreshCcw;
      case 'MESSAGE': return MessageCircle;
      case 'SUCCESS': return CheckCircle2;
      case 'SECURITY': return ShieldAlert;
      default: return Bell;
    }
  };

  const getColorClass = (type: string, isRead: boolean) => {
    if (!isRead) return "bg-premium-gradient text-white shadow-lg scale-105 transition-all";
    
    switch (type) {
      case 'STATUS': return 'bg-blue-500/10 text-blue-600 border border-blue-500/5';
      case 'MESSAGE': return 'bg-primary/10 text-primary border border-primary/5';
      case 'SUCCESS': return 'bg-green-500/10 text-green-600 border border-green-500/5';
      case 'SECURITY': return 'bg-destructive/10 text-destructive border border-destructive/5';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getSideBorderColor = (type: string) => {
    switch (type) {
      case 'STATUS': return 'bg-blue-500';
      case 'MESSAGE': return 'bg-primary';
      case 'SUCCESS': return 'bg-green-500';
      case 'SECURITY': return 'bg-destructive';
      default: return 'bg-muted-foreground';
    }
  };

  const typeOptions = [
    { value: 'all', label: t('all_types') },
    { value: 'STATUS', label: t('notif_status_update') },
    { value: 'MESSAGE', label: t('notif_new_msg') },
    { value: 'SUCCESS', label: t('notif_success_solve') },
    { value: 'SECURITY', label: t('notif_security_alert') },
  ];

  if (!mounted) return (
    <div className="flex flex-col items-center justify-center min-h-screen opacity-30">
       <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="flex flex-col gap-4 p-4 animate-in fade-in duration-500 pt-2 relative min-h-full overflow-hidden bg-background transition-colors pb-24">
      <div className="bg-hex-pattern" />

      <div className="relative z-10 flex flex-col gap-4">
        {/* Header Section */}
        <div className="flex justify-between items-center px-1">
          <div className={cn("flex flex-col", isRtl ? "text-right" : "text-left")}>
            <h1 className="text-xl font-bold tracking-tight text-foreground">{t('notifications_title')}</h1>
            <p className="text-muted-foreground text-[11px] font-medium">{t('notifications_desc')}</p>
          </div>
          <button 
            onClick={handleMarkAllRead}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/5 hover:bg-primary/10 text-primary rounded-md transition-all active:scale-95 group"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span className="text-[10px] font-black uppercase tracking-tight">{t('mark_all_read')}</span>
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex gap-2 items-center">
          <div className="relative flex-1 group">
             <Search className={cn(
               "absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors",
               isRtl ? "right-3" : "left-3"
             )} />
             <Input 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('search_notif_placeholder')}
                className={cn(
                  "h-11 bg-card/80 border-primary/10 rounded-md text-xs font-bold focus:ring-4 focus:ring-primary/5 transition-all shadow-sm",
                  isRtl ? "pr-10" : "pl-10"
                )}
             />
          </div>
          
          <Popover>
            <PopoverTrigger asChild>
              <button className={cn(
                "w-11 h-11 flex items-center justify-center rounded-md border border-primary/10 bg-card/80 shadow-sm transition-all active:scale-90",
                typeFilter !== 'all' ? "bg-primary text-white" : "text-primary"
              )}>
                <Filter className="w-5 h-5" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-56 p-1 rounded-md border-none shadow-2xl bg-card" align={isRtl ? "start" : "end"}>
               <div className="p-3 border-b bg-muted/20 rounded-t-md mb-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('filter_by_type')}</span>
               </div>
               {typeOptions.map((opt) => (
                 <button 
                   key={opt.value}
                   onClick={() => setTypeFilter(opt.value)}
                   className={cn(
                     "w-full flex items-center justify-between px-3 py-2.5 text-xs font-bold rounded-md transition-all mb-0.5 last:mb-0",
                     typeFilter === opt.value ? "bg-primary/10 text-primary" : "hover:bg-primary/5 text-foreground"
                   )}
                 >
                   {opt.label}
                   {typeFilter === opt.value && <Check className="w-3.5 h-3.5" />}
                 </button>
               ))}
            </PopoverContent>
          </Popover>
        </div>

        {/* Notifications List */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 opacity-50">
             <Loader2 className="w-8 h-8 animate-spin text-primary" />
             <p className="text-xs font-black uppercase tracking-widest">{t('loading')}</p>
          </div>
        ) : notifications && notifications.length > 0 ? (
          <div className="flex flex-col gap-3 animate-in slide-in-from-bottom-4 duration-500">
            {notifications.map((notif) => {
              const Icon = getIcon(notif.type);
              const timeAgo = notif.createdAt 
                ? formatDistanceToNow(notif.createdAt.toDate(), { addSuffix: true, locale: isRtl ? ar : enUS })
                : '';

              return (
                <Card 
                  key={notif.id} 
                  onClick={() => handleMarkAsRead(notif.id, notif.complaintId)}
                  className={cn(
                    "border-none shadow-sm transition-all active:scale-[0.99] relative overflow-hidden rounded-md border border-primary/5 cursor-pointer group",
                    !notif.isRead ? "bg-card backdrop-blur-md ring-1 ring-primary/20 shadow-xl" : "bg-card/60 backdrop-blur-sm opacity-80"
                  )}
                >
                  {/* Side Border Bar */}
                  <div className={cn(
                    "absolute top-0 w-1 h-full",
                    isRtl ? "right-0" : "left-0",
                    getSideBorderColor(notif.type)
                  )} />

                  <CardContent className="p-4 flex gap-4">
                    <div className={cn(
                      "shrink-0 w-12 h-12 rounded-md flex items-center justify-center relative shadow-sm",
                      getColorClass(notif.type, notif.isRead)
                    )}>
                      <Icon className="w-5.5 h-5.5" />
                      {!notif.isRead && (
                        <span className={cn("absolute -top-1 w-3 h-3 bg-red-500 border-2 border-card rounded-full animate-pulse", isRtl ? "-right-1" : "-left-1")} />
                      )}
                    </div>
                    
                    <div className={cn("flex flex-col gap-1 flex-1 min-w-0", isRtl ? "text-right" : "text-left")}>
                      <div className="flex justify-between items-center">
                        <h3 className={cn(
                          "text-[13px] font-black truncate",
                          !notif.isRead ? "text-primary" : "text-muted-foreground"
                        )}>
                          {isRtl ? notif.titleAr : notif.titleEn}
                        </h3>
                        <div className="flex items-center gap-1 text-[9px] text-muted-foreground font-bold shrink-0 opacity-60">
                          <Clock className="w-2.5 h-2.5" />
                          {timeAgo}
                        </div>
                      </div>
                      <p className={cn(
                        "text-[11px] leading-relaxed line-clamp-2",
                        !notif.isRead ? "text-foreground font-medium" : "text-muted-foreground"
                      )}>
                        {isRtl ? notif.bodyAr : notif.bodyEn}
                      </p>
                    </div>

                    <div className="flex items-center shrink-0">
                      {isRtl ? (
                        <ChevronLeft className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary transition-all group-hover:-translate-x-1" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary transition-all group-hover:translate-x-1" />
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center">
              <Inbox className="w-10 h-10 text-primary/20" />
            </div>
            <div className="space-y-1.5">
              <p className="font-black text-sm">{t('no_results_found')}</p>
              <p className="text-[11px] text-muted-foreground px-10 leading-relaxed font-medium">
                {isRtl ? 'لا توجد تنبيهات تطابق معايير البحث الحالية.' : 'No notifications matching your search criteria.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
