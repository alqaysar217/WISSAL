'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users } from 'lucide-react';
import { useERP } from '@/context/erp-context';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

/**
 * بيانات طاقم العمل المؤقتة بناءً على طلب المستخدم
 */
const MOCK_STAFF = [
  { id: '1', name: 'عبير محمد مقرم', role: 'EMPLOYEE', dept: 'customer_service', activeCount: 4, isOnline: true },
  { id: '2', name: 'آسيا سعيد بن عبيد', role: 'MANAGER', dept: 'cards', activeCount: 12, isOnline: true },
  { id: '3', name: 'فاطمة عمر بازياد', role: 'EMPLOYEE', dept: 'banking-app', activeCount: 7, isOnline: true },
  { id: '4', name: 'فاطمة عصام باطويل', role: 'MANAGER', dept: 'transfers', activeCount: 3, isOnline: true },
  { id: '5', name: 'حنين عبدالعزيز باوزير', role: 'EMPLOYEE', dept: 'bindowal-pay', activeCount: 5, isOnline: false },
  { id: '6', name: 'ساره عوض بن جوبح', role: 'ADMIN', dept: 'customer_service', activeCount: 0, isOnline: true },
];

export function CurrentStaff() {
  const { t, getDeptName, lang } = useERP();
  const isRtl = lang === 'ar';

  return (
    <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
      <CardHeader className="pb-3 border-b border-border/30 bg-muted/10">
        <CardTitle className="text-[10px] font-black flex items-center gap-2 uppercase tracking-widest text-primary">
          <Users className="w-4 h-4" /> {isRtl ? 'طاقم العمل المتصل' : 'Staff Online'}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-1 p-0">
        {MOCK_STAFF.map((s) => (
          <div key={s.id} className="flex items-center gap-3 p-3 hover:bg-primary/[0.02] transition-colors border-b border-border/20 last:border-0">
            <div className="relative">
              <Avatar className="w-9 h-9 rounded-lg border shadow-sm">
                <AvatarFallback className="bg-primary/5 text-primary text-[10px] font-black uppercase">
                  {s.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              {s.isOnline && (
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-card" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black truncate">{s.name}</p>
              <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter">
                {getDeptName(s.dept)} • {s.activeCount} {t('processing_now')}
              </p>
            </div>
            {s.activeCount > 8 && (
              <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" title="High Workload" />
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
