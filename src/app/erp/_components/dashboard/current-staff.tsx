'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Loader2 } from 'lucide-react';
import { useERP } from '@/context/erp-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { useMemo } from 'react';

/**
 * بيانات طاقم العمل الحقيقية من Firestore
 */
export function CurrentStaff() {
  const { t, getDeptName, lang, isControlCenter, userDept, userProfile } = useERP();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  const staffQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'users');
    const staffRoles = ['ADMIN', 'MANAGER', 'EMPLOYEE'];
    if (isControlCenter && (userProfile.role === 'ADMIN' || userProfile.role === 'TOP_MANAGEMENT')) {
      return query(baseCol, where('role', 'in', staffRoles));
    }
    return query(baseCol, where('role', 'in', staffRoles), where('department', '==', userDept));
  }, [firestore, userProfile, isControlCenter, userDept]);

  const { data: staffList, isLoading } = useCollection(staffQuery);

  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    return query(collection(firestore, 'complaints'), where('status', 'in', ['NEW', 'IN_PROGRESS', 'IN_REVIEW', 'TRANSFERRED', 'ASSIGNED', 'PENDING_REVIEW']));
  }, [firestore, userProfile]);

  const { data: activeComplaints } = useCollection(complaintsQuery);

  const processedStaff = useMemo(() => {
    if (!staffList) return [];
    return staffList.map(s => ({
      ...s,
      activeCount: activeComplaints?.filter(c => c.assignedTo === s.id).length || 0,
      isOnline: s.status === 'active' // افتراض أن النشط في Firestore هو المتصل برمجياً
    })).sort((a, b) => b.activeCount - a.activeCount).slice(0, 6);
  }, [staffList, activeComplaints]);

  if (isLoading) return <div className="p-10 text-center opacity-20"><Loader2 className="animate-spin mx-auto" /></div>;

  return (
    <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
      <CardHeader className="pb-3 border-b border-border/30 bg-muted/10">
        <CardTitle className="text-[10px] font-black flex items-center gap-2 uppercase tracking-widest text-primary">
          <Users className="w-4 h-4" /> {isRtl ? 'طاقم العمل' : 'Staff Team'}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-1 p-0">
        {processedStaff.map((s) => (
          <div key={s.id} className="flex items-center gap-3 p-3 hover:bg-primary/[0.02] transition-colors border-b border-border/20 last:border-0">
            <div className="relative">
              <Avatar className="w-9 h-9 rounded-lg border shadow-sm">
                <AvatarImage src={s.photoURL} className="object-cover" />
                <AvatarFallback className="bg-primary/5 text-primary text-[10px] font-black uppercase">
                  {s.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              {s.isOnline && (
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-card" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black truncate">{s.name}</p>
              <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter">
                {getDeptName(s.department)} • {s.activeCount} {t('processing_now')}
              </p>
            </div>
            {s.activeCount > 8 && (
              <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" title="High Workload" />
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
