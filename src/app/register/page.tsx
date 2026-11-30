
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
import { collection, query, where, getDocs, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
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
    const ua = navigator.userAgent;
    let os = "Unknown OS";
    if (ua.indexOf("Win") !== -1) os = "Windows";
    if (ua.indexOf("Mac") !== -1) os = "MacOS";
    if (ua.indexOf("Linux") !== -1) os = "Linux";
    if (ua.indexOf("Android") !== -1) os = "Android";
    if (ua.indexOf("like Mac") !== -1) os = "iOS";

    return {
      userAgent: ua,
      os: os,
      browser: navigator.vendor || 'Unknown Browser',
      platform: navigator.platform,
      language: navigator.language
    };
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !auth) return;

    setLoading(true);

    // 1. Clean Phone Number (Remove spaces and special chars)
    const cleanPhone = phone.replace(/\D/g, '');
    const fullPhone = `${detectedCountry.prefix}${cleanPhone}`;

    try {
      // 2. Check if phone exists
      const q = query(collection(firestore, 'users'), where('phone', '==', fullPhone));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        toast({
          variant: "destructive",
          title: "خطأ في التسجيل",
          description: "هذا الرقم مسجل مسبقاً في النظام.",
        });
        setLoading(false);
        return;
      }

      // 3. Create Auth User (Internal Email format)
      const email = `${fullPhone}@wissal.bank`;
      const password = `pass_${fullPhone}`; // Default pass, user can change later

      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 4. Create Firestore User Doc
      await setDoc(doc(firestore, 'users', user.uid), {
        uid: user.uid,
        name: name.trim(),
        phone: fullPhone,
        email: email, // Default
        role: 'CUSTOMER',
        status: 'active',
        verified: false,
        deviceInfo: getDeviceInfo(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      toast({
        title: "تم إنشاء الحساب بنجاح",
        description: "أهلاً بك في منصة وصال.",
      });

      router.push('/customer');
    } catch (error: any) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "فشل في إنشاء الحساب",
        description: error.message || "حدث خطأ غير متوقع.",
      });
    } finally {
      setLoading(false);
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
              <div className="flex items-center gap-1.5">
                <span className="w-0.5 h-0.5 bg-primary/40 rounded-full" />
                <p className="text-[9px] font-bold text-primary/60 uppercase tracking-[0.3em]">عضوية وصال الجديدة</p>
                <span className="w-0.5 h-0.5 bg-primary/40 rounded-full" />
              </div>
            </div>

            <div className="text-center space-y-1.5">
              <h1 className="text-xl font-bold text-foreground tracking-tight">إنشاء حساب جديد</h1>
              <p className="text-[11px] text-muted-foreground font-medium">انضم إلى منصة وصال لخدمات مصرفية أذكى</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-5">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-1 flex items-center gap-2">
                    <User className="w-3 h-3 text-primary" /> الاسم الكامل
                  </Label>
                  <Input 
                    id="name"
                    placeholder="أدخل اسمك الكامل"
                    className="h-12 rounded-md bg-white border-input focus:border-primary focus:ring-4 focus:ring-primary/5 text-sm font-bold"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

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
                             <div className="relative">
                               <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                               <Input 
                                 className="h-9 pl-8 text-xs bg-white rounded-md border-primary/10 font-bold ltr text-left" 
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
                                  className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-primary/5 rounded-md text-right transition-colors"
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
                              <div className="p-4 text-center text-xs text-muted-foreground">لا توجد نتائج</div>
                            )}
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="7XXXXXXXXX"
                      className="h-12 pr-24 pl-4 text-right ltr rounded-md bg-white border-input focus:border-primary font-bold text-md"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="flex items-start gap-2 px-1">
                  <div className="mt-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    بالتسجيل، أنت توافق على شروط الخدمة وسياسة الخصوصية الخاصة ببنك بن دول.
                  </p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-14 rounded-md font-bold text-md shadow-lg shadow-primary/20 bg-premium-gradient border-none hover:opacity-90 active:scale-[0.98] transition-all"
                  disabled={loading || !name || phone.length < 5}
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    'إنشاء الحساب'
                  )}
                </Button>

                <div className="text-center pt-2">
                  <p className="text-[12px] text-muted-foreground font-medium">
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

        <div className="flex flex-col items-center gap-2">
          <p className="text-[9px] text-muted-foreground/60 text-center uppercase tracking-widest font-bold">
            وصال – بنك بن دول
          </p>
        </div>
      </div>
    </main>
  );
}
