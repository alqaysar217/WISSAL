'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';
import { RefreshCcw, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Complaint, Category } from '@/lib/types/wissal';
import { COMPLAINT_CATEGORIES } from '@/lib/constants/categories';

export function PerformanceAnalysis() {
  const { t, lang, userProfile, normalizeDept, getDeptName } = useERP();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'complaints');
    const userDept = normalizeDept(userProfile.department || '');
    const isControlCenter = 
      userProfile.role === 'ADMIN' || 
      userProfile.role === 'TOP_MANAGEMENT' || 
      userDept === 'customer_service' || 
      userDept === 'call_center' || 
      !!userProfile.isDeveloper;

    if (isControlCenter) return query(baseCol);
    return query(baseCol, where('assignedDepartment', '==', userDept));
  }, [firestore, userProfile, normalizeDept]);

  const { data: complaints, isLoading } = useCollection<Complaint>(complaintsQuery);

  const deptLoadData = useMemo(() => {
    if (!complaints) return [];

    const depts = COMPLAINT_CATEGORIES.map(cat => {
      const deptComplaints = complaints.filter(c => normalizeDept(c.assignedDepartment || c.categoryId) === cat.id);
      return {
        name: cat.id,
        incoming: deptComplaints.length,
        solved: deptComplaints.filter(c => c.status === 'SOLVED' || c.status === 'CLOSED').length
      };
    }).filter(d => d.incoming > 0).sort((a, b) => b.incoming - a.incoming);

    return depts;
  }, [complaints, normalizeDept]);

  const staffPerformanceData = useMemo(() => {
    if (!complaints) return [];

    const staffMap: Record<string, { name: string, solved: number }> = {};

    complaints.forEach(c => {
      if ((c.status === 'SOLVED' || c.status === 'CLOSED') && c.assignedTo) {
        const staffId = c.assignedTo;
        if (!staffMap[staffId]) {
          staffMap[staffId] = { name: 'Staff', solved: 0 };
        }
        staffMap[staffId].solved++;
      }
    });

    return Object.values(staffMap).sort((a, b) => b.solved - a.solved).slice(0, 5);
  }, [complaints]);

  return (
    <div className="space-y-6">
      {/* 1. Department Performance */}
      <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
        <CardHeader className="border-b bg-muted/20 pb-4">
          <div className="flex justify-between items-center">
            <div className="flex flex-col">
              <CardTitle className="text-sm font-black uppercase tracking-tight">{t('dept_performance')}</CardTitle>
              <CardDescription className="text-[10px] font-bold">{t('dept_performance_desc')}</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="h-8 gap-2 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/5 rounded-md" onClick={() => window.location.reload()}>
              <RefreshCcw className="w-3.5 h-3.5" /> {isRtl ? 'تحديث البيانات' : 'Update Data'}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-8">
          <div className="h-[400px] w-full">
            {isLoading ? (
               <div className="h-full flex items-center justify-center opacity-20"><Loader2 className="animate-spin" /></div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptLoadData} layout="vertical" barGap={4} margin={{ top: 10, right: 30, left: 10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis type="number" axisLine={{ stroke: 'hsl(var(--border))' }} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis 
                    dataKey="name" 
                    type="category"
                    axisLine={false} 
                    tickLine={false} 
                    tick={(props) => {
                      const { x, y, payload } = props;
                      return (
                        <text x={x} y={y} dy={4} textAnchor={isRtl ? "start" : "end"} fill="hsl(var(--muted-foreground))" fontSize={10} fontWeight={800}>
                          {getDeptName(payload.value)}
                        </text>
                      );
                    }} 
                    width={140}
                    orientation={isRtl ? 'right' : 'left'}
                  />
                  <Tooltip 
                    cursor={{fill: 'hsl(var(--primary)/0.05)'}}
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}}
                    formatter={(value: any, name: any) => [value, t(name as any)]}
                  />
                  <Bar dataKey="incoming" fill="hsl(var(--primary)/0.2)" radius={[0, 4, 4, 0]} name="complaints_count" barSize={12} />
                  <Bar dataKey="solved" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} name="solved_count" barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 2. Staff Performance */}
      <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
        <CardHeader className="border-b bg-muted/20 pb-4">
          <CardTitle className="text-sm font-black uppercase tracking-tight">{t('staff_performance_chart')}</CardTitle>
          <CardDescription className="text-[10px] font-bold">{t('staff_perf_desc')}</CardDescription>
        </CardHeader>
        <CardContent className="pt-10">
           <div className="h-[250px] w-full">
              {isLoading ? (
                 <div className="h-full flex items-center justify-center opacity-20"><Loader2 className="animate-spin" /></div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={staffPerformanceData} margin={{ top: 10, right: 30, left: 10, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis dataKey="name" axisLine={{ stroke: 'hsl(var(--border))' }} tickLine={false} tick={{ fontSize: 11, fontWeight: 800, fill: 'hsl(var(--primary))' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: 'hsl(var(--muted-foreground))' }} dx={isRtl ? 10 : -10} />
                      <Tooltip cursor={{fill: 'hsl(var(--primary)/0.05)'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}} />
                      <Bar dataKey="solved" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name={t('solved_count')} barSize={35} />
                   </BarChart>
                </ResponsiveContainer>
              )}
           </div>
        </CardContent>
      </Card>
    </div>
  );
}