'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';
import Link from 'next/link';
import { cn } from '@/lib/utils';

/**
 * تنبيهات أمنية عاجلة - بيانات تجريبية (Mock)
 */
const MOCK_ALERTS = [
  { id: 'a1', referenceNumber: 'WD-2026-0412', description: 'اشتباه في عملية شراء مكررة بمبلغ كبير', customerName: 'سالم بازياد', priority: 'CRITICAL', time: 'منذ ١٢ دقيقة' },
  { id: 'a2', referenceNumber: 'WD-2026-0395', description: 'تعذر الوصول للخدمات الرقمية (تكرار الخطأ)', customerName: 'فاطمة العمودي', priority: 'HIGH', time: 'منذ ٢٥ دقيقة' },
  { id: 'a3', referenceNumber: 'WD-2026-0388', description: 'شكوى حول تأخر حوالة دولية طارئة', customerName: 'خالد باوزير', priority: 'CRITICAL', time: 'منذ ساعة' },
];

export function SecurityAlerts() {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  return (
    <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
      <CardHeader className="pb-3 border-b border-border/30 bg-destructive/5">
        <CardTitle className="text-[10px] font-black flex items-center gap-2 uppercase tracking-widest text-destructive">
          <AlertCircle className="w-4 h-4" /> {t('urgent_security_alerts')}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {MOCK_ALERTS.map((item) => (
          <div key={item.id} className="p-3 border-b border-border/30 last:border-0 hover:bg-destructive/[0.02] transition-colors cursor-pointer group">
            <div className="flex justify-between items-start mb-1">
              <span className="text-[10px] font-black text-primary uppercase tracking-tighter">{item.referenceNumber}</span>
              <span className="text-[8px] text-muted-foreground font-bold uppercase">{item.time}</span>
            </div>
            <p className="text-[11px] font-black text-foreground line-clamp-1 group-hover:text-destructive transition-colors">
              {item.description}
            </p>
            <div className="flex items-center justify-between mt-1">
               <p className="text-[9px] text-muted-foreground font-medium">{item.customerName}</p>
               <div className={cn(
                 "px-1.5 py-0.5 rounded text-[7px] font-black uppercase",
                 item.priority === 'CRITICAL' ? "bg-destructive text-white" : "bg-orange-500 text-white"
               )}>
                 {t(item.priority.toLowerCase() as any)}
               </div>
            </div>
          </div>
        ))}
        
        <Link href="/erp/escalations">
          <Button variant="ghost" className="w-full h-10 text-[9px] font-black text-primary rounded-t-none border-t border-border/30 hover:bg-primary/5 uppercase tracking-widest">
            {t('handle_critical')} <ArrowRight className={cn("w-3 h-3 ml-2", isRtl ? "rotate-180" : "")} />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
