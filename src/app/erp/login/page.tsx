'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Lock, 
  User, 
  Loader2, 
  ShieldCheck,
  Sun,
  Moon,
  AlertCircle,
  ShieldAlert,
  Zap,
  Activity
} from 'lucide-react';
import placeholderImages from '@/lib/placeholder-images.json';
import { cn } from '@/lib/utils';
import { useERP } from '@/context/erp-context';
import { useAuth, useFirestore } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { logAuditAction } from '@/firebase/non-blocking-updates';

export default function ERPLoginPage() {
  const router = useRouter();
  const { theme, toggleTheme, userProfile } = useERP();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorType, setErrorType] = useState<'AUTH' | 'PERMISSION' | 'BANNED' | 'LOCKOUT' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Security Logic States
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);
  const [isClientMounted, setIsClientMounted] = useState(false);

  const isDark = theme === 'dark';

  // Load security state from localStorage
  useEffect(() => {
    setIsClientMounted(true);
    const savedAttempts = localStorage.getItem('wissal_failed_attempts');
    const savedLockout = localStorage.getItem('wissal_lockout_until');
    
    if (savedAttempts) setFailedAttempts(parseInt(savedAttempts));
    if (savedLockout) {
      const until = parseInt(savedLockout);
      if (until > Date.now()) {
        setLockoutUntil(until);
        setErrorType('LOCKOUT');
        const remaining = Math.ceil((until - Date.now()) / 60000);
        setErrorMessage(`تم قفل النظام مؤقتاً بسبب محاولات خاطئة مكررة. يرجى الانتظار ${remaining} دقيقة.`);
      } else {
        localStorage.removeItem('wissal_lockout_until');
      }
    }
  }, []);

  useEffect(() => {
    if (userProfile?.role === 'ADMIN' || userProfile?.role === 'TOP_MANAGEMENT' || userProfile?.role === 'MANAGER' || userProfile?.role === 'EMPLOYEE') {
      router.replace('/erp');
    }
  }, [userProfile, router]);

  const getEnhancedDeviceInfo = () => {
    if (typeof window === 'undefined') return {};
    const ua = navigator.userAgent;
    let platform = "Web";
    
    if (/iphone|ipad|ipod/i.test(ua)) platform = "iOS";
    else if (/android/i.test(ua)) platform = "Android";
    else if (/win/i.test(ua)) platform = "Windows";
    else if (/mac/i.test(ua)) platform = "MacOS";

    return {
      userAgent: ua,
      platform: platform,
      browser: navigator.vendor || 'Standard Browser',
      language: navigator.language,
      screen: `${window.screen.width}x${window.screen.height}`,
      timestamp: new Date().toISOString()
    };
  };

  const recordLoginSession = async (uid: string, userData: any) => {
    if (!firestore) return;
    
    let location = "المكلا، اليمن";
    let ip = "---.---.---.---";
    
    try {
      const res = await fetch('https://ipapi.co/json/');
      if (res.ok) {
        const geo = await res.json();
        location = `${geo.city}، ${geo.country_name}`;
        ip = geo.ip;
      }
    } catch (e) {}

    try {
      const device = getEnhancedDeviceInfo();
      await addDoc(collection(firestore, 'loginSessions'), {
        staffId: uid,
        staffName: userData.name,
        role: userData.role,
        loginTime: serverTimestamp(),
        status: 'active',
        deviceInfo: device,
        location: location,
        ip: ip,
        browser: device.browser
      });

      logAuditAction(
        firestore, 
        { uid, name: userData.name }, 
        'تسجيل دخول ناجح للنظام الإداري (بصمة جهاز موثقة)', 
        'LOGIN', 
        `Device: ${device.platform} | IP: ${ip}`, 
        'low'
      );
    } catch (e) {}
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !firestore) return;

    // Check Lockout
    if (lockoutUntil && Date.now() < lockoutUntil) {
      const remaining = Math.ceil((lockoutUntil - Date.now()) / 60000);
      setErrorMessage(`الحساب مقفل مؤقتاً. يرجى الانتظار ${remaining} دقيقة.`);
      return;
    }
    
    setLoading(true);
    setErrorType(null);
    setErrorMessage('');

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const userDoc = await getDoc(doc(firestore, 'users', user.uid));
      const userData = userDoc.data();

      if (!userDoc.exists() || userData?.role === 'CUSTOMER') {
        throw new Error('PERMISSION_DENIED');
      }

      if (userData.status === 'inactive') {
        setErrorType('BANNED');
        setErrorMessage('هذا الحساب موقف إدارياً. يرجى مراجعة إدارة تقنية المعلومات أو الموارد البشرية.');
        setLoading(false);
        return;
      }

      // Reset failed attempts on success
      setFailedAttempts(0);
      localStorage.removeItem('wissal_failed_attempts');
      localStorage.removeItem('wissal_lockout_until');

      await recordLoginSession(user.uid, userData);

      toast({
        title: "تم تسجيل الدخول",
        description: `مرحباً بك مجدداً ${userData.name}`,
      });
      
      router.replace('/erp');
    } catch (err: any) {
      if (err.message === 'PERMISSION_DENIED') {
        setErrorType('PERMISSION');
        setErrorMessage('عذراً، هذا الحساب لا يملك صلاحيات وصول للنظام الإداري.');
      } else {
        const nextFailed = failedAttempts + 1;
        setFailedAttempts(nextFailed);
        localStorage.setItem('wissal_failed_attempts', nextFailed.toString());

        if (nextFailed >= 5) {
          setErrorType('LOCKOUT');
          let minutes = 1;
          if (nextFailed === 6) minutes = 2;
          else if (nextFailed === 7) minutes = 5;
          else if (nextFailed === 8) minutes = 60;
          else if (nextFailed >= 9) minutes = 120;

          const until = Date.now() + (minutes * 60000);
          setLockoutUntil(until);
          localStorage.setItem('wissal_lockout_until', until.toString());
          setErrorMessage(`تم تجاوز المحاولات المسموحة. تم حظر الدخول لمدة ${minutes} دقيقة لدواعي الأمان.`);
        } else {
          setErrorType('AUTH');
          setErrorMessage(`البريد أو كلمة المرور غير صحيحة. متبقي لك ${5 - nextFailed} محاولات.`);
        }
      }
      setLoading(false);
    }
  };

  return (
    <main className={cn(
      "min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden transition-colors duration-500",
      isDark ? "bg-slate-950" : "bg-slate-50"
    )}>
      <div className="absolute top-6 right-6 z-50">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleTheme}
          className={cn(
            "rounded-full h-12 w-12 shadow-lg backdrop-blur-md border",
            isDark ? "bg-white/5 border-white/10 text-yellow-400 hover:bg-white/10" : "bg-white border-black/5 text-primary hover:bg-slate-100"
          )}
        >
          {isDark ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
        </Button>
      </div>

      <div className="bg-hex-pattern opacity-10" />

      <div className="w-full max-w-md flex flex-col gap-8 z-10">
        <Card className={cn(
          "border-none shadow-2xl overflow-hidden rounded-2xl transition-all duration-500 animate-in fade-in zoom-in-95",
          isDark ? "bg-white/5 backdrop-blur-2xl border-white/5" : "bg-white/95 backdrop-blur-md border-black/5"
        )}>
          <div className="h-1.5 w-full bg-premium-gradient" />
          <CardContent className="p-0">
            <div className="flex flex-col items-center gap-4 text-center p-8 pb-4">
              <div className="relative w-48 h-20">
                 <Image 
                    src={placeholderImages.appLogo.src} 
                    alt="Bin Dowal Bank" 
                    fill 
                    sizes="192px"
                    className={cn("object-contain", isDark ? "brightness-0 invert" : "")} 
                    priority
                  />
              </div>
              <div className="space-y-1.5">
                <h1 className={cn("text-xl font-black tracking-tight uppercase", isDark ? "text-white" : "text-primary")}>بوابة الإدارة والرقابة</h1>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
                  نظام وصال • الموثوقية والأمان المصرفي
                </p>
              </div>
            </div>

            {errorMessage && (
              <div className={cn(
                "mx-8 p-4 border rounded-xl flex items-start gap-3 animate-in shake-in-1 duration-300",
                (errorType === 'BANNED' || errorType === 'LOCKOUT')
                  ? "bg-destructive/10 border-destructive/20 text-destructive" 
                  : "bg-orange-500/10 border-orange-500/20 text-orange-600"
              )}>
                {(errorType === 'BANNED' || errorType === 'LOCKOUT') ? <ShieldAlert className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
                <div className="flex flex-col gap-0.5">
                   <span className="text-[10px] font-black uppercase tracking-widest">
                     {errorType === 'LOCKOUT' ? 'تنبيه الأمان' : errorType === 'BANNED' ? 'دخول مرفوض' : 'خطأ في الدخول'}
                   </span>
                   <span className="text-xs font-bold leading-relaxed">{errorMessage}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleLogin} className="p-8 pt-4 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest px-1 flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-primary" /> البريد الإلكتروني الوظيفي
                  </Label>
                  <Input 
                    required
                    type="email"
                    placeholder="staff@bindowal.bank"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading || (!!lockoutUntil && Date.now() < lockoutUntil)}
                    className={cn("h-12 font-bold text-right rounded-xl border-none shadow-inner transition-all", isDark ? "bg-white/5 text-white focus:bg-white/10" : "bg-slate-100 text-foreground focus:bg-white")}
                  />
                </div>

                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-primary" /> كلمة المرور
                  </Label>
                   <Input 
                    required
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading || (!!lockoutUntil && Date.now() < lockoutUntil)}
                    className={cn("h-12 font-bold text-right rounded-xl border-none shadow-inner transition-all", isDark ? "bg-white/5 text-white focus:bg-white/10" : "bg-slate-100 text-foreground focus:bg-white")}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button 
                  type="submit" 
                  disabled={loading || (!!lockoutUntil && Date.now() < lockoutUntil)}
                  className="w-full h-14 bg-premium-gradient border-none text-white font-black text-sm shadow-2xl shadow-primary/30 hover:scale-[1.01] active:scale-95 transition-all rounded-xl gap-3"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>دخول طاقم العمل <ShieldCheck className="w-5 h-5" /></>}
                </Button>
              </div>

              <div className="flex items-center justify-center gap-4 pt-4 border-t border-border/50 opacity-40">
                 <div className="flex items-center gap-1.5">
                    <Activity className="w-3 h-3" />
                    <span className="text-[8px] font-bold uppercase tracking-wider">سجل الرقابة نشط</span>
                 </div>
                 <div className="w-1 h-1 bg-border rounded-full" />
                 <div className="flex items-center gap-1.5">
                    <Zap className="w-3 h-3" />
                    <span className="text-[8px] font-bold uppercase tracking-wider">اتصال مشفر وآمن</span>
                 </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
      
      <div className="mt-8 text-center opacity-20 hover:opacity-50 transition-opacity cursor-default select-none">
         <p className="text-[10px] font-black uppercase tracking-[0.4em]">Bin Dowal Bank • Secure Gateway</p>
      </div>
    </main>
  );
}
