
'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { ComplaintsHeader } from '../_components/complaints-header';
import { FiltersBar } from '../_components/filters-bar';
import { DataTable } from '../_components/data-table';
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

  const archivedQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile || userProfile.role === 'CUSTOMER') return null;
    return query(collection(firestore, 'complaints'));
  }, [firestore, userProfile]);

  const { data: rawData, isLoading } = useCollection<Complaint>(archivedQuery);

  const normalizeDept = (id: string) => {
    const d = id?.toLowerCase() || '';
    if (d === 'cards' || d === 'bank-cards') return 'bank-cards';
    if (d === 'accounts' || d === 'bank-accounts') return 'bank-accounts';
    if (d === 'app' || d === 'banking-app') return 'banking-app';
    if (d === 'pay' || d === 'bindowal-pay') return 'bindowal-pay';
    if (d === 'finance' || d === 'finance-fees') return 'finance-fees';
    if (d === 'security' || d === 'security-privacy') return 'security-privacy';
    return d;
  };

  const filteredData = useMemo(() => {
    if (!rawData || !userProfile) return [];
    
    const isControlCenter = 
      userProfile.isDeveloper || 
      userProfile.role === 'ADMIN' || 
      userProfile.role === 'MANAGER' ||
      userProfile.department === 'customer_service' || 
      userProfile.department === 'call_center';

    const userDeptNormalized = normalizeDept(userProfile.department || '');
    const archivedStatuses = ['SOLVED', 'CLOSED', 'REJECTED', 'CANCELLED', 'DELETED_BY_CUSTOMER'];

    return rawData
      .filter(item => {
        const itemDeptNormalized = normalizeDept(item.assignedDepartment || '');

        // 1. أرشفة القسم فقط (إلا لو كان إدارة عليا)
        if (!isControlCenter && itemDeptNormalized !== userDeptNormalized) return false;

        // 2. إظهار الحالات المنتهية فقط
        if (!archivedStatuses.includes(item.status)) return false;

        // 3. الفلاتر العادية
        const searchLower = search.toLowerCase();
        const matchesSearch = 
          item.referenceNumber.toLowerCase().includes(searchLower) || 
          item.customerName.toLowerCase().includes(searchLower) ||
          (item.description && item.description.toLowerCase().includes(searchLower));
          
        const matchesStatus = status === 'all' || item.status === status;
        const matchesPriority = priority === 'all' || item.priority === priority;
        
        return matchesSearch && matchesStatus && matchesPriority;
      })
      .sort((a, b) => {
        const dateA = a.createdAt?.toMillis() || 0;
        const dateB = b.createdAt?.toMillis() || 0;
        return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
      });
  }, [rawData, userProfile, search, status, priority, sortOrder]);

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-700 overflow-hidden">
      <div className="flex flex-col gap-4 pb-6 shrink-0 bg-background z-40">
        <ComplaintsHeader titleKey="archived_complaints" />
        <div className="flex flex-col gap-3">
          <FiltersBar search={search} setSearch={setSearch} status={status} setStatus={setStatus} priority={priority} setPriority={setPriority} dateFrom={dateFrom} setDateFrom={setDateFrom} dateTo={dateTo} setDateTo={setDateTo} sortOrder={sortOrder} setSortOrder={setSortOrder} onReset={() => {setSearch(''); setStatus('all'); setPriority('all'); setDateFrom(''); setDateTo(''); setSortOrder('desc');}} onExport={() => {}} />
        </div>
      </div>
      <DataTable data={filteredData} isLoading={isLoading} />
    </div>
  );
}
