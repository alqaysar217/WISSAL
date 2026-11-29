
'use client';

import { useState } from 'react';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  UserCircle, 
  Mail, 
  Shield, 
  Building2,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  Download,
  Filter,
  UserCheck,
  Key
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const mockUsers = [
  { id: '1', name: 'أحمد المطور', email: 'admin@bindowal.com', role: 'admin', dept: 'it', status: 'active', img: '' },
  { id: '2', name: 'سارة محمد', email: 'sarah.m@bindowal.com', role: 'manager', dept: 'customer_service', status: 'active', img: '' },
  { id: '3', name: 'عمر المختار', email: 'omar.k@bindowal.com', role: 'employee', dept: 'transfers', status: 'inactive', img: '' },
];

const featureList = [
  { id: 'complaints', label: 'الشكاوى' },
  { id: 'users', label: 'الموظفين' },
  { id: 'ai', label: 'الذكاء الاصطناعي' },
  { id: 'settings', label: 'الإعدادات' },
  { id: 'reports', label: 'التقارير' }
];

export default function UsersManagement() {
  const { t, lang } = useERP();
  const [search, setSearch] = useState('');
  const [isNewUserOpen, setIsNewUserOpen] = useState(false);

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
            <UserCheck className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('users')}</h1>
            <p className="text-muted-foreground text-xs font-medium">إدارة حسابات الموظفين وصلاحيات الوصول للنظام</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Button variant="outline" className="flex-1 md:flex-none h-11 px-5 rounded-md font-bold gap-2 border-primary/10">
            <Download className="w-4 h-4" /> {t('export')}
          </Button>
          
          <Dialog open={isNewUserOpen} onOpenChange={setIsNewUserOpen}>
            <DialogTrigger asChild>
              <Button className="flex-1 md:flex-none h-11 px-6 rounded-md bg-premium-gradient border-none font-bold shadow-lg shadow-primary/20 gap-2">
                <Plus className="w-4 h-4" /> {t('add_user')}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl font-black">{t('add_user')}</DialogTitle>
                <DialogDescription>أدخل بيانات الموظف الجديد وحدد صلاحياته بدقة.</DialogDescription>
              </DialogHeader>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-black uppercase tracking-widest">{t('customer')}</Label>
                    <Input placeholder="الاسم الكامل للموظف" className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-black uppercase tracking-widest">البريد الإلكتروني</Label>
                    <Input type="email" placeholder="email@bindowal.com" className="h-11 ltr" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-black uppercase tracking-widest">{t('departments')}</Label>
                    <Select>
                      <SelectTrigger className="h-11 font-bold">
                        <SelectValue placeholder="اختر القسم" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="it">{t('it')}</SelectItem>
                        <SelectItem value="customer_service">{t('customer_service')}</SelectItem>
                        <SelectItem value="transfers">{t('transfers')}</SelectItem>
                        <SelectItem value="finance">{t('finance')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-black uppercase tracking-widest">{t('roles')}</Label>
                    <Select>
                      <SelectTrigger className="h-11 font-bold">
                        <SelectValue placeholder="اختر الدور" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="employee">{t('employee')}</SelectItem>
                        <SelectItem value="manager">{t('manager')}</SelectItem>
                        <SelectItem value="admin">{t('admin')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-4 border-r pr-6 border-border/50">
                  <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                    <Shield className="w-4 h-4" /> {t('permission_matrix')}
                  </Label>
                  <div className="space-y-4">
                    <div className="grid grid-cols-5 text-[10px] font-black text-muted-foreground uppercase text-center border-b pb-2">
                      <div className="text-right">الميزة</div>
                      <div>رؤية</div>
                      <div>إضافة</div>
                      <div>تعديل</div>
                      <div>حذف</div>
                    </div>
                    {featureList.map((f) => (
                      <div key={f.id} className="grid grid-cols-5 items-center gap-2 text-center">
                        <div className="text-right text-[11px] font-bold">{f.label}</div>
                        <div className="flex justify-center"><Checkbox /></div>
                        <div className="flex justify-center"><Checkbox /></div>
                        <div className="flex justify-center"><Checkbox /></div>
                        <div className="flex justify-center"><Checkbox /></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <DialogFooter className="gap-2">
                <Button variant="ghost" onClick={() => setIsNewUserOpen(false)}>{t('cancel')}</Button>
                <Button className="bg-premium-gradient px-8 border-none font-bold h-11 shadow-lg shadow-primary/20">إتمام العملية</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1 group">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
          <input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-12 pr-10 pl-4 bg-card border border-border/50 rounded-md text-sm focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none shadow-sm"
            placeholder={t('search_placeholder')}
          />
        </div>
        <Button variant="outline" className="h-12 w-12 p-0 border-border/50 bg-card">
          <Filter className="w-5 h-5 text-muted-foreground" />
        </Button>
      </div>

      {/* Data Table */}
      <div className="bg-card rounded-md border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="w-[300px] font-black uppercase text-[10px] tracking-widest">{t('customer')}</TableHead>
              <TableHead className="font-black uppercase text-[10px] tracking-widest">{t('departments')}</TableHead>
              <TableHead className="font-black uppercase text-[10px] tracking-widest">{t('roles')}</TableHead>
              <TableHead className="font-black uppercase text-[10px] tracking-widest">{t('status')}</TableHead>
              <TableHead className="text-left font-black uppercase text-[10px] tracking-widest">إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockUsers.map((user) => (
              <TableRow key={user.id} className="hover:bg-muted/10 transition-colors border-b-border/30">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 rounded-md border-2 border-primary/5 shadow-sm">
                      <AvatarImage src={user.img} />
                      <AvatarFallback className="bg-premium-gradient text-white text-[12px] font-black">
                        {user.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-foreground">{user.name}</span>
                      <span className="text-[10px] text-muted-foreground font-medium ltr text-right opacity-70">{user.email}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground bg-muted/30 w-fit px-2 py-1 rounded">
                    <Building2 className="w-3.5 h-3.5" />
                    {t(user.dept as any)}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-[9px] font-black bg-slate-50 border-slate-200 text-primary uppercase">
                    {t(user.role as any)}
                  </Badge>
                </TableCell>
                <TableCell>
                  {user.status === 'active' ? (
                    <div className="flex items-center gap-1.5 text-green-600 text-[10px] font-black">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-600 animate-pulse" />
                      مفعّل
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-muted-foreground text-[10px] font-black">
                      <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground" />
                      معطل
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-left">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-9 w-9 rounded-md hover:bg-muted">
                        <MoreVertical className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 rounded-md border-primary/5 shadow-xl">
                      <DropdownMenuItem className="gap-2 text-xs font-bold py-2.5">
                        <Edit className="w-4 h-4 text-blue-500" /> تعديل البيانات
                      </DropdownMenuItem>
                      <DropdownMenuItem className="gap-2 text-xs font-bold py-2.5">
                        <Key className="w-4 h-4 text-orange-500" /> تغيير الصلاحيات
                      </DropdownMenuItem>
                      <DropdownMenuItem className="gap-2 text-xs font-bold py-2.5 text-destructive">
                        <Trash2 className="w-4 h-4" /> حذف الحساب
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
