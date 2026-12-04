
'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  BookOpen, 
  Edit, 
  Save, 
  MessageSquare, 
  Sparkles, 
  Loader2, 
  MoreVertical, 
  Check,
  HelpCircle,
  ArrowRightLeft,
  Calendar,
  Download,
  RotateCcw,
  Trash2,
  XCircle,
  Clock,
  ChevronDown,
  ShieldCheck,
  ShieldAlert,
  Power,
  PowerOff
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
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
  useFirestore, 
  useDoc, 
  useCollection, 
  useMemoFirebase,
  setDocumentNonBlocking,
  addDocumentNonBlocking,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking
} from '@/firebase';
import { doc, collection, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { format } from 'date-fns';

type FAQItem = {
  id: string;
  question: string;
  answer: string;
  status: 'active' | 'inactive';
  createdAt?: any;
  updatedAt?: any;
};

type ConfirmActionType = 'DELETE' | 'ACTIVATE' | 'DEACTIVATE' | null;

export default function KnowledgeBase() {
  const { t, lang } = useERP();
  const { toast } = useToast();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);
  const isRtl = lang === 'ar';

  const [activeTab, setActiveTab] = useState<'faq' | 'source'>('faq');
  const [isSavingSource, setIsSavingSource] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  
  // Editor Modal States
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FAQItem | null>(null);
  const [tempQuestion, setTempQuestion] = useState('');
  const [tempAnswer, setTempAnswer] = useState('');
  const [isFaqSaving, setIsFaqSaving] = useState(false);

  // Confirmation States
  const [confirmType, setConfirmActionType] = useState<ConfirmActionType>(null);
  const [targetItem, setTargetItem] = useState<FAQItem | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Firestore Sync: General Knowledge Source
  const sourceRef = useMemoFirebase(() => doc(firestore, 'settings', 'knowledge'), [firestore]);
  const { data: sourceData, isLoading: isSourceLoading } = useDoc(sourceRef);
  const [localSourceText, setLocalSourceText] = useState('');

  useEffect(() => {
    if (sourceData) {
      setLocalSourceText(sourceData.sourceText || '');
    }
  }, [sourceData]);

  // Firestore Sync: FAQs
  const faqsQuery = useMemoFirebase(() => 
    query(collection(firestore, 'faqs'), orderBy('createdAt', 'desc'))
  , [firestore]);
  const { data: realFaqs, isLoading: isFaqsLoading } = useCollection<FAQItem>(faqsQuery);

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredFaqs = useMemo(() => {
    if (!realFaqs) return [];
    return realFaqs.filter(f => {
      const matchesSearch = f.question?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           f.answer?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const itemDate = f.createdAt?.toDate();
      const itemDateStr = itemDate ? format(itemDate, 'yyyy-MM-dd') : '';
      const matchesFrom = !dateFrom || itemDateStr >= dateFrom;
      const matchesTo = !dateTo || itemDateStr <= dateTo;

      return matchesSearch && matchesFrom && matchesTo;
    });
  }, [realFaqs, searchTerm, dateFrom, dateTo]);

  const handleSaveKnowledge = async () => {
    if (!firestore) return;
    setIsSavingSource(true);
    try {
      await setDocumentNonBlocking(sourceRef, {
        sourceText: localSourceText,
        updatedAt: serverTimestamp()
      }, { merge: true });
      
      toast({
        variant: "success",
        title: isRtl ? 'تم تحديث المرجع العام' : 'Source Updated',
        description: isRtl ? 'تم حفظ التغييرات في مصدر المعرفة بنجاح.' : 'Knowledge source changes saved successfully.'
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Error Saving" });
    } finally {
      setIsSavingSource(false);
    }
  };

  const openAddDialog = () => {
    setEditingFaq(null);
    setTempQuestion('');
    setTempAnswer('');
    setIsDialogOpen(true);
  };

  const openEditDialog = (faq: FAQItem) => {
    setEditingFaq(faq);
    setTempQuestion(faq.question);
    setTempAnswer(faq.answer);
    setIsDialogOpen(true);
  };

  const handleSaveFaq = async () => {
    if (!tempQuestion.trim() || !tempAnswer.trim() || !firestore) return;
    setIsFaqSaving(true);
    try {
      if (editingFaq) {
        updateDocumentNonBlocking(doc(firestore, 'faqs', editingFaq.id), {
          question: tempQuestion,
          answer: tempAnswer,
          updatedAt: serverTimestamp()
        });
        toast({ title: isRtl ? 'تم تحديث السؤال' : 'FAQ Updated' });
      } else {
        addDocumentNonBlocking(collection(firestore, 'faqs'), {
          question: tempQuestion,
          answer: tempAnswer,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        toast({ variant: "success", title: isRtl ? 'تمت الإضافة' : 'Created' });
      }
      setIsDialogOpen(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    } finally {
      setIsFaqSaving(false);
    }
  };

  const openConfirm = (item: FAQItem, type: ConfirmActionType) => {
    setTargetItem(item);
    setConfirmActionType(type);
    setIsConfirmOpen(true);
  };

  const executeConfirmAction = async () => {
    if (!targetItem || !confirmType || !firestore) return;
    setIsProcessing(true);
    try {
      const docRef = doc(firestore, 'faqs', targetItem.id);
      if (confirmType === 'DELETE') {
        deleteDocumentNonBlocking(docRef);
        toast({ title: isRtl ? 'تم الحذف النهائي' : 'Permanently Deleted' });
      } else {
        const newStatus = confirmType === 'ACTIVATE' ? 'active' : 'inactive';
        updateDocumentNonBlocking(docRef, { 
          status: newStatus, 
          updatedAt: serverTimestamp() 
        });
        toast({ 
          variant: newStatus === 'active' ? "success" : "default",
          title: newStatus === 'active' ? (isRtl ? 'تم التنشيط' : 'Activated') : (isRtl ? 'تم إلغاء التنشيط' : 'Deactivated')
        });
      }
      setIsConfirmOpen(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExport = () => {
    if (filteredFaqs.length === 0) return;
    const headers = isRtl ? "السؤال,الإجابة,الحالة,تاريخ الإضافة\n" : "Question,Answer,Status,Created At\n";
    const rows = filteredFaqs.map(f => {
      const dateStr = f.createdAt ? format(f.createdAt.toDate(), 'yyyy-MM-dd') : '---';
      const statusStr = f.status === 'active' ? (isRtl ? 'نشط' : 'Active') : (isRtl ? 'غير نشط' : 'Inactive');
      return `"${f.question.replace(/"/g, '""')}","${f.answer.replace(/"/g, '""')}",${statusStr},${dateStr}`;
    }).join("\n");
    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `faqs_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
    toast({ title: isRtl ? "تم التصدير بنجاح" : "Exported Successfully" });
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setDateFrom('');
    setDateTo('');
  };

  if (!mounted) return null;

  return (
    <Tabs 
      value={activeTab} 
      onValueChange={(v: any) => setActiveTab(v)} 
      className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-500 overflow-hidden" 
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* 1. Page Header (Sticky) */}
      <div className="shrink-0 bg-background z-50 border-b border-border/50 pb-3">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-primary/10 rounded-md flex items-center justify-center text-primary border border-primary/10 shadow-sm">
              <BookOpen className="w-5.5 h-5.5" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-black text-foreground tracking-tight uppercase leading-none mb-1">{t('knowledge_base')}</h1>
              <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider opacity-60">إدارة المراجع واختصارات الردود لضمان جودة الردود الذكية</p>
            </div>
          </div>
          
          <Button 
            onClick={() => setActiveTab(activeTab === 'faq' ? 'source' : 'faq')}
            variant="outline"
            className="h-9 px-5 font-black gap-2 border-primary/20 bg-card hover:bg-primary/5 text-primary rounded-md shadow-sm transition-all text-xs"
          >
            <ArrowRightLeft className="w-4 h-4" />
            {activeTab === 'faq' ? (isRtl ? 'الانتقال لمصدر المعرفة العام' : 'Switch to Source') : (isRtl ? 'الانتقال للأسئلة الشائعة' : 'Switch to FAQs')}
          </Button>
        </div>
      </div>

      {/* 2. Control Toolbar (Sticky) */}
      <div className="shrink-0 bg-card/80 backdrop-blur-md border-b sticky top-0 z-40 py-2">
        <div className="flex flex-col md:flex-row items-center gap-3">
          
          {/* Main Actions Group (Search & Add) - RTL Optimized */}
          <div className="flex items-center gap-2 flex-1 w-full">
            <div className="relative flex-1 group">
              <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
              <Input 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={cn("h-10 bg-background border-border/50 rounded-md text-[11px] font-bold focus:ring-4 focus:ring-primary/5 transition-all", isRtl ? "pr-10" : "pl-10")} 
                placeholder={isRtl ? 'ابحث في محتوى الأسئلة...' : 'Search questions...'} 
              />
            </div>

            {activeTab === 'faq' && (
              <Button onClick={openAddDialog} className="h-10 px-6 bg-premium-gradient border-none font-black text-white gap-2 shadow-lg shadow-primary/20 rounded-md hover:scale-[1.02] active:scale-95 transition-all text-xs">
                <Plus className="w-4 h-4" /> {t('add_faq')}
              </Button>
            )}
            
            {activeTab === 'source' && (
              <Button onClick={handleSaveKnowledge} disabled={isSavingSource} className="h-10 px-8 bg-premium-gradient border-none font-black text-white gap-2 shadow-lg shadow-primary/20 rounded-md active:scale-95 transition-all text-xs">
                {isSavingSource ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> {isRtl ? 'تحديث الذكاء الاصطناعي' : 'Update AI'}</>}
              </Button>
            )}
          </div>

          {/* Secondary Tools Group (Filters & Export) */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            {activeTab === 'faq' && (
              <>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("h-10 px-3 gap-2 border-border font-bold text-xs bg-background transition-all rounded-md shadow-sm", (dateFrom || dateTo) && "bg-primary text-white border-primary")}>
                      <Calendar className="w-4 h-4 text-primary" /> {t('period')}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"} dir={isRtl ? 'rtl' : 'ltr'}>
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <Label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</Label>
                        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full h-9 px-2 rounded-md border text-xs font-bold bg-background outline-none" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</Label>
                        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full h-9 px-2 rounded-md border text-xs font-bold bg-background outline-none" />
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>

                <Button variant="outline" onClick={handleExport} className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted rounded-md shadow-sm transition-all">
                  <Download className="w-4 h-4 text-green-600" /> {t('export')}
                </Button>

                <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive rounded-md transition-colors" onClick={handleResetFilters}>
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 3. Content Area - Scrollable with Sticky Table Header */}
      <div className="flex-1 overflow-hidden min-h-0 bg-muted/5">
        <TabsContent value="faq" className="m-0 h-full border-none outline-none focus-visible:ring-0 flex flex-col">
          <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
            <table className="relative border-separate border-spacing-0 w-full text-sm">
              <thead className="sticky top-0 z-30">
                <tr className="bg-muted">
                  {/* Table Column Order: Question (Right), Answer (Middle), Actions (Left) */}
                  <th className={cn("sticky top-0 z-30 bg-muted border-b h-12 font-black uppercase text-[10px] tracking-widest px-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>
                    {t('question')}
                  </th>
                  <th className={cn("sticky top-0 z-30 bg-muted border-b h-12 font-black uppercase text-[10px] tracking-widest px-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>
                    {t('answer')}
                  </th>
                  <th className="sticky top-0 z-30 bg-muted border-b h-12 text-center font-black uppercase text-[10px] tracking-widest w-24 shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4">
                    {t('actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-card">
                {isFaqsLoading ? (
                  <tr><td colSpan={3} className="h-48 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary opacity-30" /></td></tr>
                ) : filteredFaqs.length > 0 ? filteredFaqs.map((faq) => (
                  <tr key={faq.id} className="hover:bg-primary/[0.02] transition-colors border-b-border/20 last:border-0 h-16 group">
                    <td className={cn("px-4 border-b border-border/30", isRtl ? "text-right" : "text-left")}>
                      <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-md bg-primary/5 text-primary flex items-center justify-center shrink-0 border border-primary/5 shadow-sm group-hover:scale-110 transition-transform"><HelpCircle className="w-4 h-4" /></div>
                         <div className="flex flex-col gap-0.5">
                            <span className="font-black text-[12px] text-foreground leading-tight line-clamp-1">{faq.question}</span>
                            <div className="flex items-center gap-2">
                               <Badge variant="outline" className={cn(
                                 "text-[8px] font-black uppercase border-none px-1.5 py-0.5",
                                 faq.status === 'inactive' ? "bg-muted text-muted-foreground" : "bg-green-500/10 text-green-600"
                               )}>
                                 {faq.status === 'inactive' ? (isRtl ? 'غير نشط' : 'Inactive') : (isRtl ? 'نشط' : 'Active')}
                               </Badge>
                            </div>
                         </div>
                      </div>
                    </td>
                    <td className={cn("px-4 border-b border-border/30", isRtl ? "text-right" : "text-left")}>
                      <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-md bg-green-500/5 text-green-600 flex items-center justify-center shrink-0 border border-green-500/5 shadow-sm"><MessageSquare className="w-4 h-4" /></div>
                         <p className="text-[11px] font-medium text-muted-foreground leading-snug line-clamp-2 italic opacity-80">{faq.answer}</p>
                      </div>
                    </td>
                    <td className="px-4 border-b border-border/30 text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-md hover:bg-muted transition-colors"><MoreVertical className="w-4 h-4 text-muted-foreground" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-56 font-bold border-primary/5 shadow-2xl rounded-md p-1.5 bg-card">
                          <DropdownMenuItem onClick={() => openEditDialog(faq)} className="gap-2 text-[11px] py-3 rounded-md hover:bg-primary/5 cursor-pointer">
                            <Edit className="w-4 h-4 text-blue-500" /> {t('edit')}
                          </DropdownMenuItem>
                          
                          <DropdownMenuItem 
                            onClick={() => openConfirm(faq, faq.status === 'active' ? 'DEACTIVATE' : 'ACTIVATE')}
                            className={cn("gap-2 text-[11px] py-3 rounded-md cursor-pointer", faq.status === 'active' ? "text-orange-600 hover:bg-orange-50" : "text-green-600 hover:bg-green-50")}
                          >
                            {faq.status === 'active' ? <PowerOff className="w-4 h-4" /> : <Power className="w-4 h-4" />}
                            {faq.status === 'active' ? (isRtl ? 'إلغاء التنشيط' : 'Deactivate') : (isRtl ? 'تنشيط السؤال' : 'Activate')}
                          </DropdownMenuItem>

                          <div className="h-px bg-muted my-1" />
                          
                          <DropdownMenuItem 
                            onClick={() => openConfirm(faq, 'DELETE')}
                            className="gap-2 text-[11px] py-3 rounded-md text-destructive hover:bg-destructive/5 cursor-pointer font-black"
                          >
                            <Trash2 className="w-4 h-4" /> {t('delete')}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={3} className="h-64 text-center">
                      <div className="flex flex-col items-center justify-center gap-4 text-muted-foreground/30 italic">
                        <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center"><Search className="w-8 h-8 opacity-20" /></div>
                        <p className="text-sm font-black text-foreground/40">{isRtl ? 'لا توجد بيانات مطابقة للبحث' : 'No matching data found'}</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="source" className="m-0 h-full border-none outline-none focus-visible:ring-0 overflow-y-auto custom-scrollbar p-6">
          <Card className="border-none shadow-sm bg-card rounded-md overflow-hidden border border-border/50 h-full flex flex-col">
            <CardHeader className="bg-muted/10 border-b pb-4 shrink-0">
               <div className="flex justify-between items-center">
                  <div className="space-y-1">
                    <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                      <Sparkles className="w-4 h-4" /> {t('knowledge_source')}
                    </CardTitle>
                    <CardDescription className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">المستند المرجعي الأساسي الذي يعتمد عليه الذكاء الاصطناعي</CardDescription>
                  </div>
                  <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-[9px] font-black uppercase px-3 py-1 rounded-sm">V 1.2.0</Badge>
               </div>
            </CardHeader>
            <CardContent className="p-0 flex-1 min-h-0">
               {isSourceLoading ? (
                 <div className="h-full flex items-center justify-center opacity-20"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>
               ) : (
                 <Textarea 
                    className={cn(
                      "h-full min-h-[400px] resize-none text-[13px] font-medium leading-relaxed bg-transparent border-none focus-visible:ring-0 p-8 shadow-inner transition-all",
                      isRtl ? "text-right" : "text-left"
                    )}
                    placeholder="أدخل نصوص السياسات، الإجراءات، والتعليمات المصرفية هنا..."
                    value={localSourceText}
                    onChange={(e) => setLocalSourceText(e.target.value)}
                 />
               )}
            </CardContent>
          </Card>
        </TabsContent>
      </div>

      {/* Editor Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-xl rounded-md border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-premium-gradient p-6 text-white relative">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
             <DialogHeader className="relative z-10">
                <DialogTitle className="text-xl font-black">{editingFaq ? (isRtl ? 'تعديل الاختصار' : 'Edit Shortcut') : (isRtl ? 'إضافة سؤال شائع' : 'Add FAQ')}</DialogTitle>
                <DialogDescription className="text-white/70 font-medium text-xs mt-1">
                   {isRtl ? 'أدخل السؤال الشائع والإجابة النموذجية المعتمدة لظهورها للعملاء' : 'Enter FAQ and approved answer for customer view'}
                </DialogDescription>
             </DialogHeader>
          </div>
          <div className="p-8 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-primary" /> {t('question')}
                </Label>
                <Input 
                  placeholder={isRtl ? 'مثلاً: كيف يمكنني فتح حساب جديد؟' : 'e.g. How can I open an account?'} 
                  className="h-12 font-bold text-xs bg-muted/20 border-primary/10 rounded-md focus:bg-background transition-all px-4 shadow-inner" 
                  value={tempQuestion}
                  onChange={(e) => setTempQuestion(e.target.value)}
                />
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-primary" /> {t('answer')}
                </Label>
                <Textarea 
                  placeholder={isRtl ? 'اكتب الإجابة النموذجية التفصيلية هنا...' : 'Type the model answer here...'} 
                  className="min-h-[160px] font-medium text-xs bg-muted/20 border-primary/10 rounded-md resize-none focus:bg-background transition-all p-4 leading-relaxed shadow-inner" 
                  value={tempAnswer}
                  onChange={(e) => setTempAnswer(e.target.value)}
                />
             </div>
          </div>
          <DialogFooter className="p-6 bg-muted/20 border-t gap-3 flex flex-row justify-end">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="font-bold text-xs h-11 px-8 rounded-md hover:bg-muted/50 transition-all">{t('cancel')}</Button>
             <Button 
                onClick={handleSaveFaq}
                disabled={isFaqSaving || !tempQuestion.trim() || !tempAnswer.trim()}
                className="bg-premium-gradient px-12 font-black border-none shadow-lg shadow-primary/20 h-11 text-xs text-white rounded-md active:scale-95 transition-all"
             >
                {isFaqSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : t('save')}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog for Sensitive Actions */}
      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent className="max-w-[340px] rounded-xl border-none shadow-2xl p-0 overflow-hidden bg-card animate-in fade-in zoom-in-95 duration-300">
           <div className={cn(
             "p-6 text-white flex flex-col items-center text-center gap-4",
             confirmType === 'DELETE' ? "bg-gradient-to-br from-red-600 to-red-800" :
             confirmType === 'DEACTIVATE' ? "bg-gradient-to-br from-orange-500 to-orange-700" :
             "bg-premium-gradient"
           )}>
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-xl">
                 {confirmType === 'DELETE' && <Trash2 className="w-8 h-8" />}
                 {confirmType === 'DEACTIVATE' && <PowerOff className="w-8 h-8" />}
                 {confirmType === 'ACTIVATE' && <Power className="w-8 h-8" />}
              </div>
              <div className="space-y-1">
                 <h3 className="text-lg font-black">{isRtl ? 'تأكيد الإجراء الإداري' : 'Confirm Action'}</h3>
                 <p className="text-white/70 text-[11px] font-medium leading-relaxed">
                    {isRtl ? `أنت على وشك تنفيذ إجراء على السؤال الشائع المختار` : `You are about to perform an action on the selected FAQ`}
                 </p>
              </div>
           </div>

           <div className="p-6 space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
              <div className="p-4 bg-muted/40 rounded-xl border border-border/50 text-center">
                 <p className="text-xs font-bold text-foreground leading-relaxed">
                    {confirmType === 'DELETE' && (isRtl ? 'حذف السؤال نهائياً من قاعدة البيانات؟ لا يمكن التراجع عن هذا الفعل.' : 'Delete FAQ permanently? This cannot be undone.')}
                    {confirmType === 'DEACTIVATE' && (isRtl ? 'هل تريد إلغاء تنشيط السؤال؟ سيختفي من واجهة العميل فوراً.' : 'Deactivate FAQ? It will be hidden from customer app.')}
                    {confirmType === 'ACTIVATE' && (isRtl ? 'هل تريد إعادة تنشيط السؤال؟ سيظهر للعملاء مجدداً.' : 'Reactivate FAQ? It will be visible to customers.')}
                 </p>
              </div>

              <div className="flex flex-col gap-2">
                 <Button 
                   disabled={isProcessing}
                   onClick={executeConfirmAction}
                   className={cn(
                     "w-full h-12 rounded-xl font-black text-xs shadow-lg transition-all active:scale-95 border-none",
                     confirmType === 'DELETE' ? "bg-red-600 hover:bg-red-700 shadow-red-500/20" :
                     confirmType === 'DEACTIVATE' ? "bg-orange-600 hover:bg-orange-700 shadow-orange-500/20" :
                     "bg-premium-gradient shadow-primary/20"
                   )}
                 >
                   {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRtl ? 'تأكيد التنفيذ' : 'Confirm & Execute')}
                 </Button>
                 <Button 
                   variant="ghost" 
                   disabled={isProcessing}
                   onClick={() => setIsConfirmOpen(false)}
                   className="w-full h-10 text-[11px] font-bold text-muted-foreground hover:bg-muted/50"
                 >
                   {t('cancel')}
                 </Button>
              </div>
           </div>
        </AlertDialogContent>
      </AlertDialog>
    </Tabs>
  );
}
