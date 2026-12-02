'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { collection, serverTimestamp, doc, addDoc } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Check, 
  Upload, 
  LayoutGrid,
  FileText,
  Loader2,
  AlertCircle,
  Search,
  ChevronDown,
  X,
  Camera,
  FileIcon,
  HelpCircle
} from 'lucide-react';
import { COMPLAINT_CATEGORIES } from '@/lib/constants/categories';
import { Category, ComplaintType } from '@/lib/types/wissal';
import { cn } from '@/lib/utils';
import { useCustomer } from '@/context/customer-context';
import { bankingInquiry } from '@/ai/flows/banking-inquiry';
import { useToast } from '@/hooks/use-toast';

export default function NewComplaint() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang } = useCustomer();
  const { toast } = useToast();
  const isRtl = lang === 'ar';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mounted, setMounted] = useState(false);

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile } = useDoc(userProfileRef);

  const defaultCategory = useMemo(() => {
    return COMPLAINT_CATEGORIES.find(c => c.id === 'general-inquiry') || COMPLAINT_CATEGORIES[0];
  }, []);

  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedType, setSelectedType] = useState<ComplaintType | null>(null);
  const [description, setDescription] = useState('');
  const [dynamicValues, setDynamicValues] = useState<Record<string, string>>({});
  const [attachments, setAttachments] = useState<{ id: string, file: File, preview: string, isImage: boolean, base64?: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [refNumber, setRefNumber] = useState('');

  const [catSearch, setCatSearch] = useState('');
  const [isCatOpen, setIsCatOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    setSelectedCategory(defaultCategory);
    setSelectedType(defaultCategory.types[0] || null);
  }, [defaultCategory]);

  const filteredCategories = useMemo(() => {
    return COMPLAINT_CATEGORIES.filter(c => 
      c.nameAr.includes(catSearch) || c.nameEn.toLowerCase().includes(catSearch.toLowerCase())
    );
  }, [catSearch]);

  const handleCategoryChange = (category: Category) => {
    setSelectedCategory(category);
    const firstType = category.types[0] || null;
    setSelectedType(firstType);
    setDynamicValues({});
    setCatSearch('');
    setIsCatOpen(false);
  };

  const handleDynamicChange = (fieldId: string, value: string) => {
    setDynamicValues(prev => ({ ...prev, [fieldId]: value }));
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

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
      const base64 = await fileToBase64(file);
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

  const handleSubmit = async () => {
    if (!selectedCategory || !selectedType || !user || !firestore) return;
    
    setIsSubmitting(true);
    const newRef = `WD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    
    const base64Attachments = attachments.map(a => a.base64);

    // CRITICAL: Customer complaints always go to customer_service first.
    // The categoryId is kept for classification and dynamic fields display,
    // but the actual assigned queue is CS/CC for review and triage.
    const complaintData = {
      referenceNumber: newRef,
      customerId: user.uid,
      customerName: profile?.name || user.displayName || (isRtl ? 'عميل وصال' : 'Wissal Customer'),
      customerPhone: profile?.phone || user.phoneNumber || '',
      categoryId: selectedCategory.id,
      typeId: selectedType.id,
      status: 'NEW',
      priority: selectedType.defaultPriority,
      description,
      dynamicFields: dynamicValues,
      attachments: base64Attachments,
      assignedDepartment: 'customer_service', // Always CS triage first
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
          descriptionAr: 'تم إنشاء البلاغ من خلال تطبيق وصال ووصل إلى خدمة العملاء للمراجعة',
          descriptionEn: 'Complaint created via Wissal App and reached Customer Service for review',
          createdAt: serverTimestamp(),
        });

        // Notify CS and CC only - they are the gatekeepers
        ['customer_service', 'call_center'].forEach(async (dept) => {
          await addDoc(collection(firestore, 'notifications'), {
            targetDepartment: dept,
            titleAr: `بلاغ جديد من العميل: ${newRef}`,
            titleEn: `New Customer Complaint: ${newRef}`,
            bodyAr: `قام العميل ${profile?.name || 'مجهول'} برفع بلاغ جديد يحتاج للمراجعة والفرز.`,
            bodyEn: `Customer ${profile?.name || 'Unknown'} has submitted a new complaint that needs review and triage.`,
            type: 'SYSTEM',
            complaintId: ref.id,
            isRead: false,
            createdAt: serverTimestamp()
          });
        });

        try {
          const aiResult = await bankingInquiry({ 
            message: `وصف المشكلة: ${description}\nمجال الخدمة: ${selectedCategory.nameAr}\nنوع المشكلة: ${selectedType.nameAr}`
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
          }
        } catch (aiErr) {
          console.error("AI First Response Error:", aiErr);
        }
      }
    });
    
    setRefNumber(newRef);
    setTimeout(() => {
      setIsSuccess(true);
      setIsSubmitting(false);
    }, 1000);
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
          <div className={cn("flex flex-col gap-0.5 text-right border-primary/20 pr-3", isRtl ? "items-end border-r-2" : "items-start border-l-2 pl-3")}>
            <span className="text-[12px] font-bold text-foreground truncate max-w-[140px]">
              {profile?.name || '...'}
            </span>
            <span className="text-[10px] text-muted-foreground ltr font-medium opacity-80 tracking-wider">
              {profile?.phone || '...'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <Label className={cn("text-[11px] font-bold flex items-center gap-2 px-1 text-muted-foreground uppercase tracking-wider", !isRtl && "flex-row-reverse")}>
              <LayoutGrid className="w-3.5 h-3.5 text-primary" />
              {t('service_domain')}
            </Label>
            <Popover open={isCatOpen} onOpenChange={setIsCatOpen}>
              <PopoverTrigger asChild>
                <button className={cn("flex items-center justify-between w-full h-14 px-4 rounded-md border-2 border-primary/10 bg-card/90 backdrop-blur-sm shadow-sm transition-all hover:border-primary/30", isRtl ? "text-right" : "text-left flex-row-reverse")}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/5 rounded-md">
                      <HelpCircle className="w-5 h-5 text-primary/60" />
                    </div>
                    <span className="text-sm font-black">{selectedCategory ? (isRtl ? selectedCategory.nameAr : selectedCategory.nameEn) : t('select_domain')}</span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-muted-foreground opacity-50" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-[340px] p-0 rounded-md shadow-2xl overflow-hidden border-none bg-card" align={isRtl ? "start" : "end"}>
                <div className="p-3 border-b bg-muted/20">
                  <div className="relative group">
                    <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
                    <Input 
                      placeholder={t('search_domain')} 
                      className={cn("h-10 text-xs font-bold rounded-md border-primary/10 bg-background", isRtl ? "pr-10" : "pl-10")} 
                      value={catSearch}
                      onChange={e => setCatSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div className="max-h-80 overflow-y-auto py-1 custom-scrollbar">
                  {filteredCategories.length > 0 ? (
                    filteredCategories.map(cat => (
                      <button 
                        key={cat.id} 
                        className={cn(
                          "w-full px-4 py-4 text-sm font-bold hover:bg-primary/5 transition-colors border-b border-border/30 last:border-0",
                          isRtl ? "text-right" : "text-left",
                          selectedCategory?.id === cat.id ? "bg-primary/5 text-primary" : "text-foreground"
                        )}
                        onClick={() => handleCategoryChange(cat)}
                      >
                        {isRtl ? cat.nameAr : cat.nameEn}
                      </button>
                    ))
                  ) : (
                    <div className="p-8 text-center text-xs text-muted-foreground italic">{t('no_results')}</div>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {selectedCategory && (
          <div className="space-y-6 animate-in slide-in-from-top-4 duration-500">
            <div className="bg-card/80 backdrop-blur-sm p-5 rounded-md shadow-sm border border-primary/5 space-y-6 transition-colors">
              <div className="space-y-2">
                <Label className={cn("text-[11px] font-bold flex items-center gap-2 px-1 text-muted-foreground uppercase tracking-wider", !isRtl && "flex-row-reverse")}>
                  <AlertCircle className="w-3.5 h-3.5 text-primary" />
                  {t('problem_type')}
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <button className={cn("flex items-center justify-between w-full h-12 px-4 rounded-md border-2 border-primary/5 bg-secondary/10 backdrop-blur-sm shadow-sm transition-all hover:border-primary/20", isRtl ? "text-right" : "text-left flex-row-reverse")}>
                      <span className="text-xs font-bold">{selectedType ? (isRtl ? selectedType.nameAr : selectedType.nameEn) : t('select_type')}</span>
                      <ChevronDown className="w-4 h-4 text-muted-foreground opacity-50" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[300px] p-0 rounded-md shadow-2xl border-none bg-card" align={isRtl ? "start" : "end"}>
                    <div className="max-h-60 overflow-y-auto py-1 custom-scrollbar">
                      {selectedCategory.types.map(type => (
                        <button 
                          key={type.id} 
                          className={cn(
                            "w-full px-4 py-3 text-xs font-bold hover:bg-primary/5 transition-colors border-b border-border/30 last:border-0",
                            isRtl ? "text-right" : "text-left",
                            selectedType?.id === type.id ? "bg-primary/5 text-primary" : "text-foreground"
                          )}
                          onClick={() => setSelectedType(type)}
                        >
                          {isRtl ? type.nameAr : type.nameEn}
                        </button>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              {selectedType && selectedType.fields.length > 0 && (
                <div className="space-y-4 pb-4 border-b border-dashed border-primary/10">
                  <p className={cn("text-[10px] font-black text-primary uppercase tracking-widest px-1", !isRtl && "text-left")}>{t('technical_info_title')}</p>
                  {selectedType.fields.map(field => (
                    <div key={field.id} className="space-y-2 animate-in zoom-in-95 duration-300">
                      <Label className={cn("text-[12px] font-black text-foreground flex items-center gap-1.5 px-1", !isRtl && "flex-row-reverse")}>
                         <AlertCircle className="w-4 h-4 text-primary" /> {isRtl ? field.labelAr : field.labelEn}
                        {field.required && <span className="text-destructive">*</span>}
                      </Label>
                      <Input 
                        className={cn("rounded-md h-14 bg-secondary/20 border-2 border-primary/5 focus:border-primary/20 focus:bg-card transition-all text-sm font-bold shadow-inner", isRtl ? "text-right" : "text-left")} 
                        placeholder={isRtl ? `أدخل ${field.labelAr}...` : `Enter ${field.labelEn}...`}
                        value={dynamicValues[field.id] || ''}
                        onChange={(e) => handleDynamicChange(field.id, e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <Label className={cn("text-[12px] font-black text-foreground flex items-center gap-2 px-1", !isRtl && "flex-row-reverse")}>
                  <FileText className="w-4 h-4 text-primary" />
                  {t('problem_description_label')}
                </Label>
                <Textarea 
                  className={cn("rounded-md min-h-[140px] bg-secondary/20 border-2 border-primary/5 focus:border-primary/20 focus:bg-card transition-all resize-none text-[13px] leading-relaxed font-medium shadow-inner", isRtl ? "text-right" : "text-left")}
                  placeholder={t('description_detail_placeholder')}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className={cn("text-[12px] font-black flex items-center gap-2 px-1 text-foreground", !isRtl && "flex-row-reverse")}>
                <Upload className="w-4 h-4 text-primary" />
                {t('attachments_label')}
              </Label>
              
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center p-8 bg-card/60 backdrop-blur-sm border-2 border-dashed border-primary/20 rounded-md gap-2 hover:border-primary hover:bg-primary/5 transition-all active:scale-[0.98] group shadow-sm"
                >
                  <div className="p-4 bg-primary/5 rounded-md group-hover:bg-primary/10 transition-colors shadow-inner">
                    <Camera className="w-8 h-8 text-primary" />
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-sm font-black text-foreground">{t('upload_files_title')}</span>
                    <span className="text-[10px] text-muted-foreground text-center px-6 leading-relaxed font-bold">
                      {t('upload_files_desc')}
                    </span>
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*,application/pdf" 
                    multiple 
                    onChange={handleFileChange}
                  />
                </button>

                {attachments.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    {attachments.map((a) => (
                      <div key={a.id} className="relative group aspect-square rounded-md overflow-hidden border border-primary/5 bg-card shadow-md transition-all hover:scale-[1.02]">
                        {a.isImage ? (
                          <img src={a.preview} alt="preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-muted/20">
                            <FileIcon className="w-10 h-10 text-primary/40" />
                            <span className="text-[9px] font-bold text-muted-foreground px-2 truncate w-full text-center">
                              {a.file.name}
                            </span>
                          </div>
                        )}
                        <button 
                          onClick={(e) => { e.stopPropagation(); removeAttachment(a.id); }}
                          className={cn("absolute top-1 p-2 bg-destructive text-white rounded-md shadow-lg hover:scale-110 transition-transform z-20", isRtl ? "left-1" : "right-1")}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2">
              <Button 
                className="w-full h-14 rounded-md text-base font-black shadow-xl shadow-primary/20 active:scale-[0.98] transition-all bg-premium-gradient border-none"
                onClick={handleSubmit}
                disabled={isSubmitting || !description || !selectedCategory || (selectedType?.fields.some(f => f.required && !dynamicValues[f.id]))}
              >
                {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : t('submit_btn')}
              </Button>
              <p className="text-[10px] text-center text-muted-foreground mt-4 px-6 font-bold leading-relaxed opacity-70">
                {t('agreement_text')}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
