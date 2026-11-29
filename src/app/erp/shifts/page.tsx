'use client';

import { useState, useEffect } from 'react';
import { 
  Clock, 
  Users, 
  Calendar, 
  MoreVertical, 
  Plus, 
  LayoutGrid,
  History,
  CheckCircle2,
  AlertCircle,
  Timer,
  ChevronLeft,
  Settings
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const mockShifts = [
  { id: '1', name: 'morning_shift', time: '08:00 - 16:00', staffCount: 12, status: 'active', manager: 'أحمد المطور' },
  { id: '2', name: 'evening_shift', time: '16:00 - 00:00', staffCount: 8, status: 'waiting', manager: 'سارة محمد' },
  { id: '3', name: 'night_shift', time: '00:00 - 08:00', staffCount: 4, status: 'inactive', manager: 'عمر المختار' },
];

export default function ShiftsManagement() {
  const { t, lang } = useERP();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isRtl = lang === 'ar';

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-10">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
            <Clock className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('shifts')}</h1>
            <p className="text-muted-foreground text-xs font-medium">تنظيم ساعات العمل وتوزيع الموظفين على الفترات المختلفة</p>
          </div>
        </div>
        <div className="flex gap-2">
           <Button variant="outline" className="font-bold border-primary/10 h-11 px-6">
              <Calendar className="w-4 h-4 ml-2" /> جدول الورديات
           </Button>
           <Button className="bg-premium-gradient border-none font-bold gap-2 h-11 px-6 shadow-lg shadow-primary/20">
              <Plus className="w-5 h-5" /> إضافة وردية جديدة
           </Button>
        </div>
      </div>

      {/* Active Shifts Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {mockShifts.map((shift) => (
          <Card key={shift.id} className={cn(
            "border-none shadow-sm relative overflow-hidden transition-all hover:shadow-md group rounded-xl",
            shift.status === 'active' ? "ring-2 ring-primary/20 bg-card shadow-primary/5" : "bg-card/50 opacity-80"
          )}>
            <div className={cn("absolute top-0 left-0 w-full h-1", shift.status === 'active' ? 'bg-primary' : 'bg-slate-200')} />
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start">
                <div className="p-2 bg-primary/5 rounded-lg group-hover:bg-primary/10 transition-colors">
                   <Timer className={cn("w-5 h-5", shift.status === 'active' ? "text-primary" : "text-slate-400")} />
                </div>
                <Badge variant={shift.status === 'active' ? 'default' : 'outline'} className={cn(
                  "text-[9px] font-black border-none px-2.5 py-1",
                  shift.status === 'active' ? "bg-green-600 animate-pulse" : "bg-slate-100 text-slate-500"
                )}>
                  {shift.status === 'active' ? 'نشطة الآن' : 'بانتظار البدء'}
                </Badge>
              </div>
              <CardTitle className="text-sm font-black uppercase tracking-widest pt-2">{t(shift.name as any)}</CardTitle>
              <CardDescription className="text-xs font-bold text-primary flex items-center gap-1.5 mt-1 ltr">
                 <Clock className="w-3 h-3" /> {shift.time}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between pt-2 border-t border-dashed">
                <div className="flex items-center gap-2 text-muted-foreground">
                   <Users className="w-4 h-4 text-primary" />
                   <span className="text-xs font-bold">{shift.staffCount} موظف</span>
                </div>
                <div className="flex -space-x-2 space-x-reverse">
                   {[1, 2, 3].map(i => (
                     <Avatar key={i} className="w-7 h-7 border-2 border-card">
                       <AvatarFallback className="text-[8px] bg-muted">...</AvatarFallback>
                     </Avatar>
                   ))}
                </div>
              </div>
              <div className="flex items-center justify-between text-[10px] text-muted-foreground bg-muted/30 p-2 rounded-lg">
                 <span className="font-bold">المشرف: {shift.manager}</span>
                 <Button variant="ghost" size="icon" className="h-6 w-6 rounded hover:bg-white shadow-sm"><Settings className="w-3.5 h-3.5" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Staff Attendance / Scheduling List */}
      <div className="space-y-4">
        <h2 className="text-sm font-black uppercase flex items-center gap-2 px-1">
          <History className="w-4 h-4 text-primary" /> سجل المناوبات والتحركات
        </h2>
        
        <Card className="border-none shadow-sm overflow-hidden rounded-xl bg-card">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="h-14">
                <TableHead className={cn("text-[10px] font-black uppercase", isRtl ? "text-right" : "text-left")}>الموظف</TableHead>
                <TableHead className={cn("text-[10px] font-black uppercase", isRtl ? "text-right" : "text-left")}>القسم</TableHead>
                <TableHead className={cn("text-[10px] font-black uppercase", isRtl ? "text-right" : "text-left")}>الوردية</TableHead>
                <TableHead className={cn("text-[10px] font-black uppercase", isRtl ? "text-right" : "text-left")}>تسجيل الدخول</TableHead>
                <TableHead className={cn("text-[10px] font-black uppercase", isRtl ? "text-right" : "text-left")}>تسجيل الخروج</TableHead>
                <TableHead className="text-center font-black uppercase text-[10px]">الحالة</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[1, 2, 3, 4].map((i) => (
                <TableRow key={i} className="hover:bg-muted/10 transition-colors h-16 border-b-border/30">
                  <TableCell>
                    <div className="flex items-center gap-3">
                       <Avatar className="w-9 h-9 rounded-lg">
                         <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">أ</AvatarFallback>
                       </Avatar>
                       <span className="text-xs font-black">أحمد المطور</span>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="outline" className="text-[9px] font-black bg-blue-50 border-blue-100 text-blue-700 uppercase">IT DEPT</Badge></TableCell>
                  <TableCell className="text-xs font-bold text-muted-foreground">{t('morning_shift')}</TableCell>
                  <TableCell className="text-xs font-mono text-slate-500">08:02 AM</TableCell>
                  <TableCell className="text-xs font-mono text-slate-500">---</TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1.5 text-green-600 text-[10px] font-black">
                       <CheckCircle2 className="w-3.5 h-3.5" /> مفعّل
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
}
