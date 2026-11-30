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
    <div className="w-full overflow-x-auto no-scrollbar">
      <div className="flex items-center gap-2 md:gap-4 bg-card/40 backdrop-blur-md p-2 px-4 rounded-md border border-border/40 shadow-sm w-max min-w-full md:min-w-0 md:w-fit transition-all duration-300">
        {stats.map((stat, i) => (
          <div 
            key={i} 
            className="flex items-center gap-2 group whitespace-nowrap border-r last:border-0 border-border/30 pr-2 md:pr-4 last:pr-0"
          >
            <div className={cn(
              "p-1.5 rounded-md shrink-0 flex items-center justify-center transition-transform group-hover:scale-110", 
              stat.bg
            )}>
              <stat.icon className={cn("w-3.5 h-3.5", stat.color)} />
            </div>
            <div className="flex items-center gap-1.5 md:gap-2">
              <span className="text-[9px] md:text-[10px] font-black text-muted-foreground uppercase tracking-tighter">
                {stat.label}:
              </span>
              <span className={cn("text-xs md:text-sm font-black font-mono leading-none", stat.color)}>
                {stat.value}
              </span>
            </div>
          </div>
        ))}
      </div>
      
      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
