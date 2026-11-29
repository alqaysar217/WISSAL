'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  ArrowRight, 
  ShieldCheck, 
  Award, 
  Globe, 
  Building2, 
  Users2, 
  LayoutGrid,
  CheckCircle2
} from 'lucide-react';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';

export default function AboutPage() {
  const router = useRouter();

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-500 pb-20 relative overflow-hidden bg-background">
      {/* Hexagonal Tech Background Pattern */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {/* Hexagonal Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.04]" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
            backgroundSize: '52px 45px'
          }} 
        />
        
        {/* Subtle Glow Elements */}
        <div className="absolute top-[20%] left-[-10%] w-[300px] h-[300px] bg-primary/5 rounded-full blur-[80px]" />
        <div className="absolute bottom-[10%] right-[-5%] w-[250px] h-[250px] bg-primary/5 rounded-full blur-[80px]" />
      </div>

      <div className="relative z-10 flex flex-col">
        {/* Header - Compact & Premium */}
        <div className="bg-premium-gradient text-white pt-6 pb-10 px-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-md -translate-y-1/2 translate-x-1/2 blur-2xl" />
          <div className="relative z-10 flex items-center gap-4 mb-6">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => router.back()} 
              className="rounded-md text-white hover:bg-white/10"
            >
              <ArrowRight className="w-6 h-6" />
            </Button>
            <h1 className="text-xl font-bold tracking-tight">عن منصة وصال</h1>
          </div>
          
          <div className="relative z-10 flex flex-col items-center text-center gap-4">
            <div className="relative w-48 h-12">
              <Image 
                src={placeholderImages.appLogo.src} 
                alt="Bin Dowal Bank" 
                fill 
                className="object-contain brightness-0 invert"
              />
            </div>
            <p className="text-white/80 text-sm max-w-xs leading-relaxed font-medium">
              النافذة الرقمية الموحدة لخدمة عملاء بنك بن دول، صُممت لتكون جسر التواصل الأسرع والأكثر أماناً.
            </p>
          </div>
        </div>

        {/* Content Body */}
        <div className="px-4 -mt-6 relative z-20 flex flex-col gap-6">
          
          {/* About the Bank Card */}
          <Card className="border-none shadow-xl shadow-primary/5 rounded-md overflow-hidden bg-white/90 backdrop-blur-sm">
            <CardContent className="p-5 flex flex-col gap-4">
              <div className="flex items-center gap-3 text-primary">
                <div className="p-2 bg-primary/5 rounded-md">
                  <Building2 className="w-5 h-5" />
                </div>
                <h2 className="font-bold text-md">بنك بن دول للصرافة الإسلامية</h2>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed text-justify">
                يُعد بنك بن دول أحد المؤسسات المصرفية الرائدة في اليمن، حيث تأسس على قيم النزاهة والريادة. نسعى لتقديم حلول مالية مبتكرة متوافقة مع الشريعة الإسلامية، مع الالتزام التام بتطوير البنية التحتية الرقمية لخدمة مجتمعنا بأحدث التقنيات العالمية.
              </p>
            </CardContent>
          </Card>

          {/* Who We Serve Section */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm px-1 flex items-center gap-2">
              <Users2 className="w-4 h-4 text-primary" />
              من تخدم منصة وصال؟
            </h3>
            <div className="grid grid-cols-1 gap-2">
              <ServingItem text="عملاء الحسابات الجارية والتوفير الشخصية." />
              <ServingItem text="قطاع الشركات والمؤسسات الصغيرة والمتوسطة." />
              <ServingItem text="مستخدمي محفظة بن دول باي (Bin Dowal Pay)." />
              <ServingItem text="المغتربين المستفيدين من خدمات الحوالات الدولية." />
            </div>
          </div>

          {/* System Departments Section */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm px-1 flex items-center gap-2">
              <LayoutGrid className="w-4 h-4 text-primary" />
              أقسام الخدمة في النظام
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <DeptCard title="العمليات المالية" desc="الحوالات والتحويلات" />
              <DeptCard title="الخدمات الرقمية" desc="التطبيق والمحفظة" />
              <DeptCard title="البطاقات" desc="إصدار وتفعيل" />
              <DeptCard title="التمويل" desc="طلبات الائتمان" />
              <DeptCard title="الأمن" desc="البلاغات العاجلة" />
              <DeptCard title="الفروع" desc="خدمة المواقع" />
            </div>
          </div>

          {/* Features Row */}
          <div className="grid grid-cols-1 gap-3">
            <FeatureItem 
              icon={ShieldCheck} 
              title="أمان مصرفي فائق" 
              desc="تشفير كامل للبيانات وحماية الخصوصية وفق المعايير الدولية."
            />
            <FeatureItem 
              icon={Award} 
              title="كفاءة المعالجة" 
              desc="نظام ذكي يضمن توجيه شكواك للقسم المختص فوراً."
            />
            <FeatureItem 
              icon={Globe} 
              title="دعم متواصل" 
              desc="فريق متخصص متاح لمتابعة طلباتك عبر التطبيق على مدار الساعة."
            />
          </div>

          {/* Version Info */}
          <div className="py-6 text-center border-t border-dashed border-primary/10">
            <p className="text-[10px] font-bold text-primary uppercase tracking-widest">إصدار النظام 1.0.0</p>
            <p className="text-[9px] text-muted-foreground mt-1">جميع الحقوق محفوظة © بنك بن دول 2026</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ServingItem({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 px-3 py-2.5 bg-white/80 backdrop-blur-sm border border-primary/5 rounded-md shadow-sm">
      <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
      <span className="text-[11px] font-medium text-foreground/80">{text}</span>
    </div>
  );
}

function DeptCard({ title, desc }: { title: string, desc: string }) {
  return (
    <div className="p-3 bg-white/60 backdrop-blur-sm rounded-md border border-primary/10 flex flex-col gap-1">
      <span className="text-[10px] font-bold text-primary">{title}</span>
      <span className="text-[11px] text-muted-foreground font-medium">{desc}</span>
    </div>
  );
}

function FeatureItem({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) {
  return (
    <Card className="border-none shadow-sm bg-white/80 backdrop-blur-sm rounded-md">
      <CardContent className="p-4 flex gap-4">
        <div className="p-2.5 rounded-md bg-primary/5 text-primary shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex flex-col gap-0.5">
          <h3 className="text-xs font-bold text-foreground">{title}</h3>
          <p className="text-[10px] text-muted-foreground leading-relaxed">{desc}</p>
        </div>
      </CardContent>
    </Card>
  );
}
