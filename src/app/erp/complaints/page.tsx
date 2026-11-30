'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, orderBy, where } from 'firebase/firestore';
import { ComplaintsHeader } from './_components/complaints-header';
import { FiltersBar } from './_components/filters-bar';
import { DataTable } from './_components/data-table';
import { ComplaintsStats } from './_components/complaints-stats';
import { Info } from 'lucide-react';
import { Complaint } from '@/lib/types/wissal';

export default function ERPComplaintsList() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // 1. Fetch Real Data from Firestore - Only if user is logged in
  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    // We only show active ones here (NEW, IN_REVIEW, etc.)
    return query(
      collection(firestore, 'complaints'),
      where('status', 'not-in', ['SOLVED', 'CLOSED', 'CANCELLED']),
      orderBy('status'),
      orderBy('createdAt', 'desc')
    );
  }, [firestore, user]);

  const { data: rawData, isLoading } = useCollection<Complaint>(complaintsQuery);

  // 2. Client-side Filtering for Search & UI States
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
  
  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-700">
      <ComplaintsHeader titleKey="all_complaints" />

      <div className="flex flex-col gap-2.5">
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

      <DataTable data={filteredData} isLoading={isLoading} />

      <div className="mt-2 p-4 bg-[#0a192f] text-white rounded-md flex items-center justify-between border-l-4 border-primary overflow-hidden relative group shadow-2xl">
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md">
            <Info className="w-4.5 h-4.5 text-primary" />
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-[11px] font-black uppercase tracking-widest">بروتوكول حماية البلاغات المصرفية</p>
            <p className="text-[10px] text-white/50 font-medium max-w-2xl leading-relaxed">كل حركة في النظام مؤرشفة وتاريخية. التعديلات والإلغاءات محكومة بصلاحيات الموظف المسجل دخوله ووفق معايير الامتثال البنكي الدولية.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
