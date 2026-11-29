'use client';

import { Card, CardContent } from '@/components/ui/card';
import { 
  Bell, 
  MessageCircle, 
  RefreshCcw, 
  CheckCircle2, 
  Clock,
  ChevronLeft,
  Info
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
    color: 'text-blue-500 bg-blue-500/10'
  },
  {
    id: '2',
    title: 'رسالة جديدة',
    body: 'وصلك رد جديد من قسم العمليات بخصوص استفسارك الأخير.',
    time: 'منذ ساعة',
    type: 'MESSAGE',
    isRead: false,
    icon: MessageCircle,
    color: 'text-primary bg-primary/10'
  },
  {
    id: '3',
    title: 'تم الحل بنجاح',
    body: 'يسعدنا إبلاغك بأنه تم حل الشكوى رقم WD-2023-7521. نأمل أن تكون راضياً عن خدمتنا.',
    time: 'منذ يومين',
    type: 'SUCCESS',
    isRead: true,
    icon: CheckCircle2,
    color: 'text-green-500 bg-green-500/10'
  },
  {
    id: '4',
    title: 'تنبيه أمان',
    body: 'تم تسجيل الدخول إلى حسابك من جهاز جديد. إذا لم تكن أنت، يرجى التواصل معنا فوراً.',
    time: 'منذ ٣ أيام',
    type: 'SECURITY',
    isRead: true,
    icon: Info,
    color: 'text-orange-500 bg-orange-500/10'
  }
];

export default function NotificationsPage() {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="flex justify-between items-end mt-4 px-1">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold">الإشعارات</h1>
          <p className="text-muted-foreground text-sm">ابقَ على اطلاع بآخر تحديثات طلباتك</p>
        </div>
        <button className="text-[11px] font-bold text-primary hover:underline">
          تحديد الكل كمقروء
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {notifications.map((notif) => {
          const Icon = notif.icon;
          return (
            <Card 
              key={notif.id} 
              className={cn(
                "border-none shadow-sm transition-all active:scale-[0.98] relative overflow-hidden",
                !notif.isRead ? "bg-white" : "bg-white/60 opacity-80"
              )}
            >
              <CardContent className="p-4 flex gap-4">
                <div className={cn("shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center", notif.color)}>
                  <Icon className="w-6 h-6" />
                </div>
                
                <div className="flex flex-col gap-1 flex-1">
                  <div className="flex justify-between items-center">
                    <h3 className={cn("text-sm font-bold", !notif.isRead ? "text-foreground" : "text-muted-foreground")}>
                      {notif.title}
                    </h3>
                    {!notif.isRead && (
                      <span className="w-2 h-2 bg-primary rounded-full" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {notif.body}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1 text-[10px] text-muted-foreground font-medium">
                    <Clock className="w-3 h-3" />
                    {notif.time}
                  </div>
                </div>

                <div className="flex items-center">
                  <ChevronLeft className="w-4 h-4 text-muted-foreground/30" />
                </div>
              </CardContent>
              {!notif.isRead && (
                <div className="absolute top-0 right-0 w-1 h-full bg-primary" />
              )}
            </Card>
          );
        })}

        {notifications.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center">
              <Bell className="w-10 h-10 text-muted-foreground/20" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">لا توجد إشعارات حالياً</p>
          </div>
        )}
      </div>
    </div>
  );
}
