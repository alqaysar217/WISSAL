'use client';

import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

type GameHeaderProps = {
  current: number;
  total: number;
  score: number;
};

export default function GameHeader({ current, total, score }: GameHeaderProps) {
  const progressValue = (current / total) * 100;

  return (
    <div className="mb-8 w-full">
      <div className="flex justify-between items-center mb-2 text-foreground/80">
        <p className="font-headline">السؤال {current} من {total}</p>
        <Badge variant="outline" className="text-lg py-1 px-4 border-accent text-accent">
          <Star className="w-4 h-4 ml-2 fill-accent" />
          {score} نقطة
        </Badge>
      </div>
      <Progress value={progressValue} className="w-full h-3 [&>*]:bg-primary" />
    </div>
  );
}
