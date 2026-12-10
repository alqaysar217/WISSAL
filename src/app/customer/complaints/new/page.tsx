'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { collection, serverTimestamp, doc, addDoc, onSnapshot, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Check, 
  Upload, 
  Loader2, 
  X, 
  Camera, 
  FileIcon,
  User,
  AlertTriangle,
  ShieldCheck,
  Phone
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCustomer } from '@/context/customer-context';
import { bankingInquiry } from '@/ai/flows/banking-inquiry';
import { useToast } from '@/hooks/use-toast';
import { ComplaintPriority } from '@/lib/types/wissal';
import { validateAndProcessFile } from '@/lib/image-utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function NewComplaint() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang } = useCustomer();
  const { toast } = useToast();
  const isRtl = lang === 'ar';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mounted, setMounted] = useState(false);
  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const [aiSettings, setAiSettings] = useState({ 
    isAIAutomationEnabled: true 
  });

  const [isDuplicateAlertOpen, setIsDuplicateAlertOpen] = useState(false);
  const [duplicateComplaint, setDuplicateComplaint] = useState<any>(null);

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile } = useDoc(userProfileRef);

  const knowledgeRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'knowledge') : null, [firestore]);
  const { data: knowledge } = useDoc(knowledgeRef);

  const faqsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'faqs'), where('status', '==', 'active')) : null, [firestore]);
  const { data: faqs } = useCollection(faqsQuery);

  const bankContext = useMemo(() => {
    let ctx = "";
    if (knowledge?.sourceText) ctx += `\n[سياسات البنك]:\n${knowledge.sourceText}\n`;
    if (faqs && faqs.length > 0) {
      faqs.forEach(f => ctx += `- س: ${f.question}\n  ج: ${f.answer}\n`);
    }
    return ctx;
  }, [knowledge, faqs]);

  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<{ id: string, name: string, preview: string, isImage: boolean, base64: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [refNumber, setRefNumber] = useState('');

  useEffect(() => {
    setMounted(true);
    if (firestore) {
      const unsub = onSnapshot(doc(firestore, 'settings', 'system'), (snap) => {
        if (snap.exists()) {
          setAiSettings({
            isAIAutomationEnabled: snap.data().isAIAutomationEnabled ?? true
          });
        }
      });
      return () => unsub();
    }
  }, [firestore]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (attachments.length + files.length > 6) {
      toast({
        variant: "destructive",
        title: isRtl ? "تجاوز الحد المسموح" : "Limit Exceeded",
        description: isRtl ? "يمكنك رفع 6 صور كحد أقصى لكل بلاغ." : "Maximum 6 images allowed.",
      });
      return;
    }

    setIsProcessingFiles(true);
    const results = [];
    
    for (const file of files) {
      const res = await validateAndProcessFile(file);
      if (res.success && res.base64) {
        results.push({
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          preview: file.type.startsWith('image/') ? res.base64 : '',
          isImage: file.type.startsWith('image/'),
          base64: res.base64
        });
      }
    }
    
    setAttachments(prev => [...prev, ...results]);
    setIsProcessingFiles(false);
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  const checkDuplicate = async () => {
    if (!firestore || !user?.uid) return false;
    
    try {
      const q = query(
        collection(firestore, 'complaints'),
        where('customerId', '==', user.uid),
        where('status', 'in', ['NEW', 'IN_PROGRESS', 'IN_REVIEW', 'TRANSFERRED']),
        orderBy('createdAt', 'desc'),
        limit(5) 
      );
      
      const snap = await getDocs(q);
      const words = description.toLowerCase().split(/\s+/).filter(w => w.length > 3);
      
      for (const docSnap of snap.docs) {
        const data = docSnap.data();
        const existingDesc = (data.description || '').toLowerCase();
        const matches = words.filter(w => existingDesc.includes(w)).length;
        if (matches >= 3) {
          setDuplicateComplaint({ id: docSnap.id, ...data });
          return true;
        }
      }
    } catch (e) {
      console.warn("Duplicate check skipped", e);
    }
    return false;
  };

  const handleInitialSubmit = async () => {
    if (!description.trim() || isSubmitting) return;

    if (description.trim().length < 10) {
      toast({
        variant: "destructive",
        title: isRtl ? "نص قصير جداً" : "Description too short",
        description: isRtl ? "يجب أن يكون وصف البلاغ 10 أحرف على الأقل." : "Description must be at least 10 characters."
      });
      return;
    }

    setIsSubmitting(true);
    const hasDuplicate = await checkDuplicate();
    if (hasDuplicate) {
      setIsDuplicateAlertOpen(true);
      setIsSubmitting(false);
    } else {
      await proceedWithSubmission();
    }
  };

  const proceedWithSubmission = async () => {
    if (!user || !firestore || !description.trim()) return;
    setIsSubmitting(true);
    
    try {
      const base64Attachments = attachments.map(a => a.base64);
      
      const criticalKeywords = ['سحب', 'اختراق', 'ضياع', 'بطاقة', 'سرقة', 'hack', 'lost', 'stolen', 'fraud'];
      const detectedPriority: ComplaintPriority = criticalKeywords.some(key => description.toLowerCase().includes(key)) ? 'CRITICAL' : 'MEDIUM';

      const tempRef = `TEMP-${Date.now()}`;
      const complaintData = {
        referenceNumber: tempRef,
        customerId: user.uid,
        customerName: profile?.name || user.displayName || (isRtl ? 'عميل وصال' : 'Wissal Customer'),
        customerPhone: profile?.phone || user.phoneNumber || '',
        categoryId: 'general-inquiry', 
        typeId: 'inq-other',
        status: 'NEW',
        priority: detectedPriority,
        description,
        dynamicFields: {},
        attachments: base64Attachments,
        assignedDepartment: 'customer_service',
        involvedStaff: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      // 1. إرسال البلاغ فوراً وعدم انتظار تحديث الرقم المرجعي في الواجهة
      const compDocRef = await addDoc(collection(firestore, 'complaints'), complaintData);
      
      // 2. الانتقال فوراً لشاشة النجاح مع الرقم المؤقت
      setRefNumber(tempRef);
      setIsSuccess(true);
      setIsSubmitting(false);

      // 3. مراقبة تحديث الرقم المرجعي واستدعاء الذكاء الاصطناعي في الخلفية (Background Task)
      const unsubscribe = onSnapshot(compDocRef, (snap) => {
        const updatedData = snap.data();
        if (updatedData?.referenceNumber && !updatedData.referenceNumber.startsWith('TEMP-')) {
          // تحديث الرقم في شاشة النجاح إذا كان المستخدم لا يزال يراها
          setRefNumber(updatedData.referenceNumber);
          
          // تشغيل الذكاء الاصطناعي
          if (aiSettings.isAIAutomationEnabled) {
            bankingInquiry({ 
              message: description, 
              bankContext,
              history: [] 
            }).then(aiResult => {
               if (aiResult?.response) {
                  addDoc(collection(firestore, 'complaints', compDocRef.id, 'events'), {
                    type: 'MESSAGE',
                    actorId: 'wissal-ai',
                    actorName: isRtl ? 'وصال الذكي' : 'Wissal AI',
                    actorType: 'AI',
                    descriptionAr: aiResult.response,
                    descriptionEn: aiResult.response,
                    createdAt: serverTimestamp(),
                  });
               }
            }).catch(e => console.warn("AI background reply failed", e));
          }
          
          unsubscribe(); // التوقف عن المراقبة بعد إتمام المهمة
        }
      }, (err) => {
        console.error("Background listener failed:", err);
        unsubscribe();
      });

    } catch (err: any) {
      console.error("Submission error:", err);
      toast({ 
        variant: "destructive", 
        title: isRtl ? "فشل الإرسال" : "Submission Failed", 
        description: isRtl ? "تأكد من اتصالك بالإنترنت وحاول لاحقاً." : "Please check your connection."
      });
      setIsSubmitting(false);
    }
  };

  if (!mounted) return <div className="flex justify-center items-center h-screen opacity-30"><Loader2 className="animate-spin" /></div>;

  if (isSuccess) {
    return (
      <div className="relative min-h-full flex flex-col bg-background p-6 text-center gap-6 animate-in fade-in duration-500">
        <div className="bg-hex-pattern" />
        <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto shadow-lg"><Check className="w-8 h-8 text-green-500" /></div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">{t('success_msg_title')}</h1>
          <p className="text-muted-foreground text-sm">{t('success_msg_desc')}</p>
        </div>
        <Card className="w-full bg-card border-primary/5 rounded-md">
          <CardContent className="p-4 flex flex-col gap-1">
            <span className="text-[10px] text-muted-foreground uppercase font-bold">{t('ref_num_label')}</span>
            <span className={cn(
              "text-xl font-mono font-bold transition-all duration-700",
              refNumber.startsWith('TEMP-') ? "text-muted-foreground opacity-40 animate-pulse" : "text-primary scale-105"
            )}>
              {refNumber.startsWith('TEMP-') ? (isRtl ? 'جاري الترقيم...' : 'Generating...') : refNumber}
            </span>
          </CardContent>
        </Card>
        <div className="flex flex-col w-full gap-3 mt-4">
          <Button className="w-full h-12 bg-premium-gradient border-none rounded-md font-bold" onClick={() => router.push('/customer/complaints')}>
            {t('follow_up_btn')}
          </Button>
          <Button variant="ghost" className="w-full font-bold" onClick={() => router.push('/customer')}>
            {t('back_home_btn')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-full bg-background p-4 flex flex-col gap-5 pb-24 max-w-md mx-auto">
      <div className="bg-hex-pattern" />
      <div className={cn("flex flex-col", isRtl ? "text-right" : "text-left")}>
        <h1 className="text-xl font-bold">{t('new_complaint_title')}</h1>
        <p className="text-[11px] text-muted-foreground">{t('fill_data_accurately')}</p>
      </div>
      
      <div className="space-y-6">
        <div className="bg-card/80 backdrop-blur-sm p-5 rounded-md border border-primary/5 space-y-6 shadow-sm">
          <div className="p-3 bg-primary/5 rounded-xl flex items-center gap-4 border border-primary/10">
            <div className="relative">
              <Avatar className="w-12 h-12 rounded-xl border-2 border-background shadow-md">
                <AvatarImage src={profile?.photoURL} className="object-cover" />
                <AvatarFallback className="bg-premium-gradient text-white text-base font-black">
                  {profile?.name?.charAt(0) || <User className="w-6 h-6" />}
                </AvatarFallback>
              </Avatar>
              {profile?.verified && (
                <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-0.5 border-2 border-background shadow-lg">
                  <ShieldCheck className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
            <div className={cn("flex flex-col gap-0.5 flex-1 min-w-0", isRtl ? "text-right" : "text-left")}>
              <div className="flex items-center gap-1.5">
                <span className="text-[13px] font-black text-foreground truncate leading-none">{profile?.name || '...'}</span>
              </div>
              <div className="flex items-center gap-1 opacity-60">
                <Phone className="w-2.5 h-2.5 text-primary" />
                <span className="text-[10px] font-bold font-mono ltr tracking-tighter">{profile?.phone || '...'}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-black">{t('problem_description_label')}</Label>
            <Textarea 
              className="min-h-[200px] text-xs font-medium bg-muted/20" 
              placeholder={t('description_detail_placeholder')} 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              disabled={isSubmitting} 
            />
          </div>
        </div>
        
        <div className="space-y-3">
          <Label className="text-xs font-black flex items-center gap-2"><Upload className="w-4 h-4" /> {t('attachments_label')}</Label>
          <button onClick={() => fileInputRef.current?.click()} disabled={isProcessingFiles || isSubmitting} className="w-full flex flex-col items-center justify-center p-8 bg-card border-2 border-dashed border-primary/20 rounded-md gap-2 hover:bg-primary/5 transition-all disabled:opacity-50">
            {isProcessingFiles ? <Loader2 className="w-8 h-8 animate-spin text-primary" /> : <Camera className="w-8 h-8 text-primary/40" />}
            <span className="text-sm font-black">{t('upload_files_title')}</span>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*,application/pdf" multiple onChange={handleFileChange} />
          </button>
          
          {attachments.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {attachments.map((a) => (
                <div key={a.id} className="relative aspect-square rounded-md overflow-hidden border border-border">
                  {a.isImage ? <img src={a.preview} className="w-full h-full object-cover" /> : <div className="w-full h-full flex flex-col items-center justify-center bg-muted text-primary/40"><FileIcon className="w-8 h-8" /><span className="text-[8px] font-bold px-1 truncate w-full text-center">{a.name}</span></div>}
                  <button onClick={() => removeAttachment(a.id)} disabled={isSubmitting} className="absolute top-1 right-1 p-1 bg-destructive text-white rounded-md shadow-md disabled:opacity-50"><X className="w-3 h-3" /></button>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="pt-2">
          <Button className="w-full h-14 bg-premium-gradient border-none rounded-md font-black shadow-xl" onClick={handleInitialSubmit} disabled={isSubmitting || isProcessingFiles || !description.trim()}>
            {isSubmitting ? <><Loader2 className="w-5 h-5 animate-spin ml-2" /> جاري التوثيق...</> : t('submit_btn')}
          </Button>
          <p className="text-[9px] text-center text-muted-foreground mt-4 opacity-70">{t('agreement_text')}</p>
        </div>
      </div>

      <AlertDialog open={isDuplicateAlertOpen} onOpenChange={setIsDuplicateAlertOpen}>
        <AlertDialogContent className="max-w-[320px] rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card">
          <div className="bg-gradient-to-br from-orange-500 to-orange-700 p-6 text-white flex flex-col items-center text-center gap-4">
            <AlertTriangle className="w-12 h-12" />
            <h3 className="text-lg font-black">{isRtl ? 'اشتباه في بلاغ مكرر' : 'Potential Duplicate'}</h3>
          </div>
          <div className="p-6 space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
             <div className="p-4 bg-muted/40 rounded-xl border border-border/50">
                <p className="text-xs font-bold text-foreground truncate">{duplicateComplaint?.referenceNumber}</p>
             </div>
             <div className="flex flex-col gap-2">
                <Button onClick={() => router.push(`/customer/complaints/${duplicateComplaint?.id}`)} className="w-full h-12 rounded-xl bg-premium-gradient border-none font-black text-xs text-white">
                  {isRtl ? 'الانتقال للبلاغ السابق' : 'Go to Previous'}
                </Button>
                <Button variant="ghost" onClick={() => { setIsDuplicateAlertOpen(false); proceedWithSubmission(); }} className="w-full h-10 text-[11px] font-bold text-muted-foreground">
                   {isRtl ? 'تجاهل، أريد إنشاء بلاغ جديد' : 'Ignore, create anyway'}
                </Button>
             </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
