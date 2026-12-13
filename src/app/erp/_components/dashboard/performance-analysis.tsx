'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';
import { RefreshCcw, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Complaint, UserProfile } from '@/lib/types/wissal';
import { COMPLAINT_CATEGORIES } from '@/lib/constants/categories';

export function PerformanceAnalysis() {
  const { t, lang, userProfile, normalizeDept, getDeptName } = useERP();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  // تحديد ما إذا كان المستخدم يملك صلاحية الرؤية الشاملة (الإدارة العليا أو مركز خدمة العملاء حصراً)
  const isControlCenter = useMemo(() => {
    if (!userProfile) return false;
    const userDept = normalizeDept(userProfile.department || '');
    // رؤساء الأقسام (MANAGER) لا يرون أداء الأقسام الأخرى إلا إذا كانوا في خدمة العملاء
    return (
      userProfile.role === 'ADMIN' || 
      userProfile.role === 'TOP_MANAGEMENT' || 
      userDept === 'customer_service' || 
      !!userProfile.isDeveloper
    );
  }, [userProfile, normalizeDept]);

  // 1. استعلام البلاغات الحقيقي (مفلتر حسب القسم إذا لم يكن مركز تحكم)
  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'complaints');
    
    if (isControlCenter) return query(baseCol);
    
    return query(baseCol, where('assignedDepartment', '==', normalizeDept(userProfile.department || '')));
  }, [firestore, userProfile, normalizeDept, isControlCenter]);

  const { data: complaints, isLoading: isCompLoading } = useCollection<Complaint>(complaintsQuery);

  // 2. استعلام الموظفين الحقيقيين
  const staffQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseUsers = collection(firestore, 'users');
    
    if (isControlCenter) {
      return query(baseUsers, where('role', 'in', ['ADMIN', 'MANAGER', 'EMPLOYEE', 'TOP_MANAGEMENT']));
    }
    
    return query(baseUsers, 
      where('role', 'in', ['ADMIN', 'MANAGER', 'EMPLOYEE']),
      where('department', '==', userProfile.department)
    );
  }, [firestore, userProfile, isControlCenter]);

  const { data: staffList, isLoading: isStaffLoading } = useCollection<UserProfile>(staffQuery);

  // 3. تحليل أحمال الأقسام (للمدير العام وخدمة العملاء فقط)
  const deptLoadData = useMemo(() => {
    if (!complaints || !isControlCenter) return [];

    const depts = COMPLAINT_CATEGORIES.map(cat => {
      const deptComplaints = complaints.filter(c => normalizeDept(c.assignedDepartment || c.categoryId) === cat.id);
      return {
        name: cat.id,
        incoming: deptComplaints.length,
        solved: deptComplaints.filter(c => c.status === 'SOLVED' || c.status === 'CLOSED').length
      };
    }).filter(d => d.incoming > 0).sort((a, b) => b.incoming - a.incoming);

    return depts;
  }, [complaints, normalizeDept, isControlCenter]);

  // 4. تحليل أداء الموظفين الحقيقيين (متاح للجميع: المدير يرى فريقه، والآدمن يرى الكل)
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

    return data.sort((a, b) => b.solved - a.solved).slice(0, 6);
  }, [staffList, complaints, t]);

  const isLoading = isCompLoading || isStaffLoading;

  return (
    <div className="space-y-6">
      {/* 1. مخطط أداء الأقسام - يظهر فقط للإدارة العامة وخدمة العملاء (مخفي عن رؤساء الأقسام الفنية) */}
      {isControlCenter && (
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
      )}

      {/* 2. مخطط أداء الموظفين - يظهر للجميع (المدير يرى طاقمه، والآدمن يرى الجميع) */}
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
                        barSize={35} 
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
