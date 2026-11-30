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
  Building2,
  ChevronLeft
} from 'lucide-react';
import placeholderImages from '@/lib/placeholder-images.json';
import { cn } from '@/lib/utils';

export default function ERPLoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate authentication process
    setTimeout(() => {
      setLoading(false);
      router.push('/erp');
    }, 1500);
  };

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Premium Tech Background Pattern */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
        <div className="absolute inset-0" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%233b82f6' stroke-width='1'/%3E%3C/svg%3E")`,
            backgroundSize: '52px 45px'
          }} 
        />
        {/* Deep Luxury Blue Glows */}
        <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-primary/20 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-md flex flex-col gap-8 z-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        {/* Brand Identity Header */}
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="relative w-56 h-24">
             <Image 
                src={placeholderImages.appLogo.src} 
                alt="Bin Dowal Bank" 
                fill 
                className="object-contain brightness-0 invert" 
                priority
              />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-white tracking-tight uppercase">نظام وصال الإداري</h1>
            <p className="text-blue-400/60 text-[10px] font-bold uppercase tracking-[0.3em]">بوابة الموظفين والامتثال الرقابي</p>
          </div>
        </div>

        {/* Login Card */}
        <Card className="border-white/5 bg-white/5 backdrop-blur-2xl shadow-2xl overflow-hidden rounded-2xl">
          <div className="h-1.5 w-full bg-premium-gradient" />
          <CardContent className="p-8">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-5">
                {/* Employee ID / Email */}
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-blue-300/50 tracking-widest px-1 flex items-center gap-2">
                    <User className="w-3.5 h-3.5" /> الرقم الوظيفي / البريد
                  </Label>
                  <div className="relative group">
                    <Input 
                      required
                      placeholder="EMP-XXXXX"
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value)}
                      className="h-14 bg-white/5 border-white/10 text-white font-bold placeholder:text-white/20 focus:ring-4 focus:ring-primary/20 transition-all rounded-xl pl-12 pr-4 ltr text-left"
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-primary transition-colors">
                       <User className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-2">
                   <div className="flex justify-between items-center px-1">
                      <Label className="text-[10px] font-black uppercase text-blue-300/50 tracking-widest flex items-center gap-2">
                        <Lock className="w-3.5 h-3.5" /> كلمة المرور
                      </Label>
                      <button type="button" className="text-[9px] font-bold text-blue-400 hover:text-blue-300 transition-colors uppercase">نسيت كلمة السر؟</button>
                   </div>
                  <div className="relative group">
                    <Input 
                      required
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-14 bg-white/5 border-white/10 text-white font-bold placeholder:text-white/20 focus:ring-4 focus:ring-primary/20 transition-all rounded-xl pl-12 pr-4 ltr text-left"
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-primary transition-colors">
                       <Lock className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Login Action */}
              <Button 
                type="submit" 
                disabled={loading || !employeeId || !password}
                className="w-full h-14 bg-premium-gradient border-none text-white font-black text-md shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all rounded-xl gap-3"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>دخول النظام <ShieldCheck className="w-5 h-5" /></>}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Technical Footer Details */}
        <div className="flex flex-col items-center gap-6">
           <div className="flex items-center gap-8 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
              <div className="flex items-center gap-2 text-white text-[10px] font-bold">
                 <ShieldCheck className="w-4 h-4 text-blue-500" />
                 <span>تشفير AES-256</span>
              </div>
              <div className="w-px h-3 bg-white/10" />
              <div className="flex items-center gap-2 text-white text-[10px] font-bold">
                 <Building2 className="w-4 h-4 text-blue-500" />
                 <span>امتثال KYC</span>
              </div>
           </div>

           <div className="text-center space-y-2">
              <p className="text-[9px] text-white/30 font-bold uppercase tracking-[0.2em]">تم التطوير بواسطة الإدارة التقنية - بنك بن دول © 2026</p>
              <div className="flex items-center justify-center gap-4 text-[9px] text-white/20">
                 <button className="hover:text-white/40 transition-colors">اتفاقية الاستخدام</button>
                 <span className="w-1 h-1 bg-white/10 rounded-full" />
                 <button className="hover:text-white/40 transition-colors">سياسة الخصوصية</button>
                 <span className="w-1 h-1 bg-white/10 rounded-full" />
                 <button className="hover:text-white/40 transition-colors">دعم الموظفين</button>
              </div>
           </div>
        </div>
      </div>
    </main>
  );
}