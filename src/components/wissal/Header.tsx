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
    <header className="sticky top-0 left-0 right-0 z-50 w-full max-w-md mx-auto transition-colors">
      <div className="h-16 bg-background/80 dark:bg-card/80 backdrop-blur-md border-b border-border flex items-center justify-between px-4">
        {/* Logo and Identity Container */}
        <div className="flex items-center gap-3">
          {/* Single Square Logo Box */}
          <div className="relative w-9 h-9 shrink-0 rounded-lg overflow-hidden bg-white shadow-sm border border-primary/5 flex items-center justify-center p-1.5 transition-transform hover:scale-105">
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

          {/* Textual Identity */}
          <div className={cn(
            "flex flex-col justify-center",
            isRtl ? "text-right" : "text-left"
          )}>
            <span className={cn(
              "text-[18px] font-black tracking-tight leading-none uppercase text-primary",
              !isRtl && "font-sans"
            )}>
              {isRtl ? 'وصال' : 'WISSAL'}
            </span>
            <span className="text-[7px] font-bold text-muted-foreground uppercase tracking-widest leading-none mt-1 opacity-60">
              {isRtl ? 'بنك بن دول' : 'BIN DOWAL BANK'}
            </span>
          </div>
        </div>
        
        {/* Utilities Container */}
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-md w-8 h-8 hover:bg-primary/5 text-muted-foreground hover:text-primary transition-colors"
            onClick={() => window.location.reload()}
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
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
