
'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { ComplaintsHeader } from '../_components/complaints-header';
import { FiltersBar } from '../_components/filters-bar';
import { DataTable } from '../_components/data-table';
import { ComplaintsStats } from '../_components/complaints-stats';
import { Complaint } from '@/lib/types/wissal';
import { useERP } from '@/context/erp-context';

export default function MyOperations() {
  const firestore = useFirestore();
  const { user } = useUser();
  const { userProfile, lang } = useERP();
  const isRtl = lang === 'ar';
  
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const myOpsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    // Strict filtering: Only complaints where assignedTo is the current staff user
    return query(collection(firestore, 'complaints'), where('assignedTo', '==', user.uid));
  }, [firestore, user]);

  const { data: rawData, isLoading } = useCollection<Complaint>(myOpsQuery);

  const filteredData = useMemo(() => {
    if (!rawData) return [];
    return rawData
      .filter(item => {
        // Exclude deleted or archived from daily operations view if needed
        // (Usually users want to see their completed tasks here too for tracking)
        if (item.status === 'DELETED_BY_CUSTOMER') return false;

        const matchesSearch = item.referenceNumber.toLowerCase().includes(search.toLowerCase()) || 
                             item.customerName.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = status === 'all' || item.status === status;
        const matchesPriority = priority === 'all' || item.priority === priority;
        return matchesSearch && matchesStatus && matchesPriority;
      })
      .sort((a, b) => {
        const dateA = a.createdAt?.toMillis() || 0;
        const dateB = b.createdAt?.toMillis() || 0;
        return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
      });
  }, [rawData, search, status, priority, sortOrder]);

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-700 overflow-hidden">
      <div className="flex flex-col gap-4 pb-6 shrink-0 bg-background z-40">
        <ComplaintsHeader titleKey="my_operations" />
        <div className="flex flex-col gap-3">
          <FiltersBar search={search} setSearch={setSearch} status={status} setStatus={setStatus} priority={priority} setPriority={setPriority} dateFrom="" setDateFrom={() => {}} dateTo="" setDateTo={() => {}} sortOrder={sortOrder} setSortOrder={setSortOrder} onReset={() => {setSearch(''); setStatus('all'); setPriority('all'); setSortOrder('desc');}} onExport={() => {}} />
        </div>
      </div>
      <DataTable data={filteredData} isLoading={isLoading} />
    </div>
  );
}
