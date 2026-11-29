
'use client';

import { Plus, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';

export function ComplaintsHeader() {
  const { t, permissions } = useERP();

  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary uppercase">
          {t('complaints_box')}
        </h1>
        <p className="text-muted-foreground text-sm font-medium">
          إدارة مركزية لكافة طلبات وشكاوى العملاء بنظام الأولوية الذكي.
        </p>
      </div>
      
      <div className="flex items-center gap-3 w-full md:w-auto">
        {permissions.canExport && (
          <Button variant="outline" className="flex-1 md:flex-none h-11 px-6 rounded-md font-bold gap-2 border-primary/20 hover:bg-primary/5 transition-all">
            <Download className="w-4 h-4 text-primary" /> {t('export')}
          </Button>
        )}
        
        {permissions.canCreate && (
          <Button className="flex-1 md:flex-none h-11 px-6 rounded-md bg-premium-gradient border-none font-bold shadow-xl shadow-primary/20 gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all">
            <Plus className="w-5 h-5" /> {t('new_complaint')}
          </Button>
        )}
      </div>
    </div>
  );
}
