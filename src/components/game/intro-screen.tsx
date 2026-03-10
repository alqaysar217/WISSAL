'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Gamepad2, Play } from "lucide-react";
import { Input } from '@/components/ui/input';

type IntroScreenProps = {
  onStart: (name: string) => void;
};

export default function IntroScreen({ onStart }: IntroScreenProps) {
  const [name, setName] = useState('');

  const handleStart = () => {
    if (name.trim()) {
      onStart(name.trim());
    }
  }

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
        <CardContent className="flex flex-col gap-4">
          <Input 
            type="text"
            placeholder="اكتب اسمك هنا..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="text-center text-lg h-12"
            maxLength={20}
          />
          <Button
            size="lg"
            className="w-full font-bold text-lg"
            onClick={handleStart}
            disabled={!name.trim()}
          >
            <Play className="ml-2 h-5 w-5" />
            ابدأ التحدي!
          </Button>
          <p className="text-muted-foreground text-sm mt-2">
            لن يستغرق الأمر أكثر من دقيقتين.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
