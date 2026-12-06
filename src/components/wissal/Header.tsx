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
    <header className="sticky top-0 left-0 right-0 h-16 bg-background/80 dark:bg-card/80 backdrop-blur-md border-b border-border z-50 flex items-center justify-between px-4 transition-colors">
      {/* Logo and Bank Info Container - Horizontal Layout */}
      <div className="flex items-center gap-2.5">
        <div className="relative w-10 h-10 shrink-0 rounded-md overflow-hidden bg-white/5 border border-primary/5 shadow-sm">
          <Image
            src={placeholderImages.logo.src}
            alt="Wissal Logo"
            fill
            className="object-contain dark:brightness-110"
            priority
          />
        </div>
        <div className={cn("flex items-baseline gap-1.5", isRtl ? "flex-row" : "flex-row-reverse")}>
          <span className="text-[16px] font-black text-primary uppercase tracking-tighter">
            {isRtl ? 'وصال' : 'WISSAL'}
          </span>
          <span className="text-[12px] font-bold text-foreground uppercase tracking-tight opacity-90 whitespace-nowrap">
            {isRtl ? 'بنك بن دول' : 'BIN DOWAL BANK'}
          </span>
        </div>
      </div>
      
      {/* Utilities Container */}
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" className="rounded-md w-9 h-9 hover:bg-primary/5 text-muted-foreground hover:text-primary transition-colors">
          <Search className="w-4.5 h-4.5" />
        </Button>
        <Link href="/customer/notifications">
          <Button variant="ghost" size="icon" className="rounded-md w-9 h-9 relative hover:bg-primary/5 text-muted-foreground hover:text-primary transition-colors">
            <Bell className="w-4.5 h-4.5" />
            <span className={cn("absolute top-2.5 w-1.5 h-1.5 bg-destructive rounded-full border border-background shadow-sm", isRtl ? "right-2.5" : "left-2.5")} />
          </Button>
        </Link>
      </div>
    </header>
  );
}
