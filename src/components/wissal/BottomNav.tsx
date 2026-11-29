
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ClipboardList, MessageSquare, Bot, User, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/customer', label: 'الرئيسية', icon: Home },
  { href: '/customer/complaints', label: 'شكاواي', icon: ClipboardList },
  { href: '/customer/ai', label: 'وصال الذكي', icon: Bot },
  { href: '/customer/notifications', label: 'الإشعارات', icon: MessageSquare },
  { href: '/customer/profile', label: 'حسابي', icon: User },
];

export function BottomNav() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Listen for global toggle events
  useEffect(() => {
    const handleToggle = () => setIsCollapsed(prev => !prev);
    window.addEventListener('toggle-wissal-nav', handleToggle);
    return () => window.removeEventListener('toggle-wissal-nav', handleToggle);
  }, []);

  // Collapse automatically when on AI chat page on first load
  useEffect(() => {
    if (pathname === '/customer/ai') {
      setIsCollapsed(true);
    } else {
      setIsCollapsed(false);
    }
  }, [pathname]);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[60] flex flex-col items-center">
      {/* Toggle Button - Only shown when NOT on AI page (AI page has its own toggle) */}
      {pathname !== '/customer/ai' && (
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn(
            "mb-1 flex items-center justify-center w-10 h-6 bg-background/95 backdrop-blur-md border border-primary/10 rounded-t-md shadow-lg text-primary transition-all duration-300",
            !isCollapsed && "opacity-0 translate-y-2 pointer-events-none"
          )}
        >
          <ChevronUp className="w-4 h-4" />
        </button>
      )}

      {/* Main Nav Bar */}
      <nav className={cn(
        "w-full bg-background/95 backdrop-blur-xl border-t border-primary/10 bottom-nav-height flex justify-around items-center px-2 pb-safe shadow-[0_-8px_30px_rgb(0,0,0,0.06)] transition-all duration-500 ease-in-out relative",
        isCollapsed ? "translate-y-full opacity-0 h-0" : "translate-y-0 opacity-100"
      )}>
        {/* Collapse Handle inside Nav */}
        <button 
          onClick={() => setIsCollapsed(true)}
          className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-6 flex items-center justify-center text-muted-foreground/40 hover:text-primary transition-colors"
        >
          <ChevronDown className="w-5 h-5" />
        </button>

        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/customer' && pathname.startsWith(item.href));
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center justify-center flex-1 py-1 transition-all duration-300",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {/* Active Indicator Top Line */}
              {isActive && (
                <div className="absolute top-0 w-10 h-0.5 bg-primary animate-in fade-in slide-in-from-top-1 duration-500" />
              )}

              <div className={cn(
                "p-2 transition-all duration-300 mb-0.5",
                isActive 
                  ? "bg-premium-gradient shadow-lg shadow-primary/20 rounded-md" 
                  : "bg-transparent rounded-md"
              )}>
                <Icon 
                  className={cn(
                    "w-5 h-5 transition-all duration-300", 
                    isActive ? "text-white" : "text-current"
                  )}
                />
              </div>
              
              <span className={cn(
                "text-[10px] font-bold transition-all duration-300 tracking-tight",
                isActive ? "opacity-100" : "opacity-70"
              )}>
                {item.label}
              </span>

              {/* Subtle glow for active item */}
              {isActive && (
                <div className="absolute inset-0 bg-primary/5 blur-2xl -z-10" />
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
