'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useERP } from '@/context/erp-context';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { useMemo } from 'react';

/**
 * تحليل قنوات الورود الحقيقي من Firestore
 */
export function ChannelDistribution() {
  const { t, lang, isControlCenter, userDept, userProfile } = useERP();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    const baseCol = collection(firestore, 'complaints');
    if (isControlCenter && (userProfile.role === 'ADMIN' || userProfile.role === 'TOP_MANAGEMENT')) {
      return query(baseCol);
    }
    return query(baseCol, where('assignedDepartment', '==', userDept));
  }, [firestore, userProfile, isControlCenter, userDept]);

  const { data: complaints } = useCollection(complaintsQuery);

  const channelData = useMemo(() => {
    if (!complaints) return [];

    const channels = [
      { id: 'APP', name: isRtl ? 'تطبيق الموبايل' : 'Mobile App', color: '#0c46b1' },
      { id: 'WHATSAPP', name: isRtl ? 'واتساب' : 'WhatsApp', color: '#22c55e' },
      { id: 'CALL', name: isRtl ? 'مركز الاتصال' : 'Call Center', color: '#3b82f6' },
      { id: 'BRANCH', name: isRtl ? 'زيارة الفرع' : 'Branch Visit', color: '#f59e0b' },
    ];

    return channels.map(ch => ({
      name: ch.name,
      value: complaints.filter(c => c.entryChannel === ch.id).length,
      color: ch.color
    })).filter(d => d.value > 0);
  }, [complaints, isRtl]);

  return (
    <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
      <CardHeader className="border-b bg-muted/20 pb-4">
        <CardTitle className="text-sm font-black uppercase tracking-tight">
          {isRtl ? 'توزيع قنوات التواصل' : 'Channel Distribution'}
        </CardTitle>
        <CardDescription className="text-[10px] font-bold">
          {isRtl ? 'تحليل الوسائل الأكثر استخداماً من قبل العملاء' : 'Most used channels for submitting tickets'}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={channelData.length > 0 ? channelData : [{ name: 'N/A', value: 1, color: '#f3f4f6' }]}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {channelData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold' }}
              />
              <Legend 
                verticalAlign="bottom" 
                align="center"
                iconType="circle"
                wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', paddingTop: '20px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
