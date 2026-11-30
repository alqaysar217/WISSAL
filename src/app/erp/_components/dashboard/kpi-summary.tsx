'use client';

import { useERP } from '@/context/erp-context';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { 
  Inbox, 
  CheckCircle2, 
  Clock, 
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

export function KPISummary() {
  const { t } = useERP();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <KPIItem title={t('complaints_count')} value="1,240" trend="+12%" up={true} icon={Inbox} color="text-primary" bg="bg-primary/10" />
      <KPIItem title={t('solved_count')} value="1,120" trend="+18%" up={true} icon={CheckCircle2} color="text-green-600" bg="bg-green-500/10" />
      <KPIItem title={t('avg_resolution_time')} value="14.2h" trend="-2.5h" up={true} icon={Clock} color="text-blue-600" bg="bg-blue-500/10" />
      <KPIItem title={t('growth_rate')} value="9.4%" trend="+4%" up={true} icon={TrendingUp} color="text-purple-600" bg="bg-purple-500/10" />
    </div>
  );
}

function KPIItem({ title, value, trend, up, icon: Icon, color, bg }: any) {
  const { t } = useERP();
  return (
    <Card className="border-none shadow-sm relative group overflow-hidden bg-card/80 backdrop-blur-sm transition-all hover:shadow-md border border-border/50 rounded-xl">
      <CardContent className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn("p-2 rounded-lg shadow-sm transition-transform group-hover:scale-105", bg)}>
            <Icon className={cn("w-4.5 h-4.5", color)} />
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{title}</span>
            <p className="text-lg font-black tracking-tight font-mono">{value}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
           <div className={cn(
             "flex items-center gap-0.5 text-[9px] font-black px-1.5 py-0.5 rounded-md",
             up ? "bg-green-500/10 text-green-600" : "bg-destructive/10 text-destructive"
           )}>
             {up ? <ArrowUpRight className="w-2.5 h-2.5" /> : <ArrowDownRight className="w-2.5 h-2.5" />}
             {trend}
           </div>
           <span className="text-[8px] text-muted-foreground/60 font-bold uppercase">{t('vs_last_month')}</span>
        </div>
      </CardContent>
      <div className={cn("absolute bottom-0 left-0 w-full h-0.5 opacity-30", up ? "bg-green-500" : "bg-destructive")} />
    </Card>
  );
}
