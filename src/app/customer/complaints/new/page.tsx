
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
  const { user, isUserLoading } = useUser();
  const [category, setCategory] = useState<ComplaintCategory | ''>('');
  const [description, setDescription] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  // Redirect if not logged in (simulated for now)
  useEffect(() => {
    if (!isUserLoading && !user) {
      // In a real app, we'd redirect to login
      // router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const handleSubmit = () => {
    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-6 animate-in fade-in zoom-in duration-500">
        <div className="w-20 h-20 bg-green-500/10 rounded-xl flex items-center justify-center">
          <Check className="w-10 h-10 text-green-500" />
        </div>
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-foreground">تم إرسال بلاغك بنجاح</h1>
          <p className="text-muted-foreground text-sm">شكراً لتواصلك معنا. سنقوم بمراجعة طلبك والرد عليك في أقرب وقت ممكن.</p>
        </div>
        <Card className="w-full bg-secondary/50 border-none rounded-xl">
          <CardContent className="p-4 flex flex-col gap-1">
            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">رقم المرجع</span>
            <span className="text-xl font-mono font-bold tracking-wider text-primary">WD-2023-8842</span>
          </CardContent>
        </Card>
        <div className="flex flex-col w-full gap-3 mt-4">
          <Button className="w-full h-12 rounded-xl font-bold shadow-lg shadow-primary/20" onClick={() => router.push('/customer/complaints')}>
            متابعة حالة البلاغ
          </Button>
          <Button variant="ghost" className="w-full text-muted-foreground" onClick={() => router.push('/customer')}>
            العودة للرئيسية
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 flex flex-col gap-6 pb-12 animate-in fade-in duration-500 max-w-md mx-auto">
      <div className="flex flex-col gap-1 mt-4 px-1">
        <h1 className="text-2xl font-bold text-foreground">تقديم بلاغ جديد</h1>
        <p className="text-muted-foreground text-sm">يرجى تعبئة البيانات التالية بدقة لنتمكن من مساعدتك</p>
      </div>

      {/* 1. User Info (Pre-filled) */}
      <Card className="border-none shadow-sm bg-primary/5 rounded-xl">
        <CardContent className="p-4 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm text-primary">
              <User className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">اسم العميل</span>
              <span className="text-sm font-bold text-foreground">{user?.displayName || 'عميل وصال المميز'}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm text-primary">
              <Phone className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">رقم الهاتف</span>
              <span className="text-sm font-bold text-foreground ltr">{user?.phoneNumber || '05XXXXXXXX'}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Category Selection */}
      <div className="space-y-3">
        <Label className="text-[13px] font-bold flex items-center gap-2 px-1 text-foreground">
          <LayoutGrid className="w-4 h-4 text-primary" />
          نوع المشكلة
        </Label>
        <Select onValueChange={(v) => setCategory(v as ComplaintCategory)}>
          <SelectTrigger className="h-12 rounded-xl border-none bg-white shadow-sm focus:ring-1 ring-primary flex-row-reverse text-right">
            <SelectValue placeholder="اختر مجال البلاغ..." />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-none shadow-xl">
            <SelectItem value="TRANSFERS" className="rounded-lg justify-end flex-row-reverse text-right">
              <div className="flex items-center gap-3 flex-row-reverse w-full">
                <ArrowLeftRight className="w-4 h-4 text-primary shrink-0" />
                <span>الحوالات والتحويلات</span>
              </div>
            </SelectItem>
            <SelectItem value="APP" className="rounded-lg justify-end flex-row-reverse text-right">
              <div className="flex items-center gap-3 flex-row-reverse w-full">
                <Smartphone className="w-4 h-4 text-primary shrink-0" />
                <span>تطبيق البنك / المحفظة</span>
              </div>
            </SelectItem>
            <SelectItem value="CARDS" className="rounded-lg justify-end flex-row-reverse text-right">
              <div className="flex items-center gap-3 flex-row-reverse w-full">
                <CreditCard className="w-4 h-4 text-primary shrink-0" />
                <span>البطاقات المصرفية</span>
              </div>
            </SelectItem>
            <SelectItem value="EMPLOYEES" className="rounded-lg justify-end flex-row-reverse text-right">
              <div className="flex items-center gap-3 flex-row-reverse w-full">
                <Users className="w-4 h-4 text-primary shrink-0" />
                <span>الموظفون والتعامل</span>
              </div>
            </SelectItem>
            <SelectItem value="GENERAL" className="rounded-lg justify-end flex-row-reverse text-right">
              <div className="flex items-center gap-3 flex-row-reverse w-full">
                <HelpCircle className="w-4 h-4 text-primary shrink-0" />
                <span>استفسار أو بلاغ عام</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 3. Dynamic Fields based on Category */}
      {category && (
        <div className="space-y-6 animate-in slide-in-from-top-4 duration-500">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-border/50 space-y-5">
            {category === 'TRANSFERS' && (
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-muted-foreground flex items-center gap-2 px-1">
                  <Hash className="w-3.5 h-3.5 text-primary" />
                  رقم الحوالة / مرجع التحويل
                </Label>
                <Input 
                  className="rounded-xl h-11 bg-secondary/30 border-none focus:bg-white focus:ring-1 ring-primary transition-all" 
                  placeholder="أدخل رقم الحوالة" 
                />
              </div>
            )}
            {category === 'APP' && (
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-muted-foreground flex items-center gap-2 px-1">
                  <Smartphone className="w-3.5 h-3.5 text-primary" />
                  رقم الحساب أو معرف المحفظة
                </Label>
                <Input 
                  className="rounded-xl h-11 bg-secondary/30 border-none focus:bg-white focus:ring-1 ring-primary transition-all" 
                  placeholder="أدخل رقم الحساب" 
                />
              </div>
            )}
            {category === 'CARDS' && (
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-muted-foreground flex items-center gap-2 px-1">
                  <CreditCard className="w-3.5 h-3.5 text-primary" />
                  رقم البطاقة (آخر 4 أرقام)
                </Label>
                <Input 
                  className="rounded-xl h-11 bg-secondary/30 border-none focus:bg-white focus:ring-1 ring-primary transition-all" 
                  placeholder="XXXX" 
                  maxLength={4} 
                />
              </div>
            )}
            {category === 'EMPLOYEES' && (
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-muted-foreground flex items-center gap-2 px-1">
                  <Users className="w-3.5 h-3.5 text-primary" />
                  اسم الموظف أو الفرع
                </Label>
                <Input 
                  className="rounded-xl h-11 bg-secondary/30 border-none focus:bg-white focus:ring-1 ring-primary transition-all" 
                  placeholder="أدخل اسم الموظف أو الفرع" 
                />
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-[11px] font-bold text-muted-foreground flex items-center gap-2 px-1">
                <FileText className="w-3.5 h-3.5 text-primary" />
                وصف المشكلة بالتفصيل
              </Label>
              <Textarea 
                className="rounded-xl min-h-[120px] bg-secondary/30 border-none focus:bg-white focus:ring-1 ring-primary transition-all resize-none"
                placeholder="اشرح ما حدث معك بوضوح..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          {/* 4. Specific Attachments */}
          <div className="space-y-4">
            <Label className="text-[13px] font-bold flex items-center gap-2 px-1 text-foreground">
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

          <Button 
            className="w-full h-12 rounded-xl text-md font-bold shadow-lg shadow-primary/20 mt-4 active:scale-[0.98] transition-all"
            onClick={handleSubmit}
            disabled={!description || !category}
          >
            إرسال البلاغ فوراً
          </Button>
        </div>
      )}
    </div>
  );
}

function AttachmentButton({ label, icon: Icon }: { label: string, icon: any }) {
  return (
    <button className="flex flex-col items-center justify-center p-4 bg-white border border-dashed border-muted-foreground/20 rounded-xl gap-2 hover:border-primary hover:bg-primary/5 transition-all active:scale-[0.98] group">
      <div className="p-2 bg-secondary rounded-lg group-hover:bg-primary/10 transition-colors">
        <Icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
      </div>
      <span className="text-[10px] font-bold text-muted-foreground group-hover:text-primary transition-colors">{label}</span>
    </button>
  );
}
