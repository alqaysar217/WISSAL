'use client';

import { useState, useEffect } from 'react';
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
  Info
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

const mockFAQs = [
  { id: '1', question: 'كيف يمكنني فتح حساب توفير؟', answer: 'يمكنك فتح حساب توفير بزيارة أقرب فرع مع الهوية الوطنية وصورة شخصية، أو عبر التطبيق مباشرة.' },
  { id: '2', question: 'ماذا أفعل في حال فقدان البطاقة؟', answer: 'يجب عليك إيقاف البطاقة فوراً من خيار "البطاقات" في التطبيق أو الاتصال بمركز الخدمة 24/7.' },
];

export default function KnowledgeBase() {
  const { t, lang } = useERP();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const isRtl = lang === 'ar';

  const [knowledgeText, setKnowledgeText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Simulate loading existing knowledge source
    setKnowledgeText("هنا توضع كافة السياسات والإجراءات البنكية الخاصة ببنك بن دول...");
  }, []);

  const handleSaveKnowledge = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: isRtl ? 'تم الحفظ' : 'Saved',
        description: isRtl ? 'تم تحديث مصدر المعرفة العام بنجاح' : 'General knowledge source updated successfully',
      });
    }, 1500);
  };

  if (!mounted) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('knowledge_base')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{isRtl ? 'إدارة النصوص المرجعية واختصارات الردود الذكية لمساعد وصال' : 'Manage reference texts and smart FAQ shortcuts for Wissal Assistant'}</p>
          </div>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <Button variant="outline" className="flex-1 md:flex-none font-bold gap-2 text-xs h-11 border-primary/10 px-5 group">
            <RefreshCcw className="w-4 h-4 text-primary group-hover:rotate-180 transition-transform duration-500" /> {t('train_ai')}
          </Button>
        </div>
      </div>

      {/* Stats Summary - Compact & Unified */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
         <KnowledgeKPI icon={Database} value="12,450" label={isRtl ? 'كلمة مرجعية' : 'Ref Words'} color="text-primary" />
         <KnowledgeKPI icon={CheckCircle2} value="98.5%" label={isRtl ? 'دقة الإجابات' : 'AI Accuracy'} color="text-green-600" />
         <KnowledgeKPI icon={MessageSquare} value="24" label={isRtl ? 'اختصار شائع' : 'FAQ Shortcuts'} color="text-purple-600" />
         <KnowledgeKPI icon={Bot} value="1,240" label={isRtl ? 'إجابة آلية' : 'AI Responses'} color="text-blue-600" />
      </div>

      <Tabs defaultValue="source" className="w-full">
         <TabsList className="bg-card border h-14 p-1.5 justify-start gap-2 shadow-sm rounded-xl mb-6">
            <TabsTrigger value="source" className="data-[state=active]:bg-primary data-[state=active]:text-white text-xs font-black rounded-lg px-8 transition-all">
               <FileText className="w-4 h-4 ml-2" /> {t('knowledge_source')}
            </TabsTrigger>
            <TabsTrigger value="faq" className="data-[state=active]:bg-primary data-[state=active]:text-white text-xs font-black rounded-lg px-8 transition-all">
               <Zap className="w-4 h-4 ml-2" /> {t('faq_shortcuts')}
            </TabsTrigger>
         </TabsList>

         {/* Tab 1: General Knowledge Source (The Big Field) */}
         <TabsContent value="source" className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
            <Card className="border-none shadow-xl bg-card rounded-2xl overflow-hidden border border-border/50">
               <CardHeader className="bg-muted/30 border-b pb-6">
                  <div className="flex justify-between items-center">
                     <div className="space-y-1">
                        <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                           <Sparkles className="w-4 h-4 text-primary" /> {t('knowledge_source')}
                        </CardTitle>
                        <CardDescription className="text-[10px] font-bold">{t('knowledge_source_desc')}</CardDescription>
                     </div>
                     <Badge variant="outline" className="bg-primary/5 text-primary border-primary/10 text-[9px] font-black uppercase px-3 py-1">
                        {isRtl ? 'المصدر الموثق' : 'Official Source'}
                     </Badge>
                  </div>
               </CardHeader>
               <CardContent className="p-6">
                  <div className="relative">
                     <Textarea 
                        className="min-h-[500px] resize-none text-sm font-medium leading-relaxed bg-muted/20 border-border/60 focus:bg-white transition-all p-6 rounded-xl shadow-inner"
                        placeholder={t('source_placeholder')}
                        value={knowledgeText}
                        onChange={(e) => setKnowledgeText(e.target.value)}
                     />
                     <div className="absolute bottom-4 left-4 ltr:right-4 ltr:left-auto flex items-center gap-2 text-[10px] font-bold text-muted-foreground bg-card/80 backdrop-blur px-3 py-1.5 rounded-md border shadow-sm">
                        <Info className="w-3.5 h-3.5" /> {isRtl ? 'يتم تحديث المحرك فور الحفظ' : 'Engine updates on save'}
                     </div>
                  </div>
                  
                  <div className="mt-8 flex justify-end">
                     <Button 
                        onClick={handleSaveKnowledge}
                        disabled={isSaving}
                        className="bg-premium-gradient border-none font-black gap-2 px-12 h-12 shadow-xl shadow-primary/20 text-white rounded-md text-sm active:scale-95 transition-all"
                     >
                        {isSaving ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> {t('publish_now')}</>}
                     </Button>
                  </div>
               </CardContent>
            </Card>

            <div className="bg-[#0a192f] p-6 rounded-2xl text-white relative overflow-hidden shadow-2xl border-l-4 border-primary">
               <div className="relative z-10 flex items-center gap-5">
                  <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20">
                     <Bot className="w-8 h-8 text-primary" />
                  </div>
                  <div className="flex flex-col gap-1">
                     <h3 className="text-lg font-black uppercase tracking-widest">{isRtl ? 'بروتوكول الإجابة الموحد' : 'Unified Answer Protocol'}</h3>
                     <p className="text-white/60 text-[11px] font-medium max-w-2xl leading-relaxed">
                        {isRtl 
                          ? 'يلتزم مساعد وصال بالإجابة من خلال النصوص المذكورة في الحقل أعلاه فقط. في حال عدم توفر المعلومة، سيقوم المساعد بتحويل العميل لموظف الخدمة آلياً لضمان دقة المعلومات المصرفية.' 
                          : 'Wissal assistant is strictly restricted to answer based on the text provided above. If information is missing, it will automatically route the customer to a staff member.'}
                     </p>
                  </div>
               </div>
            </div>
         </TabsContent>

         {/* Tab 2: FAQ Shortcuts (The List) */}
         <TabsContent value="faq" className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card/80 backdrop-blur-md p-4 rounded-xl border border-border shadow-sm">
               <div className="flex flex-col">
                  <h3 className="text-sm font-black uppercase tracking-widest text-primary">{t('faq_shortcuts')}</h3>
                  <p className="text-[10px] text-muted-foreground font-bold">{t('faq_shortcuts_desc')}</p>
               </div>
               
               <Dialog>
                  <DialogTrigger asChild>
                     <Button className="bg-premium-gradient border-none font-black gap-2 h-10 px-6 shadow-lg shadow-primary/20 text-white text-xs">
                        <Plus className="w-4 h-4" /> {t('add_faq')}
                     </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card">
                     <div className="bg-premium-gradient p-6 text-white relative">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
                        <DialogHeader className="relative z-10">
                           <DialogTitle className="text-xl font-black">{t('add_faq')}</DialogTitle>
                           <DialogDescription className="text-white/70 font-medium">{isRtl ? 'إضافة سؤال وإجابة لتظهر كاختصار سريع للعملاء' : 'Add Q&A to appear as quick shortcuts for customers'}</DialogDescription>
                        </DialogHeader>
                     </div>
                     <div className="p-8 space-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('question')}</Label>
                           <Input placeholder={isRtl ? 'اكتب السؤال هنا...' : 'Type question here...'} className="h-12 font-bold bg-muted/30 border-primary/5 rounded-lg" />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('answer')}</Label>
                           <Textarea placeholder={isRtl ? 'اكتب الإجابة النموذجية...' : 'Type answer here...'} className="min-h-[120px] font-medium bg-muted/30 border-primary/5 rounded-lg resize-none" />
                        </div>
                     </div>
                     <DialogFooter className="p-6 bg-muted/20 border-t gap-3">
                        <Button variant="ghost" className="font-black text-xs h-10 px-6">{t('cancel')}</Button>
                        <Button className="bg-premium-gradient px-10 font-black border-none shadow-lg shadow-primary/20 h-10 text-xs text-white">{t('save')}</Button>
                     </DialogFooter>
                  </DialogContent>
               </Dialog>
            </div>

            <div className="grid grid-cols-1 gap-4">
               {mockFAQs.map((faq) => (
                  <Card key={faq.id} className="border-none shadow-sm hover:shadow-md transition-all group overflow-hidden bg-card border border-border/20 rounded-xl">
                     <CardContent className="p-5 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-start gap-4 flex-1">
                           <div className="p-3 bg-primary/5 rounded-xl text-primary shrink-0 group-hover:bg-primary/10 transition-colors">
                              <MessageSquare className="w-6 h-6" />
                           </div>
                           <div className="space-y-2">
                              <h4 className="text-sm font-black text-foreground">{faq.question}</h4>
                              <p className="text-[11px] text-muted-foreground font-medium leading-relaxed italic">{faq.answer}</p>
                           </div>
                        </div>
                        
                        <div className="flex items-center gap-2 shrink-0 border-r pr-4 rtl:border-r-0 rtl:border-l rtl:pl-4 border-border/50">
                           <Button variant="ghost" size="icon" className="h-9 w-9 text-blue-500 hover:bg-blue-50"><Edit className="w-4 h-4" /></Button>
                           <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:bg-destructive/5"><Trash2 className="w-4 h-4" /></Button>
                        </div>
                     </CardContent>
                  </Card>
               ))}
            </div>
         </TabsContent>
      </Tabs>
    </div>
  );
}

function KnowledgeKPI({ icon: Icon, value, label, color }: any) {
  return (
    <Card className="border-none shadow-sm relative group overflow-hidden bg-card/80 backdrop-blur-sm transition-all hover:shadow-md border border-border/50 rounded-xl">
      <CardContent className="p-4 flex items-center gap-3">
        <div className={cn("p-2 rounded-lg shadow-sm transition-transform group-hover:scale-105", color.replace('text-', 'bg-') + '/10')}>
          <Icon className={cn("w-4.5 h-4.5", color)} />
        </div>
        <div className="flex flex-col">
          <p className="text-lg font-black tracking-tight font-mono ltr">{value}</p>
          <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{label}</span>
        </div>
      </CardContent>
      <div className={cn("absolute bottom-0 left-0 w-full h-0.5 opacity-30", color.replace('text-', 'bg-'))} />
    </Card>
  );
}
