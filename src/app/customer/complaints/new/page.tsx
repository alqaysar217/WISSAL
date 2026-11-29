
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { COMPLAINT_CATEGORIES } from '@/lib/constants/categories';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  Upload, 
  AlertCircle,
  CreditCard,
  Smartphone,
  ArrowLeftRight,
  ShieldAlert,
  University,
  FileText
} from 'lucide-react';
import { cn } from '@/lib/utils';

type Step = 'CATEGORY' | 'TYPE' | 'DETAILS' | 'SUCCESS';

const iconMap: Record<string, any> = {
  University,
  Smartphone,
  ArrowLeftRight,
  ShieldAlert,
  CreditCard
};

export default function NewComplaint() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('CATEGORY');
  const [selectedCategory, setSelectedCategory] = useState<typeof COMPLAINT_CATEGORIES[0] | null>(null);
  const [selectedType, setSelectedType] = useState<any>(null);
  const [description, setDescription] = useState('');
  const [dynamicValues, setDynamicValues] = useState<Record<string, string>>({});

  const handleCategorySelect = (category: any) => {
    setSelectedCategory(category);
    setStep('TYPE');
  };

  const handleTypeSelect = (type: any) => {
    setSelectedType(type);
    setStep('DETAILS');
  };

  const handleBack = () => {
    if (step === 'TYPE') setStep('CATEGORY');
    if (step === 'DETAILS') setStep('TYPE');
  };

  const handleSubmit = () => {
    // Simulate submission
    setStep('SUCCESS');
  };

  if (step === 'CATEGORY') {
    return (
      <div className="p-4 flex flex-col gap-6">
        <div className="flex flex-col gap-1 mt-4">
          <h1 className="text-xl font-bold">بماذا يمكننا مساعدتك؟</h1>
          <p className="text-muted-foreground text-sm">اختر المجال الذي تتعلق به شكواك</p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {COMPLAINT_CATEGORIES.map((cat) => {
            const Icon = iconMap[cat.icon] || FileText;
            return (
              <Card 
                key={cat.id} 
                className="hover:border-primary transition-all cursor-pointer group active:scale-[0.99]"
                onClick={() => handleCategorySelect(cat)}
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-xl group-hover:bg-primary group-hover:text-white transition-colors">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">{cat.nameAr}</span>
                      <span className="text-[10px] text-muted-foreground">{cat.nameEn}</span>
                    </div>
                  </div>
                  <ChevronLeft className="w-4 h-4 text-muted-foreground" />
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  if (step === 'TYPE') {
    return (
      <div className="p-4 flex flex-col gap-6">
        <button onClick={handleBack} className="flex items-center gap-2 text-primary font-bold text-sm">
          <ChevronRight className="w-4 h-4" /> العودة للمجالات
        </button>

        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold">حدد نوع المشكلة</h1>
          <p className="text-muted-foreground text-sm">{selectedCategory?.nameAr}</p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {selectedCategory?.types.map((type) => (
            <Card 
              key={type.id} 
              className="hover:border-primary transition-all cursor-pointer active:scale-[0.99]"
              onClick={() => handleTypeSelect(type)}
            >
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="font-bold text-sm">{type.nameAr}</span>
                  <span className="text-[10px] text-muted-foreground">{type.nameEn}</span>
                </div>
                <ChevronLeft className="w-4 h-4 text-muted-foreground" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (step === 'DETAILS') {
    return (
      <div className="p-4 flex flex-col gap-6">
        <button onClick={handleBack} className="flex items-center gap-2 text-primary font-bold text-sm">
          <ChevronRight className="w-4 h-4" /> العودة للأنواع
        </button>

        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold">تفاصيل الشكوى</h1>
          <p className="text-muted-foreground text-sm">{selectedType?.nameAr}</p>
        </div>

        <div className="flex flex-col gap-6">
          {/* Dynamic Fields */}
          {selectedType?.fields.map((field: any) => (
            <div key={field.id} className="space-y-2">
              <Label className="text-xs font-bold flex gap-1">
                {field.labelAr}
                {field.required && <span className="text-destructive">*</span>}
              </Label>
              <Input 
                className="rounded-xl h-11"
                placeholder={field.labelAr}
                onChange={(e) => setDynamicValues(v => ({...v, [field.id]: e.target.value}))}
              />
            </div>
          ))}

          {/* Description */}
          <div className="space-y-2">
            <Label className="text-xs font-bold">وصف المشكلة بالتفصيل</Label>
            <Textarea 
              className="rounded-xl min-h-[120px]"
              placeholder="يرجى كتابة ما حدث معك بوضوح..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Attachment Placeholder */}
          <div className="space-y-2">
            <Label className="text-xs font-bold">المرفقات (اختياري)</Label>
            <div className="border-2 border-dashed border-border rounded-2xl p-8 flex flex-col items-center gap-2 text-center bg-muted/20">
              <Upload className="w-8 h-8 text-muted-foreground" />
              <p className="text-[10px] text-muted-foreground">يمكنك إرفاق لقطة شاشة أو مستند لدعم شكواك</p>
              <Button variant="outline" size="sm" className="mt-2 rounded-full h-8 text-[10px]">
                اختيار ملفات
              </Button>
            </div>
          </div>

          <Button 
            className="w-full h-12 rounded-xl text-md font-bold mt-4 shadow-lg shadow-primary/20"
            onClick={handleSubmit}
            disabled={!description}
          >
            إرسال الشكوى
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-6 animate-in fade-in zoom-in duration-500">
      <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center">
        <Check className="w-12 h-12 text-green-500" />
      </div>
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">تم إرسال شكواك بنجاح</h1>
        <p className="text-muted-foreground text-sm">شكراً لتواصلك معنا. سنقوم بمراجعة طلبك والرد عليك في أقرب وقت ممكن.</p>
      </div>
      <Card className="w-full bg-secondary/50 border-none">
        <CardContent className="p-4 flex flex-col gap-1">
          <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">رقم المرجع</span>
          <span className="text-xl font-mono font-bold tracking-wider">WD-2023-8842</span>
        </CardContent>
      </Card>
      <div className="flex flex-col w-full gap-3 mt-4">
        <Button className="w-full h-12 rounded-xl font-bold" onClick={() => router.push('/customer/complaints')}>
          متابعة حالة الشكوى
        </Button>
        <Button variant="ghost" className="w-full" onClick={() => router.push('/customer')}>
          العودة للرئيسية
        </Button>
      </div>
    </div>
  );
}
