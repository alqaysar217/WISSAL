'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { surveyQuestions, SurveyOption, SurveyQuestion } from '@/lib/survey';
import IntroScreen from '@/components/game/intro-screen';
import GameHeader from '@/components/game/game-header';
import QuestionStage from '@/components/game/question-stage';
import CompletionScreen from '@/components/game/completion-screen';
import { submitSurvey } from '@/app/actions';
import { useToast } from "@/hooks/use-toast";
import { useUser, useAuth } from '@/firebase';
import { signInAnonymously } from 'firebase/auth';
import { Skeleton } from '@/components/ui/skeleton';

type GameState = 'intro' | 'playing' | 'finished';
export type Answer = { question: string; answer: string; points: number };

export default function Home() {
  const auth = useAuth();
  const { user, loading: userLoading } = useUser();
  const [gameState, setGameState] = useState<GameState>('intro');
  const [playerName, setPlayerName] = useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!user && !userLoading && auth) {
      signInAnonymously(auth).catch((error) => {
        console.error("Anonymous sign-in failed", error);
        toast({
          variant: "destructive",
          title: "فشل تسجيل الدخول",
          description: "لم نتمكن من بدء جلسة لعب. يرجى تحديث الصفحة.",
        });
      });
    }
  }, [user, userLoading, auth, toast]);

  const handleStartGame = useCallback((name: string) => {
    if (name.trim()) {
      setPlayerName(name.trim());
      setGameState('playing');
    }
  }, []);

  const handleAnswerSelect = useCallback((option: SurveyOption, question: SurveyQuestion) => {
    setAnswers(prev => [...prev, { question: question.question, answer: option.text, points: option.points }]);
    
    setTimeout(() => {
      if (currentQuestionIndex < surveyQuestions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        setGameState('finished');
      }
    }, 300);
  }, [currentQuestionIndex]);
  
  const score = useMemo(() => answers.reduce((total, ans) => total + ans.points, 0), [answers]);

  const handleFinalSubmit = useCallback(async () => {
    if (!user) {
        toast({
            variant: "destructive",
            title: "خطأ",
            description: "جلسة المستخدم غير صالحة. يرجى إعادة تحميل اللعبة.",
        });
        return;
    }
    if (submitted) return;

    setIsSubmitting(true);
    const result = await submitSurvey({ 
      answers: answers.map(({ question, answer }) => ({ question, answer })), 
      name: playerName
    });
    setIsSubmitting(false);
    setSubmitted(true);

    if (result.success) {
      toast({
        title: "تم بنجاح!",
        description: result.message,
      });
    } else {
      toast({
        variant: "destructive",
        title: "حدث خطأ",
        description: result.message,
      });
    }
  }, [answers, toast, user, submitted, playerName]);

  useEffect(() => {
    if (gameState === 'finished') {
      handleFinalSubmit();
    }
  }, [gameState, handleFinalSubmit]);


  const handleRestart = useCallback(() => {
    setGameState('intro');
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setSubmitted(false);
    setPlayerName('');
  }, []);
  
  const renderContent = () => {
    // Show loader until firebase auth is ready and we have a user (anonymous or not)
    if (userLoading || !user) {
      return (
        <div className="flex flex-col items-center justify-center text-center w-full max-w-lg">
            <Skeleton className="h-16 w-16 rounded-full mb-4" />
            <Skeleton className="h-10 w-3/4 mb-2" />
            <Skeleton className="h-6 w-1/2 mb-4" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-4 w-1/3 mt-4" />
        </div>
      );
    }
  
    switch (gameState) {
      case 'intro':
        return <IntroScreen onStart={handleStartGame} />;
      case 'playing':
        return surveyQuestions[currentQuestionIndex] ? (
          <div className="w-full animate-in fade-in duration-500">
            <GameHeader current={currentQuestionIndex + 1} total={surveyQuestions.length} score={score} />
            <QuestionStage
              key={currentQuestionIndex}
              question={surveyQuestions[currentQuestionIndex]}
              onAnswer={handleAnswerSelect}
            />
          </div>
        ) : null;
      case 'finished':
        return (
          <CompletionScreen
            score={score}
            totalQuestions={surveyQuestions.length}
            isSubmitting={isSubmitting || !submitted}
            onRestart={handleRestart}
          />
        );
      default:
        return null;
    }
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-background p-4 sm:p-6 md:p-8 overflow-hidden">
      <div className="w-full max-w-3xl mx-auto flex items-center justify-center">
        {renderContent()}
      </div>
    </main>
  );
}
