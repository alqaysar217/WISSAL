
'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, where } from 'firebase/firestore';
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

  // جلب البلاغات المسندة للموظف الحالي مع فلتر القسم الإلزامي أمنياً
  const myOpsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile || userProfile.role === 'CUSTOMER') return null;

    const baseConstraints = [
      where('assignedTo', '==', userProfile.uid),
    ];

    // حتى لو كان مسنداً للموظف، يجب أن يكون ضمن قسمه المصرح له برؤيته حسب القواعد
    if (userProfile.role !== 'ADMIN' && userProfile.department) {
      baseConstraints.push(where('assignedDepartment', '==', userProfile.department));
    }

    return query(
      collection(firestore, 'complaints'),
      ...baseConstraints,
      orderBy('createdAt', 'desc')
    );
  }, [firestore, userProfile]);

  const { data: rawData, isLoading } = useCollection<Complaint>(myOpsQuery);

  const filteredData = useMemo(() => {
    if (!rawData) return [];
    return rawData.filter(item => {
      const matchesSearch = item.referenceNumber.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = status === 'all' || item.status === status;
      return matchesSearch && matchesStatus;
    });
  }, [rawData, search, status]);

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
