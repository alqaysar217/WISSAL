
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
  User,
  ShieldCheck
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
import { collection, query, where, getDocs, doc, serverTimestamp, limit } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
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

export default function RegisterPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [detectedCountry, setDetectedCountry] = useState(COUNTRY_DATA[0]);
  const [customPrefix, setCustomPrefix] = useState('');
  const [isCustomPrefix, setIsCustomPrefix] = useState(false);
  const [loading, setLoading] = useState(false);
  const [openPopover, setOpenPopover] = useState(false);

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
      platform: navigator.platform,
      language: navigator.language
    };
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !auth) return;

    if (name.trim().length < 3) {
      toast({ variant: "destructive", title: "الاسم قصير جداً", description: "يرجى إدخال اسمك الحقيقي المكون من 3 أحرف على الأقل." });
      return;
    }

    setLoading(true);

    const cleanPhone = phone.replace(/\D/g, '');
    const fullPhone = `${detectedCountry.prefix}${cleanPhone}`;

    try {
      // 1. التحقق من تكرار الرقم (تعمل الآن بفضل تعديل قواعد الأمان)
      const q = query(
        collection(firestore, 'users'), 
        where('phone', '==', fullPhone),
        limit(1)
      );
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        toast({
          variant: "destructive",
          title: "رقم الهاتف مسجل مسبقاً",
          description: "عذراً، هذا الرقم لديه حساب نشط في وصال. يرجى تسجيل الدخول مباشرة.",
        });
        setLoading(false);
        return;
      }

      // 2. إنشاء الحساب في Firebase Auth
      const email = `${fullPhone}@wissal.bank`;
      const password = `pass_${fullPhone}`; 

      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 3. إنشاء ملف المستخدم في Firestore
      const userDocRef = doc(firestore, 'users', user.uid);
      setDocumentNonBlocking(userDocRef, {
        uid: user.uid,
        name: name.trim(),
        phone: fullPhone,
        email: email, 
        role: 'CUSTOMER',
        status: 'active',
        verified: false,
        deviceInfo: getDeviceInfo(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }, { merge: true });

      toast({
        title: "أهلاً بك في وصال",
        description: "تم إنشاء حسابك بنجاح، يمكنك الآن تقديم ومتابعة بلاغاتك.",
      });

      router.push('/customer');
    } catch (error: any) {
      console.error("Registration critical error:", error);
      let errorMsg = "حدث خطأ غير متوقع أثناء التسجيل، يرجى المحاولة لاحقاً.";
      
      if (error.code === 'auth/email-already-in-use') {
        errorMsg = "رقم الهاتف هذا مسجل مسبقاً في النظام الإحصائي للبنك.";
      } else if (error.code === 'permission-denied') {
        errorMsg = "فشل التحقق من صلاحيات الوصول. يرجى تحديث الصفحة والمحاولة مرة أخرى.";
      }

      toast({
        variant: "destructive",
        title: "فشل إنشاء الحساب",
        description: errorMsg,
      });
      setLoading(false);
    }
  };

  const currentKey = isCustomPrefix ? (customPrefix.startsWith('+') ? customPrefix : `+${customPrefix}`) : detectedCountry.code;
  const currentFlag = isCustomPrefix ? <Globe className="w-4 h-4 text-primary" /> : <span className="text-base leading-none">{detectedCountry.flag}</span>;

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.06]" 
        style={{ 
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
          backgroundSize: '52px 45px'
        }} 
      />

      <div className="w-full max-w-sm flex flex-col items-center gap-4 z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        <Card className="w-full border-none shadow-2xl rounded-md bg-white/95 backdrop-blur-sm overflow-hidden">
          <div className="h-1.5 w-full bg-premium-gradient" />
          <CardContent className="p-6 flex flex-col gap-4">
            
            <div className="flex flex-col items-center gap-3 mb-1">
              <div className="relative w-40 h-16 flex items-center justify-center">
                <Image src={placeholderImages.appLogo.src} alt="Bin Dowal Bank Logo" fill className="object-contain" priority />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-0.5 h-0.5 bg-primary/40 rounded-full" />
                <p className="text-[8px] font-bold text-primary/60 uppercase tracking-[0.3em]">عضوية وصال الجديدة</p>
                <span className="w-0.5 h-0.5 bg-primary/40 rounded-full" />
              </div>
            </div>

            <div className="text-center space-y-1">
              <h1 className="text-lg font-bold text-foreground tracking-tight">إنشاء حساب جديد</h1>
              <p className="text-[10px] text-muted-foreground font-medium">انضم إلى منصة وصال لخدمات مصرفية أذكى</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest px-1 flex items-center gap-2">
                    <User className="w-3 text-primary" /> الاسم الكامل
                  </Label>
                  <Input 
                    id="name"
                    suppressHydrationWarning
                    placeholder="أدخل اسمك الكامل"
                    className="h-11 rounded-md bg-white border-input focus:border-primary focus:ring-4 focus:ring-primary/5 text-xs font-bold"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest px-1 flex items-center gap-2">
                    <Smartphone className="w-3 text-primary" /> رقم الجوال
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
                             <div className="relative">
                               <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                               <Input 
                                 className="h-8 pl-8 text-[10px] bg-white rounded-md border-primary/10 font-bold ltr text-left" 
                                 placeholder="بحث بالدولة أو المفتاح..."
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
                                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-primary/5 rounded-md text-right transition-colors"
                                  onClick={() => {
                                    setDetectedCountry(c);
                                    setIsCustomPrefix(false);
                                    setCustomPrefix('');
                                    setOpenPopover(false);
                                  }}
                                >
                                  <span className="text-lg leading-none">{c.flag}</span>
                                  <span className="flex-1 text-xs font-bold">{c.label}</span>
                                  <span className="text-[10px] font-bold text-muted-foreground ltr opacity-60">{c.code}</span>
                                </button>
                              ))
                            ) : (
                              <div className="p-4 text-center text-[10px] text-muted-foreground">لا توجد نتائج</div>
                            )}
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                    <Input
                      id="phone"
                      type="tel"
                      suppressHydrationWarning
                      placeholder="7XXXXXXXXX"
                      className="h-11 pr-24 pl-4 text-right ltr rounded-md bg-white border-input focus:border-primary font-bold text-sm"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="flex items-start gap-1.5 px-1">
                  <div className="mt-0.5">
                    <ShieldCheck className="w-3 h-3 text-primary" />
                  </div>
                  <p className="text-[9px] text-muted-foreground leading-tight">
                    بالتسجيل، أنت توافق على شروط الخدمة وسياسة الخصوصية الخاصة ببنك بن دول.
                  </p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 rounded-md font-bold text-sm shadow-lg shadow-primary/20 bg-premium-gradient border-none hover:opacity-90 active:scale-[0.98] transition-all"
                  disabled={loading || !name || phone.length < 5}
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'إنشاء الحساب'
                  )}
                </Button>

                <div className="text-center pt-1">
                  <p className="text-[11px] text-muted-foreground font-medium">
                    لديك حساب بالفعل؟{' '}
                    <Link href="/login" className="text-primary font-bold hover:underline inline-flex items-center gap-1">
                      تسجيل الدخول <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </p>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
