'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Gamepad2 } from "lucide-react";

type IntroScreenProps = {
  onStart: () => void;
};

export default function IntroScreen({ onStart }: IntroScreenProps) {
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
          <Button 
            size="lg" 
            className="w-full font-bold text-lg animate-pulse-glow"
            onClick={onStart}
          >
            ابدأ التحدي!
          </Button>
          <p className="text-muted-foreground text-sm mt-4">
            لن يستغرق الأمر أكثر من دقيقتين.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
