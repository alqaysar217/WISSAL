'use client';

import { Bell, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import placeholderImages from '@/lib/placeholder-images.json';
import { useCustomer } from '@/context/customer-context';
import { cn } from '@/lib/utils';

export function Header() {
  const { lang, t } = useCustomer();
  const isRtl = lang === 'ar';

  return (
    <header className="sticky top-0 left-0 right-0 z-50 w-full max-w-md mx-auto transition-colors">
      <div className="h-16 bg-background/80 dark:bg-card/80 backdrop-blur-md border-b border-border flex items-center justify-between px-4">
        {/* Logo and Identity Container */}
        <div className="flex items-center gap-3">
          {/* الحاوية المربعة للشعار - خلفية بيضاء ثابتة وزوايا حادة - تم تقليل البادنج لتكبير اللوجو */}
          <div className="relative w-9 h-9 shrink-0 rounded-sm overflow-hidden bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] border border-border flex items-center justify-center p-0.5 transition-transform hover:scale-105 z-10">
            <div className="relative w-full h-full">
              <Image
                src={placeholderImages.logo.src}
                alt="Bin Dowal Logo"
                fill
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
              <span className={cn(
                "absolute top-2 w-1.5 h-1.5 bg-destructive rounded-full border border-background shadow-sm",
                isRtl ? "right-2" : "left-2"
              )} />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
