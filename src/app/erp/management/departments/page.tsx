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
  ShieldAlert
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, query, serverTimestamp, doc, where, getDocs } from 'firebase/firestore';

export default function DepartmentsManagement() {
  const { t, lang } = useERP();
  const { toast } = useToast();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');

  // Fetch Departments
  const deptsQuery = useMemoFirebase(() => collection(firestore, 'departments'), [firestore]);
  const { data: departments, isLoading } = useCollection(deptsQuery);

  // Staff Count per Department
  const [staffCounts, setStaffCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (departments) {
      const fetchCounts = async () => {
        const counts: Record<string, number> = {};
        for (const dept of departments) {
          const q = query(collection(firestore, 'users'), where('department', '==', dept.id));
          const snap = await getDocs(q);
          counts[dept.id] = snap.size;
        }
        setStaffCounts(counts);
      };
      fetchCounts();
    }
  }, [departments, firestore]);

  const filteredDepts = useMemo(() => {
    if (!departments) return [];
    return departments.filter(d => 
      d.nameAr.includes(search) || 
      d.nameEn.toLowerCase().includes(search.toLowerCase()) ||
      d.id.includes(search)
    );
  }, [departments, search]);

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

  // توليد المعرف التقني آلياً من الاسم الإنجليزي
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
        description: isRtl ? "يرجى إدخال اسم القسم بالعربية والإنجليزية" : "Please enter dept name in Arabic and English"
      });
      return;
    }

    setIsSaving(true);
    
    // إذا كان تعديل، نحافظ على المعرف القديم. إذا كان جديد، نولده آلياً.
    const deptId = editingDept ? editingDept.id : generateSlug(nameEn);

    const data = {
      nameAr,
      nameEn,
      id: deptId,
      updatedAt: serverTimestamp()
    };

    try {
      if (editingDept) {
        updateDocumentNonBlocking(doc(firestore, 'departments', editingDept.id), data);
      } else {
        addDocumentNonBlocking(collection(firestore, 'departments'), { ...data, createdAt: serverTimestamp() });
      }
      setIsModalOpen(false);
      toast({ variant: "success", title: isRtl ? "تم الحفظ بنجاح" : "Saved successfully" });
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const staffInDept = staffCounts[id] || 0;
    
    // منع الحذف في حال وجود موظفين
    if (staffInDept > 0) {
      toast({
        variant: "destructive",
        title: isRtl ? "لا يمكن حذف القسم" : "Cannot Delete Department",
        description: isRtl 
          ? `عذراً، يوجد ${staffInDept} موظف مسجل في هذا القسم. يجب نقلهم أولاً قبل التمكن من حذفه.` 
          : `Sorry, there are ${staffInDept} employees in this dept. Transfer them before deletion.`
      });
      return;
    }

    if (!window.confirm(isRtl ? 'هل أنت متأكد من حذف هذا القسم؟' : 'Are you sure you want to delete this department?')) return;
    
    deleteDocumentNonBlocking(doc(firestore, 'departments', id));
    toast({ variant: "success", title: isRtl ? "تم حذف القسم" : "Department deleted" });
  };

  if (isLoading) return (
    <div className="h-64 flex flex-col items-center justify-center gap-4 opacity-40">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase tracking-widest">{t('loading')}</p>
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-700 pb-10" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
            <LayoutGrid className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">{t('manage_departments')}</h1>
            <p className="text-muted-foreground text-xs font-medium max-w-lg">{t('departments_desc')}</p>
          </div>
        </div>
        <Button onClick={handleOpenAdd} className="bg-premium-gradient border-none font-black gap-2 h-11 px-8 shadow-xl shadow-primary/20 text-white rounded-md active:scale-95 transition-all">
          <Plus className="w-4 h-4" /> {t('add_department')}
        </Button>
      </div>

      <div className="bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-md border border-border shadow-sm flex items-center gap-3">
        <div className="relative flex-1 group">
          <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
          <Input 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={cn("h-10 bg-background border-border/50 rounded-md text-sm font-bold focus:ring-4 focus:ring-primary/5 transition-all", isRtl ? "pr-10" : "pl-10")} 
            placeholder={t('search_placeholder')} 
          />
        </div>
        <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground" onClick={() => setSearch('')}>
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="h-14 border-b-border/30">
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('departments')}</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{isRtl ? 'المعرف التقني' : 'Technical ID'}</TableHead>
              <TableHead className="text-center font-black uppercase tracking-widest text-[10px]">{t('staff_count')}</TableHead>
              <TableHead className="text-center font-black uppercase tracking-widest text-[10px]">{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredDepts.length > 0 ? filteredDepts.map((dept) => (
              <TableRow key={dept.id} className="hover:bg-muted/10 transition-colors h-16 border-b-border/20 last:border-0">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary shadow-sm">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-black">{isRtl ? dept.nameAr : dept.nameEn}</span>
                      <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">{isRtl ? dept.nameEn : dept.nameAr}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-[10px] text-muted-foreground ltr">{dept.id}</TableCell>
                <TableCell className="text-center">
                  <Badge variant="outline" className="bg-primary/5 text-primary border-none text-[11px] font-black px-3 py-1 rounded-md">
                    <Users className="w-3.5 h-3.5 ml-1.5 opacity-50" /> {staffCounts[dept.id] || 0}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted transition-colors rounded-md">
                        <MoreVertical className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-48 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5">
                      <DropdownMenuItem onClick={() => handleOpenEdit(dept)} className="gap-2 text-xs py-3 rounded-lg hover:bg-primary/5 cursor-pointer">
                        <Edit className="w-4 h-4 text-blue-500" /> {t('edit')}
                      </DropdownMenuItem>
                      <div className="h-px bg-muted my-1" />
                      <DropdownMenuItem onClick={() => handleDelete(dept.id)} className="gap-2 text-xs py-3 rounded-lg text-destructive hover:bg-destructive/5 cursor-pointer">
                        <Trash2 className="w-4 h-4" /> {t('delete')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={4} className="h-48 text-center">
                  <div className="flex flex-col items-center justify-center gap-3 opacity-30 italic">
                    <AlertCircle className="w-12 h-12" />
                    <p className="text-sm font-bold">{t('no_departments')}</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl flex items-start gap-4">
         <div className="p-2.5 bg-background rounded-lg shadow-sm text-blue-600 border border-border/50">
            <ShieldAlert className="w-5 h-5" />
         </div>
         <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-tight">{isRtl ? 'قواعد حماية الهيكل التنظيمي' : 'Structure Protection Rules'}</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              {isRtl 
                ? 'لا يسمح النظام بحذف أي قسم يحتوي على موظفين نشطين لضمان عدم ضياع المهام والإحصائيات. كما يتم توليد المعرفات آلياً للحفاظ على دقة التقارير.' 
                : 'System prevents deleting departments with active staff to ensure data integrity. IDs are auto-generated for reporting accuracy.'}
            </p>
         </div>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-premium-gradient p-6 text-white relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
            <DialogHeader className="relative z-10">
              <DialogTitle className="text-xl font-black uppercase tracking-tight">
                {editingDept ? (isRtl ? 'تعديل القسم' : 'Edit Department') : t('add_department')}
              </DialogTitle>
              <DialogDescription className="text-white/70 font-medium text-xs">
                {isRtl ? 'إدخال مسمى القسم بالعربية والإنجليزية' : 'Enter department name in Arabic and English'}
              </DialogDescription>
            </DialogHeader>
          </div>
          <div className="p-6 space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('dept_name_ar')}</Label>
                <Input value={nameAr} onChange={e => setNameAr(e.target.value)} placeholder="مثلاً: إدارة البطاقات المصرفية" className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl focus:bg-background transition-all" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('dept_name_en')}</Label>
                <Input value={nameEn} onChange={e => setNameEn(e.target.value)} placeholder="e.g. Bank Cards Department" className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl ltr focus:bg-background transition-all" />
              </div>
            </div>
          </div>
          <DialogFooter className="p-6 bg-muted/20 border-t gap-3 shrink-0 flex flex-row justify-end">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)} className="font-bold text-xs h-11 px-6 rounded-xl">{t('cancel')}</Button>
            <Button onClick={handleSave} disabled={isSaving} className="bg-premium-gradient px-10 font-black border-none shadow-lg h-11 text-xs text-white rounded-xl active:scale-95 transition-all">
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4 ml-1.5" /> {t('save')}</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}