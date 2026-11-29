'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Smartphone, ArrowLeft, CheckCircle2 } from 'lucide-react';
import placeholderImages from '@/lib/placeholder-images.json';

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState('');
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
    <main className="min-h-screen bg-background flex flex-col items-center p-6 relative overflow-hidden">
      {/* Background Decoration */}
      <div className="absolute top-0 left-0 w-full h-64 bg-premium-gradient -z-10 rounded-b-[40px]" />
      
      <div className="w-full max-w-sm flex flex-col items-center mt-12 gap-8 z-10">
        {/* Logo */}
        <div className="relative w-56 h-20">
          <Image
            src={placeholderImages.appLogo.src}
            alt="Wissal Logo"
            fill
            className="object-contain"
            priority
          />
        </div>

        <Card className="w-full border-none shadow-2xl shadow-primary/10 rounded-[20px] overflow-hidden bg-white/95 backdrop-blur-md">
          <CardContent className="p-8 flex flex-col gap-6">
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold text-foreground">
                {step === 'PHONE' ? 'تسجيل الدخول' : 'التحقق من الهوية'}
              </h1>
              <p className="text-sm text-muted-foreground">
                {step === 'PHONE' 
                  ? 'أدخل رقم هاتفك المسجل لدى البنك للمتابعة' 
                  : `أدخل الرمز المرسل إلى الرقم ${phone}`}
              </p>
            </div>

            {step === 'PHONE' ? (
              <form onSubmit={handlePhoneSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-xs font-bold text-primary px-1">رقم الهاتف</Label>
                  <div className="relative">
                    <Smartphone className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="05XXXXXXXX"
                      className="h-12 pr-10 text-left ltr rounded-xl border-muted bg-secondary/30 focus:bg-white transition-colors"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <Button 
                  type="submit" 
                  className="w-full h-12 rounded-xl font-bold text-md shadow-lg shadow-primary/20"
                  disabled={loading || phone.length < 9}
                >
                  {loading ? 'جاري الإرسال...' : 'إرسال رمز التحقق'}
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
                      className="w-14 h-14 text-center text-2xl font-bold rounded-xl border-2 focus:border-primary transition-all"
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                    />
                  ))}
                </div>
                <div className="space-y-4">
                  <Button 
                    onClick={handleLogin}
                    className="w-full h-12 rounded-xl font-bold text-md shadow-lg shadow-primary/20"
                    disabled={loading || otp.some(d => !d)}
                  >
                    {loading ? 'جاري التحقق...' : 'تأكيد الدخول'}
                  </Button>
                  <button 
                    onClick={() => setStep('PHONE')}
                    className="w-full text-xs font-bold text-primary hover:underline"
                  >
                    تغيير رقم الهاتف؟
                  </button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex items-center gap-2 text-[10px] text-white/60 font-medium">
          <CheckCircle2 className="w-3 h-3" />
          بياناتك محمية ومشفرة وفق معايير بنك بن دول
        </div>
      </div>
    </main>
  );
}
