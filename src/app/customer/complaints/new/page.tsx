'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { collection, serverTimestamp, doc, getDocs, query, where, limit, addDoc, getDoc } from 'firebase/firestore';
import { setDocumentNonBlocking, sendNotification } from '@/firebase/non-blocking-updates';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Check, 
  Loader2, 
  X, 
  Camera, 
  User,
  ShieldCheck,
  AlertCircle,
  MessageSquare
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCustomer } from '@/context/customer-context';
import { useToast } from '@/hooks/use-toast';
import { validateAndProcessFile } from '@/lib/image-utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { bankingInquiry } from '@/ai/flows/banking-inquiry';

export default function NewComplaint() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang, userProfile } = useCustomer();
  const { toast } = useToast();
  const isRtl = lang === 'ar';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mounted, setMounted] = useState(false);
  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<{ id: string, name: string, preview: string, base64: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [newDocId, setNewDocId] = useState('');
  const [displayRef, setDisplayRef] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (attachments.length + files.length > 6) {
      toast({ variant: "destructive", title: isRtl ? "تجاوز الحد المسموح" : "Limit Exceeded" });
      return;
    }
    setIsProcessingFiles(true);
    for (const file of files) {
      const res = await validateAndProcessFile(file);
      if (res.success && res.base64) {
        setAttachments(prev => [...prev, {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          preview: res.base64!,
          base64: res.base64!
        }]);
      }
    }
    setIsProcessingFiles(false);
  };

  const removeAttachment = (aid: string) => {
    setAttachments(prev => prev.filter(a => a.id !== aid));
  };

  const getFullBankContext = async () => {
    if (!firestore) return "";
    let context = "";
    try {
      const knowledgeSnap = await getDoc(doc(firestore, 'settings', 'knowledge'));
      if (knowledgeSnap.exists() && knowledgeSnap.data().sourceText) {
        context += `[سياسات وقواعد البنك المعتمدة]:\n${knowledgeSnap.data().sourceText}\n\n`;
      }
      
      const faqSnap = await getDocs(query(collection(firestore, 'faqs'), where('status', '==', 'active')));
      if (!faqSnap.empty) {
        context += `[الأسئلة الشائعة وإجاباتها النموذجية]:\n`;
        faqSnap.forEach(d => {
          const data = d.data();
          context += `- سؤال: ${data.question}\n- إجابة: ${data.answer}\n`;
        });
      }
    } catch (e) {
      console.warn("Context Fetch Warning:", e);
    }
    return context;
  };

  /**
   * وظيفة التحقق من تكرار البلاغ لنفس العميل
   */
  const checkDuplicateComplaint = async () => {
    if (!firestore || !user) return null;
    
    const activeStatuses = ['NEW', 'IN_PROGRESS', 'IN_REVIEW', 'TRANSFERRED', 'ASSIGNED', 'PENDING_REVIEW'];
    const q = query(
      collection(firestore, 'complaints'),
      where('customerId', '==', user.uid),
      where('status', 'in', activeStatuses)
    );
    
    const snap = await getDocs(q);
    const normalizedNewDesc = description.trim().toLowerCase();
    
    return snap.docs.find(d => {
      const existingDesc = (d.data().description || '').trim().toLowerCase();
      return existingDesc === normalizedNewDesc;
    });
  };

  const handleSubmit = async () => {
    if (!description.trim() || isSubmitting || !user || !firestore) return;

    setIsSubmitting(true);
    
    try {
      // 1. التحقق من التكرار قبل أي إجراء آخر
      const duplicate = await checkDuplicateComplaint();
      if (duplicate) {
        const dupData = duplicate.data();
        toast({
          variant: "destructive",
          title: isRtl ? "بلاغ مكرر" : "Duplicate Ticket",
          description: isRtl 
            ? `لديك بلاغ سابق بنفس المحتوى وقيد المعالجة حالياً برقم: ${dupData.referenceNumber}` 
            : `You have an active ticket with the same content: ${dupData.referenceNumber}`,
        });
        setIsSubmitting(false);
        return;
      }

      const base64Attachments = attachments.map(a => a.base64);
      const tempRef = `T-${Math.floor(100000 + Math.random() * 900000)}`;
      setDisplayRef(tempRef);
      
      const newDocRef = doc(collection(firestore, 'complaints'));
      const cid = newDocRef.id;
      setNewDocId(cid);
      
      const customerFullName = userProfile?.name || user.displayName || (isRtl ? 'عميل وصال' : 'Wissal Customer');

      const complaintData = {
        referenceNumber: tempRef,
        customerId: user.uid,
        customerName: customerFullName,
        customerPhone: userProfile?.phone || user.phoneNumber || '',
        categoryId: 'general-inquiry', 
        typeId: 'inq-other',
        status: 'NEW',
        priority: 'MEDIUM',
        description: description.trim(),
        dynamicFields: {},
        attachments: base64Attachments,
        assignedDepartment: 'customer_service',
        involvedStaff: [user.uid],
        entryChannel: 'APP',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await addDoc(collection(firestore, 'complaints', cid, 'events'), {
        type: 'CREATE',
        actorId: user.uid,
        actorName: customerFullName,
        actorType: 'CUSTOMER',
        descriptionAr: `المُنشئ: ${customerFullName} (تم تقديم البلاغ عبر تطبيق وصال)`,
        descriptionEn: `Created by: ${customerFullName} (Submitted via Wissal App)`,
        createdAt: serverTimestamp(),
      });

      setDocumentNonBlocking(newDocRef, complaintData, { merge: true });

      sendNotification(firestore, {
        targetDepartment: 'customer_service',
        recipientType: 'STAFF',
        flow: 'CUSTOMER_CS',
        titleAr: `بلاغ وارد جديد: ${tempRef}`,
        titleEn: `New Ticket Received: ${tempRef}`,
        bodyAr: `تم استلام بلاغ جديد من العميل ${customerFullName} بانتظار المراجعة.`,
        bodyEn: `New ticket received from ${customerFullName}`,
        type: 'TRANSFER',
        complaintId: cid,
        actorId: user.uid
      });

      const context = await getFullBankContext();
      const aiResponse = await bankingInquiry({
        message: description.trim(),
        mode: 'TRIAGE',
        bankContext: context
      });

      if (aiResponse && aiResponse.response) {
        await addDoc(collection(firestore, 'complaints', cid, 'messages'), {
          channel: 'CUSTOMER',
          actorId: 'wissal-ai',
          actorName: 'وصال الذكي',
          actorType: 'AI',
          text: aiResponse.response,
          createdAt: serverTimestamp(),
        });

        sendNotification(firestore, {
          userId: user.uid,
          recipientType: 'CUSTOMER',
          flow: 'CUSTOMER_CS',
          titleAr: `وصال الذكي: رد فوري ومفيد على بلاغك`,
          titleEn: `Wissal AI: Instant helpful reply`,
          bodyAr: aiResponse.response.substring(0, 100),
          bodyEn: aiResponse.response.substring(0, 100),
          type: 'MESSAGE',
          complaintId: cid,
          actorId: 'wissal-ai'
        });
      }

      setIsSuccess(true);
    } catch (err: any) {
      console.error("Submit Operation Error:", err);
      toast({ variant: "destructive", title: isRtl ? "خطأ في الاتصال" : "Connection Error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!mounted) return null;

  if (isSuccess) {
    return (
      <div className="relative min-h-full flex flex-col bg-background p-6 text-center gap-8 animate-in fade-in duration-700">
        <div className="bg-hex-pattern" />
        <div className="mt-12 flex flex-col items-center gap-6">
          <div className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-2xl border border-green-500/20 bg-green-500/5">
             <Check className="w-10 h-10 text-green-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-black text-foreground">{t('success_msg_title')}</h1>
            <p className="text-[11px] text-muted-foreground font-medium leading-relaxed px-4 opacity-80">
              {t('success_msg_desc')}
            </p>
          </div>
        </div>
        <Card className="w-full bg-card/50 backdrop-blur-md border-primary/10 rounded-2xl shadow-xl overflow-hidden border-t-4 border-t-primary">
          <CardContent className="p-6 flex flex-col gap-2">
            <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">{t('ref_num_label')}</span>
            <span className="text-2xl font-black tracking-tighter text-primary">{displayRef}</span>
          </CardContent>
        </Card>
        <div className="flex flex-col w-full gap-3 mt-auto mb-8">
          <Button className="w-full h-14 bg-premium-gradient border-none rounded-xl font-black shadow-xl shadow-primary/20 text-white" onClick={() => router.push(`/customer/complaints/${newDocId}`)}>{t('follow_up_btn')}</Button>
          <Button variant="ghost" className="w-full h-12 rounded-xl font-bold text-muted-foreground" onClick={() => router.push('/customer')}>{t('back_home_btn')}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-full bg-background p-4 flex flex-col gap-5 pb-24 max-w-md mx-auto animate-in fade-in duration-500">
      <div className="bg-hex-pattern" />
      <div className={cn("flex flex-col", isRtl ? "text-right" : "text-left")}>
        <h1 className="text-2xl font-black text-foreground tracking-tight">{t('new_complaint_title')}</h1>
        <p className="text-[11px] text-muted-foreground font-medium">{t('fill_data_accurately')}</p>
      </div>
      <div className="space-y-6">
        <div className="bg-card/80 backdrop-blur-md p-5 rounded-2xl border border-primary/5 space-y-6 shadow-sm">
          <div className="p-3 bg-primary/5 rounded-xl flex items-center gap-4 border border-primary/10">
            <div className="relative">
              <Avatar className="w-12 h-12 rounded-xl border-2 border-background shadow-md">
                <AvatarImage src={userProfile?.photoURL} className="object-cover" />
                <AvatarFallback className="bg-premium-gradient text-white text-base font-black">
                  {userProfile?.name?.charAt(0) || <User className="w-6 h-6" />}
                </AvatarFallback>
              </Avatar>
              {userProfile?.verified && (
                <div className={cn(
                  "absolute -bottom-1 p-0.5 bg-blue-500 rounded-md shadow-lg z-20 border-2 border-background",
                  isRtl ? "-left-1" : "-right-1"
                )}>
                  <ShieldCheck className="w-2.5 h-2.5 text-white" />
                </div>
              )}
            </div>
            <div className={cn("flex flex-col flex-1 min-w-0 gap-0.5", isRtl ? "text-right" : "text-left")}>
              <span className="text-[14px] font-black text-foreground truncate">{userProfile?.name || '...'}</span>
              <span className="text-[11px] font-bold text-muted-foreground opacity-80" dir="ltr">{userProfile?.phone || '...'}</span>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase text-muted-foreground px-1">{t('problem_description_label')}</Label>
            <Textarea className="min-h-[180px] text-xs font-medium bg-muted/20 border-none rounded-xl focus-visible:ring-primary/20 shadow-inner" placeholder={t('description_detail_placeholder')} value={description} onChange={(e) => setDescription(e.target.value)} disabled={isSubmitting} />
          </div>
        </div>
        <div className="space-y-3 px-1">
          <Label className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-2"> {t('attachments_label')}</Label>
          <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isProcessingFiles || isSubmitting} className="w-full flex flex-col items-center justify-center p-8 bg-card border-2 border-dashed border-primary/10 rounded-2xl gap-2 hover:bg-primary/5 transition-all disabled:opacity-50">
            {isProcessingFiles ? <Loader2 className="w-8 h-8 animate-spin text-primary" /> : <div className="w-10 h-10 bg-primary/5 rounded-full flex items-center justify-center"><Camera className="w-6 h-6 text-primary" /></div>}
            <span className="text-xs font-black text-foreground">{t('upload_files_title')}</span>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" multiple onChange={handleFileChange} />
          </button>
          {attachments.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {attachments.map((a) => (
                <div key={a.id} className="relative aspect-square rounded-xl overflow-hidden border border-border">
                  <img src={a.preview} className="w-full h-full object-cover" alt="att" />
                  <button onClick={() => removeAttachment(a.id)} className="absolute top-1 right-1 p-1 bg-destructive text-white rounded-md shadow-md"><X className="w-3 h-3" /></button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="pt-4 px-1">
          <Button className="w-full h-14 bg-premium-gradient border-none rounded-xl font-black shadow-2xl shadow-primary/20 text-white" onClick={handleSubmit} disabled={isSubmitting || isProcessingFiles || !description.trim()}>
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : t('submit_btn')}
          </Button>
          <div className="flex items-start gap-2 mt-5 opacity-60 px-2">
             <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
             <p className="text-[9px] text-muted-foreground leading-relaxed font-medium">{t('agreement_text')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
