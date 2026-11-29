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
  Globe,
  Loader2,
  Lock,
  ChevronLeft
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
    if (cleanPhone.length > 1) {
      const matched = COUNTRY_DATA.find(c => cleanPhone.startsWith(c.prefix));
      if (matched) {
        setDetectedCountry(matched);
      } else {
        // افتراضياً اليمن إذا لم يتطابق شيء
        setDetectedCountry(COUNTRY_DATA[0]);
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
    <main className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Premium Background Layer */}
      <div className="absolute inset-0 bg-[#001529] -z-20" />
      <div className="absolute inset-0 bg-premium-gradient opacity-60 -z-10" />
      
      {/* Subtle Animated Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-400/10 rounded-full blur-[120px]" />

      <div className="w-full max-w-sm flex flex-col items-center gap-10 z-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
        {/* Identity Section */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-48 h-16 drop-shadow-2xl">
            <Image
              src={placeholderImages.appLogo.src}
              alt="Wissal Logo"
              fill
              className="object-contain brightness-0 invert"
              priority
            />
          </div>
          <div className="h-px w-12 bg-white/20" />
        </div>

        <Card className="w-full border-none shadow-2xl rounded-md bg-white/5 backdrop-blur-2xl ring-1 ring-white/10 overflow-hidden">
          <CardContent className="p-8 flex flex-col gap-8">
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                {step === 'PHONE' ? 'تسجيل الدخول' : 'تأكيد الهوية'}
              </h1>
              <p className="text-[11px] text-white/60 font-medium leading-relaxed">
                {step === 'PHONE' 
                  ? 'أدخل رقم هاتفك ببدءاً بمفتاح الدولة للمتابعة' 
                  : `أدخل الرمز المرسل إلى ${phone}`}
              </p>
            </div>

            {step === 'PHONE' ? (
              <form onSubmit={handlePhoneSubmit} className="space-y-8">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-[10px] font-bold text-primary-foreground/70 uppercase tracking-widest px-1 flex items-center gap-2">
                      <Smartphone className="w-3 h-3" /> رقم الجوال
                    </Label>
                    <div className="relative group">
                      {/* Country Icon Overlay */}
                      <div className="absolute right-0 top-0 bottom-0 px-4 flex items-center border-l border-white/10 bg-white/5 z-20 pointer-events-none rounded-r-md">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{detectedCountry.flag}</span>
                          <span className="text-xs font-bold text-white/80 ltr">{detectedCountry.code}</span>
                        </div>
                      </div>
                      
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="7XXXXXXXX"
                        className="h-14 pr-4 pl-24 text-right ltr rounded-md border-white/10 bg-white/5 focus:bg-white/10 focus:ring-1 ring-primary/40 text-white font-bold tracking-widest text-lg transition-all"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                    <p className="text-[9px] text-white/40 px-1 font-medium">
                      * يتم التعرف على الدولة تلقائياً عند إدخال المفتاح الدولي.
                    </p>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-14 rounded-md font-bold text-md shadow-2xl shadow-primary/20 bg-premium-gradient border-none active:scale-[0.98] transition-all text-white"
                  disabled={loading || phone.length < 7}
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    'متابعة التحقق'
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
                      className="w-14 h-16 text-center text-3xl font-bold rounded-md border-white/10 bg-white/5 focus:border-primary focus:bg-white/10 transition-all text-white"
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                    />
                  ))}
                </div>
                <div className="space-y-4">
                  <Button 
                    onClick={handleLogin}
                    className="w-full h-14 rounded-md font-bold text-md shadow-2xl shadow-primary/20 bg-premium-gradient border-none active:scale-[0.98] transition-all text-white"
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
                    className="w-full flex items-center justify-center gap-2 text-[11px] font-bold text-white/60 hover:text-white transition-all"
                  >
                    <ChevronLeft className="w-4 h-4 rotate-180" />
                    تغيير رقم الهاتف
                  </button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Security Footer */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-2 text-[10px] text-white/40 font-bold tracking-widest uppercase">
            <Lock className="w-3 h-3" />
            اتصال آمن ومحمي بالكامل
          </div>
          <p className="text-[9px] text-white/30 text-center max-w-[200px] leading-relaxed">
            جميع البيانات تخضع لسياسة الخصوصية الصارمة لبنك بن دول.
          </p>
        </div>
      </div>
    </main>
  );
}
