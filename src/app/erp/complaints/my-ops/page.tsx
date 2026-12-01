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
  const { userProfile } = useERP();
  
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');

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

  // الترتيب والفلترة الإضافية في الذاكرة
  const filteredData = useMemo(() => {
    if (!rawData) return [];
    return rawData
      .filter(item => {
        const matchesSearch = item.referenceNumber.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = status === 'all' || item.status === status;
        
        // أمنياً: التأكد أن الموظف يرى فقط بلاغات قسمه حتى لو كانت مسندة إليه بالخطأ
        const matchesDept = userProfile?.role === 'ADMIN' || !userProfile?.department || item.assignedDepartment === userProfile.department;

        return matchesSearch && matchesStatus && matchesDept;
      })
      .sort((a, b) => {
        const dateA = a.createdAt?.toMillis() || 0;
        const dateB = b.createdAt?.toMillis() || 0;
        return dateB - dateA;
      });
  }, [rawData, search, status, userProfile]);

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700">
      <ComplaintsHeader titleKey="my_operations" />

      <div className="flex flex-col gap-2.5">
        <FiltersBar 
          search={search} setSearch={setSearch}
          status={status} setStatus={setStatus}
          priority={priority} setPriority={setPriority}
          dateFrom="" setDateFrom={() => {}}
          dateTo="" setDateTo={() => {}}
          onReset={() => {}}
          onExport={() => {}}
        />
        <ComplaintsStats />
      </div>

      <DataTable data={filteredData} isLoading={isLoading} />
    </div>
  );
}
