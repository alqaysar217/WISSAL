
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
  BellRing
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
    <SidebarComponent 
      side={lang === 'ar' ? 'right' : 'left'} 
      className="border-inline bg-card text-card-foreground shadow-xl transition-colors duration-300"
    >
      <SidebarHeader className="p-6 border-b border-border/50">
        <div className="flex flex-col items-center gap-3">
          <div className="relative w-32 h-14 transition-transform duration-500 hover:scale-105">
            <Image 
              src={placeholderImages.appLogo.src} 
              alt="Logo" 
              fill 
              className="object-contain" 
              priority
            />
          </div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
            Wissal ERP System
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent className="py-6 px-3 space-y-6">
        {menuItems.map((group) => (
          <SidebarGroup key={group.group} className="p-0">
            <SidebarGroupLabel className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-[0.15em] px-4 mb-2">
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
                            ? "bg-premium-gradient text-white shadow-md shadow-primary/20" 
                            : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
                        )}
                      >
                        <item.icon className={cn("w-4.5 h-4.5 transition-colors", isActive ? "text-white" : "text-muted-foreground/40 group-hover:text-primary")} />
                        <span className="flex-1">{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border/50 bg-muted/10">
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-md text-destructive/70 hover:bg-destructive/10 hover:text-destructive transition-all duration-200 text-xs font-bold">
          <LogOut className="w-4 h-4" />
          {t('logout')}
        </button>
      </SidebarFooter>
    </SidebarComponent>
  );
}
