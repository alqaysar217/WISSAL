export type ChallengeOption = {
  text: string;
  isCorrect: boolean;
  answered?: string; // For ordering challenge
};

export type ChallengeQuestion = {
  id: number;
  question: string;
  options: ChallengeOption[];
  points: number;
};

export const generalKnowledgeChallenge: ChallengeQuestion[] = [
  {
    id: 1,
    question: 'أي سلاح مشهور في ببجي؟',
    options: [
      { text: 'AK-47', isCorrect: false },
      { text: 'M416', isCorrect: true },
      { text: 'UMP45', isCorrect: false },
      { text: 'سكار', isCorrect: false },
    ],
    points: 20,
  },
  {
    id: 2,
    question: 'أي شخصية مشهورة في فورتنايت؟',
    options: [
      { text: 'لارا كروفت', isCorrect: false },
      { text: 'ماستر تشيف', isCorrect: false },
      { text: 'جونزي', isCorrect: true },
      { text: 'ماريو', isCorrect: false },
    ],
    points: 20,
  },
  {
    id: 3,
    question: 'أي لعبة من الألعاب التالية تعتمد على القتال الملكي؟',
    options: [
      { text: 'فيفا', isCorrect: false },
      { text: 'جاتا', isCorrect: false },
      { text: 'ماين كرافت', isCorrect: false },
      { text: 'فورتنايت', isCorrect: true },
    ],
    points: 20,
  },
  {
    id: 4,
    question: 'أي لعبة تحتوي على طور اللعب الجماعي عبر الإنترنت مع فرق؟',
    options: [
      { text: 'كول أوف ديوتي', isCorrect: true },
      { text: 'تيتريس', isCorrect: false },
      { text: 'سوليتير', isCorrect: false },
      { text: 'أنجري بيردز', isCorrect: false },
    ],
    points: 20,
  },
  {
    id: 5,
    question: 'أي لعبة متاحة على كل من الكمبيوتر والجوال والكونسول؟',
    options: [
      { text: 'كاندي كراش', isCorrect: false },
      { text: 'فورتنايت', isCorrect: true },
      { text: 'أمونج أس', isCorrect: false },
      { text: 'صب واي سيرفرس', isCorrect: false },
    ],
    points: 20,
  },
];


export const trueOrFalseChallenge: ChallengeQuestion[] = [
  {
    id: 1,
    question: 'في فورتنايت يمكن بناء المباني أثناء القتال.',
    options: [
      { text: 'صح', isCorrect: true },
      { text: 'خطأ', isCorrect: false },
    ],
    points: 15,
  },
  {
    id: 2,
    question: 'ببجي موبايل متاحة على جميع أجهزة الجوال.',
    options: [
      { text: 'خطأ', isCorrect: false },
      { text: 'صح', isCorrect: true },
    ],
    points: 15,
  },
  {
    id: 3,
    question: 'في فيفا، يمكنك اللعب فقط بشكل فردي ولا يمكن اللعب مع الأصدقاء.',
    options: [
      { text: 'خطأ', isCorrect: true },
      { text: 'صح', isCorrect: false },
    ],
    points: 15,
  },
  {
    id: 4,
    question: 'في جاتا يمكن شراء الأسلحة داخل المتاجر داخل اللعبة.',
    options: [
      { text: 'صح', isCorrect: true },
      { text: 'خطأ', isCorrect: false },
    ],
    points: 15,
  },
  {
    id: 5,
    question: 'أبيكس ليجندز هي لعبة استراتيجية تعتمد على بناء القواعد وليس القتال.',
    options: [
      { text: 'خطأ', isCorrect: true },
      { text: 'صح', isCorrect: false },
    ],
    points: 15,
  },
];


