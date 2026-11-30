'use client';

import { useERP } from '@/context/erp-context';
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
    <div className="w-full">
      <div className="flex items-center bg-card/40 backdrop-blur-md p-3 rounded-md border border-border/40 shadow-sm w-full transition-all duration-300">
        {stats.map((stat, i) => (
          <div 
            key={i} 
            className="flex-1 flex items-center justify-center gap-2 md:gap-4 group whitespace-nowrap border-r last:border-0 border-border/30 px-1 md:px-4"
          >
            <div className={cn(
              "p-2 rounded-md shrink-0 flex items-center justify-center transition-transform group-hover:scale-110 shadow-sm", 
              stat.bg
            )}>
              <stat.icon className={cn("w-3.5 h-3.5 md:w-4 md:h-4", stat.color)} />
            </div>
            <div className="flex flex-col lg:flex-row items-center gap-0.5 md:gap-2">
              <span className="text-[8px] md:text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">
                {stat.label}
              </span>
              <span className={cn("text-xs md:text-sm font-black font-mono leading-none", stat.color)}>
                {stat.value}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
