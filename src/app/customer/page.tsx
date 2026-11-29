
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
    <div className="flex flex-col gap-5 p-4 pt-4 pb-24 relative min-h-full overflow-hidden">
      {/* Hexagonal Tech Background Pattern */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {/* Hexagonal Grid Pattern - Blue Luxury Stroke */}
        <div className="absolute inset-0 opacity-[0.04]" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
            backgroundSize: '52px 45px'
          }} 
        />
        
        {/* Subtle Luxury Blue Glow Elements */}
        <div className="absolute top-[-5%] left-[-10%] w-[300px] h-[300px] bg-primary/5 rounded-full blur-[80px]" />
        <div className="absolute bottom-[10%] right-[-5%] w-[250px] h-[250px] bg-primary/5 rounded-full blur-[80px]" />
      </div>

      {/* Content - Ensure it's above the background */}
      <div className="relative z-10 flex flex-col gap-5">
        {/* Welcome Banner */}
        <div className="flex flex-col gap-0.5">
          <h1 className="text-xl font-bold tracking-tight">أهلاً بك في وصال</h1>
          <p className="text-muted-foreground text-[13px]">نحن هنا لخدمتك والاستماع لملاحظاتك</p>
        </div>

        {/* Main Action Card - Premium Look */}
        <Link href="/customer/complaints/new">
          <Card className="bg-premium-gradient border-none text-white overflow-hidden relative group active:scale-[0.98] transition-all duration-200 shadow-lg shadow-primary/20 rounded-md">
            <CardContent className="p-5">
              <div className="flex justify-between items-center relative z-10">
                <div className="flex flex-col gap-1.5">
                  <h2 className="text-lg font-bold">تقديم شكوى جديدة</h2>
                  <p className="text-white/80 text-[11px] max-w-[180px]">أخبرنا بالتفاصيل وسنقوم بمتابعتها فوراً ومعالجتها بأسرع وقت.</p>
                  <div className="mt-1 inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-md text-[10px] font-bold">
                    إبدأ الآن <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
                <div className="bg-white/15 p-3 rounded-md backdrop-blur-md border border-white/10">
                  <PlusCircle className="w-8 h-8" />
                </div>
              </div>
              {/* Decorative Glow */}
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-md blur-3xl group-hover:bg-white/20 transition-colors" />
            </CardContent>
          </Card>
        </Link>

        {/* Grid Actions - Professional Layout */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/customer/ai">
            <Card className="bg-white/80 backdrop-blur-sm border-none shadow-sm hover:shadow-md transition-all h-full active:scale-[0.97] overflow-hidden rounded-md border border-primary/5">
              <CardContent className="p-4 flex flex-col items-center gap-3 text-center">
                <div className="relative w-14 h-14">
                  <Image 
                    src={placeholderImages.aiChatIcon.src} 
                    alt="Wissal AI" 
                    fill
                    className="object-contain"
                  />
                </div>
                <div className="space-y-0.5">
                  <h3 className="font-bold text-[13px]">وصال الذكي</h3>
                  <p className="text-[10px] text-muted-foreground leading-tight">معالجة آلية فورية لاستفساراتك</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link href="/customer/complaints">
            <Card className="bg-white/80 backdrop-blur-sm border-none shadow-sm hover:shadow-md transition-all h-full active:scale-[0.97] overflow-hidden rounded-md border border-primary/5">
              <CardContent className="p-4 flex flex-col items-center gap-3 text-center">
                <div className="relative w-14 h-14">
                  <Image 
                    src={placeholderImages.callCenterIcon.src} 
                    alt="Complaints List" 
                    fill
                    className="object-contain"
                  />
                </div>
                <div className="space-y-0.5">
                  <h3 className="font-bold text-[13px]">متابعة الشكاوى</h3>
                  <p className="text-[10px] text-muted-foreground leading-tight">تتبع حالة طلباتك الحالية والسابقة</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Status Summary Section */}
        <div className="flex flex-col gap-3 mt-1">
          <div className="flex justify-between items-center px-1">
            <h3 className="font-bold text-[15px]">نشاطك الأخير</h3>
            <Link href="/customer/complaints" className="text-primary text-[11px] flex items-center gap-0.5 font-bold">
              عرض السجل
              <ChevronLeft className="w-3 h-3" />
            </Link>
          </div>
          
          <Card className="border-dashed border-2 bg-secondary/20 backdrop-blur-sm rounded-md">
            <CardContent className="p-6 flex flex-col items-center text-center gap-3">
              <div className="w-10 h-10 bg-white rounded-md flex items-center justify-center shadow-sm">
                <AlertCircle className="w-5 h-5 text-muted-foreground/50" />
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="font-bold text-[13px]">لا توجد طلبات نشطة</p>
                <p className="text-[10px] text-muted-foreground px-2">
                  سيظهر سجل تفاعلك هنا عند تقديم أول شكوى.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Security Banner - Minimalist */}
        <Card className="bg-primary/5 border-none mt-auto rounded-md border border-primary/10">
          <CardContent className="p-3.5 flex gap-3 items-center">
            <div className="p-2 bg-white rounded-md shadow-sm shrink-0">
              <ShieldCheck className="w-4 h-4 text-primary" />
            </div>
            <div className="flex flex-col">
              <h4 className="text-[11px] font-bold">أمانك يهمنا</h4>
              <p className="text-[9px] text-muted-foreground leading-relaxed">
                بنك بن دول يلتزم بأعلى معايير الخصوصية. لا تشارك بياناتك السرية مع أحد.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
