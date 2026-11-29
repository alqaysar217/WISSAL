'use client';

import { Bell, Search, Globe, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { SidebarTrigger } from '@/components/ui/sidebar';

export function Header() {
  return (
    <header className="h-16 border-b bg-white/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-6">
      <div className="flex items-center gap-4 flex-1 max-w-md">
        {/* Sidebar Toggle Button */}
        <SidebarTrigger className="text-primary hover:bg-primary/5" />
        
        <div className="relative w-full group">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input 
            className="w-full h-10 pr-10 pl-4 bg-slate-50/50 border-primary/5 focus:bg-white transition-all rounded-md" 
            placeholder="بحث سريع برقم الشكوى أو اسم العميل..." 
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/10 text-green-600 rounded-md border border-green-500/10">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-[11px] font-bold">الوردية الصباحية نشطة</span>
        </div>
        
        <div className="w-px h-6 bg-border mx-1" />

        <Button variant="ghost" size="icon" className="rounded-md w-9 h-9">
          <Globe className="w-4.5 h-4.5 text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-md w-9 h-9">
          <Sun className="w-4.5 h-4.5 text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-md w-9 h-9 relative">
          <Bell className="w-4.5 h-4.5 text-muted-foreground" />
          <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center bg-destructive text-white border-white border-2 text-[9px]">
            5
          </Badge>
        </Button>
      </div>
    </header>
  );
}
