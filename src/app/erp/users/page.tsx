
'use client';

import { useState, useEffect } from 'react';
import { UserCheck, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';
import { UsersFilters } from './_components/users-filters';
import { UsersTable } from './_components/users-table';
import { AddUserModal } from './_components/add-user-modal';

export default function UsersManagement() {
  const { t } = useERP();
  const [mounted, setMounted] = useState(false);
  const [isNewUserOpen, setIsNewUserOpen] = useState(false);
  
  // States for shared filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-3 animate-in fade-in duration-700">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
            <UserCheck className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('staff_team')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{t('add_user_desc')}</p>
          </div>
        </div>

        <Button 
          onClick={() => setIsNewUserOpen(true)} 
          className="h-11 px-6 rounded-md bg-premium-gradient border-none font-black shadow-lg shadow-primary/20 gap-2 text-white hover:scale-[1.02] transition-transform"
        >
           <Plus className="w-4 h-4" /> {t('add_user')}
        </Button>
      </div>

      {/* 2. Filters Component */}
      <UsersFilters 
        search={search} setSearch={setSearch}
        statusFilter={statusFilter} setStatusFilter={setStatusFilter}
        roleFilter={roleFilter} setRoleFilter={setRoleFilter}
        dateFrom={dateFrom} setDateFrom={setDateFrom}
        dateTo={dateTo} setDateTo={setDateTo}
      />

      {/* 3. Table Component */}
      <UsersTable 
        search={search}
        statusFilter={statusFilter}
        roleFilter={roleFilter}
        dateFrom={dateFrom}
        dateTo={dateTo}
      />

      {/* 4. Add/Edit User Modal Component */}
      <AddUserModal 
        isOpen={isNewUserOpen} 
        setIsOpen={setIsNewUserOpen} 
      />
    </div>
  );
}
