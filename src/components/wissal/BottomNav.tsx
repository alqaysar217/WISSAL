'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ClipboardList, MessageSquare, Bot, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCustomer } from '@/context/customer-context';

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useCustomer();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { href: '/customer', label: t('home' as any), icon: Home },
    { href: '/customer/complaints', label: t('my_complaints_nav' as any), icon: ClipboardList },
    { href: '/customer/ai', label: t('wissal_ai_nav' as any), icon: Bot },
    { href: '/customer/notifications', label: t('notifications_nav' as any), icon: MessageSquare },
    { href: '/customer/profile', label: t('profile_nav' as any), icon: User },
  ];

  // Sync state with general toggle events
  useEffect(() => {
    const handleToggle = () => setIsCollapsed(prev => !prev);
    window.addEventListener('toggle-wissal-nav', handleToggle);
    return () => window.removeEventListener('toggle-wissal-nav', handleToggle);
  }, []);

  // Collapse on specific pages like AI chat or Complaint Details
  useEffect(() => {
    const isDetailView = pathname.startsWith('/customer/complaints/') && pathname !== '/customer/complaints' && pathname !== '/customer/complaints/new';
    if (pathname === '/customer/ai' || isDetailView) {
      setIsCollapsed(true);
    } else {
      setIsCollapsed(false);
    }
  }, [pathname]);

  return (
    <div className={cn(
      "fixed bottom-0 left-0 right-0 z-[60] flex flex-col items-center transition-all duration-500 w-full max-w-md mx-auto",
      isCollapsed ? "translate-y-full pointer-events-none" : "translate-y-0 pointer-events-auto"
    )}>
      {/* Main Nav Bar */}
      <nav className={cn(
        "w-full bg-background/95 dark:bg-card/95 backdrop-blur-xl border-t border-primary/10 h-16 flex justify-around items-center px-1 pb-safe shadow-[0_-8px_30px_rgb(0,0,0,0.06)] transition-all duration-500 ease-in-out relative"
      )}>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/customer' && pathname.startsWith(item.href));
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center justify-center flex-1 h-full transition-all duration-300 gap-0.5",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {/* Active Indicator Top Line */}
              {isActive && (
                <div className="absolute top-0 w-8 h-0.5 bg-primary animate-in fade-in slide-in-from-top-1 duration-500" />
              )}

              <div className={cn(
                "p-1.5 transition-all duration-300",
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

              {/* Navigation Label */}
              <span className={cn(
                "text-[9px] font-bold transition-all duration-300 truncate px-1",
                isActive ? "text-primary opacity-100" : "text-muted-foreground/80 opacity-80"
              )}>
                {item.label}
              </span>

              {/* Glow for active item */}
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
