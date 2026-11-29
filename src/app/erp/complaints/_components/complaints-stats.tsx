'use client';

import { useERP } from '@/context/erp-context';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function ComplaintsStats() {
  const { t } = useERP();

  const stats = [
    { label: t('all_complaints'), value: '124', color: 'text-primary' },
    { label: t('processing_now'), value: '42', color: 'text-green-600' },
    { label: t('pending_tasks'), value: '12', color: 'text-orange-500' },
    { label: t('sla_exceeded'), value: '5', color: 'text-destructive' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <Card key={i} className="border-none shadow-sm bg-card/80 backdrop-blur-sm overflow-hidden border border-border/50">
          <CardContent className="p-4 flex flex-col items-center justify-center gap-1">
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest text-center">{stat.label}</span>
            <span className={cn("text-xl font-black font-mono", stat.color)}>{stat.value}</span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
