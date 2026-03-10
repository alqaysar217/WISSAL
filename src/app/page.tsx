'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { surveyQuestions, SurveyOption, SurveyQuestion } from '@/lib/survey';
import IntroScreen from '@/components/game/intro-screen';
import GameHeader from '@/components/game/game-header';
import QuestionStage from '@/components/game/question-stage';
import CompletionScreen from '@/components/game/completion-screen';
import Leaderboard from '@/components/game/leaderboard';
import { useToast } from "@/hooks/use-toast";
import { useUser, useAuth, useFirestore } from '@/firebase';
import { signInAnonymously } from 'firebase/auth';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { submitSurvey } from './actions';

type GameState = 'intro' | 'playing' | 'finished' | 'leaderboard';
export type Answer = { question: string; answer: string; points: number };

export default function Home() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, loading: userLoading } = useUser();
  const [gameState, setGameState] = useState<GameState>('intro');
  const [playerName, setPlayerName] = useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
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
  
  const score = useMemo(() => answers.reduce((total, ans) => total + ans.points, 0), [answers]);

  const handleFinalSubmit = useCallback(async () => {
    if (!user || !firestore) {
      toast({
        variant: "destructive",
        title: "خطأ",
        description: "جلسة المستخدم غير صالحة. يرجى إعادة تحميل اللعبة.",
      });
      return;
    }

    try {
      // Save score to leaderboard
      const sessionData = {
        playerProfileId: user.uid,
        playerName: playerName,
        totalPointsEarned: score,
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(firestore, 'gameSessions'), sessionData);
      
      // Submit survey data to external action
      const surveyDataForSheet = {
        name: playerName,
        answers: answers.map(a => ({ question: a.question, answer: a.answer })),
      };
      await submitSurvey(surveyDataForSheet);

      toast({
        title: "تم حفظ نتيجتك بنجاح!",
        description: "أنت الآن في قائمة المتصدرين.",
      });

    } catch (error) {
      console.error("Error saving game session or submitting survey:", error);
      toast({
        variant: "destructive",
        title: "حدث خطأ",
        description: "لم نتمكن من حفظ نتيجتك. يرجى المحاولة مرة أخرى.",
      });
    }
  }, [score, playerName, user, firestore, toast, answers]);

  useEffect(() => {
    if (gameState === 'finished' && answers.length === surveyQuestions.length) {
      handleFinalSubmit();
    }
  }, [gameState, handleFinalSubmit, answers]);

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

  const handleRestart = useCallback(() => {
    setGameState('intro');
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setPlayerName('');
  }, []);
  
  const renderContent = () => {
    // Show loader until firebase auth is ready and we have a user
    if (userLoading || !user) {
      return (
        <div className="flex flex-col items-center justify-center text-center w-full max-w-lg">
            <Skeleton className="h-24 w-3/4 mb-4" />
            <Skeleton className="h-8 w-1/2 mb-6" />
            <Skeleton className="h-12 w-full mb-4" />
            <Skeleton className="h-10 w-full" />
        </div>
      );
    }
  
    switch (gameState) {
      case 'intro':
        return <IntroScreen onStart={handleStartGame} onShowLeaderboard={() => setGameState('leaderboard')} />;
      case 'leaderboard':
        return (
          <div className="w-full max-w-lg animate-in fade-in duration-500 flex flex-col gap-4">
            <Leaderboard />
            <Button onClick={() => setGameState('intro')} className="w-full">
              <ArrowRight className="ml-2 h-4 w-4" />
              العودة إلى البداية
            </Button>
          </div>
        );
      case 'playing':
        return surveyQuestions[currentQuestionIndex] ? (
          <div className="w-full max-w-3xl animate-in fade-in duration-500">
            <GameHeader 
              current={currentQuestionIndex + 1} 
              total={surveyQuestions.length} 
              score={score}
              playerName={playerName}
            />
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
            answers={answers}
            onRestart={handleRestart}
          />
        );
      default:
        return null;
    }
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-background p-4 sm:p-6 md:p-8 overflow-y-auto">
      <div className="w-full max-w-3xl mx-auto flex items-center justify-center">
        {renderContent()}
      </div>
    </main>
  );
}
