
'use client';

import { Bell, Search, Globe, Sun, Moon, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useERP } from '@/context/erp-context';

export function Header() {
  const { t, lang, setLang, theme, toggleTheme } = useERP();

  return (
    <header className="h-20 border-b bg-card/80 backdrop-blur-xl sticky top-0 z-40 flex items-center justify-between px-6 lg:px-8 border-border/50">
      <div className="flex items-center gap-6 flex-1 max-w-lg">
        <SidebarTrigger className="text-primary hover:bg-primary/5 transition-colors" />
        
        <div className="relative w-full group hidden md:block">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input 
            className="w-full h-11 pr-11 pl-4 bg-muted/50 border border-border/50 focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/5 transition-all rounded-lg outline-none text-sm font-medium" 
            placeholder={t('search_placeholder')} 
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Morning Shift Status Indicator */}
        <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-green-500/10 text-green-600 rounded-full border border-green-500/20 shadow-sm">
          <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
          <span className="text-[11px] font-extrabold tracking-wide uppercase">{t('morning_shift')}</span>
        </div>
        
        <div className="w-px h-8 bg-border/50 mx-1" />

        {/* Theme Toggle */}
        <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-lg w-10 h-10 hover:bg-primary/5 text-muted-foreground">
          {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </Button>

        {/* Language Toggle */}
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
          className="h-10 px-3 rounded-lg font-extrabold text-primary hover:bg-primary/5 gap-2 uppercase tracking-tighter"
        >
          <Languages className="w-4.5 h-4.5" />
          {lang === 'ar' ? 'English' : 'العربية'}
        </Button>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="rounded-lg w-10 h-10 relative hover:bg-primary/5 text-muted-foreground">
          <Bell className="w-5 h-5" />
          <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center bg-destructive text-white border-2 border-background text-[10px] font-bold shadow-lg">
            5
          </Badge>
        </Button>
      </div>
    </header>
  );
}
