import type { LucideIcon } from 'lucide-react';
import {
  User,
  Users,
  Briefcase,
  Hourglass,
  Clock,
  Gamepad2,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  CheckCircle2,
  ThumbsUp,
  ThumbsDown,
  XCircle,
  Timer,
  TrendingDown,
  Minus,
  TrendingUp,
  HelpCircle,
  Smile,
  Trophy,
  PartyPopper,
  Bed,
  Coffee,
  BrainCircuit,
  CalendarDays,
  UserCheck,
  Venus,
  Mars
} from 'lucide-react';

export type SurveyOption = {
  text: string;
  icon: LucideIcon;
  points: number; // These points are for visual flair on the summary screen, not for the leaderboard.
};

export type SurveyQuestion = {
  id: number;
  question: string;
  options: SurveyOption[];
};

export const surveyQuestions: SurveyQuestion[] = [
  {
    id: 1,
    question: 'كم عمرك؟',
    options: [
      { text: 'أقل من 18 سنة', icon: PartyPopper, points: 10 },
      { text: 'من 18 إلى 25 سنة', icon: User, points: 10 },
      { text: 'من 26 إلى 30 سنة', icon: Briefcase, points: 10 },
      { text: 'أكثر من 30 سنة', icon: UserCheck, points: 10 },
    ],
  },
  {
    id: 2,
    question: 'ما جنسك؟',
    options: [
      { text: 'ذكر', icon: Mars, points: 10 },
      { text: 'أنثى', icon: Venus, points: 10 },
    ],
  },
  {
    id: 3,
    question: 'كم ساعة تقضي عادة في لعب الألعاب الإلكترونية يومياً؟',
    options: [
      { text: 'أقل من ساعة', icon: Timer, points: 20 },
      { text: 'من ساعة إلى ساعتين', icon: Gamepad2, points: 15 },
      { text: 'من 3 إلى 4 ساعات', icon: Hourglass, points: 10 },
      { text: 'أكثر من 4 ساعات', icon: Clock, points: 5 },
    ],
  },
  {
    id: 4,
    question: 'في أي وقت غالباً تمارس الألعاب الإلكترونية؟',
    options: [
      { text: 'في الصباح', icon: Sunrise, points: 10 },
      { text: 'في فترة الظهيرة', icon: Sun, points: 10 },
      { text: 'في المساء', icon: Sunset, points: 10 },
      { text: 'في وقت متأخر من الليل', icon: Moon, points: 10 },
    ],
  },
  {
    id: 5,
    question: 'هل تمارس الألعاب الإلكترونية قبل النوم مباشرة؟',
    options: [
      { text: 'نعم دائماً', icon: CheckCircle2, points: 5 },
      { text: 'أحياناً', icon: ThumbsUp, points: 10 },
      { text: 'نادراً', icon: ThumbsDown, points: 15 },
      { text: 'لا', icon: XCircle, points: 20 },
    ],
  },
  {
    id: 6,
    question: 'كم من الوقت تقضي عادة في اللعب قبل النوم؟',
    options: [
      { text: 'أقل من 30 دقيقة', icon: Timer, points: 20 },
      { text: 'من 30 دقيقة إلى ساعة', icon: Hourglass, points: 15 },
      { text: 'من ساعة إلى ساعتين', icon: Clock, points: 10 },
      { text: 'أكثر من ساعتين', icon: Bed, points: 5 },
    ],
  },
  {
    id: 7,
    question: 'هل تشعر أن اللعب قبل النوم يؤثر على جودة نومك؟',
    options: [
      { text: 'نعم يؤثر بشكل كبير', icon: TrendingDown, points: 5 },
      { text: 'يؤثر إلى حد ما', icon: Minus, points: 10 },
      { text: 'لا يؤثر', icon: TrendingUp, points: 20 },
      { text: 'لست متأكداً', icon: HelpCircle, points: 15 },
    ],
  },
  {
    id: 8,
    question: 'ما الدافع الرئيسي الذي يجعلك تمارس الألعاب قبل النوم؟',
    options: [
        { text: 'لتخفيف التوتر بعد يوم طويل', icon: Smile, points: 10 },
        { text: 'لأنه الوقت الوحيد المتاح', icon: CalendarDays, points: 10 },
        { text: 'للعب والتواصل مع الأصدقاء', icon: Users, points: 10 },
        { text: 'بسبب الشعور بالملل', icon: Coffee, points: 10 },
        { text: 'لرغبتي في إكمال مرحلة أو مهمة داخل اللعبة', icon: Trophy, points: 10 },
    ],
  },
];
