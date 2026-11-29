'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Smartphone, 
  CheckCircle2, 
  Globe,
  Loader2,
  Lock
} from 'lucide-react';
import placeholderImages from '@/lib/placeholder-images.json';

const COUNTRY_CODES = [
  { label: 'اليمن', code: '+967', flag: '🇾🇪' },
  { label: 'السعودية', code: '+966', flag: '🇸🇦' },
  { label: 'الإمارات', code: '+971', flag: '🇦🇪' },
  { label: 'قطر', code: '+974', flag: '🇶🇦' },
  { label: 'عمان', code: '+968', flag: '🇴🇲' },
  { label: 'مصر', code: '+20', flag: '🇪🇬' },
];

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+967');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setStep('OTP');
    }, 1500);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    
    // Auto focus next
    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      router.push('/customer');
    }, 1500);
  };

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Premium Background Decoration */}
      <div className="absolute inset-0 bg-premium-gradient opacity-10 -z-10" />
      <div className="absolute top-0 left-0 w-full h-[40vh] bg-premium-gradient -z-20" />
      
      {/* Decorative Glows */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-accent/10 rounded-full blur-[100px] -z-10" />

      <div className="w-full max-w-sm flex flex-col items-center gap-8 z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
        {/* Logo Section */}
        <div className="relative w-64 h-24 drop-shadow-2xl">
          <Image
            src={placeholderImages.appLogo.src}
            alt="Wissal Logo"
            fill
            className="object-contain brightness-0 invert"
            priority
          />
        </div>

        <Card className="w-full border-none shadow-2xl rounded-md overflow-hidden bg-white/95 backdrop-blur-xl ring-1 ring-white/20">
          <CardContent className="p-8 flex flex-col gap-6">
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold text-foreground tracking-tight">
                {step === 'PHONE' ? 'تسجيل الدخول' : 'التحقق من الهوية'}
              </h1>
              <p className="text-xs text-muted-foreground font-medium">
                {step === 'PHONE' 
                  ? 'يرجى إدخال رقم هاتفك المسجل لدى البنك للمتابعة' 
                  : `أدخل الرمز المكون من 4 أرقام المرسل إلى ${countryCode} ${phone}`}
              </p>
            </div>

            {step === 'PHONE' ? (
              <form onSubmit={handlePhoneSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[11px] font-bold text-primary uppercase tracking-widest px-1 flex items-center gap-2">
                      <Globe className="w-3 h-3" /> مفتاح الدولة
                    </Label>
                    <Select dir="rtl" value={countryCode} onValueChange={setCountryCode}>
                      <SelectTrigger className="h-12 rounded-md border-primary/10 bg-secondary/20 focus:ring-1 ring-primary/20">
                        <SelectValue placeholder="اختر الدولة" />
                      </SelectTrigger>
                      <SelectContent className="rounded-md border-primary/5 shadow-2xl">
                        {COUNTRY_CODES.map((country) => (
                          <SelectItem key={country.code} value={country.code} className="rounded-md py-3">
                            <div className="flex items-center gap-3 w-full">
                              <span className="text-lg">{country.flag}</span>
                              <span className="text-sm font-bold">{country.label}</span>
                              <span className="text-xs text-muted-foreground mr-auto ltr">{country.code}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-[11px] font-bold text-primary uppercase tracking-widest px-1 flex items-center gap-2">
                      <Smartphone className="w-3 h-3" /> رقم الهاتف
                    </Label>
                    <div className="relative">
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="7XXXXXXXX"
                        className="h-12 text-left ltr rounded-md border-primary/10 bg-secondary/20 focus:bg-white transition-all font-bold tracking-widest"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 rounded-md font-bold text-md shadow-xl shadow-primary/20 bg-premium-gradient border-none active:scale-[0.98] transition-all"
                  disabled={loading || phone.length < 7}
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    'إرسال رمز التحقق'
                  )}
                </Button>
              </form>
            ) : (
              <div className="space-y-8">
                <div className="flex justify-between gap-3 ltr">
                  {otp.map((digit, i) => (
                    <Input
                      key={i}
                      id={`otp-${i}`}
                      type="number"
                      className="w-14 h-14 text-center text-2xl font-bold rounded-md border-2 border-primary/10 focus:border-primary transition-all bg-secondary/10"
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                    />
                  ))}
                </div>
                <div className="space-y-4">
                  <Button 
                    onClick={handleLogin}
                    className="w-full h-12 rounded-md font-bold text-md shadow-xl shadow-primary/20 bg-premium-gradient border-none active:scale-[0.98] transition-all"
                    disabled={loading || otp.some(d => !d)}
                  >
                    {loading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      'تأكيد الدخول'
                    )}
                  </Button>
                  <button 
                    onClick={() => setStep('PHONE')}
                    className="w-full text-xs font-bold text-primary hover:underline transition-all"
                  >
                    تغيير رقم الهاتف؟
                  </button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex items-center gap-2 text-[10px] text-white/60 font-bold tracking-wider uppercase">
          <Lock className="w-3 h-3" />
          نظام مشفر وفق معايير بنك بن دول العالمية
        </div>
      </div>
    </main>
  );
}
