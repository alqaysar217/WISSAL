'use client';

import { useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { collection, serverTimestamp, doc } from 'firebase/firestore';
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
  Image as ImageIcon,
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

export default function NewComplaint() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // جلب بيانات ملف المستخدم
  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile } = useDoc(userProfileRef);

  // الخيارات الافتراضية: استفسارات عامة
  const defaultCategory = COMPLAINT_CATEGORIES.find(c => c.id === 'general-inquiry') || COMPLAINT_CATEGORIES[0];
  const defaultType = defaultCategory.types.find(t => t.id === 'inq-other') || defaultCategory.types[0];

  const [selectedCategory, setSelectedCategory] = useState<Category | null>(defaultCategory);
  const [selectedType, setSelectedType] = useState<ComplaintType | null>(defaultType);
  const [description, setDescription] = useState('');
  const [dynamicValues, setDynamicValues] = useState<Record<string, string>>({});
  const [attachments, setAttachments] = useState<{ id: string, file: File, preview: string, isImage: boolean }[]>([]);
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newAttachments = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : '',
      isImage: file.type.startsWith('image/')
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
    
    const complaintData = {
      referenceNumber: newRef,
      customerId: user.uid,
      customerName: profile?.name || user.displayName || 'عميل وصال',
      customerPhone: profile?.phone || user.phoneNumber || '',
      categoryId: selectedCategory.id,
      typeId: selectedType.id,
      status: 'NEW',
      priority: selectedType.defaultPriority,
      description,
      dynamicFields: dynamicValues,
      assignedDepartment: selectedCategory.id, 
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const complaintRefPromise = addDocumentNonBlocking(collection(firestore, 'complaints'), complaintData);

    complaintRefPromise?.then((ref) => {
      if (ref) {
        addDocumentNonBlocking(collection(firestore, 'complaints', ref.id, 'events'), {
          type: 'CREATE',
          actorId: user.uid,
          actorName: profile?.name || user.displayName || 'عميل وصال',
          actorType: 'CUSTOMER',
          descriptionAr: 'تم إنشاء البلاغ من خلال تطبيق وصال',
          descriptionEn: 'Complaint created via Wissal App',
          createdAt: serverTimestamp(),
        });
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
      <div className="absolute inset-0 opacity-[0.04]" 
        style={{ 
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
          backgroundSize: '52px 45px'
        }} 
      />
    </div>
  );

  if (isSuccess) {
    return (
      <div className="relative min-h-full overflow-hidden flex flex-col bg-background">
        {backgroundPattern}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 text-center gap-6 animate-in fade-in zoom-in duration-500">
          <div className="w-20 h-20 bg-green-500/10 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/10">
            <Check className="w-10 h-10 text-green-500" />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold text-foreground">تم إرسال بلاغك بنجاح</h1>
            <p className="text-muted-foreground text-sm px-4">شكراً لتواصلك معنا. سنقوم بمراجعة طلبك والرد عليك في أقرب وقت ممكن.</p>
          </div>
          <Card className="w-full bg-white/40 backdrop-blur-md border border-primary/5 rounded-xl">
            <CardContent className="p-4 flex flex-col gap-1">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">رقم المرجع</span>
              <span className="text-xl font-mono font-bold tracking-wider text-primary">{refNumber}</span>
            </CardContent>
          </Card>
          <div className="flex flex-col w-full gap-3 mt-4">
            <Button className="w-full h-14 rounded-xl font-bold shadow-lg shadow-primary/20 bg-premium-gradient border-none" onClick={() => router.push('/customer/complaints')}>
              متابعة حالة البلاغ
            </Button>
            <Button variant="ghost" className="w-full text-muted-foreground font-bold" onClick={() => router.push('/customer')}>
              العودة للرئيسية
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-full overflow-hidden bg-background">
      {backgroundPattern}
      
      <div className="relative z-10 p-4 flex flex-col gap-5 pb-24 animate-in fade-in duration-500 max-w-md mx-auto">
        {/* العميل ومعلوماته في الأعلى */}
        <div className="flex justify-between items-start mt-2 px-1">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-xl font-bold text-foreground tracking-tight">تقديم بلاغ جديد</h1>
            <p className="text-[11px] text-muted-foreground">يرجى تعبئة البيانات التالية بدقة</p>
          </div>
          <div className="flex flex-col items-end gap-0.5 text-right border-r-2 border-primary/20 pr-3">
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
            <Label className="text-[11px] font-bold flex items-center gap-2 px-1 text-muted-foreground uppercase tracking-wider">
              <LayoutGrid className="w-3.5 h-3.5 text-primary" />
              مجال الخدمة
            </Label>
            <Popover open={isCatOpen} onOpenChange={setIsCatOpen}>
              <PopoverTrigger asChild>
                <button className="flex items-center justify-between w-full h-12 px-4 rounded-xl border border-primary/10 bg-white/90 backdrop-blur-sm shadow-sm text-right">
                  <span className="text-xs font-bold">{selectedCategory?.nameAr || "اختر المجال..."}</span>
                  <ChevronDown className="w-4 h-4 text-muted-foreground opacity-50" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-[300px] p-0 rounded-xl shadow-2xl overflow-hidden border-none" align="start">
                <div className="p-3 border-b bg-muted/20">
                  <div className="relative group">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                    <Input 
                      placeholder="ابحث عن مجال..." 
                      className="h-9 pr-9 text-xs font-bold rounded-lg border-primary/10" 
                      value={catSearch}
                      onChange={e => setCatSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div className="max-h-64 overflow-y-auto py-1 bg-white">
                  {filteredCategories.length > 0 ? (
                    filteredCategories.map(cat => (
                      <button 
                        key={cat.id} 
                        className={cn(
                          "w-full text-right px-4 py-3 text-xs font-bold hover:bg-primary/5 transition-colors",
                          selectedCategory?.id === cat.id ? "bg-primary/5 text-primary" : "text-foreground"
                        )}
                        onClick={() => handleCategoryChange(cat)}
                      >
                        {cat.nameAr}
                      </button>
                    ))
                  ) : (
                    <div className="p-4 text-center text-xs text-muted-foreground italic">لا توجد نتائج</div>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label className="text-[11px] font-bold flex items-center gap-2 px-1 text-muted-foreground uppercase tracking-wider">
              <Check className="w-3.5 h-3.5 text-primary" />
              نوع المشكلة
            </Label>
            <Popover open={isTypeOpen} onOpenChange={setIsTypeOpen}>
              <PopoverTrigger asChild>
                <button 
                  disabled={!selectedCategory}
                  className="flex items-center justify-between w-full h-12 px-4 rounded-xl border border-primary/10 bg-white/90 backdrop-blur-sm shadow-sm text-right disabled:opacity-50"
                >
                  <span className="text-xs font-bold">{selectedType?.nameAr || "حدد النوع..."}</span>
                  <ChevronDown className="w-4 h-4 text-muted-foreground opacity-50" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-[300px] p-0 rounded-xl shadow-2xl overflow-hidden border-none" align="start">
                <div className="p-3 border-b bg-muted/20">
                  <div className="relative group">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                    <Input 
                      placeholder="ابحث عن نوع المشكلة..." 
                      className="h-9 pr-9 text-xs font-bold rounded-lg border-primary/10" 
                      value={typeSearch}
                      onChange={e => setTypeSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div className="max-h-64 overflow-y-auto py-1 bg-white">
                  {filteredTypes.length > 0 ? (
                    filteredTypes.map(type => (
                      <button 
                        key={type.id} 
                        className={cn(
                          "w-full text-right px-4 py-3 text-xs font-bold hover:bg-primary/5 transition-colors",
                          selectedType?.id === type.id ? "bg-primary/5 text-primary" : "text-foreground"
                        )}
                        onClick={() => handleTypeChange(type)}
                      >
                        {type.nameAr}
                      </button>
                    ))
                  ) : (
                    <div className="p-4 text-center text-xs text-muted-foreground italic">لا توجد نتائج</div>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {selectedType && (
          <div className="space-y-6 animate-in slide-in-from-top-4 duration-500">
            <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-sm border border-primary/5 space-y-5">
              
              {/* الحقول الذكية المبسطة */}
              {selectedType.fields.length > 0 && (
                <div className="space-y-4 pb-3 border-b border-dashed border-primary/10 mb-1">
                  <p className="text-[9px] font-black text-primary uppercase tracking-widest px-1">معلومات تقنية إضافية</p>
                  {selectedType.fields.map(field => (
                    <div key={field.id} className="space-y-2">
                      <Label className="text-[11px] font-bold text-muted-foreground flex items-center gap-1.5 px-1">
                         <AlertCircle className="w-3 h-3 text-primary/60" /> {field.labelAr}
                        {field.required && <span className="text-destructive">*</span>}
                      </Label>
                      <Input 
                        className="rounded-xl h-11 bg-secondary/30 border-primary/5 focus:bg-white transition-all text-xs font-bold" 
                        placeholder={`أدخل ${field.labelAr}...`}
                        value={dynamicValues[field.id] || ''}
                        onChange={(e) => handleDynamicChange(field.id, e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-muted-foreground flex items-center gap-2 px-1">
                  <FileText className="w-3.5 h-3.5 text-primary" />
                  وصف المشكلة بالتفصيل
                </Label>
                <Textarea 
                  className="rounded-xl min-h-[140px] bg-secondary/30 border-primary/5 focus:bg-white transition-all resize-none text-[13px] leading-relaxed font-medium"
                  placeholder="اشرح ما حدث معك بوضوح لنتمكن من مساعدتك..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-[12px] font-bold flex items-center gap-2 px-1 text-foreground">
                <Upload className="w-3.5 h-3.5 text-primary" />
                المرفقات (اختياري)
              </Label>
              
              <div className="flex flex-col gap-3">
                {/* منطقة الرفع الموحدة */}
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center p-6 bg-white/60 backdrop-blur-sm border-2 border-dashed border-primary/20 rounded-xl gap-2 hover:border-primary hover:bg-primary/5 transition-all active:scale-[0.98] group shadow-sm"
                >
                  <div className="p-3 bg-primary/5 rounded-full group-hover:bg-primary/10 transition-colors">
                    <Camera className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs font-bold text-foreground">رفع صور أو ملفات PDF</span>
                    <span className="text-[10px] text-muted-foreground text-center px-6 leading-relaxed">
                      يرجى إرفاق صورة البطاقة، لقطة للمشكلة، أو أي مستندات تدعم طلبك.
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
                    {attachments.map((file) => (
                      <div key={file.id} className="relative group aspect-square rounded-xl overflow-hidden border bg-white shadow-sm">
                        {file.isImage ? (
                          <img src={file.preview} alt="preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-slate-50">
                            <FileIcon className="w-8 h-8 text-primary/40" />
                            <span className="text-[9px] font-bold text-muted-foreground px-2 truncate w-full text-center">
                              {file.file.name}
                            </span>
                          </div>
                        )}
                        <button 
                          onClick={() => removeAttachment(file.id)}
                          className="absolute top-1 left-1 p-1.5 bg-destructive text-white rounded-lg shadow-lg hover:scale-110 transition-transform"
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
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'إرسال البلاغ فوراً'}
              </Button>
              <p className="text-[10px] text-center text-muted-foreground mt-4 px-6 font-medium">
                بالضغط على إرسال، أنت تقر بصحة البيانات المقدمة وتفوض البنك لمراجعة طلبك.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
