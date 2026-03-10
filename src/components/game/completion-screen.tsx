'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Award, Loader2, Mail, RotateCw, Star } from 'lucide-react';
import { useMemo } from 'react';

const formSchema = z.object({
  email: z.string().email({ message: "الرجاء إدخال بريد إلكتروني صحيح." }).optional().or(z.literal('')),
});

type CompletionScreenProps = {
  score: number;
  totalQuestions: number;
  onSubmit: (email?: string) => Promise<void>;
  isSubmitting: boolean;
  onRestart: () => void;
};

export default function CompletionScreen({ score, totalQuestions, onSubmit, isSubmitting, onRestart }: CompletionScreenProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: '' },
  });

  const { badge, description } = useMemo(() => {
    const averagePointsPerQuestion = 20; // Assuming max points is 20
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

  function onFormSubmit(values: z.infer<typeof formSchema>) {
    onSubmit(values.email);
  }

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
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onFormSubmit)} className="space-y-4">
              <p className="text-center text-muted-foreground text-sm">
                يمكنك إدخال بريدك الإلكتروني (اختياري) إذا أردت متابعة نتائج الاستبيان.
              </p>
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">البريد الإلكتروني</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="بريدك الإلكتروني (اختياري)" {...field} className="pl-10"/>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isSubmitting} className="w-full font-bold">
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    جاري الإرسال...
                  </>
                ) : (
                  'إرسال النتائج'
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex-col gap-4">
            <Button variant="outline" onClick={onRestart} className="w-full">
                <RotateCw className="ml-2 h-4 w-4" />
                إعادة التحدي
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
