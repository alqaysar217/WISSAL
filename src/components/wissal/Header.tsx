'use client';

import { Bell, Search, RotateCcw } from 'lucide-react';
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
      {/* Logo and Identity Container */}
      <div className="flex items-center gap-3">
        {/* Single Square Logo Box */}
        <div className="relative w-11 h-11 shrink-0 rounded-xl overflow-hidden bg-white shadow-sm border border-primary/5 flex items-center justify-center p-1.5 transition-transform hover:scale-105">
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

        {/* Textual Identity - Premium Stacked Layout */}
        <div className={cn(
          "flex flex-col justify-center gap-0.5",
          isRtl ? "text-right" : "text-left"
        )}>
          <span className={cn(
            "text-[21px] font-black tracking-tighter leading-none uppercase bg-premium-gradient bg-clip-text text-transparent",
            isRtl ? "font-body" : ""
          )}>
            {isRtl ? 'وصال' : 'WISSAL'}
          </span>
          <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.1em] leading-none opacity-60">
            {isRtl ? 'بنك بن دول' : 'BIN DOWAL BANK'}
          </span>
        </div>
      </div>
      
      {/* Utilities Container */}
      <div className="flex items-center gap-1">
        <Button 
          variant="ghost" 
          size="icon" 
          className="rounded-md w-9 h-9 hover:bg-primary/5 text-muted-foreground hover:text-primary transition-colors"
          onClick={() => window.location.reload()}
        >
          <RotateCcw className="w-4.5 h-4.5" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-md w-9 h-9 hover:bg-primary/5 text-muted-foreground hover:text-primary transition-colors">
          <Search className="w-4.5 h-4.5" />
        </Button>
        <Link href="/customer/notifications">
          <Button variant="ghost" size="icon" className="rounded-md w-9 h-9 relative hover:bg-primary/5 text-muted-foreground hover:text-primary transition-colors">
            <Bell className="w-4.5 h-4.5" />
            <span className={cn(
              "absolute top-2.5 w-1.5 h-1.5 bg-destructive rounded-full border border-background shadow-sm",
              isRtl ? "right-2.5" : "left-2.5"
            )} />
          </Button>
        </Link>
      </div>
    </header>
  );
}
