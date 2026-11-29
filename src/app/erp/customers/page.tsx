
'use client';

import { useState, useEffect } from 'react';
import { 
  Users2, 
  Search, 
  Filter, 
  MoreHorizontal, 
  ShieldCheck, 
  ShieldAlert,
  History,
  Phone,
  Mail,
  UserCheck
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const mockCustomers = [
  { id: '1', name: 'سالم بن علي', phone: '777000111', complaints: 3, status: 'verified', lastActive: 'منذ ساعة' },
  { id: '2', name: 'فاطمة باوزير', phone: '777222333', complaints: 1, status: 'verified', lastActive: 'يوم أمس' },
  { id: '3', name: 'خالد اليافعي', phone: '770111222', complaints: 5, status: 'unverified', lastActive: 'منذ ٣ أيام' },
];

export default function CustomersRegistry() {
  const { t, lang } = useERP();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
            <Users2 className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('customers')}</h1>
            <p className="text-muted-foreground text-xs font-medium">إدارة ملفات العملاء المسجلين في منصة وصال ومتابعة سجلاتهم المصرفية</p>
          </div>
        </div>
        <Button variant="outline" className="font-bold gap-2 border-primary/10 h-11">
           {t('export')}
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", lang === 'ar' ? "right-3" : "left-3")} />
          <Input className={cn("h-12 bg-card border-border/50", lang === 'ar' ? "pr-10" : "pl-10")} placeholder="البحث برقم الهاتف أو اسم العميل..." />
        </div>
        <Button variant="outline" className="h-12 px-6 gap-2 border-border/50 bg-card">
          <Filter className="w-4 h-4" /> {t('filters')}
        </Button>
      </div>

      <Card className="border-none shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="h-14">
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", lang === 'ar' ? "text-right" : "text-left")}>{t('customer')}</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", lang === 'ar' ? "text-right" : "text-left")}>{t('identity_status')}</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", lang === 'ar' ? "text-right" : "text-left")}>إجمالي الشكاوى</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", lang === 'ar' ? "text-right" : "text-left")}>آخر نشاط</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockCustomers.map((c) => (
              <TableRow key={c.id} className="hover:bg-muted/10 transition-colors h-16 cursor-pointer group">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 rounded-md">
                      <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">{c.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-xs font-black">{c.name}</span>
                      <span className="text-[10px] text-muted-foreground ltr flex items-center gap-1">
                         <Phone className="w-2.5 h-2.5" /> {c.phone}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={c.status === 'verified' ? 'default' : 'outline'} className={cn(
                    "text-[9px] font-black border-none rounded-md",
                    c.status === 'verified' ? "bg-green-600" : "bg-orange-100 text-orange-700"
                  )}>
                    {c.status === 'verified' ? t('verified') : t('unverified')}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold">{c.complaints}</span>
                    <div className="flex gap-0.5">
                       {[...Array(c.complaints)].map((_, i) => <div key={i} className="w-1 h-3 bg-primary/20 rounded-full" />)}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-xs font-medium text-muted-foreground">{c.lastActive}</TableCell>
                <TableCell className="text-center">
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md"><History className="w-4 h-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
