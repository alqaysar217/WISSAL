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
      <div className="flex items-center bg-card/60 backdrop-blur-md p-1.5 rounded-md border border-border/40 shadow-sm w-full transition-all duration-300">
        {stats.map((stat, i) => (
          <div 
            key={i} 
            className="flex-1 flex items-center justify-center gap-1.5 md:gap-3 group whitespace-nowrap border-r last:border-0 border-border/20 px-2"
          >
            {/* Icon - Smaller and Compact */}
            <div className={cn(
              "p-1.5 rounded-md shrink-0 flex items-center justify-center transition-transform group-hover:scale-105", 
              stat.bg
            )}>
              <stat.icon className={cn("w-3.5 h-3.5", stat.color)} />
            </div>
            
            {/* Label and Value - Row side by side */}
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] md:text-[10px] font-black text-muted-foreground uppercase tracking-tighter leading-none">
                {stat.label}:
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
