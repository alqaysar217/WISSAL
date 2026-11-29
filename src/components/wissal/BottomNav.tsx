import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ClipboardList, MessageSquare, Bot, User } from 'lucide-react';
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

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-xl border-t border-primary/10 bottom-nav-height z-50 flex justify-around items-center px-2 pb-safe shadow-[0_-8px_30px_rgb(0,0,0,0.06)]">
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
            {/* Active Indicator Top Line - Sharp and Professional */}
            {isActive && (
              <div className="absolute top-0 w-12 h-0.5 bg-primary animate-in fade-in slide-in-from-top-1 duration-500" />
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
                fill={isActive ? "white" : "none"}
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
  );
}
