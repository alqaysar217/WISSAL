'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChallengeQuestion } from "@/lib/challenge";
import { generalKnowledgeChallenge, trueOrFalseChallenge, guessTheGameChallenge, orderingChallenge } from "@/lib/challenge";
import { BrainCircuit, Check, HelpCircle, ListOrdered, Play } from "lucide-react";

type GameMenuProps = {
    onSelectGame: (questions: ChallengeQuestion[], gameTitle: string) => void;
};

const gameTypes = [
    {
        title: "معلومات عامة",
        description: "اختبر معرفتك بعالم الألعاب.",
        questions: generalKnowledgeChallenge,
        icon: BrainCircuit,
    },
    {
        title: "صحيح أم خطأ",
        description: "هل يمكنك تمييز الحقيقة من الخيال؟",
        questions: trueOrFalseChallenge,
        icon: Check,
    },
    {
        title: "احزر اللعبة",
        description: "هل يمكنك معرفة اللعبة من الوصف؟",
        questions: guessTheGameChallenge,
        icon: HelpCircle,
    },
    {
        title: "رتبها صح!",
        description: "ضع الأحداث والألعاب في ترتيبها الزمني.",
        questions: orderingChallenge,
        icon: ListOrdered,
    },
];


export default function GameMenu({ onSelectGame }: GameMenuProps) {

    return (
        <div className="w-full max-w-3xl text-center animate-in fade-in duration-500 flex flex-col items-center">
            <h1 className="font-headline font-bold text-5xl mb-4 text-primary">اختر التحدي</h1>
            <p className="text-muted-foreground text-lg mb-8">أكملت الاستبيان بنجاح! الآن اختر إحدى الألعاب الممتعة لجمع المزيد من النقاط.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                {gameTypes.map((game) => (
                    <Card key={game.title} className="flex flex-col text-center items-center justify-between hover:border-primary hover:shadow-lg transition-all transform hover:-translate-y-1">
                        <CardHeader className="items-center">
                            <div className="p-3 bg-primary/10 rounded-full mb-3">
                                <game.icon className="w-8 h-8 text-primary" />
                            </div>
                            <CardTitle>{game.title}</CardTitle>
                            <CardDescription>{game.description}</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <Button onClick={() => onSelectGame(game.questions, game.title)} className="w-full">
                                <Play className="ml-2" />
                                ابدأ اللعب
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};
