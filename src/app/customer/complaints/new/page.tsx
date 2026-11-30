'use client';

import { useState, useEffect } from 'react';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Check, 
  Upload, 
  LayoutGrid,
  FileText,
  Image as ImageIcon,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { COMPLAINT_CATEGORIES } from '@/lib/constants/categories';
import { Category, ComplaintType } from '@/lib/types/wissal';

export default function NewComplaint() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();

  // جلب بيانات ملف المستخدم
  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile } = useDoc(userProfileRef);

  // الخيارات الافتراضية: استفسارات عامة
  const defaultCategory = COMPLAINT_CATEGORIES.find(c => c.id === 'general-inquiry') || COMPLAINT_CATEGORIES[0];
  const defaultType = defaultCategory.types.find(t => t.id === 'other-inq') || defaultCategory.types[0];

  const [selectedCategory, setSelectedCategory] = useState<Category | null>(defaultCategory);
  const [selectedType, setSelectedType] = useState<ComplaintType | null>(defaultType);
  const [description, setDescription] = useState('');
  const [dynamicValues, setDynamicValues] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [refNumber, setRefNumber] = useState('');

  const handleCategoryChange = (catId: string) => {
    const category = COMPLAINT_CATEGORIES.find(c => c.id === catId);
    setSelectedCategory(category || null);
    if (category) {
      setSelectedType(category.types[0] || null);
    }
    setDynamicValues({});
  };

  const handleTypeChange = (typeId: string) => {
    const type = selectedCategory?.types.find(t => t.id === typeId);
    setSelectedType(type || null);
    setDynamicValues({});
  };

  const handleDynamicChange = (fieldId: string, value: string) => {
    setDynamicValues(prev => ({ ...prev, [fieldId]: value }));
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
            <p className="text-[11px] text-muted-foreground">نسعد بخدمتكم في بنك بن دول</p>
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

        {/* اختيارات المجال والنوع */}
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <Label className="text-[11px] font-bold flex items-center gap-2 px-1 text-muted-foreground uppercase tracking-wider">
              <LayoutGrid className="w-3.5 h-3.5 text-primary" />
              مجال الخدمة
            </Label>
            <Select dir="rtl" value={selectedCategory?.id} onValueChange={handleCategoryChange}>
              <SelectTrigger className="h-12 rounded-xl border-primary/10 bg-white/90 backdrop-blur-sm shadow-sm focus:ring-2 ring-primary/20 text-right font-bold text-xs">
                <SelectValue placeholder="اختر المجال..." />
              </SelectTrigger>
              <SelectContent className="rounded-xl border shadow-2xl p-1">
                {COMPLAINT_CATEGORIES.map(cat => (
                  <SelectItem key={cat.id} value={cat.id} className="rounded-lg py-2.5">
                    <span className="text-[12px] font-bold">{cat.nameAr}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-[11px] font-bold flex items-center gap-2 px-1 text-muted-foreground uppercase tracking-wider">
              <Check className="w-3.5 h-3.5 text-primary" />
              نوع المشكلة
            </Label>
            <Select dir="rtl" value={selectedType?.id} onValueChange={handleTypeChange}>
              <SelectTrigger className="h-12 rounded-xl border-primary/10 bg-white/90 backdrop-blur-sm shadow-sm focus:ring-2 ring-primary/20 text-right font-bold text-xs">
                <SelectValue placeholder="حدد النوع..." />
              </SelectTrigger>
              <SelectContent className="rounded-xl border shadow-2xl p-1">
                {selectedCategory?.types.map(type => (
                  <SelectItem key={type.id} value={type.id} className="rounded-lg py-2.5">
                    <span className="text-[12px] font-bold">{type.nameAr}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
              <div className="grid grid-cols-2 gap-3">
                <AttachmentButton label="صور / لقطات" icon={ImageIcon} />
                <AttachmentButton label="مستندات PDF" icon={FileText} />
              </div>
            </div>

            <div className="pt-2">
              <Button 
                className="w-full h-14 rounded-xl text-md font-bold shadow-xl shadow-primary/20 active:scale-[0.98] transition-all bg-premium-gradient border-none"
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

function AttachmentButton({ label, icon: Icon }: { label: string, icon: any }) {
  return (
    <button className="flex flex-col items-center justify-center p-3 bg-white/60 backdrop-blur-sm border border-dashed border-primary/20 rounded-xl gap-1.5 hover:border-primary hover:bg-primary/5 transition-all active:scale-[0.96] group shadow-sm">
      <div className="p-1.5 bg-primary/5 rounded-lg group-hover:bg-primary/10 transition-colors">
        <Icon className="w-4 h-4 text-primary transition-colors" />
      </div>
      <span className="text-[10px] font-bold text-foreground/80 group-hover:text-primary transition-colors">{label}</span>
    </button>
  );
}
