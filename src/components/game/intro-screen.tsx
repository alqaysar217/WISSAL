'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Gamepad2, Play, Trophy } from "lucide-react";
import { Input } from '@/components/ui/input';

type IntroScreenProps = {
  onStart: (name: string, email?: string) => void;
  onShowLeaderboard: () => void;
};

export default function IntroScreen({ onStart, onShowLeaderboard }: IntroScreenProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleStart = () => {
    if (name.trim()) {
      onStart(name.trim(), email.trim());
    }
  }

  return (
    <div className="flex flex-col items-center justify-center text-center animate-in fade-in-0 zoom-in-95 duration-500">
      <Card className="w-full max-w-lg border-primary/20 shadow-lg shadow-primary/10">
        <CardHeader className="items-center pb-4">
          <div className="p-4 bg-primary/10 rounded-full mb-4">
            <Gamepad2 className="w-10 h-10 text-primary" />
          </div>
          <CardTitle className="font-headline text-6xl sm:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent py-2">
            قيمرز
          </CardTitle>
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
            onKeyDown={(e) => e.key === 'Enter' && handleStart()}
          />
           <Input 
            type="email"
            placeholder="بريدك الإلكتروني (اختياري)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="text-center text-lg h-12"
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
          <Button
            size="lg"
            variant="outline"
            className="w-full font-bold text-lg"
            onClick={onShowLeaderboard}
          >
            <Trophy className="ml-2 h-5 w-5" />
            عرض قائمة المتصدرين
          </Button>
          <p className="text-muted-foreground text-sm mt-2">
            لن يستغرق الأمر أكثر من دقيقتين.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
