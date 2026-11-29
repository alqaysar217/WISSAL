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

const menuItems = [
  { group: 'الرئيسية', items: [
    { icon: LayoutDashboard, label: 'نظرة عامة', href: '/erp' },
    { icon: Inbox, label: 'صندوق الشكاوى', href: '/erp/complaints' },
  ]},
  { group: 'عمليات الأقسام', items: [
    { icon: ArrowLeftRight, label: 'التحويلات الواردة', href: '/erp/transfers' },
    { icon: UserCheck, label: 'مهامي الحالية', href: '/erp/my-tasks' },
  ]},
  { group: 'الإدارة والورديات', items: [
    { icon: Clock, label: 'إدارة الورديات', href: '/erp/shifts' },
    { icon: BellRing, label: 'تسليم المناوبة', href: '/erp/handover' },
    { icon: Users, label: 'الموظفون والأدوار', href: '/erp/users' },
  ]},
  { group: 'مركز المعرفة', items: [
    { icon: BookOpen, label: 'قاعدة المعرفة', href: '/erp/knowledge' },
    { icon: BarChart3, label: 'تقارير الأداء', href: '/erp/reports' },
  ]},
  { group: 'النظام والتدقيق', items: [
    { icon: ShieldCheck, label: 'سجل التدقيق', href: '/erp/audit' },
    { icon: Settings, label: 'إعدادات النظام', href: '/erp/settings' },
  ]}
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <SidebarComponent side="right" className="border-l bg-white">
      {/* ERP Logo Section - Unified Identity */}
      <SidebarHeader className="p-0 border-b overflow-hidden">
        <div className="p-6 flex flex-col items-center gap-2 bg-premium-gradient text-white">
          <div className="relative w-40 h-14">
            <Image 
              src={placeholderImages.appLogo.src} 
              alt="Logo" 
              fill 
              className="object-contain" 
              priority
            />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">نظام وصال ERP</span>
        </div>
      </SidebarHeader>

      {/* Navigation Menu */}
      <SidebarContent className="py-6 px-4 space-y-8 custom-scrollbar bg-white">
        {menuItems.map((group) => (
          <SidebarGroup key={group.group} className="p-0">
            <SidebarGroupLabel className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-3 mb-2 h-auto">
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
                          "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all group w-full",
                          isActive 
                            ? "bg-premium-gradient text-white shadow-lg shadow-primary/20" 
                            : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
                        )}
                      >
                        <item.icon className={cn("w-4.5 h-4.5 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-muted-foreground group-hover:text-primary")} />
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

      {/* Bottom Profile Section */}
      <SidebarFooter className="p-4 border-t bg-slate-50/50">
        <div className="flex items-center gap-3 p-2 bg-white rounded-md border border-primary/5 shadow-sm">
          <div className="w-9 h-9 rounded-md bg-premium-gradient flex items-center justify-center text-white font-bold shadow-sm shrink-0">
            أ
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold truncate">أحمد المشرف</span>
            <span className="text-[10px] text-muted-foreground leading-tight">مشرف وردية - الدعم</span>
          </div>
          <button className="mr-auto text-muted-foreground hover:text-destructive transition-colors p-1">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </SidebarFooter>
    </SidebarComponent>
  );
}
