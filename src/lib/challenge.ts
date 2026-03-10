export type ChallengeOption = {
  text: string;
  isCorrect: boolean;
};

export type ChallengeQuestion = {
  id: number;
  question: string;
  options: ChallengeOption[];
  points: number;
};

export const challengeQuestions: ChallengeQuestion[] = [
  {
    id: 1,
    question: 'في لعبة "Fortnite"، ما هو اسم أشهر مكان يهبط فيه اللاعبون؟',
    options: [
      { text: 'Tilted Towers', isCorrect: true },
      { text: 'Salty Springs', isCorrect: false },
      { text: 'Retail Row', isCorrect: false },
      { text: 'Pleasant Park', isCorrect: false },
    ],
    points: 20,
  },
  {
    id: 2,
    question: 'ما هو السلاح الرئيسي لشخصية "Kratos" في لعبة "God of War"؟',
    options: [
      { text: 'Blades of Chaos', isCorrect: true },
      { text: 'Leviathan Axe', isCorrect: false },
      { text: 'Blade of Olympus', isCorrect: false },
      { text: 'Nemesis Whip', isCorrect: false },
    ],
    points: 20,
  },
  {
    id: 3,
    question: 'في لعبة "PUBG"، ما هو الهدف الرئيسي في وضع "Battle Royale"؟',
    options: [
      { text: 'البقاء على قيد الحياة كآخر لاعب أو فريق', isCorrect: true },
      { text: 'جمع أكبر عدد من النقاط', isCorrect: false },
      { text: 'إكمال المهام', isCorrect: false },
      { text: 'الوصول إلى نقطة النهاية أولاً', isCorrect: false },
    ],
    points: 20,
  },
  {
    id: 4,
    question: 'ما اسم الشخصية الرئيسية في سلسلة ألعاب "The Legend of Zelda"؟',
    options: [
      { text: 'Link', isCorrect: true },
      { text: 'Zelda', isCorrect: false },
      { text: 'Ganon', isCorrect: false },
      { text: 'Sheik', isCorrect: false },
    ],
    points: 20,
  },
  {
    id: 5,
    question: 'في لعبة "Minecraft"، أي من هذه الأدوات ضروري لتعدين الألماس؟',
    options: [
      { text: 'فأس حديدي أو أفضل', isCorrect: true },
      { text: 'فأس حجري', isCorrect: false },
      { text: 'مجرفة', isCorrect: false },
      { text: 'فأس خشبي', isCorrect: false },
    ],
    points: 20,
  },
];
