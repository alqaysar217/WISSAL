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
  Mail,
  ShieldCheck
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useCustomer } from '@/context/customer-context';
import { cn } from '@/lib/utils';

export default function EditProfile() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang } = useCustomer();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isRtl = lang === 'ar';
  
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
    
    setDocumentNonBlocking(userProfileRef, {
      name,
      photoURL: photoPreview,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: t('update_success' as any),
        description: t('update_success_desc' as any),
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
    <div className="p-4 flex flex-col gap-6 animate-in fade-in duration-500 pb-20 max-w-md mx-auto relative min-h-full overflow-hidden bg-background text-foreground">
      <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.04] dark:opacity-[0.07]" 
        style={{ 
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='${isRtl ? '%230c46b1' : '%233b82f6'}' stroke-width='1'/%3E%3C/svg%3E")`,
          backgroundSize: '52px 45px'
        }} 
      />

      <div className="relative z-10 flex flex-col gap-6">
        <div className="flex items-center gap-4 mt-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-xl hover:bg-primary/10">
            <ArrowRight className={cn("w-6 h-6", !isRtl && "rotate-180")} />
          </Button>
          <h1 className="text-xl font-bold text-foreground tracking-tight">{t('edit_profile' as any)}</h1>
        </div>

        <div className="flex flex-col items-center gap-4 py-6">
          <div className="relative group">
            <Avatar className="w-28 h-28 border-4 border-card shadow-xl transition-all group-hover:brightness-90">
              <AvatarImage src={photoPreview || ""} />
              <AvatarFallback className="bg-premium-gradient text-white text-3xl font-bold">
                {name.charAt(0) || <User className="w-12 h-12" />}
              </AvatarFallback>
            </Avatar>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-xl shadow-lg border-2 border-card hover:scale-110 transition-transform"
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
          <p className="text-[11px] text-muted-foreground font-black uppercase tracking-widest">{t('change_photo_hint' as any)}</p>
        </div>

        <div className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex gap-3 mb-2 shadow-sm">
          <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
          <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
            {t('edit_profile_desc' as any)}
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <div className="space-y-2">
            <Label className="text-xs font-black text-muted-foreground flex items-center gap-2 px-1 uppercase tracking-wider">
              <User className="w-3.5 h-3.5 text-primary" /> {t('full_name')}
            </Label>
            <Input 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-14 rounded-xl border-primary/10 bg-card/80 backdrop-blur-sm shadow-sm text-base font-bold focus:ring-4 focus:ring-primary/5 transition-all"
              placeholder={t('full_name')}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-black text-muted-foreground flex items-center gap-2 opacity-50 px-1 uppercase tracking-wider">
              <Phone className="w-3.5 h-3.5 text-primary" /> {t('phone_readonly' as any)}
            </Label>
            <Input 
              disabled
              value={phone}
              className="h-14 rounded-xl border-primary/10 bg-muted/40 text-base font-bold ltr text-right opacity-60 cursor-not-allowed"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-black text-muted-foreground flex items-center gap-2 opacity-50 px-1 uppercase tracking-wider">
              <Mail className="w-3.5 h-3.5 text-primary" /> {t('email_readonly' as any)}
            </Label>
            <Input 
              disabled
              value={profile?.email || `${phone}@wissal.bank`}
              className="h-14 rounded-xl border-primary/10 bg-muted/40 text-base font-medium ltr text-left opacity-60 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="pt-8">
          <Button 
            className="w-full h-14 rounded-xl text-base font-black shadow-xl shadow-primary/20 bg-premium-gradient border-none active:scale-[0.98] transition-all"
            onClick={handleSave}
            disabled={isSaving || !name}
          >
            {isSaving ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <div className="flex items-center gap-2 uppercase tracking-wide">
                {t('save_changes' as any)} <Check className="w-5 h-5" />
              </div>
            )}
          </Button>
          <Button 
            variant="ghost" 
            className="w-full h-12 mt-2 rounded-xl text-muted-foreground font-bold hover:bg-muted"
            onClick={() => router.back()}
          >
            {t('cancel')}
          </Button>
        </div>
      </div>
    </div>
  );
}
