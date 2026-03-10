'use client';

import { useState } from 'react';
import type { ChallengeQuestion, ChallengeOption } from '@/lib/challenge';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { ArrowLeft } from 'lucide-react';

type ChallengeStageProps = {
  question: ChallengeQuestion;
  onAnswer: (option: ChallengeOption) => void;
  onNext: () => void;
  isLastQuestion: boolean;
};

function OptionCard({ option, onClick, isSelected, reveal }: { option: ChallengeOption, onClick: () => void, isSelected: boolean, reveal: boolean }) {
    const isCorrect = option.isCorrect;
  
    return (
      <Card
        onClick={onClick}
        className={cn(
          "cursor-pointer transition-all duration-300 transform hover:scale-105 hover:border-primary",
          "bg-card/50 border-2",
          isSelected && !reveal && "border-primary scale-105 bg-primary/20",
          reveal && isCorrect && "border-green-500 bg-green-500/20 text-green-300",
          reveal && !isCorrect && isSelected && "border-destructive bg-destructive/20 text-destructive-foreground",
          !isSelected && reveal && "opacity-60"
        )}
      >
        <CardContent className="p-4 flex items-center justify-center text-center">
          <p className="font-bold text-md sm:text-lg">{option.text}</p>
        </CardContent>
      </Card>
    );
  }

export default function ChallengeStage({ question, onAnswer, onNext, isLastQuestion }: ChallengeStageProps) {
  const [selectedOption, setSelectedOption] = useState<ChallengeOption | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const handleSelect = (option: ChallengeOption) => {
    if (isAnswered) return;
    setSelectedOption(option);
    setIsAnswered(true);
    onAnswer(option);
  };
  
  return (
    <div className="w-full text-center flex flex-col items-center">
      <h2 className="font-headline text-3xl sm:text-4xl mb-8">{question.question}</h2>
      <div className={cn("grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl")}>
        {question.options.map((option) => (
          <OptionCard
            key={option.text}
            option={option}
            onClick={() => handleSelect(option)}
            isSelected={selectedOption?.text === option.text}
            reveal={isAnswered}
          />
        ))}
      </div>
      {isAnswered && (
        <Button onClick={onNext} className="mt-8 animate-in fade-in duration-500" size="lg">
            {isLastQuestion ? 'إنهاء وعرض النتيجة' : 'السؤال التالي'}
            <ArrowLeft className="ml-2 h-5 w-5" />
        </Button>
      )}
    </div>
  );
}
