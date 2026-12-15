'use client';

import { useState, useMemo, useEffect } from 'react';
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
  ChevronLeft,
  Check,
  Lock,
  UserX,
  UserPlus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { useERP } from '@/context/erp-context';
import { useFirestore, useCollection, useMemoFirebase, moveToTrash, useAuth, useUser, updateDocumentNonBlocking, logAuditAction } from '@/firebase';
import { collection, query, where, doc, serverTimestamp } from 'firebase/firestore';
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
  const { t, lang, getDeptName, userProfile, isControlCenter, userDept, normalizeDept, allRealDepts } = useERP();
  const { user } = useUser();
  const firestore = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();
  const isRtl = lang === 'ar';

  const [isNewUserOpen, setIsNewUserOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<any>(null);

  const staffQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    return query(
      collection(firestore, 'users'), 
      where('role', 'in', ['ADMIN', 'MANAGER', 'EMPLOYEE'])
    );
  }, [firestore, userProfile]);

  const { data: staff, isLoading } = useCollection(staffQuery);

  const filteredStaff = useMemo(() => {
    if (!staff) return [];
    
    let base = staff.filter(u => {
      // حجب حساب المطور (محمود) وأي حساب يحمل صفة مطور من القائمة
      const developerEmails = ['pr.mahmoud.20@gmail.com'];
      if (u.isDeveloper || developerEmails.includes(u.email)) return false;

      const searchLower = search.toLowerCase();
      const matchesSearch = 
        u.name?.toLowerCase().includes(searchLower) || 
        u.email?.toLowerCase().includes(searchLower) ||
        u.phone?.includes(search);
      
      const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
      const matchesRole = roleFilter === 'all' || u.role?.toLowerCase() === roleFilter.toLowerCase();
      const matchesDept = deptFilter === 'all' || normalizeDept(u.department) === normalizeDept(deptFilter);
      
      const itemDate = u.createdAt?.toDate();
      const matchesDateFrom = !dateFrom || (itemDate && itemDate >= new Date(dateFrom));
      const matchesDateTo = !dateTo || (itemDate && itemDate <= new Date(dateTo));
      
      return matchesSearch && matchesStatus && matchesRole && matchesDept && matchesDateFrom && matchesDateTo;
    });

    if (userProfile?.role === 'MANAGER') {
      base = base.filter(u => normalizeDept(u.department) === normalizeDept(userProfile.department));
    }

    return base;
  }, [staff, search, statusFilter, roleFilter, deptFilter, dateFrom, dateTo, userProfile, normalizeDept]);

  const handleEdit = (user: any) => {
    setEditingUser(user);
    setIsNewUserOpen(true);
  };

  const handleToggleStatus = async (targetUser: any) => {
    if (!firestore || !userProfile || !user) return;
    const newStatus = targetUser.status === 'active' ? 'inactive' : 'active';
    
    try {
      updateDocumentNonBlocking(doc(firestore, 'users', targetUser.id), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });

      logAuditAction(firestore, { uid: user.uid, name: userProfile.name }, 
        newStatus === 'inactive' ? `حظر حساب الموظف: ${targetUser.name}` : `تفعيل حساب الموظف: ${targetUser.name}`,
        'UPDATE_USER_STATUS', targetUser.id, 'medium');

      toast({
        variant: newStatus === 'active' ? "success" : "destructive",
        title: newStatus === 'active' ? t('account_activated_toast') : t('account_banned_toast'),
        description: t('status_updated_desc')
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    }
  };

  const confirmDelete = (user: any) => {
    setUserToDelete(user);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!userToDelete || !firestore || !userProfile) return;
    setIsDeleting(true);
    
    try {
      const docRef = doc(firestore, 'users', userToDelete.id);
      await moveToTrash(firestore, docRef, 'EMPLOYEE', {
        uid: userProfile.uid,
        name: userProfile.name
      }, `حذف حساب الموظف: ${userToDelete.name}`);

      toast({
        variant: "success",
        title: isRtl ? "نُقل للسلة" : "Moved to Trash",
        description: isRtl ? `تم نقل حساب "${userToDelete.name}" لسلة المحذوفات.` : `Staff account moved to trash.`,
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
      setUserToDelete(null);
    }
  };

  const handleResetPassword = async (email: string) => {
    if (!auth || !email) return;
    auth.languageCode = lang; 

    try {
      await sendPasswordResetEmail(auth, email);
      toast({
        variant: "success",
        title: t('reset_pass_link'),
        description: isRtl 
          ? `تم إرسال بريد إعادة التعيين الرسمي إلى: ${email}` 
          : `Password reset email sent to: ${email}`,
      });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error" });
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
    setDeptFilter('all');
    setDateFrom('');
    setDateTo('');
  };

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || isLoading) return <div className="h-64 flex justify-center items-center opacity-40"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-4 animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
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

          <Button onClick={() => { setEditingUser(null); setIsNewUserOpen(true); }} className="h-11 px-6 rounded-md bg-premium-gradient border-none font-black shadow-lg shadow-primary/20 gap-2 text-white">
             <Plus className="w-4 h-4" /> {t('add_user')}
          </Button>
        </div>

        <div className="bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-md border border-border shadow-sm flex flex-wrap items-center gap-3 transition-colors">
          <div className="relative flex-1 min-w-[250px] group">
            <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} className={cn("h-10 bg-background border-border/50 rounded-md text-sm font-bold", isRtl ? "pr-10" : "pl-10")} placeholder={t('search_placeholder')} />
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0", (dateFrom || dateTo) && "bg-primary text-white border-primary")}>
                <Calendar className="w-3.5 h-3.5 text-primary" /> {t('period')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"} dir={isRtl ? 'rtl' : 'ltr'}>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</label>
                  <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full h-9 px-3 rounded-md border border-border bg-background text-xs font-bold outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</label>
                  <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full h-9 px-3 rounded-md border border-border bg-background text-xs font-bold outline-none" />
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("h-10 px-3 gap-2 border-border font-bold text-xs bg-background transition-all rounded-md shadow-sm shrink-0", (statusFilter !== 'all' || roleFilter !== 'all' || deptFilter !== 'all') && "bg-primary text-white border-primary")}>
                <Filter className="w-3.5 h-3.5 text-primary" /> {t('filters')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-1 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"} dir={isRtl ? 'rtl' : 'ltr'}>
               <div className="p-4 space-y-4">
                  <div className="space-y-1.5">
                     <label className="text-[10px] font-black uppercase text-muted-foreground">{t('status')}</label>
                     <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="h-9 font-bold text-xs">
                           <SelectValue placeholder={t('status')} />
                        </SelectTrigger>
                        <SelectContent className="font-bold">
                           <SelectItem value="all">{t('all')}</SelectItem>
                           <SelectItem value="active">{t('active')}</SelectItem>
                           <SelectItem value="inactive">{t('status_inactive')}</SelectItem>
                        </SelectContent>
                     </Select>
                  </div>

                  <div className="space-y-1.5">
                     <label className="text-[10px] font-black uppercase text-muted-foreground">{t('roles')}</label>
                     <Select value={roleFilter} onValueChange={setRoleFilter}>
                        <SelectTrigger className="h-9 font-bold text-xs">
                           <SelectValue placeholder={t('roles')} />
                        </SelectTrigger>
                        <SelectContent className="font-bold">
                           <SelectItem value="all">{t('all')}</SelectItem>
                           <SelectItem value="ADMIN">{t('admin')}</SelectItem>
                           <SelectItem value="MANAGER">{t('manager')}</SelectItem>
                           <SelectItem value="EMPLOYEE">{t('employee')}</SelectItem>
                        </SelectContent>
                     </Select>
                  </div>

                  {isControlCenter && (
                    <div className="space-y-1.5">
                       <label className="text-[10px] font-black uppercase text-muted-foreground">{t('departments')}</label>
                       <Select value={deptFilter} onValueChange={setDeptFilter}>
                          <SelectTrigger className="h-9 font-bold text-xs">
                             <SelectValue placeholder={t('departments')} />
                          </SelectTrigger>
                          <SelectContent className="font-bold">
                             <SelectItem value="all">{t('all')}</SelectItem>
                             {allRealDepts.map(d => (
                               <SelectItem key={d.id} value={d.id}>{isRtl ? d.nameAr : d.nameEn}</SelectItem>
                             ))}
                          </SelectContent>
                       </Select>
                    </div>
                  )}
               </div>
            </PopoverContent>
          </Popover>

          <Button variant="outline" onClick={handleExport} className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted rounded-md shadow-sm">
            <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
          </Button>

          <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive rounded-md" onClick={handleReset}><RotateCcw className="w-4 h-4" /></Button>
        </div>
      </div>

      <Card className="flex-1 border-none shadow-sm overflow-hidden bg-card rounded-md border border-border/50 flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
          <table className="relative border-separate border-spacing-0 w-full text-sm">
            <thead className="sticky top-0 z-40 bg-muted">
              <tr className="h-14">
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('staff_member')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('departments')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('roles')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('status')}</th>
                <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase text-[10px] w-24 px-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-card">
              {filteredStaff.length > 0 ? filteredStaff.map((user) => (
                <tr key={user.id} className="hover:bg-primary/[0.02] transition-colors border-b-border/30 h-16">
                  <td className="px-4 border-b border-border/30">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 rounded-md shadow-sm"><AvatarImage src={user.photoURL || undefined} className="object-cover" /><AvatarFallback className="bg-primary/5 text-primary text-xs font-black">{user.name?.charAt(0)}</AvatarFallback></Avatar>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-black text-foreground truncate">{user.name}</span>
                        <span className="text-[9px] text-muted-foreground ltr flex items-center gap-1 opacity-70 truncate"><Mail className="w-2.5 h-2.5" /> {user.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 border-b border-border/30"><Badge variant="outline" className="text-[9px] font-bold border-none bg-muted/40 text-muted-foreground px-2 py-1 uppercase">{getDeptName(user.department) || '---'}</Badge></td>
                  <td className="px-4 border-b border-border/30"><Badge className="text-[9px] font-black bg-primary/10 text-primary border-none uppercase px-2 py-1">{t(user.role?.toLowerCase() as any) || user.role}</Badge></td>
                  <td className="px-4 border-b border-border/30">
                    <div className="flex items-center gap-1.5">
                      <div className={cn("w-1.5 h-1.5 rounded-full", user.status !== 'inactive' ? "bg-green-500 animate-pulse" : "bg-slate-300")} />
                      <span className="text-[10px] font-black">{user.status !== 'inactive' ? t('active') : t('status_inactive')}</span>
                    </div>
                  </td>
                  <td className="px-4 text-center border-b border-border/30">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 rounded-md"><MoreVertical className="w-4 h-4 text-muted-foreground" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-64 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5 bg-card">
                         <DropdownMenuItem onClick={() => handleEdit(user)} className="gap-2 text-xs py-3 rounded-lg hover:bg-primary/5"><Edit className="w-4 h-4 text-blue-500" /> {t('edit')}</DropdownMenuItem>
                         
                         <DropdownMenuItem onClick={() => handleToggleStatus(user)} className={cn("gap-2 text-xs py-3 rounded-lg hover:bg-primary/5", user.status === 'active' ? "text-orange-600" : "text-green-600")}>
                            {user.status === 'active' ? <UserX className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                            {user.status === 'active' ? t('ban_account') : t('activate_account')}
                         </DropdownMenuItem>

                         <DropdownMenuItem onClick={() => handleResetPassword(user.email)} className="gap-2 text-xs py-3 rounded-lg hover:bg-primary/5"><Key className="w-4 h-4 text-primary" /> {t('reset_pass_link')}</DropdownMenuItem>
                         <div className="h-px bg-muted my-1" />
                         <DropdownMenuItem onClick={() => confirmDelete(user)} className="gap-2 text-xs py-3 rounded-lg text-destructive hover:bg-destructive/5 font-bold"><Trash2 className="w-4 h-4" /> {t('delete')}</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              )) : <tr><td colSpan={5} className="h-48 text-center text-muted-foreground font-bold italic opacity-30">{t('no_results_found')}</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <AddUserModal isOpen={isNewUserOpen} setIsOpen={setIsNewUserOpen} userToEdit={editingUser} />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="max-w-[340px] rounded-xl border-none border-t-4 border-red-600 shadow-2xl p-6 flex flex-col items-center text-center bg-card animate-in fade-in zoom-in-95 duration-300" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-600 to-red-950 flex items-center justify-center shadow-xl shadow-red-900/10 mb-4 animate-in zoom-in duration-500"><Trash2 className="w-6 h-6 text-white" /></div>
          <AlertDialogHeader className="space-y-1.5 mb-6 flex flex-col items-center">
            <AlertDialogTitle className="text-base font-black leading-tight text-foreground text-center">{t('delete_confirm_title')}</AlertDialogTitle>
            <AlertDialogDescription className="text-[11px] font-bold leading-relaxed text-muted-foreground/70 px-1 text-center">{isRtl ? 'سيتم تعطيل حساب الموظف ونقله للسلة. يمكنك استعادته خلال 30 يوماً.' : 'Staff account will be disabled and moved to trash. You can restore it within 30 days.'}</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="w-full flex flex-col gap-2 mt-1">
            <Button onClick={handleDelete} className="h-11 bg-gradient-to-br from-red-600 to-red-950 text-white hover:opacity-90 rounded-xl font-black text-xs shadow-lg transition-all active:scale-95 border-none">{isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRtl ? 'نقل للسلة الآن' : 'Move Now')}</Button>
            <Button variant="ghost" onClick={() => setIsDeleteDialogOpen(false)} className="h-10 rounded-xl font-bold text-xs hover:bg-muted text-muted-foreground">{t('cancel')}</Button>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
