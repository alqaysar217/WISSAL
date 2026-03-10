'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from '@/components/ui/badge';
import { RotateCw, Camera, Share2, Gamepad2 } from 'lucide-react';
import { useMemo, useRef, useCallback } from 'react';
import Leaderboard from "./leaderboard";
import { surveyQuestions, SurveyOption } from '@/lib/survey';
import type { Answer } from '@/app/page';
import { cn } from "@/lib/utils";
import html2canvas from "html2canvas";
import { useToast } from "@/hooks/use-toast";

type CompletionScreenProps = {
  score: number;
  answers: Answer[];
  onRestart: () => void;
};

const AnswerSummaryItem = ({ answer }: { answer: Answer & { icon?: React.ElementType } }) => {
  const Icon = answer.icon;
  return (
    <div className="flex items-center gap-4 p-3 bg-card rounded-lg border">
      {Icon && <Icon className="w-6 h-6 text-primary shrink-0" />}
      <div className="text-right">
        <p className="text-muted-foreground text-sm">{answer.question}</p>
        <p className="font-bold">{answer.answer}</p>
      </div>
      <div className="mr-auto text-left">
        <Badge variant="outline" className="text-primary border-primary/50">{answer.points} نقطة</Badge>
      </div>
    </div>
  );
};

export default function CompletionScreen({ score, answers, onRestart }: CompletionScreenProps) {
  const summaryCardRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const fullAnswers = useMemo(() => {
    return answers.map(answer => {
      const question = surveyQuestions.find(q => q.question === answer.question);
      const option = question?.options.find(o => o.text === answer.answer);
      return { ...answer, icon: option?.icon };
    });
  }, [answers]);

  const { badge, description } = useMemo(() => {
    if (score > 120) {
      return { badge: 'خبير اللعب الليلي', description: 'أنت تعرف كيف توازن بين اللعب والراحة!' };
    }
    if (score > 80) {
      return { badge: 'اللاعب المتوازن', description: 'أنت في الطريق الصحيح نحو عادات صحية!' };
    }
    return { badge: 'محارب الليل', description: 'اللعب ممتع، لكن لا تنسى نومك يا بطل!' };
  }, [score]);

  const handleScreenshot = useCallback(() => {
    if (!summaryCardRef.current) return;
    
    toast({ title: '📸 جاري التقاط الصورة...' });

    html2canvas(summaryCardRef.current, { 
      backgroundColor: '#1a1a1c', // Dark background for the canvas
      useCORS: true,
      scale: 2 // Higher resolution
    }).then(canvas => {
      const link = document.createElement('a');
      link.download = 'gamers-night-challenge-result.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
  }, []);
  
  const handleShare = useCallback(async () => {
    const shareData = {
      title: 'تحدي القيمرز قبل النوم',
      text: 'تحدي القيمرز قبل النوم! 🎮✨ اكتشف نتيجتي مع @mahmoud_codes',
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // Fallback for browsers that don't support Web Share API
        await navigator.clipboard.writeText(shareData.text);
        toast({
          title: "تم نسخ النص!",
          description: "الصق النص لمشاركته مع أصدقائك.",
        });
      }
    } catch (error) {
      console.error('Error sharing:', error);
      toast({
        variant: "destructive",
        title: "خطأ في المشاركة",
        description: "لم نتمكن من مشاركة نتيجتك.",
      });
    }
  }, [toast]);


  return (
    <div className="animate-in fade-in-0 zoom-in-95 duration-500 w-full flex flex-col items-center gap-6 py-8">
      <div ref={summaryCardRef} className="w-full max-w-lg p-2">
        <Card className="w-full mx-auto border-primary/20 shadow-lg shadow-primary/10 bg-card">
           <CardHeader className="text-center items-center pb-4">
            <CardTitle className="font-headline text-3xl sm:text-4xl mt-2">
              🎮 نتيجة تحدي القيمرز قبل النوم!
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-center">
             <div className="my-4 text-center">
                <p className="text-7xl font-bold text-primary">{score}</p>
                <p className="text-muted-foreground">نقطة</p>
            </div>
            
            <div className="flex flex-col gap-3">
              {fullAnswers.map((answer, index) => (
                <AnswerSummaryItem key={index} answer={answer} />
              ))}
            </div>

            <div className="mt-6">
              <Badge className="py-2 px-4 text-md bg-accent text-accent-foreground">{badge}</Badge>
              <p className="text-foreground/80 mt-2">{description}</p>
            </div>

            {/* Hidden for screenshot */}
            <div className="absolute bottom-4 left-4 flex items-center gap-2 text-muted-foreground/50">
               <Gamepad2 size={16}/>
               <span className="font-headline text-lg">قيمرز</span>
            </div>
          </CardContent>
        </Card>
      </div>

       <Card className="w-full max-w-lg">
        <CardFooter className="flex flex-col sm:flex-row gap-2 p-4">
            <Button onClick={handleScreenshot} className="w-full" variant="outline">
                <Camera className="ml-2 h-4 w-4" />
                التقط النتيجة
            </Button>
            <Button onClick={handleShare} className="w-full">
                <Share2 className="ml-2 h-4 w-4" />
                شاركها
            </Button>
        </CardFooter>
        <CardFooter className="px-4 pb-4">
            <Button variant="secondary" onClick={onRestart} className="w-full">
                <RotateCw className="ml-2 h-4 w-4" />
                إعادة التحدي
            </Button>
        </CardFooter>
       </Card>

      <div className="w-full max-w-lg">
        <Leaderboard />
      </div>
    </div>
  );
}
