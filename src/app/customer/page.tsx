'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  PlusCircle, 
  ChevronLeft, 
  ShieldCheck, 
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';

export default function CustomerHome() {
  return (
    <div className="flex flex-col gap-6 p-4 pt-6">
      {/* Welcome Banner */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">أهلاً بك في وصال</h1>
        <p className="text-muted-foreground text-sm">نحن هنا لخدمتك والاستماع لملاحظاتك</p>
      </div>

      {/* Main Action Card */}
      <Link href="/customer/complaints/new">
        <Card className="bg-premium-gradient border-none text-white overflow-hidden relative group active:scale-[0.98] transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex justify-between items-center relative z-10">
              <div className="flex flex-col gap-2">
                <h2 className="text-xl font-bold">تقديم شكوى جديدة</h2>
                <p className="text-white/80 text-xs">أخبرنا بالتفاصيل وسنقوم بمتابعتها فوراً</p>
                <div className="mt-2 inline-flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  إبدأ الآن <ArrowRight className="w-3 h-3" />
                </div>
              </div>
              <div className="bg-white/20 p-4 rounded-2xl">
                <PlusCircle className="w-10 h-10" />
              </div>
            </div>
            <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:bg-white/15 transition-colors" />
          </CardContent>
        </Card>
      </Link>

      {/* Grid Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Link href="/customer/ai">
          <Card className="bg-white border-none shadow-sm hover:shadow-md transition-all h-full active:scale-[0.97]">
            <CardContent className="p-4 flex flex-col items-center gap-3 text-center">
              <div className="relative w-16 h-16 mb-1">
                <Image 
                  src={placeholderImages.aiChatIcon.src} 
                  alt="Wissal AI" 
                  fill
                  className="object-contain"
                />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-sm">وصال الذكي</h3>
                <p className="text-[10px] text-muted-foreground leading-tight">استفسارات سريعة ومعالجة آلية فورية</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/customer/complaints">
          <Card className="bg-white border-none shadow-sm hover:shadow-md transition-all h-full active:scale-[0.97]">
            <CardContent className="p-4 flex flex-col items-center gap-3 text-center">
              <div className="relative w-16 h-16 mb-1">
                <Image 
                  src={placeholderImages.callCenterIcon.src} 
                  alt="Complaints List" 
                  fill
                  className="object-contain"
                />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-sm">متابعة الشكاوى</h3>
                <p className="text-[10px] text-muted-foreground leading-tight">تتبع حالة طلباتك الحالية والسابقة</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Status Summary Section */}
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold">نشاطك الأخير</h3>
          <Link href="/customer/complaints" className="text-primary text-xs flex items-center gap-1 font-medium">
            عرض السجل
            <ChevronLeft className="w-3 h-3" />
          </Link>
        </div>
        
        <Card className="border-dashed border-2 bg-white">
          <CardContent className="p-8 flex flex-col items-center text-center gap-4">
            <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-muted-foreground" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="font-bold text-sm">لا توجد طلبات نشطة حالياً</p>
              <p className="text-[11px] text-muted-foreground px-4">
                عند تقديمك لأي شكوى أو استفسار، ستتمكن من متابعة مراحله هنا بكل شفافية.
              </p>
            </div>
            <Link href="/customer/complaints/new">
              <Button variant="outline" size="sm" className="rounded-full text-xs h-8">
                تقديم أول شكوى
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Security Banner */}
      <Card className="bg-primary/5 border-none">
        <CardContent className="p-4 flex gap-4 items-start">
          <div className="p-2 bg-white rounded-lg shadow-sm">
            <ShieldCheck className="w-5 h-5 text-primary" />
          </div>
          <div className="flex flex-col gap-1">
            <h4 className="text-[12px] font-bold">أمانك يهمنا</h4>
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              بنك بن دول يلتزم بأعلى معايير الخصوصية. لن يطلب منك فريق "وصال" أبداً الرموز السرية أو كلمات المرور الخاصة بك.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}