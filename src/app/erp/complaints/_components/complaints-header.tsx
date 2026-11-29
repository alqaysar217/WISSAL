'use client';

import { Plus, Download, Filter, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';

export function ComplaintsHeader() {
  const { t, permissions } = useERP();

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-md flex items-center justify-center text-primary border border-primary/10">
            <FileText className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
              <span>{t('main')}</span>
              <span className="opacity-50">/</span>
              <span>{t('complaints_box')}</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-foreground">
              {t('all_complaints')}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {permissions.canCreate && (
            <Button className="flex-1 md:flex-none h-10 px-5 rounded-md bg-premium-gradient border-none font-bold shadow-lg shadow-primary/20 gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all text-xs text-white">
              <Plus className="w-4 h-4" /> {t('add')}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
