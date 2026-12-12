'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Loader2, Inbox } from 'lucide-react';
import { useERP } from '@/context/erp-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { UserProfile, Complaint } from '@/lib/types/wissal';
import { useMemo } from 'react';

export function CurrentStaff() {
  const { t, userProfile, normalizeDept } = useERP();
  const firestore = useFirestore();

  // 1. جلب طاقم العمل الحقيقي في القسم
  const staffQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const dept = normalizeDept(userProfile.department || '');
    return query(
      collection(firestore, 'users'), 
      where('department', '==', dept),
      where('role', 'in', ['ADMIN', 'MANAGER', 'EMPLOYEE'])
    );
  }, [firestore, userProfile, normalizeDept]);

  const { data: staffList, isLoading: isStaffLoading } = useCollection<UserProfile>(staffQuery);

  // 2. جلب البلاغات الجارية لحساب ضغط العمل
  const activeComplaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const dept = normalizeDept(userProfile.department || '');
    return query(
      collection(firestore, 'complaints'),
      where('assignedDepartment', '==', dept),
      where('status', 'in', ['IN_PROGRESS', 'IN_REVIEW', 'ASSIGNED'])
    );
  }, [firestore, userProfile, normalizeDept]);

  const { data: activeComplaints } = useCollection<Complaint>(activeComplaintsQuery);

  const staffWithStats = useMemo(() => {
    if (!staffList) return [];
    return staffList.map(s => {
      const count = activeComplaints?.filter(c => c.assignedTo === s.id).length || 0;
      return { ...s, activeCount: count };
    });
  }, [staffList, activeComplaints]);

  return (
    <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
      <CardHeader className="pb-3 border-b border-border/30 bg-muted/10">
        <CardTitle className="text-[10px] font-black flex items-center gap-2 uppercase tracking-widest text-primary">
          <Users className="w-4 h-4" /> {t('online_staff')}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-1 p-0">
        {isStaffLoading ? (
          <div className="p-10 flex justify-center opacity-20"><Loader2 className="animate-spin" /></div>
        ) : staffWithStats.length > 0 ? staffWithStats.map((s) => (
          <div key={s.id} className="flex items-center gap-3 p-3 hover:bg-primary/[0.02] transition-colors border-b border-border/20 last:border-0">
            <Avatar className="w-9 h-9 rounded-lg border shadow-sm">
              <AvatarImage src={s.photoURL} className="object-cover" />
              <AvatarFallback className="bg-primary/5 text-primary text-[10px] font-black uppercase">
                {s.name?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black truncate">{s.name}</p>
              <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter">
                {t(s.role?.toLowerCase() as any)} • {s.activeCount} {t('processing_now')}
              </p>
            </div>
            {s.activeCount > 5 && (
              <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" title="High Workload" />
            )}
          </div>
        )) : (
          <div className="p-8 text-center opacity-40 italic text-[10px] font-bold">
            {t('no_results_found')}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
