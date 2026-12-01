'use client';

import { useState, useMemo, useRef } from 'react';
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
  FileIcon
} from 'lucide-react';
import { COMPLAINT_CATEGORIES } from '@/lib/constants/categories';
import { Category, ComplaintType } from '@/lib/types/wissal';
import { cn } from '@/lib/utils';
import { useCustomer } from '@/context/customer-context';
import { bankingInquiry } from '@/ai/flows/banking-inquiry';

export default function NewComplaint() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang } = useCustomer();
  const isRtl = lang === 'ar';
  const fileInputRef = useRef<HTMLInputElement>(null);

  // جلب بيانات ملف المستخدم
  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile } = useDoc(userProfileRef);

  // الخيارات الافتراضية
  const defaultCategory = COMPLAINT_CATEGORIES.find(c => c.id === 'general-inquiry') || COMPLAINT_CATEGORIES[0];
  const defaultType = defaultCategory.types.find(t => t.id === 'inq-other') || defaultCategory.types[0];

  const [selectedCategory, setSelectedCategory] = useState<Category | null>(defaultCategory);
  const [selectedType, setSelectedType] = useState<ComplaintType | null>(defaultType);
  const [description, setDescription] = useState('');
  const [dynamicValues, setDynamicValues] = useState<Record<string, string>>({});
  const [attachments, setAttachments] = useState<{ id: string, file: File, preview: string, isImage: boolean, base64?: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [refNumber, setRefNumber] = useState('');

  // States for search
  const [catSearch, setCatSearch] = useState('');
  const [typeSearch, setTypeSearch] = useState('');
  const [isCatOpen, setIsCatOpen] = useState(false);
  const [isTypeOpen, setIsTypeOpen] = useState(false);

  const filteredCategories = useMemo(() => {
    return COMPLAINT_CATEGORIES.filter(c => 
      c.nameAr.includes(catSearch) || c.nameEn.toLowerCase().includes(catSearch.toLowerCase())
    );
  }, [catSearch]);

  const filteredTypes = useMemo(() => {
    if (!selectedCategory) return [];
    return selectedCategory.types.filter(t => 
      t.nameAr.includes(typeSearch) || t.nameEn.toLowerCase().includes(typeSearch.toLowerCase())
    );
  }, [selectedCategory, typeSearch]);

  const handleCategoryChange = (category: Category) => {
    setSelectedCategory(category);
    setSelectedType(category.types[0] || null);
    setDynamicValues({});
    setCatSearch('');
    setIsCatOpen(false);
  };

  const handleTypeChange = (type: ComplaintType) => {
    setSelectedType(type);
    setDynamicValues({});
    setTypeSearch('');
    setIsTypeOpen(false);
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
    
    // استخراج فقط سلاسل Base64 للحفظ
    const base64Attachments = attachments.map(a => a.base64);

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
      attachments: base64Attachments, // حفظ الصور فعلياً
      assignedDepartment: selectedCategory.id, 
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const complaintRefPromise = addDocumentNonBlocking(collection(firestore, 'complaints'), complaintData);

    // معالجة رد الذكاء الاصطناعي في الخلفية
    complaintRefPromise?.then(async (ref) => {
      if (ref) {
        // 1. إضافة حدث الإنشاء
        await addDoc(collection(firestore, 'complaints', ref.id, 'events'), {
          type: 'CREATE',
          actorId: user.uid,
          actorName: profile?.name || user.displayName || (isRtl ? 'عميل وصال' : 'Wissal Customer'),
          actorType: 'CUSTOMER',
          descriptionAr: 'تم إنشاء البلاغ من خلال تطبيق وصال',
          descriptionEn: 'Complaint created via Wissal App',
          createdAt: serverTimestamp(),
        });

        // 2. تحليل الذكاء الاصطناعي للمشكلة والرد الفوري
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

  if (isSuccess) {
    return (
      <div className="relative min-h-full overflow-hidden flex flex-col bg-background transition-colors">
        {backgroundPattern}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 text-center gap-6 animate-in fade-in zoom-in duration-500">
          <div className="w-20 h-20 bg-green-500/10 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/10">
            <Check className="w-10 h-10 text-green-500" />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold text-foreground">{t('success_msg_title')}</h1>
            <p className="text-muted-foreground text-sm px-4">{t('success_msg_desc')}</p>
          </div>
          <Card className="w-full bg-card/40 backdrop-blur-md border border-primary/5 rounded-xl transition-colors">
            <CardContent className="p-4 flex flex-col gap-1">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{t('ref_num_label')}</span>
              <span className="text-xl font-mono font-bold tracking-wider text-primary">{refNumber}</span>
            </CardContent>
          </Card>
          <div className="flex flex-col w-full gap-3 mt-4">
            <Button className="w-full h-14 rounded-xl font-bold shadow-lg shadow-primary/20 bg-premium-gradient border-none" onClick={() => router.push('/customer/complaints')}>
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
        {/* العميل ومعلوماته في الأعلى */}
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

        {/* اختيارات المجال والنوع مع ميزة البحث */}
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <Label className={cn("text-[11px] font-bold flex items-center gap-2 px-1 text-muted-foreground uppercase tracking-wider", !isRtl && "flex-row-reverse")}>
              <LayoutGrid className="w-3.5 h-3.5 text-primary" />
              {t('service_domain')}
            </Label>
            <Popover open={isCatOpen} onOpenChange={setIsCatOpen}>
              <PopoverTrigger asChild>
                <button className={cn("flex items-center justify-between w-full h-12 px-4 rounded-xl border border-primary/10 bg-card/90 backdrop-blur-sm shadow-sm transition-colors", isRtl ? "text-right" : "text-left flex-row-reverse")}>
                  <span className="text-xs font-bold">{isRtl ? selectedCategory?.nameAr : selectedCategory?.nameEn || t('select_domain')}</span>
                  <ChevronDown className="w-4 h-4 text-muted-foreground opacity-50" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-[300px] p-0 rounded-xl shadow-2xl overflow-hidden border-none bg-card" align={isRtl ? "start" : "end"}>
                <div className="p-3 border-b bg-muted/20">
                  <div className="relative group">
                    <Search className={cn("absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
                    <Input 
                      placeholder={t('search_domain')} 
                      className={cn("h-9 text-xs font-bold rounded-lg border-primary/10", isRtl ? "pr-9" : "pl-9")} 
                      value={catSearch}
                      onChange={e => setCatSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div className="max-h-64 overflow-y-auto py-1">
                  {filteredCategories.length > 0 ? (
                    filteredCategories.map(cat => (
                      <button 
                        key={cat.id} 
                        className={cn(
                          "w-full px-4 py-3 text-xs font-bold hover:bg-primary/5 transition-colors",
                          isRtl ? "text-right" : "text-left",
                          selectedCategory?.id === cat.id ? "bg-primary/5 text-primary" : "text-foreground"
                        )}
                        onClick={() => handleCategoryChange(cat)}
                      >
                        {isRtl ? cat.nameAr : cat.nameEn}
                      </button>
                    ))
                  ) : (
                    <div className="p-4 text-center text-xs text-muted-foreground italic">{t('no_results')}</div>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label className={cn("text-[11px] font-bold flex items-center gap-2 px-1 text-muted-foreground uppercase tracking-wider", !isRtl && "flex-row-reverse")}>
              <Check className="w-3.5 h-3.5 text-primary" />
              {t('problem_type')}
            </Label>
            <Popover open={isTypeOpen} onOpenChange={setIsTypeOpen}>
              <PopoverTrigger asChild>
                <button 
                  disabled={!selectedCategory}
                  className={cn("flex items-center justify-between w-full h-12 px-4 rounded-xl border border-primary/10 bg-card/90 backdrop-blur-sm shadow-sm transition-colors disabled:opacity-50", isRtl ? "text-right" : "text-left flex-row-reverse")}
                >
                  <span className="text-xs font-bold">{selectedType ? (isRtl ? selectedType.nameAr : selectedType.nameEn) : t('select_type')}</span>
                  <ChevronDown className="w-4 h-4 text-muted-foreground opacity-50" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-[300px] p-0 rounded-xl shadow-2xl overflow-hidden border-none bg-card" align={isRtl ? "start" : "end"}>
                <div className="p-3 border-b bg-muted/20">
                  <div className="relative group">
                    <Search className={cn("absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
                    <Input 
                      placeholder={t('search_type')} 
                      className={cn("h-9 text-xs font-bold rounded-lg border-primary/10", isRtl ? "pr-9" : "pl-9")} 
                      value={typeSearch}
                      onChange={e => setTypeSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div className="max-h-64 overflow-y-auto py-1">
                  {filteredTypes.length > 0 ? (
                    filteredTypes.map(type => (
                      <button 
                        key={type.id} 
                        className={cn(
                          "w-full px-4 py-3 text-xs font-bold hover:bg-primary/5 transition-colors",
                          isRtl ? "text-right" : "text-left",
                          selectedType?.id === type.id ? "bg-primary/5 text-primary" : "text-foreground"
                        )}
                        onClick={() => handleTypeChange(type)}
                      >
                        {isRtl ? type.nameAr : type.nameEn}
                      </button>
                    ))
                  ) : (
                    <div className="p-4 text-center text-xs text-muted-foreground italic">{t('no_results')}</div>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {selectedType && (
          <div className="space-y-6 animate-in slide-in-from-top-4 duration-500">
            <div className="bg-card/80 backdrop-blur-sm p-4 rounded-xl shadow-sm border border-primary/5 space-y-5 transition-colors">
              
              {/* الحقول الذكية المبسطة */}
              {selectedType.fields.length > 0 && (
                <div className="space-y-4 pb-3 border-b border-dashed border-primary/10 mb-1">
                  <p className={cn("text-[9px] font-black text-primary uppercase tracking-widest px-1", !isRtl && "text-left")}>{t('technical_info_title')}</p>
                  {selectedType.fields.map(field => (
                    <div key={field.id} className="space-y-2">
                      <Label className={cn("text-[11px] font-bold text-muted-foreground flex items-center gap-1.5 px-1", !isRtl && "flex-row-reverse")}>
                         <AlertCircle className="w-3 h-3 text-primary/60" /> {isRtl ? field.labelAr : field.labelEn}
                        {field.required && <span className="text-destructive">*</span>}
                      </Label>
                      <Input 
                        className={cn("rounded-xl h-11 bg-secondary/30 border-primary/5 focus:bg-card transition-all text-xs font-bold", isRtl ? "text-right" : "text-left")} 
                        placeholder={isRtl ? `أدخل ${field.labelAr}...` : `Enter ${field.labelEn}...`}
                        value={dynamicValues[field.id] || ''}
                        onChange={(e) => handleDynamicChange(field.id, e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <Label className={cn("text-[11px] font-bold text-muted-foreground flex items-center gap-2 px-1", !isRtl && "flex-row-reverse")}>
                  <FileText className="w-3.5 h-3.5 text-primary" />
                  {t('problem_description_label')}
                </Label>
                <Textarea 
                  className={cn("rounded-xl min-h-[140px] bg-secondary/30 border-primary/5 focus:bg-card transition-all resize-none text-[13px] leading-relaxed font-medium", isRtl ? "text-right" : "text-left")}
                  placeholder={t('description_detail_placeholder')}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className={cn("text-[12px] font-bold flex items-center gap-2 px-1 text-foreground", !isRtl && "flex-row-reverse")}>
                <Upload className="w-3.5 h-3.5 text-primary" />
                {t('attachments_label')}
              </Label>
              
              <div className="flex flex-col gap-3">
                {/* منطقة الرفع الموحدة */}
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center p-6 bg-card/60 backdrop-blur-sm border-2 border-dashed border-primary/20 rounded-xl gap-2 hover:border-primary hover:bg-primary/5 transition-all active:scale-[0.98] group shadow-sm"
                >
                  <div className="p-3 bg-primary/5 rounded-full group-hover:bg-primary/10 transition-colors">
                    <Camera className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs font-bold text-foreground">{t('upload_files_title')}</span>
                    <span className="text-[10px] text-muted-foreground text-center px-6 leading-relaxed">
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

                {/* قائمة الملفات المختارة */}
                {attachments.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    {attachments.map((a) => (
                      <div key={a.id} className="relative group aspect-square rounded-xl overflow-hidden border bg-card shadow-sm transition-colors">
                        {a.isImage ? (
                          <img src={a.preview} alt="preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-muted/20">
                            <FileIcon className="w-8 h-8 text-primary/40" />
                            <span className="text-[9px] font-bold text-muted-foreground px-2 truncate w-full text-center">
                              {a.file.name}
                            </span>
                          </div>
                        )}
                        <button 
                          onClick={() => removeAttachment(a.id)}
                          className={cn("absolute top-1 p-1.5 bg-destructive text-white rounded-lg shadow-lg hover:scale-110 transition-transform", isRtl ? "left-1" : "right-1")}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2">
              <Button 
                className="w-full h-14 rounded-xl text-base font-bold shadow-xl shadow-primary/20 active:scale-[0.98] transition-all bg-premium-gradient border-none"
                onClick={handleSubmit}
                disabled={isSubmitting || !description || !selectedType || (selectedType.fields.some(f => f.required && !dynamicValues[f.id]))}
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : t('submit_btn')}
              </Button>
              <p className="text-[10px] text-center text-muted-foreground mt-4 px-6 font-medium leading-relaxed">
                {t('agreement_text')}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