export const guessTheGameChallenge: ChallengeQuestion[] = [
    {
      id: 1,
      question: 'أنا لعبة بناء وقتال ملكي، أشتهر بشخصياتي الكرتونية ورقصاتي. ما اسم اللعبة؟',
      options: [
        { text: 'ببجي', isCorrect: false },
        { text: 'جاتا', isCorrect: false },
        { text: 'فورتنايت', isCorrect: true },
        { text: 'ماين كرافت', isCorrect: false },
      ],
      points: 25,
    },
    {
        id: 2,
        question: 'أنا لعبة واقعية للقتال الملكي تبدأ بالهبوط من طائرة على جزيرة. ما اسم اللعبة؟',
        options: [
          { text: 'كول أوف ديوتي', isCorrect: false },
          { text: 'فري فاير', isCorrect: false },
          { text: 'أبيكس ليجندز', isCorrect: false },
          { text: 'ببجي', isCorrect: true },
        ],
        points: 25,
      },
      {
        id: 3,
        question: 'أنا لعبة قتال ملكي جماعية، وأبطالي لديهم قدرات فريدة. ما اسم اللعبة؟',
        options: [
          { text: 'فالورانت', isCorrect: false },
          { text: 'أبيكس ليجندز', isCorrect: true },
          { text: 'فورتنايت', isCorrect: false },
          { text: 'أوفرواتش', isCorrect: false },
        ],
        points: 25,
      },
      {
        id: 4,
        question: 'عالمي مدينة مفتوحة يمكنك فيها قيادة السيارات وتنفيذ المهام بحرية. ما اسم اللعبة؟',
        options: [
          { text: 'جاتا', isCorrect: true },
          { text: 'نيد فور سبيد', isCorrect: false },
          { text: 'واتش دوجز', isCorrect: false },
          { text: 'مافيا', isCorrect: false },
        ],
        points: 25,
      },
      {
        id: 5,
        question: 'أنا أشهر لعبة محاكاة لكرة القدم في العالم. ما اسم اللعبة؟',
        options: [
          { text: 'بيس', isCorrect: false },
          { text: 'إن بي إيه 2 كي', isCorrect: false },
          { text: 'فيفا', isCorrect: true },
          { text: 'روكيت ليغ', isCorrect: false },
        ],
        points: 25,
      },
];

export const orderingChallenge: ChallengeQuestion[] = [
    {
      id: 1,
      question: 'رتب مراحل لعبة ببجي من البداية إلى النهاية:',
      options: [
        { text: 'البحث عن الأسلحة > الهبوط > القتال > البقاء على قيد الحياة', isCorrect: false },
        { text: 'القتال > الهبوط > البحث عن الأسلحة > البقاء على قيد الحياة', isCorrect: false },
        { text: 'الهبوط > البحث عن الأسلحة > القتال > البقاء على قيد الحياة', isCorrect: true },
        { text: 'الهبوط > القتال > البحث عن الأسلحة > البقاء على قيد الحياة', isCorrect: false },
      ],
      points: 30,
    },
    {
        id: 2,
        question: 'رتب مستويات شخصية فورتنايت (الافتراضية):',
        options: [
            { text: 'محترف > مبتدئ > أسطورة', isCorrect: false },
            { text: 'مبتدئ > محترف > أسطورة', isCorrect: true },
            { text: 'أسطورة > محترف > مبتدئ', isCorrect: false },
            { text: 'مبتدئ > أسطورة > محترف', isCorrect: false },
        ],
        points: 30,
    },
    {
        id: 3,
        question: 'رتب أسلحة جاتا حسب الضرر (من الأقل إلى الأعلى):',
        options: [
          { text: 'رشاش > مسدس > قناص > RPG', isCorrect: false },
          { text: 'مسدس > قناص > رشاش > RPG', isCorrect: false },
          { text: 'RPG > قناص > رشاش > مسدس', isCorrect: false },
          { text: 'مسدس > رشاش > قناص > RPG', isCorrect: true },
        ],
        points: 30,
      },
      {
        id: 4,
        question: 'رتب خطوات إعداد فريق في كول أوف ديوتي:',
        options: [
          { text: 'اختيار اللاعبين > اختيار الخريطة > تجهيز المعدات > بدء المباراة', isCorrect: true },
          { text: 'اختيار الخريطة > اختيار اللاعبين > تجهيز المعدات > بدء المباراة', isCorrect: false },
          { text: 'تجهيز المعدات > اختيار اللاعبين > اختيار الخريطة > بدء المباراة', isCorrect: false },
          { text: 'بدء المباراة > اختيار الخريطة > اختيار اللاعبين > تجهيز المعدات', isCorrect: false },
        ],
        points: 30,
      },
      {
        id: 5,
        question: 'رتب أحداث مباراة في فيفا:',
        options: [
          { text: 'الركلة الحرة > الاستعداد > تسجيل الهدف > نهاية المباراة', isCorrect: false },
          { text: 'تسجيل الهدف > الركلة الحرة > الاستعداد > نهاية المباراة', isCorrect: false },
          { text: 'الاستعداد > الركلة الحرة > تسجيل الهدف > نهاية المباراة', isCorrect: true },
          { text: 'نهاية المباراة > تسجيل الهدف > الركلة الحرة > الاستعداد', isCorrect: false },
        ],
        points: 30,
      }
];
