'use client';

import { Bell, Sun, Moon, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useERP } from '@/context/erp-context';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export function Header() {
  const { lang, setLang, theme, toggleTheme } = useERP();
  const isRtl = lang === 'ar';

  return (
    <header className="h-16 border-b bg-card/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-4 border-border/50 transition-colors duration-300 shrink-0">
      {/* Group 1: Sidebar Toggle (Right in RTL, Left in LTR) */}
      <div className="flex items-center">
        <SidebarTrigger className="text-primary hover:bg-primary/5 h-10 w-10 rounded-md transition-colors" />
      </div>

      {/* Group 2: Utilities and Profile (Opposite Side - Left in RTL, Right in LTR) */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Language Switcher */}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} 
          className="h-9 w-9 rounded-md hover:bg-primary/5 transition-all text-muted-foreground hover:text-primary"
          title={lang === 'ar' ? 'Switch to English' : 'التحويل للعربية'}
        >
          <Languages className="w-4.5 h-4.5" />
        </Button>

        {/* Dark/Light Mode */}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleTheme} 
          className="h-9 w-9 rounded-md hover:bg-primary/5 transition-all text-muted-foreground hover:text-primary"
          title={theme === 'light' ? 'الوضع الداكن' : 'الوضع الفاتح'}
        >
          {theme === 'light' ? <Moon className="w-4.5 h-4.5" /> : <Sun className="w-4.5 h-4.5" />}
        </Button>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-md relative hover:bg-primary/5 transition-colors text-muted-foreground hover:text-primary">
          <Bell className="w-4.5 h-4.5" />
          <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-destructive rounded-full border border-card" />
        </Button>

        <div className="h-6 w-px bg-border/50 mx-1 hidden sm:block" />

        {/* Profile (Name, Role, Avatar) */}
        <div className="flex items-center gap-3">
          <div className={cn("flex flex-col hidden md:flex", isRtl ? "text-right" : "text-left")}>
            <span className="text-[11px] font-black text-foreground leading-tight uppercase">أحمد المطور</span>
            <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter">مدير النظام</span>
          </div>
          <Avatar className="w-10 h-10 rounded-md border-2 border-primary/10 shadow-sm transition-transform hover:scale-105">
            <AvatarFallback className="bg-premium-gradient text-white text-xs font-black">أ</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
