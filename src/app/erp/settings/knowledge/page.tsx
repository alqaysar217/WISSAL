
'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  FileText, 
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
  MoreVertical, 
  RotateCcw, 
  Check,
  XCircle,
  HelpCircle,
  ChevronLeft,
  ChevronRight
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
        title: isRtl ? 'تم الحفظ بنجاح' : 'Saved Successfully',
        description: isRtl ? 'تم تحديث البيانات المرجعية للذكاء الاصطناعي.' : 'AI reference data has been updated.',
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
        toast({ variant: "success", title: isRtl ? 'تم التعديل' : 'Updated' });
      } else {
        addDocumentNonBlocking(collection(firestore, 'faqs'), {
          question: tempQuestion,
          answer: tempAnswer,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        toast({ variant: "success", title: isRtl ? 'تمت الإضافة' : 'Added' });
      }
      setIsDialogOpen(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    } finally {
      setIsFaqSaving(false);
    }
  };

  const handleDeleteFaq = (id: string) => {
    if (!window.confirm(isRtl ? "هل أنت متأكد من حذف هذا السؤال؟" : "Are you sure you want to delete this FAQ?")) return;
    const faqDoc = doc(firestore, 'faqs', id);
    deleteDocumentNonBlocking(faqDoc);
    toast({ variant: "success", title: isRtl ? 'تم الحذف' : 'Deleted' });
  };

  if (!mounted) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* SECTION 1: FIXED TOP HEADER - WITH REVERSED ALIGNMENT */}
      <div className="shrink-0 bg-background pb-6 z-40 border-b border-border/50">
        <div className={cn(
          "flex flex-col md:flex-row justify-between items-start md:items-center gap-4",
          isRtl && "md:flex-row-reverse"
        )}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-md flex items-center justify-center text-primary border border-primary/20 shadow-sm shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div className={cn("flex flex-col", isRtl ? "text-right" : "text-left")}>
              <h1 className="text-xl font-black text-foreground tracking-tight uppercase">{t('knowledge_base')}</h1>
              <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider opacity-60">
                {isRtl ? 'إدارة المراجع واختصارات الردود لضمان جودة الردود الذكية' : 'Manage references and shortcuts to ensure response quality'}
              </p>
            </div>
          </div>
          
          <Button variant="outline" className="h-10 px-4 font-black gap-2 text-[10px] border-primary/10 bg-card hover:bg-primary/5 transition-all rounded-md group">
            <RefreshCcw className="w-3.5 h-3.5 text-primary group-hover:rotate-180 transition-transform duration-700" /> 
            {t('train_ai')}
          </Button>
        </div>
      </div>

      {/* SECTION 2: STICKY SUB-HEADER (TABS & SEARCH) - WITH REVERSED ALIGNMENT */}
      <div className="shrink-0 bg-card/80 backdrop-blur-md border-b sticky top-0 z-30 py-2.5 transition-all">
        <Tabs defaultValue="faq" value={activeTab} onValueChange={setActiveTab} className="w-full">
           <div className={cn(
             "flex flex-col lg:flex-row justify-between items-center gap-4 px-1",
             isRtl && "lg:flex-row-reverse"
           )}>
              {/* Tabs Section */}
              <TabsList className="bg-muted/40 p-1 h-10 gap-1 rounded-md border border-border/50 shrink-0 w-full lg:w-auto">
                  <TabsTrigger value="faq" className="data-[state=active]:bg-primary data-[state=active]:text-white text-[11px] font-black rounded-sm px-6 h-full transition-all gap-2">
                     <Zap className="w-3.5 h-3.5" /> {t('faq_shortcuts')}
                  </TabsTrigger>
                  <TabsTrigger value="source" className="data-[state=active]:bg-primary data-[state=active]:text-white text-[11px] font-black rounded-sm px-6 h-full transition-all gap-2">
                     <FileText className="w-3.5 h-3.5" /> {t('knowledge_source')}
                  </TabsTrigger>
              </TabsList>

              {/* Filtering & Action Section (FAQs Only) */}
              {activeTab === 'faq' && (
                 <div className={cn(
                   "flex items-center gap-2 w-full lg:max-w-2xl animate-in slide-in-from-top-2",
                   isRtl && "flex-row-reverse"
                 )}>
                    <div className="relative flex-1 group">
                       <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
                       <Input 
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className={cn("h-10 bg-background border-border/60 text-xs font-bold w-full rounded-md focus:ring-4 focus:ring-primary/5 transition-all shadow-sm", isRtl ? "pr-10" : "pl-10")} 
                          placeholder={isRtl ? 'ابحث في الأسئلة أو الأجوبة...' : 'Search in FAQs...'} 
                       />
                    </div>
                    <Button onClick={openAddDialog} className="h-10 px-6 bg-premium-gradient border-none font-black gap-2 shadow-lg shadow-primary/20 text-white rounded-md hover:scale-[1.02] active:scale-95 transition-all shrink-0 text-xs">
                       <Plus className="w-4 h-4" /> {t('add_faq')}
                    </Button>
                 </div>
              )}
           </div>
        </Tabs>
      </div>

      {/* SECTION 3: SCROLLABLE CONTENT AREA */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pt-4 pb-10 min-h-0">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
           
           {/* Tab: FAQs Table View - FIXED STICKY HEADERS */}
           <TabsContent value="faq" className="m-0 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500 outline-none h-full flex flex-col">
              <Card className="flex-1 border-none shadow-sm overflow-hidden bg-card rounded-md border border-border/50 flex flex-col min-h-0">
                 <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
                    <table className="relative border-separate border-spacing-0 w-full text-sm">
                       <thead className="sticky top-0 z-40 bg-muted">
                          <tr className="bg-muted">
                             <th className={cn("sticky top-0 z-40 bg-muted border-b px-4 py-4 h-12 font-black uppercase text-[10px] tracking-widest text-muted-foreground shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>
                                {t('question')}
                             </th>
                             <th className={cn("sticky top-0 z-40 bg-muted border-b px-4 py-4 h-12 font-black uppercase text-[10px] tracking-widest text-muted-foreground shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>
                                {t('answer')}
                             </th>
                             <th className="sticky top-0 z-40 bg-muted border-b px-4 py-4 h-12 font-black uppercase text-[10px] tracking-widest text-muted-foreground shadow-[0_1px_0_rgba(0,0,0,0.05)] text-center w-24">
                                {t('actions')}
                             </th>
                          </tr>
                       </thead>
                       <tbody className="bg-card">
                          {isFaqsLoading ? (
                             <tr><td colSpan={3} className="h-48 text-center opacity-30"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></td></tr>
                          ) : filteredFaqs.length > 0 ? filteredFaqs.map((faq) => (
                             <tr key={faq.id} className="group hover:bg-primary/[0.01] transition-colors border-b-border/20 last:border-0 h-16">
                                <td className={cn("px-4 border-b border-border/30 align-middle", isRtl ? "text-right" : "text-left")}>
                                   <div className={cn("flex items-center gap-2.5", !isRtl && "flex-row")}>
                                      <div className="w-7 h-7 rounded bg-primary/5 text-primary flex items-center justify-center shrink-0"><HelpCircle className="w-3.5 h-3.5" /></div>
                                      <span className="font-black text-[12px] text-foreground leading-tight line-clamp-1">{faq.question}</span>
                                   </div>
                                </td>
                                <td className={cn("px-4 border-b border-border/30 align-middle", isRtl ? "text-right" : "text-left")}>
                                   <div className={cn("flex items-center gap-2.5", !isRtl && "flex-row")}>
                                      <div className="w-7 h-7 rounded bg-green-500/5 text-green-600 flex items-center justify-center shrink-0"><MessageSquare className="w-3.5 h-3.5" /></div>
                                      <p className="text-[11px] font-medium text-muted-foreground leading-tight italic line-clamp-1">{faq.answer}</p>
                                   </div>
                                </td>
                                <td className="px-4 border-b border-border/30 align-middle text-center">
                                   <DropdownMenu>
                                     <DropdownMenuTrigger asChild>
                                       <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md hover:bg-muted transition-all">
                                         <MoreVertical className="w-4 h-4 text-muted-foreground" />
                                       </Button>
                                     </DropdownMenuTrigger>
                                     <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-48 font-bold border-primary/5 shadow-2xl p-1.5 rounded-md bg-card">
                                       <DropdownMenuItem onClick={() => openEditDialog(faq)} className="gap-2 text-[11px] py-3 rounded-md hover:bg-primary/5 cursor-pointer">
                                         <Edit className="w-4 h-4 text-blue-500" /> {t('edit')}
                                       </DropdownMenuItem>
                                       <div className="h-px bg-muted my-1" />
                                       <DropdownMenuItem onClick={() => handleDeleteFaq(faq.id)} className="gap-2 text-[11px] py-3 rounded-md text-destructive hover:bg-destructive/5 cursor-pointer font-black">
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
                                      <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center"><Search className="w-8 h-8" /></div>
                                      <div className="space-y-1">
                                         <p className="text-sm font-black text-foreground/40">{isRtl ? 'لا توجد اختصارات حالياً' : 'No shortcuts found'}</p>
                                         <p className="text-[10px] font-bold">{isRtl ? 'حاول تغيير معايير البحث أو إضافة سؤال جديد' : 'Try changing search or add a new FAQ'}</p>
                                      </div>
                                   </div>
                                </td>
                             </tr>
                          )}
                       </tbody>
                    </table>
                 </div>
              </Card>
           </TabsContent>

           {/* Tab: Knowledge Source Editor */}
           <TabsContent value="source" className="m-0 space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 outline-none">
              <Card className="border-none shadow-sm bg-card rounded-md overflow-hidden border border-border/50">
                 <CardHeader className="bg-muted/10 border-b pb-3">
                    <div className={cn("flex justify-between items-center", isRtl && "flex-row-reverse")}>
                       <div className={cn("space-y-0.5", isRtl ? "text-right" : "text-left")}>
                          <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                             <Sparkles className="w-3.5 h-3.5 text-primary" /> {t('knowledge_source')}
                          </CardTitle>
                          <CardDescription className="text-[9px] font-bold opacity-60 uppercase">{t('knowledge_source_desc')}</CardDescription>
                       </div>
                       <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-[9px] font-black uppercase px-3 py-1 rounded-sm">
                          {isRtl ? 'المرجع الرئيسي المعتمد' : 'Master Reference'}
                       </Badge>
                    </div>
                 </CardHeader>
                 <CardContent className="p-4 md:p-6">
                    <div className="relative">
                       {isSourceLoading ? (
                         <div className="min-h-[450px] flex items-center justify-center opacity-30"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
                       ) : (
                         <Textarea 
                            className={cn(
                              "min-h-[500px] resize-none text-[13px] font-medium leading-relaxed bg-muted/5 border-border/60 focus:bg-background focus:ring-4 focus:ring-primary/5 transition-all p-6 rounded-md shadow-inner text-foreground placeholder:text-muted-foreground/30",
                              isRtl ? "text-right" : "text-left"
                            )}
                            placeholder={t('source_placeholder')}
                            value={localSourceText}
                            onChange={(e) => setLocalSourceText(e.target.value)}
                         />
                       )}
                       <div className={cn("absolute bottom-4 flex items-center gap-2 text-[9px] font-black text-muted-foreground/40 bg-card/80 backdrop-blur-md px-3 py-1.5 rounded-md border border-border/50 shadow-sm", isRtl ? "left-4" : "right-4")}>
                          <Info className="w-3.5 h-3.5" /> {isRtl ? 'يتم تطبيق التغييرات على المحرك الذكي فور النشر' : 'Changes apply to AI engine upon publishing'}
                       </div>
                    </div>
                    
                    <div className={cn("mt-6 flex", isRtl ? "justify-start" : "justify-end")}>
                       <Button 
                          onClick={handleSaveKnowledge}
                          disabled={isSavingSource}
                          className="w-full md:w-auto bg-premium-gradient border-none font-black gap-2 px-12 h-12 shadow-xl shadow-primary/30 text-white rounded-md text-xs active:scale-95 transition-all"
                       >
                          {isSavingSource ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> {t('publish_now')}</>}
                       </Button>
                    </div>
                 </CardContent>
              </Card>

              <div className="bg-[#0a192f] p-6 rounded-md text-white relative overflow-hidden shadow-xl border-l-4 border-primary">
                 <div className={cn("relative z-10 flex flex-col md:flex-row items-center gap-6", isRtl && "md:flex-row-reverse")}>
                    <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-lg flex items-center justify-center border border-white/20 shadow-inner shrink-0 group hover:scale-105 transition-transform">
                       <Bot className="w-7 h-7 text-primary animate-pulse" />
                    </div>
                    <div className={cn("flex flex-col gap-1", isRtl ? "text-right" : "text-left")}>
                       <h3 className="text-base font-black uppercase tracking-widest">{isRtl ? 'بروتوكول المعرفة الموحد' : 'Unified Knowledge Protocol'}</h3>
                       <p className="text-white/60 text-[11px] font-medium max-w-3xl leading-relaxed">
                          {isRtl 
                            ? 'يعتمد نظام "وصال الذكي" حصراً على المصدر المذكور أعلاه للإجابة على استفسارات العملاء. في حال لم يجد المحرك المعلومة بدقة، سيقوم آلياً بتحويل العميل لموظف بشري لضمان أعلى مستويات الأمان والموثوقية المصرفية.' 
                            : 'Wissal AI strictly relies on the source provided above to answer customer inquiries. If accurate info is not found, the system will automatically route the customer to a human staff member to ensure maximum security.'}
                       </p>
                    </div>
                 </div>
                 <div className="absolute top-0 right-0 w-64 h-full bg-white/5 skew-x-[30deg] translate-x-32 opacity-10" />
              </div>
           </TabsContent>
        </Tabs>
      </div>

      {/* DIALOG: ADD/EDIT FAQ */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-xl rounded-md border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
           <div className="bg-premium-gradient p-6 text-white relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
              <DialogHeader className="relative z-10 text-start">
                 <DialogTitle className="text-lg font-black tracking-tight">{editingFaq ? (isRtl ? 'تعديل الاختصار' : 'Edit Shortcut') : t('add_faq')}</DialogTitle>
                 <DialogDescription className="text-white/70 font-bold text-xs mt-0.5">
                    {isRtl ? 'أدخل السؤال الشائع والإجابة النموذجية لتسهيل الرد الآلي' : 'Enter FAQ and model answer for smart automation'}
                 </DialogDescription>
              </DialogHeader>
           </div>
           <div className="p-6 space-y-6">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest text-start block flex items-center gap-2">
                    <HelpCircle className="w-3.5 h-3.5 text-primary" /> {t('question')}
                 </Label>
                 <Input 
                    placeholder={isRtl ? 'اكتب السؤال هنا بوضوح...' : 'Type the question here...'} 
                    className="h-12 font-black text-xs bg-muted/20 border-primary/5 rounded-md focus:bg-background focus:ring-4 focus:ring-primary/5 transition-all px-4" 
                    value={tempQuestion}
                    onChange={e => setTempQuestion(e.target.value)}
                 />
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest text-start block flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-primary" /> {t('answer')}
                 </Label>
                 <Textarea 
                    placeholder={isRtl ? 'اكتب الإجابة النموذجية التي سيستخدمها النظام...' : 'Type the official model answer...'} 
                    className="min-h-[140px] font-medium text-xs bg-muted/20 border-primary/5 rounded-md resize-none focus:bg-background focus:ring-4 focus:ring-primary/5 transition-all p-4 leading-relaxed" 
                    value={tempAnswer}
                    onChange={e => setTempAnswer(e.target.value)}
                 />
              </div>
           </div>
           <DialogFooter className="p-6 bg-muted/20 border-t gap-2 flex flex-row justify-end shrink-0">
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="font-black text-xs h-10 px-6 rounded-md hover:bg-muted/50 transition-all">{t('cancel')}</Button>
              <Button 
                 onClick={handleSaveFaq}
                 disabled={isFaqSaving}
                 className="bg-premium-gradient px-8 font-black border-none shadow-lg shadow-primary/20 h-10 text-xs text-white rounded-md active:scale-95 transition-all"
              >
                 {isFaqSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : t('save')}
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
