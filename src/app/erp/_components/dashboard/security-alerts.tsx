'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';

export function SecurityAlerts() {
  const { t } = useERP();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const alerts = [
    { ref: 'WD-2023-9110', type: t('security'), time: '10m', customer: 'Khaled' },
    { ref: 'WD-2023-8842', type: t('security'), time: '25m', customer: 'Salem' },
  ];

  if (!mounted) return null;

  return (
    <Card className="border-none shadow-sm bg-card rounded-md">
      <CardHeader className="pb-3 border-b border-border/30">
        <CardTitle className="text-xs font-black flex items-center gap-2 uppercase tracking-widest">
          <AlertCircle className="w-4 h-4 text-destructive" /> {t('urgent_security_alerts')}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {alerts.map((item, i) => (
          <div key={i} className="p-3 border-b border-border/30 last:border-0 hover:bg-muted/30 transition-colors cursor-pointer group">
            <div className="flex justify-between items-start mb-1">
              <span className="text-[10px] font-black text-primary uppercase">{item.ref}</span>
              <span className="text-[9px] text-destructive font-black">{item.time}</span>
            </div>
            <p className="text-[11px] font-bold mb-0.5">{item.type}</p>
            <p className="text-[9px] text-muted-foreground font-medium">{item.customer}</p>
          </div>
        ))}
        <Button variant="ghost" className="w-full h-10 text-[10px] font-black text-primary rounded-t-none border-t border-border/30 hover:bg-primary/5">
          {t('handle_critical')}
        </Button>
      </CardContent>
    </Card>
  );
}
