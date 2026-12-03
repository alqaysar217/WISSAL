
'use client';

import { useState, useMemo } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { ComplaintsHeader } from './_components/complaints-header';
import { FiltersBar } from './_components/filters-bar';
import { DataTable } from './_components/data-table';
import { ComplaintsStats } from './_components/complaints-stats';
import { Loader2 } from 'lucide-react';
import { Complaint } from '@/lib/types/wissal';
import { useERP } from '@/context/erp-context';

export default function ERPComplaintsList() {
  const firestore = useFirestore();
  const { userProfile, isProfileLoading, lang } = useERP();
  const isRtl = lang === 'ar';
  
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile || userProfile.role === 'CUSTOMER') return null;
    return query(collection(firestore, 'complaints'));
  }, [firestore, userProfile]);

  const { data: rawData, isLoading: isDataLoading } = useCollection<Complaint>(complaintsQuery);

  // دالة توحيد معرفات الأقسام لضمان التطابق
  const normalizeDept = (id: string) => {
    const d = id?.toLowerCase() || '';
    if (d === 'cards' || d === 'bank-cards') return 'bank-cards';
    if (d === 'accounts' || d === 'bank-accounts') return 'bank-accounts';
    if (d === 'app' || d === 'banking-app') return 'banking-app';
    if (d === 'pay' || d === 'bindowal-pay') return 'bindowal-pay';
    if (d === 'finance' || d === 'finance-fees') return 'finance-fees';
    if (d === 'security' || d === 'security-privacy') return 'security-privacy';
    if (d === 'transfers') return 'transfers';
    return d;
  };

  const filteredData = useMemo(() => {
    if (!rawData || !userProfile) return [];
    
    const isControlCenter = 
      userProfile.isDeveloper || 
      userProfile.role === 'ADMIN' || 
      userProfile.role === 'TOP_MANAGEMENT' ||
      userProfile.department === 'customer_service' || 
      userProfile.department === 'call_center';

    const userDeptNormalized = normalizeDept(userProfile.department || '');

    let result = rawData.filter(item => {
      const itemDeptNormalized = normalizeDept(item.assignedDepartment || '');

      // 1. عزل الرؤية للأقسام الفنية
      if (!isControlCenter) {
        if (itemDeptNormalized !== userDeptNormalized) return false;
      }

      // 2. تصفية "النشطة" فقط (إخفاء الأرشيف من هذه القائمة)
      const archivedStatuses = ['SOLVED', 'CLOSED', 'REJECTED', 'CANCELLED', 'DELETED_BY_CUSTOMER'];
      if (archivedStatuses.includes(item.status)) return false;

      // 3. البحث
      const searchLower = search.toLowerCase();
      const matchesSearch = 
        item.referenceNumber.toLowerCase().includes(searchLower) || 
        item.customerName.toLowerCase().includes(searchLower) || 
        (item.customerPhone && item.customerPhone.includes(searchLower)) || 
        (item.description && item.description.toLowerCase().includes(searchLower));
      
      if (!matchesSearch) return false;

      // 4. الفلاتر الإضافية
      const matchesStatus = status === 'all' || item.status === status;
      const matchesPriority = priority === 'all' || item.priority === priority;
      
      const itemDate = item.createdAt?.toDate();
      const matchesDateFrom = !dateFrom || (itemDate && itemDate >= new Date(dateFrom));
      const matchesDateTo = !dateTo || (itemDate && itemDate <= new Date(dateTo));

      return matchesStatus && matchesPriority && matchesDateFrom && matchesDateTo;
    });

    result.sort((a, b) => {
      const dateA = a.createdAt?.toMillis() || 0;
      const dateB = b.createdAt?.toMillis() || 0;
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [rawData, userProfile, search, status, priority, dateFrom, dateTo, sortOrder]);

  const realStats = useMemo(() => {
    return {
      new: filteredData.filter(c => c.status === 'NEW').length,
      processing: filteredData.filter(c => ['IN_PROGRESS', 'IN_REVIEW', 'TRANSFERRED', 'ASSIGNED'].includes(c.status)).length,
      pending: filteredData.filter(c => ['PENDING_REVIEW', 'WAITING_FOR_CUSTOMER'].includes(c.status)).length,
      critical: filteredData.filter(c => c.priority === 'CRITICAL').length
    };
  }, [filteredData]);

  if (isProfileLoading) return <div className="h-64 flex flex-col items-center justify-center gap-4 opacity-40"><Loader2 className="w-8 h-8 animate-spin text-primary" /><p className="text-[10px] font-black uppercase">{isRtl ? 'تجهيز...' : 'Preparing...'}</p></div>;
  
  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-700 overflow-hidden">
      <div className="flex flex-col gap-4 pb-6 shrink-0 z-40 bg-background">
        <ComplaintsHeader titleKey="all_complaints" />
        <div className="flex flex-col gap-3">
          <FiltersBar search={search} setSearch={setSearch} status={status} setStatus={setStatus} priority={priority} setPriority={setPriority} dateFrom={dateFrom} setDateFrom={setDateFrom} dateTo={dateTo} setDateTo={setDateTo} sortOrder={sortOrder} setSortOrder={setSortOrder} onReset={() => {setSearch(''); setStatus('all'); setPriority('all'); setDateFrom(''); setDateTo(''); setSortOrder('desc');}} onExport={() => {}} />
          <ComplaintsStats stats={realStats} />
        </div>
      </div>
      <DataTable data={filteredData} isLoading={isDataLoading} />
    </div>
  );
}
