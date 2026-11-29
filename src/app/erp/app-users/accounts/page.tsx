'use client';

import { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  UserX, 
  Key, 
  Download, 
  CheckCircle2, 
  AlertCircle,
  MoreVertical,
  Phone,
  Mail,
  Calendar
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const mockUsers = [
  { id: '1', name: 'سالم بن علي', phone: '777000111', email: 'salem@example.com', status: 'active', verified: true, joined: '2024-01-15' },
  { id: '2', name: 'فاطمة باوزير', phone: '777222333', email: 'fatima.b@example.com', status: 'active', verified: true, joined: '2024-02-10' },
  { id: '3', name: 'خالد اليافعي', phone: '770111222', email: 'khaled.y@example.com', status: 'banned', verified: false, joined: '2024-03-05' },
  { id: '4', name: 'سعيد بن ماضي', phone: '771444555', email: 'saeed.m@example.com', status: 'active', verified: false, joined: '2024-04-20' },
];

export default function CustomerAccounts() {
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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
            <Users className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('customer_accounts')}</h1>
            <p className="text-muted-foreground text-xs font-medium">إدارة كافة حسابات العملاء المسجلين في تطبيق وصال بنك بن دول</p>
          </div>
        </div>
        <Button variant="outline" className="font-bold gap-2 border-primary/10 h-11">
           <Download className="w-4 h-4" /> {t('export')}
        </Button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="bg-card shadow-sm border-none">
            <CardContent className="p-6 flex items-center gap-4">
               <div className="p-3 bg-green-500/10 rounded-lg text-green-600"><CheckCircle2 className="w-6 h-6" /></div>
               <div>
                  <p className="text-[10px] font-black uppercase text-muted-foreground">{t('verified')}</p>
                  <p className="text-2xl font-black font-mono">1,240</p>
               </div>
            </CardContent>
         </Card>
         <Card className="bg-card shadow-sm border-none">
            <CardContent className="p-6 flex items-center gap-4">
               <div className="p-3 bg-orange-500/10 rounded-lg text-orange-600"><AlertCircle className="w-6 h-6" /></div>
               <div>
                  <p className="text-[10px] font-black uppercase text-muted-foreground">{t('unverified')}</p>
                  <p className="text-2xl font-black font-mono">342</p>
               </div>
            </CardContent>
         </Card>
         <Card className="bg-card shadow-sm border-none">
            <CardContent className="p-6 flex items-center gap-4">
               <div className="p-3 bg-destructive/10 rounded-lg text-destructive"><UserX className="w-6 h-6" /></div>
               <div>
                  <p className="text-[10px] font-black uppercase text-muted-foreground">المحظورون</p>
                  <p className="text-2xl font-black font-mono">12</p>
               </div>
            </CardContent>
         </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground", isRtl ? "right-3" : "left-3")} />
          <Input className={cn("h-12 bg-card border-border/50", isRtl ? "pr-10" : "pl-10")} placeholder="البحث بالاسم، الهاتف أو البريد..." />
        </div>
        <Button variant="outline" className="h-12 px-6 gap-2 border-border/50 bg-card">
          <Filter className="w-4 h-4" /> {t('filters')}
        </Button>
      </div>

      {/* Table */}
      <Card className="border-none shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="h-14">
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('customer')}</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>حالة الحساب</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>الهوية</TableHead>
              <TableHead className={cn("font-black text-[10px] uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>تاريخ الانضمام</TableHead>
              <TableHead className="text-center font-black text-[10px] uppercase tracking-widest">{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockUsers.map((u) => (
              <TableRow key={u.id} className="hover:bg-muted/10 transition-colors h-16">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 rounded-md">
                      <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">{u.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-xs font-black">{u.name}</span>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-[9px] text-muted-foreground ltr flex items-center gap-1"><Phone className="w-2.5 h-2.5" /> {u.phone}</span>
                        <span className="text-[9px] text-muted-foreground ltr flex items-center gap-1 opacity-60"><Mail className="w-2.5 h-2.5" /> {u.email}</span>
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={cn(
                    "text-[9px] font-black border-none rounded-md uppercase",
                    u.status === 'active' ? "bg-green-600/10 text-green-600" : "bg-destructive/10 text-destructive"
                  )}>
                    {u.status === 'active' ? 'نشط' : 'محظور'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    {u.verified ? (
                      <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-100 text-[9px] font-black">موثق</Badge>
                    ) : (
                      <Badge variant="outline" className="bg-slate-50 text-slate-400 border-slate-200 text-[9px] font-black">غير موثق</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-[11px] font-mono text-muted-foreground">
                  <div className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /> {u.joined}</div>
                </TableCell>
                <TableCell className="text-center">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                       <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="w-4 h-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-56 font-bold">
                       <DropdownMenuItem className="gap-2 text-xs py-3">
                          <Key className="w-4 h-4 text-primary" /> {t('reset_pass_link')}
                       </DropdownMenuItem>
                       <DropdownMenuItem className="gap-2 text-xs py-3 text-destructive">
                          <UserX className="w-4 h-4" /> {t('ban_user')}
                       </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

