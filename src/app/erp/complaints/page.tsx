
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

  // استعلام مبسط جداً لتجنب أخطاء الفهارس المركبة المفقودة
  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile || userProfile.role === 'CUSTOMER') return null;

    const baseConstraints: any[] = [];

    // إذا لم يكن مسؤولاً، يتم الفلترة حسب القسم فقط
    if (userProfile.role !== 'ADMIN' && userProfile.department) {
      baseConstraints.push(where('assignedDepartment', '==', userProfile.department));
    }

    return query(
      collection(firestore, 'complaints'),
      ...baseConstraints
    );
  }, [firestore, userProfile]);

  const { data: rawData, isLoading: isDataLoading } = useCollection<Complaint>(complaintsQuery);

  // التصفية المتقدمة في الذاكرة (Client-side) لدعم البحث المتعدد
  const filteredData = useMemo(() => {
    if (!rawData) return [];
    return rawData
      .filter(item => {
        const searchLower = search.toLowerCase();
        const matchesSearch = 
          item.referenceNumber.toLowerCase().includes(searchLower) || 
          item.customerName.toLowerCase().includes(searchLower) ||
          item.customerPhone.includes(searchLower) ||
          (item.description && item.description.toLowerCase().includes(searchLower));
        
        const matchesStatus = status === 'all' 
          ? (item.status !== 'SOLVED' && item.status !== 'CLOSED') 
          : item.status === status;

        const matchesPriority = priority === 'all' || item.priority === priority;
        
        const itemDate = item.createdAt?.toDate();
        const matchesDateFrom = !dateFrom || (itemDate && itemDate >= new Date(dateFrom));
        const matchesDateTo = !dateTo || (itemDate && itemDate <= new Date(dateTo));

        return matchesSearch && matchesStatus && matchesPriority && matchesDateFrom && matchesDateTo;
      })
      .sort((a, b) => {
        const dateA = a.createdAt?.toMillis() || 0;
        const dateB = b.createdAt?.toMillis() || 0;
        return dateB - dateA;
      });
  }, [rawData, search, status, priority, dateFrom, dateTo]);

  const handleReset = () => {
    setSearch('');
    setStatus('all');
    setPriority('all');
    setDateFrom('');
    setDateTo('');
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
    <div className="flex flex-col gap-2 animate-in fade-in duration-700">
      <ComplaintsHeader titleKey="all_complaints" />

      <div className="flex flex-col gap-1">
        <FiltersBar 
          search={search} setSearch={setSearch}
          status={status} setStatus={setStatus}
          priority={priority} setPriority={setPriority}
          dateFrom={dateFrom} setDateFrom={setDateFrom}
          dateTo={dateTo} setDateTo={setDateTo}
          onReset={handleReset}
          onExport={handleExport}
        />
        <ComplaintsStats />
      </div>

      <DataTable data={filteredData} isLoading={isDataLoading} />

      <div className="mt-2 p-4 bg-[#0a192f] text-white rounded-md flex items-center justify-between border-l-4 border-primary overflow-hidden relative group shadow-2xl">
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md">
            <Info className="w-4.5 h-4.5 text-primary" />
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-[11px] font-black uppercase tracking-widest">{isRtl ? 'بيئة البحث المتقدم' : 'Advanced Search Environment'}</p>
            <p className="text-[10px] text-white/50 font-medium max-w-2xl leading-relaxed">
               {isRtl 
                ? 'يمكنك الآن البحث بالاسم أو الهاتف أو رقم المرجع في حقل واحد، مع تصفية دقيقة حسب الحالة والتاريخ لضمان سرعة الاستجابة.' 
                : 'You can now search by name, phone, or reference in a single field, with precise filtering by status and date.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
