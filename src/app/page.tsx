'use client';

import { useState, useCallback, useMemo } from 'react';
import { surveyQuestions, SurveyOption, SurveyQuestion } from '@/lib/survey';
import IntroScreen from '@/components/game/intro-screen';
import GameHeader from '@/components/game/game-header';
import QuestionStage from '@/components/game/question-stage';
import CompletionScreen from '@/components/game/completion-screen';
import { submitSurvey } from '@/app/actions';
import { useToast } from "@/hooks/use-toast";

type GameState = 'intro' | 'playing' | 'finished';
export type Answer = { question: string; answer: string; points: number };

export default function Home() {
  const [gameState, setGameState] = useState<GameState>('intro');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleStartGame = useCallback(() => {
    setGameState('playing');
  }, []);

  const handleAnswerSelect = useCallback((option: SurveyOption, question: SurveyQuestion) => {
    setAnswers(prev => [...prev, { question: question.question, answer: option.text, points: option.points }]);
    
    setTimeout(() => {
      if (currentQuestionIndex < surveyQuestions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        setGameState('finished');
      }
    }, 300); // Short delay for animation
  }, [currentQuestionIndex]);
  
  const score = useMemo(() => answers.reduce((total, ans) => total + ans.points, 0), [answers]);

  const handleFinalSubmit = useCallback(async (email?: string) => {
    setIsSubmitting(true);
    const result = await submitSurvey({ 
      answers: answers.map(({ question, answer }) => ({ question, answer })), 
      email 
    });
    setIsSubmitting(false);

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
  }, [answers, toast]);

  const handleRestart = useCallback(() => {
    setGameState('intro');
    setCurrentQuestionIndex(0);
    setAnswers([]);
  }, []);

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-background p-4 sm:p-6 md:p-8 overflow-hidden">
      <div className="w-full max-w-3xl mx-auto">
        {gameState === 'intro' && <IntroScreen onStart={handleStartGame} />}

        {gameState === 'playing' && surveyQuestions[currentQuestionIndex] && (
          <div className="w-full animate-in fade-in duration-500">
            <GameHeader current={currentQuestionIndex + 1} total={surveyQuestions.length} score={score} />
            <QuestionStage
              key={currentQuestionIndex}
              question={surveyQuestions[currentQuestionIndex]}
              onAnswer={handleAnswerSelect}
            />
          </div>
        )}

        {gameState === 'finished' && (
          <CompletionScreen
            score={score}
            totalQuestions={surveyQuestions.length}
            onSubmit={handleFinalSubmit}
            isSubmitting={isSubmitting}
            onRestart={handleRestart}
          />
        )}
      </div>
    </main>
  );
}
