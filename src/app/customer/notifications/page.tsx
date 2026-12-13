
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
import { collection, query, where, updateDoc, doc, writeBatch, and, orderBy } from 'firebase/firestore';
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

  const notifQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'privateNotifications'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
  }, [firestore, user?.uid]);

  const { data: rawNotifications, isLoading } = useCollection(notifQuery);

  const notifications = useMemo(() => {
    if (!rawNotifications) return [];
    return [...rawNotifications];
  }, [rawNotifications]);

  const handleMarkAsRead = async (id: string, complaintId?: string) => {
    if (!firestore) return;
    updateDoc(doc(firestore, 'privateNotifications', id), { isRead: true });
    if (complaintId) router.push(`/customer/complaints/${complaintId}`);
  };

  const handleMarkAllRead = async () => {
    if (!firestore || !notifications) return;
    const batch = writeBatch(firestore);
    notifications.forEach(n => {
      if (!n.isRead) batch.update(doc(firestore, 'privateNotifications', n.id), { isRead: true });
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

  if (!mounted) return null;

  return (
    <div className="flex flex-col gap-4 p-4 pt-2 relative min-h-full overflow-hidden bg-background pb-24">
      <div className="bg-hex-pattern" />
      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex justify-between items-center px-1">
          <div className={cn("flex flex-col", isRtl ? "text-right" : "text-left")}>
            <h1 className="text-xl font-bold tracking-tight text-foreground">{t('notifications_title')}</h1>
            <p className="text-muted-foreground text-[11px] font-medium">{t('notifications_desc')}</p>
          </div>
          <button onClick={handleMarkAllRead} className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/5 text-primary rounded-md text-[10px] font-black uppercase">
            <CheckCheck className="w-3.5 h-3.5" /> {t('mark_all_read')}
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20 opacity-50"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : notifications.length > 0 ? (
          <div className="flex flex-col gap-3 animate-in slide-in-from-bottom-4 duration-500">
            {notifications.map((notif) => {
              const Icon = getIcon(notif.type);
              const timeAgo = notif.createdAt ? formatDistanceToNow(notif.createdAt.toDate(), { addSuffix: true, locale: isRtl ? ar : enUS }) : '';
              return (
                <Card key={notif.id} onClick={() => handleMarkAsRead(notif.id, notif.complaintId)} className={cn("border-none shadow-sm transition-all active:scale-[0.99] relative overflow-hidden rounded-md cursor-pointer", !notif.isRead ? "bg-card ring-1 ring-primary/20 shadow-xl" : "bg-card/60 opacity-80")}>
                  <div className={cn("absolute top-0 w-1 h-full", isRtl ? "right-0" : "left-0", "bg-primary")} />
                  <CardContent className="p-4 flex gap-4">
                    <div className={cn("shrink-0 w-12 h-12 rounded-md flex items-center justify-center relative", !notif.isRead ? "bg-premium-gradient text-white" : "bg-muted text-muted-foreground")}><Icon className="w-5.5 h-5.5" /></div>
                    <div className={cn("flex flex-col gap-1 flex-1 min-w-0", isRtl ? "text-right" : "text-left")}>
                      <div className="flex justify-between items-center">
                        <h3 className={cn("text-[13px] font-black truncate", !notif.isRead ? "text-primary" : "text-muted-foreground")}>{isRtl ? notif.titleAr : notif.titleEn}</h3>
                        <div className="flex items-center gap-1 text-[9px] text-muted-foreground font-bold shrink-0"><Clock className="w-2.5 h-2.5" />{timeAgo}</div>
                      </div>
                      <p className={cn("text-[11px] leading-relaxed line-clamp-2", !notif.isRead ? "text-foreground font-medium" : "text-muted-foreground")}>{isRtl ? notif.bodyAr : notif.bodyEn}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center opacity-40"><Inbox className="w-10 h-10 mb-2" /><p className="font-black text-sm">{t('no_results_found')}</p></div>
        )}
      </div>
    </div>
  );
}
