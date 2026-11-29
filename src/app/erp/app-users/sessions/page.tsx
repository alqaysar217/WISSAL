'use client';

import { useState, useEffect } from 'react';
import { 
  History, 
  Smartphone, 
  Monitor, 
  Globe, 
  Search, 
  MapPin, 
  Clock, 
  ShieldCheck,
  Terminal,
  Laptop
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const mockSessions = [
  { id: '1', customer: 'سالم بن علي', device: 'iPhone 15 Pro', os: 'ios', location: 'Mukalla, Yemen', ip: '192.168.1.1', time: '2024-05-20 10:30', browser: 'Safari Mobile' },
  { id: '2', customer: 'فاطمة باوزير', device: 'Samsung Galaxy S24', os: 'android', location: 'Seiyun, Yemen', ip: '172.16.0.42', time: '2024-05-20 09:12', browser: 'Chrome Mobile' },
  { id: '3', customer: 'خالد اليافعي', device: 'Windows 11 Pro', os: 'windows', location: 'Aden, Yemen', ip: '10.0.0.8', time: '2024-05-19 22:45', browser: 'Edge Desktop' },
  { id: '4', customer: 'سعيد بن ماضي', device: 'MacBook Air M2', os: 'macos', location: 'Sana\'a, Yemen', ip: '192.168.0.55', time: '2024-05-19 15:20', browser: 'Safari Desktop' },
  { id: '5', customer: 'أحمد المطور', device: 'Ubuntu Linux', os: 'linux', location: 'Remote', ip: '127.0.0.1', time: '2024-05-19 12:00', browser: 'Firefox' },
];

const OSIcon = ({ os, className }: { os: string, className?: string }) => {
  switch (os) {
    case 'android': return <Smartphone className={cn("w-4 h-4", className)} />;
    case 'ios': return <Smartphone className={cn("w-4 h-4 text-slate-400", className)} />;
    case 'windows': return <Monitor className={cn("w-4 h-4 text-blue-500", className)} />;
    case 'macos': return <Laptop className={cn("w-4 h-4 text-slate-500", className)} />;
    case 'linux': return <Terminal className={cn("w-4 h-4 text-orange-500", className)} />;
    default: return <Globe className={cn("w-4 h-4", className)} />;
  }
};

export default function LoginSessions() {
  const { t, lang } = useERP();
  const [mounted, setMounted] = useState(false);
  const isRtl = lang === 'ar';

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
          <History className="w-6 h-6" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-2xl font-black text-foreground tracking-tight">{t('login_and_devices')}</h1>
          <p className="text-muted-foreground text-xs font-medium">مراقبة كافة عمليات تسجيل الدخول والأجهزة المرتبطة بحسابات العملاء</p>
        </div>
      </div>

      {/* Info Alert */}
      <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-lg flex gap-4 items-start">
         <div className="p-2 bg-white rounded shadow-sm text-blue-600"><ShieldCheck className="w-5 h-5" /></div>
         <div className="space-y-1">
            <p className="text-xs font-black">بروتوكول حماية الجلسات</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              يتم تسجيل هوية الجهاز والموقع الجغرافي لكل محاولة دخول. يتم إرسال تنبيه فوري للعميل عند تسجيل الدخول من جهاز جديد لم يسبق استخدامه.
            </p>
         </div>
      </div>

      {/* Search */}
      <div className="relative group max-w-2xl">
        <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground", isRtl ? "right-3" : "left-3")} />
        <Input className={cn("h-12 bg-card border-border/50 shadow-sm", isRtl ? "pr-10" : "pl-10")} placeholder="البحث باسم العميل أو نوع الجهاز..." />
      </div>

      {/* Sessions Table */}
      <Card className="border-none shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="h-14">
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('customer')}</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('device_type')}</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>الموقع والـ IP</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>وقت الدخول</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">المتصفح</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockSessions.map((s) => (
              <TableRow key={s.id} className="hover:bg-muted/10 transition-colors h-16 border-b-border/30 last:border-0">
                <TableCell>
                  <span className="text-xs font-black text-foreground">{s.customer}</span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-muted rounded">
                      <OSIcon os={s.os} />
                    </div>
                    <div className="flex flex-col">
                       <span className="text-[11px] font-bold">{s.device}</span>
                       <span className="text-[9px] text-muted-foreground uppercase">{s.os}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold flex items-center gap-1"><MapPin className="w-2.5 h-2.5 text-primary" /> {s.location}</span>
                    <span className="text-[9px] font-mono text-muted-foreground ltr text-right">{s.ip}</span>
                  </div>
                </TableCell>
                <TableCell>
                   <div className="flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground">
                      <Clock className="w-3 h-3" /> {s.time}
                   </div>
                </TableCell>
                <TableCell className="text-center">
                   <Badge variant="outline" className="text-[9px] font-bold border-muted-foreground/20">{s.browser}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

