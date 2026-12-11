'use client';

import { Bell, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import placeholderImages from '@/lib/placeholder-images.json';
import { useCustomer } from '@/context/customer-context';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, and } from 'firebase/firestore';

export function Header() {
  const { lang, t } = useCustomer();
  const isRtl = lang === 'ar';
  
  const { user } = useUser();
  const firestore = useFirestore();

  // استعلام جلب التنبيهات الموجهة للعميل حصراً وغير المقروءة
  const unreadNotifQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'notifications'),
      and(
        where('userId', '==', user.uid),
        where('isRead', '==', false),
        where('recipientType', '==', 'CUSTOMER')
      )
    );
  }, [firestore, user?.uid]);

  const { data: unreadNotifications } = useCollection(unreadNotifQuery);
  const unreadCount = unreadNotifications?.length || 0;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full max-w-md mx-auto transition-colors">
      <div className="h-16 bg-background/80 dark:bg-card/80 backdrop-blur-md border-b border-border flex items-center justify-between px-4">
        {/* Logo and Identity Container */}
        <div className="flex items-center gap-3">
          {/* الحاوية المربعة للشعار - خلفية بيضاء ثابتة وزوايا حادة */}
          <div className="relative w-9 h-9 shrink-0 rounded-sm overflow-hidden bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] border border-border flex items-center justify-center p-0.5 transition-transform hover:scale-105 z-10">
            <div className="relative w-full h-full">
              <Image
                src={placeholderImages.logo.src}
                alt="Bin Dowal Logo"
                fill
                sizes="36px"
                className="object-contain"
                priority
              />
            </div>
          </div>

          {/* الهوية النصية المحدثة بالتنسيق الفاخر */}
          <div className={cn(
            "flex flex-col justify-center",
            isRtl ? "text-right" : "text-left"
          )}>
            <div className="flex items-end gap-1.5 leading-none mb-0.5">
               <span className={cn(
                 "text-[17px] font-black tracking-tight text-primary",
                 !isRtl && "font-sans"
               )}>
                 {isRtl ? 'وصال' : 'WISSAL'}
               </span>
            </div>
            <span className="text-[7.5px] font-bold text-muted-foreground uppercase tracking-widest leading-none opacity-70">
              {isRtl ? 'بنك بن دول الإسلامي' : 'BIN DOWAL ISLAMIC BANK'}
            </span>
          </div>
        </div>
        
        {/* أدوات المساعدة (البحث والتنبيهات) */}
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="rounded-md w-8 h-8 hover:bg-primary/5 text-muted-foreground hover:text-primary transition-colors">
            <Search className="w-4 h-4" />
          </Button>
          <Link href="/customer/notifications">
            <Button variant="ghost" size="icon" className="rounded-md w-8 h-8 relative hover:bg-primary/5 text-muted-foreground hover:text-primary transition-colors">
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className={cn(
                  "absolute -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-black text-white shadow-sm ring-2 ring-background animate-in zoom-in duration-300",
                  isRtl ? "-left-0.5" : "-right-0.5"
                )}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
