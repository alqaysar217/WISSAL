'use client';

import { useState, useEffect, useMemo } from 'react';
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
import { useAuth, useFirestore, useUser, useCollection, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { collection, query, where, getDocs, updateDoc, doc, serverTimestamp, or, and } from 'firebase/firestore';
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
  SidebarMenuBadge,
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
  const { t, lang, userProfile, isProfileLoading, hasPermission, normalizeDept } = useERP();
  const { state } = useSidebar();
  const auth = useAuth();
  const { user } = useUser();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // --- استعلام العدادات الذكية المحدث ليتوافق مع قواعد الأمان ---
  
  const userDept = useMemo(() => {
    if (!userProfile || isProfileLoading) return '';
    return normalizeDept(userProfile.department || '');
  }, [userProfile, isProfileLoading, normalizeDept]);

  const isControlCenter = useMemo(() => {
    if (!userProfile || isProfileLoading) return false;
    const dept = normalizeDept(userProfile.department || '');
    return userProfile.role === 'ADMIN' || 
           userProfile.role === 'TOP_MANAGEMENT' || 
           dept === 'customer_service' || 
           dept === 'call_center' || 
           !!userProfile.isDeveloper;
  }, [userProfile, isProfileLoading, normalizeDept]);

  // 1. استعلام البلاغات الجديدة (يتوافق مع Rules)
  const newComplaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile || isProfileLoading) return null;
    const baseCol = collection(firestore, 'complaints');

    if (isControlCenter) {
      return query(baseCol, where('status', '==', 'NEW'));
    }
    // للموظف الفني: البلاغات الجديدة في قسمه فقط لضمان عمل الـ Rules
    if (!userDept) return null;
    return query(baseCol, and(where('status', '==', 'NEW'), where('assignedDepartment', '==', userDept)));
  }, [firestore, userProfile, isProfileLoading, userDept, isControlCenter]);

  const { data: newComplaints } = useCollection(newComplaintsQuery);

  // 2. استعلام التنبيهات غير المقروءة (فصل الاستعلامات لضمان قبولها من Firestore Rules)
  const personalNotifQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid || isProfileLoading) return null;
    return query(collection(firestore, 'notifications'), and(where('userId', '==', user.uid), where('isRead', '==', false)));
  }, [firestore, user?.uid, isProfileLoading]);

  const deptNotifQuery = useMemoFirebase(() => {
    if (!firestore || !userDept || isControlCenter || isProfileLoading) return null;
    return query(collection(firestore, 'notifications'), and(where('targetDepartment', '==', userDept), where('isRead', '==', false)));
  }, [firestore, userDept, isControlCenter, isProfileLoading]);

  const adminNotifQuery = useMemoFirebase(() => {
    if (!firestore || !isControlCenter || isProfileLoading) return null;
    return query(collection(firestore, 'notifications'), where('isRead', '==', false));
  }, [firestore, isControlCenter, isProfileLoading]);

  const { data: personalUnread } = useCollection(personalNotifQuery);
  const { data: deptUnread } = useCollection(deptNotifQuery);
  const { data: adminUnread } = useCollection(adminNotifQuery);

  const newComplaintsCount = newComplaints?.length || 0;
  
  const unreadNotifsCount = useMemo(() => {
    if (isControlCenter) return adminUnread?.length || 0;
    const personal = personalUnread?.length || 0;
    const dept = deptUnread?.length || 0;
    return personal + dept;
  }, [personalUnread, deptUnread, adminUnread, isControlCenter]);

  // -------------------------

  if (!mounted) return null;

  const handleLogout = async () => {
    try {
      if (auth && firestore && userProfile) {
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

        logAuditAction(
          firestore,
          { uid: userProfile.uid, name: userProfile.name },
          'تسجيل خروج آمن من النظام الإداري',
          'LOGOUT',
          `User: ${userProfile.name}`,
          'low'
        );

        await signOut(auth);
      }
      router.push('/erp/login');
    } catch (error) {
      console.error("Logout Error:", error);
      router.push('/erp/login');
    }
  };

  const menuGroups = [
    { 
      group: t('main'), 
      items: [
        { icon: LayoutDashboard, label: t('dashboard'), href: '/erp', permissionId: 'dashboard' },
      ]
    },
    { 
      group: t('complaints_box'), 
      items: [
        { 
          icon: Inbox, 
          label: t('complaints_box'), 
          href: '/erp/complaints',
          permissionId: 'all_complaints',
          subItems: [
            { icon: Inbox, label: t('all_complaints'), href: '/erp/complaints', permissionId: 'all_complaints', badge: newComplaintsCount },
            { icon: Archive, label: t('archived_complaints'), href: '/erp/complaints/archived', permissionId: 'archived_complaints' },
            { icon: UserCheck, label: t('my_operations'), href: '/erp/complaints/my-ops', permissionId: 'my_operations' },
            { icon: BellRing, label: t('staff_notifications'), href: '/erp/notifications', permissionId: 'staff_notifications', badge: unreadNotifsCount },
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
          permissionId: 'customer_accounts',
          subItems: [
            { icon: Users, label: t('customer_accounts'), href: '/erp/app-users/accounts', permissionId: 'customer_accounts' },
            { icon: History, label: t('login_and_devices'), href: '/erp/app-users/sessions', permissionId: 'login_and_devices' },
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
          permissionId: 'staff_team',
          subItems: [
            { icon: Users, label: t('staff_team'), href: '/erp/users', permissionId: 'staff_team' },
            { icon: Clock, label: t('shifts'), href: '/erp/shifts', permissionId: 'shifts' },
            { icon: LayoutGrid, label: t('departments_mgmt'), href: '/erp/management/departments', permissionId: 'departments_mgmt' },
            { icon: History, label: t('staff_sessions'), href: '/erp/management/sessions', permissionId: 'staff_sessions' },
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
          permissionId: 'staff_performance',
          subItems: [
            { icon: Zap, label: t('staff_performance'), href: '/erp/reports/performance', permissionId: 'staff_performance' },
            { icon: ArrowRightLeft, label: t('period_comparison'), href: '/erp/reports/compare', permissionId: 'period_comparison' },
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
          permissionId: 'general_settings',
          subItems: [
            { icon: Sliders, label: t('settings'), href: '/erp/settings/general', permissionId: 'general_settings' },
            { icon: Database, label: t('knowledge_base'), href: '/erp/settings/knowledge', permissionId: 'knowledge_base' },
            { icon: BellRing, label: t('notification_management'), href: '/erp/settings/notifications', permissionId: 'notification_management' },
            { icon: Trash2, label: t('trash_bin'), href: '/erp/settings/trash', permissionId: 'trash_bin' },
            { icon: Lock, label: t('audit_log'), href: '/erp/audit', permissionId: 'audit_log' },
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
        <div className="flex items-center gap-3 overflow-hidden w-full justify-start transition-all duration-300 group-data-[collapsible=icon]:justify-center">
          <div className="relative w-10 h-10 shrink-0">
             <Image 
                src="/logo.png?v=2" 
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
        {menuGroups.map((group) => {
          const visibleItems = group.items.filter(item => {
            const hasSubItems = item.subItems && item.subItems.length > 0;
            if (hasSubItems) {
              return item.subItems!.some(sub => hasPermission(sub.permissionId, 'v'));
            }
            return hasPermission(item.permissionId, 'v');
          });

          if (visibleItems.length === 0) return null;

          return (
            <SidebarGroup key={group.group} className="p-0">
              <SidebarMenu className="space-y-1">
                {visibleItems.map((item) => {
                  const isExactActive = pathname === item.href;
                  const visibleSubItems = item.subItems?.filter(sub => hasPermission(sub.permissionId, 'v')) || [];
                  const isAnySubActive = visibleSubItems.some(sub => pathname === sub.href);
                  
                  if (visibleSubItems.length > 0) {
                    return (
                      <Collapsible key={item.label} className="group/collapsible" defaultOpen={isAnySubActive}>
                        <SidebarMenuItem>
                          <CollapsibleTrigger asChild>
                            <SidebarMenuButton tooltip={item.label} className={cn(
                              "peer/menu-button flex items-center gap-3 px-3 py-2.5 rounded-md text-[13px] font-bold transition-all w-full",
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
                               {visibleSubItems.map((sub) => {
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
                              {visibleSubItems.map((sub) => {
                                const isSubActive = pathname === sub.href;
                                return (
                                  <SidebarMenuSubItem key={sub.href} className="relative">
                                    <SidebarMenuSubButton 
                                      asChild 
                                      isActive={isSubActive}
                                      className={cn(
                                        "peer/menu-button transition-all duration-300 rounded-md",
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
                                    
                                    {/* عدادات العناصر الفرعية - موقع مصلح RTL */}
                                    {sub.badge > 0 && (
                                      <SidebarMenuBadge className={cn(
                                        "font-black text-[9px] h-4.5 min-w-[18px] px-1 shadow-sm rounded-full flex items-center justify-center animate-in zoom-in duration-300",
                                        isRtl ? "left-1 right-auto" : "right-1 left-auto",
                                        sub.href === '/erp/notifications' ? "bg-destructive text-white" : "bg-purple-600 text-white"
                                      )}>
                                        {sub.badge > 99 ? '99+' : sub.badge}
                                      </SidebarMenuBadge>
                                    )}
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
          );
        })}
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