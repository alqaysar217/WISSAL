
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
  Info,
  CheckCheck,
  ChevronRight,
  Loader2,
  Inbox
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCustomer } from '@/context/customer-context';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, updateDoc, doc, writeBatch } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';

export default function NotificationsPage() {
  const { t, lang } = useCustomer();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // جلب التنبيهات الحقيقية (بدون orderBy لتجنب خطأ الفهارس)
  const notifQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'notifications'),
      where('userId', '==', user.uid)
    );
  }, [firestore, user?.uid]);

  const { data: rawNotifications, isLoading } = useCollection(notifQuery);

  // ترتيب التنبيهات في الذاكرة لتجنب الحاجة لفهرس مركب
  const notifications = useMemo(() => {
    if (!rawNotifications) return [];
    return [...rawNotifications].sort((a, b) => {
      const dateA = a.createdAt?.toMillis() || 0;
      const dateB = b.createdAt?.toMillis() || 0;
      return dateB - dateA;
    });
  }, [rawNotifications]);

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
      case 'SECURITY': return Info;
      default: return Bell;
    }
  };

  const getColorClass = (type: string, isRead: boolean) => {
    if (!isRead) return "bg-premium-gradient text-white";
    switch (type) {
      case 'STATUS': return 'bg-blue-500/10 text-blue-600';
      case 'MESSAGE': return 'bg-primary/10 text-primary';
      case 'SUCCESS': return 'bg-green-500/10 text-green-600';
      case 'SECURITY': return 'bg-orange-500/10 text-orange-600';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  if (!mounted) return (
    <div className="flex flex-col items-center justify-center min-h-screen opacity-30">
       <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="flex flex-col gap-4 p-4 animate-in fade-in duration-500 pt-2 relative min-h-full overflow-hidden bg-background transition-colors pb-24">
      <div className="bg-hex-pattern" />

      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex justify-between items-center px-1">
          <div className={cn("flex flex-col", isRtl ? "text-right" : "text-left")}>
            <h1 className="text-xl font-bold tracking-tight text-foreground">{t('notifications_title')}</h1>
            <p className="text-muted-foreground text-[11px]">{t('notifications_desc')}</p>
          </div>
          <button 
            onClick={handleMarkAllRead}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/5 hover:bg-primary/10 text-primary rounded-md transition-colors group"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase tracking-tight">{t('mark_all_read')}</span>
          </button>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 opacity-50">
             <Loader2 className="w-8 h-8 animate-spin text-primary" />
             <p className="text-xs font-black uppercase tracking-widest">{t('loading')}</p>
          </div>
        ) : notifications && notifications.length > 0 ? (
          <div className="flex flex-col gap-3">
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
                    "border-none shadow-sm transition-all active:scale-[0.99] relative overflow-hidden rounded-md border border-primary/5 cursor-pointer",
                    !notif.isRead ? "bg-card backdrop-blur-sm ring-1 ring-primary/10" : "bg-card/60 backdrop-blur-sm opacity-80"
                  )}
                >
                  <CardContent className="p-4 flex gap-4">
                    <div className={cn(
                      "shrink-0 w-12 h-12 rounded-md flex items-center justify-center relative shadow-sm",
                      getColorClass(notif.type, notif.isRead)
                    )}>
                      <Icon className="w-5.5 h-5.5" />
                      {!notif.isRead && (
                        <span className={cn("absolute -top-1 w-2.5 h-2.5 bg-red-500 border-2 border-card rounded-full", isRtl ? "-right-1" : "-left-1")} />
                      )}
                    </div>
                    
                    <div className={cn("flex flex-col gap-1 flex-1 min-w-0", isRtl ? "text-right" : "text-left")}>
                      <div className="flex justify-between items-center">
                        <h3 className={cn(
                          "text-[13px] font-bold truncate",
                          !notif.isRead ? "text-foreground" : "text-muted-foreground"
                        )}>
                          {isRtl ? notif.titleAr : notif.titleEn}
                        </h3>
                        <div className="flex items-center gap-1 text-[9px] text-muted-foreground font-medium shrink-0">
                          <Clock className="w-2.5 h-2.5" />
                          {timeAgo}
                        </div>
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                        {isRtl ? notif.bodyAr : notif.bodyEn}
                      </p>
                    </div>

                    <div className="flex items-center shrink-0">
                      {isRtl ? <ChevronLeft className="w-4 h-4 text-muted-foreground/30" /> : <ChevronRight className="w-4 h-4 text-muted-foreground/30" />}
                    </div>
                  </CardContent>
                  
                  {!notif.isRead && (
                    <div className={cn("absolute top-0 w-1 h-full bg-primary", isRtl ? "right-0" : "left-0")} />
                  )}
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
                {isRtl ? 'لا توجد تنبيهات جديدة في سجلاتك حالياً.' : 'No new notifications in your logs currently.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
