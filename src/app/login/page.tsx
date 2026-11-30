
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
  AlertCircle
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
import { collection, query, where, getDocs, doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

const COUNTRY_DATA = [
  { label: 'اليمن', code: '+967', flag: '🇾🇪', prefix: '967' },
  { label: 'السعودية', code: '+966', flag: '🇸🇦', prefix: '966' },
  { label: 'الإمارات', code: '+971', flag: '🇦🇪', prefix: '971' },
  { label: 'عمان', code: '+968', flag: '🇴🇲', prefix: '968' },
  { label: 'قطر', code: '+974', flag: '🇶🇦', prefix: '974' },
  { label: 'البحرين', code: '+973', flag: '🇧🇭', prefix: '973' },
  { label: 'الكويت', code: '+965', flag: '🇰🇼', prefix: '965' },
  { label: 'الأردن', code: '+962', flag: '🇯🇴', prefix: '962' },
  { label: 'مصر', code: '+20', flag: '🇪🇬', prefix: '20' },
  { label: 'العراق', code: '+964', flag: '🇮🇶', prefix: '964' },
  { label: 'سوريا', code: '+963', flag: '🇸🇾', prefix: '963' },
  { label: 'الصومال', code: '+252', flag: '🇸🇴', prefix: '252' },
  { label: 'تركيا', code: '+90', flag: '🇹🇷', prefix: '90' },
  { label: 'أمريكا', code: '+1', flag: '🇺🇸', prefix: '1' },
];

export default function LoginPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();

  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState('');
  const [detectedCountry, setDetectedCountry] = useState(COUNTRY_DATA[0]);
  const [customPrefix, setCustomPrefix] = useState('');
  const [isCustomPrefix, setIsCustomPrefix] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [openPopover, setOpenPopover] = useState(false);
  const [lockoutTime, setLockoutTime] = useState<number | null>(null);

  useEffect(() => {
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length >= 1) {
      const sortedCountries = [...COUNTRY_DATA].sort((a, b) => b.prefix.length - a.prefix.length);
      const matched = sortedCountries.find(c => cleanPhone.startsWith(c.prefix));
      if (matched) {
        setDetectedCountry(matched);
        if (!isCustomPrefix) {
           setCustomPrefix('');
        }
      }
    }
  }, [phone, isCustomPrefix]);

  const filteredCountries = COUNTRY_DATA.filter(c => 
    c.label.includes(customPrefix) || 
    c.code.includes(customPrefix) || 
    c.prefix.includes(customPrefix)
  );

  const getDeviceInfo = () => {
    if (typeof window === 'undefined') return {};
    return {
      userAgent: navigator.userAgent,
      os: navigator.platform,
      browser: navigator.vendor,
      language: navigator.language,
      lastLogin: new Date().toISOString()
    };
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;
    
    setLoading(true);
    const fullPhone = `${detectedCountry.prefix}${phone.replace(/\D/g, '')}`;

    try {
      const q = query(collection(firestore, 'users'), where('phone', '==', fullPhone));
      const snap = await getDocs(q);
      
      if (snap.empty) {
        toast({
          variant: "destructive",
          title: "حساب غير موجود",
          description: "يرجى إنشاء حساب جديد أولاً.",
        });
        setLoading(false);
        return;
      }

      const userData = snap.docs[0].data();
      
      // Check Lockout
      if (userData.lockoutUntil && userData.lockoutUntil.toDate() > new Date()) {
        const remaining = Math.ceil((userData.lockoutUntil.toDate().getTime() - Date.now()) / 1000);
        setLockoutTime(remaining);
        toast({
          variant: "destructive",
          title: "الحساب محظور مؤقتاً",
          description: `يرجى المحاولة بعد ${remaining} ثانية.`,
        });
        setLoading(false);
        return;
      }

      setStep('OTP');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (loading || !firestore || !auth) return;
    setLoading(true);

    const fullPhone = `${detectedCountry.prefix}${phone.replace(/\D/g, '')}`;
    const enteredOtp = otp.join('');

    try {
      // Find User Doc to check failed attempts
      const q = query(collection(firestore, 'users'), where('phone', '==', fullPhone));
      const snap = await getDocs(q);
      const userDoc = snap.docs[0];
      const userData = userDoc.data();

      // Dummy OTP Logic for Prototype (Fixed to 1234)
      if (enteredOtp !== '1234') {
        const newFailures = (userData.failedAttempts || 0) + 1;
        let updateData: any = { failedAttempts: newFailures };

        if (newFailures >= 3) {
          const blockMinutes = Math.pow(2, newFailures - 3); // 1, 2, 4... minutes
          const until = new Date(Date.now() + blockMinutes * 60000);
          updateData.lockoutUntil = until;
          toast({
            variant: "destructive",
            title: "تم حظر الدخول",
            description: "لقد أدخلت الرمز خطأ 3 مرات. انتظر دقيقة.",
          });
        } else {
          toast({
            variant: "destructive",
            title: "رمز خطأ",
            description: `متبقي لك ${3 - newFailures} محاولات.`,
          });
        }

        await updateDoc(userDoc.ref, updateData);
        setLoading(false);
        return;
      }

      // Success logic
      const email = `${fullPhone}@wissal.bank`;
      const password = `pass_${fullPhone}`;

      await signInWithEmailAndPassword(auth, email, password);
      
      // Reset failures & Update Device Info
      await updateDoc(userDoc.ref, {
        failedAttempts: 0,
        lockoutUntil: null,
        deviceInfo: getDeviceInfo(),
        updatedAt: serverTimestamp()
      });

      router.push('/customer');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "خطأ في الدخول",
        description: error.message,
      });
    } finally {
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

    const isFull = newOtp.every(d => d !== '');
    if (isFull && !loading) {
       // Logic moved to confirmation button or auto
    }
  };

  const currentKey = isCustomPrefix ? (customPrefix.startsWith('+') ? customPrefix : `+${customPrefix}`) : detectedCountry.code;
  const currentFlag = isCustomPrefix ? <Globe className="w-5 h-5 text-primary" /> : <span className="text-lg leading-none">{detectedCountry.flag}</span>;

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.06]" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
            backgroundSize: '52px 45px'
          }} 
        />
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-sm flex flex-col items-center gap-6 z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        <Card className="w-full border border-primary/5 shadow-2xl rounded-md bg-white/95 backdrop-blur-sm overflow-hidden">
          <CardContent className="p-8 flex flex-col gap-6">
            
            <div className="flex flex-col items-center gap-4 mb-2">
              <div className="relative w-48 h-20 flex items-center justify-center transition-transform hover:scale-[1.02]">
                <Image
                  src={placeholderImages.appLogo.src}
                  alt="Bin Dowal Bank Logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-0.5 h-0.5 bg-primary/40 rounded-full" />
                  <p className="text-[9px] font-bold text-primary/60 uppercase tracking-[0.3em]">مصرفية إسلامية رائدة</p>
                  <span className="w-0.5 h-0.5 bg-primary/40 rounded-full" />
                </div>
              </div>
            </div>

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
                      
                      <Popover open={openPopover} onOpenChange={setOpenPopover}>
                        <PopoverTrigger asChild>
                          <button 
                            type="button"
                            className="absolute right-0 top-0 bottom-0 px-3 flex items-center border-l bg-slate-50/50 z-20 rounded-r-md border-input hover:bg-slate-100 transition-colors focus:outline-none"
                          >
                            <div className="flex items-center gap-2">
                              {currentFlag}
                              <span className="text-xs font-bold text-primary ltr">{currentKey}</span>
                            </div>
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64 p-0 rounded-md border-primary/10 shadow-2xl" align="end" sideOffset={5}>
                          <div className="flex flex-col p-1 bg-white">
                            <div className="p-2 border-b bg-slate-50/50">
                               <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 px-1">بحث أو مفتاح يدوي</p>
                               <div className="relative">
                                 <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                                 <Input 
                                   className="h-9 pl-8 text-xs bg-white rounded-md border-primary/10 focus:ring-primary/5 font-bold ltr text-left" 
                                   placeholder="ابحث بالدولة أو المفتاح..."
                                   value={customPrefix}
                                   onChange={(e) => setCustomPrefix(e.target.value)}
                                 />
                               </div>
                            </div>
                            <div className="max-h-64 overflow-y-auto py-1">
                              {filteredCountries.length > 0 ? (
                                filteredCountries.map((c) => (
                                  <button
                                    key={c.code}
                                    type="button"
                                    className={cn(
                                      "w-full flex items-center gap-3 px-3 py-2.5 hover:bg-primary/5 rounded-md transition-colors text-right",
                                      !isCustomPrefix && detectedCountry.code === c.code ? "bg-primary/5 text-primary" : "text-foreground"
                                    )}
                                    onClick={() => {
                                      setDetectedCountry(c);
                                      setIsCustomPrefix(false);
                                      setCustomPrefix('');
                                      setOpenPopover(false);
                                    }}
                                  >
                                    <span className="text-lg leading-none">{c.flag}</span>
                                    <span className="flex-1 text-[13px] font-bold">{c.label}</span>
                                    <span className="text-xs font-bold text-muted-foreground ltr opacity-60">{c.code}</span>
                                  </button>
                                ))
                              ) : (
                                <div className="p-4 text-center text-xs text-muted-foreground">لا توجد نتائج مطابقة</div>
                              )}
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                      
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

                  <Button 
                    type="submit" 
                    className="w-full h-14 rounded-md font-bold text-md shadow-lg shadow-primary/20 bg-premium-gradient border-none hover:opacity-90 active:scale-[0.98] transition-all"
                    disabled={loading || phone.length < 5}
                  >
                    {loading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      'دخول'
                    )}
                  </Button>

                  <div className="text-center pt-2">
                    <p className="text-[12px] text-muted-foreground font-medium">
                      ليس لديك حساب؟{' '}
                      <Link href="/register" className="text-primary font-bold hover:underline inline-flex items-center gap-1">
                        إنشاء حساب جديد <UserPlus className="w-3.5 h-3.5" />
                      </Link>
                    </p>
                  </div>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="flex justify-between gap-3 ltr">
                  {otp.map((digit, i) => (
                    <Input
                      key={i}
                      id={`otp-${i}`}
                      type="number"
                      className="w-14 h-16 text-center text-3xl font-bold rounded-md bg-slate-50 border-input focus:border-primary focus:ring-4 focus:ring-primary/10 focus:bg-white transition-all text-foreground"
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
                    <ArrowRight className="w-4 h-4" />
                    العودة لتعديل الرقم
                  </button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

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
