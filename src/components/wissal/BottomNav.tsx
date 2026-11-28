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
    <nav className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-md border-t border-border bottom-nav-height z-50 flex justify-around items-center px-2 pb-safe">
      {navItems.map((item) => {
        const isActive = pathname === item.href || (item.href !== '/customer' && pathname.startsWith(item.href));
        const Icon = item.icon;
        
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center flex-1 gap-1 transition-colors",
              isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className={cn("w-5 h-5", isActive && "fill-primary/10")} />
            <span className="text-[10px] font-medium">{item.label}</span>
            {isActive && <div className="w-1 h-1 rounded-full bg-primary" />}
          </Link>
        );
      })}
    </nav>
  );
}
