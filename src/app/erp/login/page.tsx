'use client';

import { useState } from 'react';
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
  Wand2
} from 'lucide-react';
import placeholderImages from '@/lib/placeholder-images.json';
import { cn } from '@/lib/utils';
import { useERP } from '@/context/erp-context';
import { useAuth, useFirestore } from '@/firebase';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export default function ERPLoginPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useERP();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [loading, setLoading] = useState(false);
  const [devLoading, setDevLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const isDark = theme === 'dark';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !firestore) return;
    
    setLoading(true);
    setError('');

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // التأكد من رتبة المستخدم في قاعدة البيانات
      const userDoc = await getDoc(doc(firestore, 'users', user.uid));
      const userData = userDoc.data();

      if (!userDoc.exists() || userData?.role === 'CUSTOMER') {
        // إذا كان عميلاً، نقوم بتسجيل خروجه فوراً
        await signOut(auth);
        throw new Error('عذراً، هذا الحساب مخصص للتطبيق فقط وليس لديه صلاحيات إدارية.');
      }

      toast({
        title: "تم تسجيل الدخول",
        description: `مرحباً بك مجدداً ${userData.name}`,
      });
      
      window.location.href = '/erp';
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'بيانات الدخول غير صحيحة.');
      setLoading(false);
    }
  };

  const handleDevLogin = async () => {
    if (!auth || !firestore) return;
    setDevLoading(true);
    
    const currentUser = auth.currentUser;
    if (currentUser) {
      try {
        // ترقية الحساب يدوياً إلى ADMIN مع تعبئة كافة الحقول لضمان عمل الفلاتر
        const userRef = doc(firestore, 'users', currentUser.uid);
        await setDoc(userRef, {
          uid: currentUser.uid,
          name: currentUser.displayName || "مدير النظام (مطور)",
          phone: currentUser.phoneNumber || "000000000",
          email: currentUser.email || "admin@wissal.bank",
          role: 'ADMIN',
          department: 'it',
          status: 'active',
          updatedAt: serverTimestamp(),
          createdAt: serverTimestamp() // إضافة في حال كان الحساب جديداً
        }, { merge: true });

        toast({
          variant: "premium",
          title: "تم تفعيل صلاحيات المدير",
          description: "تم تحويل حسابك الحالي لمدير عام، سيتم إعادة توجيهك الآن.",
        });

        // استخدام href لإعادة تحميل الصفحة بالكامل وتنظيف الكاش
        setTimeout(() => {
          window.location.href = '/erp';
        }, 1000);
      } catch (e: any) {
        setError("فشل في تحديث الصلاحيات. تأكد من إعدادات Firestore.");
        setDevLoading(false);
      }
    } else {
      setError("يجب تسجيل الدخول كعميل أولاً في التطبيق، ثم الضغط على هذا الزر لترقية الحساب.");
      setDevLoading(false);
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
        <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-primary/20 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-md flex flex-col gap-8 z-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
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
                <p className={cn("text-[9px] font-bold uppercase tracking-[0.2em]", isDark ? "text-blue-400/60" : "text-muted-foreground")}>نظام وصال – حماية وخصوصية مصرفية</p>
              </div>
            </div>

            {error && (
              <div className="mx-8 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-3 text-destructive text-xs font-bold animate-in shake duration-300">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="p-8 pt-4 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className={cn("text-[10px] font-black uppercase tracking-widest px-1 flex items-center gap-2", isDark ? "text-blue-300/50" : "text-muted-foreground")}>
                    <User className="w-3.5 h-3.5 text-primary" /> البريد الإلكتروني
                  </Label>
                  <Input 
                    required
                    type="email"
                    placeholder="email@bindowal.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={cn("h-12 font-bold text-right rounded-xl px-4 border-none shadow-inner", isDark ? "bg-white/5 text-white" : "bg-slate-100 text-foreground")}
                  />
                </div>

                <div className="space-y-2">
                   <Label className={cn("text-[10px] font-black uppercase tracking-widest flex items-center gap-2", isDark ? "text-blue-300/50" : "text-muted-foreground")}>
                    <Lock className="w-3.5 h-3.5 text-primary" /> كلمة المرور
                  </Label>
                   <Input 
                    required
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={cn("h-12 font-bold text-right rounded-xl px-4 border-none shadow-inner", isDark ? "bg-white/5 text-white" : "bg-slate-100 text-foreground")}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button 
                  type="submit" 
                  disabled={loading || devLoading}
                  className="w-full h-12 bg-premium-gradient border-none text-white font-black text-sm shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all rounded-xl gap-3"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>دخول الموظفين <ShieldCheck className="w-5 h-5" /></>}
                </Button>

                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border opacity-20" /></div>
                  <div className="relative flex justify-center text-[10px] uppercase"><span className={cn("px-4 font-black tracking-widest", isDark ? "bg-slate-900 text-muted-foreground" : "bg-white text-muted-foreground")}>للمطورين فقط</span></div>
                </div>

                <Button 
                  type="button"
                  onClick={handleDevLogin}
                  disabled={devLoading || loading}
                  variant="outline"
                  className="w-full h-12 border-primary/20 text-primary font-black text-[10px] rounded-xl hover:bg-primary/5 gap-2 uppercase tracking-tight"
                >
                  {devLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Wand2 className="w-4 h-4" /> ترقية الحساب الحالي إلى مدير عام (ADMIN)</>}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
        
        <div className="text-center">
           <p className={cn("text-[9px] font-bold uppercase tracking-[0.2em]", isDark ? "text-white/30" : "text-muted-foreground/60")}>تم التطوير بواسطة الإدارة التقنية - بنك بن دول © 2026</p>
        </div>
      </div>
    </main>
  );
}