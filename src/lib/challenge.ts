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

export const generalKnowledgeChallenge: ChallengeQuestion[] = [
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
    question: 'ما هو السلاح الرئيسي لشخصية "Kratos" في لعبة "God of War" (2018)؟',
    options: [
      { text: 'Blades of Chaos', isCorrect: false },
      { text: 'Leviathan Axe', isCorrect: true },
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
    question: 'ما اسم الشخصية الرئيسية التي يتحكم بها اللاعب في سلسلة ألعاب "The Legend of Zelda"؟',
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


export const trueOrFalseChallenge: ChallengeQuestion[] = [
  {
    id: 1,
    question: 'صحيح أم خطأ: "Steve" من لعبة Minecraft يمكنه حمل 64 مكعب ذهب في خانة واحدة.',
    options: [
      { text: 'صحيح', isCorrect: true },
      { text: 'خطأ', isCorrect: false },
    ],
    points: 15,
  },
  {
    id: 2,
    question: 'صحيح أم خطأ: لعبة "Among Us" تم إصدارها في عام 2020.',
    options: [
      { text: 'صحيح', isCorrect: false },
      { text: 'خطأ (تم إصدارها في 2018)', isCorrect: true },
    ],
    points: 15,
  },
  {
    id: 3,
    question: 'صحيح أم خطأ: شخصية "Mario" ظهرت لأول مرة في لعبة "Super Mario Bros".',
    options: [
      { text: 'صحيح', isCorrect: false },
      { text: 'خطأ (ظهر لأول مرة في Donkey Kong)', isCorrect: true },
    ],
    points: 15,
  },
  {
    id: 4,
    question: 'صحيح أم خطأ: في لعبة "League of Legends"، يوجد أكثر من 150 بطلاً.',
    options: [
      { text: 'صحيح', isCorrect: true },
      { text: 'خطأ', isCorrect: false },
    ],
    points: 15,
  },
  {
    id: 5,
    question: 'صحيح أم خطأ: لعبة "Red Dead Redemption 2" هي من تطوير شركة Ubisoft.',
    options: [
      { text: 'صحيح', isCorrect: false },
      { text: 'خطأ (هي من تطوير Rockstar Games)', isCorrect: true },
    ],
    points: 15,
  },
];


export const guessTheGameChallenge: ChallengeQuestion[] = [
    {
      id: 1,
      question: 'أنا لعبة بقاء على قيد الحياة، أشتهر بالبناء والهبوط من حافلة طائرة. من أنا؟',
      options: [
        { text: 'Fortnite', isCorrect: true },
        { text: 'Apex Legends', isCorrect: false },
        { text: 'Warzone', isCorrect: false },
        { text: 'PUBG', isCorrect: false },
      ],
      points: 25,
    },
    {
        id: 2,
        question: 'عالمي مفتوح ومليء بالمكعبات، يمكنك بناء أي شيء يخطر في بالك. من أنا؟',
        options: [
          { text: 'Terraria', isCorrect: false },
          { text: 'Roblox', isCorrect: false },
          { text: 'Minecraft', isCorrect: true },
          { text: 'Stardew Valley', isCorrect: false },
        ],
        points: 25,
      },
      {
        id: 3,
        question: 'أنا لعبة تقمص أدوار تدور في عالم خيالي، ومهمتك هي صيد الوحوش والتنانين. من أنا؟',
        options: [
          { text: 'The Witcher 3', isCorrect: false },
          { text: 'Skyrim', isCorrect: true },
          { text: 'Dark Souls', isCorrect: false },
          { text: 'Final Fantasy', isCorrect: false },
        ],
        points: 25,
      },
      {
        id: 4,
        question: 'في فريقي يوجد "Impostor" يحاول القضاء علينا سراً في سفينة فضائية. من أنا؟',
        options: [
          { text: 'Deceit', isCorrect: false },
          { text: 'Among Us', isCorrect: true },
          { text: 'Secret Neighbor', isCorrect: false },
          { text: 'Fall Guys', isCorrect: false },
        ],
        points: 25,
      },
      {
        id: 5,
        question: 'أنا لعبة كرة قدم سيارات، والهدف هو تسجيل الأهداف باستخدام سيارات صاروخية. من أنا؟',
        options: [
          { text: 'FIFA', isCorrect: false },
          { text: 'Rocket League', isCorrect: true },
          { text: 'Forza Horizon', isCorrect: false },
          { text: 'Gran Turismo', isCorrect: false },
        ],
        points: 25,
      },
];

export const orderingChallenge: ChallengeQuestion[] = [
    {
      id: 1,
      // This is a placeholder as ordering is hard to implement in a simple MC format
      question: 'أي من هذه الألعاب صدرت أولاً؟',
      options: [
        { text: 'Super Mario 64 (1996)', isCorrect: true },
        { text: 'The Legend of Zelda: Ocarina of Time (1998)', isCorrect: false },
        { text: 'Final Fantasy VII (1997)', isCorrect: false },
        { text: 'Metal Gear Solid (1998)', isCorrect: false },
      ],
      points: 30,
    },
    {
        id: 2,
        question: 'رتب أجهزة PlayStation التالية حسب تاريخ الإصدار (من الأقدم للأحدث)',
        options: [
            { text: 'PS1 -> PS2 -> PS3 -> PS4', isCorrect: true },
            { text: 'PS2 -> PS1 -> PS3 -> PS4', isCorrect: false },
            { text: 'PS1 -> PS3 -> PS2 -> PS4', isCorrect: false },
            { text: 'PS4 -> PS3 -> PS2 -> PS1', isCorrect: false },
        ],
        points: 30,
    },
    {
        id: 3,
        question: 'أي جزء من سلسلة GTA صدر أولاً؟',
        options: [
          { text: 'GTA: Vice City (2002)', isCorrect: false },
          { text: 'GTA: San Andreas (2004)', isCorrect: false },
          { text: 'GTA III (2001)', isCorrect: true },
          { text: 'GTA IV (2008)', isCorrect: false },
        ],
        points: 30,
      },
      {
        id: 4,
        question: 'رتب ألعاب FromSoftware التالية من الأقدم للأحدث:',
        options: [
          { text: 'Demon\'s Souls -> Dark Souls -> Bloodborne -> Elden Ring', isCorrect: true },
          { text: 'Dark Souls -> Demon\'s Souls -> Elden Ring -> Bloodborne', isCorrect: false },
          { text: 'Bloodborne -> Dark Souls -> Demon\'s Souls -> Elden Ring', isCorrect: false },
          { text: 'Elden Ring -> Bloodborne -> Dark Souls -> Demon\'s Souls', isCorrect: false },
        ],
        points: 30,
      },
      {
        id: 5,
        question: 'أي لعبة "Battle Royale" التالية اكتسبت شعبية واسعة أولاً؟',
        options: [
          { text: 'Fortnite', isCorrect: false },
          { text: 'Apex Legends', isCorrect: false },
          { text: 'PUBG: Battlegrounds', isCorrect: true },
          { text: 'Call of Duty: Warzone', isCorrect: false },
        ],
        points: 30,
      }
];
