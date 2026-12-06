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
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';
import { useCustomer } from '@/context/customer-context';
import { cn } from '@/lib/utils';

export default function AboutPage() {
  const router = useRouter();
  const { t, lang } = useCustomer();
  const isRtl = lang === 'ar';

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-500 pb-20 relative overflow-hidden bg-background">
      {/* Hexagonal Tech Background Pattern */}
      <div className="bg-hex-pattern" />
      
      <div className="relative z-10 flex flex-col">
        {/* Header Section */}
        <div className="bg-premium-gradient text-white pt-6 pb-10 px-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-md -translate-y-1/2 translate-x-1/2 blur-2xl" />
          <div className="relative z-10 flex items-center gap-4 mb-6">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => router.back()} 
              className="rounded-md text-white hover:bg-white/10"
            >
              {isRtl ? <ArrowRight className="w-6 h-6" /> : <ArrowLeft className="w-6 h-6" />}
            </Button>
            <h1 className="text-xl font-bold tracking-tight">{t('about_wissal' as any)}</h1>
          </div>
          
          <div className="relative z-10 flex flex-col items-center text-center gap-4">
            {/* الشعار المصلح: بدون فلاتر تبييض وبحجم أفضل وبزوايا مربعة */}
            <div className="relative w-28 h-28 bg-white rounded-2xl p-1 shadow-2xl border border-white/20 overflow-hidden">
              <div className="relative w-full h-full">
                <Image 
                  src={placeholderImages.logo.src} 
                  alt="Wissal Logo" 
                  fill 
                  className="object-contain"
                />
              </div>
            </div>
            <p className="text-white/80 text-sm max-w-xs leading-relaxed font-medium">
              {t('about_desc' as any)}
            </p>
          </div>
        </div>

        {/* Content Cards */}
        <div className="px-4 -mt-6 relative z-20 flex flex-col gap-6">
          <Card className="border-none shadow-xl shadow-primary/5 rounded-md overflow-hidden bg-card/90 backdrop-blur-sm border border-primary/5">
            <CardContent className="p-5 flex flex-col gap-4">
              <div className="flex items-center gap-3 text-primary">
                <div className="p-2 bg-primary/5 rounded-md">
                  <Building2 className="w-5 h-5" />
                </div>
                <h2 className="font-bold text-base">{t('bank_name_full' as any)}</h2>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed text-justify">
                {t('bank_about_text' as any)}
              </p>
            </CardContent>
          </Card>

          <div className="space-y-3">
            <h3 className="font-bold text-sm px-1 flex items-center gap-2">
              <Users2 className="w-4 h-4 text-primary" />
              {t('who_serves' as any)}
            </h3>
            <div className="grid grid-cols-1 gap-2">
              <ServingItem text={t('serves_1' as any)} />
              <ServingItem text={t('serves_2' as any)} />
              <ServingItem text={t('serves_3' as any)} />
              <ServingItem text={t('serves_4' as any)} />
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-sm px-1 flex items-center gap-2">
              <LayoutGrid className="w-4 h-4 text-primary" />
              {t('service_depts' as any)}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <DeptCard title={t('dept_financial' as any)} desc={t('dept_financial_sub' as any)} />
              <DeptCard title={t('dept_digital' as any)} desc={t('dept_digital_sub' as any)} />
              <DeptCard title={t('dept_cards' as any)} desc={t('dept_cards_sub' as any)} />
              <DeptCard title={t('dept_finance' as any)} desc={t('dept_finance_sub' as any)} />
              <DeptCard title={t('dept_security' as any)} desc={t('dept_security_sub' as any)} />
              <DeptCard title={t('dept_branches' as any)} desc={t('dept_branches_sub' as any)} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <FeatureItem 
              icon={ShieldCheck} 
              title={t('feature_security_title' as any)} 
              desc={t('feature_security_desc' as any)}
            />
            <FeatureItem 
              icon={Award} 
              title={t('feature_efficiency_title' as any)} 
              desc={t('feature_efficiency_desc' as any)}
            />
            <FeatureItem 
              icon={Globe} 
              title={t('feature_support_title' as any)} 
              desc={t('feature_support_desc' as any)}
            />
          </div>

          <div className="py-6 text-center border-t border-dashed border-primary/10">
            <p className="text-[10px] font-bold text-primary uppercase tracking-widest">{t('system_version_label' as any)} 1.0.0</p>
            <p className="text-[9px] text-muted-foreground mt-1">{t('all_rights_reserved' as any)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ServingItem({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 px-3 py-2.5 bg-card/80 backdrop-blur-sm border border-primary/5 rounded-md shadow-sm">
      <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
      <span className="text-[11px] font-medium text-foreground/80">{text}</span>
    </div>
  );
}

function DeptCard({ title, desc }: { title: string, desc: string }) {
  return (
    <div className="p-3 bg-card/60 backdrop-blur-sm rounded-md border border-primary/10 flex flex-col gap-1">
      <span className="text-[10px] font-bold text-primary">{title}</span>
      <span className="text-[11px] text-muted-foreground font-medium">{desc}</span>
    </div>
  );
}

function FeatureItem({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) {
  return (
    <Card className="border-none shadow-sm bg-card/80 backdrop-blur-sm rounded-md border border-primary/5">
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
