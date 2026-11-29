
'use client';

import { Bell, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';

export function Header() {
  return (
    <header className="sticky top-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-md border-b border-border z-50 flex items-center justify-between px-4">
      <div className="flex items-center gap-2">
        <div className="relative w-10 h-10">
          <Image
            src={placeholderImages.appLogo.src}
            alt="Wissal Logo"
            fill
            className="object-contain"
            priority
          />
        </div>
        <span className="font-bold text-xl tracking-tight text-foreground">وصال</span>
      </div>
      
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="rounded-full">
          <Search className="w-5 h-5 text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full relative">
          <Bell className="w-5 h-5 text-muted-foreground" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full" />
        </Button>
      </div>
    </header>
  );
}
