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

/**
 * ملخص الـ KPIs - بيانات تجريبية (Mock)
 */
export function KPISummary() {
  const { t } = useERP();

  const stats = {
    total: 1248,
    solved: 1102,
    avgTime: '3.4h',
    growth: '+14%',
    isGrowthUp: true
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <KPIItem title={t('complaints_count')} value={stats.total.toLocaleString()} trend={stats.growth} up={stats.isGrowthUp} icon={Inbox} color="text-primary" bg="bg-primary/5" />
      <KPIItem title={t('solved_count')} value={stats.solved.toLocaleString()} trend="+6%" up={true} icon={CheckCircle2} color="text-green-600" bg="bg-green-500/5" />
      <KPIItem title={t('avg_resolution_time')} value={stats.avgTime} trend="-20m" up={true} icon={Clock} color="text-blue-600" bg="bg-blue-500/5" />
      <KPIItem title={t('growth_rate')} value={stats.growth} trend="" up={true} icon={TrendingUp} color="text-purple-600" bg="bg-purple-500/5" />
    </div>
  );
}

function KPIItem({ title, value, trend, up, icon: Icon, color, bg }: any) {
  return (
    <Card className="border-none shadow-sm relative group overflow-hidden bg-card/80 backdrop-blur-sm transition-all hover:shadow-xl hover:-translate-y-1 rounded-md border-t-4 border-primary/20">
      <CardContent className="p-5 flex flex-col gap-4">
        <div className="flex justify-between items-start">
           <div className={cn("p-2.5 rounded-md shadow-sm transition-transform group-hover:scale-110", bg)}>
              <Icon className={cn("w-5 h-5", color)} />
           </div>
           {trend && (
             <div className="flex flex-col items-end gap-1">
                <div className={cn(
                  "flex items-center gap-0.5 text-[10px] font-black px-2 py-0.5 rounded-md",
                  up ? "bg-green-500/10 text-green-600" : "bg-destructive/10 text-destructive"
                )}>
                  {up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {trend}
                </div>
             </div>
           )}
        </div>
        
        <div className="flex flex-col gap-0.5">
           <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">{title}</span>
           <p className="text-2xl font-black tracking-tight font-mono text-foreground">{value}</p>
        </div>
      </CardContent>
      <div className={cn("absolute bottom-0 left-0 w-full h-1 opacity-40 transition-all group-hover:h-1.5", up ? "bg-green-500" : "bg-destructive")} />
    </Card>
  );
}
