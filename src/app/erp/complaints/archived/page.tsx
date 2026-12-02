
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
  const { userProfile, lang } = useERP();
  const isRtl = lang === 'ar';
  
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // جلب البيانات (استعلام مبسط لتجنب أخطاء الفهارس المركبة)
  const archivedQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile || userProfile.role === 'CUSTOMER') return null;

    const baseConstraints = [
      where('status', 'in', ['SOLVED', 'CLOSED', 'REJECTED', 'CANCELLED']),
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

  // حساب الإحصائيات الحقيقية
  const realStats = useMemo(() => {
    if (!rawData) return { new: 0, processing: 0, pending: 0, critical: 0 };
    return {
      new: rawData.filter(c => c.status === 'NEW').length,
      processing: rawData.filter(c => ['IN_PROGRESS', 'IN_REVIEW', 'TRANSFERRED', 'ASSIGNED'].includes(c.status)).length,
      pending: rawData.filter(c => ['PENDING_REVIEW', 'WAITING_FOR_CUSTOMER', 'RETURNED'].includes(c.status)).length,
      critical: rawData.filter(c => c.priority === 'CRITICAL').length
    };
  }, [rawData]);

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
        return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
      });
  }, [rawData, search, status, priority, sortOrder]);

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700">
      {/* الجزء العلوي الثابت */}
      <div className="sticky top-[-16px] lg:top-[-32px] z-30 bg-background/95 backdrop-blur-md pt-4 lg:pt-8 pb-4 space-y-4 border-b border-border/10">
        <ComplaintsHeader titleKey="archived_complaints" />

        <div className="flex flex-col gap-2">
          <FiltersBar 
            search={search} setSearch={setSearch}
            status={status} setStatus={setStatus}
            priority={priority} setPriority={setPriority}
            dateFrom={dateFrom} setDateFrom={setDateFrom}
            dateTo={dateTo} setDateTo={setDateTo}
            sortOrder={sortOrder} setSortOrder={setSortOrder}
            onReset={() => {
              setSearch(''); setStatus('all'); setPriority('all'); setDateFrom(''); setDateTo(''); setSortOrder('desc');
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
