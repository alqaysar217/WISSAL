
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
  ShieldAlert,
  LayoutDashboard
} from 'lucide-react';
import placeholderImages from '@/lib/placeholder-images.json';
import { cn } from '@/lib/utils';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// Firebase Imports
import { useFirestore, useAuth, useUser } from '@/firebase';
import { collection, query, where, getDocs, serverTimestamp, doc, addDoc, getDoc, limit } from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';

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
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState('');
  const [detectedCountry, setDetectedCountry] = useState(COUNTRY_DATA[0]);
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [openPopover, setOpenPopover] = useState(false);
  
  const [isStaffAccess, setIsStaffAccess] = useState(false);

  // تخطي صفحة تسجيل الدخول إذا كانت الجلسة نشطة بالفعل
  useEffect(() => {
    if (!isUserLoading && user) {
      router.replace('/customer');
    }
  }, [user, isUserLoading, router]);

  const getDynamicOtp = () => {
    const clean = phone.replace(/\D/g, '');
    if (clean.length < 4) return '1234';
    const firstTwo = clean.substring(0, 2);
    const lastTwo = clean.substring(clean.length - 2);
    return `${lastTwo}${firstTwo}`;
  };

  const getDeviceInfo = () => {
    if (typeof window === 'undefined') return {};
    const ua = navigator.userAgent;
    let platform = "Web";
    
    if (/iphone|ipad|ipod/i.test(ua)) platform = "iOS";
    else if (/android/i.test(ua)) platform = "Android";
    else if (/win/i.test(ua)) platform = "Windows";
    else if (/mac/i.test(ua)) platform = "MacOS";
    else if (/linux/i.test(ua)) platform = "Linux";

    let browser = "Web Browser";
    if (ua.includes('Chrome')) browser = "Chrome";
    else if (ua.includes('Safari')) browser = "Safari";
    else if (ua.includes('Firefox')) browser = "Firefox";
    else if (ua.includes('Edge')) browser = "Edge";

    const isMobile = /mobile/i.test(ua);
    
    return {
      userAgent: ua,
      platform: platform + (isMobile ? ' Mobile' : ' Desktop'),
      browser: browser + (isMobile ? ' Mobile' : ' Desktop'),
      language: navigator.language
    };
  };

  const recordSession = async (uid: string, userData: any) => {
    if (!firestore) return;
    const device = getDeviceInfo();
    
    let location = "اليمن";
    let ip = "127.0.0.1";
    
    try {
      const res = await fetch('https://ipapi.co/json/');
      if (res.ok) {
        const geo = await res.json();
        if (geo && geo.city) {
          location = `${geo.city}، ${geo.country_name}`;
          ip = geo.ip;
        }
      }
    } catch (e) {}

    try {
      await addDoc(collection(firestore, 'loginSessions'), {
        staffId: uid,
        staffName: userData.name,
        role: userData.role || 'CUSTOMER',
        loginTime: serverTimestamp(),
        status: 'active',
        deviceInfo: device,
        location: location,
        ip: ip,
        browser: device.browser
      });
    } catch (e) {}
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;

    setLoading(true);

    const fullPhone = `${detectedCountry.prefix}${phone.replace(/\D/g, '')}`;

    try {
      // التحقق من وجود الحساب (تعمل الآن بفضل تعديل القواعد)
      const q = query(
        collection(firestore, 'users'), 
        where('phone', '==', fullPhone),
        limit(1)
      );
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        toast({
          variant: "destructive",
          title: "رقم غير مسجل",
          description: "عذراً، هذا الرقم غير مسجل في نظام وصال. يرجى إنشاء حساب جديد أولاً.",
        });
        setLoading(false);
        return;
      }

      const dynamicOtp = getDynamicOtp();
      setStep('OTP');
      setLoading(false);
      toast({
        title: "تم إرسال الرمز",
        description: `أدخل رمز التحقق: ${dynamicOtp}`,
      });
    } catch (error: any) {
      console.error("Login check error:", error);
      toast({
        variant: "destructive",
        title: "فشل التحقق",
        description: "واجهنا مشكلة تقنية في الوصول لبياناتك. يرجى المحاولة لاحقاً.",
      });
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (loading || !firestore || !auth) return;
    setLoading(true);

    const fullPhone = `${detectedCountry.prefix}${phone.replace(/\D/g, '')}`;
    const enteredOtp = otp.join('');
    const expectedOtp = getDynamicOtp();

    if (enteredOtp !== expectedOtp) {
      toast({
        variant: "destructive",
        title: "رمز غير صحيح",
        description: "يرجى التأكد من رمز التحقق والمحاولة مرة أخرى.",
      });
      setLoading(false);
      return;
    }

    const email = `${fullPhone}@wissal.bank`;
    const password = `pass_${fullPhone}`;

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      if (userCredential.user) {
        const userDocRef = doc(firestore, 'users', userCredential.user.uid);
        const userSnap = await getDoc(userDocRef);
        
        if (userSnap.exists()) {
          const userData = userSnap.data();
          
          if (userData.role !== 'CUSTOMER') {
            setIsStaffAccess(true);
            setLoading(false);
            return;
          }

          if (userData.status === 'inactive') {
            toast({
              variant: "destructive",
              title: "دخول مرفوض",
              description: "عذراً، هذا الحساب موقف إدارياً.",
            });
            setLoading(false);
            return;
          }

          await recordSession(userCredential.user.uid, userData);
          
          setDocumentNonBlocking(userDocRef, {
            updatedAt: serverTimestamp()
          }, { merge: true });
        }
      }

      router.push('/customer');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "فشل الدخول",
        description: "حدث خطأ أثناء محاولة تسجيل الدخول. يرجى التأكد من بياناتك.",
      });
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

  if (isStaffAccess) {
    return (
      <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <div className="w-full max-w-sm flex flex-col items-center gap-6 z-10 animate-in fade-in zoom-in duration-500 text-center">
           <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20 shadow-xl">
              <ShieldAlert className="w-10 h-10 text-primary" />
           </div>
           <div className="space-y-2">
              <h2 className="text-xl font-black text-foreground">دخول غير مصرح</h2>
              <p className="text-sm text-muted-foreground px-4 leading-relaxed font-medium">
                رقم الجوال هذا مسجل كحساب **موظف**. لا يسمح للموظفين باستخدام واجهة العملاء. يرجى التوجه لبوابة الموظفين.
              </p>
           </div>
           <div className="w-full space-y-3">
              <Button onClick={() => router.push('/erp/login')} className="w-full h-14 bg-premium-gradient border-none rounded-xl text-white font-black gap-2 shadow-lg active:scale-95 transition-all">
                 <LayoutDashboard className="w-5 h-5" /> بوابة الموظفين الإدارية
              </Button>
              <Button onClick={() => setIsStaffAccess(false)} variant="ghost" className="w-full text-muted-foreground font-bold">
                 تغيير الرقم
              </Button>
           </div>
        </div>
      </main>
    );
  }

  // منع وميض واجهة الدخول إذا كانت الجلسة نشطة
  if (isUserLoading || user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary opacity-20" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.06]" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
            backgroundSize: '52px 45px'
          }} 
        />
      </div>

      <div className="w-full max-w-sm flex flex-col items-center gap-4 z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <Card className="w-full border-none shadow-2xl rounded-md bg-white/95 backdrop-blur-sm overflow-hidden">
          <div className="h-1.5 w-full bg-premium-gradient" />
          <CardContent className="p-6 flex flex-col gap-4">
            <div className="flex flex-col items-center gap-3 mb-1">
              <div className="relative w-40 h-16 flex items-center justify-center">
                <Image src={placeholderImages.appLogo.src} alt="Bin Dowal Bank" fill sizes="160px" className="object-contain" priority />
              </div>
              <p className="text-[8px] font-bold text-primary/60 uppercase tracking-[0.3em]">مصرفية إسلامية رائدة</p>
            </div>

            <div className="text-center space-y-1">
              <h1 className="text-lg font-bold text-foreground">
                {step === 'PHONE' ? 'تسجيل الدخول' : 'تأكيد الرمز'}
              </h1>
              <p className="text-[10px] text-muted-foreground font-medium leading-relaxed px-4">
                أدخل بياناتك للوصول إلى حسابك في وصال
              </p>
            </div>

            {step === 'PHONE' ? (
              <form onSubmit={handlePhoneSubmit} className="space-y-5">
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest px-1 flex items-center gap-2">
                      <Smartphone className="w-3 text-primary" /> رقم الجوال
                    </Label>
                    <div className="relative flex items-center">
                      <Popover open={openPopover} onOpenChange={setOpenPopover}>
                        <PopoverTrigger asChild>
                          <button type="button" className="absolute right-0 top-0 bottom-0 px-3 flex items-center border-l bg-slate-50/50 z-20 rounded-r-md border-input">
                            <span className="text-base ml-2">{detectedCountry.flag}</span>
                            <span className="text-xs font-bold text-primary ltr">{detectedCountry.code}</span>
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64 p-0 rounded-md shadow-2xl" align="end">
                          <div className="max-h-64 overflow-y-auto py-1">
                            {COUNTRY_DATA.map((c) => (
                              <button key={c.code} type="button" className="w-full flex items-center gap-3 px-3 py-2 hover:bg-primary/5 transition-all text-right" onClick={() => { setDetectedCountry(c); setOpenPopover(false); }}>
                                <span className="text-lg">{c.flag}</span>
                                <span className="flex-1 text-xs font-bold">{c.label}</span>
                                <span className="text-[10px] font-bold text-muted-foreground">{c.code}</span>
                              </button>
                            ))}
                          </div>
                        </PopoverContent>
                      </Popover>
                      <input
                        suppressHydrationWarning
                        type="tel"
                        placeholder="7XXXXXXXX"
                        className="flex h-12 w-full border-input bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 pr-24 pl-4 text-right ltr rounded-md font-bold text-base border"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full h-12 rounded-md font-bold shadow-lg shadow-primary/20 bg-premium-gradient border-none text-sm" disabled={loading || phone.length < 5}>
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'دخول'}
                  </Button>
                  <div className="text-center pt-1">
                    <p className="text-[11px] text-muted-foreground font-medium">ليس لديك حساب؟ <Link href="/register" className="text-primary font-bold hover:underline">إنشاء حساب جديد</Link></p>
                  </div>
                </div>
              </form>
            ) : (
              <div className="space-y-5">
                <div className="flex justify-between gap-2 ltr">
                  {otp.map((digit, i) => (
                    <input 
                      key={i} 
                      id={`otp-${i}`} 
                      type="number" 
                      suppressHydrationWarning
                      className="flex h-14 w-12 border-input ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 border text-center text-2xl font-bold rounded-md bg-slate-50" 
                      value={digit} 
                      onChange={(e) => handleOtpChange(i, e.target.value)} 
                    />
                  ))}
                </div>
                <div className="space-y-3">
                  <Button onClick={handleLogin} className="w-full h-12 rounded-md font-bold shadow-lg shadow-primary/20 bg-premium-gradient border-none text-sm" disabled={loading || otp.some(d => !d)}>
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'تأكيد الرمز'}
                  </Button>
                  <button onClick={() => setStep('PHONE')} className="w-full text-center text-[10px] font-bold text-primary/70">تعديل رقم الجوال</button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
