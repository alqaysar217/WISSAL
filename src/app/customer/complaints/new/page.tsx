
'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { collection, serverTimestamp, doc, onSnapshot, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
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
  Phone,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCustomer } from '@/context/customer-context';
import { useToast } from '@/hooks/use-toast';
import { validateAndProcessFile } from '@/lib/image-utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';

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
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<{ id: string, name: string, preview: string, isImage: boolean, base64: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [newDocId, setNewDocId] = useState('');
  const [displayRef, setDisplayRef] = useState('');

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile } = useDoc(userProfileRef);

  useEffect(() => {
    setMounted(true);
  }, []);

  // مراقب الرقم المرجعي الرسمي (يعمل فور توفر الفهرس)
  useEffect(() => {
    if (isSuccess && newDocId && firestore && user) {
      const unsub = onSnapshot(
        doc(firestore, 'complaints', newDocId), 
        (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            if (data.referenceNumber && data.referenceNumber !== displayRef) {
              setDisplayRef(data.referenceNumber);
            }
          }
        },
        (error) => {
           console.warn("Wissal Sync: الرقم الرسمي سيحدث قريباً...");
        }
      );
      return () => unsub();
    }
  }, [isSuccess, newDocId, firestore, user, displayRef]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (attachments.length + files.length > 6) {
      toast({ variant: "destructive", title: isRtl ? "تجاوز الحد المسموح" : "Limit Exceeded" });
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

  const handleSubmit = async () => {
    if (!description.trim() || isSubmitting || !user || !firestore) return;

    setIsSubmitting(true);
    
    try {
      // 1. منع التكرار الفوري (Anti-Spam) - يتطلب الفهرس المضاف
      const q = query(
        collection(firestore, 'complaints'),
        where('customerId', '==', user.uid),
        orderBy('createdAt', 'desc'),
        limit(1)
      );
      
      const snap = await getDocs(q).catch((e) => {
        console.error("Index or Query Error:", e);
        return null;
      });
      
      if (snap && !snap.empty) {
        const lastComplaint = snap.docs[0].data();
        if (lastComplaint.description === description.trim()) {
          toast({ 
            variant: "destructive", 
            title: isRtl ? "بلاغ مكرر" : "Duplicate Entry", 
            description: isRtl ? "لقد قمت بإرسال هذا البلاغ بالفعل منذ لحظات." : "You already sent this." 
          });
          setIsSubmitting(false);
          return;
        }
      }

      if (description.trim().length < 10) {
        toast({ variant: "destructive", title: isRtl ? "الوصف قصير جداً" : "Description too short" });
        setIsSubmitting(false);
        return;
      }

      const base64Attachments = attachments.map(a => a.base64);
      const tempId = `T-${Math.floor(100000 + Math.random() * 900000)}`;
      setDisplayRef(tempId);
      
      const newDocRef = doc(collection(firestore, 'complaints'));
      setNewDocId(newDocRef.id);
      
      const complaintData = {
        referenceNumber: tempId,
        customerId: user.uid,
        customerName: profile?.name || user.displayName || (isRtl ? 'عميل وصال' : 'Wissal Customer'),
        customerPhone: profile?.phone || user.phoneNumber || '',
        categoryId: 'general-inquiry', 
        typeId: 'inq-other',
        status: 'NEW',
        priority: 'MEDIUM',
        description: description.trim(),
        dynamicFields: {},
        attachments: base64Attachments,
        assignedDepartment: 'customer_service',
        involvedStaff: [],
        entryChannel: 'APP',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDocumentNonBlocking(newDocRef, complaintData, { merge: true });
      
      setIsSuccess(true);
      setIsSubmitting(false);

    } catch (err: any) {
      console.error("Submit Error:", err);
      setIsSubmitting(false);
      toast({ variant: "destructive", title: isRtl ? "خطأ في الشبكة" : "Network Error", description: isRtl ? "يرجى التحقق من اتصالك والمحاولة مرة أخرى." : "Check connection." });
    }
  };

  if (!mounted) return null;

  if (isSuccess) {
    return (
      <div className="relative min-h-full flex flex-col bg-background p-6 text-center gap-8 animate-in fade-in duration-700">
        <div className="bg-hex-pattern" />
        
        <div className="mt-12 flex flex-col items-center gap-6">
          <div className="relative w-24 h-24 rounded-full flex items-center justify-center shadow-xl border border-green-500/20 bg-green-500/5">
             <div className="relative w-16 h-16">
               <Image 
                src={placeholderImages.newComplaintIcon.src} 
                alt="Success" 
                fill 
                className="object-contain" 
               />
             </div>
          </div>
          
          <div className="space-y-2">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('success_msg_title')}</h1>
            <p className="text-muted-foreground text-sm font-medium px-4 leading-relaxed">
              {t('success_msg_desc')}
            </p>
          </div>
        </div>

        <Card className="w-full bg-card/50 backdrop-blur-md border-primary/10 rounded-2xl shadow-lg overflow-hidden border-t-4 border-t-primary mt-4">
          <CardContent className="p-6 flex flex-col gap-2">
            <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">{t('ref_num_label')}</span>
            <div className="flex flex-col items-center justify-center min-h-[40px]">
              <span className="text-2xl font-black tracking-tighter text-primary">
                {displayRef}
              </span>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col w-full gap-3 mt-auto mb-8">
          <Button 
            className="w-full h-14 bg-premium-gradient border-none rounded-xl font-black shadow-xl shadow-primary/20 text-white group"
            onClick={() => router.push(`/customer/complaints/${newDocId}`)}
          >
            {t('follow_up_btn')} <ArrowRight className={cn("w-4 h-4 ml-2 transition-transform group-hover:translate-x-1", isRtl ? "rotate-180" : "")} />
          </Button>
          <Button variant="ghost" className="w-full h-12 rounded-xl font-bold text-muted-foreground" onClick={() => router.push('/customer')}>
            {t('back_home_btn')}
          </Button>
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
          <div className="p-3 bg-primary/5 rounded-xl flex items-center gap-4 border border-primary/10 shadow-inner">
            <Avatar className="w-12 h-12 rounded-xl border-2 border-background shadow-md">
              <AvatarImage src={profile?.photoURL} className="object-cover" />
              <AvatarFallback className="bg-premium-gradient text-white text-base font-black">
                {profile?.name?.charAt(0) || <User className="w-6 h-6" />}
              </AvatarFallback>
            </Avatar>
            <div className={cn("flex flex-col gap-0.5 flex-1 min-w-0", isRtl ? "text-right" : "text-left")}>
              <span className="text-[13px] font-black text-foreground truncate leading-none">{profile?.name || '...'}</span>
              <div className="flex items-center gap-1 opacity-60">
                <Phone className="w-2.5 h-2.5 text-primary" />
                <span className="text-[10px] font-bold font-mono ltr tracking-tighter">{profile?.phone || '...'}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">{t('problem_description_label')}</Label>
            <Textarea 
              className="min-h-[220px] text-xs font-medium bg-muted/20 border-none rounded-xl focus-visible:ring-primary/20 shadow-inner" 
              placeholder={t('description_detail_placeholder')} 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              disabled={isSubmitting} 
            />
          </div>
        </div>
        
        <div className="space-y-3 px-1">
          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2"> {t('attachments_label')}</Label>
          <div className="relative">
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()} 
              disabled={isProcessingFiles || isSubmitting} 
              className="w-full flex flex-col items-center justify-center p-8 bg-card border-2 border-dashed border-primary/10 rounded-2xl gap-2 hover:bg-primary/5 hover:border-primary/30 transition-all disabled:opacity-50 group"
            >
              {isProcessingFiles ? (
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              ) : (
                <div className="w-10 h-10 bg-primary/5 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Camera className="w-6 h-6 text-primary" />
                </div>
              )}
              <span className="text-xs font-black text-foreground">{t('upload_files_title')}</span>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" multiple onChange={handleFileChange} />
            </button>
          </div>
          
          {attachments.length > 0 && (
            <div className="grid grid-cols-3 gap-3 animate-in slide-in-from-bottom-2">
              {attachments.map((a, idx) => (
                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-border shadow-sm group">
                  <img src={a.preview} className="w-full h-full object-cover" alt="attachment" />
                  <button onClick={() => removeAttachment(a.id)} disabled={isSubmitting} className="absolute top-1.5 right-1.5 p-1.5 bg-destructive text-white rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"><X className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="pt-4 px-1">
          <Button 
            className="w-full h-14 bg-premium-gradient border-none rounded-xl font-black shadow-2xl shadow-primary/20 active:scale-95 transition-all text-white" 
            onClick={handleSubmit} 
            disabled={isSubmitting || isProcessingFiles || !description.trim()}
          >
            {isSubmitting ? (
              <div className="flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="uppercase tracking-widest">{isRtl ? 'جاري الإرسال...' : 'Sending...'}</span>
              </div>
            ) : (
              t('submit_btn')
            )}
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
