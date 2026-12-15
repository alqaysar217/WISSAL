'use client';

import { Card, CardContent } from '@/components/ui/card';
import { 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Plus
} from 'lucide-react';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';

export function DashboardStats() {
  const { t } = useERP();

  const stats = [
    { title: t('unassigned_complaints'), value: '24', icon: Plus, color: 'text-purple-600', bg: 'bg-purple-500/10' },
    { title: t('processing_now'), value: '142', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-500/10' },
    { title: t('sla_exceeded'), value: '9', icon: AlertCircle, color: 'text-destructive', bg: 'bg-destructive/10' },
    { title: t('first_contact_resolution'), value: '91%', icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-500/10' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((s, i) => (
        <Card key={i} className="border-none shadow-sm bg-card rounded-md overflow-hidden relative group">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-3">
              <div className={cn("p-2 rounded-md", s.bg)}>
                <s.icon className={cn("w-5 h-5", s.color)} />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tight">{s.value}</span>
              <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider">{s.title}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
