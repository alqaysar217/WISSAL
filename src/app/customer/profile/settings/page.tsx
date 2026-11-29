
'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Moon, Sun, Globe, Languages, Smartphone } from 'lucide-react';

export default function AppSettings() {
  const router = useRouter();

  return (
    <div className="p-4 flex flex-col gap-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4 mt-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-xl">
          <ArrowRight className="w-6 h-6" />
        </Button>
        <h1 className="text-xl font-bold">تفضيلات التطبيق</h1>
      </div>

      <div className="flex flex-col gap-4">
        <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-premium-gradient text-white">
                <Moon className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold">الوضع الليلي</span>
                <span className="text-[10px] text-muted-foreground">تفعيل المظهر الداكن للتطبيق</span>
              </div>
            </div>
            <Switch />
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-premium-gradient text-white">
                <Globe className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold">لغة التطبيق</span>
                <span className="text-[10px] text-muted-foreground">العربية (الافتراضية)</span>
              </div>
            </div>
            <Button variant="ghost" size="sm" className="text-primary font-bold">تغيير</Button>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-premium-gradient text-white">
                <Smartphone className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold">واجهة النظام</span>
                <span className="text-[10px] text-muted-foreground">التكيف التلقائي مع النظام</span>
              </div>
            </div>
            <Switch defaultChecked />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
