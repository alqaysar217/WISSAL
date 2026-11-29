
'use client';

import { useState } from 'react';
import { ComplaintsHeader } from './_components/complaints-header';
import { FiltersBar } from './_components/filters-bar';
import { DataTable } from './_components/data-table';

export default function ERPComplaintsList() {
  const [search, setSearch] = useState('');
  
  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700">
      {/* 1. Page Header with Permissions-aware Actions */}
      <ComplaintsHeader />

      {/* 2. Advanced ERP Filters (Icon-based inputs) */}
      <FiltersBar search={search} setSearch={setSearch} />

      {/* 3. Paginated Data Table with RBAC */}
      <DataTable search={search} />
    </div>
  );
}
