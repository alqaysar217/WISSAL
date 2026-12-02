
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

  // استعلام مبسط لجلب كافة بلاغات القسم أو كافة البلاغات للآدمن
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

  // حساب الإحصائيات الحقيقية من البيانات المسترجعة
  const realStats = useMemo(() => {
    if (!rawData) return { new: 0, processing: 0, pending: 0, critical: 0 };
    
    return {
      new: rawData.filter(c => c.status === 'NEW').length,
      processing: rawData.filter(c => ['IN_PROGRESS', 'IN_REVIEW', 'TRANSFERRED', 'ASSIGNED'].includes(c.status)).length,
      pending: rawData.filter(c => ['PENDING_REVIEW', 'WAITING_FOR_CUSTOMER', 'RETURNED'].includes(c.status)).length,
      critical: rawData.filter(c => c.priority === 'CRITICAL').length
    };
  }, [rawData]);

  // التصفية والترتيب المتقدم في الذاكرة
  const filteredData = useMemo(() => {
    if (!rawData) return [];
    
    let result = rawData.filter(item => {
      // إخفاء المحذوف بواسطة العميل في القائمة العامة إلا إذا كان البحث برقم المرجع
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

    // الترتيب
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
    <div className="flex flex-col gap-4 animate-in fade-in duration-700">
      {/* الجزء العلوي الثابت */}
      <div className="sticky top-[-16px] lg:top-[-32px] z-30 bg-background/95 backdrop-blur-md pt-4 lg:pt-8 pb-4 space-y-4 border-b border-border/10">
        <ComplaintsHeader titleKey="all_complaints" />

        <div className="flex flex-col gap-2">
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

      <DataTable data={filteredData} isLoading={isDataLoading} />

      <div className="mt-2 p-4 bg-[#0a192f] text-white rounded-md flex items-center justify-between border-l-4 border-primary overflow-hidden relative group shadow-2xl">
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md">
            <Info className="w-4.5 h-4.5 text-primary" />
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-[11px] font-black uppercase tracking-widest">{isRtl ? 'بيئة البحث المتقدم والترتيب' : 'Advanced Search & Sorting'}</p>
            <p className="text-[10px] text-white/50 font-medium max-w-2xl leading-relaxed">
               {isRtl 
                ? 'يمكنك الآن البحث بالوصف أو الاسم أو الهاتف، وترتيب النتائج تصاعدياً أو تنازلياً لضمان أفضل تجربة رقابية.' 
                : 'You can now search by description, name, or phone, and sort results ascending or descending for the best monitoring experience.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
