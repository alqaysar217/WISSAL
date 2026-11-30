'use client';

import { useERP } from '@/context/erp-context';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Inbox, Clock, Timer, AlertCircle } from 'lucide-react';

export function ComplaintsStats() {
  const { t } = useERP();

  const stats = [
    { label: t('new'), value: '24', color: 'text-purple-600', bg: 'bg-purple-500/10', icon: Inbox },
    { label: t('processing_now'), value: '42', color: 'text-blue-600', bg: 'bg-blue-500/10', icon: Clock },
    { label: t('pending_tasks'), value: '12', color: 'text-orange-500', bg: 'bg-orange-500/10', icon: Timer },
    { label: t('critical'), value: '5', color: 'text-destructive', bg: 'bg-destructive/10', icon: AlertCircle },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((stat, i) => (
        <Card key={i} className="border-none shadow-sm bg-card/60 backdrop-blur-md rounded-md border border-border/30 transition-all hover:bg-card/80">
          <CardContent className="p-2.5 flex items-center gap-3 h-full">
            <div className={cn("p-2 rounded-md shrink-0 flex items-center justify-center", stat.bg)}>
              <stat.icon className={cn("w-3.5 h-3.5", stat.color)} />
            </div>
            <div className="flex flex-col min-w-0 justify-center">
              <span className="text-[9px] font-black text-muted-foreground uppercase tracking-tighter truncate mb-0.5">{stat.label}</span>
              <span className={cn("text-md font-black font-mono leading-none", stat.color)}>{stat.value}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
