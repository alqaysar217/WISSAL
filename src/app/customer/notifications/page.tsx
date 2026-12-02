
'use client';

import { useState, useEffect } from 'react';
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
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCustomer } from '@/context/customer-context';

export default function NotificationsPage() {
  const { t, lang } = useCustomer();
  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const notifications = [
    {
      id: '1',
      title: t('notif_status_update'),
      body: t('notif_status_body'),
      time: t('just_now'),
      type: 'STATUS',
      isRead: false,
      icon: RefreshCcw,
      color: 'bg-blue-500/10 text-blue-600'
    },
    {
      id: '2',
      title: t('notif_new_msg'),
      body: t('notif_new_msg_body'),
      time: t('hour_ago'),
      type: 'MESSAGE',
      isRead: false,
      icon: MessageCircle,
      color: 'bg-primary/10 text-primary'
    },
    {
      id: '3',
      title: t('notif_success_solve'),
      body: t('notif_solve_body'),
      time: t('days_ago'),
      type: 'SUCCESS',
      isRead: true,
      icon: CheckCircle2,
      color: 'bg-green-500/10 text-green-600'
    },
    {
      id: '4',
      title: t('notif_security_alert'),
      body: t('notif_security_body'),
      time: t('days_ago'),
      type: 'SECURITY',
      isRead: true,
      icon: Info,
      color: 'bg-orange-500/10 text-orange-600'
    }
  ];

  if (!mounted) return (
    <div className="flex flex-col items-center justify-center min-h-screen opacity-30">
       <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="flex flex-col gap-4 p-4 animate-in fade-in duration-500 pt-2 relative min-h-full overflow-hidden bg-background transition-colors">
      <div className="bg-hex-pattern" />

      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex justify-between items-center px-1">
          <div className={cn("flex flex-col", isRtl ? "text-right" : "text-left")}>
            <h1 className="text-xl font-bold tracking-tight text-foreground">{t('notifications_title')}</h1>
            <p className="text-muted-foreground text-[11px]">{t('notifications_desc')}</p>
          </div>
          <button className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/5 hover:bg-primary/10 text-primary rounded-md transition-colors group">
            <CheckCheck className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase tracking-tight">{t('mark_all_read')}</span>
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {notifications.map((notif) => {
            const Icon = notif.icon;
            return (
              <Card 
                key={notif.id} 
                className={cn(
                  "border-none shadow-sm transition-all active:scale-[0.99] relative overflow-hidden rounded-md border border-primary/5 transition-colors",
                  !notif.isRead ? "bg-card backdrop-blur-sm ring-1 ring-primary/5" : "bg-card/60 backdrop-blur-sm opacity-80"
                )}
              >
                <CardContent className="p-4 flex gap-4">
                  <div className={cn(
                    "shrink-0 w-12 h-12 rounded-md flex items-center justify-center relative shadow-sm",
                    !notif.isRead ? "bg-premium-gradient text-white" : notif.color
                  )}>
                    <Icon className={cn("w-5.5 h-5.5", !notif.isRead ? "text-white" : "")} />
                    {!notif.isRead && (
                      <span className={cn("absolute -top-1 w-2.5 h-2.5 bg-red-500 border-2 border-card rounded-md", isRtl ? "-right-1" : "-left-1")} />
                    )}
                  </div>
                  
                  <div className={cn("flex flex-col gap-1 flex-1 min-w-0", isRtl ? "text-right" : "text-left")}>
                    <div className="flex justify-between items-center">
                      <h3 className={cn(
                        "text-[13px] font-bold truncate",
                        !notif.isRead ? "text-foreground" : "text-muted-foreground"
                      )}>
                        {notif.title}
                      </h3>
                      <div className="flex items-center gap-1 text-[9px] text-muted-foreground font-medium shrink-0">
                        <Clock className="w-2.5 h-2.5" />
                        {notif.time}
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                      {notif.body}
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
      </div>
    </div>
  );
}
