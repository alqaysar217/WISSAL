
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
  Clock,
  BellRing,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';
import { useERP } from '@/context/erp-context';
import {
  Sidebar as SidebarComponent,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar"

export function Sidebar() {
  const pathname = usePathname();
  const { t, lang } = useERP();

  const menuItems = [
    { 
      group: t('main'), 
      items: [
        { icon: LayoutDashboard, label: t('dashboard'), href: '/erp' },
        { icon: Inbox, label: t('complaints_box'), href: '/erp/complaints' },
      ]
    },
    { 
      group: t('management'), 
      items: [
        { icon: Clock, label: t('shifts'), href: '/erp/shifts' },
        { icon: BellRing, label: t('handover'), href: '/erp/handover' },
        { icon: Users, label: t('users'), href: '/erp/users' },
      ]
    },
    { 
      group: t('system'), 
      items: [
        { icon: ShieldCheck, label: t('audit_log'), href: '/erp/audit' },
        { icon: Settings, label: t('settings'), href: '/erp/settings' },
      ]
    }
  ];

  return (
    <SidebarComponent side={lang === 'ar' ? 'right' : 'left'} className="border-none bg-[#0a192f] text-white shadow-2xl">
      <SidebarHeader className="p-8 border-b border-white/5">
        <div className="flex flex-col items-center gap-2">
          <div className="relative w-32 h-16 transition-transform duration-500 hover:scale-105">
            <Image 
              src={placeholderImages.appLogo.src} 
              alt="Logo" 
              fill 
              className="object-contain" 
              priority
            />
          </div>
          <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/40 mt-2">
            Wissal Management
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent className="py-6 px-4 space-y-8 bg-[#0a192f]">
        {menuItems.map((group) => (
          <SidebarGroup key={group.group} className="p-0">
            <SidebarGroupLabel className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] px-4 mb-3">
              {group.group}
            </SidebarGroupLabel>
            <SidebarMenu className="space-y-1">
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={isActive} className="p-0 h-auto">
                      <Link 
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 px-4 py-2.5 rounded-md text-[13px] font-bold transition-all duration-200 group w-full",
                          isActive 
                            ? "bg-premium-gradient text-white shadow-lg shadow-primary/20" 
                            : "text-white/60 hover:bg-white/5 hover:text-white"
                        )}
                      >
                        <item.icon className={cn("w-4.5 h-4.5", isActive ? "text-white" : "text-white/20 group-hover:text-white/60")} />
                        <span className="flex-1">{item.label}</span>
                        {isActive && <div className="w-1 h-4 bg-white rounded-full animate-in fade-in" />}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-white/5 bg-black/10">
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-md text-white/50 hover:bg-destructive/10 hover:text-destructive transition-all duration-200 text-xs font-bold">
          <LogOut className="w-4 h-4" />
          {t('logout')}
        </button>
      </SidebarFooter>
    </SidebarComponent>
  );
}
