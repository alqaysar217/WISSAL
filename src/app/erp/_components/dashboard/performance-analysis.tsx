'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useERP } from '@/context/erp-context';
import { Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Complaint, UserProfile } from '@/lib/types/wissal';

/**
 * تحليل أداء الكادر البشري - نسخة مبسطة ومركزة
 */
export function PerformanceAnalysis() {
  const { t, lang, userProfile, normalizeDept, getDeptName } = useERP();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  const userDept = useMemo(() => normalizeDept(userProfile?.department || ''), [userProfile, normalizeDept]);

  // 1. استعلام الموظفين الحقيقيين في القسم
  const staffQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseUsers = collection(firestore, 'users');
    
    // الإدارة العليا وخدمة العملاء يرون الكل، ورؤساء الأقسام يرون فريقهم فقط
    const isControlCenter = 
      userProfile.role === 'ADMIN' || 
      userProfile.role === 'TOP_MANAGEMENT' || 
      userDept === 'customer_service' || 
      !!userProfile.isDeveloper;

    if (isControlCenter) {
      return query(baseUsers, where('role', 'in', ['ADMIN', 'MANAGER', 'EMPLOYEE', 'TOP_MANAGEMENT']));
    }
    
    return query(baseUsers, 
      where('role', 'in', ['ADMIN', 'MANAGER', 'EMPLOYEE']),
      where('department', '==', userProfile.department)
    );
  }, [firestore, userProfile, userDept]);

  const { data: staffList, isLoading: isStaffLoading } = useCollection<UserProfile>(staffQuery);

  // 2. استعلام البلاغات الحقيقي للتحليل
  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'complaints');
    
    const isControlCenter = 
      userProfile.role === 'ADMIN' || 
      userProfile.role === 'TOP_MANAGEMENT' || 
      userDept === 'customer_service' || 
      !!userProfile.isDeveloper;

    if (isControlCenter) return query(baseCol);
    return query(baseCol, where('assignedDepartment', '==', userDept));
  }, [firestore, userProfile, userDept]);

  const { data: complaints, isLoading: isCompLoading } = useCollection<Complaint>(complaintsQuery);

  // 3. تحليل أداء الموظفين (المخطط المطلوب الوحيد)
  const staffPerformanceData = useMemo(() => {
    if (!staffList || !complaints) return [];

    const data = staffList.map(staff => {
      const solvedCount = complaints.filter(c => 
        (c.status === 'SOLVED' || c.status === 'CLOSED') && 
        (c.assignedTo === staff.id || (c.involvedStaff && c.involvedStaff.includes(staff.id)))
      ).length;

      return {
        name: staff.name || t('unknown_device'),
        solved: solvedCount
      };
    });

    return data.sort((a, b) => b.solved - a.solved).slice(0, 8);
  }, [staffList, complaints, t]);

  const isLoading = isCompLoading || isStaffLoading;

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
        <CardHeader className="border-b bg-muted/20 pb-4">
          <CardTitle className="text-sm font-black uppercase tracking-tight">{t('staff_performance_chart')}</CardTitle>
          <CardDescription className="text-[10px] font-bold">{t('staff_perf_desc')}</CardDescription>
        </CardHeader>
        <CardContent className="pt-10">
           <div className="h-[300px] w-full">
              {isLoading ? (
                 <div className="h-full flex items-center justify-center opacity-20"><Loader2 className="animate-spin" /></div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={staffPerformanceData} margin={{ top: 10, right: 30, left: 10, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis 
                        dataKey="name" 
                        axisLine={{ stroke: 'hsl(var(--border))' }} 
                        tickLine={false} 
                        tick={{ fontSize: 10, fontWeight: 800, fill: 'hsl(var(--primary))' }} 
                        dy={10} 
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} 
                        dx={isRtl ? 10 : -10} 
                      />
                      <Tooltip 
                        cursor={{fill: 'hsl(var(--primary)/0.05)'}} 
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}} 
                      />
                      <Bar 
                        dataKey="solved" 
                        fill="hsl(var(--primary))" 
                        radius={[4, 4, 0, 0]} 
                        name={t('solved_count')} 
                        barSize={40} 
                      >
                         {staffPerformanceData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fillOpacity={entry.solved > 0 ? 1 : 0.2} />
                         ))}
                      </Bar>
                   </BarChart>
                </ResponsiveContainer>
              )}
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
