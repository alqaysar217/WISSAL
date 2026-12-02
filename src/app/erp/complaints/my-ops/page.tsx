
'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { ComplaintsHeader } from '../_components/complaints-header';
import { FiltersBar } from '../_components/filters-bar';
import { DataTable } from '../_components/data-table';
import { ComplaintsStats } from '../_components/complaints-stats';
import { Complaint } from '@/lib/types/wissal';
import { useERP } from '@/context/erp-context';

export default function MyOperations() {
  const firestore = useFirestore();
  const { userProfile, lang } = useERP();
  const isRtl = lang === 'ar';
  
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // جلب البلاغات المسندة للموظف (استعلام مبسط)
  const myOpsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile || userProfile.role === 'CUSTOMER') return null;

    const baseConstraints = [
      where('assignedTo', '==', userProfile.uid),
    ];

    return query(
      collection(firestore, 'complaints'),
      ...baseConstraints
    );
  }, [firestore, userProfile]);

  const { data: rawData, isLoading } = useCollection<Complaint>(myOpsQuery);

  // حساب الإحصائيات الحقيقية للعمليات الخاصة
  const realStats = useMemo(() => {
    if (!rawData) return { new: 0, processing: 0, pending: 0, critical: 0 };
    return {
      new: rawData.filter(c => c.status === 'NEW').length,
      processing: rawData.filter(c => ['IN_PROGRESS', 'IN_REVIEW', 'TRANSFERRED', 'ASSIGNED'].includes(c.status)).length,
      pending: rawData.filter(c => ['PENDING_REVIEW', 'WAITING_FOR_CUSTOMER', 'RETURNED'].includes(c.status)).length,
      critical: rawData.filter(c => c.priority === 'CRITICAL').length
    };
  }, [rawData]);

  // الترتيب والفلترة الإضافية في الذاكرة
  const filteredData = useMemo(() => {
    if (!rawData) return [];
    return rawData
      .filter(item => {
        const matchesSearch = item.referenceNumber.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = status === 'all' || item.status === status;
        const matchesPriority = priority === 'all' || item.priority === priority;
        
        // أمنياً: التأكد أن الموظف يرى فقط بلاغات قسمه حتى لو كانت مسندة إليه بالخطأ
        const matchesDept = userProfile?.role === 'ADMIN' || !userProfile?.department || item.assignedDepartment === userProfile.department;

        return matchesSearch && matchesStatus && matchesPriority && matchesDept;
      })
      .sort((a, b) => {
        const dateA = a.createdAt?.toMillis() || 0;
        const dateB = b.createdAt?.toMillis() || 0;
        return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
      });
  }, [rawData, search, status, priority, userProfile, sortOrder]);

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700">
      {/* الجزء العلوي الثابت */}
      <div className="sticky top-[-16px] lg:top-[-32px] z-30 bg-background/95 backdrop-blur-md pt-4 lg:pt-8 pb-4 space-y-4 border-b border-border/10">
        <ComplaintsHeader titleKey="my_operations" />

        <div className="flex flex-col gap-2">
          <FiltersBar 
            search={search} setSearch={setSearch}
            status={status} setStatus={setStatus}
            priority={priority} setPriority={setPriority}
            dateFrom="" setDateFrom={() => {}}
            dateTo="" setDateTo={() => {}}
            sortOrder={sortOrder} setSortOrder={setSortOrder}
            onReset={() => {
              setSearch(''); setStatus('all'); setPriority('all'); setSortOrder('desc');
            }}
            onExport={() => {}}
          />
          <ComplaintsStats stats={realStats} />
        </div>
      </div>

      <DataTable data={filteredData} isLoading={isLoading} />
    </div>
  );
}
