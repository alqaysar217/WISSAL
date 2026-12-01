
'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, where } from 'firebase/firestore';
import { ComplaintsHeader } from './_components/complaints-header';
import { FiltersBar } from './_components/filters-bar';
import { DataTable } from './_components/data-table';
import { ComplaintsStats } from './_components/complaints-stats';
import { Info, Loader2 } from 'lucide-react';
import { Complaint } from '@/lib/types/wissal';
import { useERP } from '@/context/erp-context';

export default function ERPComplaintsList() {
  const firestore = useFirestore();
  const { userProfile, isProfileLoading } = useERP();
  
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // جلب البيانات مع تطبيق فلاتر الصلاحيات الصارمة لضمان عدم حدوث خطأ Permission Denied
  const complaintsQuery = useMemoFirebase(() => {
    // التأكد من وجود ملف مستخدم ودور وظيفي "إداري" قبل البدء لضمان أمان الطلب
    if (!firestore || !userProfile || userProfile.role === 'CUSTOMER') return null;

    const baseConstraints: any[] = [
      where('status', 'not-in', ['SOLVED', 'CLOSED', 'CANCELLED']),
    ];

    // الموظف العادي والمدير يرى فقط بلاغات قسمه، بينما الأدمن يرى الكل
    // إذا كان الموظف ليس أدمن، يجب توفر "قسم" في ملفه لفلترة البيانات، وإلا لن يسمح له النظام بالاستعلام
    if (userProfile.role !== 'ADMIN') {
      if (userProfile.department) {
        baseConstraints.push(where('assignedDepartment', '==', userProfile.department));
      } else {
        // إذا كان موظفاً بدون قسم، نمنع الاستعلام تماماً لتجنب رفض الصلاحيات من الخادم
        return null;
      }
    }

    return query(
      collection(firestore, 'complaints'),
      ...baseConstraints,
      orderBy('status'),
      orderBy('createdAt', 'desc')
    );
  }, [firestore, userProfile]);

  const { data: rawData, isLoading: isDataLoading } = useCollection<Complaint>(complaintsQuery);

  const filteredData = useMemo(() => {
    if (!rawData) return [];
    return rawData.filter(item => {
      const matchesSearch = 
        item.referenceNumber.toLowerCase().includes(search.toLowerCase()) || 
        item.customerName.toLowerCase().includes(search.toLowerCase()) ||
        item.customerPhone.includes(search);
      
      const matchesStatus = status === 'all' || item.status === status;
      const matchesPriority = priority === 'all' || item.priority === priority;
      
      const itemDate = item.createdAt.toDate();
      const matchesDateFrom = !dateFrom || itemDate >= new Date(dateFrom);
      const matchesDateTo = !dateTo || itemDate <= new Date(dateTo);

      return matchesSearch && matchesStatus && matchesPriority && matchesDateFrom && matchesDateTo;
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
      `${item.referenceNumber},"${item.customerName}","${item.customerPhone}",${item.status},${item.priority},${item.createdAt.toDate().toISOString()}`
    ).join("\n");
    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `all_complaints_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // حالة تحميل بيئة العمل للموظف
  if (isProfileLoading) return (
    <div className="h-64 flex flex-col items-center justify-center gap-4 opacity-40">
       <Loader2 className="w-8 h-8 animate-spin text-primary" />
       <p className="text-[10px] font-black uppercase tracking-widest">تجهيز بيئة العمل...</p>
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
            <p className="text-[11px] font-black uppercase tracking-widest">بروتوكول حماية البلاغات المصرفية</p>
            <p className="text-[10px] text-white/50 font-medium max-w-2xl leading-relaxed">
               {userProfile?.role === 'ADMIN' 
                 ? 'أنت تتصفح كافة بلاغات البنك بصفتك مسؤول نظام.' 
                 : `يتم عرض بلاغات قسم (${userProfile?.department ? userProfile.department.toUpperCase() : 'غير محدد'}) فقط لضمان خصوصية البيانات.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
