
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
  XCircle,
  Lock,
  Zap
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
import { useFirestore, useCollection, useMemoFirebase, moveToTrash, logAuditAction } from '@/firebase';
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
  const [isDeleting, setIsDeleting] = useState(false);
  
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<any>(null);

  const deptsQuery = useMemoFirebase(() => collection(firestore, 'departments'), [firestore]);
  const { data: dynamicDepartments, isLoading } = useCollection(deptsQuery);

  const [staffCounts, setStaffCounts] = useState<Record<string, number>>({});

  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');

  // Define System/Fixed Departments
  const SYSTEM_DEPT_IDS = ['customer_service', 'call_center'];

  const allDepts = useMemo(() => {
    const dynamic = dynamicDepartments || [];
    
    // Create base system departments structure
    const system = [
      { 
        id: 'customer_service', 
        nameAr: 'خدمة العملاء', 
        nameEn: 'Customer Service', 
        isSystem: true,
        createdAt: null 
      },
      { 
        id: 'call_center', 
        nameAr: 'مركز الاتصال', 
        nameEn: 'Call Center', 
        isSystem: true,
        createdAt: null
      }
    ];
    
    // Merge logic: System depts take priority, but can be "enriched" by Firestore if data exists
    const mergedMap = new Map();
    
    system.forEach(s => mergedMap.set(s.id, s));
    dynamic.forEach(d => {
      const existing = mergedMap.get(d.id);
      mergedMap.set(d.id, { ...d, isSystem: !!existing });
    });

    return Array.from(mergedMap.values());
  }, [dynamicDepartments]);

  useEffect(() => {
    if (allDepts.length > 0 && firestore) {
      const fetchCounts = async () => {
        const counts: Record<string, number> = {};
        for (const dept of allDepts) {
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
  }, [allDepts, firestore]);

  const filteredDepts = useMemo(() => {
    return allDepts.filter(d => {
      const matchesSearch = 
        d.nameAr.includes(search) || 
        d.nameEn.toLowerCase().includes(search.toLowerCase()) ||
        d.id.includes(search);
      
      return matchesSearch;
    }).sort((a, b) => {
      // System depts always on top
      if (a.isSystem && !b.isSystem) return -1;
      if (!a.isSystem && b.isSystem) return 1;
      return 0;
    });
  }, [allDepts, search]);

  const handleOpenAdd = () => {
    setEditingDept(null);
    setNameAr('');
    setNameEn('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (dept: any) => {
    if (dept.isSystem) return;
    setEditingDept(dept);
    setNameAr(dept.nameAr);
    setNameEn(dept.nameEn);
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!nameAr || !nameEn || !firestore || !userProfile) return;
    setIsSaving(true);
    const deptId = editingDept ? editingDept.id : nameEn.toLowerCase().replace(/\s+/g, '-');
    
    // Prevent accidental override of system IDs if someone tries to add them manually
    if (!editingDept && SYSTEM_DEPT_IDS.includes(deptId)) {
        toast({ variant: "destructive", title: isRtl ? "المعرف محجوز" : "ID Reserved" });
        setIsSaving(false);
        return;
    }

    try {
      const docRef = doc(firestore, 'departments', deptId);
      const data = { nameAr, nameEn, id: deptId, updatedAt: serverTimestamp() };
      
      if (editingDept) {
        await updateDoc(docRef, data);
        logAuditAction(firestore, { uid: userProfile.uid, name: userProfile.name }, `تعديل بيانات القسم: ${nameAr}`, 'UPDATE_DEPT', deptId, 'medium');
      } else {
        await setDoc(docRef, { ...data, createdAt: serverTimestamp() }, { merge: true });
        logAuditAction(firestore, { uid: userProfile.uid, name: userProfile.name }, `إضافة قسم جديد: ${nameAr}`, 'CREATE_DEPT', deptId, 'medium');
      }
      
      setIsModalOpen(false);
      toast({ variant: "success", title: t('save') });
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    } finally {
      setIsSaving(false);
    }
  };

  const openDeleteConfirm = (dept: any) => {
    if (dept.isSystem) return;
    setItemToDelete(dept);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!itemToDelete || !firestore || !userProfile) return;
    
    const staffInDept = staffCounts[itemToDelete.id] || 0;
    if (staffInDept > 0) {
      toast({
        variant: "destructive",
        title: isRtl ? "لا يمكن الحذف" : "Cannot Delete",
        description: isRtl ? `القسم يحتوي على ${staffInDept} موظفين. يرجى نقلهم أولاً.` : `Dept contains ${staffInDept} staff. Reassign them first.`
      });
      setIsDeleteDialogOpen(false);
      return;
    }

    setIsDeleting(true);
    try {
      const docRef = doc(firestore, 'departments', itemToDelete.id);
      await moveToTrash(firestore, docRef, 'DEPARTMENT', {
        uid: userProfile.uid,
        name: userProfile.name
      }, `حذف القسم المصرفي: ${itemToDelete.nameAr}`);

      toast({ variant: "success", title: isRtl ? "نُقل للسلة" : "Moved to Trash" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error" });
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  if (isLoading) return <div className="h-64 flex justify-center items-center opacity-40"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-6 animate-in fade-in duration-700 overflow-hidden pb-4" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="shrink-0 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm"><LayoutGrid className="w-6 h-6" /></div>
            <div className="flex flex-col"><h1 className="text-2xl font-black text-foreground tracking-tight uppercase">{t('manage_departments')}</h1><p className="text-muted-foreground text-xs font-medium">{t('departments_desc')}</p></div>
          </div>
          <Button onClick={handleOpenAdd} className="bg-premium-gradient border-none font-black gap-2 h-11 px-8 shadow-xl shadow-primary/20 text-white rounded-md"><Plus className="w-4 h-4" /> {t('add_department')}</Button>
        </div>
        <div className="bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-md border border-border shadow-sm flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] group">
            <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
            <Input value={search} onChange={e => setSearch(e.target.value)} className={cn("h-10 bg-background border-border/50 rounded-md text-sm font-bold", isRtl ? "pr-10" : "pl-10")} placeholder={t('search_placeholder')} />
          </div>
          <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive" onClick={() => setSearch('')}><RotateCcw className="w-4 h-4" /></Button>
        </div>
      </div>

      <Card className="flex-1 border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50 flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
          <table className="relative border-separate border-spacing-0 w-full text-sm">
            <thead className="sticky top-0 z-40 bg-muted">
              <tr className="h-14"><th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('departments')}</th><th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase text-[10px] px-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]">{isRtl ? 'المعرف' : 'ID'}</th><th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase text-[10px] px-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]">{t('staff_count')}</th><th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase text-[10px] px-4 shadow-[0_1px_0_rgba(0,0,0,0.05)] w-24">{t('actions')}</th></tr>
            </thead>
            <tbody className="bg-card">
              {filteredDepts.length > 0 ? filteredDepts.map((dept) => (
                <tr key={dept.id} className={cn("hover:bg-muted/10 transition-colors h-16 border-b-border/20 last:border-0", dept.isSystem && "bg-primary/[0.01]")}>
                  <td className="px-4 border-b border-border/30">
                    <div className="flex items-center gap-3">
                        <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center shadow-sm", dept.isSystem ? "bg-premium-gradient text-white" : "bg-primary/5 text-primary")}>
                            {dept.isSystem ? <ShieldAlert className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
                        </div>
                        <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-black">{isRtl ? dept.nameAr : dept.nameEn}</span>
                                {dept.isSystem && <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary bg-primary/5 px-1.5 py-0 rounded flex gap-1 items-center"><Lock className="w-2.5 h-2.5" /> {isRtl ? 'نظام' : 'System'}</Badge>}
                            </div>
                            <span className="text-[10px] text-muted-foreground font-bold uppercase opacity-60">{isRtl ? dept.nameEn : dept.nameAr}</span>
                        </div>
                    </div>
                  </td>
                  <td className="px-4 border-b border-border/30 font-mono text-[10px] text-muted-foreground ltr text-center">{dept.id}</td>
                  <td className="px-4 border-b border-border/30 text-center"><Badge variant="outline" className="bg-primary/5 text-primary border-none text-[11px] font-black px-3 py-1 rounded-md"><Users className="w-3.5 h-3.5 ml-1.5 rtl:ml-0 rtl:mr-1.5 opacity-50" /> {staffCounts[dept.id] || 0}</Badge></td>
                  <td className="px-4 border-b border-border/30 text-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 rounded-md"><MoreVertical className="w-4 h-4 text-muted-foreground" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-56 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5 bg-card">
                        {!dept.isSystem ? (
                            <>
                                <DropdownMenuItem onClick={() => handleOpenEdit(dept)} className="gap-2 text-[11px] py-3 rounded-lg hover:bg-primary/5 cursor-pointer"><Edit className="w-4 h-4 text-blue-500" /> {t('edit')}</DropdownMenuItem>
                                <div className="h-px bg-muted my-1" />
                                <DropdownMenuItem onClick={() => openDeleteConfirm(dept)} className="gap-2 text-[11px] py-3 rounded-lg text-destructive hover:bg-destructive/5 cursor-pointer"><Trash2 className="w-4 h-4" /> {t('delete')}</DropdownMenuItem>
                            </>
                        ) : (
                            <div className="p-3 text-[10px] font-black text-muted-foreground text-center flex flex-col items-center gap-2 opacity-60">
                                <Lock className="w-4 h-4 text-primary" />
                                <span>{isRtl ? 'قسم أساسي محمي من التعديل' : 'Core system department'}</span>
                            </div>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              )) : <tr><td colSpan={4} className="h-48 text-center opacity-30 italic">{t('no_departments')}</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal for adding/editing (Dynamic depts only) */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-premium-gradient p-6 text-white shrink-0"><DialogHeader><DialogTitle className="text-xl font-black uppercase tracking-tight">{editingDept ? t('edit') : t('add_department')}</DialogTitle></DialogHeader></div>
          <div className="p-6 space-y-6">
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('dept_name_ar')}</Label><Input value={nameAr} onChange={e => setNameAr(e.target.value)} placeholder="مثلاً: إدارة البطاقات" className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl focus:bg-background transition-all" /></div>
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('dept_name_en')}</Label><Input value={nameEn} onChange={e => setNameEn(e.target.value)} placeholder="e.g. Card Management" className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl ltr text-left focus:bg-background transition-all" /></div>
             
             <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl flex gap-3 shadow-inner">
                <Zap className="w-4 h-4 text-primary shrink-0" />
                <p className="text-[10px] text-muted-foreground font-medium leading-relaxed">{isRtl ? 'سيتم استخدام الاسم الإنجليزي كمعرف تقني وحيد للقسم في النظام.' : 'The English name will be used as a unique system ID for the department.'}</p>
             </div>
          </div>
          <DialogFooter className="p-6 bg-muted/20 border-t gap-3 flex flex-row justify-end">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)} className="font-bold text-xs h-11 px-6 rounded-xl hover:bg-muted/50 transition-all">{t('cancel')}</Button>
            <Button onClick={handleSave} disabled={isSaving || !nameAr || !nameEn} className="bg-premium-gradient px-12 font-black border-none shadow-lg shadow-primary/20 h-11 text-xs text-white rounded-xl active:scale-95 transition-all">{isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4" /> {t('save')}</>}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="max-w-[300px] rounded-xl border-none border-t-4 border-red-600 shadow-2xl p-6 flex flex-col items-center text-center bg-card animate-in fade-in zoom-in-95 duration-300" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-600 to-red-950 flex items-center justify-center shadow-xl shadow-red-900/10 mb-4 animate-in zoom-in duration-500"><Trash2 className="w-6 h-6 text-white" /></div>
          <AlertDialogHeader className="space-y-1.5 mb-6 flex flex-col items-center">
            <AlertDialogTitle className="text-base font-black leading-tight text-foreground text-center">{isRtl ? 'نقل القسم للسلة؟' : 'Move Dept to Trash?'}</AlertDialogTitle>
            <AlertDialogDescription className="text-[11px] font-bold leading-relaxed text-muted-foreground/70 px-1 text-center">{isRtl ? `هل تريد نقل قسم "${itemToDelete?.nameAr}" لسلة المحذوفات؟` : `Move "${itemToDelete?.nameEn}" to recycle bin?`}</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="w-full flex flex-col gap-2 mt-1">
            <Button onClick={handleDelete} disabled={isDeleting} className="h-11 bg-gradient-to-br from-red-600 to-red-950 text-white font-black text-xs shadow-lg transition-all active:scale-95 rounded-xl">{isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRtl ? 'نقل للسلة الآن' : 'Move to Trash')}</Button>
            <Button variant="ghost" onClick={() => setIsDeleteDialogOpen(false)} className="h-10 rounded-xl font-bold text-xs hover:bg-muted text-muted-foreground transition-all">{t('cancel')}</Button>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
