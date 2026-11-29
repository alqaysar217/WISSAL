
'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { COMPLAINT_CATEGORIES } from '@/lib/constants/categories';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Check, 
  Upload, 
  CreditCard,
  Smartphone,
  ArrowLeftRight,
  ShieldAlert,
  University,
  FileText,
  ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';

const iconMap: Record<string, any> = {
  University,
  Smartphone,
  ArrowLeftRight,
  ShieldAlert,
  CreditCard
};

export default function NewComplaint() {
  const router = useRouter();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [dynamicValues, setDynamicValues] = useState<Record<string, string>>({});
  const [isSuccess, setIsSuccess] = useState(false);

  const selectedCategory = useMemo(() => 
    COMPLAINT_CATEGORIES.find(c => c.id === selectedCategoryId), 
  [selectedCategoryId]);

  const selectedType = useMemo(() => 
    selectedCategory?.types.find(t => t.id === selectedTypeId), 
  [selectedCategory, selectedTypeId]);

  const handleSubmit = () => {
    // Simulate submission
    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-6 animate-in fade-in zoom-in duration-500">
        <div className="w-20 h-20 bg-green-500/10 rounded-xl flex items-center justify-center">
          <Check className="w-10 h-10 text-green-500" />
        </div>
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold">تم إرسال بلاغك بنجاح</h1>
          <p className="text-muted-foreground text-sm">شكراً لتواصلك معنا. سنقوم بمراجعة طلبك والرد عليك في أقرب وقت ممكن.</p>
        </div>
        <Card className="w-full bg-secondary/50 border-none rounded-xl">
          <CardContent className="p-4 flex flex-col gap-1">
            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">رقم المرجع</span>
            <span className="text-xl font-mono font-bold tracking-wider">WD-2023-8842</span>
          </CardContent>
        </Card>
        <div className="flex flex-col w-full gap-3 mt-4">
          <Button className="w-full h-12 rounded-xl font-bold" onClick={() => router.push('/customer/complaints')}>
            متابعة حالة البلاغ
          </Button>
          <Button variant="ghost" className="w-full" onClick={() => router.push('/customer')}>
            العودة للرئيسية
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 flex flex-col gap-8 pb-12 animate-in fade-in duration-500">
      <div className="flex flex-col gap-1 mt-4">
        <h1 className="text-2xl font-bold">تقديم بلاغ جديد</h1>
        <p className="text-muted-foreground text-sm">يرجى تعبئة البيانات التالية بدقة لنتمكن من مساعدتك</p>
      </div>

      {/* 1. Category Selection */}
      <div className="space-y-4">
        <Label className="text-sm font-bold flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-primary text-white text-[10px] flex items-center justify-center">١</span>
          اختر مجال البلاغ
        </Label>
        <div className="grid grid-cols-2 gap-3">
          {COMPLAINT_CATEGORIES.map((cat) => {
            const Icon = iconMap[cat.icon] || FileText;
            const isSelected = selectedCategoryId === cat.id;
            return (
              <Card 
                key={cat.id} 
                className={cn(
                  "cursor-pointer transition-all active:scale-[0.98] border-2 rounded-xl",
                  isSelected ? "border-primary bg-primary/5 shadow-md" : "border-transparent bg-white shadow-sm"
                )}
                onClick={() => {
                  setSelectedCategoryId(cat.id);
                  setSelectedTypeId(null); // Reset type when category changes
                }}
              >
                <CardContent className="p-4 flex flex-col items-center gap-2 text-center">
                  <div className={cn(
                    "p-2 rounded-lg transition-colors",
                    isSelected ? "bg-primary text-white" : "bg-secondary text-muted-foreground"
                  )}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-[11px] leading-tight">{cat.nameAr}</span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* 2. Type Selection (Conditional) */}
      {selectedCategory && (
        <div className="space-y-4 animate-in slide-in-from-top-4 duration-300">
          <Label className="text-sm font-bold flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary text-white text-[10px] flex items-center justify-center">٢</span>
            حدد نوع المشكلة
          </Label>
          <div className="flex flex-col gap-2">
            {selectedCategory.types.map((type) => {
              const isSelected = selectedTypeId === type.id;
              return (
                <button
                  key={type.id}
                  onClick={() => setSelectedTypeId(type.id)}
                  className={cn(
                    "flex items-center justify-between p-4 rounded-xl border-2 transition-all text-right",
                    isSelected ? "border-primary bg-primary/5" : "border-transparent bg-white shadow-sm"
                  )}
                >
                  <span className={cn("text-xs font-bold", isSelected ? "text-primary" : "text-foreground")}>
                    {type.nameAr}
                  </span>
                  {isSelected && <Check className="w-4 h-4 text-primary" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Dynamic Fields & Details (Conditional) */}
      {selectedType && (
        <div className="space-y-6 animate-in slide-in-from-top-4 duration-500">
          <Label className="text-sm font-bold flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary text-white text-[10px] flex items-center justify-center">٣</span>
            تفاصيل المشكلة
          </Label>
          
          <div className="bg-white p-5 rounded-xl shadow-sm border space-y-6">
            {/* Dynamic Fields */}
            {selectedType.fields.map((field: any) => (
              <div key={field.id} className="space-y-2">
                <Label className="text-[11px] font-bold text-muted-foreground">
                  {field.labelAr}
                  {field.required && <span className="text-destructive mr-1">*</span>}
                </Label>
                <Input 
                  className="rounded-xl h-11 bg-secondary/20 border-none focus:bg-white focus:ring-1 ring-primary transition-all"
                  placeholder={field.labelAr}
                  onChange={(e) => setDynamicValues(v => ({...v, [field.id]: e.target.value}))}
                />
              </div>
            ))}

            {/* Description */}
            <div className="space-y-2">
              <Label className="text-[11px] font-bold text-muted-foreground">وصف الواقعة</Label>
              <Textarea 
                className="rounded-xl min-h-[100px] bg-secondary/20 border-none focus:bg-white focus:ring-1 ring-primary transition-all"
                placeholder="اشرح ما حدث معك بوضوح..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Attachments */}
            <div className="space-y-2">
              <Label className="text-[11px] font-bold text-muted-foreground">إرفاق مستندات (اختياري)</Label>
              <div className="border-2 border-dashed border-muted rounded-xl p-6 flex flex-col items-center gap-2 text-center bg-secondary/10">
                <Upload className="w-6 h-6 text-muted-foreground/50" />
                <p className="text-[10px] text-muted-foreground">صور أو ملفات PDF لدعم بلاغك</p>
                <Button variant="outline" size="sm" className="mt-2 rounded-xl h-9 text-xs bg-white">
                  اختيار ملفات
                </Button>
              </div>
            </div>
          </div>

          <Button 
            className="w-full h-12 rounded-xl text-md font-bold shadow-lg shadow-primary/20 mt-4"
            onClick={handleSubmit}
            disabled={!description}
          >
            إرسال البلاغ فوراً
          </Button>
        </div>
      )}
    </div>
  );
}

