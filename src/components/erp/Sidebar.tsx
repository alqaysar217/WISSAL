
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
  ArrowLeftRight,
  UserCheck,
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
    { group: lang === 'ar' ? 'الرئيسية' : 'Main', items: [
      { icon: LayoutDashboard, label: t('dashboard'), href: '/erp' },
      { icon: Inbox, label: t('complaints_box'), href: '/erp/complaints' },
    ]},
    { group: lang === 'ar' ? 'الإدارة والورديات' : 'Management', items: [
      { icon: Clock, label: 'إدارة الورديات', href: '/erp/shifts' },
      { icon: BellRing, label: 'تسليم المناوبة', href: '/erp/handover' },
      { icon: Users, label: 'الموظفون والأدوار', href: '/erp/users' },
    ]},
    { group: lang === 'ar' ? 'النظام والتدقيق' : 'System', items: [
      { icon: ShieldCheck, label: 'سجل التدقيق', href: '/erp/audit' },
      { icon: Settings, label: t('settings'), href: '/erp/settings' },
    ]}
  ];

  return (
    <SidebarComponent side={lang === 'ar' ? 'right' : 'left'} className="border-border bg-card shadow-2xl">
      <SidebarHeader className="p-0 border-b border-border/50">
        <div className="p-8 flex flex-col items-center gap-4 bg-background dark:bg-card">
          <div className="relative w-44 h-16 transition-transform hover:scale-105 duration-500">
            <Image 
              src={placeholderImages.appLogo.src} 
              alt="Logo" 
              fill 
              className="object-contain" 
              priority
            />
          </div>
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60">Wissal ERP System</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="py-8 px-5 space-y-10 bg-card">
        {menuItems.map((group) => (
          <SidebarGroup key={group.group} className="p-0">
            <SidebarGroupLabel className="text-[11px] font-black text-muted-foreground/60 uppercase tracking-[0.2em] px-3 mb-4 h-auto">
              {group.group}
            </SidebarGroupLabel>
            <SidebarMenu className="space-y-2">
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={isActive} className="p-0 h-auto">
                      <Link 
                        href={item.href}
                        className={cn(
                          "flex items-center gap-4 px-4 py-3 rounded-xl text-[13px] font-extrabold transition-all duration-300 group w-full border border-transparent",
                          isActive 
                            ? "bg-premium-gradient text-white shadow-xl shadow-primary/20 border-primary/10" 
                            : "text-muted-foreground hover:bg-primary/5 hover:text-primary hover:border-primary/5"
                        )}
                      >
                        <item.icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-primary/60 group-hover:text-primary")} />
                        {item.label}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-6 border-t border-border/50 bg-muted/30">
        <div className="flex items-center gap-4 p-3 bg-card rounded-xl border border-border shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-premium-gradient flex items-center justify-center text-white font-black shadow-lg shrink-0">أ</div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-black truncate">أحمد المشرف</span>
            <span className="text-[9px] text-muted-foreground font-bold tracking-tight">{t('morning_shift')}</span>
          </div>
          <button className="mr-auto text-muted-foreground hover:text-destructive transition-colors p-2 rounded-lg hover:bg-destructive/5 group" title={t('logout')}>
            <LogOut className="w-4.5 h-4.5 group-hover:translate-x-[-2px] transition-transform" />
          </button>
        </div>
      </SidebarFooter>
    </SidebarComponent>
  );
}
