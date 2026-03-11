'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { surveyQuestions, SurveyOption, SurveyQuestion } from '@/lib/survey';
import { ChallengeQuestion, ChallengeOption } from '@/lib/challenge';
import IntroScreen from '@/components/game/intro-screen';
import GameHeader from '@/components/game/game-header';
import QuestionStage from '@/components/game/question-stage';
import ChallengeStage from '@/components/game/challenge-stage';
import CompletionScreen from '@/components/game/completion-screen';
import Leaderboard from '@/components/game/leaderboard';
import GameHub from '@/components/game/game-hub';
import { useToast } from "@/hooks/use-toast";
import { useUser, useAuth, useFirestore } from '@/firebase';
import { signInAnonymously } from 'firebase/auth';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { submitSurvey } from './actions';
import { cn } from '@/lib/utils';

type GameState = 'intro' | 'playing' | 'game_menu' | 'challenge' | 'finished' | 'leaderboard';
export type SurveyAnswer = { question: string; answer: string; points: number, icon?: React.ElementType };
export type ChallengeAnswer = { question: string; answered: string; isCorrect: boolean };

export default function Home() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, loading: userLoading } = useUser();
  
  const [gameState, setGameState] = useState<GameState>('intro');
  const [playerName, setPlayerName] = useState('');

  // Survey state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [surveyAnswers, setSurveyAnswers] = useState<SurveyAnswer[]>([]);
  
  // Challenge state
  const [challengeQuestions, setChallengeQuestions] = useState<ChallengeQuestion[]>([]);
  const [currentChallengeIndex, setCurrentChallengeIndex] = useState(0);
  const [challengeAnswers, setChallengeAnswers] = useState<ChallengeAnswer[]>([]);
  const [challengeScore, setChallengeScore] = useState(0);
  const [challengeTitle, setChallengeTitle] = useState('');
  const [completedChallenges, setCompletedChallenges] = useState<string[]>([]);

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
  
  const surveyScore = useMemo(() => surveyAnswers.reduce((total, ans) => total + ans.points, 0), [surveyAnswers]);
  const finalScore = useMemo(() => surveyScore + challengeScore, [surveyScore, challengeScore]);

  const handleFinalSubmit = useCallback(async () => {
    if (!user || !firestore) {
      toast({ variant: "destructive", title: "خطأ", description: "جلسة المستخدم غير صالحة." });
      return;
    }

    try {
      const sessionData = {
        playerProfileId: user.uid,
        playerName: playerName,
        totalPointsEarned: finalScore,
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(firestore, 'gameSessions'), sessionData);
      
      const dataForSheet = {
        name: playerName,
        surveyAnswers: surveyAnswers.map(a => ({ question: a.question, answer: a.answer })),
        challengeAnswers: challengeAnswers.map(a => ({ question: a.question, answered: a.answered, isCorrect: a.isCorrect })),
        finalScore: finalScore,
      };
      await submitSurvey(dataForSheet);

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
  }, [finalScore, playerName, user, firestore, toast, surveyAnswers, challengeAnswers]);

  useEffect(() => {
    // Submit score only when moving to 'finished' state and having completed a challenge.
    if (gameState === 'finished' && challengeAnswers.length > 0) {
      handleFinalSubmit();
    }
  }, [gameState, handleFinalSubmit, challengeAnswers.length]);

  const handleStartGame = useCallback((name: string) => {
    if (name.trim()) {
      setPlayerName(name.trim());
      setGameState('playing');
    }
  }, []);
  
  const handleSelectGame = useCallback((questions: ChallengeQuestion[], gameTitle: string) => {
    setChallengeQuestions(questions);
    setChallengeTitle(gameTitle);
    setCurrentChallengeIndex(0);
    setGameState('challenge');
  }, []);

  const handleSurveyAnswerSelect = useCallback((option: SurveyOption, question: SurveyQuestion) => {
    setSurveyAnswers(prev => [...prev, { question: question.question, answer: option.text, points: option.points }]);
    
    setTimeout(() => {
      if (currentQuestionIndex < surveyQuestions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        setGameState('game_menu');
      }
    }, 300);
  }, [currentQuestionIndex]);

  const handleChallengeAnswer = useCallback((option: ChallengeOption) => {
    const question = challengeQuestions[currentChallengeIndex];
    if (option.isCorrect) {
        setChallengeScore(prev => prev + question.points);
    } else {
        setChallengeScore(prev => prev - question.points);
    }
    setChallengeAnswers(prev => [...prev, { question: question.question, answered: option.text, isCorrect: option.isCorrect }]);
  }, [currentChallengeIndex, challengeQuestions]);

  const handleNextChallengeQuestion = useCallback(() => {
    if (currentChallengeIndex < challengeQuestions.length - 1) {
        setCurrentChallengeIndex(prev => prev + 1);
    } else {
        const newCompleted = [...completedChallenges, challengeTitle];
        setCompletedChallenges(newCompleted);

        if (newCompleted.length === 4) {
            setGameState('finished');
        } else {
            setGameState('game_menu');
        }
    }
  }, [currentChallengeIndex, challengeQuestions.length, challengeTitle, completedChallenges]);

  const handleRestart = useCallback(() => {
    setGameState('intro');
    setCurrentQuestionIndex(0);
    setSurveyAnswers([]);
    setCurrentChallengeIndex(0);
    setChallengeAnswers([]);
    setChallengeScore(0);
    setPlayerName('');
    setChallengeQuestions([]);
    setChallengeTitle('');
    setCompletedChallenges([]);
  }, []);
  
  const renderContent = () => {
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
              score={surveyScore}
              playerName={playerName}
              title="الاستبيان"
            />
            <QuestionStage
              key={`survey-${currentQuestionIndex}`}
              question={surveyQuestions[currentQuestionIndex]}
              onAnswer={handleSurveyAnswerSelect}
            />
          </div>
        ) : null;
      case 'game_menu':
        return <GameHub
            playerName={playerName}
            finalScore={finalScore}
            completedChallenges={completedChallenges}
            onSelectGame={handleSelectGame}
            onShowLeaderboard={() => setGameState('leaderboard')}
            onRestart={handleRestart}
        />;
      case 'challenge':
        const question = challengeQuestions[currentChallengeIndex];
        return question ? (
          <div className="w-full max-w-3xl animate-in fade-in duration-500">
              <GameHeader 
                  current={currentChallengeIndex + 1}
                  total={challengeQuestions.length}
                  score={finalScore}
                  playerName={playerName}
                  title={challengeTitle}
              />
              <ChallengeStage
                  key={`challenge-${currentChallengeIndex}`}
                  question={question}
                  onAnswer={handleChallengeAnswer}
                  onNext={handleNextChallengeQuestion}
                  isLastQuestion={currentChallengeIndex === challengeQuestions.length - 1}
              />
          </div>
        ) : null;
      case 'finished':
        return (
          <CompletionScreen
            finalScore={finalScore}
            playerName={playerName}
            onRestart={handleRestart}
          />
        );
      default:
        return null;
    }
  }

  return (
    <main className={cn(
        "flex flex-col items-center justify-center min-h-screen bg-background overflow-y-auto",
        gameState === 'game_menu' ? "p-0" : "p-4 sm:p-6 md:p-8"
    )}>
      <div className={cn(
          "mx-auto flex items-center justify-center",
          gameState === 'game_menu' ? "w-full h-full" : "w-full max-w-3xl"
      )}>
        {renderContent()}
      </div>
    </main>
  );
}
