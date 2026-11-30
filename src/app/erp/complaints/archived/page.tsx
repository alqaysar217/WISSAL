'use client';

import { useState, useMemo } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, where } from 'firebase/firestore';
import { ComplaintsHeader } from '../_components/complaints-header';
import { FiltersBar } from '../_components/filters-bar';
import { DataTable } from '../_components/data-table';
import { ComplaintsStats } from '../_components/complaints-stats';
import { Complaint } from '@/lib/types/wissal';

export default function ArchivedComplaints() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Fetch only Archived (SOLVED, CLOSED) - Only if user is logged in
  const archivedQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'complaints'),
      where('status', 'in', ['SOLVED', 'CLOSED']),
      orderBy('createdAt', 'desc')
    );
  }, [firestore, user]);

  const { data: rawData, isLoading } = useCollection<Complaint>(archivedQuery);

  const filteredData = useMemo(() => {
    if (!rawData) return [];
    return rawData.filter(item => {
      const matchesSearch = 
        item.referenceNumber.toLowerCase().includes(search.toLowerCase()) || 
        item.customerName.toLowerCase().includes(search.toLowerCase());
      
      const matchesStatus = status === 'all' || item.status === status;
      const matchesPriority = priority === 'all' || item.priority === priority;

      return matchesSearch && matchesStatus && matchesPriority;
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
