'use client';

import { useState, useEffect, useMemo } from 'react';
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
  Phone,
  RotateCcw,
  Calendar,
  ChevronDown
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from '@/lib/utils';

const mockUsers = [
  { id: '1', name: 'أحمد المطور', email: 'admin@bindowal.com', phone: '777111222', role: 'top_management', dept: 'it', status: 'active', joined: '2023-01-10' },
  { id: '2', name: 'سارة محمد', email: 'sarah.m@bindowal.com', phone: '777333444', role: 'manager', dept: 'customer_service', status: 'active', joined: '2023-03-15' },
  { id: '3', name: 'عمر المختار', email: 'omar.k@bindowal.com', phone: '777555666', role: 'employee', dept: 'transfers', status: 'inactive', joined: '2024-01-20' },
];

const featureList = [
  { id: 'complaints', labelKey: 'complaints_box' },
  { id: 'users', labelKey: 'staff_team' },
  { id: 'ai', labelKey: 'knowledge_base' },
  { id: 'settings', labelKey: 'system_admin' },
  { id: 'reports', labelKey: 'reports' }
];

const departmentsList = [
  'it', 'customer_service', 'finance', 'accounts', 'app', 'wallets', 'transfers', 'cards', 
  'financing', 'security', 'branches', 'hr', 'agents', 'call_center', 'compliance'
];

const rolesList = ['top_management', 'manager', 'employee'];

