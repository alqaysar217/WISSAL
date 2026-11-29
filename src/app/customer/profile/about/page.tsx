'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Info, ShieldCheck, Award, Globe } from 'lucide-react';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';

export default function AboutPage() {
  const router = useRouter();

  return (
    <div className="p-4 flex flex-col gap-6 animate-in fade-in duration-500 pb-20 max-w-md mx-auto">
      <div className="flex items-center gap-4 mt-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-xl">
          <ArrowRight className="w-6 h-6" />
        </Button>
        <h1 className="text-xl font-bold">عن التطبيق</h1>
      </div>

      <div className="flex flex-col items-center text-center gap-4 py-6">
        <div className="relative w-48 h-16">
          <Image 
            src={placeholderImages.appLogo.src} 
            alt="Wissal Logo" 
            fill 
            className="object-contain"
          />
        </div>
        <p className="text-sm text-muted-foreground px-6 leading-relaxed">
          منصة "وصال" هي الحل المتكامل من بنك بن دول لإدارة شكاوى واستفسارات العملاء بأعلى معايير الكفاءة والشفافية.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <FeatureCard 
          icon={ShieldCheck} 
          title="أمان البيانات" 
          desc="نلتزم بأعلى معايير الحماية المصرفية لضمان خصوصية بياناتك."
        />
        <FeatureCard 
          icon={Award} 
          title="جودة الخدمة" 
          desc="فريق متخصص يعمل على مدار الساعة لحل مشكلاتك في أسرع وقت."
        />
        <FeatureCard 
          icon={Globe} 
          title="وصول عالمي" 
          desc="تواصل معنا من أي مكان وفي أي وقت عبر تطبيقنا الذكي."
        />
      </div>

      <Card className="bg-secondary/30 border-none mt-4">
        <CardContent className="p-6 text-center space-y-2">
          <p className="text-xs font-bold text-primary">الإصدار 1.0.0 (بناء 102)</p>
          <p className="text-[10px] text-muted-foreground leading-relaxed">
            تم تطوير هذا النظام خصيصاً لخدمة عملاء بنك بن دول لضمان تجربة مصرفية استثنائية.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) {
  return (
    <Card className="border-none shadow-sm bg-white rounded-xl">
      <CardContent className="p-4 flex gap-4">
        <div className="p-3 rounded-xl bg-primary/5 text-primary shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex flex-col gap-1 text-right">
          <h3 className="text-sm font-bold text-foreground">{title}</h3>
          <p className="text-[11px] text-muted-foreground leading-relaxed">{desc}</p>
        </div>
      </CardContent>
    </Card>
  );
}
