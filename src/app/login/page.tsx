'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Smartphone, 
  Loader2,
  Lock,
  ArrowRight,
  Globe,
  Search,
  UserPlus,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import placeholderImages from '@/lib/placeholder-images.json';
import { cn } from '@/lib/utils';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// Firebase Imports
import { useFirestore, useAuth } from '@/firebase';
import { collection, query, where, getDocs, updateDoc, serverTimestamp } from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const COUNTRY_DATA = [
  { label: 'اليمن', code: '+967', flag: '🇾🇪', prefix: '967' },
  { label: 'السعودية', code: '+966', flag: '🇸🇦', prefix: '966' },
  { label: 'الإمارات', code: '+971', flag: '🇦🇪', prefix: '971' },
  { label: 'عمان', code: '+968', flag: '🇴🇲', prefix: '968' },
  { label: 'قطر', code: '+974', flag: '🇶🇦', prefix: '974' },
  { label: 'البحرين', code: '+973', flag: '🇧🇭', prefix: '973' },
  { label: 'الكويت', code: '+965', flag: '🇰🇼', prefix: '965' },
];

export default function LoginPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();

  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState('');
  const [detectedCountry, setDetectedCountry] = useState(COUNTRY_DATA[0]);
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [openPopover, setOpenPopover] = useState(false);

  // دالة لتوليد رمز التحقق الديناميكي (آخر رقمين + أول رقمين)
  const getDynamicOtp = () => {
    const clean = phone.replace(/\D/g, '');
    if (clean.length < 4) return '1234'; // احتياطي
    const firstTwo = clean.substring(0, 2);
    const lastTwo = clean.substring(clean.length - 2);
    return `${lastTwo}${firstTwo}`;
  };

  const getDeviceInfo = () => {
    if (typeof window === 'undefined') return {};
    return {
      userAgent: navigator.userAgent,
      os: navigator.platform,
      browser: navigator.vendor,
      lastLogin: new Date().toISOString()
    };
  };

  const getMaskedPhone = () => {
    if (phone.length < 4) return phone;
    const start = phone.substring(0, 2);
    const end = phone.substring(phone.length - 2);
    return `${start}******${end}`;
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;
    
    setLoading(true);
    const fullPhone = `${detectedCountry.prefix}${phone.replace(/\D/g, '')}`;

    try {
      // التحقق من وجود الحساب
      const q = query(collection(firestore, 'users'), where('phone', '==', fullPhone));
      const snap = await getDocs(q);
      
      if (snap.empty) {
        toast({
          variant: "destructive",
          title: "حساب غير موجود",
          description: "هذا الرقم غير مسجل لدينا. يرجى إنشاء حساب جديد.",
        });
        setLoading(false);
        return;
      }

      const userData = snap.docs[0].data();
      
      // التحقق من الحظر المؤقت
      if (userData.lockoutUntil && userData.lockoutUntil.toDate() > new Date()) {
        const remaining = Math.ceil((userData.lockoutUntil.toDate().getTime() - Date.now()) / 1000);
        toast({
          variant: "destructive",
          title: "محاولات كثيرة خاطئة",
          description: `تم حظر الدخول مؤقتاً. حاول بعد ${remaining} ثانية.`,
        });
        setLoading(false);
        return;
      }

      // محاكاة إرسال الرمز الديناميكي
      const dynamicOtp = getDynamicOtp();
      setTimeout(() => {
        setStep('OTP');
        setLoading(false);
        toast({
          title: "تم إرسال الرمز",
          description: `أدخل رمز التحقق: ${dynamicOtp}`,
        });
      }, 1500);

    } catch (err: any) {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: 'users',
        operation: 'list'
      }));
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (loading || !firestore || !auth) return;
    setLoading(true);

    const fullPhone = `${detectedCountry.prefix}${phone.replace(/\D/g, '')}`;
    const enteredOtp = otp.join('');
    const expectedOtp = getDynamicOtp();

    try {
      const q = query(collection(firestore, 'users'), where('phone', '==', fullPhone));
      const snap = await getDocs(q);
      const userDoc = snap.docs[0];
      const userData = userDoc.data();

      // التحقق من الرمز الديناميكي
      if (enteredOtp !== expectedOtp) {
        const newFailures = (userData.failedAttempts || 0) + 1;
        let updateData: any = { failedAttempts: newFailures };

        if (newFailures >= 3) {
          const blockUntil = new Date(Date.now() + 60000); // حظر لمدة دقيقة
          updateData.lockoutUntil = blockUntil;
          toast({
            variant: "destructive",
            title: "تم حظر الحساب مؤقتاً",
            description: "أدخلت الرمز خطأ 3 مرات. يرجى الانتظار دقيقة.",
          });
          setStep('PHONE');
        } else {
          toast({
            variant: "destructive",
            title: "رمز التحقق غير صحيح",
            description: `متبقي لك ${3 - newFailures} محاولات قبل الحظر.`,
          });
        }

        await updateDoc(userDoc.ref, updateData);
        setLoading(false);
        return;
      }

      // تسجيل الدخول الفعلي (باستخدام البريد الافتراضي)
      const email = `${fullPhone}@wissal.bank`;
      const password = `pass_${fullPhone}`;

      await signInWithEmailAndPassword(auth, email, password);
      
      // تحديث بيانات الجلسة والجهاز
      await updateDoc(userDoc.ref, {
        failedAttempts: 0,
        lockoutUntil: null,
        deviceInfo: getDeviceInfo(),
        updatedAt: serverTimestamp()
      });

      router.push('/customer');
    } catch (error: any) {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: 'users',
        operation: 'update'
      }));
      setLoading(false);
    }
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

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* الخلفية التقنية */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.06]" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
            backgroundSize: '52px 45px'
          }} 
        />
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-sm flex flex-col items-center gap-6 z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <Card className="w-full border border-primary/5 shadow-2xl rounded-md bg-white/95 backdrop-blur-sm overflow-hidden">
          <CardContent className="p-8 flex flex-col gap-6">
            <div className="flex flex-col items-center gap-4 mb-2">
              <div className="relative w-48 h-20 flex items-center justify-center">
                <Image src={placeholderImages.appLogo.src} alt="Bin Dowal Bank" fill className="object-contain" priority />
              </div>
              <p className="text-[9px] font-bold text-primary/60 uppercase tracking-[0.3em]">مصرفية إسلامية رائدة</p>
            </div>

            <div className="text-center space-y-1.5">
              <h1 className="text-xl font-bold text-foreground">
                {step === 'PHONE' ? 'تسجيل الدخول' : 'تأكيد الرمز'}
              </h1>
              <p className="text-[11px] text-muted-foreground font-medium leading-relaxed px-4">
                {step === 'PHONE' ? 'أدخل رقم جوالك للمتابعة مع وصال' : `أدخل الرمز المرسل لهاتفك ${getMaskedPhone()}`}
              </p>
            </div>

            {step === 'PHONE' ? (
              <form onSubmit={handlePhoneSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-1 flex items-center gap-2">
                      <Smartphone className="w-3 h-3 text-primary" /> رقم الجوال
                    </Label>
                    <div className="relative flex items-center">
                      <Popover open={openPopover} onOpenChange={setOpenPopover}>
                        <PopoverTrigger asChild>
                          <button type="button" className="absolute right-0 top-0 bottom-0 px-3 flex items-center border-l bg-slate-50/50 z-20 rounded-r-md border-input">
                            <span className="text-lg ml-2">{detectedCountry.flag}</span>
                            <span className="text-xs font-bold text-primary ltr">{detectedCountry.code}</span>
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64 p-0 rounded-md shadow-2xl" align="end">
                          <div className="max-h-64 overflow-y-auto py-1">
                            {COUNTRY_DATA.map((c) => (
                              <button key={c.code} type="button" className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-primary/5 transition-all text-right" onClick={() => { setDetectedCountry(c); setOpenPopover(false); }}>
                                <span className="text-lg">{c.flag}</span>
                                <span className="flex-1 text-[13px] font-bold">{c.label}</span>
                                <span className="text-xs font-bold text-muted-foreground">{c.code}</span>
                              </button>
                            ))}
                          </div>
                        </PopoverContent>
                      </Popover>
                      <Input
                        type="tel"
                        placeholder="7XXXXXXXX"
                        className="h-14 pr-24 pl-4 text-right ltr rounded-md font-bold text-lg"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full h-14 rounded-md font-bold text-md shadow-lg shadow-primary/20 bg-premium-gradient border-none" disabled={loading || phone.length < 5}>
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'دخول'}
                  </Button>
                  <div className="text-center pt-2">
                    <p className="text-[12px] text-muted-foreground font-medium">ليس لديك حساب؟ <Link href="/register" className="text-primary font-bold hover:underline">إنشاء حساب جديد</Link></p>
                  </div>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="flex justify-between gap-3 ltr">
                  {otp.map((digit, i) => (
                    <Input key={i} id={`otp-${i}`} type="number" className="w-14 h-16 text-center text-3xl font-bold rounded-md bg-slate-50" value={digit} onChange={(e) => handleOtpChange(i, e.target.value)} />
                  ))}
                </div>
                <div className="space-y-4">
                  <Button onClick={handleLogin} className="w-full h-14 rounded-md font-bold text-md shadow-lg shadow-primary/20 bg-premium-gradient border-none" disabled={loading || otp.some(d => !d)}>
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'تأكيد الرمز'}
                  </Button>
                  <button onClick={() => setStep('PHONE')} className="w-full text-center text-[11px] font-bold text-primary/70">تعديل رقم الجوال</button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}