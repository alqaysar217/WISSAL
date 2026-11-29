
'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Bell, MessageSquare, Phone, Mail, AlertTriangle } from 'lucide-react';

export default function NotificationSettings() {
  const router = useRouter();

  const settings = [
    { title: 'تنبيهات التطبيق', sub: 'استلام الإشعارات عند تحديث حالة الشكوى', icon: Bell, checked: true },
    { title: 'رسائل نصية SMS', sub: 'تلقي رموز التحقق وتحديثات الحساب', icon: MessageSquare, checked: true },
    { title: 'تنبيهات البريد', sub: 'ملخص أسبوعي للشكاوى والطلبات', icon: Mail, checked: false },
    { title: 'تنبيهات الأمان', sub: 'إشعارات فورية عند تسجيل دخول جديد', icon: AlertTriangle, checked: true },
  ];

  return (
    <div className="p-4 flex flex-col gap-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4 mt-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-xl">
          <ArrowRight className="w-6 h-6" />
        </Button>
        <h1 className="text-xl font-bold">تنبيهات الإشعارات</h1>
      </div>

      <div className="flex flex-col gap-3">
        {settings.map((s, i) => (
          <Card key={i} className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-premium-gradient text-white">
                  <s.icon className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold">{s.title}</span>
                  <span className="text-[10px] text-muted-foreground">{s.sub}</span>
                </div>
              </div>
              <Switch defaultChecked={s.checked} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
