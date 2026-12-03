
'use client';

import { useState, useMemo } from 'react';
import { 
  UserCheck, 
  Plus, 
  Search, 
  RotateCcw, 
  Download, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Mail, 
  Phone, 
  Loader2, 
  Key,
  Calendar,
  Filter,
  ChevronLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { useERP } from '@/context/erp-context';
import { useFirestore, useCollection, useMemoFirebase, deleteDocumentNonBlocking, useAuth } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import { sendPasswordResetEmail } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { AddUserModal } from './_components/add-user-modal';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from 'date-fns';

export default function UsersManagement() {
  const { t, lang, getDeptName } = useERP();
  const firestore = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();
  const isRtl = lang === 'ar';

  const [isNewUserOpen, setIsNewUserOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Delete State
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<any>(null);

  // Fetch staff based on the simplified roles
  const staffQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'users'), 
      where('role', 'in', ['ADMIN', 'MANAGER', 'EMPLOYEE'])
    );
  }, [firestore]);

  const { data: staff, isLoading } = useCollection(staffQuery);

  const filteredStaff = useMemo(() => {
    if (!staff) return [];
    return staff.filter(u => {
      // Hide developers from standard table view
      if (u.isDeveloper || u.email === 'pr.mahmoud.20@gmail.com') return false;

      const searchLower = search.toLowerCase();
      const matchesSearch = 
        u.name?.toLowerCase().includes(searchLower) || 
        u.email?.toLowerCase().includes(searchLower) ||
        u.phone?.includes(search);
      
      const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
      const matchesRole = roleFilter === 'all' || u.role?.toLowerCase() === roleFilter.toLowerCase();
      
      const itemDate = u.createdAt?.toDate();
      const matchesDateFrom = !dateFrom || (itemDate && itemDate >= new Date(dateFrom));
      const matchesDateTo = !dateTo || (itemDate && itemDate <= new Date(dateTo));
      
      return matchesSearch && matchesStatus && matchesRole && matchesDateFrom && matchesDateTo;
    });
  }, [staff, search, statusFilter, roleFilter, dateFrom, dateTo]);

  const handleEdit = (user: any) => {
    setEditingUser(user);
    setIsNewUserOpen(true);
  };

  const confirmDelete = (user: any) => {
    setUserToDelete(user);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = () => {
    if (!userToDelete || !firestore) return;
    
    const docRef = doc(firestore, 'users', userToDelete.id);
    deleteDocumentNonBlocking(docRef);
    
    toast({
      variant: "success",
      title: isRtl ? "تم الحذف" : "Deleted",
      description: isRtl ? `تمت إزالة سجل الموظف "${userToDelete.name}" بنجاح.` : `Staff record for "${userToDelete.name}" removed successfully.`,
    });

    setIsDeleteDialogOpen(false);
    setUserToDelete(null);
  };

  const handleResetPassword = async (email: string) => {
    if (!auth || !email) return;
    auth.languageCode = lang; 

    try {
      await sendPasswordResetEmail(auth, email);
      toast({
        variant: "success",
        title: isRtl ? "تم إرسال الرابط" : "Link Sent",
        description: isRtl 
          ? `تم إرسال بريد إعادة التعيين الرسمي إلى: ${email}` 
          : `Password reset email sent to: ${email}`,
      });
    } catch (err: any) {
      console.error("Auth Email Error:", err);
      toast({
        variant: "destructive",
        title: isRtl ? "فشل الإرسال" : "Send Failed",
        description: isRtl 
          ? "حدث خطأ أثناء محاولة إرسال البريد." 
          : "An error occurred while sending the email.",
      });
    }
  };

  const handleExport = () => {
    if (filteredStaff.length === 0) return;
    const headers = isRtl ? "الاسم,البريد,الهاتف,الرتبة,الحالة,تاريخ الانضمام\n" : "Name,Email,Phone,Role,Status,Joined At\n";
    const rows = filteredStaff.map(u => {
      const joinedAt = u.createdAt ? format(u.createdAt.toDate(), 'yyyy-MM-dd') : '---';
      return `"${u.name}","${u.email}","${u.phone}","${u.role}","${u.status}","${joinedAt}"`;
    }).join("\n");
    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `staff_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  const handleReset = () => {
    setSearch('');
    setStatusFilter('all');
    setRoleFilter('all');
    setDateFrom('');
    setDateTo('');
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-4 opacity-50">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
      <p className="text-xs font-bold uppercase tracking-widest">{t('loading')}</p>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-4 animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* 1. Fixed Header Section */}
      <div className="shrink-0 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
              <UserCheck className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">{t('staff_team')}</h1>
              <p className="text-muted-foreground text-xs font-medium">{t('add_user_desc')}</p>
            </div>
          </div>

          <Button 
            onClick={() => { setEditingUser(null); setIsNewUserOpen(true); }} 
            className="h-11 px-6 rounded-md bg-premium-gradient border-none font-black shadow-lg shadow-primary/20 gap-2 text-white hover:scale-[1.02] transition-transform"
          >
             <Plus className="w-4 h-4" /> {t('add_user')}
          </Button>
        </div>

        {/* Filters Bar */}
        <div className="bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-md border border-border shadow-sm flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[250px] group">
            <Search className={cn(
              "absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary",
              isRtl ? "right-3" : "left-3"
            )} />
            <Input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={cn(
                "h-10 bg-background border-border/50 focus:ring-4 focus:ring-primary/5 rounded-md text-sm font-bold placeholder:text-muted-foreground/40 transition-all",
                isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
              )} 
              placeholder={t('search_placeholder')} 
            />
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
                <Calendar className="w-3.5 h-3.5 text-primary" /> {t('period')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</label>
                  <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full h-9 px-2 rounded-md border border-border bg-background text-xs font-bold outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</label>
                  <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full h-9 px-2 rounded-md border border-border bg-background text-xs font-bold outline-none" />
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
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('status')}</label>
                  <Select value={statusFilter} onValueChange={setStatusFilter} dir={isRtl ? 'rtl' : 'ltr'}>
                    <SelectTrigger className="h-9 font-bold text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="font-bold">
                      <SelectItem value="all">{t('all_statuses')}</SelectItem>
                      <SelectItem value="active">{t('active')}</SelectItem>
                      <SelectItem value="inactive">{t('status_closed')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('roles')}</label>
                  <Select value={roleFilter} onValueChange={setRoleFilter} dir={isRtl ? 'rtl' : 'ltr'}>
                    <SelectTrigger className="h-9 font-bold text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="font-bold">
                      <SelectItem value="all">{t('all')}</SelectItem>
                      <SelectItem value="admin">{t('admin')}</SelectItem>
                      <SelectItem value="manager">{t('manager')}</SelectItem>
                      <SelectItem value="employee">{t('employee')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button variant="outline" onClick={handleExport} className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
            <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
          </Button>

          <Button 
            variant="ghost" 
            size="icon" 
            className="h-10 w-10 text-muted-foreground hover:text-destructive rounded-md" 
            onClick={handleReset}
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* 2. Scrollable Table Container */}
      <Card className="flex-1 border-none shadow-sm overflow-hidden bg-card rounded-md transition-colors flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
          <Table className="relative border-separate border-spacing-0 w-full">
            <TableHeader className="sticky top-0 z-40 bg-muted">
              <TableRow className="hover:bg-transparent">
                <TableHead className={cn("sticky top-0 z-40 bg-muted border-b h-14 font-black uppercase text-[10px] tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>
                  {t('staff_member')}
                </TableHead>
                <TableHead className={cn("sticky top-0 z-40 bg-muted border-b h-14 font-black uppercase text-[10px] tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>
                  {t('departments')}
                </TableHead>
                <TableHead className={cn("sticky top-0 z-40 bg-muted border-b h-14 font-black uppercase text-[10px] tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>
                  {t('roles')}
                </TableHead>
                <TableHead className={cn("sticky top-0 z-40 bg-muted border-b h-14 font-black uppercase text-[10px] tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>
                  {t('status')}
                </TableHead>
                <TableHead className="sticky top-0 z-40 bg-muted border-b h-14 text-center font-black uppercase text-[10px] tracking-widest w-24 shadow-[0_1px_0_rgba(0,0,0,0.05)]">
                  {t('actions')}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="bg-card">
              {filteredStaff.length > 0 ? filteredStaff.map((user) => (
                <TableRow key={user.id} className="hover:bg-primary/[0.02] transition-colors border-b-border/30 h-16">
                  <TableCell className="border-b border-border/30">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 rounded-md shadow-sm border border-border/50">
                        <AvatarImage src={user.photoURL || undefined} className="object-cover" />
                        <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">{user.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-black text-foreground truncate">{user.name}</span>
                        <span className="text-[9px] text-muted-foreground ltr flex items-center gap-1 opacity-70 truncate">
                          <Mail className="w-2.5 h-2.5" /> {user.email}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="border-b border-border/30">
                    <Badge variant="outline" className="text-[9px] font-bold border-none bg-muted/40 text-muted-foreground px-2 py-1 uppercase whitespace-nowrap">
                      {getDeptName(user.department) || '---'}
                    </Badge>
                  </TableCell>
                  <TableCell className="border-b border-border/30">
                    <Badge className="text-[9px] font-black bg-primary/10 text-primary border-none uppercase px-2 py-1 whitespace-nowrap">
                      {t(user.role?.toLowerCase() as any) || user.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="border-b border-border/30">
                    <div className="flex items-center gap-1.5 whitespace-nowrap">
                      <div className={cn("w-1.5 h-1.5 rounded-full", user.status !== 'inactive' ? "bg-green-500 animate-pulse" : "bg-slate-300")} />
                      <span className="text-[10px] font-black">{user.status !== 'inactive' ? t('active') : t('status_closed')}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center border-b border-border/30">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md hover:bg-muted"><MoreVertical className="w-4 h-4 text-muted-foreground" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-64 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5">
                         <DropdownMenuItem onClick={() => handleEdit(user)} className="gap-2 text-xs py-3 cursor-pointer rounded-lg hover:bg-primary/5">
                            <Edit className="w-4 h-4 text-blue-500" /> {t('edit')}
                         </DropdownMenuItem>
                         <DropdownMenuItem onClick={() => handleResetPassword(user.email)} className="gap-2 text-xs py-3 cursor-pointer rounded-lg hover:bg-primary/5">
                            <Key className="w-4 h-4 text-orange-500" /> {t('reset_pass_link')}
                         </DropdownMenuItem>
                         <div className="h-px bg-muted my-1" />
                         <DropdownMenuItem onClick={() => confirmDelete(user)} className="gap-2 text-xs py-3 cursor-pointer rounded-lg text-destructive hover:bg-destructive/5 font-bold">
                            <Trash2 className="w-4 h-4" /> {t('delete')}
                         </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center text-muted-foreground italic opacity-50 font-bold">
                     <div className="flex flex-col items-center gap-3">
                        <UserCheck className="w-10 h-10 opacity-20" />
                        <span>{isRtl ? 'لا يوجد موظفون متاحون...' : 'No staff members available...'}</span>
                     </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      <AddUserModal 
        isOpen={isNewUserOpen} 
        setIsOpen={setIsNewUserOpen} 
        userToEdit={editingUser}
      />

      {/* AlertDialog for Deletion */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent 
          className="max-w-[280px] rounded-xl border-none border-t-4 border-red-600 shadow-2xl p-6 flex flex-col items-center text-center bg-card backdrop-blur-xl animate-in fade-in zoom-in-95 duration-300" 
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-600 to-red-950 flex items-center justify-center shadow-xl shadow-red-900/10 mb-4 animate-in zoom-in duration-500">
            <Trash2 className="w-6 h-6 text-white" />
          </div>

          <AlertDialogHeader className="space-y-1.5 mb-6 flex flex-col items-center">
            <AlertDialogTitle className="text-base font-black leading-tight text-foreground text-center">
              {t('delete_confirm_title')}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[11px] font-bold leading-relaxed text-muted-foreground/70 px-1 text-center">
              {t('delete_confirm_desc')}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="w-full grid grid-cols-2 gap-3 mt-1">
            <AlertDialogCancel className="h-10 rounded-md font-bold text-xs border-none bg-muted hover:bg-muted/80 text-foreground transition-all">
              {t('cancel')}
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete} 
              className="h-10 bg-gradient-to-br from-red-600 to-red-950 text-white hover:opacity-90 rounded-md font-black text-xs shadow-lg shadow-red-900/10 border-none transition-all active:scale-95"
            >
              {t('delete_btn')}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
