
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Inbox, 
  Users, 
  ShieldCheck, 
  Settings, 
  LogOut,
  Clock,
  ChevronDown,
  Database,
  Sliders,
  BarChart3,
  Users2,
  Archive,
  UserCheck,
  History,
  Activity,
  BellRing,
  Lock,
  ArrowRightLeft,
  Trash2,
  Zap,
  Eraser,
  LayoutGrid
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { useERP } from '@/context/erp-context';
import { useAuth, useFirestore } from '@/firebase';
import { signOut } from 'firebase/auth';
import { collection, query, where, getDocs, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { logAuditAction } from '@/firebase/non-blocking-updates';
import {
  Sidebar as SidebarComponent,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  useSidebar
} from "@/components/ui/sidebar"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t, lang, userProfile } = useERP();
  const { state } = useSidebar();
  const auth = useAuth();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleLogout = async () => {
    try {
      if (auth && firestore && userProfile) {
        // 1. إغلاق الجلسة النشطة في Firestore
        const sessionsRef = collection(firestore, 'loginSessions');
        const q = query(
          sessionsRef, 
          where('staffId', '==', userProfile.uid), 
          where('status', '==', 'active')
        );
        const querySnapshot = await getDocs(q);
        
        for (const sessionDoc of querySnapshot.docs) {
          await updateDoc(doc(firestore, 'loginSessions', sessionDoc.id), {
            logoutTime: serverTimestamp(),
            status: 'completed'
          });
        }

        // 2. توثيق عملية الخروج في سجل الرقابة
        logAuditAction(
          firestore,
          { uid: userProfile.uid, name: userProfile.name },
          'تسجيل خروج آمن من النظام الإداري',
          'LOGOUT',
          `User: ${userProfile.name}`,
          'low'
        );

        // 3. خروج من Firebase Auth
        await signOut(auth);
      }
      router.push('/erp/login');
    } catch (error) {
      console.error("Logout Error:", error);
      router.push('/erp/login');
    }
  };

  const menuItems = [
    { 
      group: t('main'), 
      items: [
        { icon: LayoutDashboard, label: t('dashboard'), href: '/erp' },
      ]
    },
    { 
      group: t('complaints_box'), 
      items: [
        { 
          icon: Inbox, 
          label: t('complaints_box'), 
          href: '/erp/complaints',
          subItems: [
            { icon: Inbox, label: t('all_complaints'), href: '/erp/complaints' },
            { icon: Archive, label: t('archived_complaints'), href: '/erp/complaints/archived' },
            { icon: UserCheck, label: t('my_operations'), href: '/erp/complaints/my-ops' },
            { icon: BellRing, label: t('staff_notifications'), href: '/erp/notifications' },
          ]
        },
      ]
    },
    { 
      group: t('customer_service'), 
      items: [
        { 
          icon: Users2, 
          label: t('app_users'), 
          href: '/erp/app-users',
          subItems: [
            { icon: Users, label: t('customer_accounts'), href: '/erp/app-users/accounts' },
            { icon: History, label: t('login_and_devices'), href: '/erp/app-users/sessions' },
          ]
        },
      ]
    },
    { 
      group: t('management'), 
      items: [
        { 
          icon: ShieldCheck, 
          label: t('management'), 
          href: '/erp/management',
          subItems: [
            { icon: Users, label: t('staff_team'), href: '/erp/users' },
            { icon: Clock, label: t('shifts'), href: '/erp/shifts' },
            { icon: LayoutGrid, label: t('departments_mgmt'), href: '/erp/management/departments' },
            { icon: History, label: t('staff_sessions'), href: '/erp/management/sessions' },
          ]
        },
      ]
    },
    { 
      group: t('reports_group'), 
      items: [
        { 
          icon: BarChart3, 
          label: t('reports'), 
          href: '/erp/reports',
          subItems: [
            { icon: Zap, label: t('staff_performance'), href: '/erp/reports/performance' },
            { icon: ArrowRightLeft, label: t('period_comparison'), href: '/erp/reports/compare' },
          ]
        },
      ]
    },
    { 
      group: t('system_admin'), 
      items: [
        { 
          icon: Settings, 
          label: t('system_admin'), 
          href: '/erp/settings',
          subItems: [
            { icon: Sliders, label: t('settings'), href: '/erp/settings/general' },
            { icon: Database, label: t('knowledge_base'), href: '/erp/settings/knowledge' },
            { icon: BellRing, label: t('notification_management'), href: '/erp/settings/notifications' },
            { icon: Trash2, label: t('trash_bin'), href: '/erp/settings/trash' },
            { icon: Lock, label: t('audit_log'), href: '/erp/audit' },
          ]
        },
      ]
    }
  ];

  return (
    <SidebarComponent 
      side={isRtl ? 'right' : 'left'} 
      collapsible="icon"
      className="border-none bg-card text-card-foreground shadow-2xl transition-colors duration-300"
    >
      <SidebarHeader className="h-16 flex items-center border-b border-border/50 shrink-0 group-data-[collapsible=icon]:px-0 transition-all duration-300 overflow-hidden px-4">
        <div className="flex items-center gap-3 overflow-hidden w-full justify-center transition-all duration-300 group-data-[collapsible=icon]:justify-center">
          <div className="relative w-10 h-10 shrink-0">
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
            isRtl ? "text-right" : "text-left"
          )}>
            <span className="text-sm font-black text-primary leading-tight tracking-tight">نظام وصال</span>
            <span className="text-[8px] font-bold text-muted-foreground uppercase">المصرفية الإسلامية</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="py-6 px-3 space-y-2">
        {menuItems.map((group) => (
          <SidebarGroup key={group.group} className="p-0">
            <SidebarMenu className="space-y-1">
              {group.items.map((item) => {
                const isExactActive = pathname === item.href;
                const isAnySubActive = item.subItems?.some(sub => pathname === sub.href);
                
                if (item.subItems) {
                  return (
                    <Collapsible key={item.label} className="group/collapsible" defaultOpen={isAnySubActive}>
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton tooltip={item.label} className={cn(
                            "flex items-center gap-3 px-3 py-2.5 rounded-md text-[13px] font-bold transition-all w-full",
                            isAnySubActive ? "text-primary bg-primary/5" : "text-muted-foreground hover:bg-primary/5",
                            isRtl ? "flex-row text-right" : "flex-row-reverse text-left"
                          )}>
                            <item.icon className={cn("w-5 h-5 shrink-0", isAnySubActive ? "text-primary" : "")} />
                            <span className="flex-1 group-data-[collapsible=icon]:hidden">{item.label}</span>
                            <ChevronDown className="w-4 h-4 ml-auto group-data-[collapsible=icon]:hidden transition-transform group-data-[state=open]/collapsible:rotate-180" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>

                        {state === "collapsed" && (
                          <div className="flex flex-col items-center gap-1.5 mt-1 animate-in fade-in duration-500">
                             {item.subItems.map((sub) => {
                               const isSubActive = pathname === sub.href;
                               return (
                                 <Link key={sub.href} href={sub.href}>
                                   <div className={cn(
                                     "p-1.5 rounded-md transition-all shadow-sm",
                                     isSubActive ? "bg-premium-gradient text-white" : "text-muted-foreground/30 hover:text-primary hover:bg-primary/5"
                                   )}>
                                     <sub.icon className="w-3.5 h-3.5" />
                                   </div>
                                 </Link>
                               );
                             })}
                          </div>
                        )}

                        <CollapsibleContent>
                          <SidebarMenuSub className={cn("border-l-0", isRtl ? "border-r mr-4 pr-4 ml-0" : "border-l ml-4 pl-4 mr-0")}>
                            {item.subItems.map((sub) => {
                              const isSubActive = pathname === sub.href;
                              return (
                                <SidebarMenuSubItem key={sub.href}>
                                  <SidebarMenuSubButton 
                                    asChild 
                                    isActive={isSubActive}
                                    className={cn(
                                      "transition-all duration-300 rounded-md",
                                      isSubActive ? "bg-premium-gradient text-white hover:bg-premium-gradient hover:text-white shadow-md border-none !text-white" : "hover:bg-primary/5 text-muted-foreground hover:text-primary"
                                    )}
                                  >
                                    <Link href={sub.href} className={cn(
                                      "flex items-center gap-3 text-[12px] font-bold",
                                      isRtl ? "text-right" : "text-left",
                                      isSubActive ? "!text-white" : ""
                                    )}>
                                      <sub.icon className={cn("w-3.5 h-3.5", isSubActive ? "!text-white" : "")} />
                                      <span className={isSubActive ? "!text-white" : ""}>{sub.label}</span>
                                    </Link>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              );
                            })}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  );
                }

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={isExactActive} tooltip={item.label}>
                      <Link 
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-md text-[13px] font-bold transition-all duration-300 w-full",
                          isExactActive 
                            ? "bg-premium-gradient text-white shadow-lg border-none hover:bg-premium-gradient hover:text-white !text-white" 
                            : "text-muted-foreground hover:bg-primary/5 hover:text-primary",
                          isRtl ? "text-right" : "text-left"
                        )}
                      >
                        <item.icon className={cn("w-5 h-5 shrink-0", isExactActive ? "!text-white" : "")} />
                        <span className={cn("group-data-[collapsible=icon]:hidden", isExactActive ? "!text-white" : "")}>{item.label}</span>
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
        <button 
          onClick={handleLogout}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-3 rounded-md text-destructive/70 hover:bg-destructive/10 transition-all duration-300 text-xs font-bold",
            isRtl ? "text-right" : "text-left"
          )}
        >
          <LogOut className={cn("w-5 h-5", isRtl && "rotate-180")} />
          <span className="group-data-[collapsible=icon]:hidden">{t('logout')}</span>
        </button>
      </SidebarFooter>
    </SidebarComponent>
  );
}
