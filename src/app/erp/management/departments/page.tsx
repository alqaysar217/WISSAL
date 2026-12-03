'use client';

import { useState, useMemo, useEffect } from 'react';
import { 
  LayoutGrid, 
  Plus, 
  Search, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Users, 
  Building2, 
  Loader2,
  Check,
  RotateCcw,
  AlertCircle,
  ShieldAlert,
  Download,
  Filter,
  Calendar,
  XCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
import { useFirestore, useCollection, useMemoFirebase, deleteDocumentNonBlocking } from '@/firebase';
import { collection, query, serverTimestamp, doc, where, getDocs, setDoc, updateDoc } from 'firebase/firestore';

export default function DepartmentsManagement() {
  const { t, lang, userProfile } = useERP();
  const { toast } = useToast();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  
  // Deletion State
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<any>(null);

  // Filter States
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // جلب الأقسام
  const deptsQuery = useMemoFirebase(() => collection(firestore, 'departments'), [firestore]);
  const { data: departments, isLoading } = useCollection(deptsQuery);

  // حساب الموظفين في كل قسم
  const [staffCounts, setStaffCounts] = useState<Record<string, number>>({});

  // Form State
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');

  useEffect(() => {
    if (departments && firestore) {
      const fetchCounts = async () => {
        const counts: Record<string, number> = {};
        for (const dept of departments) {
          try {
            const q = query(collection(firestore, 'users'), where('department', '==', dept.id));
            const snap = await getDocs(q);
            counts[dept.id] = snap.size;
          } catch (e) {
            console.error(e);
          }
        }
        setStaffCounts(counts);
      };
      fetchCounts();
    }
  }, [departments, firestore]);

  const filteredDepts = useMemo(() => {
    if (!departments) return [];
    return departments.filter(d => {
      const matchesSearch = 
        d.nameAr.includes(search) || 
        d.nameEn.toLowerCase().includes(search.toLowerCase()) ||
        d.id.includes(search);
      
      const itemDate = d.createdAt?.toDate();
      const matchesFrom = !dateFrom || (itemDate && itemDate >= new Date(dateFrom));
      const matchesTo = !dateTo || (itemDate && itemDate <= new Date(dateTo));

      return matchesSearch && matchesFrom && matchesTo;
    });
  }, [departments, search, dateFrom, dateTo]);

  const handleOpenAdd = () => {
    setEditingDept(null);
    setNameAr('');
    setNameEn('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (dept: any) => {
    setEditingDept(dept);
    setNameAr(dept.nameAr);
    setNameEn(dept.nameEn);
    setIsModalOpen(true);
  };

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleSave = async () => {
    if (!nameAr || !nameEn) {
      toast({ 
        variant: "destructive", 
        title: isRtl ? "بيانات ناقصة" : "Missing Data",
        description: isRtl ? "يرجى تعبئة كافة الحقول" : "Please fill all fields"
      });
      return;
    }

    // التحقق من أن الاسم الإنجليزي لا يحتوي على أحرف عربية لضمان دقة المعرف التقني
    const englishPattern = /^[A-Za-z0-9\s\-_]+$/;
    if (!englishPattern.test(nameEn)) {
      toast({
        variant: "destructive",
        title: isRtl ? "خطأ في اللغة" : "Language Error",
        description: isRtl 
          ? "يجب كتابة الاسم الإنجليزي بأحرف إنجليزية فقط. الأحرف العربية تسبب أخطاء في معرفات النظام." 
          : "English name must contain only English characters. Arabic characters cause system errors."
      });
      return;
    }

    setIsSaving(true);
    const deptId = editingDept ? editingDept.id : generateSlug(nameEn);

    try {
      const docRef = doc(firestore, 'departments', deptId);
      const data = {
        nameAr,
        nameEn,
        id: deptId,
        updatedAt: serverTimestamp()
      };

      if (editingDept) {
        await updateDoc(docRef, data);
      } else {
        await setDoc(docRef, { ...data, createdAt: serverTimestamp() }, { merge: true });
      }
      
      setIsModalOpen(false);
      toast({ variant: "success", title: isRtl ? "تم الحفظ بنجاح" : "Saved successfully" });
    } catch (e: any) {
      console.error(e);
      toast({ variant: "destructive", title: isRtl ? "فشل الحفظ" : "Save Failed", description: e.message });
    } finally {
      setIsSaving(false);
    }
  };

  const openDeleteConfirm = (dept: any) => {
    setItemToDelete(dept);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = () => {
    if (!itemToDelete) return;
    
    const staffInDept = staffCounts[itemToDelete.id] || 0;
    
    // المطور يملك صلاحية التجاوز
    if (staffInDept > 0 && !userProfile?.isDeveloper) {
      toast({
        variant: "destructive",
        title: isRtl ? "لا يمكن حذف القسم" : "Cannot Delete",
        description: isRtl 
          ? `يوجد ${staffInDept} موظف مسجل في هذا القسم. يرجى نقلهم أولاً قبل الحذف.` 
          : `There are ${staffInDept} employees in this department. Please transfer them first.`
      });
      setIsDeleteDialogOpen(false);
      return;
    }

    try {
      const docRef = doc(firestore, 'departments', itemToDelete.id);
      deleteDocumentNonBlocking(docRef);
      toast({ variant: "success", title: isRtl ? "تم الحذف بنجاح" : "Deleted successfully" });
    } catch (err: any) {
      console.error(err);
      toast({ variant: "destructive", title: isRtl ? "فشل الحذف" : "Delete failed" });
    } finally {
      setIsDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const handleExport = () => {
    const headers = isRtl ? "الاسم العربي,الاسم الإنجليزي,المعرف,عدد الموظفين\n" : "Arabic Name,English Name,ID,Staff Count\n";
    const rows = filteredDepts.map(d => `"${d.nameAr}","${d.nameEn}","${d.id}",${staffCounts[d.id] || 0}`).join("\n");
    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `departments_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
    toast({ title: isRtl ? "تم التصدير" : "Exported" });
  };

  const handleReset = () => {
    setSearch('');
    setDateFrom('');
    setDateTo('');
  };

  if (isLoading) return <div className="h-64 flex flex-col items-center justify-center gap-4 opacity-40"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-6 animate-in fade-in duration-700 overflow-hidden pb-4" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="shrink-0 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
              <LayoutGrid className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">{t('manage_departments')}</h1>
              <p className="text-muted-foreground text-xs font-medium">{t('departments_desc')}</p>
            </div>
          </div>
          <Button onClick={handleOpenAdd} className="bg-premium-gradient border-none font-black gap-2 h-11 px-8 shadow-xl shadow-primary/20 text-white rounded-md">
            <Plus className="w-4 h-4" /> {t('add_department')}
          </Button>
        </div>

        <div className="bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-md border border-border shadow-sm flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] group">
            <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
            <Input 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              className={cn("h-10 bg-background border-border/50 rounded-md text-sm font-bold", isRtl ? "pr-10" : "pl-10")} 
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
                <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted rounded-md shadow-sm shrink-0">
                   <Filter className="w-3.5 h-3.5 text-primary" /> {t('filters')}
                </Button>
             </PopoverTrigger>
             <PopoverContent className="w-48 p-1 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
                <button className="w-full text-right ltr:text-left px-3 py-2 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors">{isRtl ? 'الأكثر موظفين' : 'Most Staff'}</button>
                <button className="w-full text-right ltr:text-left px-3 py-2 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors">{isRtl ? 'الأقل موظفين' : 'Least Staff'}</button>
             </PopoverContent>
          </Popover>

          <Button 
            variant="outline" 
            onClick={handleExport}
            className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted rounded-md shadow-sm shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
          </Button>

          <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive" onClick={handleReset}>
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Card className="flex-1 border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50 flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
          <table className="relative border-separate border-spacing-0 w-full text-sm">
            <thead className="sticky top-0 z-40 bg-muted">
              <tr className="h-14 border-b-border/30 hover:bg-transparent">
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>{t('departments')}</th>
                <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] px-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]">{isRtl ? 'المعرف' : 'ID'}</th>
                <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] px-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]">{t('staff_count')}</th>
                <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] px-4 shadow-[0_1px_0_rgba(0,0,0,0.05)] w-24">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-card">
              {filteredDepts.length > 0 ? filteredDepts.map((dept) => (
                <tr key={dept.id} className="hover:bg-muted/10 transition-colors h-16 border-b-border/20 last:border-0">
                  <td className="px-4 border-b border-border/30">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary shadow-sm"><Building2 className="w-5 h-5" /></div>
                      <div className="flex flex-col">
                        <span className="text-sm font-black">{isRtl ? dept.nameAr : dept.nameEn}</span>
                        <span className="text-[10px] text-muted-foreground font-bold uppercase opacity-60">{isRtl ? dept.nameEn : dept.nameAr}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 border-b border-border/30 font-mono text-[10px] text-muted-foreground ltr text-center">
                    <div className="flex justify-center">{dept.id}</div>
                  </td>
                  <td className="px-4 border-b border-border/30 text-center">
                    <Badge variant="outline" className="bg-primary/5 text-primary border-none text-[11px] font-black px-3 py-1 rounded-md">
                      <Users className="w-3.5 h-3.5 ml-1.5 rtl:ml-0 rtl:mr-1.5 opacity-50" /> {staffCounts[dept.id] || 0}
                    </Badge>
                  </td>
                  <td className="px-4 border-b border-border/30 text-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 rounded-md"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-48 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5">
                        <DropdownMenuItem onClick={() => handleOpenEdit(dept)} className="gap-2 text-xs py-3 rounded-lg hover:bg-primary/5 cursor-pointer"><Edit className="w-4 h-4 text-blue-500" /> {t('edit')}</DropdownMenuItem>
                        <div className="h-px bg-muted my-1" />
                        <DropdownMenuItem onClick={() => openDeleteConfirm(dept)} className="gap-2 text-xs py-3 rounded-lg text-destructive hover:bg-destructive/5 cursor-pointer"><Trash2 className="w-4 h-4" /> {t('delete')}</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              )) : <tr><td colSpan={4} className="h-48 text-center opacity-30 italic"><AlertCircle className="w-10 h-10 mx-auto mb-2" /><p>{t('no_departments')}</p></td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="shrink-0 p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl flex items-start gap-4 shadow-sm transition-colors">
         <div className="p-2.5 bg-background rounded-lg shadow-sm text-blue-600 border border-border/50"><ShieldAlert className="w-5 h-5" /></div>
         <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-tight">{isRtl ? 'حماية البيانات المترابطة' : 'Relational Integrity'}</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              {isRtl 
                ? 'لا يسمح النظام بحذف أي قسم يحتوي على موظفين نشطين لضمان استقرار العمليات. كما يتم توليد المعرفات التقنية آلياً لضمان توافق فلاتر البحث في الشكاوى.' 
                : 'System prevents deleting departments with active staff to ensure data integrity. IDs are auto-generated for reporting consistency.'}
            </p>
         </div>
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-premium-gradient p-6 text-white relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
            <DialogHeader className="relative z-10">
              <DialogTitle className="text-xl font-black uppercase">{editingDept ? (isRtl ? 'تعديل القسم' : 'Edit Department') : (isRtl ? 'إضافة قسم جديد' : 'Add New Dept')}</DialogTitle>
              <DialogDescription className="text-white/70 font-medium text-xs">{isRtl ? 'أدخل مسمى القسم باللغتين العربية والإنجليزية' : 'Enter names in both languages'}</DialogDescription>
            </DialogHeader>
          </div>
          <div className="p-6 space-y-4">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('dept_name_ar')}</Label>
                <Input value={nameAr} onChange={e => setNameAr(e.target.value)} placeholder="مثلاً: إدارة البطاقات" className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl focus:bg-background transition-all" />
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('dept_name_en')}</Label>
                <Input value={nameEn} onChange={e => setNameEn(e.target.value)} placeholder="e.g. Card Management" className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl focus:bg-background transition-all ltr text-left" />
                <p className="text-[9px] text-muted-foreground font-bold px-1 opacity-60">
                   {isRtl ? '* يستخدم هذا الحقل لتوليد المعرف التقني للقسم (أحرف إنجليزية فقط).' : '* This field is used for technical ID generation (English only).'}
                </p>
             </div>
          </div>
          <DialogFooter className="p-6 bg-muted/20 border-t gap-3 flex flex-row justify-end">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)} className="font-bold text-xs h-11 px-6 rounded-xl">{t('cancel')}</Button>
            <Button onClick={handleSave} disabled={isSaving} className="bg-premium-gradient px-10 font-black border-none shadow-lg h-11 text-xs text-white rounded-xl">
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4 ml-1.5" /> {t('save')}</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent 
          className="max-w-[300px] rounded-xl border-none border-t-4 border-destructive shadow-2xl p-6 flex flex-col items-center text-center bg-card backdrop-blur-xl animate-in fade-in zoom-in-95 duration-300" 
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-destructive to-red-950 flex items-center justify-center shadow-xl shadow-red-900/10 mb-4 animate-in zoom-in duration-500">
            <XCircle className="w-8 h-8 text-white" />
          </div>

          <AlertDialogHeader className="space-y-1.5 mb-6 flex flex-col items-center">
            <AlertDialogTitle className="text-base font-black leading-tight text-foreground text-center">
              {t('delete_confirm_title')}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[11px] font-bold leading-relaxed text-muted-foreground/70 px-1 text-center">
              {isRtl 
                ? `هل أنت متأكد من حذف قسم "${itemToDelete?.nameAr}"؟ هذا الإجراء سيقوم بمسح القسم نهائياً من قاعدة البيانات.`
                : `Are you sure you want to delete "${itemToDelete?.nameEn}"? This action will permanently remove the department.`}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="w-full grid grid-cols-2 gap-3 mt-1">
            <AlertDialogCancel className="h-10 rounded-md font-bold text-xs border-none bg-muted hover:bg-muted/80 text-foreground transition-all">
              {t('cancel')}
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete} 
              className="h-10 bg-gradient-to-br from-destructive to-red-950 text-white hover:opacity-90 rounded-md font-black text-xs shadow-lg shadow-red-900/10 border-none transition-all active:scale-95"
            >
              {t('delete_btn')}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
