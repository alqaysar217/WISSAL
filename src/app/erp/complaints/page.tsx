'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Filter, 
  MoreHorizontal, 
  ArrowUpDown,
  Download,
  CheckCircle2,
  AlertTriangle,
  History,
  User,
  LayoutGrid,
  Hash,
  Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const mockERPComplaints = [
  { id: '1', ref: 'WD-2023-8842', customer: 'سالم بن علي', type: 'مشكلة رصيد', category: 'الحسابات', status: 'IN_REVIEW', priority: 'HIGH', date: '2023-11-28 10:00', assignee: 'أحمد (أنت)' },
  { id: '2', ref: 'WD-2023-7521', customer: 'مريم القحطاني', type: 'تعذر الدخول', category: 'تطبيق البنك', status: 'SOLVED', priority: 'MEDIUM', date: '2023-11-28 09:30', assignee: 'سارة محمد' },
  { id: '3', ref: 'WD-2023-9110', customer: 'خالد اليافعي', type: 'احتيال مالي', category: 'الأمان', status: 'NEW', priority: 'CRITICAL', date: '2023-11-28 11:15', assignee: 'غير مسند' },
  { id: '4', ref: 'WD-2023-6642', customer: 'عمر المختار', type: 'تأخر بطاقة', category: 'البطاقات', status: 'PENDING_REVIEW', priority: 'LOW', date: '2023-11-27 15:20', assignee: 'فريق الدعم' },
];

const statusMap: Record<string, { label: string, color: string }> = {
  'NEW': { label: 'جديد', color: 'bg-purple-500/10 text-purple-600' },
  'IN_REVIEW': { label: 'قيد المراجعة', color: 'bg-blue-500/10 text-blue-600' },
  'SOLVED': { label: 'تم الحل', color: 'bg-green-500/10 text-green-600' },
  'PENDING_REVIEW': { label: 'بانتظار المراجعة', color: 'bg-orange-500/10 text-orange-600' },
};

const priorityMap: Record<string, { label: string, color: string }> = {
  'CRITICAL': { label: 'حرجة', color: 'bg-destructive text-destructive-foreground' },
  'HIGH': { label: 'عالية', color: 'bg-orange-500 text-white' },
  'MEDIUM': { label: 'متوسطة', color: 'bg-blue-500 text-white' },
  'LOW': { label: 'منخفضة', color: 'bg-slate-400 text-white' },
};

export default function ERPComplaintsList() {
  const [search, setSearch] = useState('');

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-700">
      {/* Header & Actions */}
      <div className="flex justify-between items-end">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">صندوق الشكاوى الموحد</h1>
          <p className="text-muted-foreground text-sm">إدارة وتوجيه كافة طلبات العملاء من نافذة واحدة.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-10 rounded-md font-bold gap-2">
            <Download className="w-4 h-4" /> تصدير البيانات
          </Button>
          <Button className="h-10 rounded-md bg-premium-gradient border-none font-bold shadow-lg shadow-primary/20 gap-2">
            <Plus className="w-4 h-4" /> تسجيل شكوى نيابة عن عميل
          </Button>
        </div>
      </div>

      {/* Advanced Filters */}
      <Card className="border-none shadow-sm bg-white rounded-md">
        <CardContent className="p-4 flex flex-wrap gap-4 items-center">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-11 pr-10 pl-4 bg-slate-50/50 border-primary/5 focus:bg-white rounded-md" 
              placeholder="البحث بالاسم، الرقم المرجعي، أو نوع المشكلة..." 
            />
          </div>
          <Button variant="outline" className="h-11 rounded-md px-4 gap-2 border-primary/5">
            <LayoutGrid className="w-4 h-4" /> المجال
          </Button>
          <Button variant="outline" className="h-11 rounded-md px-4 gap-2 border-primary/5">
            <Filter className="w-4 h-4" /> الحالة
          </Button>
          <Button variant="outline" className="h-11 rounded-md px-4 gap-2 border-primary/5">
            <ArrowUpDown className="w-4 h-4" /> التاريخ
          </Button>
          <div className="w-px h-8 bg-border mx-2" />
          <Button variant="ghost" className="h-11 rounded-md px-4 text-primary font-bold">إعادة تعيين</Button>
        </CardContent>
      </Card>

      {/* Main Table Card */}
      <Card className="border-none shadow-sm bg-white rounded-md overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow className="border-b-primary/5 hover:bg-transparent">
                <TableHead className="w-12 text-right">#</TableHead>
                <TableHead className="text-right">الرقم المرجعي</TableHead>
                <TableHead className="text-right">العميل</TableHead>
                <TableHead className="text-right">نوع البلاغ</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-right">الأولوية</TableHead>
                <TableHead className="text-right">المسؤول الحالي</TableHead>
                <TableHead className="text-left">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockERPComplaints.map((comp, idx) => (
                <TableRow key={comp.id} className="hover:bg-slate-50/50 transition-colors border-b-primary/5 cursor-pointer group">
                  <TableCell className="text-right text-[11px] text-muted-foreground">{idx + 1}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-primary">{comp.ref}</span>
                      <span className="text-[10px] text-muted-foreground">{comp.date}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center gap-2">
                       <div className="w-8 h-8 rounded-md bg-slate-100 flex items-center justify-center text-primary">
                         <User className="w-4 h-4" />
                       </div>
                       <span className="text-xs font-bold">{comp.customer}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold">{comp.type}</span>
                      <span className="text-[10px] text-muted-foreground">{comp.category}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="outline" className={cn("rounded-md border-none text-[10px] font-bold px-2 py-1", statusMap[comp.status].color)}>
                      {statusMap[comp.status].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge className={cn("rounded-md text-[9px] font-bold px-2 py-1 shadow-sm", priorityMap[comp.priority].color)}>
                      {priorityMap[comp.priority].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="text-xs font-medium text-slate-600">{comp.assignee}</span>
                  </TableCell>
                  <TableCell className="text-left">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-primary/5 hover:text-primary">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48 rounded-md shadow-xl border-primary/5">
                        <DropdownMenuItem className="gap-2 text-xs font-bold cursor-pointer">
                          <CheckCircle2 className="w-4 h-4 text-green-500" /> معالجة الشكوى
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 text-xs font-bold cursor-pointer">
                          <History className="w-4 h-4 text-blue-500" /> السجل الزمني
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 text-xs font-bold cursor-pointer">
                          <AlertTriangle className="w-4 h-4 text-orange-500" /> تصعيد للمشرف
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 text-xs font-bold text-destructive cursor-pointer">
                           إلغاء الشكوى
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}