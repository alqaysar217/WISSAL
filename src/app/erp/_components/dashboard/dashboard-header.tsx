'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Timer } from 'lucide-react';
import { useERP } from '@/context/erp-context';

export function DashboardHeader() {
  const { t } = useERP();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="h-16 w-full animate-pulse bg-muted/10 rounded-md" />;

  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-black tracking-tight text-foreground">
          {t('dashboard_overview')}
        </h1>
        <p className="text-muted-foreground text-xs font-medium">
          {t('welcome_msg')}
        </p>
      </div>
      <div className="flex gap-2 w-full md:w-auto">
        <Button variant="outline" className="flex-1 md:flex-none rounded-md font-bold h-10 border-primary/10 bg-card text-xs">
          <Timer className="w-3.5 h-3.5 ml-2" /> {t('shift_report')}
        </Button>
        <Button className="flex-1 md:flex-none rounded-md bg-premium-gradient font-bold h-10 border-none shadow-lg shadow-primary/20 text-xs text-white">
          {t('smart_distribution')}
        </Button>
      </div>
    </div>
  );
}
