'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from '@/components/ui/badge';
import { RotateCw, Camera, Share2, Star } from 'lucide-react';
import { useMemo, useRef, useCallback } from 'react';
import Leaderboard from "./leaderboard";
import { surveyQuestions } from '@/lib/survey';
import type { SurveyAnswer } from '@/app/page';
import html2canvas from "html2canvas";
import { useToast } from "@/hooks/use-toast";

type CompletionScreenProps = {
  challengeScore: number;
  surveyAnswers: SurveyAnswer[];
  onRestart: () => void;
};

const AnswerSummaryItem = ({ answer }: { answer: SurveyAnswer & { icon?: React.ElementType } }) => {
  const Icon = answer.icon;
  return (
    <div className="flex items-center gap-4 p-3 bg-card/80 backdrop-blur-sm rounded-lg border">
      {Icon && (
        <div className="p-2 bg-primary/10 rounded-md">
          <Icon className="w-6 h-6 text-primary shrink-0" />
        </div>
      )}
      <div className="text-right flex-grow">
        <p className="text-muted-foreground text-sm">{answer.question}</p>
        <p className="font-bold">{answer.answer}</p>
      </div>
      <div className="mr-auto text-left pl-2">
        <Badge variant="outline" className="text-accent-foreground bg-accent/20 border-accent/50">{answer.points} بصيرة</Badge>
      </div>
    </div>
  );
};

export default function CompletionScreen({ challengeScore, surveyAnswers, onRestart }: CompletionScreenProps) {
  const summaryCardRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const fullAnswers = useMemo(() => {
    return surveyAnswers.map(answer => {
      const question = surveyQuestions.find(q => q.question === answer.question);
      const option = question?.options.find(o => o.text === answer.answer);
      return { ...answer, icon: option?.icon };
    });
  }, [surveyAnswers]);

  const { badge, description } = useMemo(() => {
    if (challengeScore >= 80) {
        return { badge: 'خبير الألعاب', description: 'معلوماتك قوية في عالم الألعاب!' };
    }
    if (challengeScore >= 40) {
        return { badge: 'لاعب متمكن', description: 'أداء رائع! لديك معرفة جيدة بالألعاب.' };
    }
    return { badge: 'لاعب طموح', description: 'واصل اللعب لتصبح خبيراً!' };
  }, [challengeScore]);

  const handleScreenshot = useCallback(() => {
    if (!summaryCardRef.current) return;
    
    toast({ title: '📸 جاري التقاط الصورة...' });

    html2canvas(summaryCardRef.current, { 
      backgroundColor: '#202D3A', // Matches new dark theme bg
      useCORS: true,
      scale: 2
    }).then(canvas => {
      const link = document.createElement('a');
      link.download = 'gamers-night-challenge-result.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
  }, [toast]);
  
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
        await navigator.clipboard.writeText(shareData.text + ' ' + shareData.url);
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
      <div ref={summaryCardRef} className="w-full max-w-lg p-1.5 bg-gradient-to-br from-primary via-fuchsia-500 to-accent rounded-lg shadow-2xl shadow-primary/20">
        <div className="w-full mx-auto bg-card p-6 rounded-md">
           <CardHeader className="text-center items-center pb-4 p-0">
            <CardTitle className="font-headline text-3xl sm:text-4xl font-bold mt-2">
              🎮 نتيجة تحدي القيمرز!
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-center p-0">
             <div className="my-6 text-center">
                <p className="text-sm text-muted-foreground font-bold">نتيجة التحدي</p>
                <p className="text-7xl font-bold text-primary flex items-center justify-center gap-2">
                    {challengeScore}
                    <Star className="w-12 h-12 text-accent fill-accent" />
                </p>
                <div className="mt-4">
                  <Badge className="py-2 px-4 text-md bg-accent text-accent-foreground shadow-md">{badge}</Badge>
                  <p className="text-foreground/80 mt-2">{description}</p>
                </div>
            </div>
            
            <div className="text-center my-4">
                <h3 className="font-headline text-xl text-primary font-bold mb-2">ملخص عاداتك</h3>
                <p className="text-muted-foreground text-sm">هذه مجرد رؤى ولا تؤثر على نتيجتك.</p>
            </div>

            <div className="flex flex-col gap-3">
              {fullAnswers.map((answer, index) => (
                <AnswerSummaryItem key={index} answer={answer} />
              ))}
            </div>
          </CardContent>
        </div>
      </div>

       <Card className="w-full max-w-lg shadow-lg">
        <CardFooter className="flex flex-col sm:flex-row gap-4 p-4">
            <Button onClick={handleScreenshot} className="w-full animate-pulse-glow shadow-lg shadow-primary/30" variant="outline">
                <Camera className="ml-2 h-4 w-4" />
                التقط النتيجة
            </Button>
            <Button onClick={handleShare} className="w-full shadow-lg shadow-primary/40">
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
