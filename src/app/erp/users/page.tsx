'use client';

import { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  User, 
  Mail, 
  Shield, 
  Building2,
  Edit,
  Trash2,
  Download,
  Filter,
  UserCheck,
  Key,
  Lock,
  Camera,
  ShieldCheck,
  Eye,
  Check,
  Phone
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
import { cn } from '@/lib/utils';

const mockUsers = [
  { id: '1', name: 'أحمد المطور', email: 'admin@bindowal.com', phone: '777111222', role: 'top_management', dept: 'it', status: 'active', img: '' },
  { id: '2', name: 'سارة محمد', email: 'sarah.m@bindowal.com', phone: '777333444', role: 'manager', dept: 'customer_service', status: 'active', img: '' },
  { id: '3', name: 'عمر المختار', email: 'omar.k@bindowal.com', phone: '777555666', role: 'employee', dept: 'transfers', status: 'inactive', img: '' },
];

const featureList = [
  { id: 'complaints', labelKey: 'complaints' },
  { id: 'users', labelKey: 'users' },
  { id: 'ai', labelKey: 'ai_assistant' },
  { id: 'settings', labelKey: 'settings' },
  { id: 'reports', labelKey: 'reports' }
];

export default function UsersManagement() {
  const { t, lang } = useERP();
  const [search, setSearch] = useState('');
  const [isNewUserOpen, setIsNewUserOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const departmentsList = [
    'accounts', 'app', 'wallets', 'transfers', 'cards', 'branches', 
    'hr', 'financing', 'finance', 'security', 'agents', 'call_center', 'compliance', 'it'
  ];

  const rolesList = ['top_management', 'manager', 'employee'];

  if (!mounted) return null;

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
            <p className="text-muted-foreground text-xs font-medium">{lang === 'ar' ? 'إدارة حسابات الموظفين وصلاحيات الوصول للنظام' : 'Manage employee accounts and system access permissions'}</p>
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
            <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto p-0 border-none shadow-2xl rounded-xl">
              <div className="bg-premium-gradient p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                <DialogHeader className="relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20">
                      <UserCheck className="w-8 h-8 text-white" />
                    </div>
                    <div className={cn("text-right", lang === 'en' && "text-left")}>
                      <DialogTitle className="text-2xl font-black">{t('add_user')}</DialogTitle>
                      <DialogDescription className="text-white/70 font-medium">{t('add_user_desc')}</DialogDescription>
                    </div>
                  </div>
                </DialogHeader>
              </div>
              
              <div className="p-8 space-y-8" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                  {/* Photo Column */}
                  <div className="md:col-span-3 flex flex-col items-center gap-4">
                    <div className="relative group cursor-pointer">
                      <Avatar className="w-32 h-32 rounded-2xl border-4 border-muted shadow-sm group-hover:brightness-90 transition-all">
                        <AvatarFallback className="bg-muted text-muted-foreground">
                          <User className="w-12 h-12" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 rounded-2xl">
                        <Camera className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{t('profile_photo')}</span>
                  </div>

                  {/* Fields Column */}
                  <div className="md:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2 px-1">
                        <User className="w-3.5 h-3.5 text-primary" /> {t('full_name')}
                      </Label>
                      <Input placeholder={lang === 'ar' ? "الاسم الكامل" : "Full Name"} className="h-12 rounded-lg font-bold" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2 px-1">
                        <Mail className="w-3.5 h-3.5 text-primary" /> {t('email')}
                      </Label>
                      <Input type="email" placeholder="example@bindowal.com" className="h-12 rounded-lg font-bold ltr text-left" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2 px-1">
                        <Phone className="w-3.5 h-3.5 text-primary" /> {t('phone')}
                      </Label>
                      <Input placeholder="7XXXXXXXX" className="h-12 rounded-lg font-bold ltr text-left" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2 px-1">
                        <Lock className="w-3.5 h-3.5 text-primary" /> {t('password')}
                      </Label>
                      <Input type="password" placeholder="••••••••" className="h-12 rounded-lg font-bold ltr text-left" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2 px-1">
                        <Building2 className="w-3.5 h-3.5 text-primary" /> {t('departments')}
                      </Label>
                      <Select dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                        <SelectTrigger className="h-12 rounded-lg font-bold">
                          <SelectValue placeholder={t('select_dept')} />
                        </SelectTrigger>
                        <SelectContent className="max-h-60 overflow-y-auto">
                          {departmentsList.map(dept => (
                            <SelectItem key={dept} value={dept} className="font-bold">{t(dept as any)}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2 px-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-primary" /> {t('roles')}
                      </Label>
                      <Select dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                        <SelectTrigger className="h-12 rounded-lg font-bold">
                          <SelectValue placeholder={t('select_role')} />
                        </SelectTrigger>
                        <SelectContent className="max-h-60 overflow-y-auto">
                          {rolesList.map(role => (
                            <SelectItem key={role} value={role} className="font-bold">{t(role as any)}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Section 2: Permissions Matrix */}
                <div className="space-y-4 pt-6 border-t">
                  <div className="flex items-center justify-between px-1">
                    <Label className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                      <Shield className="w-5 h-5" /> {t('permission_matrix')}
                    </Label>
                    <Badge variant="outline" className="text-[10px] font-black border-primary/20 text-primary">{t('full_control')}</Badge>
                  </div>
                  
                  <div className="bg-muted/30 rounded-xl border overflow-hidden shadow-sm">
                    <Table>
                      <TableHeader className="bg-muted/50 border-b">
                        <TableRow className="hover:bg-transparent h-14">
                          <TableHead className={cn("font-black text-[11px] uppercase tracking-wider", lang === 'ar' ? "text-right" : "text-left")}>{t('feature_interface')}</TableHead>
                          <TableHead className="text-center font-black text-[11px] uppercase tracking-wider">
                            <div className="flex items-center justify-center gap-1.5"><Eye className="w-3.5 h-3.5" /> {t('view')}</div>
                          </TableHead>
                          <TableHead className="text-center font-black text-[11px] uppercase tracking-wider">
                            <div className="flex items-center justify-center gap-1.5"><Plus className="w-3.5 h-3.5" /> {t('create')}</div>
                          </TableHead>
                          <TableHead className="text-center font-black text-[11px] uppercase tracking-wider">
                            <div className="flex items-center justify-center gap-1.5"><Edit className="w-3.5 h-3.5" /> {t('update')}</div>
                          </TableHead>
                          <TableHead className="text-center font-black text-[11px] uppercase tracking-wider">
                            <div className="flex items-center justify-center gap-1.5"><Trash2 className="w-3.5 h-3.5" /> {t('delete')}</div>
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {featureList.map((f) => (
                          <TableRow key={f.id} className="hover:bg-white transition-colors border-b">
                            <TableCell className="font-bold text-xs">{t(f.labelKey as any)}</TableCell>
                            <TableCell className="text-center"><Checkbox className="rounded-sm border-primary/20" /></TableCell>
                            <TableCell className="text-center"><Checkbox className="rounded-sm border-primary/20" /></TableCell>
                            <TableCell className="text-center"><Checkbox className="rounded-sm border-primary/20" /></TableCell>
                            <TableCell className="text-center"><Checkbox className="rounded-sm border-primary/20" /></TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </div>

              <DialogFooter className="p-8 bg-muted/20 border-t gap-3">
                <Button variant="ghost" onClick={() => setIsNewUserOpen(false)} className="h-12 px-8 font-black text-xs hover:bg-white">{t('cancel')}</Button>
                <Button className="h-12 px-12 bg-premium-gradient border-none font-black text-xs shadow-lg shadow-primary/20 flex items-center gap-2 active:scale-[0.98] transition-transform">
                  <Check className="w-4 h-4" /> {t('save_and_complete')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1 group">
          <Search className={cn(
            "absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary",
            lang === 'ar' ? "right-3" : "left-3"
          )} />
          <input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn(
              "w-full h-12 bg-card border border-border/50 rounded-md text-sm focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none shadow-sm",
              lang === 'ar' ? "pr-10 pl-4" : "pl-10 pr-4"
            )}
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
              <TableHead className={cn("w-[350px] font-black uppercase text-[10px] tracking-widest", lang === 'ar' ? "text-right" : "text-left")}>{t('customer')}</TableHead>
              <TableHead className={cn("font-black uppercase text-[10px] tracking-widest", lang === 'ar' ? "text-right" : "text-left")}>{t('departments')}</TableHead>
              <TableHead className={cn("font-black uppercase text-[10px] tracking-widest", lang === 'ar' ? "text-right" : "text-left")}>{t('roles')}</TableHead>
              <TableHead className={cn("font-black uppercase text-[10px] tracking-widest", lang === 'ar' ? "text-right" : "text-left")}>{t('status')}</TableHead>
              <TableHead className={cn("font-black uppercase text-[10px] tracking-widest", lang === 'ar' ? "text-left" : "text-right")}>{t('actions')}</TableHead>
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
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-black text-foreground truncate">{user.name}</span>
                      <div className="flex flex-col gap-0.5 mt-0.5">
                        <span className="text-[10px] text-muted-foreground font-medium ltr text-left opacity-70 truncate">{user.email}</span>
                        <span className="text-[10px] text-primary font-bold ltr text-left flex items-center gap-1">
                          <Phone className="w-2.5 h-2.5 opacity-60" /> {user.phone}
                        </span>
                      </div>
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
                      {lang === 'ar' ? 'مفعّل' : 'Active'}
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-muted-foreground text-[10px] font-black">
                      <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground" />
                      {lang === 'ar' ? 'معطل' : 'Disabled'}
                    </div>
                  )}
                </TableCell>
                <TableCell className={cn(lang === 'ar' ? "text-left" : "text-right")}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-9 w-9 rounded-md hover:bg-muted">
                        <MoreVertical className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 rounded-md border-primary/5 shadow-xl">
                      <DropdownMenuItem className="gap-2 text-xs font-bold py-2.5">
                        <Edit className="w-4 h-4 text-blue-500" /> {lang === 'ar' ? 'تعديل البيانات' : 'Edit Details'}
                      </DropdownMenuItem>
                      <DropdownMenuItem className="gap-2 text-xs font-bold py-2.5">
                        <Key className="w-4 h-4 text-orange-500" /> {lang === 'ar' ? 'تغيير الصلاحيات' : 'Change Permissions'}
                      </DropdownMenuItem>
                      <DropdownMenuItem className="gap-2 text-xs font-bold py-2.5 text-destructive">
                        <Trash2 className="w-4 h-4" /> {lang === 'ar' ? 'حذف الحساب' : 'Delete Account'}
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
