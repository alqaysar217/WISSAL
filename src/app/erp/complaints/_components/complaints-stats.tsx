
'use client';

import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { Inbox, Clock, Timer, AlertCircle } from 'lucide-react';

interface StatsProps {
  stats?: {
    new: number;
    processing: number;
    pending: number;
    critical: number;
  };
}

export function ComplaintsStats({ 
  stats = { new: 0, processing: 0, pending: 0, critical: 0 } 
}: StatsProps) {
  const { t } = useERP();

  const items = [
    { label: t('status_new'), value: stats.new.toString(), color: 'text-purple-600', bg: 'bg-purple-500/10', icon: Inbox },
    { label: t('processing_now'), value: stats.processing.toString(), color: 'text-blue-600', bg: 'bg-blue-500/10', icon: Clock },
    { label: t('pending_tasks'), value: stats.pending.toString(), color: 'text-orange-500', bg: 'bg-orange-500/10', icon: Timer },
    { label: t('critical'), value: stats.critical.toString(), color: 'text-destructive', bg: 'bg-destructive/10', icon: AlertCircle },
  ];

  return (
    <div className="w-full">
      <div className="flex items-center bg-card/60 backdrop-blur-md p-1 rounded-md border border-border/40 shadow-sm w-full transition-all duration-300">
        {items.map((stat, i) => (
          <div 
            key={i} 
            className="flex-1 flex items-center justify-center gap-1.5 md:gap-3 group whitespace-nowrap border-r last:border-0 border-border/20 px-2 py-0.5"
          >
            <div className={cn(
              "p-1 rounded-md shrink-0 flex items-center justify-center transition-transform group-hover:scale-105", 
              stat.bg
            )}>
              <stat.icon className={cn("w-3 h-3", stat.color)} />
            </div>
            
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
