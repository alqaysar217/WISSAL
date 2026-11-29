
'use client';

import { useState } from 'react';
import { 
  Clock, 
  Users, 
  Calendar, 
  MoreVertical, 
  Plus, 
  LayoutGrid,
  History,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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

const mockShifts = [
  { id: '1', name: 'morning_shift', time: '08:00 - 16:00', staffCount: 12, status: 'active' },
  { id: '2', name: 'evening_shift', time: '16:00 - 00:00', staffCount: 8, status: 'waiting' },
  { id: '3', name: 'night_shift', time: '00:00 - 08:00', staffCount: 4, status: 'inactive' },
];

export default function ShiftsManagement() {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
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
        <Button className="bg-premium-gradient border-none font-bold gap-2 h-11 px-6 shadow-lg shadow-primary/20">
          <Plus className="w-5 h-5" /> إضافة وردية جديدة
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {mockShifts.map((shift) => (
          <Card key={shift.id} className={cn(
            "border-none shadow-sm relative overflow-hidden transition-all hover:shadow-md",
            shift.status === 'active' ? "ring-2 ring-primary/20" : ""
          )}>
            <CardHeader className="pb-3 border-b bg-muted/20">
              <div className="flex justify-between items-center">
                <CardTitle className="text-sm font-black uppercase tracking-widest">{t(shift.name as any)}</CardTitle>
                <Badge variant={shift.status === 'active' ? 'default' : 'outline'} className={cn(
                  "text-[9px] font-black border-none",
                  shift.status === 'active' ? "bg-green-600 animate-pulse" : "text-muted-foreground bg-muted"
                )}>
                  {shift.status === 'active' ? 'نشطة الآن' : 'بانتظار البدء'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="flex items-center gap-3 text-muted-foreground">
                <Clock className="w-4 h-4 text-primary" />
                <span className="text-xs font-bold">{shift.time}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <Users className="w-4 h-4 text-primary" />
                   <span className="text-xs font-bold">{shift.staffCount} موظف مناوب</span>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="w-4 h-4" /></Button>
              </div>
              <div className="pt-2 border-t border-dashed">
                 <p className="text-[10px] text-muted-foreground font-medium">المدير المسؤول: أحمد المطور</p>
              </div>
            </CardContent>
            {shift.status === 'active' && (
              <div className="absolute top-0 right-0 w-1 h-full bg-primary" />
            )}
          </Card>
        ))}
      </div>

      <Card className="border-none shadow-sm overflow-hidden">
        <CardHeader className="bg-muted/30 border-b">
          <CardTitle className="text-sm font-black flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" /> جدول الحضور الأسبوعي
          </CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/50 h-12">
              <TableHead className={cn("text-[10px] font-black uppercase", isRtl ? "text-right" : "text-left")}>الموظف</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase", isRtl ? "text-right" : "text-left")}>القسم</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase", isRtl ? "text-right" : "text-left")}>الوردية</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase", isRtl ? "text-right" : "text-left")}>تاريخ المناوبة</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase text-center")}>الإجراء</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-bold text-xs">سالم بن علي</TableCell>
              <TableCell><Badge variant="outline" className="text-[9px]">الحسابات</Badge></TableCell>
              <TableCell className="text-xs font-medium">الصباحية</TableCell>
              <TableCell className="text-xs font-mono">2023-11-28</TableCell>
              <TableCell className="text-center"><Button variant="ghost" size="sm" className="text-xs font-bold text-primary">تعديل</Button></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
