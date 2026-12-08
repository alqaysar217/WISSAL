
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
  AlertCircle
} from 'lucide-react';
import placeholderImages from '@/lib/placeholder-images.json';
import { cn } from '@/lib/utils';
import { useERP } from '@/context/erp-context';
import { useAuth, useFirestore, useUser } from '@/firebase';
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
  const [error, setError] = useState('');

  const isDark = theme === 'dark';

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
      // محاولة جلب البيانات الجغرافية الحقيقية (بشكل آمن)
      const res = await fetch('https://ipapi.co/json/');
      if (res.ok) {
        const geo = await res.json();
        location = `${geo.city}، ${geo.country_name}`;
        ip = geo.ip;
      }
    } catch (e) {
      // Geo/IP detection restricted by browser or network
    }

    try {
      const device = getEnhancedDeviceInfo();
      // 1. التوثيق في سجل الجلسات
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

      // 2. التوثيق في سجل الرقابة العام (Audit Log)
      logAuditAction(
        firestore, 
        { uid, name: userData.name }, 
        'تسجيل دخول ناجح للنظام الإداري (بصمة جهاز موثقة)', 
        'LOGIN', 
        `Device: ${device.platform} | IP: ${ip}`, 
        'low'
      );

    } catch (e) {
      // Session recording errors handled silently for the UI
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !firestore) return;
    
    setLoading(true);
    setError('');

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const userDoc = await getDoc(doc(firestore, 'users', user.uid));
      const userData = userDoc.data();

      if (!userDoc.exists() || userData?.role === 'CUSTOMER') {
        setError('عذراً، هذا الحساب لا يملك صلاحيات وصول للنظام الإداري.');
        setLoading(false);
        return;
      }

      await recordLoginSession(user.uid, userData);

      toast({
        title: "تم تسجيل الدخول",
        description: `مرحباً بك مجدداً ${userData.name}`,
      });
      
      router.replace('/erp');
    } catch (err: any) {
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      } else {
        setError('واجهنا مشكلة في الاتصال. يرجى التأكد من شبكة الإنترنت.');
      }
      setLoading(false);
    }
  };

  return (
    <main className={cn(
      "min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden transition-colors duration-500",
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

      <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
        <div className="absolute inset-0" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='${isDark ? '%233b82f6' : '%230c46b1'}' stroke-width='1'/%3E%3C/svg%3E")`,
            backgroundSize: '52px 45px'
          }} 
        />
      </div>

      <div className="w-full max-w-md flex flex-col gap-8 z-10">
        <Card className={cn(
          "border-none shadow-2xl overflow-hidden rounded-2xl transition-all duration-500",
          isDark ? "bg-white/5 backdrop-blur-2xl border-white/5" : "bg-white/90 backdrop-blur-md border-black/5"
        )}>
          <div className="h-2 w-full bg-premium-gradient" />
          <CardContent className="p-0">
            <div className="flex flex-col items-center gap-4 text-center p-8 pb-6">
              <div className="relative w-48 h-20">
                 <Image 
                    src={placeholderImages.appLogo.src} 
                    alt="Bin Dowal Bank" 
                    fill 
                    className={cn("object-contain", isDark ? "brightness-0 invert" : "")} 
                    priority
                  />
              </div>
              <div className="space-y-1">
                <h1 className={cn("text-xl font-black tracking-tight uppercase", isDark ? "text-white" : "text-primary")}>بوابة الإدارة والرقابة</h1>
                <p className={cn("text-[9px] font-bold uppercase tracking-[0.2em]", isDark ? "text-blue-400/60" : "text-muted-foreground")}>نظام وصال – الموثوقية والأمان</p>
              </div>
            </div>

            {error && (
              <div className="mx-8 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-3 text-destructive text-xs font-bold animate-in shake-in-1">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="p-8 pt-4 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest px-1 flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-primary" /> البريد الإلكتروني
                  </Label>
                  <Input 
                    required
                    type="email"
                    placeholder="admin@bindowal.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={cn("h-12 font-bold text-right rounded-xl border-none shadow-inner", isDark ? "bg-white/5 text-white" : "bg-slate-100 text-foreground")}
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
                    className={cn("h-12 font-bold text-right rounded-xl border-none shadow-inner", isDark ? "bg-white/5 text-white" : "bg-slate-100 text-foreground")}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button 
                  type="submit" 
                  disabled={loading}
                  className="w-full h-12 bg-premium-gradient border-none text-white font-black text-sm shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all rounded-xl gap-3"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>دخول الموظفين <ShieldCheck className="w-5 h-5" /></>}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
