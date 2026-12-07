'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Clock, 
  Save,
  CheckCircle2,
  Timer,
  Plus,
  UserPlus,
  Users,
  MoreVertical,
  Trash2,
  Edit,
  History,
  Search,
  Loader2,
  Phone,
  Calendar,
  X,
  AlertCircle,
  Filter,
  Download,
  RotateCcw,
  Lock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  useFirestore, 
  useCollection, 
  useMemoFirebase, 
  addDocumentNonBlocking, 
  updateDocumentNonBlocking,
  moveToTrash,
  useUser 
} from '@/firebase';
import { collection, query, where, serverTimestamp, doc } from 'firebase/firestore';
import { format } from 'date-fns';

export default function ShiftsManagement() {
  const { t, lang, userProfile, getDeptName, hasPermission } = useERP();
  const { user } = useUser();
  const { toast } = useToast();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  // Precision Access Checks
  const canCreate = hasPermission('shifts', 'c');
  const canUpdate = hasPermission('shifts', 'u');
  const canDelete = hasPermission('shifts', 'd');

  // 1. Data Fetching (Real-time) - Guarded by userProfile
  const shiftsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    return collection(firestore, 'shifts');
  }, [firestore, userProfile]);
  
  const { data: shifts, isLoading: isShiftsLoading } = useCollection(shiftsQuery);

  const assignmentsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    return collection(firestore, 'shiftAssignments');
  }, [firestore, userProfile]);
  
  const { data: assignments, isLoading: isAssignmentsLoading } = useCollection(assignmentsQuery);

  const staffQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    return query(collection(firestore, 'users'), where('role', 'in', ['ADMIN', 'MANAGER', 'EMPLOYEE', 'SUPPORT', 'TOP_MANAGEMENT']));
  }, [firestore, userProfile]);
  
  const { data: staffList } = useCollection(staffQuery);

  // 2. Local UI State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isEditAssignOpen, setIsEditAssignOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  const [newShiftNameAr, setNewShiftNameAr] = useState('');
  const [newShiftNameEn, setNewShiftNameEn] = useState('');
  const [newShiftStart, setNewShiftStart] = useState('08:00');
  const [newShiftEnd, setNewShiftEnd] = useState('16:00');

  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [selectedShift, setSelectedShift] = useState<any>(null);
  const [selectedStatus, setSelectedStatus] = useState<'active' | 'inactive'>('inactive');
  const [staffSearch, setStaffSearch] = useState('');
  
  const [editingAssignment, setEditingAssignment] = useState<any>(null);
  const [itemToDelete, setItemToDelete] = useState<any>(null);
  const [deleteType, setDeleteType] = useState<'SHIFT' | 'ASSIGNMENT' | null>(null);

  // Activity Log Filter States
  const [activitySearch, setActivitySearch] = useState('');
  const [activityStatusFilter, setActivityStatusFilter] = useState('all');
  const [activityDateFrom, setActivityDateFrom] = useState('');
  const [activityDateTo, setActivityDateTo] = useState('');

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // 3. Logic Handlers
  const handleAddShift = () => {
    if (!canCreate) {
      toast({ variant: "destructive", title: isRtl ? "صلاحيات محدودة" : "Permission Denied" });
      return;
    }
    if (!newShiftNameAr || !newShiftNameEn || !firestore) return;
    
    addDocumentNonBlocking(collection(firestore, 'shifts'), {
      nameAr: newShiftNameAr,
      nameEn: newShiftNameEn,
      startTime: newShiftStart,
      endTime: newShiftEnd,
      createdAt: serverTimestamp(),
    });

    setIsAddOpen(false);
    setNewShiftNameAr('');
    setNewShiftNameEn('');
    toast({
      variant: "success",
      title: t('save'),
      description: isRtl ? 'تمت إضافة الوردية الجديدة بنجاح' : 'New shift added successfully',
    });
  };

  const handleAssignStaff = () => {
    if (!canCreate) {
      toast({ variant: "destructive", title: isRtl ? "صلاحيات محدودة" : "Permission Denied" });
      return;
    }
    if (!selectedStaff || !selectedShift || !firestore) return;

    addDocumentNonBlocking(collection(firestore, 'shiftAssignments'), {
      staffId: selectedStaff.id,
      staffName: selectedStaff.name,
      staffPhone: selectedStaff.phone || '',
      staffDept: selectedStaff.department || 'customer_service',
      shiftId: selectedShift.id,
      shiftNameAr: selectedShift.nameAr,
      shiftNameEn: selectedShift.nameEn,
      status: selectedStatus,
      date: format(new Date(), 'yyyy-MM-dd'),
      createdAt: serverTimestamp(),
    });

    setIsAssignOpen(false);
    setSelectedStaff(null);
    setSelectedShift(null);
    setSelectedStatus('inactive');
    toast({
      variant: "success",
      title: t('save'),
      description: isRtl ? 'تم جدولة الموظف بنجاح' : 'Staff scheduled successfully',
    });
  };

  const handleUpdateAssignment = () => {
    if (!canUpdate) {
      toast({ variant: "destructive", title: isRtl ? "صلاحيات محدودة" : "Permission Denied" });
      return;
    }
    if (!editingAssignment || !selectedShift || !selectedStaff || !firestore) return;

    const docRef = doc(firestore, 'shiftAssignments', editingAssignment.id);
    updateDocumentNonBlocking(docRef, {
      staffId: selectedStaff.id,
      staffName: selectedStaff.name,
      staffPhone: selectedStaff.phone || '',
      staffDept: selectedStaff.department || 'customer_service',
      shiftId: selectedShift.id,
      shiftNameAr: selectedShift.nameAr,
      shiftNameEn: selectedShift.nameEn,
      status: selectedStatus,
      updatedAt: serverTimestamp(),
    });

    setIsEditAssignOpen(false);
    setEditingAssignment(null);
    setSelectedShift(null);
    setSelectedStaff(null);
    setSelectedStatus('inactive');
    toast({
      variant: "success",
      title: t('update_success'),
      description: isRtl ? 'تم تحديث بيانات الجدولة بنجاح' : 'Schedule data updated successfully',
    });
  };

  const handleOpenDeleteShift = (shift: any) => {
    if (!canDelete) {
      toast({ variant: "destructive", title: isRtl ? "صلاحيات محدودة" : "Permission Denied" });
      return;
    }
    setItemToDelete(shift);
    setDeleteType('SHIFT');
    setIsDeleteDialogOpen(true);
  };

  const handleOpenDeleteAssignment = (item: any) => {
    if (!canDelete) {
      toast({ variant: "destructive", title: isRtl ? "صلاحيات محدودة" : "Permission Denied" });
      return;
    }
    setItemToDelete(item);
    setDeleteType('ASSIGNMENT');
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete || !firestore || !userProfile || !canDelete) return;
    
    // بروتوكول سلامة البيانات: منع حذف وردية مرتبطة بموظفين
    if (deleteType === 'SHIFT') {
      const hasAssignments = assignments?.some(a => a.shiftId === itemToDelete.id);
      if (hasAssignments) {
        toast({
          variant: "destructive",
          title: isRtl ? "فشل الحذف" : "Deletion Failed",
          description: isRtl 
            ? "لا يمكن حذف هذه الوردية لوجود موظفين مجدولين عليها. يرجى إلغاء التكليفات أولاً." 
            : "Cannot delete this shift because it has assigned staff. Please remove assignments first."
        });
        setIsDeleteDialogOpen(false);
        return;
      }
    }
    
    try {
      const collectionName = deleteType === 'SHIFT' ? 'shifts' : 'shiftAssignments';
      const docRef = doc(firestore, collectionName, itemToDelete.id);
      
      const entityType = deleteType === 'SHIFT' ? 'SHIFT' : 'SHIFT_ASSIGNMENT';
      const reason = deleteType === 'SHIFT' 
        ? `حذف وردية عمل: ${itemToDelete.nameAr}`
        : `حذف تكليف موظف: ${itemToDelete.staffName}`;

      await moveToTrash(firestore, docRef, entityType, {
        uid: userProfile.uid,
        name: userProfile.name
      }, reason);

      toast({
        variant: "success",
        title: isRtl ? "نُقل للسلة" : "Moved to Trash",
        description: isRtl ? 'تم نقل السجل لسلة المحذوفات بنجاح' : 'Record moved to recycle bin successfully'
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    } finally {
      setIsDeleteDialogOpen(false);
      setItemToDelete(null);
      setDeleteType(null);
    }
  };

  const handleResetActivity = () => {
    setActivitySearch('');
    setActivityStatusFilter('all');
    setActivityDateFrom('');
    setActivityDateTo('');
  };

  const handleExportActivity = () => {
    if (filteredAssignments.length === 0) return;
    const headers = isRtl 
      ? "الموظف,القسم,الوردية,الحالة,التاريخ\n"
      : "Staff Name,Department,Shift,Status,Date\n";
    
    const rows = filteredAssignments.map(a => {
      const statusStr = a.status === 'active' ? (isRtl ? 'نشط' : 'Active') : (isRtl ? 'غير نشط' : 'Inactive');
      const deptStr = getDeptName(a.staffDept);
      return `"${a.staffName}","${deptStr}","${isRtl ? a.shiftNameAr : a.shiftNameEn}","${statusStr}","${a.date}"`;
    }).join("\n");

    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `shift_assignments_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  const filteredStaffForSearch = useMemo(() => {
    if (!staffList) return [];
    return staffList.filter(s => 
      s.name?.toLowerCase().includes(staffSearch.toLowerCase()) ||
      s.phone?.includes(staffSearch)
    );
  }, [staffList, staffSearch]);

  const filteredAssignments = useMemo(() => {
    if (!assignments) return [];
    return assignments.filter(a => {
      const searchLower = activitySearch.toLowerCase();
      const matchesSearch = 
        a.staffName?.toLowerCase().includes(searchLower) ||
        a.staffDept?.toLowerCase().includes(searchLower) ||
        a.shiftNameAr?.includes(searchLower) ||
        a.shiftNameEn?.toLowerCase().includes(searchLower);
      
      const matchesStatus = activityStatusFilter === 'all' || a.status === activityStatusFilter;
      
      const matchesFrom = !activityDateFrom || a.date >= activityDateFrom;
      const matchesTo = !activityDateTo || a.date <= activityDateTo;

      return matchesSearch && matchesStatus && matchesFrom && matchesTo;
    }).sort((a, b) => {
      const dateA = a.createdAt?.toMillis() || 0;
      const dateB = b.createdAt?.toMillis() || 0;
      return dateB - dateA;
    });
  }, [assignments, activitySearch, activityStatusFilter, activityDateFrom, activityDateTo]);

  if (isShiftsLoading) return (
    <div className="h-64 flex flex-col items-center justify-center gap-4 opacity-40">
       <Loader2 className="w-8 h-8 animate-spin text-primary" />
       <p className="text-[10px] font-black uppercase tracking-widest">{isRtl ? 'جاري جلب الورديات...' : 'Loading shifts...'}</p>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-8 animate-in fade-in duration-700 overflow-hidden pb-4" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
            <Clock className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">{t('shifts')}</h1>
            <p className="text-muted-foreground text-xs font-medium max-lg leading-relaxed">
              {t('shifts_desc')}
            </p>
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
           <Button 
             disabled={!canCreate}
             variant="outline" 
             className="flex-1 md:flex-none font-bold border-primary/10 h-11 px-6 shadow-sm gap-2 bg-card hover:bg-muted" 
             onClick={() => setIsAssignOpen(true)}
           >
              {!canCreate ? <Lock className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />} {t('assign_staff_to_shift')}
           </Button>
           <Button 
             disabled={!canCreate}
             className="flex-1 md:flex-none bg-premium-gradient border-none font-black gap-2 h-11 px-8 shadow-xl shadow-primary/20 text-white" 
             onClick={() => setIsAddOpen(true)}
           >
              {!canCreate ? <Lock className="w-4 h-4" /> : <Plus className="w-4 h-4" />} {t('add_new_shift')}
           </Button>
        </div>
      </div>

      <div className="shrink-0 grid grid-cols-1 lg:grid-cols-2 gap-4">
        {shifts && shifts.length > 0 ? shifts.map((shift) => {
          const currentStaffCount = assignments?.filter(a => a.shiftId === shift.id).length || 0;
          return (
            <Card key={shift.id} className="border-none shadow-sm relative overflow-hidden bg-card rounded-xl group transition-all hover:shadow-md border border-border/50">
               <div className="absolute top-0 left-0 w-full h-1 bg-premium-gradient opacity-60" />
               <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                     <div className="w-12 h-12 rounded-lg bg-primary/5 flex items-center justify-center text-primary shrink-0 transition-transform group-hover:scale-110">
                        <Clock className="w-6 h-6" />
                     </div>
                     <div className="flex flex-col gap-0.5 min-w-0">
                        <h3 className="text-sm font-black text-foreground truncate">
                          {isRtl ? shift.nameAr : shift.nameEn}
                        </h3>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">
                           <Timer className="w-3.5 h-3.5 text-primary/60" /> {shift.startTime} - {shift.endTime}
                        </div>
                     </div>
                  </div>
                  
                  <Badge variant="secondary" className="bg-primary/5 text-primary border-none text-[10px] font-black px-4 py-2 flex items-center gap-2 shrink-0 rounded-lg">
                     <Users className="w-4 h-4" /> {currentStaffCount}
                  </Badge>

                  <div className={cn("flex items-center gap-1 shrink-0", isRtl ? "border-r pr-2 ml-0" : "border-l pl-2 mr-0", "border-border/50")}>
                     <Button 
                        disabled={!canDelete}
                        variant="ghost" 
                        size="icon" 
                        className="h-9 w-9 text-muted-foreground hover:text-destructive rounded-md transition-colors" 
                        onClick={() => handleOpenDeleteShift(shift)}
                      >
                        {!canDelete ? <Lock className="w-4 h-4 opacity-30" /> : <Trash2 className="w-4 h-4" />}
                     </Button>
                  </div>
               </CardContent>
            </Card>
          );
        }) : (
          <div className="lg:col-span-2 p-12 text-center bg-muted/20 rounded-2xl border-2 border-dashed border-border/50 opacity-40">
             <AlertCircle className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
             <p className="text-sm font-bold">{isRtl ? 'لا توجد ورديات معرفة حالياً. أضف وردية جديدة للبدء.' : 'No shifts defined yet. Add one to start.'}</p>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col min-h-0 space-y-4">
         <div className="shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <h2 className="text-sm font-black uppercase flex items-center gap-2 text-foreground tracking-widest">
               <History className="w-4.5 h-4.5 text-primary" /> {t('shift_activity_log')}
            </h2>
         </div>

         <div className="shrink-0 bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-md border border-border shadow-sm flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[250px] group">
               <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
               <Input 
                  value={activitySearch} 
                  onChange={e => setActivitySearch(e.target.value)} 
                  className={cn("h-10 bg-background border-border/50 rounded-md text-xs font-bold", isRtl ? "pr-10" : "pl-10")} 
                  placeholder={t('search_placeholder')} 
               />
            </div>

            <Popover>
               <PopoverTrigger asChild>
                  <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted rounded-md shadow-sm shrink-0">
                     <Calendar className="w-3.5 h-3.5 text-primary" /> {t('period')}
                  </Button>
               </PopoverTrigger>
               <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
                  <div className="space-y-4">
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</label>
                        <input type="date" value={activityDateFrom} onChange={e => setActivityDateFrom(e.target.value)} className="w-full h-9 px-2 rounded-md border border-border bg-background text-xs font-bold outline-none" />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</label>
                        <input type="date" value={activityDateTo} onChange={e => setActivityDateTo(e.target.value)} className="w-full h-9 px-2 rounded-md border border-border bg-background text-xs font-bold outline-none" />
                     </div>
                  </div>
               </PopoverContent>
            </Popover>

            <Popover>
               <PopoverTrigger asChild>
                  <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted rounded-md shadow-sm shrink-0">
                     <Filter className="w-3.5 h-3.5 text-primary" /> {t('filters')}
                  </Button>
               </PopoverTrigger>
               <PopoverContent className="w-56 p-1 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
                  <div className="p-3 border-b bg-muted/20 rounded-t-xl mb-1"><span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('status')}</span></div>
                  {['all', 'active', 'inactive'].map((s) => (
                    <button key={s} onClick={() => setActivityStatusFilter(s)} className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors flex items-center justify-between", activityStatusFilter === s ? "bg-primary/5 text-primary" : "text-foreground")}>
                      {s === 'all' ? t('all') : s === 'active' ? (isRtl ? 'نشط' : 'Active') : (isRtl ? 'غير نشط' : 'Inactive')}
                    </button>
                  ))}
               </PopoverContent>
            </Popover>

            <Button 
               variant="outline" 
               onClick={handleExportActivity}
               className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted rounded-md shadow-sm shrink-0"
            >
               <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
            </Button>

            <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive" onClick={handleResetActivity}>
               <RotateCcw className="w-4 h-4" />
            </Button>
         </div>

         <Card className="flex-1 border-none shadow-sm rounded-2xl overflow-hidden bg-card border border-border/50 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
              <table className="relative border-separate border-spacing-0 w-full text-sm">
                <thead className="sticky top-0 z-40 bg-muted">
                  <tr className="h-14 border-b-border/30 hover:bg-transparent">
                    <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('staff_member')}</th>
                    <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('departments')}</th>
                    <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('shift_name')}</th>
                    <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('status')}</th>
                    <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4 w-24">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody className="bg-card">
                  {filteredAssignments.length > 0 ? filteredAssignments.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/5 transition-colors h-16 border-b-border/20 last:border-0">
                      <td className="px-4 border-b border-border/30">
                        <div className="flex items-center gap-3">
                           <Avatar className="w-10 h-10 rounded-md shadow-sm">
                             <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">{item.staffName?.charAt(0)}</AvatarFallback>
                           </Avatar>
                           <div className="flex flex-col">
                              <span className="text-xs font-black text-foreground">{item.staffName}</span>
                              <span className="text-[9px] text-muted-foreground font-bold ltr flex items-center gap-1 opacity-70">
                                 <Phone className="w-2.5 h-2.5" /> {item.staffPhone}
                              </span>
                           </div>
                        </div>
                      </td>
                      <td className="px-4 border-b border-border/30">
                        <Badge variant="outline" className="text-[9px] font-bold border-none bg-muted/40 text-muted-foreground px-2 py-1 uppercase tracking-tighter">
                          {getDeptName(item.staffDept)}
                        </Badge>
                      </td>
                      <td className="px-4 border-b border-border/30 text-[11px] font-bold text-muted-foreground uppercase">{isRtl ? item.shiftNameAr : item.shiftNameEn}</td>
                      <td className="px-4 border-b border-border/30">
                        <div className="flex items-center gap-2">
                          <div className={cn("w-1.5 h-1.5 rounded-full", item.status === 'active' ? "bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]" : "bg-slate-400")} />
                          <span className="text-[10px] font-black">
                            {item.status === 'active' ? (isRtl ? 'نشط حالياً' : 'Active Now') : (isRtl ? 'غير نشط' : 'Inactive')}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 border-b border-border/30 text-center">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md hover:bg-muted transition-colors rounded-md">
                              <MoreVertical className="w-4 h-4 text-muted-foreground" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-48 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5 bg-card">
                            <DropdownMenuItem 
                              disabled={!canUpdate}
                              onClick={() => {
                                setEditingAssignment(item);
                                setSelectedShift(shifts?.find(s => s.id === item.shiftId));
                                setSelectedStaff(staffList?.find(s => s.id === item.staffId));
                                setSelectedStatus(item.status === 'active' ? 'active' : 'inactive');
                                setIsEditAssignOpen(true);
                              }}
                              className="gap-2 text-xs py-3 rounded-lg hover:bg-primary/5 cursor-pointer"
                            >
                              <Edit className={cn("w-4 h-4 text-blue-500", isRtl ? "ml-2" : "mr-2")} /> {t('edit')}
                            </DropdownMenuItem>
                            <div className="h-px bg-muted my-1" />
                            <DropdownMenuItem 
                              disabled={!canDelete}
                              onClick={() => handleOpenDeleteAssignment(item)}
                              className="gap-2 text-xs py-3 rounded-lg text-destructive hover:bg-destructive/5 cursor-pointer"
                            >
                              <Trash2 className={cn("w-4 h-4", isRtl ? "ml-2" : "mr-2")} /> {t('delete')}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                       <td colSpan={5} className="h-32 text-center text-muted-foreground italic opacity-50 font-bold">
                          {isRtl ? 'لا يوجد نشاط مسجل يطابق معايير البحث.' : 'No activity records match your search.'}
                       </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
         </Card>
      </div>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="max-w-md rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
           <div className="bg-premium-gradient p-6 text-white shrink-0">
              <DialogHeader><DialogTitle className="text-xl font-black uppercase tracking-tight">{t('add_new_shift')}</DialogTitle></DialogHeader>
           </div>
           <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 gap-4">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{isRtl ? 'الاسم بالعربية' : 'Name in Arabic'}</Label>
                    <Input value={newShiftNameAr} onChange={e => setNewShiftNameAr(e.target.value)} placeholder="مثلاً: الوردية الصباحية" className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl" />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{isRtl ? 'الاسم بالإنجليزية' : 'Name in English'}</Label>
                    <Input value={newShiftNameEn} onChange={e => setNewShiftNameEn(e.target.value)} placeholder="e.g. Morning Shift" className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl ltr" />
                 </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('start_time')}</Label>
                    <Input type="time" value={newShiftStart} onChange={e => setNewShiftStart(e.target.value)} className="h-12 font-black bg-muted/20 border-none rounded-xl" />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('end_time')}</Label>
                    <Input type="time" value={newShiftEnd} onChange={e => setNewShiftEnd(e.target.value)} className="h-12 font-black bg-muted/20 border-none rounded-xl" />
                 </div>
              </div>
           </div>
           <DialogFooter className="p-6 bg-muted/20 border-t gap-3 flex flex-row justify-end">
              <Button variant="ghost" onClick={() => setIsAddOpen(false)} className="font-bold text-xs h-11 px-6 rounded-xl">{t('cancel')}</Button>
              <Button className="bg-premium-gradient px-10 font-black border-none shadow-lg text-white rounded-xl active:scale-95" onClick={handleAddShift} disabled={!newShiftNameAr || !newShiftNameEn}>{t('save')}</Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent className="max-w-md rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
           <div className="bg-premium-gradient p-6 text-white shrink-0">
              <DialogHeader><DialogTitle className="text-xl font-black uppercase tracking-tight">{t('assign_staff_to_shift')}</DialogTitle></DialogHeader>
           </div>
           <div className="p-6 space-y-6">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('select_staff')}</Label>
                 <Popover>
                    <PopoverTrigger asChild>
                       <Button variant="outline" className="w-full h-12 justify-between font-bold text-xs bg-muted/20 border-primary/5 rounded-xl px-4">
                          {selectedStaff ? selectedStaff.name : t('select_staff')}
                          <Search className="w-4 h-4 opacity-40" />
                       </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-1 shadow-2xl rounded-xl border-border bg-card" align="start">
                       <div className="p-2 border-b bg-muted/10 mb-1">
                          <Input className="h-8 text-[11px] font-bold rounded-lg border-none bg-muted/20" placeholder={t('search_placeholder')} value={staffSearch} onChange={e => setStaffSearch(e.target.value)} />
                       </div>
                       <div className="max-h-60 overflow-y-auto custom-scrollbar">
                          {filteredStaffForSearch.map(s => (
                            <button key={s.id} onClick={() => setSelectedStaff(s)} className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors flex items-center justify-between", selectedStaff?.id === s.id && "text-primary bg-primary/5")}>
                               <span>{s.name}</span>
                               <span className="text-[9px] text-muted-foreground opacity-60 uppercase tracking-tighter">({t(s.department as any)})</span>
                            </button>
                          ))}
                       </div>
                    </PopoverContent>
                 </Popover>
              </div>

              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('select_shift')}</Label>
                 <Popover>
                    <PopoverTrigger asChild>
                       <Button variant="outline" className="w-full h-12 justify-between font-bold text-xs bg-muted/20 border-primary/5 rounded-xl px-4">
                          {selectedShift ? (isRtl ? selectedShift.nameAr : selectedShift.nameEn) : t('select_shift')}
                          <Clock className="w-4 h-4 opacity-40" />
                       </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-1 shadow-2xl rounded-xl border-border bg-card" align="start">
                       <div className="max-h-60 overflow-y-auto custom-scrollbar">
                          {shifts?.map(s => (
                            <button key={s.id} onClick={() => setSelectedShift(s)} className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors flex items-center justify-between", selectedShift?.id === s.id && "text-primary bg-primary/5")}>
                               <span>{isRtl ? s.nameAr : s.nameEn}</span>
                               <span className="text-[9px] text-muted-foreground opacity-60 font-mono tracking-tighter">({s.startTime} - {s.endTime})</span>
                            </button>
                          ))}
                       </div>
                    </PopoverContent>
                 </Popover>
              </div>

              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{isRtl ? 'الحالة التشغيلية' : 'Operational Status'}</Label>
                 <Select value={selectedStatus} onValueChange={(v: any) => setSelectedStatus(v)}>
                    <SelectTrigger className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl">
                       <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="font-bold">
                       <SelectItem value="active">{isRtl ? 'نشط حالياً' : 'Active Now'}</SelectItem>
                       <SelectItem value="inactive">{isRtl ? 'غير نشط' : 'Inactive'}</SelectItem>
                    </SelectContent>
                 </Select>
              </div>
           </div>
           <DialogFooter className="p-6 bg-muted/20 border-t gap-3 flex flex-row justify-end">
              <Button variant="ghost" onClick={() => setIsAssignOpen(false)} className="font-bold text-xs h-11 px-6 rounded-xl">{t('cancel')}</Button>
              <Button className="bg-premium-gradient px-10 font-black border-none shadow-lg text-white rounded-xl active:scale-95" onClick={handleAssignStaff} disabled={!selectedStaff || !selectedShift}>{t('save_and_complete')}</Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditAssignOpen} onOpenChange={setIsEditAssignOpen}>
        <DialogContent className="max-w-md rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
           <div className="bg-premium-gradient p-6 text-white shrink-0">
              <DialogHeader><DialogTitle className="text-xl font-black uppercase tracking-tight">{isRtl ? 'تعديل بيانات الجدولة' : 'Edit Schedule'}</DialogTitle></DialogHeader>
           </div>
           <div className="p-6 space-y-6">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('select_shift')}</Label>
                 <Popover>
                    <PopoverTrigger asChild>
                       <Button variant="outline" className="w-full h-12 justify-between font-bold text-xs bg-muted/20 border-primary/5 rounded-xl px-4">
                          {selectedShift ? (isRtl ? selectedShift.nameAr : selectedShift.nameEn) : t('select_shift')}
                          <Clock className="w-4 h-4 opacity-40" />
                       </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-1 shadow-2xl rounded-xl border-border bg-card" align="start">
                       <div className="max-h-60 overflow-y-auto custom-scrollbar">
                          {shifts?.map(s => (
                            <button key={s.id} onClick={() => setSelectedShift(s)} className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors flex items-center justify-between", selectedShift?.id === s.id && "text-primary bg-primary/5")}>
                               <span>{isRtl ? s.nameAr : s.nameEn}</span>
                               <span className="text-[9px] text-muted-foreground opacity-60 font-mono tracking-tighter">({s.startTime} - {s.endTime})</span>
                            </button>
                          ))}
                       </div>
                    </PopoverContent>
                 </Popover>
              </div>

              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{isRtl ? 'الحالة التشغيلية' : 'Operational Status'}</Label>
                 <Select value={selectedStatus} onValueChange={(v: any) => setSelectedStatus(v)}>
                    <SelectTrigger className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl">
                       <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="font-bold">
                       <SelectItem value="active">{isRtl ? 'نشط حالياً' : 'Active Now'}</SelectItem>
                       <SelectItem value="inactive">{isRtl ? 'غير نشط' : 'Inactive'}</SelectItem>
                    </SelectContent>
                 </Select>
              </div>
           </div>
           <DialogFooter className="p-6 bg-muted/20 border-t gap-3 flex flex-row justify-end">
              <Button variant="ghost" onClick={() => setIsEditAssignOpen(false)} className="font-bold text-xs h-11 px-6 rounded-xl">{t('cancel')}</Button>
              <Button className="bg-premium-gradient px-10 font-black border-none shadow-lg text-white rounded-xl active:scale-95" onClick={handleUpdateAssignment}>{t('save')}</Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="max-w-[340px] rounded-xl border-none border-t-4 border-red-600 shadow-2xl p-6 flex flex-col items-center text-center bg-card animate-in fade-in zoom-in-95 duration-300" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-600 to-red-950 flex items-center justify-center shadow-xl shadow-red-900/10 mb-4 animate-in zoom-in duration-500"><Trash2 className="w-6 h-6 text-white" /></div>
          <AlertDialogHeader className="space-y-1.5 mb-6 flex flex-col items-center">
            <AlertDialogTitle className="text-base font-black leading-tight text-foreground text-center">{t('delete_confirm_title')}</AlertDialogTitle>
            <AlertDialogDescription className="text-[11px] font-bold leading-relaxed text-muted-foreground/70 px-1 text-center">
              {isRtl ? 'هل أنت متأكد من نقل هذا السجل لسلة المحذوفات؟ يمكنك استعادته خلال 30 يوماً من إعدادات النظام.' : 'Are you sure you want to move this record to the recycle bin? You can restore it within 30 days.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="w-full flex flex-col gap-2 mt-2">
            <Button onClick={handleConfirmDelete} className="h-11 bg-gradient-to-br from-red-600 to-red-950 text-white hover:opacity-90 rounded-xl font-black text-xs shadow-lg border-none active:scale-95">{isRtl ? 'نقل للسلة الآن' : 'Move to Trash'}</Button>
            <Button variant="ghost" onClick={() => setIsDeleteDialogOpen(false)} className="h-10 rounded-xl font-bold text-xs hover:bg-muted text-muted-foreground">{t('cancel')}</Button>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function CompactStat({ label, value, color, icon: Icon }: any) {
  return (
    <div className="flex items-center gap-2.5">
       <div className={cn("p-1.5 rounded-md", color.replace('text-', 'bg-') + '/10')}><Icon className={cn("w-4 h-4", color)} /></div>
       <div className="flex items-center gap-1.5"><span className="text-[11px] font-bold text-muted-foreground uppercase tracking-tight">{label}:</span><span className="text-sm font-black font-mono tracking-tighter">{value}</span></div>
    </div>
  );
}
