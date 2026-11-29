
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users } from 'lucide-react';
import { useERP } from '@/context/erp-context';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export function CurrentStaff() {
  const { t } = useERP();

  const staff = [
    { name: 'Sarah', dept: 'Cards', status: '3 Processing', char: 'S', color: 'bg-green-100 text-green-700' },
    { name: 'Omar', dept: 'Transfers', status: 'Available', char: 'O', color: 'bg-blue-100 text-blue-700' },
  ];

  return (
    <Card className="border-none shadow-sm bg-card rounded-md">
      <CardHeader className="pb-3 border-b border-border/30">
        <CardTitle className="text-xs font-black flex items-center gap-2 uppercase tracking-widest">
          <Users className="w-4 h-4 text-blue-500" /> {t('online_staff')}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 p-3 pt-4">
        {staff.map((s, i) => (
          <div key={i} className="flex items-center gap-3">
            <Avatar className="w-8 h-8 rounded-md shadow-sm">
              <AvatarFallback className={`${s.color} text-[10px] font-black`}>{s.char}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="text-[11px] font-black">{s.name}</p>
              <p className="text-[9px] text-muted-foreground font-bold">{s.dept} • {s.status}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