export default function UsersManagement() {
  const { t, lang } = useERP();
  const [mounted, setMounted] = useState(false);
  
  // Filter States
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  
  const [isNewUserOpen, setIsNewUserOpen] = useState(false);

  // New User Form States
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [deptSearch, setDeptSearch] = useState('');
  const [roleSearch, setRoleSearch] = useState('');
  const [isDeptPopoverOpen, setIsDeptPopoverOpen] = useState(false);
  const [isRolePopoverOpen, setIsRolePopoverOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredUsers = useMemo(() => {
    return mockUsers.filter(u => {
      const matchesSearch = u.name.includes(search) || u.email.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      
      const userDate = new Date(u.joined);
      const matchesDateFrom = !dateFrom || userDate >= new Date(dateFrom);
      const matchesDateTo = !dateTo || userDate <= new Date(dateTo);

      return matchesSearch && matchesStatus && matchesRole && matchesDateFrom && matchesDateTo;
    });
  }, [search, statusFilter, roleFilter, dateFrom, dateTo]);

  const filteredDepts = useMemo(() => {
    return departmentsList.filter(d => t(d as any).includes(deptSearch));
  }, [deptSearch, t]);

  const filteredRoles = useMemo(() => {
    return rolesList.filter(r => t(r as any).includes(roleSearch));
  }, [roleSearch, t]);

  const handleExport = () => {
    const headers = "Name,Email,Role,Department,Status,JoinedDate\n";
    const rows = filteredUsers.map(u => 
      `"${u.name}",${u.email},${u.role},${u.dept},${u.status},${u.joined}`
    ).join("\n");
    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `staff_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    setSearch('');
    setStatusFilter('all');
    setRoleFilter('all');
    setDateFrom('');
    setDateTo('');
  };

  if (!mounted) return null;

  const isRtl = lang === 'ar';

  return (
    <div className="space-y-3 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
            <UserCheck className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('staff_team')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{t('add_user_desc')}</p>
          </div>
        </div>

        <Button onClick={() => setIsNewUserOpen(true)} className="h-11 px-6 rounded-md bg-premium-gradient border-none font-bold shadow-lg shadow-primary/20 gap-2 text-white">
           <Plus className="w-4 h-4" /> {t('add_user')}
        </Button>
      </div>

      <div className="bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-md border border-border shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          
          <div className="relative flex-1 min-w-[250px] group">
            <Search className={cn(
              "absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary",
              isRtl ? "right-3" : "left-3"
            )} />
            <Input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={cn(
                "h-10 bg-background border-border/50 focus:ring-4 focus:ring-primary/5 rounded-md text-xs font-bold placeholder:text-muted-foreground/40 transition-all",
                isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
              )} 
              placeholder={t('search_placeholder')} 
            />
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
                <Calendar className="w-3.5 h-3.5 text-primary" /> {t('period')}
                {(dateFrom || dateTo) && <span className="w-4 h-4 flex items-center justify-center bg-primary text-white text-[8px] rounded-full font-black">!</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</label>
                  <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full h-9 px-2 rounded-md border text-xs font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</label>
                  <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full h-9 px-2 rounded-md border text-xs font-bold" />
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
                <Filter className="w-3.5 h-3.5 text-primary" /> {t('filters')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground">{t('account_status')}</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full h-9 justify-between font-bold text-xs">
                        {statusFilter === 'all' ? t('all_statuses') : t(statusFilter as any)}
                        <ChevronDown className="w-3 h-3 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-1 shadow-xl rounded-lg">
                       <button onClick={() => setStatusFilter('all')} className="w-full text-right px-3 py-2 text-xs font-bold hover:bg-muted rounded-md transition-colors">{t('all_statuses')}</button>
                       <button onClick={() => setStatusFilter('active')} className="w-full text-right px-3 py-2 text-xs font-bold hover:bg-muted rounded-md transition-colors">{t('active')}</button>
                       <button onClick={() => setStatusFilter('inactive')} className="w-full text-right px-3 py-2 text-xs font-bold hover:bg-muted rounded-md transition-colors">{t('banned_status')}</button>
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground">{t('roles')}</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full h-9 justify-between font-bold text-xs">
                        {roleFilter === 'all' ? t('all_priorities') : t(roleFilter as any)}
                        <ChevronDown className="w-3 h-3 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-1 shadow-xl rounded-lg">
                       <button onClick={() => setRoleFilter('all')} className="w-full text-right px-3 py-2 text-xs font-bold hover:bg-muted rounded-md transition-colors">{t('all_priorities')}</button>
                       {rolesList.map(r => (
                         <button key={r} onClick={() => setRoleFilter(r)} className="w-full text-right px-3 py-2 text-xs font-bold hover:bg-muted rounded-md transition-colors">{t(r as any)}</button>
                       ))}
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </PopoverContent>
          </Popover>
          
          <Button variant="outline" onClick={handleExport} className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm">
            <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
          </Button>

          <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive rounded-md" onClick={handleReset}>
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="bg-card rounded-md border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="h-14">
              <TableHead className={cn("font-black uppercase text-[10px] tracking-widest", isRtl ? "text-right" : "text-left")}>{t('customer')}</TableHead>
              <TableHead className={cn("font-black uppercase text-[10px] tracking-widest", isRtl ? "text-right" : "text-left")}>{t('departments')}</TableHead>
              <TableHead className={cn("font-black uppercase text-[10px] tracking-widest", isRtl ? "text-right" : "text-left")}>{t('roles')}</TableHead>
              <TableHead className={cn("font-black uppercase text-[10px] tracking-widest", isRtl ? "text-right" : "text-left")}>{t('status')}</TableHead>
              <TableHead className="text-center font-black uppercase text-[10px] tracking-widest">{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.length > 0 ? filteredUsers.map((user) => (
              <TableRow key={user.id} className="hover:bg-muted/10 transition-colors border-b-border/30 h-16">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 rounded-md">
                      <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-xs font-black">{user.name}</span>
                      <span className="text-[9px] text-muted-foreground ltr flex items-center gap-1 opacity-70"><Mail className="w-2.5 h-2.5" /> {user.email}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-[9px] font-bold border-none bg-muted/40 text-muted-foreground px-2 py-1">
                    {t(user.dept as any)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className="text-[9px] font-black bg-primary/10 text-primary border-none uppercase px-2 py-1">
                    {t(user.role as any)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <div className={cn("w-1.5 h-1.5 rounded-full", user.status === 'active' ? "bg-green-500 animate-pulse" : "bg-slate-300")} />
                    <span className="text-[10px] font-black">{user.status === 'active' ? t('active') : t('banned_status')}</span>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md"><MoreVertical className="w-4 h-4 text-muted-foreground" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-56 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5">
                       <DropdownMenuItem className="gap-2 text-xs py-3 cursor-pointer rounded-lg hover:bg-primary/5">
                          <Edit className="w-4 h-4 text-blue-500" /> {t('edit')}
                       </DropdownMenuItem>
                       <DropdownMenuItem className="gap-2 text-xs py-3 cursor-pointer rounded-lg hover:bg-primary/5">
                          <Key className="w-4 h-4 text-orange-500" /> {t('reset_pass_link')}
                       </DropdownMenuItem>
                       <div className="h-px bg-muted my-1" />
                       <DropdownMenuItem className="gap-2 text-xs py-3 cursor-pointer rounded-lg text-destructive hover:bg-destructive/5">
                          <Trash2 className="w-4 h-4" /> {t('delete')}
                       </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground italic opacity-50 font-bold">
                   {lang === 'ar' ? 'لا يوجد نتائج مطابقة للبحث...' : 'No matching results found...'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add User Dialog */}
      <Dialog open={isNewUserOpen} onOpenChange={setIsNewUserOpen}>
        <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto p-0 border-none shadow-2xl rounded-xl">
          <div className="bg-premium-gradient p-8 text-white relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
            <DialogHeader className="relative z-10">
               <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20">
                    <UserCheck className="w-8 h-8 text-white" />
                  </div>
                  <div className={cn(isRtl ? "text-right" : "text-left")}>
                    <DialogTitle className="text-2xl font-black">{t('add_user')}</DialogTitle>
                    <DialogDescription className="text-white/70 font-medium">{t('add_user_desc')}</DialogDescription>
                  </div>
               </div>
            </DialogHeader>
          </div>
          
          <div className="p-8 space-y-8" dir={isRtl ? 'rtl' : 'ltr'}>
             <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* Profile Photo */}
                <div className="md:col-span-3 flex flex-col items-center gap-4">
                   <div className="relative group cursor-pointer">
                      <Avatar className="w-32 h-32 rounded-2xl border-4 border-muted shadow-sm hover:brightness-90 transition-all">
                        <AvatarFallback className="bg-muted text-muted-foreground"><User className="w-12 h-12" /></AvatarFallback>
                      </Avatar>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 rounded-2xl">
                         <Camera className="w-8 h-8 text-white" />
                      </div>
                   </div>
                   <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{t('profile_photo')}</span>
                </div>

                {/* Form Fields Organized In Rows */}
                <div className="md:col-span-9 space-y-6">
                   {/* Row 1: Name and Email */}
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                           <User className="w-3.5 h-3.5 text-primary" /> {t('full_name')}
                         </Label>
                         <Input 
                           value={newUserName}
                           onChange={e => setNewUserName(e.target.value)}
                           placeholder={t('full_name')} 
                           className="h-12 rounded-lg font-bold bg-muted/30 border-primary/5" 
                         />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                           <Mail className="w-3.5 h-3.5 text-primary" /> {t('email')}
                         </Label>
                         <Input 
                           type="email" 
                           value={newUserEmail}
                           onChange={e => setNewUserEmail(e.target.value)}
                           placeholder="example@bindowal.com" 
                           className="h-12 rounded-lg font-bold ltr text-left bg-muted/30 border-primary/5" 
                         />
                      </div>
                   </div>

                   {/* Row 2: Phone, Dept, and Role Side by Side */}
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                         <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                           <Phone className="w-3.5 h-3.5 text-primary" /> {t('phone')}
                         </Label>
                         <Input 
                           type="tel" 
                           value={newUserPhone}
                           onChange={e => setNewUserPhone(e.target.value)}
                           placeholder="7XXXXXXXX" 
                           className="h-12 rounded-lg font-bold ltr text-left bg-muted/30 border-primary/5" 
                         />
                      </div>
                      
                      <div className="space-y-2">
                         <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                           <Building2 className="w-3.5 h-3.5 text-primary" /> {t('departments')}
                         </Label>
                         <Popover open={isDeptPopoverOpen} onOpenChange={setIsDeptPopoverOpen}>
                           <PopoverTrigger asChild>
                             <Button variant="outline" className="w-full h-12 justify-between font-bold text-xs rounded-lg bg-muted/30 border-primary/5">
                               {selectedDept ? t(selectedDept as any) : t('select_dept')}
                               <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                             </Button>
                           </PopoverTrigger>
                           <PopoverContent className="w-[300px] p-0 shadow-2xl rounded-xl" align="start">
                             <div className="p-2 border-b bg-muted/10">
                               <div className="relative">
                                 <Search className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                                 <Input 
                                   className="h-8 pr-7 text-[11px] font-bold" 
                                   placeholder={t('search_placeholder')} 
                                   value={deptSearch}
                                   onChange={e => setDeptSearch(e.target.value)}
                                 />
                               </div>
                             </div>
                             <div className="max-h-60 overflow-y-auto py-1">
                               {filteredDepts.map(dept => (
                                 <button 
                                   key={dept} 
                                   className={cn(
                                     "w-full text-right px-3 py-2 text-[11px] font-bold hover:bg-primary/5 transition-colors",
                                     selectedDept === dept ? "bg-primary/5 text-primary" : "text-foreground"
                                   )} 
                                   onClick={() => { setSelectedDept(dept); setIsDeptPopoverOpen(false); }}
                                 >
                                   {t(dept as any)}
                                 </button>
                               ))}
                             </div>
                           </PopoverContent>
                         </Popover>
                      </div>

                      <div className="space-y-2">
                         <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                           <ShieldCheck className="w-3.5 h-3.5 text-primary" /> {t('roles')}
                         </Label>
                         <Popover open={isRolePopoverOpen} onOpenChange={setIsRolePopoverOpen}>
                           <PopoverTrigger asChild>
                             <Button variant="outline" className="w-full h-12 justify-between font-bold text-xs rounded-lg bg-muted/30 border-primary/5">
                               {selectedRole ? t(selectedRole as any) : t('select_role')}
                               <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                             </Button>
                           </PopoverTrigger>
                           <PopoverContent className="w-[300px] p-0 shadow-2xl rounded-xl" align="start">
                             <div className="p-2 border-b bg-muted/10">
                               <div className="relative">
                                 <Search className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                                 <Input 
                                   className="h-8 pr-7 text-[11px] font-bold" 
                                   placeholder={t('search_placeholder')} 
                                   value={roleSearch}
                                   onChange={e => setRoleSearch(e.target.value)}
                                 />
                               </div>
                             </div>
                             <div className="max-h-60 overflow-y-auto py-1">
                               {filteredRoles.map(role => (
                                 <button 
                                   key={role} 
                                   className={cn(
                                     "w-full text-right px-3 py-2 text-[11px] font-bold hover:bg-primary/5 transition-colors",
                                     selectedRole === role ? "bg-primary/5 text-primary" : "text-foreground"
                                   )} 
                                   onClick={() => { setSelectedRole(role); setIsRolePopoverOpen(false); }}
                                 >
                                   {t(role as any)}
                                 </button>
                               ))}
                             </div>
                           </PopoverContent>
                         </Popover>
                      </div>
                   </div>
                </div>
             </div>

             {/* Permission Matrix */}
             <div className="space-y-4 pt-6 border-t">
                <div className="flex items-center justify-between">
                   <Label className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                      <Shield className="w-5 h-5" /> {t('permission_matrix')}
                   </Label>
                   <Badge variant="outline" className="text-[10px] font-black border-primary/20 text-primary">{t('full_control')}</Badge>
                </div>
                
                <div className="bg-muted/30 rounded-xl border overflow-hidden">
                   <Table>
                      <TableHeader className="bg-muted/50">
                        <TableRow className="h-12">
                          <TableHead className={cn("font-black text-[11px] uppercase", isRtl ? "text-right" : "text-left")}>{t('feature_interface')}</TableHead>
                          <TableHead className="text-center font-black text-[11px] uppercase">{t('view')}</TableHead>
                          <TableHead className="text-center font-black text-[11px] uppercase">{t('create')}</TableHead>
                          <TableHead className="text-center font-black text-[11px] uppercase">{t('update')}</TableHead>
                          <TableHead className="text-center font-black text-[11px] uppercase">{t('delete')}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {featureList.map((f) => (
                          <TableRow key={f.id} className="hover:bg-white border-b last:border-0 h-12">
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
             <Button variant="ghost" onClick={() => setIsNewUserOpen(false)} className="h-12 px-8 font-black text-xs">{t('cancel')}</Button>
             <Button className="h-12 px-12 bg-premium-gradient border-none font-black text-xs shadow-lg shadow-primary/20 text-white">{t('save_and_complete')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
