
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
    <div className="flex flex-col h-[calc(100vh-120px)] space-y-0 animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* SECTION 1: FIXED TOP HEADER */}
      <div className="shrink-0 bg-background/95 backdrop-blur-md pb-6 z-40 border-b border-border/50">
        <div className={cn("flex flex-col md:flex-row justify-between items-start md:items-center gap-4", isRtl ? "text-right" : "text-left")}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20 shadow-sm shrink-0">
              <BookOpen className="w-7 h-7" />
            </div>
            <div className="flex flex-col gap-0.5">
              <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">{t('knowledge_base')}</h1>
              <p className="text-muted-foreground text-xs font-semibold opacity-70">
                {isRtl ? 'إدارة المراجع والأسئلة لضمان جودة الردود الذكية' : 'Manage references to ensure quality of smart responses'}
              </p>
            </div>
          </div>
          
          <Button variant="outline" className="h-11 px-6 font-black gap-2 text-xs border-primary/20 bg-card hover:bg-primary/5 transition-all rounded-xl group shadow-sm">
            <RefreshCcw className="w-4 h-4 text-primary group-hover:rotate-180 transition-transform duration-1000" /> 
            {t('train_ai')}
          </Button>
        </div>
      </div>

      {/* SECTION 2: STICKY SUB-HEADER (TABS & SEARCH) */}
      <div className="shrink-0 bg-card/40 backdrop-blur-md border-b sticky top-0 z-30 py-4 transition-all">
        <Tabs defaultValue="faq" value={activeTab} onValueChange={setActiveTab} className="w-full">
           <div className={cn(
             "flex flex-col lg:flex-row justify-between items-center gap-6",
             isRtl ? "lg:flex-row" : "lg:flex-row"
           )}>
              {/* Tabs Section */}
              <TabsList className="bg-muted/40 p-1.5 h-12 gap-1 rounded-2xl border border-border/50 shrink-0 w-full lg:w-auto">
                  <TabsTrigger value="faq" className="data-[state=active]:bg-primary data-[state=active]:text-white text-[11px] font-black rounded-xl px-8 h-full transition-all gap-2">
                     <Zap className="w-4 h-4" /> {t('faq_shortcuts')}
                  </TabsTrigger>
                  <TabsTrigger value="source" className="data-[state=active]:bg-primary data-[state=active]:text-white text-[11px] font-black rounded-xl px-8 h-full transition-all gap-2">
                     <FileText className="w-4 h-4" /> {t('knowledge_source')}
                  </TabsTrigger>
              </TabsList>

              {/* Filtering & Action Section (Only for FAQs) */}
              {activeTab === 'faq' && (
                 <div className={cn("flex items-center gap-3 w-full lg:max-w-2xl animate-in slide-in-from-top-2", isRtl ? "flex-row" : "flex-row")}>
                    <div className="relative flex-1 group">
                       <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-4" : "left-4")} />
                       <Input 
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className={cn("h-12 bg-background border-border/60 text-sm font-bold w-full rounded-2xl focus:ring-4 focus:ring-primary/5 transition-all shadow-inner", isRtl ? "pr-11" : "pl-11")} 
                          placeholder={isRtl ? 'ابحث في الأسئلة أو الأجوبة...' : 'Search in FAQs...'} 
                       />
                    </div>
                    <Button onClick={openAddDialog} className="h-12 px-8 bg-premium-gradient border-none font-black gap-2 shadow-xl shadow-primary/20 text-white rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shrink-0">
                       <Plus className="w-5 h-5" /> {t('add_faq')}
                    </Button>
                 </div>
              )}
           </div>
        </Tabs>
      </div>

      {/* SECTION 3: SCROLLABLE CONTENT AREA */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pt-6 pb-20">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
           
           {/* Tab: FAQs Table View */}
           <TabsContent value="faq" className="m-0 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500 outline-none">
              <Card className="border-none shadow-xl overflow-hidden bg-card rounded-2xl border border-border/50">
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm border-separate border-spacing-0">
                       <thead className="sticky top-0 z-20 bg-muted/95 backdrop-blur-md">
                          <tr className="h-14 border-b border-border/50">
                             <th className={cn("px-6 font-black uppercase text-[10px] tracking-widest text-foreground/50 border-b border-border/50", isRtl ? "text-right" : "text-left")}>
                                {t('question')}
                             </th>
                             <th className={cn("px-6 font-black uppercase text-[10px] tracking-widest text-foreground/50 border-b border-border/50", isRtl ? "text-right" : "text-left")}>
                                {t('answer')}
                             </th>
                             <th className="px-6 font-black uppercase text-[10px] tracking-widest text-foreground/50 text-center w-24 border-b border-border/50">
                                {t('actions')}
                             </th>
                          </tr>
                       </thead>
                       <tbody className="bg-card">
                          {isFaqsLoading ? (
                             <tr><td colSpan={3} className="h-48 text-center opacity-30"><Loader2 className="w-10 h-10 animate-spin mx-auto text-primary" /></td></tr>
                          ) : filteredFaqs.length > 0 ? filteredFaqs.map((faq) => (
                             <tr key={faq.id} className="group hover:bg-primary/[0.01] transition-colors border-b border-border/20">
                                <td className={cn("px-6 py-5 align-top border-b border-border/20", isRtl ? "text-right" : "text-left")}>
                                   <div className="flex items-start gap-3">
                                      <div className="p-2 bg-primary/5 rounded-lg text-primary shrink-0 mt-0.5"><HelpCircle className="w-4 h-4" /></div>
                                      <span className="font-black text-[13px] text-foreground leading-snug line-clamp-2">{faq.question}</span>
                                   </div>
                                </td>
                                <td className={cn("px-6 py-5 align-top border-b border-border/20", isRtl ? "text-right" : "text-left")}>
                                   <div className="flex items-start gap-3">
                                      <div className="p-2 bg-green-500/5 rounded-lg text-green-600 shrink-0 mt-0.5"><MessageSquare className="w-4 h-4" /></div>
                                      <p className="text-[12px] font-medium text-muted-foreground leading-relaxed italic line-clamp-3">{faq.answer}</p>
                                   </div>
                                </td>
                                <td className="px-6 py-5 align-middle text-center border-b border-border/20">
                                   <DropdownMenu>
                                     <DropdownMenuTrigger asChild>
                                       <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-muted transition-all">
                                         <MoreVertical className="w-5 h-5 text-muted-foreground" />
                                       </Button>
                                     </DropdownMenuTrigger>
                                     <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-52 font-bold border-primary/5 shadow-2xl p-1.5 rounded-2xl bg-card">
                                       <DropdownMenuItem onClick={() => openEditDialog(faq)} className="gap-2 text-xs py-3 rounded-xl hover:bg-primary/5 cursor-pointer">
                                         <Edit className="w-4.5 h-4.5 text-blue-500" /> {t('edit')}
                                       </DropdownMenuItem>
                                       <div className="h-px bg-muted my-1.5" />
                                       <DropdownMenuItem onClick={() => handleDeleteFaq(faq.id)} className="gap-2 text-xs py-3 rounded-xl text-destructive hover:bg-destructive/5 cursor-pointer font-black">
                                         <Trash2 className="w-4.5 h-4.5" /> {t('delete')}
                                       </DropdownMenuItem>
                                     </DropdownMenuContent>
                                   </DropdownMenu>
                                </td>
                             </tr>
                          )) : (
                             <tr>
                                <td colSpan={3} className="h-64 text-center">
                                   <div className="flex flex-col items-center justify-center gap-4 text-muted-foreground/30 italic">
                                      <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center"><Search className="w-10 h-10" /></div>
                                      <div className="space-y-1">
                                         <p className="text-base font-black text-foreground/40">{isRtl ? 'لا توجد اختصارات حالياً' : 'No shortcuts found'}</p>
                                         <p className="text-xs font-bold">{isRtl ? 'حاول تغيير معايير البحث أو إضافة سؤال جديد' : 'Try changing search or add a new FAQ'}</p>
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
              <Card className="border-none shadow-xl bg-card rounded-2xl overflow-hidden border border-border/50">
                 <CardHeader className="bg-muted/10 border-b pb-4">
                    <div className="flex justify-between items-center">
                       <div className="space-y-1">
                          <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                             <Sparkles className="w-4 h-4 text-primary" /> {t('knowledge_source')}
                          </CardTitle>
                          <CardDescription className="text-[10px] font-bold opacity-60">{t('knowledge_source_desc')}</CardDescription>
                       </div>
                       <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-[9px] font-black uppercase px-3 py-1 rounded-md">
                          {isRtl ? 'المرجع الرئيسي المعتمد' : 'Master Reference'}
                       </Badge>
                    </div>
                 </CardHeader>
                 <CardContent className="p-6 md:p-8">
                    <div className="relative">
                       {isSourceLoading ? (
                         <div className="min-h-[500px] flex items-center justify-center opacity-30"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
                       ) : (
                         <Textarea 
                            className={cn(
                              "min-h-[550px] resize-none text-[15px] font-medium leading-relaxed bg-muted/5 border-border/60 focus:bg-background focus:ring-8 focus:ring-primary/5 transition-all p-8 rounded-2xl shadow-inner text-foreground placeholder:text-muted-foreground/30",
                              isRtl ? "text-right" : "text-left"
                            )}
                            placeholder={t('source_placeholder')}
                            value={localSourceText}
                            onChange={(e) => setLocalSourceText(e.target.value)}
                         />
                       )}
                       <div className={cn("absolute bottom-6 flex items-center gap-2 text-[10px] font-black text-muted-foreground/40 bg-card/80 backdrop-blur-md px-4 py-2 rounded-xl border border-border/50 shadow-sm", isRtl ? "left-6" : "right-6")}>
                          <Info className="w-4 h-4" /> {isRtl ? 'يتم تطبيق التغييرات على المحرك الذكي فور النشر' : 'Changes apply to AI engine upon publishing'}
                       </div>
                    </div>
                    
                    <div className="mt-8 flex justify-end">
                       <Button 
                          onClick={handleSaveKnowledge}
                          disabled={isSavingSource}
                          className="w-full md:w-auto bg-premium-gradient border-none font-black gap-2 px-16 h-14 shadow-2xl shadow-primary/30 text-white rounded-2xl text-base active:scale-95 transition-all"
                       >
                          {isSavingSource ? <Loader2 className="w-6 h-6 animate-spin" /> : <><Save className="w-5 h-5" /> {t('publish_now')}</>}
                       </Button>
                    </div>
                 </CardContent>
              </Card>

              <div className="bg-[#0a192f] p-8 rounded-2xl text-white relative overflow-hidden shadow-2xl border-l-8 border-primary">
                 <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                    <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 shadow-inner shrink-0 group hover:scale-105 transition-transform duration-500">
                       <Bot className="w-10 h-10 text-primary animate-pulse" />
                    </div>
                    <div className={cn("flex flex-col gap-2", isRtl ? "text-right" : "text-left")}>
                       <h3 className="text-xl font-black uppercase tracking-widest">{isRtl ? 'بروتوكول المعرفة الموحد' : 'Unified Knowledge Protocol'}</h3>
                       <p className="text-white/60 text-xs md:text-sm font-medium max-w-3xl leading-relaxed">
                          {isRtl 
                            ? 'يعتمد نظام "وصال الذكي" حصراً على المصدر المذكور أعلاه للإجابة على استفسارات العملاء. في حال لم يجد المحرك المعلومة بدقة، سيقوم آلياً بتحويل العميل لموظف بشري لضمان أعلى مستويات الأمان والموثوقية المصرفية.' 
                            : 'Wissal AI strictly relies on the source provided above to answer customer inquiries. If accurate info is not found, the system will automatically route the customer to a human staff member to ensure maximum security.'}
                       </p>
                    </div>
                 </div>
                 <div className="absolute top-0 right-0 w-80 h-full bg-white/5 skew-x-[30deg] translate-x-40 opacity-20" />
              </div>
           </TabsContent>
        </Tabs>
      </div>

      {/* DIALOG: ADD/EDIT FAQ (REFINED) */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl rounded-3xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
           <div className="bg-premium-gradient p-8 text-white relative">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
              <DialogHeader className="relative z-10 text-start">
                 <DialogTitle className="text-2xl font-black tracking-tight">{editingFaq ? (isRtl ? 'تعديل الاختصار' : 'Edit Shortcut') : t('add_faq')}</DialogTitle>
                 <DialogDescription className="text-white/70 font-bold text-sm mt-1">
                    {isRtl ? 'أدخل السؤال الشائع والإجابة النموذجية لتسهيل الرد الآلي' : 'Enter FAQ and model answer for smart automation'}
                 </DialogDescription>
              </DialogHeader>
           </div>
           <div className="p-8 md:p-10 space-y-8">
              <div className="space-y-3">
                 <Label className="text-[11px] font-black uppercase text-muted-foreground tracking-widest text-start block flex items-center gap-2">
                    <HelpCircle className="w-3.5 h-3.5 text-primary" /> {t('question')}
                 </Label>
                 <Input 
                    placeholder={isRtl ? 'اكتب السؤال هنا بوضوح...' : 'Type the question here...'} 
                    className="h-14 font-black text-sm bg-muted/20 border-primary/5 rounded-2xl focus:bg-background focus:ring-4 focus:ring-primary/5 transition-all px-6 shadow-inner" 
                    value={tempQuestion}
                    onChange={e => setTempQuestion(e.target.value)}
                 />
              </div>
              <div className="space-y-3">
                 <Label className="text-[11px] font-black uppercase text-muted-foreground tracking-widest text-start block flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-primary" /> {t('answer')}
                 </Label>
                 <Textarea 
                    placeholder={isRtl ? 'اكتب الإجابة النموذجية التي سيستخدمها النظام...' : 'Type the official model answer...'} 
                    className="min-h-[160px] font-medium text-sm bg-muted/20 border-primary/5 rounded-2xl resize-none focus:bg-background focus:ring-4 focus:ring-primary/5 transition-all p-6 shadow-inner leading-relaxed" 
                    value={tempAnswer}
                    onChange={e => setTempAnswer(e.target.value)}
                 />
              </div>
           </div>
           <DialogFooter className="p-8 bg-muted/20 border-t gap-3 flex flex-row justify-end shrink-0 transition-colors">
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="font-black text-xs h-12 px-8 rounded-xl hover:bg-muted/50 transition-all">{t('cancel')}</Button>
              <Button 
                 onClick={handleSaveFaq}
                 disabled={isFaqSaving}
                 className="bg-premium-gradient px-12 font-black border-none shadow-xl shadow-primary/20 h-12 text-sm text-white rounded-xl active:scale-95 transition-all"
              >
                 {isFaqSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : t('save')}
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

