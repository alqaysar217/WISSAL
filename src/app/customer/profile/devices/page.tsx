
'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Smartphone, Laptop, Globe, ShieldCheck, LogOut } from 'lucide-react';

const devices = [
  { id: '1', name: 'iPhone 15 Pro', location: 'المكلا، اليمن', status: 'نشط حالياً', icon: Smartphone, current: true },
  { id: '2', name: 'MacBook Pro', location: 'سيئون، اليمن', status: 'آخر ظهور منذ ٢ ساعة', icon: Laptop, current: false },
  { id: '3', name: 'Chrome on Windows', location: 'عدن، اليمن', status: 'آخر ظهور منذ يومين', icon: Globe, current: false },
];

export default function LinkedDevices() {
  const router = useRouter();

  return (
    <div className="p-4 flex flex-col gap-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4 mt-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-xl">
          <ArrowRight className="w-6 h-6" />
        </Button>
        <h1 className="text-xl font-bold">الأجهزة المرتبطة</h1>
      </div>

      <div className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3">
        <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          هذه قائمة بالأجهزة التي سجلت الدخول إلى حسابك مؤخراً. يمكنك إنهاء الجلسة لأي جهاز لا تتعرف عليه.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {devices.map((device) => (
          <Card key={device.id} className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-premium-gradient text-white">
                  <device.icon className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold flex items-center gap-2">
                    {device.name}
                    {device.current && <span className="text-[9px] bg-green-500/20 text-green-600 px-1.5 py-0.5 rounded-full">هذا الجهاز</span>}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{device.location} • {device.status}</span>
                </div>
              </div>
              {!device.current && (
                <Button variant="ghost" size="icon" className="text-destructive">
                  <LogOut className="w-4 h-4" />
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Button variant="outline" className="w-full mt-4 h-12 rounded-xl text-destructive font-bold border-destructive/20 bg-white">
        إنهاء كافة الجلسات النشطة
      </Button>
    </div>
  );
}
