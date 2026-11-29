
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
      collapsible="icon"
      className="border-inline bg-card text-card-foreground shadow-xl transition-colors duration-300"
    >
      <SidebarHeader className="h-16 flex items-center px-2 border-b border-border/50 shrink-0">
        <div className="flex items-center gap-2 overflow-hidden w-full">
          <div className="relative w-11 h-11 shrink-0 transition-transform duration-500 hover:scale-105">
            <Image 
              src="/logo.png" 
              alt="Logo" 
              fill 
              className="object-contain" 
              priority
            />
          </div>
          <div className={cn(
            "flex flex-col truncate group-data-[collapsible=icon]:hidden",
            lang === 'ar' ? "text-left" : ""
          )}>
            <span className="text-[15px] font-black text-primary leading-tight">نظام وصال</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="py-4 px-2 space-y-4">
        {menuItems.map((group) => (
          <SidebarGroup key={group.group} className="p-0">
            <SidebarGroupLabel className={cn(
              "text-[10px] font-bold text-muted-foreground/50 uppercase tracking-[0.15em] px-4 mb-2 group-data-[collapsible=icon]:hidden",
              lang === 'ar' ? "text-left" : ""
            )}>
              {group.group}
            </SidebarGroupLabel>
            <SidebarMenu className="space-y-1">
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={isActive} tooltip={item.label} className="p-0 h-auto">
                      <Link 
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-md text-[13px] font-bold transition-all duration-200 group w-full",
                          isActive 
                            ? "bg-premium-gradient text-white shadow-md shadow-primary/20" 
                            : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
                        )}
                      >
                        <item.icon className={cn("w-5 h-5 shrink-0 transition-colors", isActive ? "text-white" : "text-muted-foreground/40 group-hover:text-primary")} />
                        <span className={cn(
                          "flex-1 truncate group-data-[collapsible=icon]:hidden",
                          lang === 'ar' ? "text-left" : ""
                        )}>
                          {item.label}
                        </span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-2 border-t border-border/50 bg-muted/10">
        <button className="w-full flex items-center gap-3 px-3 py-3 rounded-md text-destructive/70 hover:bg-destructive/10 hover:text-destructive transition-all duration-200 text-xs font-bold overflow-hidden">
          <LogOut className="w-5 h-5 shrink-0" />
          <span className={cn(
            "group-data-[collapsible=icon]:hidden truncate flex-1",
            lang === 'ar' ? "text-left" : ""
          )}>
            {t('logout')}
          </span>
        </button>
      </SidebarFooter>
    </SidebarComponent>
  );
}
