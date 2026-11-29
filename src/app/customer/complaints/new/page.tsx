'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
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
  User, 
  Phone, 
  CreditCard, 
  Smartphone, 
  ArrowLeftRight, 
  Users, 
  FileText,
  Camera,
  Image as ImageIcon,
  HelpCircle,
  Hash,
  LayoutGrid
} from 'lucide-react';
import { cn } from '@/lib/utils';

type ComplaintCategory = 'TRANSFERS' | 'APP' | 'CARDS' | 'EMPLOYEES' | 'GENERAL';

export default function NewComplaint() {
  const router = useRouter();
  const { user } = useUser();
  const [category, setCategory] = useState<ComplaintCategory | ''>('');
  const [description, setDescription] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = () => {
    setIsSuccess(true);
  };

  const backgroundPattern = (
    <div className="absolute inset-0 z-0 pointer-events-none">
      <div className="absolute inset-0 opacity-[0.04]" 
        style={{ 
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
          backgroundSize: '52px 45px'
        }} 
      />
      <div className="absolute top-[-5%] left-[-10%] w-[300px] h-[300px] bg-primary/5 rounded-full blur-[80px]" />
      <div className="absolute bottom-[10%] right-[-5%] w-[250px] h-[250px] bg-primary/5 rounded-full blur-[80px]" />
    </div>
  );

  if (isSuccess) {
    return (
      <div className="relative min-h-full overflow-hidden flex flex-col">
        {backgroundPattern}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 text-center gap-6 animate-in fade-in zoom-in duration-500">
          <div className="w-20 h-20 bg-green-500/10 rounded-xl flex items-center justify-center">
            <Check className="w-10 h-10 text-green-500" />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold text-foreground">تم إرسال بلاغك بنجاح</h1>
            <p className="text-muted-foreground text-sm px-4">شكراً لتواصلك معنا. سنقوم بمراجعة طلبك والرد عليك في أقرب وقت ممكن.</p>
          </div>
          <Card className="w-full bg-white/40 backdrop-blur-md border border-primary/5 rounded-xl">
            <CardContent className="p-4 flex flex-col gap-1">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">رقم المرجع</span>
              <span className="text-xl font-mono font-bold tracking-wider text-primary">WD-2023-8842</span>
            </CardContent>
          </Card>
          <div className="flex flex-col w-full gap-3 mt-4">
            <Button 
              className="w-full h-14 rounded-xl font-bold shadow-lg shadow-primary/20 bg-premium-gradient border-none" 
              onClick={() => router.push('/customer/complaints')}
            >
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
    <div className="relative min-h-full overflow-hidden">
      {backgroundPattern}
      
      <div className="relative z-10 p-4 flex flex-col gap-5 pb-20 animate-in fade-in duration-500 max-w-md mx-auto">
        <div className="flex flex-col gap-1 mt-4 px-1">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">تقديم بلاغ جديد</h1>
          <p className="text-muted-foreground text-[13px]">يرجى تعبئة البيانات التالية بدقة لنتمكن من مساعدتك</p>
        </div>

        {/* 1. User Info Section */}
        <div className="flex flex-col gap-3">
          <Card className="border shadow-sm bg-white/80 backdrop-blur-sm rounded-xl overflow-hidden border-primary/5">
            <CardContent className="p-3 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div className="flex flex-col min-w-0 text-right">
                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-tight">اسم العميل</span>
                <span className="text-[14px] font-bold text-foreground truncate">{user?.displayName || 'عميل وصال'}</span>
              </div>
            </CardContent>
          </Card>
          <Card className="border shadow-sm bg-white/80 backdrop-blur-sm rounded-xl overflow-hidden border-primary/5">
            <CardContent className="p-3 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div className="flex flex-col min-w-0 text-right">
                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-tight">رقم الهاتف</span>
                <span className="text-[14px] font-bold text-foreground ltr">{user?.phoneNumber || '05XXXXXXXX'}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 2. Category Selection */}
        <div className="space-y-3">
          <Label className="text-[14px] font-bold flex items-center gap-2 px-1 text-foreground">
            <LayoutGrid className="w-4 h-4 text-primary" />
            نوع المشكلة
          </Label>
          <Select dir="rtl" onValueChange={(v) => setCategory(v as ComplaintCategory)}>
            <SelectTrigger className="h-14 rounded-xl border-primary/10 bg-white/90 backdrop-blur-sm shadow-sm focus:ring-2 ring-primary/20 text-right flex items-center justify-between px-4 transition-all">
              <SelectValue placeholder="اختر مجال البلاغ..." />
            </SelectTrigger>
            <SelectContent className="rounded-xl border shadow-2xl p-1">
              <SelectItem value="TRANSFERS" className="rounded-lg py-3">
                <div className="flex items-center gap-3 w-full">
                  <div className="p-1.5 bg-primary/10 rounded-lg shrink-0">
                    <ArrowLeftRight className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-[13px] font-bold">الحوالات والتحويلات</span>
                </div>
              </SelectItem>
              <SelectItem value="APP" className="rounded-lg py-3">
                <div className="flex items-center gap-3 w-full">
                  <div className="p-1.5 bg-primary/10 rounded-lg shrink-0">
                    <Smartphone className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-[13px] font-bold">تطبيق البنك / المحفظة</span>
                </div>
              </SelectItem>
              <SelectItem value="CARDS" className="rounded-lg py-3">
                <div className="flex items-center gap-3 w-full">
                  <div className="p-1.5 bg-primary/10 rounded-lg shrink-0">
                    <CreditCard className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-[13px] font-bold">البطاقات المصرفية</span>
                </div>
              </SelectItem>
              <SelectItem value="EMPLOYEES" className="rounded-lg py-3">
                <div className="flex items-center gap-3 w-full">
                  <div className="p-1.5 bg-primary/10 rounded-lg shrink-0">
                    <Users className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-[13px] font-bold">الموظفون والتعامل</span>
                </div>
              </SelectItem>
              <SelectItem value="GENERAL" className="rounded-lg py-3">
                <div className="flex items-center gap-3 w-full">
                  <div className="p-1.5 bg-primary/10 rounded-lg shrink-0">
                    <HelpCircle className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-[13px] font-bold">استفسار أو بلاغ عام</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 3. Dynamic Fields based on Category */}
        {category && (
          <div className="space-y-6 animate-in slide-in-from-top-4 duration-500">
            <div className="bg-white/80 backdrop-blur-sm p-5 rounded-xl shadow-sm border border-primary/5 space-y-6">
              {category === 'TRANSFERS' && (
                <div className="space-y-2">
                  <Label className="text-[12px] font-bold text-muted-foreground flex items-center gap-2 px-1">
                    <Hash className="w-4 h-4 text-primary" />
                    رقم الحوالة / مرجع التحويل
                  </Label>
                  <Input 
                    className="rounded-xl h-12 bg-secondary/30 border-primary/5 focus:bg-white focus:border-primary/50 focus:ring-0 transition-all text-sm font-medium" 
                    placeholder="أدخل رقم الحوالة" 
                  />
                </div>
              )}
              {category === 'APP' && (
                <div className="space-y-2">
                  <Label className="text-[12px] font-bold text-muted-foreground flex items-center gap-2 px-1">
                    <Smartphone className="w-4 h-4 text-primary" />
                    رقم الحساب أو معرف المحفظة
                  </Label>
                  <Input 
                    className="rounded-xl h-12 bg-secondary/30 border-primary/5 focus:bg-white focus:border-primary/50 focus:ring-0 transition-all text-sm font-medium" 
                    placeholder="أدخل رقم الحساب" 
                  />
                </div>
              )}
              {category === 'CARDS' && (
                <div className="space-y-2">
                  <Label className="text-[12px] font-bold text-muted-foreground flex items-center gap-2 px-1">
                    <CreditCard className="w-4 h-4 text-primary" />
                    رقم البطاقة (آخر 4 أرقام)
                  </Label>
                  <Input 
                    className="rounded-xl h-12 bg-secondary/30 border-primary/5 focus:bg-white focus:border-primary/50 focus:ring-0 transition-all text-sm font-medium" 
                    placeholder="XXXX" 
                    maxLength={4} 
                  />
                </div>
              )}
              {category === 'EMPLOYEES' && (
                <div className="space-y-2">
                  <Label className="text-[12px] font-bold text-muted-foreground flex items-center gap-2 px-1">
                    <Users className="w-4 h-4 text-primary" />
                    اسم الموظف أو الفرع
                  </Label>
                  <Input 
                    className="rounded-xl h-12 bg-secondary/30 border-primary/5 focus:bg-white focus:border-primary/50 focus:ring-0 transition-all text-sm font-medium" 
                    placeholder="أدخل اسم الموظف أو الفرع" 
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-[12px] font-bold text-muted-foreground flex items-center gap-2 px-1">
                  <FileText className="w-4 h-4 text-primary" />
                  وصف المشكلة بالتفصيل
                </Label>
                <Textarea 
                  className="rounded-xl min-h-[140px] bg-secondary/30 border-primary/5 focus:bg-white focus:border-primary/50 focus:ring-0 transition-all resize-none text-sm leading-relaxed"
                  placeholder="اشرح ما حدث معك بوضوح لنتمكن من مساعدتك..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            {/* 4. Enhanced Attachments Section */}
            <div className="space-y-4">
              <Label className="text-[14px] font-bold flex items-center gap-2 px-1 text-foreground">
                <Upload className="w-4 h-4 text-primary" />
                المرفقات المطلوبة
              </Label>
              <div className="grid grid-cols-2 gap-3">
                <AttachmentButton label="الهوية (الأمام)" icon={Camera} />
                <AttachmentButton label="الهوية (الخلف)" icon={Camera} />
                <AttachmentButton label="صورة المشكلة" icon={ImageIcon} />
                <AttachmentButton label="صور أخرى" icon={Upload} />
              </div>
            </div>

            <div className="pt-2">
              <Button 
                className="w-full h-14 rounded-xl text-md font-bold shadow-xl shadow-primary/20 active:scale-[0.98] transition-all bg-premium-gradient border-none"
                onClick={handleSubmit}
                disabled={!description || !category}
              >
                إرسال البلاغ فوراً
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
    <button className="flex flex-col items-center justify-center p-5 bg-white/60 backdrop-blur-sm border border-dashed border-primary/20 rounded-xl gap-2.5 hover:border-primary hover:bg-primary/5 transition-all active:scale-[0.96] group shadow-sm">
      <div className="p-2.5 bg-primary/5 rounded-xl group-hover:bg-primary/10 transition-colors">
        <Icon className="w-6 h-6 text-primary transition-colors" />
      </div>
      <span className="text-[11px] font-bold text-foreground/80 group-hover:text-primary transition-colors">{label}</span>
    </button>
  );
}
