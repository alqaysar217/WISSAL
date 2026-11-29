
'use client';

import { useState, useEffect } from 'react';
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
  ArrowLeftRight,
  ChevronDown,
  Bot,
  Database,
  Sliders,
  BarChart3,
  Users2,
  AlertTriangle,
  Mail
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
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

export function Sidebar() {
  const pathname = usePathname();
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const menuItems = [
    { 
      group: t('main'), 
      items: [
        { icon: LayoutDashboard, label: t('dashboard'), href: '/erp' },
        { icon: Inbox, label: t('complaints_box'), href: '/erp/complaints' },
        { icon: AlertTriangle, label: t('escalations'), href: '/erp/escalations' },
      ]
    },
    { 
      group: t('customer_service'), 
      items: [
        { icon: Users2, label: t('customers'), href: '/erp/customers' },
        { icon: BarChart3, label: t('reports'), href: '/erp/reports' },
      ]
    },
    { 
      group: t('management'), 
      items: [
        { icon: Clock, label: t('shifts'), href: '/erp/shifts' },
        { icon: ArrowLeftRight, label: t('handover'), href: '/erp/handover' },
        { icon: Users, label: t('users'), href: '/erp/users' },
      ]
    },
    { 
      group: t('system'), 
      items: [
        { 
          icon: Settings, 
          label: t('settings'), 
          href: '/erp/settings',
          subItems: [
            { icon: Sliders, label: t('general_settings'), href: '/erp/settings/general' },
            { icon: Database, label: t('knowledge_base'), href: '/erp/settings/knowledge' },
            { icon: Mail, label: t('templates'), href: '/erp/settings/notifications' },
          ]
        },
        { icon: ShieldCheck, label: t('audit_log'), href: '/erp/audit' },
      ]
    }
  ];

  return (
    <SidebarComponent 
      side={isRtl ? 'right' : 'left'} 
      collapsible="icon"
      className="border-none bg-card text-card-foreground shadow-2xl transition-colors duration-300"
    >
      <SidebarHeader className="h-16 flex items-center px-4 border-b border-border/50 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden w-full">
          <div className="relative w-10 h-10 shrink-0">
             <Image 
                src="/logo.png" 
                alt="Logo" 
                fill 
                className="object-contain" 
                priority
              />
          </div>
          <div className="flex flex-col truncate group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-black text-primary leading-tight tracking-tight">نظام وصال</span>
            <span className="text-[8px] font-bold text-muted-foreground uppercase">المصرفية الإسلامية</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="py-6 px-3 space-y-4">
        {menuItems.map((group) => (
          <SidebarGroup key={group.group} className="p-0">
            <SidebarGroupLabel className={cn(
              "text-[10px] font-bold text-muted-foreground/40 uppercase tracking-[0.2em] px-4 mb-3 group-data-[collapsible=icon]:hidden",
              isRtl ? "text-right" : "text-left"
            )}>
              {group.group}
            </SidebarGroupLabel>
            <SidebarMenu className="space-y-1">
              {group.items.map((item) => {
                const isActive = pathname === item.href || (item.subItems && pathname.startsWith(item.href));
                
                if (item.subItems) {
                  return (
                    <Collapsible key={item.label} className="group/collapsible" defaultOpen={isActive}>
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton tooltip={item.label} className={cn(
                            "flex items-center gap-3 px-3 py-2.5 rounded-md text-[13px] font-bold transition-all w-full",
                            isActive ? "text-primary bg-primary/5" : "text-muted-foreground hover:bg-primary/5"
                          )}>
                            <item.icon className="w-5 h-5 shrink-0" />
                            <span className="flex-1 group-data-[collapsible=icon]:hidden">{item.label}</span>
                            <ChevronDown className="w-4 h-4 ml-auto group-data-[collapsible=icon]:hidden transition-transform group-data-[state=open]/collapsible:rotate-180" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <SidebarMenuSub className={cn("border-l-0", isRtl ? "border-r mr-4" : "border-l ml-4")}>
                            {item.subItems.map((sub) => (
                              <SidebarMenuSubItem key={sub.href}>
                                <SidebarMenuSubButton asChild isActive={pathname === sub.href}>
                                  <Link href={sub.href} className="flex items-center gap-3 text-[12px] font-bold">
                                    <sub.icon className="w-3.5 h-3.5" />
                                    <span>{sub.label}</span>
                                  </Link>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            ))}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  );
                }

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={isActive} tooltip={item.label}>
                      <Link 
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-md text-[13px] font-bold transition-all duration-300 w-full",
                          isActive 
                            ? "bg-premium-gradient text-white shadow-lg border-none" 
                            : "text-muted-foreground hover:bg-primary/5 hover:text-primary",
                        )}
                      >
                        <item.icon className={cn("w-5 h-5 shrink-0")} />
                        <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-3 border-t border-border/50 bg-muted/5">
        <button className="w-full flex items-center gap-3 px-3 py-3 rounded-md text-destructive/70 hover:bg-destructive/10 transition-all duration-300 text-xs font-bold">
          <LogOut className={cn("w-5 h-5", isRtl && "rotate-180")} />
          <span className="group-data-[collapsible=icon]:hidden">{t('logout')}</span>
        </button>
      </SidebarFooter>
    </SidebarComponent>
  );
}
