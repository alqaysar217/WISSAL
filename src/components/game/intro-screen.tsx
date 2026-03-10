'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Gamepad2, Loader2 } from "lucide-react";
import { useAuth } from '@/firebase';
import { GoogleAuthProvider, signInWithPopup, User } from 'firebase/auth';
import { useToast } from "@/hooks/use-toast";

type IntroScreenProps = {
  onStart: () => void;
  user: User | null;
};

export default function IntroScreen({ onStart, user }: IntroScreenProps) {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const auth = useAuth();
  const { toast } = useToast();

  const handleSignIn = async () => {
    if (!auth) return;
    setIsSigningIn(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.error("Error signing in with Google", error);
      let description = "حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.";
      if (error.code === 'auth/operation-not-allowed') {
        description = "يبدو أن تسجيل الدخول عبر جوجل غير مفعّل في إعدادات المشروع. سأحاول إصلاح ذلك.";
      }
      toast({
        variant: "destructive",
        title: "خطأ في تسجيل الدخول",
        description: description,
      });
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center text-center animate-in fade-in-0 zoom-in-95 duration-500">
      <Card className="w-full max-w-lg border-primary/20 shadow-lg shadow-primary/10">
        <CardHeader className="items-center">
          <div className="p-4 bg-primary/10 rounded-full mb-4">
            <Gamepad2 className="w-10 h-10 text-primary" />
          </div>
          <CardTitle className="font-headline text-4xl text-primary">تحدي القيمرز قبل النوم</CardTitle>
          <CardDescription className="text-lg text-foreground/80 mt-2">
            مغامرة سريعة من 8 أسئلة تكشف عاداتك في اللعب ليلاً. هل أنت مستعد؟
          </CardDescription>
        </CardHeader>
        <CardContent>
          {user ? (
            <Button
              size="lg"
              className="w-full font-bold text-lg animate-pulse-glow"
              onClick={onStart}
            >
              ابدأ التحدي!
            </Button>
          ) : (
            <Button
              size="lg"
              className="w-full font-bold text-lg"
              onClick={handleSignIn}
              disabled={isSigningIn}
            >
              {isSigningIn ? (
                <>
                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  جاري تسجيل الدخول...
                </>
              ) : (
                'سجل الدخول عبر جوجل للبدء'
              )}
            </Button>
          )}
          <p className="text-muted-foreground text-sm mt-4">
            {user ? "لن يستغرق الأمر أكثر من دقيقتين." : "لن نشارك بريدك الإلكتروني مع أي شخص."}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
