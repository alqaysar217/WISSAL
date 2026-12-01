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

export default function ArchivedComplaints() {
  const firestore = useFirestore();
  const { userProfile } = useERP();
  
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // جلب البيانات (استعلام مبسط لتجنب أخطاء الفهارس المركبة)
  const archivedQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile || userProfile.role === 'CUSTOMER') return null;

    const baseConstraints = [
      where('status', 'in', ['SOLVED', 'CLOSED']),
    ];

    if (userProfile.role !== 'ADMIN' && userProfile.department) {
      baseConstraints.push(where('assignedDepartment', '==', userProfile.department));
    }

    return query(
      collection(firestore, 'complaints'),
      ...baseConstraints
    );
  }, [firestore, userProfile]);

  const { data: rawData, isLoading } = useCollection<Complaint>(archivedQuery);

  // الترتيب والفلترة في الذاكرة لضمان الاستقرار
  const filteredData = useMemo(() => {
    if (!rawData) return [];
    return rawData
      .filter(item => {
        const matchesSearch = 
          item.referenceNumber.toLowerCase().includes(search.toLowerCase()) || 
          item.customerName.toLowerCase().includes(search.toLowerCase());
        
        const matchesStatus = status === 'all' || item.status === status;
        const matchesPriority = priority === 'all' || item.priority === priority;

        return matchesSearch && matchesStatus && matchesPriority;
      })
      .sort((a, b) => {
        const dateA = a.createdAt?.toMillis() || 0;
        const dateB = b.createdAt?.toMillis() || 0;
        return dateB - dateA;
      });
  }, [rawData, search, status, priority]);

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700">
      <ComplaintsHeader titleKey="archived_complaints" />

      <div className="flex flex-col gap-2.5">
        <FiltersBar 
          search={search} setSearch={setSearch}
          status={status} setStatus={setStatus}
          priority={priority} setPriority={setPriority}
          dateFrom={dateFrom} setDateFrom={setDateFrom}
          dateTo={dateTo} setDateTo={setDateTo}
          onReset={() => {}}
          onExport={() => {}}
        />
        <ComplaintsStats />
      </div>

      <DataTable data={filteredData} isLoading={isLoading} />
    </div>
  );
}
