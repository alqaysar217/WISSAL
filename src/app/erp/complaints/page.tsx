'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { ComplaintsHeader } from './_components/complaints-header';
import { FiltersBar } from './_components/filters-bar';
import { DataTable } from './_components/data-table';
import { ComplaintsStats } from './_components/complaints-stats';
import { Info, Loader2 } from 'lucide-react';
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

    const baseConstraints: any[] = [];
    if (userProfile.role !== 'ADMIN' && userProfile.department) {
      baseConstraints.push(where('assignedDepartment', '==', userProfile.department));
    }

    return query(
      collection(firestore, 'complaints'),
      ...baseConstraints
    );
  }, [firestore, userProfile]);

  const { data: rawData, isLoading: isDataLoading } = useCollection<Complaint>(complaintsQuery);

  const realStats = useMemo(() => {
    if (!rawData) return { new: 0, processing: 0, pending: 0, critical: 0 };
    
    return {
      new: rawData.filter(c => c.status === 'NEW').length,
      processing: rawData.filter(c => ['IN_PROGRESS', 'IN_REVIEW', 'TRANSFERRED', 'ASSIGNED'].includes(c.status)).length,
      pending: rawData.filter(c => ['PENDING_REVIEW', 'WAITING_FOR_CUSTOMER', 'RETURNED'].includes(c.status)).length,
      critical: rawData.filter(c => c.priority === 'CRITICAL').length
    };
  }, [rawData]);

  const filteredData = useMemo(() => {
    if (!rawData) return [];
    
    let result = rawData.filter(item => {
      if (item.status === 'DELETED_BY_CUSTOMER' && !search) return false;

      const searchLower = search.toLowerCase();
      const matchesSearch = 
        item.referenceNumber.toLowerCase().includes(searchLower) || 
        item.customerName.toLowerCase().includes(searchLower) ||
        item.customerPhone.includes(searchLower) ||
        (item.description && item.description.toLowerCase().includes(searchLower));
      
      const matchesStatus = status === 'all' 
        ? (item.status !== 'SOLVED' && item.status !== 'CLOSED' && item.status !== 'DELETED_BY_CUSTOMER') 
        : item.status === status;

      const matchesPriority = priority === 'all' || item.priority === priority;
      
      const itemDate = item.createdAt?.toDate();
      const matchesDateFrom = !dateFrom || (itemDate && itemDate >= new Date(dateFrom));
      const matchesDateTo = !dateTo || (itemDate && itemDate <= new Date(dateTo));

      return matchesSearch && matchesStatus && matchesPriority && matchesDateFrom && matchesDateTo;
    });

    result.sort((a, b) => {
      const dateA = a.createdAt?.toMillis() || 0;
      const dateB = b.createdAt?.toMillis() || 0;
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [rawData, search, status, priority, dateFrom, dateTo, sortOrder]);

  const handleReset = () => {
    setSearch('');
    setStatus('all');
    setPriority('all');
    setDateFrom('');
    setDateTo('');
    setSortOrder('desc');
  };

  const handleExport = () => {
    const headers = "Reference,Customer,Phone,Status,Priority,Date\n";
    const rows = filteredData.map(item => 
      `${item.referenceNumber},"${item.customerName}","${item.customerPhone}",${item.status},${item.priority},${item.createdAt?.toDate().toISOString()}`
    ).join("\n");
    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `complaints_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isProfileLoading) return (
    <div className="h-64 flex flex-col items-center justify-center gap-4 opacity-40">
       <Loader2 className="w-8 h-8 animate-spin text-primary" />
       <p className="text-[10px] font-black uppercase tracking-widest">{isRtl ? 'تجهيز بيئة العمل...' : 'Preparing environment...'}</p>
    </div>
  );
  
  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-700">
      {/* الجزء العلوي الثابت برمجياً (Block) وليس Sticky لتجنب التداخل */}
      <div className="flex flex-col gap-5 pb-6 shrink-0">
        <ComplaintsHeader titleKey="all_complaints" />

        <div className="flex flex-col gap-3">
          <FiltersBar 
            search={search} setSearch={setSearch}
            status={status} setStatus={setStatus}
            priority={priority} setPriority={setPriority}
            dateFrom={dateFrom} setDateFrom={setDateFrom}
            dateTo={dateTo} setDateTo={setDateTo}
            sortOrder={sortOrder} setSortOrder={setSortOrder}
            onReset={handleReset}
            onExport={handleExport}
          />
          <ComplaintsStats stats={realStats} />
        </div>
      </div>

      {/* الجدول الآن مرن ويأخذ المساحة المتبقية مع تمرير داخلي فقط */}
      <DataTable data={filteredData} isLoading={isDataLoading} />

      <div className="mt-4 p-3 bg-[#0a192f] text-white rounded-md flex items-center justify-between border-l-4 border-primary overflow-hidden relative shrink-0">
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md">
            <Info className="w-4 h-4 text-primary" />
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-[10px] font-black uppercase tracking-widest">{isRtl ? 'بيئة العمل المتقدمة' : 'Advanced Workspace'}</p>
            <p className="text-[9px] text-white/40 font-medium leading-tight">
               {isRtl 
                ? 'تم تثبيت الواجهة العلوية وتفعيل التمرير الداخلي للجدول لضمان أقصى درجات التركيز والتحكم.' 
                : 'Top interface is now fixed with internal table scroll for maximum focus and control.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
