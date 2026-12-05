'use client';

import { useState, useMemo } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { ComplaintsHeader } from './_components/complaints-header';
import { FiltersBar } from './_components/filters-bar';
import { DataTable } from './_components/data-table';
import { ComplaintsStats } from './_components/complaints-stats';
import { Loader2 } from 'lucide-react';
import { Complaint } from '@/lib/types/wissal';
import { useERP } from '@/context/erp-context';

export default function ERPComplaintsList() {
  const firestore = useFirestore();
  const { userProfile, isProfileLoading, lang, normalizeDept } = useERP();
  const isRtl = lang === 'ar';
  
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // الاستعلام الذكي: يطبق الفلترة على مستوى الخادم للامتثال لقواعد الأمان الصارمة
  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile || userProfile.role === 'CUSTOMER') return null;

    const baseCol = collection(firestore, 'complaints');
    
    // الأقسام الرقابية التي تملك حق الرؤية الشاملة (Admin, CS, CC)
    const isControlCenter = 
      userProfile.isDeveloper || 
      userProfile.role === 'ADMIN' || 
      userProfile.role === 'TOP_MANAGEMENT' ||
      normalizeDept(userProfile.department || '') === 'customer-service' || 
      normalizeDept(userProfile.department || '') === 'call-center';

    if (isControlCenter) {
      // للمدراء وخدمة العملاء: جلب الكل (مسموح في قواعد الأمان)
      return query(baseCol);
    } else {
      // للموظف الفني: لا يطلب إلا ما هو موجه لقسمه لضمان قبول الطلب من Firestore Security Rules
      const userDeptNormalized = normalizeDept(userProfile.department || '');
      return query(baseCol, where('assignedDepartment', '==', userDeptNormalized));
    }
  }, [firestore, userProfile, normalizeDept]);

  const { data: rawData, isLoading: isDataLoading } = useCollection<Complaint>(complaintsQuery);

  const filteredData = useMemo(() => {
    if (!rawData || !userProfile) return [];
    
    let result = rawData.filter(item => {
      // 1. تصفية "النشطة" فقط (إخفاء الأرشيف تلقائياً)
      const archivedStatuses = ['SOLVED', 'CLOSED', 'REJECTED', 'CANCELLED', 'DELETED_BY_CUSTOMER'];
      if (archivedStatuses.includes(item.status)) return false;

      // 2. محرك البحث المحلي
      const searchLower = search.toLowerCase();
      const matchesSearch = 
        item.referenceNumber.toLowerCase().includes(searchLower) || 
        item.customerName.toLowerCase().includes(searchLower) || 
        (item.customerPhone && item.customerPhone.includes(searchLower)) || 
        (item.description && item.description.toLowerCase().includes(searchLower));
      
      if (!matchesSearch) return false;

      // 3. الفلاتر المتقدمة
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

  if (isProfileLoading) return <div className="h-64 flex flex-col items-center justify-center gap-4 opacity-40"><Loader2 className="w-8 h-8 animate-spin text-primary" /><p className="text-[10px] font-black uppercase">{isRtl ? 'جاري التحميل...' : 'Loading...'}</p></div>;
  
  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-700 overflow-hidden">
      <div className="flex flex-col gap-4 pb-6 shrink-0 z-40 bg-background">
        <ComplaintsHeader titleKey="all_complaints" />
        <div className="flex flex-col gap-3">
          <FiltersBar 
            search={search} setSearch={setSearch} 
            status={status} setStatus={setStatus} 
            priority={priority} setPriority={setPriority} 
            dateFrom={dateFrom} setDateFrom={setDateFrom} 
            dateTo={dateTo} setDateTo={setDateTo} 
            sortOrder={sortOrder} setSortOrder={setSortOrder} 
            onReset={() => {setSearch(''); setStatus('all'); setPriority('all'); setDateFrom(''); setDateTo(''); setSortOrder('desc');}} 
            onExport={() => {}} 
          />
          <ComplaintsStats stats={realStats} />
        </div>
      </div>
      <DataTable data={filteredData} isLoading={isDataLoading} />
    </div>
  );
}