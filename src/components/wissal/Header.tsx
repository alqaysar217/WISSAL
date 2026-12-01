'use client';

import { Bell, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import placeholderImages from '@/lib/placeholder-images.json';
import { useCustomer } from '@/context/customer-context';

export function Header() {
  const { lang } = useCustomer();
  const isRtl = lang === 'ar';

  return (
    <header className="sticky top-0 left-0 right-0 h-16 bg-background/80 dark:bg-background/90 backdrop-blur-md border-b border-border z-50 flex items-center justify-between px-4">
      <div className="flex items-center">
        <div className="relative w-36 h-10">
          <Image
            src={placeholderImages.appLogo.src}
            alt="Wissal Logo"
            fill
            className="object-contain object-right dark:brightness-0 dark:invert"
            priority
          />
        </div>
      </div>
      
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" className="rounded-md w-9 h-9">
          <Search className="w-4.5 h-4.5 text-muted-foreground" />
        </Button>
        <Link href="/customer/notifications">
          <Button variant="ghost" size="icon" className="rounded-md w-9 h-9 relative">
            <Bell className="w-4.5 h-4.5 text-muted-foreground" />
            <span className="absolute top-2 right-2.5 w-1.5 h-1.5 bg-destructive rounded-md border border-background" />
          </Button>
        </Link>
      </div>
    </header>
  );
}
