
'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Database, 
  Plus, 
  Search, 
  FileText, 
  CheckCircle2,
  Trash2,
  RefreshCcw,
  BookOpen,
  Filter,
  Bot,
  Edit,
  Save,
  MessageSquare,
  Sparkles,
  Zap,
  Info,
  Loader2,
  AlertTriangle,
  MoreVertical,
  ChevronLeft,
  RotateCcw,
  Check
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
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

type FAQItem = {
  id: string;
  question: string;
  answer: string;
  createdAt?: any;
};

export default function KnowledgeBase() {
  const { t, lang } = useERP();
  const { toast } = useToast();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);
  const isRtl = lang === 'ar';

  const [activeTab, setActiveTab] = useState('faq');
  const [isSavingSource, setIsSavingSource] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FAQItem | null>(null);
  const [tempQuestion, setTempQuestion] = useState('');
  const [tempAnswer, setTempAnswer] = useState('');
  const [isFaqSaving, setIsFaqSaving] = useState(false);

  // 1. Fetch Source Text
  const sourceRef = useMemoFirebase(() => doc(firestore, 'settings', 'knowledge'), [firestore]);
  const { data: sourceData, isLoading: isSourceLoading } = useDoc(sourceRef);
  const [localSourceText, setLocalSourceText] = useState('');

  useEffect(() => {
    if (sourceData) {
      setLocalSourceText(sourceData.sourceText || '');
    }
  }, [sourceData]);

  // 2. Fetch FAQs
  const faqsQuery = useMemoFirebase(() => 
    query(collection(firestore, 'faqs'), orderBy('createdAt', 'desc'))
  , [firestore]);
  const { data: realFaqs, isLoading: isFaqsLoading } = useCollection<FAQItem>(faqsQuery);

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredFaqs = useMemo(() => {
    if (!realFaqs) return [];
    return realFaqs.filter(f => 
      f.question?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      f.answer?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [realFaqs, searchTerm]);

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
        title: isRtl ? 'تم الحفظ' : 'Saved',
        description: isRtl ? 'تم تحديث مصدر المعرفة العام بنجاح' : 'General knowledge source updated successfully',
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
        const faqDoc = doc(firestore, 'faqs', editingFaq.id);
        updateDocumentNonBlocking(faqDoc, {
          question: tempQuestion,
          answer: tempAnswer,
          updatedAt: serverTimestamp()
        });
        toast({ title: t('edit'), description: isRtl ? 'تم تعديل السؤال بنجاح' : 'FAQ item updated successfully' });
      } else {
        addDocumentNonBlocking(collection(firestore, 'faqs'), {
          question: tempQuestion,
          answer: tempAnswer,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        toast({ title: t('add'), description: isRtl ? 'تم إضافة السؤال الجديد' : 'New FAQ item added' });
      }
      setIsDialogOpen(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    } finally {
      setIsFaqSaving(false);
    }
  };

  const handleDeleteFaq = (id: string) => {
    if (!window.confirm(isRtl ? "حذف هذا السؤال نهائياً؟" : "Delete this FAQ permanently?")) return;
    const faqDoc = doc(firestore, 'faqs', id);
    deleteDocumentNonBlocking(faqDoc);
    toast({ variant: "destructive", title: t('delete'), description: isRtl ? 'تم حذف العنصر بنجاح' : 'Item deleted successfully' });
  };

  if (!mounted) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Fixed Upper Area */}
      <div className="shrink-0 space-y-6 pb-6 bg-background z-40 border-b border-border/10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div className="flex flex-col min-w-0">
              <h1 className="text-2xl font-black text-foreground tracking-tight truncate uppercase">{t('knowledge_base')}</h1>
              <p className="text-muted-foreground text-xs font-medium truncate max-w-md">
                {isRtl ? 'إدارة المراجع واختصارات الردود لمساعد وصال الذكي' : 'Manage references and shortcuts for Wissal Assistant'}
              </p>
            </div>
          </div>
          
          <div className="flex gap-2 w-full md:w-auto">
            <Button variant="outline" className="flex-1 md:flex-none font-bold gap-2 text-xs h-10 border-primary/10 px-5 group hover:bg-primary/5 transition-all">
              <RefreshCcw className="w-4 h-4 text-primary group-hover:rotate-180 transition-transform duration-700" /> {t('train_ai')}
            </Button>
          </div>
        </div>

        <Tabs defaultValue="faq" value={activeTab} onValueChange={setActiveTab} className="w-full">
           <div className="flex flex-col lg:flex-row justify-between items-center gap-4 bg-card/80 backdrop-blur-md p-2 rounded-xl border border-border shadow-sm transition-all">
              <TabsList className="bg-transparent border-none h-10 p-0 gap-1 shadow-none rounded-lg w-full lg:w-auto flex-nowrap overflow-x-auto justify-start shrink-0">
                  <TabsTrigger value="source" className="data-[state=active]:bg-primary data-[state=active]:text-white text-[11px] font-black rounded-md px-6 transition-all flex-1 md:flex-none gap-2 flex items-center">
                     <FileText className="w-3.5 h-3.5" /> 
                     <span>{t('knowledge_source')}</span>
                  </TabsTrigger>
                  <TabsTrigger value="faq" className="data-[state=active]:bg-primary data-[state=active]:text-white text-[11px] font-black rounded-md px-6 transition-all flex-1 md:flex-none gap-2 flex items-center">
                     <Zap className="w-3.5 h-3.5" /> 
                     <span>{t('faq_shortcuts')}</span>
                  </TabsTrigger>
              </TabsList>

              {activeTab === 'faq' && (
                 <div className="flex flex-1 items-center gap-3 w-full lg:max-w-xl animate-in slide-in-from-top-1 duration-300">
                    <div className="relative flex-1 group">
                       <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
                       <Input 
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className={cn("h-10 bg-background/50 border-border/50 text-[11px] font-bold w-full focus:ring-4 focus:ring-primary/5 transition-all shadow-inner", isRtl ? "pr-10" : "pl-10")} 
                          placeholder={isRtl ? 'البحث في الأسئلة أو الأجوبة...' : 'Search in questions or answers...'} 
                       />
                    </div>
                    <Button onClick={openAddDialog} className="bg-premium-gradient border-none font-black gap-2 h-10 px-8 shadow-lg shadow-primary/20 text-white text-[10px] hover:scale-[1.02] active:scale-95 transition-all shrink-0">
                       <Plus className="w-4 h-4" /> {t('add_faq')}
                    </Button>
                 </div>
              )}
           </div>
        </Tabs>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
           {/* Tab 1: General Knowledge Source */}
           <TabsContent value="source" className="h-full space-y-6 animate-in slide-in-from-bottom-2 duration-500 outline-none m-0 overflow-y-auto custom-scrollbar pb-20 pt-6">
              <Card className="border-none shadow-sm bg-card rounded-xl overflow-hidden border border-border/50">
                 <CardHeader className="bg-muted/10 border-b pb-4">
                    <div className="flex justify-between items-center gap-4">
                       <div className="space-y-0.5">
                          <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                             <Sparkles className="w-4 h-4 text-primary" /> {t('knowledge_source')}
                          </CardTitle>
                          <CardDescription className="text-[10px] font-bold text-muted-foreground/60">{t('knowledge_source_desc')}</CardDescription>
                       </div>
                       <Badge variant="outline" className="bg-primary/5 text-primary border-primary/10 text-[9px] font-black uppercase px-2 py-0.5 shrink-0">
                          {isRtl ? 'المصدر المعتمد' : 'Trusted Source'}
                       </Badge>
                    </div>
                 </CardHeader>
                 <CardContent className="p-4 md:p-6">
                    <div className="relative group">
                       {isSourceLoading ? (
                         <div className="min-h-[400px] flex items-center justify-center opacity-30"><Loader2 className="w-8 h-8 animate-spin" /></div>
                       ) : (
                         <Textarea 
                            className="min-h-[400px] md:min-h-[550px] resize-none text-sm font-medium leading-relaxed bg-muted/5 border-border/60 focus:bg-background focus:ring-4 focus:ring-primary/5 transition-all p-4 md:p-6 rounded-xl shadow-inner text-foreground placeholder:text-muted-foreground/40"
                            placeholder={t('source_placeholder')}
                            value={localSourceText}
                            onChange={(e) => setLocalSourceText(e.target.value)}
                         />
                       )}
                       <div className={cn("absolute bottom-4 hidden sm:flex items-center gap-2 text-[9px] font-black text-muted-foreground/60 bg-card/60 backdrop-blur-md px-2.5 py-1.5 rounded-lg border shadow-sm group-focus-within:opacity-100 transition-opacity", isRtl ? "left-4" : "right-4")}>
                          <Info className="w-3.5 h-3.5" /> {isRtl ? 'يتم تحديث المحرك فور الحفظ' : 'Engine updates on save'}
                       </div>
                    </div>
                    
                    <div className="mt-6 flex justify-end">
                       <Button 
                          onClick={handleSaveKnowledge}
                          disabled={isSavingSource}
                          className="w-full md:w-auto bg-premium-gradient border-none font-black gap-2 px-12 h-12 shadow-xl shadow-primary/20 text-white rounded-md text-sm active:scale-95 transition-all"
                       >
                          {isSavingSource ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> {t('publish_now')}</>}
                       </Button>
                    </div>
                 </CardContent>
              </Card>

              <div className="bg-[#0a192f] p-5 md:p-6 rounded-xl text-white relative overflow-hidden shadow-2xl border-l-4 border-primary">
                 <div className="relative z-10 flex items-center gap-5">
                    <div className="w-14 h-14 md:w-16 md:h-16 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20 shrink-0">
                       <Bot className="w-7 h-7 md:w-8 md:h-8 text-primary" />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                       <h3 className="text-md md:text-lg font-black uppercase tracking-widest">{isRtl ? 'بروتوكول الإجابة الموحد' : 'Unified Answer Protocol'}</h3>
                       <p className="text-white/50 text-[10px] md:text-[11px] font-medium max-w-xl leading-relaxed">
                          {isRtl 
                            ? 'يلتزم مساعد وصال بالإجابة من خلال النصوص المذكورة في الحقل أعلاه فقط. في حال عدم توفر المعلومة، سيقوم المساعد بتحويل العميل لموظف الخدمة آلياً لضمان دقة المعلومات المصرفية.' 
                            : 'Wissal assistant is strictly restricted to answer based on the text provided above. If information is missing, it will automatically route the customer to a staff member.'}
                       </p>
                    </div>
                 </div>
              </div>
           </TabsContent>

           {/* Tab 2: FAQ Shortcuts (Table View) */}
           <TabsContent value="faq" className="h-full animate-in slide-in-from-bottom-2 duration-500 outline-none m-0 overflow-y-auto custom-scrollbar pb-20 pt-6">
              <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
                 <Table>
                    <TableHeader className="bg-muted/30 sticky top-0 z-10 shadow-sm">
                       <TableRow className="h-14 hover:bg-transparent border-b-border/30">
                          <TableHead className={cn("font-black text-[10px] uppercase tracking-widest text-foreground/70", isRtl ? "text-right" : "text-left")}>{t('question')}</TableHead>
                          <TableHead className={cn("font-black text-[10px] uppercase tracking-widest text-foreground/70", isRtl ? "text-right" : "text-left")}>{t('answer')}</TableHead>
                          <TableHead className="text-center font-black text-[10px] uppercase tracking-widest text-foreground/70 w-24">{t('actions')}</TableHead>
                       </TableRow>
                    </TableHeader>
                    <TableBody>
                       {isFaqsLoading ? (
                          <TableRow><TableCell colSpan={3} className="h-48 text-center opacity-30"><Loader2 className="w-8 h-8 animate-spin mx-auto" /></TableCell></TableRow>
                       ) : filteredFaqs.length > 0 ? filteredFaqs.map((faq) => (
                          <TableRow key={faq.id} className="hover:bg-muted/10 transition-colors h-16 border-b-border/20">
                             <TableCell className={cn("font-black text-xs min-w-[200px] text-start")}>
                                <div className="flex items-center gap-3">
                                   <div className="p-1.5 bg-primary/5 rounded text-primary shrink-0"><MessageSquare className="w-3.5 h-3.5" /></div>
                                   <span className="line-clamp-1">{faq.question}</span>
                                </div>
                             </TableCell>
                             <TableCell className={cn("text-[11px] font-medium text-muted-foreground max-w-md text-start")}>
                                <p className="line-clamp-2 italic">{faq.answer}</p>
                             </TableCell>
                             <TableCell className="text-center">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md hover:bg-muted transition-colors">
                                      <MoreVertical className="w-4 h-4 text-muted-foreground" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-48 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5">
                                    <DropdownMenuItem 
                                      onClick={() => openEditDialog(faq)}
                                      className="gap-2 text-xs py-3 rounded-lg hover:bg-primary/5 cursor-pointer"
                                    >
                                      <Edit className="w-4 h-4 text-blue-500" /> {t('edit')}
                                    </DropdownMenuItem>
                                    <div className="h-px bg-muted my-1" />
                                    <DropdownMenuItem 
                                      onClick={() => handleDeleteFaq(faq.id)}
                                      className="gap-2 text-xs py-3 rounded-lg text-destructive hover:bg-destructive/5 cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" /> {t('delete')}
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                             </TableCell>
                          </TableRow>
                       )) : (
                          <TableRow>
                             <TableCell colSpan={3} className="h-48 text-center">
                                <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground/40 italic">
                                   {searchTerm ? <Search className="w-10 h-10" /> : <AlertTriangle className="w-10 h-10" />}
                                   <p className="text-sm font-bold">{isRtl ? (searchTerm ? 'لا توجد نتائج مطابقة للبحث' : 'لا توجد اختصارات مضافة حالياً') : (searchTerm ? 'No results matching your search' : 'No shortcuts added yet')}</p>
                                </div>
                             </TableCell>
                          </TableRow>
                       )}
                    </TableBody>
                 </Table>
              </Card>
           </TabsContent>
        </Tabs>
      </div>

      {/* Dialog for Add/Edit FAQ */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-xl rounded-xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
           <div className="bg-premium-gradient p-6 text-white relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
              <DialogHeader className="relative z-10">
                 <DialogTitle className="text-xl font-black text-start">{editingFaq ? (isRtl ? 'تعديل الاختصار' : 'Edit Shortcut') : t('add_faq')}</DialogTitle>
                 <DialogDescription className="text-white/70 font-medium text-start">
                    {isRtl ? 'إضافة سؤال وإجابة لتظهر كاختصار سريع للعملاء' : 'Add Q&A to appear as quick shortcuts for customers'}
                 </DialogDescription>
              </DialogHeader>
           </div>
           <div className="p-6 md:p-8 space-y-6">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest text-start block">{t('question')}</Label>
                 <Input 
                    placeholder={isRtl ? 'اكتب السؤال هنا...' : 'Type question here...'} 
                    className="h-12 font-bold bg-muted/10 border-primary/5 rounded-lg focus:bg-background transition-all" 
                    value={tempQuestion}
                    onChange={e => setTempQuestion(e.target.value)}
                 />
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest text-start block">{t('answer')}</Label>
                 <Textarea 
                    placeholder={isRtl ? 'اكتب الإجابة النموذجية...' : 'Type answer here...'} 
                    className="min-h-[120px] font-medium bg-muted/10 border-primary/5 rounded-lg resize-none focus:bg-background transition-all p-4" 
                    value={tempAnswer}
                    onChange={e => setTempAnswer(e.target.value)}
                 />
              </div>
           </div>
           <DialogFooter className="p-6 bg-muted/20 border-t gap-2 sm:gap-3 flex flex-row justify-end shrink-0">
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="font-black text-xs h-10 px-6 rounded-md">{t('cancel')}</Button>
              <Button 
                 onClick={handleSaveFaq}
                 disabled={isFaqSaving}
                 className="bg-premium-gradient px-10 font-black border-none shadow-lg shadow-primary/20 h-10 text-xs text-white rounded-md active:scale-95 transition-all"
              >
                 {isFaqSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : t('save')}
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
