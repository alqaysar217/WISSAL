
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

  // Fetch all active complaints.
  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile || userProfile.role === 'CUSTOMER') return null;
    return query(collection(firestore, 'complaints'));
  }, [firestore, userProfile]);

  const { data: rawData, isLoading: isDataLoading } = useCollection<Complaint>(complaintsQuery);

  const filteredData = useMemo(() => {
    if (!rawData || !userProfile) return [];
    
    // Normalization helper for departments
    const normalizeDept = (id: string) => {
      if (!id) return '';
      const map: Record<string, string> = {
        'cards': 'bank-cards',
        'accounts': 'bank-accounts',
        'app': 'banking-app',
        'pay': 'bindowal-pay',
        'transfers': 'transfers'
      };
      return map[id] || id;
    };

    // موظفو خدمة العملاء والكول سنتر والإدارة يملكون الرؤية الشاملة
    const isControlCenter = 
      userProfile.isDeveloper || 
      userProfile.role === 'ADMIN' || 
      userProfile.role === 'MANAGER' ||
      userProfile.role === 'TOP_MANAGEMENT' ||
      userProfile.department === 'customer_service' || 
      userProfile.department === 'call_center';

    const userDept = normalizeDept(userProfile.department || '');

    let result = rawData.filter(item => {
      // 1. عزل رؤية الأقسام الفنية (رؤية فقط ما تم تحويله لهم يدوياً)
      if (!isControlCenter) {
        const itemAssignedDept = normalizeDept(item.assignedDepartment || '');
        if (itemAssignedDept !== userDept) return false;
      }

      // 2. البحث النصي
      const searchLower = search.toLowerCase();
      const matchesSearch = 
        item.referenceNumber.toLowerCase().includes(searchLower) || 
        item.customerName.toLowerCase().includes(searchLower) || 
        item.customerPhone.includes(searchLower) || 
        (item.description && item.description.toLowerCase().includes(searchLower));
      
      if (!matchesSearch) return false;

      // 3. فلاتر الحالة والأولوية والتاريخ
      const matchesStatus = status === 'all' 
        ? (item.status !== 'SOLVED' && item.status !== 'CLOSED' && item.status !== 'DELETED_BY_CUSTOMER' && item.status !== 'CANCELLED') 
        : item.status === status;
        
      const matchesPriority = priority === 'all' || item.priority === priority;
      
      const itemDate = item.createdAt?.toDate();
      const matchesDateFrom = !dateFrom || (itemDate && itemDate >= new Date(dateFrom));
      const matchesDateTo = !dateTo || (itemDate && itemDate <= new Date(dateTo));

      return matchesStatus && matchesPriority && matchesDateFrom && matchesDateTo;
    });

    // الترتيب الزمني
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
      pending: filteredData.filter(c => ['PENDING_REVIEW', 'WAITING_FOR_CUSTOMER', 'RETURNED'].includes(c.status)).length,
      critical: filteredData.filter(c => c.priority === 'CRITICAL').length
    };
  }, [filteredData]);

  if (isProfileLoading) return (
    <div className="h-64 flex flex-col items-center justify-center gap-4 opacity-40">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase tracking-widest">{isRtl ? 'تجهيز بيئة العمل...' : 'Preparing...'}</p>
    </div>
  );
  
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
