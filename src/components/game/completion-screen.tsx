'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from '@/components/ui/badge';
import { Award, Loader2, RotateCw } from 'lucide-react';
import { useMemo } from 'react';

type CompletionScreenProps = {
  score: number;
  totalQuestions: number;
  isSubmitting: boolean;
  onRestart: () => void;
};

export default function CompletionScreen({ score, totalQuestions, isSubmitting, onRestart }: CompletionScreenProps) {
  const { badge, description } = useMemo(() => {
    const averagePointsPerQuestion = 20;
    const maxScore = totalQuestions * averagePointsPerQuestion;
    const percentage = (score / maxScore) * 100;
    
    if (percentage > 75) {
      return { badge: 'خبير اللعب الليلي', description: 'أنت تعرف كيف توازن بين اللعب والراحة!' };
    }
    if (percentage > 40) {
      return { badge: 'اللاعب المتوازن', description: 'أنت في الطريق الصحيح نحو عادات صحية!' };
    }
    return { badge: 'محارب الليل', description: 'اللعب ممتع، لكن لا تنسى نومك يا بطل!' };
  }, [score, totalQuestions]);

  return (
    <div className="animate-in fade-in-0 zoom-in-95 duration-500">
      <Card className="w-full max-w-lg mx-auto border-primary/20 shadow-lg shadow-primary/10">
        <CardHeader className="text-center items-center">
          <Award className="w-16 h-16 text-accent animate-pulse" />
          <CardTitle className="font-headline text-4xl mt-4">أنهيت التحدي!</CardTitle>
          <CardDescription className="text-lg">هذه هي نتيجتك النهائية:</CardDescription>
          <div className="my-4">
            <p className="text-6xl font-bold text-primary">{score}</p>
            <p className="text-muted-foreground">نقطة</p>
          </div>
          <Badge className="py-2 px-4 text-md bg-accent text-accent-foreground">{badge}</Badge>
          <p className="text-foreground/80 mt-2">{description}</p>
        </CardHeader>
        <CardContent className="text-center">
          {isSubmitting ? (
            <div className="flex items-center justify-center text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              جاري إرسال نتائجك...
            </div>
          ) : (
            <p className="text-muted-foreground">تم إرسال نتائجك بنجاح. شكراً لمشاركتك!</p>
          )}
        </CardContent>
        <CardFooter className="flex-col gap-4 pt-4">
            <Button variant="outline" onClick={onRestart} className="w-full">
                <RotateCw className="ml-2 h-4 w-4" />
                إعادة التحدي
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
