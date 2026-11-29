
'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, ShieldCheck, Key, Smartphone, Fingerprint, Lock } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

export default function SecuritySettings() {
  const router = useRouter();

  return (
    <div className="p-4 flex flex-col gap-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4 mt-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-xl">
          <ArrowRight className="w-6 h-6" />
        </Button>
        <h1 className="text-xl font-bold">الأمان والخصوصية</h1>
      </div>

      <div className="flex flex-col gap-4">
        <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-premium-gradient text-white">
                <Key className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold">تغيير كلمة المرور</span>
                <span className="text-[10px] text-muted-foreground">آخر تغيير منذ ٣ أشهر</span>
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 text-muted-foreground/30" />
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-premium-gradient text-white">
                <Smartphone className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold">المصادقة الثنائية (2FA)</span>
                <span className="text-[10px] text-muted-foreground">زيادة حماية حسابك</span>
              </div>
            </div>
            <Switch defaultChecked />
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-premium-gradient text-white">
                <Fingerprint className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold">بصمة الإصبع / الوجه</span>
                <span className="text-[10px] text-muted-foreground">تسجيل دخول أسرع وآمن</span>
              </div>
            </div>
            <Switch />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ChevronLeft({ className }: { className?: string }) {
  return <ArrowRight className={cn("rotate-180", className)} />;
}
