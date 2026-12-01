'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  User, 
  Camera, 
  ArrowRight, 
  Check, 
  Loader2,
  Phone,
  Mail
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function EditProfile() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile, isLoading } = useDoc(userProfileRef);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setPhone(profile.phone || '');
      setPhotoPreview(profile.photoURL || null);
    }
  }, [profile]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!userProfileRef || !user) return;
    setIsSaving(true);
    
    // استخدام setDocumentNonBlocking مع merge: true لضمان إنشاء المستند إذا لم يكن موجوداً
    setDocumentNonBlocking(userProfileRef, {
      name,
      phone,
      photoURL: photoPreview,
      role: profile?.role || 'CUSTOMER', // الحفاظ على الدور الحالي أو تعيينه كعميل
      updatedAt: new Date().toISOString()
    }, { merge: true });

    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: 'تم التحديث بنجاح',
        description: 'تم حفظ تغييرات ملفك الشخصي.',
      });
      router.back();
    }, 1000);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 flex flex-col gap-6 animate-in fade-in duration-500 pb-20 max-w-md mx-auto relative min-h-full overflow-hidden">
      {/* Hexagonal Tech Background Pattern */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.04]" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
            backgroundSize: '52px 45px'
          }} 
        />
        <div className="absolute top-[-5%] left-[-10%] w-[300px] h-[300px] bg-primary/5 rounded-full blur-[80px]" />
        <div className="absolute bottom-[10%] right-[-5%] w-[250px] h-[250px] bg-primary/5 rounded-full blur-[80px]" />
      </div>

      <div className="relative z-10 flex flex-col gap-6">
        <div className="flex items-center gap-4 mt-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-xl">
            <ArrowRight className="w-6 h-6" />
          </Button>
          <h1 className="text-xl font-bold text-foreground">البيانات الشخصية</h1>
        </div>

        {/* Avatar Section */}
        <div className="flex flex-col items-center gap-4 py-6">
          <div className="relative group">
            <Avatar className="w-28 h-28 border-4 border-white shadow-xl transition-all group-hover:brightness-90">
              <AvatarImage src={photoPreview || ""} />
              <AvatarFallback className="bg-premium-gradient text-white text-3xl font-bold">
                {name.charAt(0) || <User className="w-12 h-12" />}
              </AvatarFallback>
            </Avatar>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-xl shadow-lg border-2 border-white hover:scale-110 transition-transform"
            >
              <Camera className="w-5 h-5" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleImageChange} 
            />
          </div>
          <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-wider">اضغط لتغيير الصورة الشخصية</p>
        </div>

        {/* Form Section */}
        <div className="flex flex-col gap-5">
          <div className="space-y-2">
            <Label className="text-xs font-bold text-muted-foreground mr-1 flex items-center gap-2">
              <User className="w-3.5 h-3.5" /> الاسم الكامل
            </Label>
            <Input 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-14 rounded-xl border-primary/10 bg-white/80 backdrop-blur-sm shadow-sm text-base font-bold focus:bg-white transition-all"
              placeholder="أدخل اسمك الكامل"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-bold text-muted-foreground mr-1 flex items-center gap-2">
              <Phone className="w-3.5 h-3.5" /> رقم الهاتف
            </Label>
            <Input 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-14 rounded-xl border-primary/10 bg-white/80 backdrop-blur-sm shadow-sm text-base font-bold ltr text-right focus:bg-white transition-all"
              placeholder="05XXXXXXXX"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-bold text-muted-foreground mr-1 flex items-center gap-2">
              <Mail className="w-3.5 h-3.5" /> البريد الإلكتروني
            </Label>
            <Input 
              disabled
              value={user?.email || user?.phoneNumber || 'customer@bindowal.com'}
              className="h-14 rounded-xl border-primary/10 bg-secondary/30 text-base font-medium opacity-70"
            />
          </div>
        </div>

        <div className="pt-8">
          <Button 
            className="w-full h-14 rounded-xl text-base font-bold shadow-xl shadow-primary/20 bg-premium-gradient border-none active:scale-[0.98] transition-all"
            onClick={handleSave}
            disabled={isSaving || !name}
          >
            {isSaving ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>حفظ التغييرات <Check className="w-5 h-5 mr-2" /></>
            )}
          </Button>
          <Button 
            variant="ghost" 
            className="w-full h-12 mt-2 rounded-xl text-muted-foreground font-bold"
            onClick={() => router.back()}
          >
            إلغاء
          </Button>
        </div>
      </div>
    </div>
  );
}
