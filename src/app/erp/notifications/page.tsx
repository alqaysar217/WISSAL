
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
  Check,
  Zap,
  ArrowRightLeft,
  Lock,
  Layers,
  User as UserIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useERP } from '@/context/erp-context';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, updateDoc, doc, writeBatch, where, and, orderBy } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function StaffNotificationsPage() {
  const { t, lang, userProfile, normalizeDept, hasPermission } = useERP();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const canUpdateGlobal = hasPermission('staff_notifications', 'u');
  const userDept = useMemo(() => normalizeDept(userProfile?.department || ''), [userProfile, normalizeDept]);
  const isControlCenter = useMemo(() => {
    if (!userProfile) return false;
    return userProfile.role === 'ADMIN' || userProfile.role === 'TOP_MANAGEMENT' || userDept === 'customer_service';
  }, [userProfile, userDept]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // جلب الإشعارات الخاصة
  const privateNotifQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(collection(firestore, 'privateNotifications'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
  }, [firestore, user?.uid]);
  const { data: privateNotifs, isLoading: isPrivLoading } = useCollection(privateNotifQuery);

  // جلب الإشعارات العامة للقسم
  const publicNotifQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const q = isControlCenter 
      ? query(collection(firestore, 'publicNotifications'), orderBy('createdAt', 'desc'))
      : query(collection(firestore, 'publicNotifications'), where('targetDepartment', '==', userDept), orderBy('createdAt', 'desc'));
    return q;
  }, [firestore, userProfile, userDept, isControlCenter]);
  const { data: publicNotifs, isLoading: isPubLoading } = useCollection(publicNotifQuery);

  const notifications = useMemo(() => {
    const combined = [...(privateNotifs || []), ...(publicNotifs || [])];
    return combined
      .filter(n => {
        if (n.actorId === user?.uid) return false;
        const matchesSearch = searchQuery.trim() === '' || 
          (isRtl ? n.titleAr : n.titleEn).toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType = typeFilter === 'all' || n.type === typeFilter;
        return matchesSearch && matchesType;
      })
      .sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
  }, [privateNotifs, publicNotifs, searchQuery, typeFilter, isRtl, user?.uid]);

  const handleMarkAsRead = async (notif: any) => {
    if (!firestore || notif.isRead) {
      if (notif.complaintId) router.push(`/erp/complaints/${notif.complaintId}`);
      return;
    }
    const colName = notif.userId ? 'privateNotifications' : 'publicNotifications';
    updateDoc(doc(firestore, colName, notif.id), { isRead: true }).catch(() => {});
    if (notif.complaintId) router.push(`/erp/complaints/${notif.complaintId}`);
  };

  const handleMarkAllRead = async () => {
    if (!firestore || !notifications) return;
    const batch = writeBatch(firestore);
    notifications.forEach(n => {
      if (!n.isRead) {
        const colName = n.userId ? 'privateNotifications' : 'publicNotifications';
        batch.update(doc(firestore, colName, n.id), { isRead: true });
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
      case 'TRANSFER': return ArrowRightLeft;
      default: return Bell;
    }
  };

  const getColorClass = (type: string, isRead: boolean) => {
    if (!isRead) return "bg-premium-gradient text-white shadow-lg scale-105";
    switch (type) {
      case 'STATUS': return 'bg-blue-50/20 text-blue-600 border';
      case 'MESSAGE': return 'bg-primary/10 text-primary border';
      case 'SUCCESS': return 'bg-green-50/20 text-green-600 border';
      case 'SECURITY': return 'bg-destructive/10 text-destructive border';
      case 'TRANSFER': return 'bg-orange-50/20 text-orange-600 border';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  if (!mounted) return null;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
           <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm"><Bell className="w-6 h-6" /></div>
           <div className={cn("flex flex-col", isRtl ? "text-right" : "text-left")}>
             <h1 className="text-2xl font-black tracking-tight text-foreground">{t('staff_notifications')}</h1>
             <p className="text-muted-foreground text-xs font-medium">{t('staff_notifications_desc')}</p>
           </div>
        </div>
        <button onClick={handleMarkAllRead} className="flex items-center gap-2 px-4 py-2 rounded-md bg-primary/5 hover:bg-primary/10 text-primary font-bold text-xs uppercase transition-all"><CheckCheck className="w-4 h-4" /> {t('mark_all_read')}</button>
      </div>

      <div className="bg-card/80 backdrop-blur-md p-1.5 rounded-md border border-border shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 group w-full">
           <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
           <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={t('search_notif_placeholder')} className={cn("h-10 bg-background border-border/50 rounded-md text-xs font-bold", isRtl ? "pr-10" : "pl-10")} />
        </div>
      </div>

      {isPrivLoading || isPubLoading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-3 opacity-50"><Loader2 className="w-10 h-10 animate-spin text-primary" /><p className="text-xs font-black uppercase">{t('loading')}</p></div>
      ) : notifications.length > 0 ? (
        <div className="flex flex-col gap-3">
          {notifications.map((notif) => {
            const Icon = getIcon(notif.type);
            const timeAgo = notif.createdAt ? formatDistanceToNow(notif.createdAt.toDate(), { addSuffix: true, locale: isRtl ? ar : enUS }) : '';
            return (
              <Card key={notif.id} onClick={() => handleMarkAsRead(notif)} className={cn("border shadow-sm transition-all relative overflow-hidden rounded-md cursor-pointer group", !notif.isRead ? "bg-card ring-1 ring-primary/20 shadow-xl" : "bg-card/60 opacity-80")}>
                <div className={cn("absolute top-0 w-1 h-full", isRtl ? "right-0" : "left-0", notif.userId ? "bg-primary" : "bg-orange-500")} />
                <CardContent className="p-4 flex gap-4">
                  <div className={cn("shrink-0 w-12 h-12 rounded-lg flex items-center justify-center relative", getColorClass(notif.type, notif.isRead))}><Icon className="w-5.5 h-5.5" /></div>
                  <div className={cn("flex flex-col gap-1 flex-1 min-w-0", isRtl ? "text-right" : "text-left")}>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2 truncate">
                         <h3 className={cn("text-[14px] font-black truncate", !notif.isRead ? "text-primary" : "text-muted-foreground")}>{isRtl ? notif.titleAr : notif.titleEn}</h3>
                         <Badge variant="outline" className="text-[8px] font-black border-none bg-muted/40 uppercase">{notif.userId ? (isRtl ? 'خاص' : 'Private') : (isRtl ? 'عام للقسم' : 'Public')}</Badge>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-bold shrink-0 opacity-60"><Clock className="w-3 h-3" />{timeAgo}</div>
                    </div>
                    <p className={cn("text-[12px] leading-relaxed line-clamp-2", !notif.isRead ? "text-foreground font-medium" : "text-muted-foreground")}>{isRtl ? notif.bodyAr : notif.bodyEn}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-40 text-center opacity-40">
           <Inbox className="w-12 h-12 text-primary/20 mb-4" />
           <p className="font-black text-lg">{t('no_results_found')}</p>
        </div>
      )}
    </div>
  );
}
