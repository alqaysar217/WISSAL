'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { collection, serverTimestamp, doc, addDoc, onSnapshot } from 'firebase/firestore';
import { addDocumentNonBlocking, generateSequentialReference } from '@/firebase/non-blocking-updates';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Check, 
  Upload, 
  FileText, 
  Loader2, 
  X, 
  Camera, 
  FileIcon,
  ShieldAlert,
  User,
  Phone,
  ShieldCheck,
  BadgeInfo
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCustomer } from '@/context/customer-context';
import { bankingInquiry } from '@/ai/flows/banking-inquiry';
import { useToast } from '@/hooks/use-toast';
import { ComplaintPriority } from '@/lib/types/wissal';
import { compressImage } from '@/lib/image-utils';

export default function NewComplaint() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang } = useCustomer();
  const { toast } = useToast();
  const isRtl = lang === 'ar';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mounted, setMounted] = useState(false);
  const [aiSettings, setAiSettings] = useState({ 
    isAIAutomationEnabled: true 
  });

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile } = useDoc(userProfileRef);

  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<{ id: string, file: File, preview: string, isImage: boolean, base64?: string }[]>([]);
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
        description: isRtl ? "يمكنك رفع 6 صور كحد أقصى لكل بلاغ." : "You can upload a maximum of 6 images per complaint.",
      });
      return;
    }
    const newAttachments = await Promise.all(files.map(async file => {
      const base64 = await compressImage(file);
      return {
        id: Math.random().toString(36).substr(2, 9),
        file,
        preview: file.type.startsWith('image/') ? base64 : '',
        isImage: file.type.startsWith('image/'),
        base64
      };
    }));
    setAttachments(prev => [...prev, ...newAttachments]);
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  const detectPriority = (text: string): ComplaintPriority => {
    if (!aiSettings.isAIAutomationEnabled) return 'MEDIUM';

    const criticalKeywords = [
      'سحب', 'اختراق', 'ضياع', 'بطاقة', 'بطاقه', 'حوالة', 'حواله', 'سرقة', 'سرقه', 'غير مصرح', 'مبالغ', 'فلوسي',
      'سمعه', 'سمعة', 'مخاطر', 'امتثال', 'طرف اخر', 'شخص اخر', 'hack', 'lost', 'card', 'transfer', 'stolen', 
      'unauthorized', 'withdraw', 'money', 'security', 'reputation', 'risk', 'compliance'
    ];
    const isCritical = criticalKeywords.some(key => text.toLowerCase().includes(key));
    return isCritical ? 'CRITICAL' : 'MEDIUM';
  };

  const handleSubmit = async () => {
    if (!user || !firestore || !description.trim()) return;
    
    setIsSubmitting(true);
    
    try {
      // 1. توليد الرقم المرجعي المتسلسل بشكل آمن
      const newRef = await generateSequentialReference(firestore);
      const base64Attachments = attachments.map(a => a.base64);
      const detectedPriority = detectPriority(description);

      const complaintData = {
        referenceNumber: newRef,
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
        entryChannel: 'APP',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const complaintRefPromise = addDocumentNonBlocking(collection(firestore, 'complaints'), complaintData);

      complaintRefPromise?.then(async (ref) => {
        if (ref) {
          await addDoc(collection(firestore, 'complaints', ref.id, 'events'), {
            type: 'CREATE',
            actorId: user.uid,
            actorName: profile?.name || user.displayName || (isRtl ? 'عميل وصال' : 'Wissal Customer'),
            actorType: 'CUSTOMER',
            descriptionAr: `تم إنشاء بلاغ جديد وتوجيهه لخدمة العملاء للمراجعة. الرقم المرجعي: ${newRef}. الأولوية التلقائية: ${detectedPriority === 'CRITICAL' ? 'حرجة للغاية' : 'متوسطة'}.`,
            descriptionEn: `Complaint created. Ref: ${newRef}. Auto-priority: ${detectedPriority}.`,
            createdAt: serverTimestamp(),
          });

          // تنبيه خدمة العملاء والكول سنتر بالبلاغ الجديد
          const targetDepts = ['customer_service', 'call_center'];
          for (const dept of targetDepts) {
            await addDoc(collection(firestore, 'notifications'), {
              targetDepartment: dept,
              titleAr: `بلاغ عميل جديد: ${newRef}`,
              titleEn: `New Customer Complaint: ${newRef}`,
              bodyAr: `قام العميل ${profile?.name || 'مجهول'} برفع بلاغ جديد يحتاج للفرز والتحويل للقسم المختص.`,
              bodyEn: `Customer ${profile?.name || 'Unknown'} has submitted a new complaint.`,
              type: detectedPriority === 'CRITICAL' ? 'SECURITY' : 'SYSTEM',
              complaintId: ref.id,
              isRead: false,
              createdAt: serverTimestamp()
            });
          }

          if (aiSettings.isAIAutomationEnabled) {
            try {
              const aiResult = await bankingInquiry({ 
                message: `وصف المشكلة من العميل: ${description}`
              });
              
              if (aiResult && aiResult.response) {
                await addDoc(collection(firestore, 'complaints', ref.id, 'events'), {
                  type: 'MESSAGE',
                  actorId: 'wissal-ai',
                  actorName: isRtl ? 'وصال الذكي' : 'Wissal AI',
                  actorType: 'AI',
                  descriptionAr: aiResult.response,
                  descriptionEn: aiResult.response,
                  createdAt: serverTimestamp(),
                });

                await addDoc(collection(firestore, 'notifications'), {
                  userId: user.uid,
                  titleAr: `رد آلي فوري: ${newRef}`,
                  titleEn: `Instant AI Response: ${newRef}`,
                  bodyAr: `لقد قام وصال الذكي بالرد على بلاغك فوراً. يمكنك الاطلاع على الإجابة الآن.`,
                  bodyEn: `Wissal AI has responded to your inquiry immediately. Review it now.`,
                  type: 'MESSAGE',
                  complaintId: ref.id,
                  isRead: false,
                  createdAt: serverTimestamp()
                });
              }
            } catch (aiErr) {
              console.error("AI Response Error:", aiErr);
            }
          }
        }
      });
      
      setRefNumber(newRef);
      setIsSuccess(true);
    } catch (err) {
      toast({
        variant: "destructive",
        title: isRtl ? "خطأ في الإرسال" : "Submission Error",
        description: isRtl ? "فشل إنشاء الرقم المرجعي، يرجى المحاولة مرة أخرى." : "Failed to generate reference number, please try again."
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const backgroundPattern = (
    <div className="absolute inset-0 z-0 pointer-events-none">
      <div className="bg-hex-pattern" />
    </div>
  );

  if (!mounted) return (
    <div className="flex flex-col items-center justify-center min-h-screen opacity-30">
       <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  if (isSuccess) {
    return (
      <div className="relative min-h-full overflow-hidden flex flex-col bg-background transition-colors">
        {backgroundPattern}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 text-center gap-6 animate-in fade-in zoom-in duration-500">
          <div className="w-16 h-16 bg-green-500/10 rounded-md flex items-center justify-center shadow-lg shadow-green-500/10">
            <Check className="w-8 h-8 text-green-500" />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold text-foreground">{t('success_msg_title')}</h1>
            <p className="text-muted-foreground text-sm px-4">{t('success_msg_desc')}</p>
          </div>
          <Card className="w-full bg-card/40 backdrop-blur-md border border-primary/5 rounded-md transition-colors">
            <CardContent className="p-4 flex flex-col gap-1">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{t('ref_num_label')}</span>
              <span className="text-xl font-mono font-bold tracking-wider text-primary">{refNumber}</span>
            </CardContent>
          </Card>
          <div className="flex flex-col w-full gap-3 mt-4">
            <Button className="w-full h-12 rounded-md font-bold shadow-lg shadow-primary/20 bg-premium-gradient border-none" onClick={() => router.push('/customer/complaints')}>
              {t('follow_up_btn')}
            </Button>
            <Button variant="ghost" className="w-full text-muted-foreground font-bold" onClick={() => router.push('/customer')}>
              {t('back_home_btn')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-full overflow-hidden bg-background transition-colors">
      {backgroundPattern}
      <div className="relative z-10 p-4 flex flex-col gap-5 pb-24 animate-in fade-in duration-500 max-w-md mx-auto">
        <div className={cn("flex justify-between items-start mt-2 px-1", isRtl ? "flex-row" : "flex-row-reverse")}>
          <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
            <h1 className="text-xl font-bold text-foreground tracking-tight">{t('new_complaint_title')}</h1>
            <p className="text-[11px] text-muted-foreground">{t('fill_data_accurately')}</p>
          </div>
        </div>
        <div className="space-y-6 animate-in slide-in-from-top-4 duration-500">
          <div className="bg-card/80 backdrop-blur-sm p-5 rounded-md shadow-sm border border-primary/5 space-y-6 transition-colors">
            <div className="p-4 bg-primary/5 border border-primary/10 rounded-lg flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-premium-gradient flex items-center justify-center text-white shrink-0 shadow-lg">
                <User className="w-6 h-6" />
              </div>
              <div className={cn("flex flex-col gap-0.5", isRtl ? "text-right" : "text-left")}>
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-black text-foreground">{profile?.name || '...'}</span>
                  {profile?.verified && <ShieldCheck className="w-4 h-4 text-blue-400 fill-blue-400/20" />}
                </div>
                <span className="text-[11px] text-muted-foreground font-mono font-bold ltr">{profile?.phone || '...'}</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label className={cn("text-[12px] font-black text-foreground flex items-center gap-2 px-1", !isRtl && "flex-row-reverse")}>
                <FileText className="w-4 h-4 text-primary" /> {t('problem_description_label')}
              </Label>
              <Textarea 
                className={cn("rounded-md min-h-[220px] bg-secondary/20 border-2 border-primary/5 focus:border-primary/20 focus:bg-card transition-all resize-none text-[13px] leading-relaxed font-medium shadow-inner", isRtl ? "text-right" : "text-left")}
                placeholder={t('description_detail_placeholder')}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-3">
            <Label className={cn("text-[12px] font-black flex items-center gap-2 px-1 text-foreground", !isRtl && "flex-row-reverse")}>
              <Upload className="w-4 h-4 text-primary" /> {t('attachments_label')}
            </Label>
            <div className="flex flex-col gap-3">
              <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center justify-center p-8 bg-card/60 backdrop-blur-sm border-2 border-dashed border-primary/20 rounded-md gap-2 hover:border-primary hover:bg-primary/5 transition-all active:scale-[0.98] group shadow-sm">
                <div className="p-4 bg-primary/5 rounded-md group-hover:bg-primary/10 transition-colors shadow-inner"><Camera className="w-8 h-8 text-primary" /></div>
                <div className="flex flex-col items-center gap-1"><span className="text-sm font-black text-foreground">{t('upload_files_title')}</span><span className="text-[10px] text-muted-foreground text-center px-6 leading-relaxed font-bold">{t('upload_files_desc')}</span></div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*,application/pdf" multiple onChange={handleFileChange} />
              </button>
              {attachments.length > 0 && (
                <div className="grid grid-cols-2 gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  {attachments.map((a) => (
                    <div key={a.id} className="relative group aspect-square rounded-md overflow-hidden border border-primary/5 bg-card shadow-md transition-all hover:scale-[1.02]">
                      {a.isImage ? <img src={a.preview} alt="preview" className="w-full h-full object-cover" /> : <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-muted/20"><FileIcon className="w-10 h-10 text-primary/40" /><span className="text-[9px] font-bold text-muted-foreground px-2 truncate w-full text-center">{a.file.name}</span></div>}
                      <button onClick={(e) => { e.stopPropagation(); removeAttachment(a.id); }} className={cn("absolute top-1 p-2 bg-destructive text-white rounded-md shadow-lg hover:scale-110 transition-transform z-20", isRtl ? "left-1" : "right-1")}><X className="w-3.5 h-3.5" /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="pt-2">
            <Button className="w-full h-14 rounded-md text-base font-black shadow-xl shadow-primary/20 active:scale-[0.98] transition-all bg-premium-gradient border-none" onClick={handleSubmit} disabled={isSubmitting || !description.trim()}>{isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : t('submit_btn')}</Button>
            <p className="text-[10px] text-center text-muted-foreground mt-4 px-6 font-bold leading-relaxed opacity-70">{t('agreement_text')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
