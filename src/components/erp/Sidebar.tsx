'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Inbox, 
  Users, 
  ShieldCheck, 
  Settings, 
  LogOut,
  BarChart3,
  Clock,
  BookOpen,
  UserCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';

const menuItems = [
  { group: 'الرئيسية', items: [
    { icon: LayoutDashboard, label: 'لوحة التحكم', href: '/erp' },
    { icon: Inbox, label: 'صندوق الشكاوى', href: '/erp/complaints' },
  ]},
  { group: 'الإدارة', items: [
    { icon: Clock, label: 'إدارة الورديات', href: '/erp/shifts' },
    { icon: Users, label: 'الموظفون والأقسام', href: '/erp/users' },
    { icon: BookOpen, label: 'قاعدة المعرفة', href: '/erp/knowledge' },
  ]},
  { group: 'النظام', items: [
    { icon: BarChart3, label: 'التقارير', href: '/erp/reports' },
    { icon: ShieldCheck, label: 'سجل التدقيق', href: '/erp/audit' },
    { icon: Settings, label: 'الإعدادات', href: '/erp/settings' },
  ]}
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-l bg-white flex flex-col h-screen sticky top-0 z-50">
      {/* ERP Logo Section */}
      <div className="p-6 border-b flex flex-col items-center gap-2 bg-premium-gradient text-white">
        <div className="relative w-32 h-10 brightness-0 invert">
          <Image src={placeholderImages.appLogo.src} alt="Logo" fill className="object-contain" />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">نظام وصال ERP</span>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-8 custom-scrollbar">
        {menuItems.map((group) => (
          <div key={group.group} className="space-y-2">
            <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-3">
              {group.group}
            </h3>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all group",
                      isActive 
                        ? "bg-primary text-white shadow-lg shadow-primary/20" 
                        : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
                    )}
                  >
                    <item.icon className={cn("w-4.5 h-4.5 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-muted-foreground group-hover:text-primary")} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Profile Section */}
      <div className="p-4 border-t bg-slate-50/50">
        <div className="flex items-center gap-3 p-2 bg-white rounded-md border border-primary/5 shadow-sm">
          <div className="w-9 h-9 rounded-md bg-premium-gradient flex items-center justify-center text-white font-bold shadow-sm">
            أ
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold truncate">أحمد المشرف</span>
            <span className="text-[10px] text-muted-foreground">مدير قسم العملاء</span>
          </div>
          <button className="mr-auto text-muted-foreground hover:text-destructive transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
