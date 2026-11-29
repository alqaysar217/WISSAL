
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Smartphone, 
  Loader2,
  Lock,
  ChevronLeft,
  CheckCircle2
} from 'lucide-react';
import placeholderImages from '@/lib/placeholder-images.json';
import { cn } from '@/lib/utils';

const COUNTRY_DATA = [
  { label: 'اليمن', code: '+967', flag: '🇾🇪', prefix: '967' },
  { label: 'السعودية', code: '+966', flag: '🇸🇦', prefix: '966' },
  { label: 'الإمارات', code: '+971', flag: '🇦🇪', prefix: '971' },
  { label: 'قطر', code: '+974', flag: '🇶🇦', prefix: '974' },
  { label: 'عمان', code: '+968', flag: '🇴🇲', prefix: '968' },
  { label: 'مصر', code: '+20', flag: '🇪🇬', prefix: '20' },
];

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState('');
  const [detectedCountry, setDetectedCountry] = useState(COUNTRY_DATA[0]);
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);

  // التعرف التلقائي على الدولة بناءً على المدخلات
  useEffect(() => {
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length >= 2) {
      const matched = COUNTRY_DATA.find(c => cleanPhone.startsWith(c.prefix));
      if (matched) {
        setDetectedCountry(matched);
      }
    }
  }, [phone]);

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('OTP');
    }, 1200);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    
    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      router.push('/customer');
    }, 1200);
  };

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px]" />

      <div className="w-full max-w-sm flex flex-col items-center gap-8 z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {/* Logo Section - Full Original Colors */}
        <div className="flex flex-col items-center gap-2">
          <div className="relative w-48 h-20">
            <Image
              src={placeholderImages.appLogo.src}
              alt="Bin Dowal Bank Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="w-1 h-1 bg-primary rounded-full" />
            <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">مصرفية إسلامية رائدة</p>
            <span className="w-1 h-1 bg-primary rounded-full" />
          </div>
        </div>

        <Card className="w-full border border-primary/5 shadow-2xl rounded-md bg-white overflow-hidden">
          <CardContent className="p-8 flex flex-col gap-6">
            <div className="text-center space-y-1.5">
              <h1 className="text-xl font-bold text-foreground tracking-tight">
                {step === 'PHONE' ? 'تسجيل الدخول' : 'تأكيد الرمز'}
              </h1>
              <p className="text-[11px] text-muted-foreground font-medium">
                {step === 'PHONE' 
                  ? 'أدخل رقم جوالك للمتابعة مع وصال' 
                  : `أدخل الرمز المكون من 4 أرقام المرسل إليك`}
              </p>
            </div>

            {step === 'PHONE' ? (
              <form onSubmit={handlePhoneSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-1 flex items-center gap-2">
                      <Smartphone className="w-3 h-3 text-primary" /> رقم الجوال
                    </Label>
                    <div className="relative group flex items-center">
                      <div className="absolute right-0 top-0 bottom-0 px-3 flex items-center border-l bg-slate-50 z-20 pointer-events-none rounded-r-md border-input">
                        <div className="flex items-center gap-2">
                          <span className="text-lg leading-none">{detectedCountry.flag}</span>
                          <span className="text-xs font-bold text-primary ltr">{detectedCountry.code}</span>
                        </div>
                      </div>
                      
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="7XXXXXXXXX"
                        className="h-14 pr-24 pl-4 text-right ltr rounded-md bg-white border-input focus:border-primary focus:ring-4 focus:ring-primary/5 text-foreground font-bold tracking-widest text-lg transition-all"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-14 rounded-md font-bold text-md shadow-lg shadow-primary/20 bg-premium-gradient border-none hover:opacity-90 active:scale-[0.98] transition-all"
                  disabled={loading || phone.length < 7}
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    'دخول'
                  )}
                </Button>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="flex justify-between gap-3 ltr">
                  {otp.map((digit, i) => (
                    <Input
                      key={i}
                      id={`otp-${i}`}
                      type="number"
                      className="w-14 h-16 text-center text-3xl font-bold rounded-md bg-slate-50 border-input focus:border-primary focus:bg-white transition-all text-foreground"
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                    />
                  ))}
                </div>
                <div className="space-y-4">
                  <Button 
                    onClick={handleLogin}
                    className="w-full h-14 rounded-md font-bold text-md shadow-lg shadow-primary/20 bg-premium-gradient border-none hover:opacity-90 active:scale-[0.98] transition-all"
                    disabled={loading || otp.some(d => !d)}
                  >
                    {loading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      'تأكيد'
                    )}
                  </Button>
                  <button 
                    onClick={() => setStep('PHONE')}
                    className="w-full flex items-center justify-center gap-1.5 text-[11px] font-bold text-primary/70 hover:text-primary transition-all"
                  >
                    <ChevronLeft className="w-4 h-4 rotate-180" />
                    العودة لتعديل الرقم
                  </button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Security Info */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
            <Lock className="w-3 h-3 text-primary" />
            نظام محمي بالكامل
          </div>
          <p className="text-[9px] text-muted-foreground/60 text-center max-w-[220px] leading-relaxed">
            بياناتك مشفرة وتخضع لأعلى معايير الخصوصية المصرفية في بنك بن دول.
          </p>
        </div>
      </div>
    </main>
  );
}
