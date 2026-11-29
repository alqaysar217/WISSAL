
'use client';

import { useState, useEffect } from 'react';
import { Bell, Search, Sun, Moon, Languages, User, LayoutGrid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useERP } from '@/context/erp-context';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export function Header() {
  const { t, lang, setLang, theme, toggleTheme } = useERP();
  const [mounted, setMounted] = useState(false);

  // التأكد من أن المكون قد تم تحميله على المتصفح لتجنب أخطاء Hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  // تنسيق التاريخ يتم فقط بعد التأكد من وجودنا في بيئة العميل (Client-side)
  const formattedDate = mounted 
    ? new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      })
    : '';

  return (
    <header className="h-16 border-b bg-background/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-6 border-border/50">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <Avatar className="w-9 h-9 rounded-md border border-primary/10 shadow-sm">
            <AvatarFallback className="bg-premium-gradient text-white text-xs font-bold">أ</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-foreground">أحمد المطور</span>
            <span className="text-[10px] text-muted-foreground font-medium">مدير النظام</span>
          </div>
        </div>
        
        <div className="w-px h-8 bg-border" />

        <div className="flex items-center gap-1 bg-muted/30 p-1 rounded-md">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} 
            className="h-8 w-8 rounded-sm hover:bg-background shadow-sm"
            title={lang === 'ar' ? 'Switch to English' : 'التحويل للعربية'}
          >
            <Languages className="w-4 h-4 text-primary" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleTheme} 
            className="h-8 w-8 rounded-sm hover:bg-background shadow-sm"
          >
            {theme === 'light' ? <Moon className="w-4 h-4 text-primary" /> : <Sun className="w-4 h-4 text-primary" />}
          </Button>
          <Button variant="ghost" size="sm" className="h-8 px-2 text-[10px] font-black rounded-sm hover:bg-background text-primary">
            AI
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* عرض التاريخ - مخفي في الجوال ويظهر في الشاشات الكبيرة */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-muted/20 border rounded-md text-[11px] font-bold text-muted-foreground min-w-[200px] justify-center">
          <LayoutGrid className="w-3.5 h-3.5 text-primary/60" />
          {formattedDate}
        </div>
        
        <div className="relative">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-md relative hover:bg-primary/5">
            <Bell className="w-5 h-5 text-muted-foreground" />
            <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-destructive rounded-full" />
          </Button>
        </div>

        <SidebarTrigger className="text-primary hover:bg-primary/5" />
      </div>
    </header>
  );
}
