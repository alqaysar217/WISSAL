'use client';

import { Card, CardContent } from '@/components/ui/card';
import { 
  Bell, 
  MessageCircle, 
  RefreshCcw, 
  CheckCircle2, 
  Clock,
  ChevronLeft,
  Info,
  CheckCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';

const notifications = [
  {
    id: '1',
    title: 'تحديث حالة الشكوى',
    body: 'تم تغيير حالة شكواك رقم WD-2023-8842 إلى "قيد المراجعة".',
    time: 'منذ ١٠ دقائق',
    type: 'STATUS',
    isRead: false,
    icon: RefreshCcw,
    color: 'bg-blue-500/10 text-blue-600'
  },
  {
    id: '2',
    title: 'رسالة جديدة',
    body: 'وصلك رد جديد من قسم العمليات بخصوص استفسارك الأخير.',
    time: 'منذ ساعة',
    type: 'MESSAGE',
    isRead: false,
    icon: MessageCircle,
    color: 'bg-primary/10 text-primary'
  },
  {
    id: '3',
    title: 'تم الحل بنجاح',
    body: 'يسعدنا إبلاغك بأنه تم حل الشكوى رقم WD-2023-7521. نأمل أن تكون راضياً عن خدمتنا.',
    time: 'منذ يومين',
    type: 'SUCCESS',
    isRead: true,
    icon: CheckCircle2,
    color: 'bg-green-500/10 text-green-600'
  },
  {
    id: '4',
    title: 'تنبيه أمان',
    body: 'تم تسجيل الدخول إلى حسابك من جهاز جديد. إذا لم تكن أنت، يرجى التواصل معنا فوراً.',
    time: 'منذ ٣ أيام',
    type: 'SECURITY',
    isRead: true,
    icon: Info,
    color: 'bg-orange-500/10 text-orange-600'
  }
];

export default function NotificationsPage() {
  return (
    <div className="flex flex-col gap-4 p-4 animate-in fade-in duration-500 pt-2 relative min-h-full overflow-hidden">
      {/* Hexagonal Tech Background Pattern */}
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

      <div className="relative z-10 flex flex-col gap-4">
        {/* Page Header - Compact */}
        <div className="flex justify-between items-center px-1">
          <div className="flex flex-col">
            <h1 className="text-xl font-bold tracking-tight text-foreground">الإشعارات</h1>
            <p className="text-muted-foreground text-[11px]">ابقَ على اطلاع بآخر تحديثات طلباتك</p>
          </div>
          <button className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/5 hover:bg-primary/10 text-primary rounded-md transition-colors group">
            <CheckCheck className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase tracking-tight">تحديد الكل</span>
          </button>
        </div>

        {/* Notifications List */}
        <div className="flex flex-col gap-3">
          {notifications.map((notif) => {
            const Icon = notif.icon;
            return (
              <Card 
                key={notif.id} 
                className={cn(
                  "border-none shadow-sm transition-all active:scale-[0.99] relative overflow-hidden rounded-md border border-primary/5",
                  !notif.isRead ? "bg-white/90 backdrop-blur-sm ring-1 ring-primary/5" : "bg-white/60 backdrop-blur-sm opacity-80"
                )}
              >
                <CardContent className="p-4 flex gap-4">
                  {/* Icon Container with Unified Radius */}
                  <div className={cn(
                    "shrink-0 w-12 h-12 rounded-md flex items-center justify-center relative shadow-sm",
                    !notif.isRead ? "bg-premium-gradient text-white" : notif.color
                  )}>
                    <Icon className={cn("w-5.5 h-5.5", !notif.isRead ? "text-white" : "")} />
                    {!notif.isRead && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-md" />
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-1 flex-1 min-w-0">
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
                    <ChevronLeft className="w-4 h-4 text-muted-foreground/30" />
                  </div>
                </CardContent>
                
                {/* Unread Indicator Bar */}
                {!notif.isRead && (
                  <div className="absolute top-0 right-0 w-1 h-full bg-primary" />
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
