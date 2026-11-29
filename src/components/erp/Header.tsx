'use client';

import { useState, useEffect } from 'react';
import { Bell, Search, Sun, Moon, Languages, LayoutGrid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useERP } from '@/context/erp-context';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export function Header() {
  const { t, lang, setLang, theme, toggleTheme } = useERP();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const formattedDate = mounted 
    ? new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      })
    : '';

  return (
    <header className="h-16 border-b bg-card/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-6 border-border/50 transition-colors duration-300 shrink-0">
      {/* Start Section: Sidebar Toggle & Search */}
      <div className="flex items-center gap-4 flex-1">
        <SidebarTrigger className="text-primary hover:bg-primary/5 h-10 w-10 rounded-md transition-colors" />
        
        <div className="relative max-w-md w-full hidden md:block group">
          <Search className={cn(
            "absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary",
            lang === 'ar' ? "right-3" : "left-3"
          )} />
          <Input 
            className={cn(
              "h-10 bg-muted/40 border-none rounded-md text-xs font-medium focus:ring-2 focus:ring-primary/10 transition-all",
              lang === 'ar' ? "pr-10 pl-4 text-right" : "pl-10 pr-4 text-left"
            )}
            placeholder={t('search_placeholder')}
          />
        </div>
      </div>

      {/* End Section: Utilities & Profile */}
      <div className="flex items-center gap-3">
        {/* Date Display */}
        <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-muted/30 border border-border/50 rounded-md text-[11px] font-bold text-muted-foreground min-w-[180px] justify-center transition-colors">
          <LayoutGrid className="w-3.5 h-3.5 text-primary/60" />
          {formattedDate}
        </div>

        <div className="flex items-center gap-1 bg-muted/40 p-1 rounded-md border border-border/50">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} 
            className="h-8 w-8 rounded-sm hover:bg-background shadow-sm transition-all"
            title={lang === 'ar' ? 'Switch to English' : 'التحويل للعربية'}
          >
            <Languages className="w-4 h-4 text-primary" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleTheme} 
            className="h-8 w-8 rounded-sm hover:bg-background shadow-sm transition-all"
          >
            {theme === 'light' ? <Moon className="w-4 h-4 text-primary" /> : <Sun className="w-4 h-4 text-primary" />}
          </Button>
        </div>

        <div className="w-px h-8 bg-border/50 mx-1" />

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-md relative hover:bg-primary/5 transition-colors">
          <Bell className="w-5 h-5 text-muted-foreground" />
          <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-destructive rounded-full" />
        </Button>

        {/* Profile Section */}
        <div className={cn(
          "flex items-center gap-3 pl-1 pr-1",
          lang === 'ar' ? "flex-row" : "flex-row-reverse"
        )}>
          <div className={cn(
            "flex flex-col text-right",
            lang === 'ar' ? "text-right" : "text-left"
          )}>
            <span className="text-[11px] font-black text-foreground leading-tight">أحمد المطور</span>
            <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter">مدير النظام</span>
          </div>
          <Avatar className="w-9 h-9 rounded-md border border-primary/20 shadow-sm transition-transform hover:scale-105">
            <AvatarFallback className="bg-premium-gradient text-white text-xs font-black">أ</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}