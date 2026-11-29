'use client';

import { useState, useMemo } from 'react';
import { ComplaintsHeader } from './_components/complaints-header';
import { FiltersBar } from './_components/filters-bar';
import { DataTable } from './_components/data-table';
import { ComplaintsStats } from './_components/complaints-stats';
import { Info } from 'lucide-react';

const mockAllData = [
  { id: '1', ref: 'WD-2023-8842', customer: 'سالم بن علي', type: 'مشكلة رصيد', status: 'IN_REVIEW', priority: 'HIGH', date: '2023-11-28', price: '1,700' },
  { id: '2', ref: 'WD-2023-9110', customer: 'خالد اليافعي', type: 'احتيال مالي', status: 'NEW', priority: 'CRITICAL', date: '2023-11-28', price: '7,000' },
  { id: '3', ref: 'WD-2023-7521', customer: 'عمر القحطاني', type: 'تطبيق البنك', status: 'SOLVED', priority: 'MEDIUM', date: '2023-11-25', price: '1,200' },
  { id: '4', ref: 'WD-2023-6640', customer: 'فاطمة باوزير', type: 'حوالة متأخرة', status: 'IN_REVIEW', priority: 'HIGH', date: '2023-11-20', price: '5,500' },
  { id: '5', ref: 'WD-2023-5510', customer: 'سعيد بن ماضي', type: 'بطاقة صراف', status: 'NEW', priority: 'MEDIUM', date: '2023-11-15', price: '450' },
];

export default function ERPComplaintsList() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filteredData = useMemo(() => {
    return mockAllData.filter(item => {
      const matchesSearch = 
        item.ref.toLowerCase().includes(search.toLowerCase()) || 
        item.customer.toLowerCase().includes(search.toLowerCase()) ||
        item.type.toLowerCase().includes(search.toLowerCase());
      
      const matchesStatus = status === 'all' || item.status === status;
      const matchesPriority = priority === 'all' || item.priority === priority;
      
      const itemDate = new Date(item.date);
      const matchesDateFrom = !dateFrom || itemDate >= new Date(dateFrom);
      const matchesDateTo = !dateTo || itemDate <= new Date(dateTo);

      return matchesSearch && matchesStatus && matchesPriority && matchesDateFrom && matchesDateTo;
    });
  }, [search, status, priority, dateFrom, dateTo]);

  const handleReset = () => {
    setSearch('');
    setStatus('all');
    setPriority('all');
    setDateFrom('');
    setDateTo('');
  };

  const handleExport = () => {
    // Generate CSV content from filtered data
    const headers = "Reference,Customer,Type,Status,Priority,Date,Price\n";
    const rows = filteredData.map(item => 
      `${item.ref},"${item.customer}","${item.type}",${item.status},${item.priority},${item.date},${item.price}`
    ).join("\n");
    
    // Add BOM for Arabic characters support in Excel
    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `wissal_complaints_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-700">
      {/* 1. Header Area */}
      <ComplaintsHeader />

      {/* 2. Advanced Integrated Filters Bar (Search, Dates, Filters, Export) */}
      <FiltersBar 
        search={search} setSearch={setSearch}
        status={status} setStatus={setStatus}
        priority={priority} setPriority={setPriority}
        dateFrom={dateFrom} setDateFrom={setDateFrom}
        dateTo={dateTo} setDateTo={setDateTo}
        onReset={handleReset}
        onExport={handleExport}
      />

      {/* 3. Visual Stats Badges */}
      <ComplaintsStats />

      {/* 4. Professional Data Table with Filtered results */}
      <DataTable data={filteredData} />

      {/* 5. Institutional Bottom Banner */}
      <div className="mt-4 p-4 bg-[#0a192f] text-white rounded-md flex items-center justify-between border-l-4 border-primary overflow-hidden relative group shadow-2xl">
        <div className="absolute top-0 right-0 w-32 h-full bg-white/5 skew-x-[-30deg] translate-x-16 group-hover:translate-x-12 transition-transform duration-1000" />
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
