
'use client';

import { useState } from 'react';
import { ComplaintsHeader } from './_components/complaints-header';
import { FiltersBar } from './_components/filters-bar';
import { DataTable } from './_components/data-table';
import { ComplaintsStats } from './_components/complaints-stats';
import { Info } from 'lucide-react';

export default function ERPComplaintsList() {
  const [search, setSearch] = useState('');
  
  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-700">
      {/* 1. Header Area with Breadcrumbs & Actions */}
      <ComplaintsHeader />

      {/* 2. Visual Stats Badges */}
      <ComplaintsStats />

      {/* 3. Integrated Filters Bar */}
      <FiltersBar search={search} setSearch={setSearch} />

      {/* 4. Professional Data Table */}
      <DataTable />

      {/* 5. Institutional Bottom Banner */}
      <div className="mt-4 p-4 bg-[#0a192f] text-white rounded-md flex items-center justify-between border-l-4 border-primary">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
            <Info className="w-4 h-4 text-primary" />
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-[11px] font-black">بروتوكول حماية البلاغات المصرفية</p>
            <p className="text-[9px] text-white/50 font-medium">كل حركة في النظام مؤرشفة وتاريخية. التعديلات والإلغاءات محكومة بصلاحيات الموظف المسجل دخوله.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
