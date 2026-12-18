// ===== STATIC DATA - SPRING 2026 (IPE 4/2 Section B / Group B2) =====

const PRIORITY = {
  high:      { done: 10, skip: -15, label: 'High' },
  medium:    { done: 6,  skip: -6,  label: 'Medium' },
  unscored:  { done: 0,  skip: 0,   label: 'Unscored' }
};

// Subject registry with domain-matched vector icons & accent colors
const SUBJECTS = {
  cim:      { name: 'Computer Integrated Mfg (IPE 4201)', short: 'CIM',       icon: 'cpu',           accent: '#d4c4a8' },
  ibm:      { name: 'Industrial & Business Mgmt (IPE 4203)', short: 'IBM',    icon: 'briefcase',     accent: '#c99a5b' },
  etmt:     { name: 'ETMT - Emerging Trends (IPE 4015)',  short: 'ETMT',      icon: 'zap',           accent: '#a855f7' },
  qm:       { name: 'Quality Management (IPE 4205)',      short: 'Quality',   icon: 'shieldCheck',   accent: '#34a873' },
  sim_lab:  { name: 'Industrial Simulation Lab (IPE 4206)', short: 'Sim Lab', icon: 'workflow',      accent: '#14b8a6' },
  bcs:      { name: 'Business Comm Seminar (IPE 4208)',   short: 'Seminar',   icon: 'presentation',  accent: '#f43f5e' },
  lab:      { name: 'Lab & Seminar Prep',                 short: 'Lab Prep',  icon: 'clipboardList', accent: '#2dd4bf' },
  uni:      { name: 'Uni Classes',                        short: 'Uni',       icon: 'grades',        accent: '#a8b2bd' },
  workout:  { name: 'Workout',                            short: 'Workout',   icon: 'workout',       accent: '#fb923c' },
  thesis:   { name: 'Thesis',                             short: 'Thesis',    icon: 'thesis',        accent: '#d4c4a8' }
};

// Spring 2026 Section B / Group B2 University Timetable (Optional-II = IPE 4015 ETMT)
const UNI_SCHEDULE = {
  Sunday: [
    { start: '09:40', end: '10:30', course: 'IPE 4205 - Quality Management', subject: 'qm', room: '8B05', instructor: 'Golam Fahim, Md. Tanvir Ahmed Pranto' },
    { start: '10:30', end: '11:20', course: 'IPE 4201 - Computer Integrated Mfg', subject: 'cim', room: '8A05', instructor: 'Inzamam Ul Haq' }
  ],
  Monday: [
    { start: '09:40', end: '10:30', course: 'IPE 4201 - Computer Integrated Mfg', subject: 'cim', room: '8A03', instructor: 'Md. Jawad Bin Rouf' },
    { start: '10:30', end: '11:20', course: 'IPE 4015 - ETMT (Optional-II)', subject: 'etmt', room: '8B05', instructor: 'Shadman Sharar Alam' },
    { start: '13:00', end: '13:50', course: 'IPE 4205 - Quality Management', subject: 'qm', room: '8B03', instructor: 'Md. Tanvir Ahmed Pranto' },
    { start: '13:50', end: '14:40', course: 'IPE 4205 - Quality Management', subject: 'qm', room: '9C07', instructor: 'Golam Fahim' }
  ],
  Tuesday: [
    { start: '12:10', end: '13:00', course: 'IPE 4015 - ETMT (Optional-II)', subject: 'etmt', room: '8A05', instructor: 'Shadman Sharar Alam' }
  ],
  Wednesday: [
    { start: '09:40', end: '10:30', course: 'IPE 4015 - ETMT (Optional-II)', subject: 'etmt', room: '8B03', instructor: 'Shadman Sharar Alam' },
    { start: '12:10', end: '13:00', course: 'IPE 4201 - Computer Integrated Mfg', subject: 'cim', room: '8A05', instructor: 'Inzamam Ul Haq, Md. Jawad Bin Rouf' },
    { start: '13:00', end: '15:30', course: 'IPE 4208 - Business Comm Seminar', subject: 'bcs', room: '8A03', instructor: 'Aquib, Sazzad, Pranto, Shadman, Shuvo' }
  ],
  Thursday: [
    { start: '08:00', end: '10:30', course: 'IPE 4203 - Industrial & Business Mgmt', subject: 'ibm', room: '8B03', instructor: 'Dr. Imranul Hoque' },
    { start: '13:00', end: '15:30', course: 'IPE 4206 (B2) - Simulation Sessional', subject: 'sim_lab', room: '8B04', instructor: 'Sabbir Shawon, Mahir Abrar, Sadia Hasanat' }
  ],
  Friday: [],
  Saturday: []
};

const SKIP_REASONS = ['Overslept', 'Sick', 'Unexpected event', "Didn't want to"];

// Default Spring 2026 weekly routine (Group B2). Editable in-app via Routine Editor.
const ROUTINE = {
  Sunday: [
    { start: '09:40', end: '11:20', subject: 'uni', label: 'Uni → IPE 4205 & IPE 4201', priority: 'high' },
    { start: '13:30', end: '15:00', subject: 'qm', priority: 'high' },
    { start: '16:00', end: '18:00', subject: 'workout', priority: 'medium' },
    { start: '19:00', end: '20:30', subject: 'cim', priority: 'high' },
    { start: '21:00', end: '22:30', subject: 'etmt', priority: 'high' },
    { start: '22:30', end: '23:59', subject: 'ibm', priority: 'high' }
  ],
  Monday: [
    { start: '09:40', end: '11:20', subject: 'uni', label: 'Uni → IPE 4201 & IPE 4015', priority: 'high' },
    { start: '11:20', end: '13:00', subject: 'cim', label: 'CIM / ETMT Review (uni gap)', priority: 'high' },
    { start: '13:00', end: '14:40', subject: 'uni', label: 'Uni → IPE 4205 (Quality)', priority: 'high' },
    { start: '16:00', end: '18:00', subject: 'workout', priority: 'medium' },
    { start: '19:00', end: '20:00', subject: 'thesis', priority: 'unscored' },
    { start: '20:00', end: '21:30', subject: 'qm', priority: 'high' },
    { start: '22:00', end: '23:59', subject: 'cim', priority: 'high' }
  ],
  Tuesday: [
    { start: '09:00', end: '10:30', subject: 'ibm', priority: 'high' },
    { start: '12:10', end: '13:00', subject: 'uni', label: 'Uni → IPE 4015 (ETMT)', priority: 'high' },
    { start: '14:00', end: '15:30', subject: 'etmt', priority: 'high' },
    { start: '16:00', end: '18:00', subject: 'workout', priority: 'medium' },
    { start: '19:30', end: '21:00', subject: 'cim', priority: 'high' },
    { start: '21:30', end: '23:30', subject: 'qm', priority: 'high' }
  ],
  Wednesday: [
    { start: '09:40', end: '10:30', subject: 'uni', label: 'Uni → IPE 4015 (ETMT)', priority: 'high' },
    { start: '10:30', end: '12:10', subject: 'etmt', label: 'ETMT / CIM Self-Study (uni gap)', priority: 'high' },
    { start: '12:10', end: '15:30', subject: 'uni', label: 'Uni → IPE 4201 & IPE 4208 Seminar', priority: 'high' },
    { start: '16:00', end: '18:00', subject: 'workout', priority: 'medium' },
    { start: '19:30', end: '21:00', subject: 'ibm', priority: 'high' },
    { start: '21:30', end: '23:30', subject: 'lab', label: 'Lab & Seminar Prep (IPE 4206/4208)', priority: 'high', optional: true }
  ],
  Thursday: [
    { start: '08:00', end: '10:30', subject: 'uni', label: 'Uni → IPE 4203 (IBM)', priority: 'high' },
    { start: '10:30', end: '12:30', subject: 'sim_lab', label: 'Simulation Lab Prep (uni gap)', priority: 'high' },
    { start: '13:00', end: '15:30', subject: 'uni', label: 'Uni → IPE 4206 Lab (B2 · 8B04)', priority: 'high' },
    { start: '16:00', end: '18:00', subject: 'workout', priority: 'medium' },
    { start: '19:30', end: '21:00', subject: 'ibm', priority: 'high' },
    { start: '21:30', end: '23:00', subject: 'qm', priority: 'high' },
    { start: '23:00', end: '23:59', subject: 'etmt', priority: 'high' }
  ],
  Friday: [
    { start: '09:00', end: '23:59', subject: 'thesis', label: 'Thesis (full day)', priority: 'unscored' },
    { start: '09:00', end: '23:59', subject: 'cim', priority: 'high' },
    { start: '09:00', end: '23:59', subject: 'qm', priority: 'high' }
  ],
  Saturday: [
    { start: '09:00', end: '23:59', subject: 'thesis', label: 'Thesis (full day)', priority: 'unscored' },
    { start: '09:00', end: '23:59', subject: 'lab', label: 'Lab Reports & Seminar Prep', priority: 'high' }
  ]
};

// Default Thesis milestone pipeline stages
const DEFAULT_THESIS_MILESTONES = [
  { id: 'ms_topic',  title: 'Topic & Proposal Approval',     status: 'done' },
  { id: 'ms_lit',    title: 'Literature Review (Ch. 1–2)',   status: 'in_progress' },
  { id: 'ms_method', title: 'Methodology & Lab Fabrication', status: 'in_progress' },
  { id: 'ms_data',   title: 'Testing & Data Analysis',       status: 'todo' },
  { id: 'ms_draft',  title: 'Full Manuscript & Formatting',  status: 'todo' },
  { id: 'ms_def',    title: 'Pre-Defense & Final Defense',   status: 'todo' }
];

// Default saved meal combos (1-tap full meal logging)
const DEFAULT_MEAL_COMBOS = [
  { id: 'combo_lunch_fish',  name: 'Lunch: Rice + Dal + Rui Fish',     calories: 606, protein: 36, carbs: 75, fat: 17 },
  { id: 'combo_lunch_chick', name: 'Lunch: Rice + Home Chicken + Dal', calories: 646, protein: 40, carbs: 76, fat: 20 },
  { id: 'combo_breakfast',   name: 'Breakfast: 2 Roti + 2 Eggs',       calories: 380, protein: 18, carbs: 41, fat: 16 },
  { id: 'combo_postworkout', name: 'Post-Workout: Chicken 200g + Banana', calories: 435, protein: 63, carbs: 27, fat: 7 }
];

// Rank tiers: cumulative point thresholds + gemstone identity
const TIERS = [
  { name: 'F',    gem: 'Onyx',        color: '#52525b', threshold: 0,     rarity: 'Foundation', glow: 6 },
  { name: 'D',    gem: 'Garnet',      color: '#be123c', threshold: 50,    rarity: 'Foundation', glow: 7 },
  { name: 'C',    gem: 'Smoky Quartz',color: '#927154', threshold: 150,   rarity: 'Foundation', glow: 8 },
  { name: 'B-',   gem: 'Labradorite', color: '#0284c7', threshold: 300,   rarity: 'Grounded',   glow: 9 },
  { name: 'B',    gem: 'Moonstone',   color: '#93c5fd', threshold: 500,   rarity: 'Grounded',   glow: 10 },
  { name: 'A-',   gem: 'Amethyst',    color: '#a855f7', threshold: 800,   rarity: 'Skilled',    glow: 13 },
  { name: 'A',    gem: 'Sapphire',    color: '#2563eb', threshold: 1200,  rarity: 'Skilled',    glow: 15 },
  { name: 'A+',   gem: 'Emerald',     color: '#34a873', threshold: 1700,  rarity: 'Skilled',    glow: 17 },
  { name: 'S',    gem: 'Ruby',        color: '#e11d48', threshold: 2400,  rarity: 'Elite',      glow: 21 },
  { name: 'S+',   gem: 'Citrine',     color: '#eab308', threshold: 3300,  rarity: 'Elite',      glow: 24 },
  { name: 'Z',    gem: 'Tanzanite',   color: '#6366f1', threshold: 4500,  rarity: 'Rare',       glow: 28 },
  { name: 'Z+',   gem: 'Aquamarine',  color: '#06b6d4', threshold: 6000,  rarity: 'Rare',       glow: 31 },
  { name: 'X',    gem: 'Rutile',      color: '#c99a5b', threshold: 8000,  rarity: 'Legendary',  glow: 36 },
  { name: 'X+',   gem: 'Tiger Eye',   color: '#ea580c', threshold: 10500, rarity: 'Legendary',  glow: 40 },
  { name: 'X++',  gem: 'Diamond',     color: '#f8fafc', threshold: 13500, rarity: 'Mythic',     glow: 48 }
];

const HACKS = {
  starting: [
    'HR software in Bangladesh literally auto-deletes resumes below 3.00 CGPA before a human even reads your name. Open the PDF for 5 minutes right now.',
    'You can either spend 45 minutes doing aimless cafeteria adda now and panic at 1 AM, or knock out 1 topic in the AUST library and go home stress-free.',
    'MSc committees abroad do not care that you "planned to start after dinner." Set a 10-minute timer and solve just ONE past-paper problem.',
    'Your competition is already past the hardest part—starting. Close the tabs, drop the phone in your bag, and write line 1.'
  ],
  overwhelmed: [
    'Staring at the entire syllabus makes you freeze; finishing one topic in the library cuts your home study pressure in half. Pick the ugliest topic and do 20 minutes.',
    'Nobody hires "overwhelmed" and nobody awards a {gpa} CGPA for worrying. Write down the next single micro-step and execute it immediately.',
    'Everything feels impossible until 15 minutes in. Do not plan the whole semester—just finish the next 2 pages or 1 numerical.'
  ],
  focus: [
    'A phone sitting face-down on your desk is still stealing your IQ. Zip it in your backpack or toss it on the bed for 40 minutes.',
    'Re-reading slides while half-scrolling Reels is fake productivity. Close the screen and write the derivation cold on blank paper.',
    'Leave the noisy adda spot. One silent 45-minute block in the library beats 3 distracted hours at home.'
  ],
  motivation: [
    'Brutal truth: nobody is coming to save your CGPA, your MSc application, or your physique. If you wait to "feel like it," you will still be waiting next year.',
    'Companies do not hire below 3.00 CGPA just because you had great vibes in the cafeteria. Discipline now buys freedom later.',
    'Future-you either gets the job, the MSc admit, and the lean physique—or makes excuses about why this semester was "too busy." Pick one today.'
  ],
  badstreak: [
    'A 2-day slip is normal; turning it into a 2-week collapse is a choice. Stop the bleeding right now with one tiny win.',
    'Missing one workout or one study block didn\'t ruin you—letting guilt convince you to skip today is what actually ruins you.',
    'Forget the streak number. Win the next 30 minutes and you are officially back in the game.'
  ],
  workout: [
    'Nobody is going to burn off 92 kg for you. Every skipped gym day is a vote to stay soft—go do the 5-minute warm-up and decide after.',
    'Your muscles do not care that you are tired from class. Show up, hit your 3 working sets cleanly, and let the 10m Treadmill + 10m Cross Trainer do its job.',
    'You already know how bad skipping feels at midnight. Walk into the gym, touch the first bar, and momentum will take over.'
  ],
  nutrition: [
    'Pessimistic reality check: that extra plate of oily biryani or sweet tea buys 4 minutes of dopamine and erases 3 days of cardio and calorie deficit.',
    'You cannot out-walk 4 tablespoons of floating curry oil. Drain the oil, eat protein & veggies first, and watch the scale actually move.',
    'Cravings peak and die in 12 minutes; regret from breaking your cut lasts all week. Drink 500 ml cold water or black coffee and wait 15 minutes.',
    'If you keep "starting the diet tomorrow," two months will pass and you will still be at the exact same weight. Hold the line on THIS meal.'
  ]
};

const GRADE_SCALE = [
  { letter: 'A+', gp: 4.00 },
  { letter: 'A',  gp: 3.75 },
  { letter: 'A-', gp: 3.50 },
  { letter: 'B+', gp: 3.25 },
  { letter: 'B',  gp: 3.00 },
  { letter: 'B-', gp: 2.75 },
  { letter: 'C+', gp: 2.50 },
  { letter: 'C',  gp: 2.25 },
  { letter: 'D',  gp: 2.00 },
  { letter: 'F',  gp: 0.00 }
];

// Spring 2026 (Year 4 / Semester 2) courses - 15.0 credits total
const SEMESTER_COURSES = [
  { key: 'cim',     subject: 'cim',     code: 'IPE 4201', name: 'Computer Integrated Manufacturing', credits: 3.0, targetLetter: 'A+' },
  { key: 'ibm',     subject: 'ibm',     code: 'IPE 4203', name: 'Industrial & Business Management',  credits: 3.0, targetLetter: 'A'  },
  { key: 'etmt',    subject: 'etmt',    code: 'IPE 4015', name: 'Emerging Trends in Mfg & Tech',     credits: 3.0, targetLetter: 'A'  },
  { key: 'qm',      subject: 'qm',      code: 'IPE 4205', name: 'Quality Management',                credits: 3.0, targetLetter: 'A+' },
  { key: 'sim_lab', subject: 'sim_lab', code: 'IPE 4206', name: 'Industrial Simulation Sessional',   credits: 1.5, targetLetter: 'A+' },
  { key: 'bcs',     subject: 'bcs',     code: 'IPE 4208', name: 'Business Communication Seminar',    credits: 1.5, targetLetter: 'A+' }
];

const START_PUSH_HIGH = [
  '{name} starts now. Nobody is coming to save your GPA—sit down or accept mediocrity.',
  '{name} begins now. Every time you skip, someone hungrier takes the MSc seat you wanted.',
  '{name} time. Your {gpa} target doesn\'t care how tired you feel. Start before the excuse wins.',
  'Stop negotiating with your own laziness—{name} starts now.',
  '{name} is live. Waiting 5 minutes is how you waste 2 hours and hate yourself tonight.',
  'You want {gpa} results with 2.80 habits. Open {name} right now or lower your standards.',
  '{name} starts now. Good intentions don\'t show up on your AUST transcript.',
  'Clock\'s running on {name}. Either you do the work now or you panic before finals—your pick.'
];
const START_PUSH_MEDIUM = [
  '{name} starts now. Skipping this once makes skipping tomorrow twice as easy.',
  '{name} time. Stop acting like your goals are optional.',
  'Time for {name}. Comfort is literally the thing keeping you stuck.',
  '{name} begins now. Do it tired or stay the exact same person next month.'
];

const REALITY_CHECK_FACTS = {
  diet: [
    'Two extra tablespoons of floating curry oil (~240 kcal) just erased 30 minutes of gym cardio. Drain the oil or stay at 92 kg.',
    'You didn\'t earn a cheat meal for being disciplined for 3 days. Mild hunger is literally what fat loss feels like.',
    'Walking 20 minutes means nothing if you pile 600 kcal of extra rice on top. Eat veggies and protein BEFORE rice.',
    '5.5 hours of sleep on a cut burns 55% less fat and 60% more muscle. Late-night scrolling is turning you skinny-fat.',
    'Sitting down right after eating rice spikes your blood sugar into fat storage. Get up and walk 10 minutes right now.',
    'Miss your 180g protein target today and your deficit eats muscle instead of fat. Fix your next meal.',
    'Every "just one bite" you didn\'t log still went straight to your waist. Your body keeps receipts even when you don\'t.',
    'Drink 500 ml of water 30 minutes before eating—half your "hunger" is just boredom and dehydration.'
  ],
  study: [
    'Someone applying for the exact same MSc abroad seat is studying right now while you\'re staring at your phone.',
    'Final semester at AUST doesn\'t hand out do-overs. Every skipped block is a permanent mark on your transcript.',
    'Re-reading slides is just procrastination wearing a study costume. Close the PDF and solve past papers.',
    'Your thesis won\'t write itself—and "I\'ll do it Friday" is how people end up begging for extensions.',
    'You want a 3.90 semester with 2.80 daily effort. Close the gap right now or stop lying about your target.',
    'If you can\'t solve the problem without peeking at the solution, you don\'t know it. Stop fooling yourself.',
    'Five minutes of checking notifications turns into 45 minutes of dead time. Put the phone face-down and grind.',
    'Nobody hands out scholarships for "trying hard." Results are the only currency.'
  ],
  workout: [
    'Half-assing your last 3 reps is why people lift for years and still look like they don\'t touch weights.',
    'Nobody is coming to drag you to the gym. Move the iron today or look the exact same in two months.',
    'Skipping one session makes skipping the next one twice as easy. Don\'t hand laziness the steering wheel.',
    'You said you wanted visible muscle in 8 weeks. Today\'s effort either proves you meant it or proves you\'re all talk.',
    '10 min incline treadmill + 10 min cross trainer after lifting isn\'t hard—staying out of shape is.',
    'If your weights aren\'t holding steady or climbing while cutting, you\'re coasting. Push Set 3 to real failure.'
  ],
  discipline: [
    'Waiting until you "feel motivated" is a guaranteed strategy to stay average. Do the work without feeling like it.',
    'Every time you take the easy way out, you cast a vote to stay exactly where you hate being.',
    'You already know what regret feels like at midnight after a wasted day. Don\'t buy it again today.',
    'Motivation is a scam—it disappears the second things get uncomfortable. Only ruthlessness gets it done.',
    'Nobody cares about your excuses, your stress, or your mood. They only see whether you delivered.',
    'Either you suffer the discipline of the routine now, or you suffer the regret of staying stuck later.'
  ]
};

function pickRealityLine(category, seedStr) {
  let pool = [];
  if (category && REALITY_CHECK_FACTS[category]) {
    pool = REALITY_CHECK_FACTS[category];
  } else {
    pool = [
      ...REALITY_CHECK_FACTS.diet,
      ...REALITY_CHECK_FACTS.study,
      ...REALITY_CHECK_FACTS.workout,
      ...REALITY_CHECK_FACTS.discipline
    ];
  }
  if (!pool.length) return '';
  if (seedStr) {
    let h = 0;
    for (let i = 0; i < seedStr.length; i++) h = ((h << 5) - h) + seedStr.charCodeAt(i);
    return pool[Math.abs(h) % pool.length];
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

function getRealityCategoryForTask(task) {
  const s = ((task && task.subject) || '').toLowerCase();
  if (s === 'workout' || s === 'cardio') return 'workout';
  if (['cim', 'ibm', 'etmt', 'qm', 'sim_lab', 'bcs', 'uni', 'lab', 'thesis'].includes(s)) return 'study';
  return 'discipline';
}

const GOALS = {
  targetGpa: 3.900,
  longTerm: 'MSc in Automotive Engineering abroad'
};

const SEMESTER = {
  name: 'Spring 2026',
  finalStart: '2027-04-15',
  finalEnd: '2027-05-20'
};

const WORKOUT_PLAN_VERSION = 31;

const WORKOUT_SESSION_TEMPLATES = {
  'Push A': {
    type: 'Push',
    approxCalories: 340,
    focus: 'Smith & Machine Push: Upper/Mid Chest, Side Delts & Biceps. Compounds: 1–2 RIR + Set 3 Failure; Isolations: Failure.',
    warmups: [
      { name: 'Arm Circles', target: '30s fwd + 30s back', slug: 'wu_arm_circles' },
      { name: 'Cable External Rotation', target: '2 × 15 light', slug: 'wu_external_rot' },
      { name: 'Wall Angels (Posture Slide)', target: '2 × 12 slow · fixes rounded shoulders', slug: 'wu_wall_angels' },
      { name: 'Scapular Push-Ups', target: '15 controlled reps', slug: 'wu_scap_pushup' }
    ],
    postCardio: {
      label: '10m Incline Treadmill + 10m Cross Trainer (Zone-2)',
      activity: '10m Treadmill + 10m Cross Trainer',
      minutes: 20
    },
    exercises: [
      { name: 'Smith Incline Bench Press', sets: 3, reps: '6–10 (S3 Fail)', weight: '', done: false },
      { name: 'Machine Chest Press', sets: 3, reps: '8–12 (S3 Fail)', weight: '', done: false },
      { name: 'Pec Deck', sets: 3, reps: '10–15 · Failure', weight: '', done: false },
      { name: 'Cable Side Lateral Raise', sets: 3, reps: '12–15 · Failure', weight: '', done: false },
      { name: 'Preacher Curl', sets: 3, reps: '8–12 · Failure', weight: '', done: false },
      { name: 'Hammer Curl', sets: 3, reps: '10–12 · Failure', weight: '', done: false }
    ]
  },
  'Pull A': {
    type: 'Pull',
    approxCalories: 330,
    focus: 'Back Thickness, Rear Delt Size & Triceps. Compounds: 1–2 RIR + Set 3 Failure; Isolations: Failure.',
    warmups: [
      { name: 'Cat-Cow & Thoracic Opener', target: '10 reps each', slug: 'wu_cat_cow' },
      { name: 'Light Cable Face Pull', target: '2 × 15 warm-up', slug: 'face_pull' },
      { name: 'Chin Tucks & Wall Angels', target: '15 tucks + 12 slides · fixes neck/upper back', slug: 'wu_wall_angels' },
      { name: 'Scapular Pull-Downs', target: '12 slow reps', slug: 'wide_lat_pulldown' }
    ],
    postCardio: {
      label: '10m Cross Trainer + 10m Stationary Bike (Zone-2)',
      activity: 'Cross Trainer',
      minutes: 20
    },
    exercises: [
      { name: 'Wide-Grip Lat Pulldown', sets: 3, reps: '8–12 (S3 Fail)', weight: '', done: false },
      { name: 'Chest-Supported T-Bar Row', sets: 3, reps: '8–10 (S3 Fail)', weight: '', done: false },
      { name: 'Wide-Grip Seated Row', sets: 3, reps: '10–12 (S3 Fail)', weight: '', done: false },
      { name: 'Reverse Pec Deck', sets: 3, reps: '12–15 · Failure', weight: '', done: false },
      { name: 'Dumbbell / Smith Shrugs', sets: 3, reps: '10–15 · Failure', weight: '', done: false },
      { name: 'Overhead Rope Tricep Extension', sets: 3, reps: '10–12 · Failure', weight: '', done: false },
      { name: 'Cable Rope Pushdown', sets: 3, reps: '10–15 · Failure', weight: '', done: false }
    ]
  },
  'Leg & Abs': {
    type: 'Legs',
    approxCalories: 380,
    focus: 'Quads, Dedicated Glutes (Machine Hip Thrust), Hamstrings, Calves & Weighted Abs.',
    warmups: [
      { name: 'Dynamic Leg Swings', target: '12/leg front & side', slug: 'wu_leg_swings' },
      { name: 'Kneeling Hip Flexor Stretch', target: '30s/side · fixes pelvic tilt', slug: 'wu_hip_flexor' },
      { name: 'Bodyweight Glute Bridge', target: '15 reps w/ pause', slug: 'wu_glute_bridge' },
      { name: 'Bodyweight Squat', target: '15 deep reps', slug: 'wu_bw_squat' }
    ],
    postCardio: {
      label: 'Skip gym machines on Leg day - 10–15m easy walk after dinner',
      activity: 'Post-Meal Walk (10–15 min)',
      minutes: 15
    },
    exercises: [
      { name: 'Smith Machine Squat', sets: 3, reps: '6–10 (S3 Fail)', weight: '', done: false },
      { name: 'Machine Leg Press', sets: 3, reps: '10–12 (S3 Fail)', weight: '', done: false },
      { name: 'Leg Extension', sets: 3, reps: '12–15 · Failure', weight: '', done: false },
      { name: 'Machine Hip Thrust (Leg Curl Pad)', sets: 3, reps: '8–12 (S3 Fail)', weight: '', done: false },
      { name: 'Smith/DB Romanian Deadlift', sets: 3, reps: '8–10 (S3 Fail)', weight: '', done: false },
      { name: 'Leg Curl', sets: 3, reps: '10–15 · Failure', weight: '', done: false },
      { name: 'Standing Smith Calf Raise', sets: 3, reps: '12–15 · Failure', weight: '', done: false },
      { name: 'Cable Crunch', sets: 3, reps: '12–15 · Failure', weight: '', done: false }
    ]
  },
  'Push B': {
    type: 'Push',
    approxCalories: 345,
    focus: 'Dumbbell & Lower-Chest Push: Incline DB, High-to-Low Cable, Pec Deck, Shoulders & Biceps.',
    warmups: [
      { name: 'Arm Circles', target: '30s fwd + 30s back', slug: 'wu_arm_circles' },
      { name: 'Cable External Rotation', target: '2 × 15 light', slug: 'wu_external_rot' },
      { name: 'Wall Angels (Posture Slide)', target: '2 × 12 slow · fixes rounded shoulders', slug: 'wu_wall_angels' },
      { name: 'Scapular Push-Ups', target: '15 controlled reps', slug: 'wu_scap_pushup' }
    ],
    postCardio: {
      label: '10m Incline Treadmill + 10m Cross Trainer (+ opt. 10m Bike)',
      activity: '10m Treadmill + 10m Cross Trainer',
      minutes: 20
    },
    exercises: [
      { name: 'Incline Dumbbell Press', sets: 3, reps: '8–12 (S3 Fail)', weight: '', done: false },
      { name: 'High-to-Low Cable Fly / Pulldown', sets: 3, reps: '10–15 · Failure', weight: '', done: false },
      { name: 'Pec Deck', sets: 3, reps: '10–15 · Failure', weight: '', done: false },
      { name: 'Machine Shoulder Press', sets: 3, reps: '8–12 (S3 Fail)', weight: '', done: false },
      { name: 'Cable Side Lateral Raise', sets: 3, reps: '12–15 · Failure', weight: '', done: false },
      { name: 'Bayesian Cable Curl', sets: 3, reps: '10–12 · Failure', weight: '', done: false },
      { name: 'Hammer Curl', sets: 3, reps: '10–12 · Failure', weight: '', done: false }
    ]
  },
  'Pull B': {
    type: 'Pull',
    approxCalories: 330,
    focus: 'Demon-Back Upper Thickness (Wide-Grip Row), Lat Width, Reverse Pec Deck & Triceps (Face Pull in Warm-Up).',
    warmups: [
      { name: 'Cat-Cow & Thoracic Opener', target: '10 reps each', slug: 'wu_cat_cow' },
      { name: 'Light Cable Face Pull', target: '2 × 15 warm-up', slug: 'face_pull' },
      { name: 'Chin Tucks & Wall Angels', target: '15 tucks + 12 slides · fixes neck/upper back', slug: 'wu_wall_angels' },
      { name: 'Scapular Pull-Downs', target: '12 slow reps', slug: 'wide_lat_pulldown' }
    ],
    postCardio: {
      label: '10m Incline Treadmill + 10m Bike (+ opt. 10m Cross Trainer)',
      activity: '10/10/10 Gym Cardio Mix',
      minutes: 30
    },
    exercises: [
      { name: 'Wide-Grip Lat Pulldown', sets: 3, reps: '8–12 (S3 Fail)', weight: '', done: false },
      { name: 'Wide-Grip Seated Row', sets: 3, reps: '10–12 (S3 Fail)', weight: '', done: false },
      { name: 'Chest-Supported T-Bar Row', sets: 3, reps: '8–10 (S3 Fail)', weight: '', done: false },
      { name: 'Reverse Pec Deck', sets: 3, reps: '12–15 · Failure', weight: '', done: false },
      { name: 'Dumbbell / Smith Shrugs', sets: 3, reps: '10–15 · Failure', weight: '', done: false },
      { name: 'Overhead Rope Tricep Extension', sets: 3, reps: '10–12 · Failure', weight: '', done: false },
      { name: 'Cable Rope Pushdown', sets: 3, reps: '10–15 · Failure', weight: '', done: false }
    ]
  },
  'Park Walk & Core': {
    type: 'Cardio',
    approxCalories: 420,
    focus: 'Gym Off (Fri/Sat): 1–2 hr Outdoor Park Walk + 10-min Posture Correction & Core.',
    warmups: [
      { name: 'Dynamic Leg Swings', target: '10/leg before walk', slug: 'wu_leg_swings' },
      { name: 'Bodyweight Glute Bridge', target: '12 activation reps', slug: 'wu_glute_bridge' }
    ],
    postCardio: {
      label: '1 to 2 Hours Outdoor Park Walk (Brisk Zone-2)',
      activity: 'Outdoor Park Walk (1–2 hr)',
      minutes: 60
    },
    exercises: [
      { name: 'Prone Superman / Y-T-W Raises', sets: 3, reps: '12 reps · 2s hold', weight: '', done: false },
      { name: 'Lying Leg Raise', sets: 3, reps: 'To Failure', weight: '', done: false },
      { name: 'Dead Bug', sets: 3, reps: '12/side', weight: '', done: false },
      { name: 'Plank', sets: 2, reps: '45–60s', weight: '', done: false }
    ]
  }
};

const DAY_SESSION_MAP = {
  Sunday: 'Push A', Monday: 'Pull A', Tuesday: 'Leg & Abs',
  Wednesday: 'Push B', Thursday: 'Pull B', Friday: null, Saturday: null
};

const QUICK_FOODS = [
  { name: 'Chicken Breast (200g)', calories: 330, protein: 62, carbs: 0, fat: 7 },
  { name: 'Rice (1 cup)', calories: 206, protein: 4, carbs: 45, fat: 0 },
  { name: 'Eggs (2)', calories: 140, protein: 12, carbs: 1, fat: 10 },
  { name: 'Banana', calories: 105, protein: 1, carbs: 27, fat: 0 },
  { name: 'Roti (1 piece)', calories: 120, protein: 3, carbs: 20, fat: 3 },
  { name: 'Rui Fish', calories: 220, protein: 22, carbs: 5, fat: 12 },
  { name: 'Beef', calories: 320, protein: 25, carbs: 6, fat: 22 },
  { name: 'Chicken (Home-style)', calories: 260, protein: 26, carbs: 6, fat: 15 },
  { name: 'Masoor Dal', calories: 180, protein: 10, carbs: 25, fat: 5 },
  { name: 'Tilapia', calories: 190, protein: 30, carbs: 0, fat: 7 },
  { name: 'Pangash', calories: 230, protein: 20, carbs: 4, fat: 15 }
];

const CARDIO_ACTIVITIES = [
  { name: '10m Treadmill + 10m Cross Trainer', calsPerMin: 7.5 },
  { name: '10/10/10 Gym Cardio Mix', calsPerMin: 7.8 },
  { name: 'Outdoor Park Walk (1–2 hr)', calsPerMin: 5.5 },
  { name: 'Post-Meal Walk (10–15 min)', calsPerMin: 4.5 },
  { name: 'Brisk Walk', calsPerMin: 5 },
  { name: 'Incline Treadmill Walk', calsPerMin: 6 },
  { name: 'Jog / Run', calsPerMin: 11 },
  { name: 'Interval Training', calsPerMin: 12 },
  { name: 'Cycling (Gym)', calsPerMin: 8 },
  { name: 'Rowing Machine', calsPerMin: 10 },
  { name: 'Cross Trainer', calsPerMin: 9 },
  { name: 'Swimming', calsPerMin: 9 }
];



const AUST_EXAM_HACKS = [
  {
    id: 'zero_excuse_num',
    cat: 'anti_partial',
    tag: 'ANTI-PARTIAL #1',
    metric: 'Stops 1–2 mark deductions/part',
    title: 'The 4-Step "Zero-Excuse" Numerical Template',
    why: 'Strict AUST engineering faculty dock partial marks (turning a 4/4 solution into 3/4) for missing units, unstated assumptions, or skipped algebra, even when your final number is 100% right.',
    action: 'Always write in strict order: (1) Given Data + Units → (2) Exact Slide/Textbook Formula → (3) Clear Substitution → (4) Boxed Final Answer + Units. Give zero excuses to cut marks.'
  },
  {
    id: 'ruler_diagram',
    cat: 'script',
    tag: 'VISUAL ANCHOR',
    metric: '+15–20% higher theory scoring',
    title: 'Draw a Labeled Ruler Diagram Even When Not Asked',
    why: 'Walls of paragraph text invite harsh 60–70% partial grading. A crisp labeled schematic, flowchart, FBD, or control chart mentally anchors the teacher at 85–90% before they even finish reading.',
    action: 'For CIM, QM, IBM, and ETMT theory questions: open with a neat 4-line ruler diagram or block flowchart, then explain in numbered bullet points underneath.'
  },
  {
    id: 'slide_keywords',
    cat: 'anti_partial',
    tag: 'GRADER PSYCHOLOGY',
    metric: 'Kills "skimmed = 3/4" grading',
    title: 'Underline Exact Instructor Slide Keywords',
    why: 'Faculty grade dozens of scripts quickly while scanning for specific terms from their own slides/board notes. Paraphrasing in casual English often gets partial credit even if the idea is right.',
    action: 'Keep a 10-keyword list per chapter directly from your course teacher\'s slides, use those exact terms in your answer, and underline them cleanly.'
  },
  {
    id: 'page_one_halo',
    cat: 'script',
    tag: 'HALO EFFECT',
    metric: 'Sets an A+ mental anchor',
    title: 'Put Your Cleanest, 100%-Certain Question on Page 1',
    why: 'Examiners form a subconscious impression of your caliber on Page 1. Opening with a shaky or scratched-out answer triggers stricter scrutiny on every page that follows.',
    action: 'Spend 2 minutes scanning the paper, pick the question you know cold, and make Page 1 look like a printed solution manual.'
  },
  {
    id: 'whitespace_clean',
    cat: 'script',
    tag: 'HANDWRITING HACK',
    metric: 'Reduces subconscious harshness',
    title: 'Whitespace + Single-Line Strikethroughs Only',
    why: 'Cramped lines, scribbled-over mistakes, and squeezed sub-parts frustrate tired graders and quietly cost 0.5–1 mark per question across the whole script.',
    action: 'Start every main question on a fresh page, leave 2 blank lines between (a), (b), (c), keep clean margins, and cross out errors with ONE neat horizontal line.'
  },
  {
    id: 'shield_30',
    cat: 'gpa_math',
    tag: '3.90 SAFETY SHIELD',
    metric: 'Need only 52/70 (74%) for A+',
    title: 'Win 28/30 Before Finals to Absorb Harsh Marking',
    why: 'If you enter finals with 21/30 in quizzes/attendance, you need 59/70 (84%) for an A+ - nearly impossible under a strict grader. With 28/30, you only need 52/70 (74.3%)!',
    action: 'Treat every class test/quiz as an A+ lock and protect attendance/assignments. That 7-mark cushion is your anti-partial-mark armor.'
  },
  {
    id: 'never_blank',
    cat: 'anti_partial',
    tag: 'DAMAGE CONTROL',
    metric: 'Rescues 30–50% per stuck part',
    title: 'Never Leave a Sub-Part Blank, Write the Skeleton',
    why: 'Leaving a tough 6-mark sub-part blank guarantees 0/6, which alone can knock a course from A+ (4.00) down to A- (3.50).',
    action: 'Even if stuck on algebra, write the governing equation, variable definitions, boundary conditions, and diagram, recovering 2–3 marks rescues your GPA.'
  },
  {
    id: 'root_24h',
    cat: 'root_prep',
    tag: 'ZERO FINALS PANIC',
    metric: '3-hr revision vs 3 sleepless nights',
    title: 'The Root-Level 24-Hour 1-Page Rule (Weeks 1–12)',
    why: 'Finals hyperventilation happens when 12 weeks of messy slides pile up untouched. Starting from the root in Week 1 makes finals pure calm repetition.',
    action: 'Within 24 hours of each class, write ONE clean A4 page: key formulas + instructor\'s exact definitions + 1 solved numerical. By finals, your entire course is a 12-page weapon.'
  },
  {
    id: 'past_paper_8020',
    cat: 'root_prep',
    tag: 'AUST 80/20 RULE',
    metric: 'Predicts 70%+ of final patterns',
    title: 'Solve Last 3–5 Semesters\' Past Papers By Hand Early',
    why: 'Reading solutions tricks your brain into false confidence, then you freeze under exam pressure. AUST course patterns repeat core numerical archetypes every few semesters.',
    action: 'From Week 4 onward, map repeated chapters from the last 3–5 AUST papers and solve them on blank paper with a timer and calculator, no peeking.'
  },
  {
    id: 'sessional_lock',
    cat: 'gpa_math',
    tag: '3.90 GPA MATH',
    metric: '3.0 easy credits at 4.00',
    title: 'Lock 4.00 in Both Sessionals (IPE 4206 & IPE 4208)',
    why: 'In Spring 2026 (15 credits), locking A+ (4.00) in Sim Lab (1.5) + BCS (1.5) + 2 theory courses (CIM, QM) lets you still hit an exact 3.900 even with two A (3.75) grades.',
    action: 'Submit spotless sessional reports early, rehearse 5 core viva questions per lab, and bank those 3.0 guaranteed 4.00 credits.'
  }
];


const UNFAIR_STUDY_CHEATS = [
  {
    id: 'cafeteria_to_library',
    cat: 'campus',
    tag: 'CAMPUS HACK',
    metric: 'Cuts night study pressure by 50%',
    title: 'Skip Cafeteria Adda → Finish 1 Topic in the AUST Library',
    why: '45 minutes of aimless cafeteria adda between classes evaporates into zero progress—and dumps 3 chapters onto your desk at 11 PM when you are exhausted.',
    action: 'Duck into the library for just 40 minutes between classes and finish ONE lecture or problem set. You walk home with half your study pressure already dead.'
  },
  {
    id: 'sub3_hr_filter',
    cat: 'career',
    tag: 'HR FILTER REALITY',
    metric: '< 3.00 CGPA = Auto-Trash',
    title: 'Beat the Sub-3.00 CGPA Auto-Reject Filter',
    why: 'Corporate HR portals in Dhaka literally auto-filter resumes below 3.00 CGPA before a human even reads your name—and MSc Automotive Engineering committees abroad are even harsher.',
    action: 'Treat every quiz, assignment, and lab viva as free CGPA armor. Never donate easy marks out of laziness.'
  },
  {
    id: 'past_paper_8020',
    cat: 'exam',
    tag: '80/20 EXPLOIT',
    metric: 'High-ROI exam prep',
    title: 'Past Papers First, 80-Slide Decks Second',
    why: 'Most semester finals repeat core numerical and derivation patterns from the last 5 years of question papers. Reading slides passively from page 1 is the slowest way to score.',
    action: 'Open the last 3–5 past papers first, circle the recurring problem types, and master those cold before touching low-yield filler slides.'
  },
  {
    id: 'one_line_lock',
    cat: 'memory',
    tag: '24-HOUR LOCK',
    metric: '3× faster exam revision',
    title: 'Write a 3-Bullet Lecture Lock Within 24 Hours',
    why: 'If you wait 3 weeks to look at a lecture, you are re-learning it from scratch right before exams while panicking.',
    action: 'Spend 5 minutes after class writing the 3 key equations or ideas from memory. Future-you before finals will thank you.'
  },
  {
    id: 'active_recall_cold',
    cat: 'memory',
    tag: 'ACTIVE RECALL',
    metric: 'Zero fake productivity',
    title: 'Close the PDF & Write the Derivation Cold',
    why: 'Re-reading and color-highlighting feels comforting, but fools you into thinking you know it until the blank exam script exposes you.',
    action: 'Close the notes, solve the numerical or derivation on blank paper, and only check the notes where you actually got stuck.'
  },
  {
    id: 'thesis_micro_sprint',
    cat: 'thesis',
    tag: 'THESIS CHEAT',
    metric: '4 × 30m/wk = 1 finished chapter',
    title: '30-Minute Micro-Sprints Beat "Thesis Weekends"',
    why: 'Waiting for a magical free weekend to work on your thesis guarantees nothing moves until pre-defense panic hits.',
    action: 'Run four 30-minute sprints per week (1 figure, 1 paragraph, or 3 citations per sprint). Small daily bricks finish the thesis calmly.'
  },
  {
    id: 'phone_nuclear',
    cat: 'focus',
    tag: 'NUCLEAR FOCUS',
    metric: '2× deeper focus',
    title: 'Put Your Phone in Another Room (Not Face-Down)',
    why: 'A phone sitting face-down next to your notebook still hijacks attention every 90 seconds—one "quick check" kills 20 minutes of deep work.',
    action: 'Zip your phone inside your backpack in the library or leave it on your bed across the room for one strict 45-minute block.'
  },
  {
    id: 'sleep_over_cram',
    cat: 'career',
    tag: 'DOUBLE WIN',
    metric: 'Protects GPA + Fat Loss',
    title: 'Stop Trading Sleep for 2 AM Cramming',
    why: 'Sleeping 5 hours wrecks exam memory consolidation AND slashes diet fat loss by 55% while burning hard-earned muscle.',
    action: 'Finish one focused block in the campus library during the day so you can shut the laptop and lock 7.5–8 hours of sleep.'
  }
];

const UNFAIR_FAT_LOSS_HACKS = [
  {
    id: 'mint_reset',
    cat: 'cravings',
    tag: 'CRAVING KILLER',
    metric: 'Kills sweet cravings in 2 min',
    title: 'Brush Your Teeth or Chew Mint Gum Right After Dinner',
    why: 'Nighttime cravings are mostly a taste-bud habit, not real hunger. Strong mint toothpaste or sugar-free mint gum resets your palate, almost nothing sweet or salty tastes good right after mint.',
    action: 'Finish dinner, wait 10 min, then brush your teeth or pop a mint gum. Signals "kitchen is closed" to your brain.'
  },
  {
    id: 'fifteen_min_wave',
    cat: 'cravings',
    tag: 'CRAVING KILLER',
    metric: 'Craving peaks & drops in 15m',
    title: 'The 15-Minute Rule + Cold Zero-Cal Fizz',
    why: 'Neurologically, acute food cravings surge like a wave and subside within 10–15 minutes if you delay acting on them. Adding carbonation (diet soda or sparkling water + lime) physically expands the stomach and mimics a treat.',
    action: 'Never say "I can\'t have it" - tell yourself "I\'ll wait 15 minutes and drink a cold glass of water/zero-cal soda first." 9 out of 10 times the urge vanishes.'
  },
  {
    id: 'volume_salad_bowl',
    cat: 'cravings',
    tag: 'CRAVING KILLER',
    metric: '~45 kcal for a huge crunch bowl',
    title: 'The 300g Cucumber + Tomato + Lemon + Bit Noon Bowl',
    why: 'Most evening study cravings are actually a desire to chew something crunchy and salty, not a need for 600 kcal of chanachur, singara, or biscuits.',
    action: 'Slice 1 big cucumber + 1 tomato with lemon juice, green chili, and bit noon (black salt). Huge volume, ~45 kcal, takes 10 minutes to eat.'
  },
  {
    id: 'protein_anchor',
    cat: 'cravings',
    tag: 'CRAVING KILLER',
    metric: 'Stops 5 PM–11 PM sugar crashes',
    title: 'Never Eat Naked Carbs - Anchor Every Meal With 30g+ Protein',
    why: 'Eating mostly rice, roti, or snacks spikes blood sugar fast and crashes it 2 hours later, triggering intense cravings for sweets and fried food.',
    action: 'If a snack craving hits hard, eat 2 boiled eggs or a bowl of plain tok doi (unsweetened yogurt) + salt/spice. Real hunger disappears; fake cravings lose.'
  },
  {
    id: 'friction_trap',
    cat: 'cravings',
    tag: 'CRAVING KILLER',
    metric: 'Cuts impulse snacking by >80%',
    title: 'Zero Trigger Snacks Within Arm\'s Reach of Your Desk',
    why: 'Willpower fails at 11 PM during study sessions. If chanachur, chips, or biscuits sit on your desk, you will eat them automatically; if you have to walk outside to buy them, you won\'t.',
    action: 'Keep only a 1L water bottle, black coffee/green tea, and sugar-free gum at your desk. Out of sight = out of macros.'
  },
  {
    id: 'night_protein',
    cat: 'cravings',
    tag: 'CRAVING KILLER',
    metric: 'Full past midnight while cutting',
    title: 'Save Slow-Digesting Protein for Your Last Meal',
    why: 'Late-night hunger ruins more cuts than lunch ever does. Slow-digesting protein (chicken, eggs, paneer, or thick tok doi) releases amino acids steadily for hours.',
    action: 'Shift 40–50g of your daily 180g protein into dinner (or a late-evening egg/yogurt mini-meal) so you fall asleep full without raiding the kitchen.'
  },
  {
    id: 'post_meal_walk',
    cat: 'metabolic',
    tag: 'GLUCOSE CHEAT',
    metric: 'Blunts rice spike immediately',
    title: 'Walk 10–15 Min IMMEDIATELY After Rice',
    why: 'Most people sit or lie down after lunch/dinner, letting a heavy white-rice blood-sugar surge spike insulin and trigger fat storage. Clinical testing shows walking right after eating (not 1 hour later) lets working leg muscles pull glucose straight out of the bloodstream.',
    action: 'Right after lunch or dinner, even pacing your room, hallway, or roof for 10–15 minutes, counts. Zero sweat, massive metabolic return.'
  },
  {
    id: 'food_order',
    cat: 'bd_diet',
    tag: 'PLATE ORDER HACK',
    metric: '>40% lower glucose peak',
    title: 'Eat Veggies & Protein BEFORE Touching Rice',
    why: 'In Weill Cornell clinical trials (Shukla et al.), eating vegetables and protein 10 minutes before carbs cut post-meal glucose peaks by >40% and slashed insulin surges compared to eating carbs first, with the exact same food.',
    action: 'At Bangladeshi meals: finish your shobji/salad + chicken/fish/egg/dal first, then eat your rice last. You stay fuller for hours and naturally eat less rice.'
  },
  {
    id: 'water_preload',
    cat: 'hunger',
    tag: 'APPETITE HACK',
    metric: '44% more weight lost in trials',
    title: 'The 500 ml Water Preload (30 Min Pre-Meal)',
    why: 'Drinking 500 ml (~2 glasses) of plain water 30 minutes before eating stretches stomach mechanoreceptors and temporarily raises energy expenditure, making dieters eat fewer calories without feeling deprived.',
    action: 'Chug 500 ml water 20–30 min before lunch and dinner. Bonus: add a pinch of salt or lemon if fasting.'
  },
  {
    id: 'oil_audit',
    cat: 'bd_diet',
    tag: 'BD DIET TRAP',
    metric: '1 tbsp oil = ~120 hidden kcal',
    title: 'Drain the Floating Curry Oil (Save 250–400 kcal/Day)',
    why: 'Home-style Bangladeshi curries, bhuna, and restaurant bhaji often swim in 2–4 tablespoons of soybean/mustard oil per serving, that is 240–480 invisible calories with zero fullness and zero protein.',
    action: 'Scoop meat/fish/veggies from the top instead of ladling oily jhol over rice, and ask for 1 tsp oil or air-fried/grilled prep when possible.'
  },
  {
    id: 'boiled_potato',
    cat: 'hunger',
    tag: 'SATIETY KING',
    metric: '323% Satiety Index (#1 food)',
    title: 'Swap Half Your Rice for Boiled Potatoes (Aloo Bhorta Lite)',
    why: 'In the University of Sydney Satiety Index (Holt et al.), boiled potatoes scored 323% vs white bread (100%) - the #1 most filling food per calorie on Earth, over 3× more satiating than bread and far higher than white rice.',
    action: 'Make oil-free boiled aloo with green chili, onion, salt, and coriander (skip heavy mustard oil). Massive stomach volume for tiny calories.'
  },
  {
    id: 'sleep_multiplier',
    cat: 'cardio_sleep',
    tag: 'UNFAIR MULTIPLIER',
    metric: '55% less fat lost on 5.5h sleep',
    title: 'Sleep 7.5–8.5 Hours or Your Cut Burns Muscle',
    why: 'In a landmark Annals of Internal Medicine crossover trial (Nedeltcheva et al.), dieters sleeping 5.5 hours lost 55% LESS body fat and 60% MORE lean muscle mass than the exact same diet on 8.5 hours sleep, while feeling much hungrier.',
    action: 'Protect sleep like a workout. Cutting calories on 5 hours of sleep during semester crunch sabotages both fat loss and your bench/squat.'
  },
  {
    id: 'incline_vs_hiit',
    cat: 'cardio_sleep',
    tag: 'CARDIO CHEAT',
    metric: '~350 kcal/30m · Zero binge hunger',
    title: 'Incline Walking (Zone 2) Beats Daily HIIT for Cuts',
    why: 'Daily all-out HIIT spikes cortisol, wrecks leg recovery for Squats/RDLs, and triggers rebound hunger 3–4 hours later that makes you eat back the calories. Incline walking (e.g., 10–12% grade, brisk pace) burns nearly as much with zero appetite rebound.',
    action: 'Do 25–35 min incline walk (or brisk outdoor walk) 3–5×/week. Cap hard HIIT at 1–2×/week max during a cut.'
  },
  {
    id: 'lunch_heavy',
    cat: 'metabolic',
    tag: 'TIMING EDGE',
    metric: 'Better 12-week fat loss',
    title: 'Make Lunch Your Biggest Meal, Keep Dinner Protein-Heavy',
    why: 'Controlled trials show people eating the same daily calories lose more weight when lunch is larger than dinner, because insulin sensitivity and diet-induced thermogenesis peak earlier in the day.',
    action: 'Put most of your rice/carbs around lunch + pre/post-workout, and keep dinner centered on chicken/fish/eggs + vegetables + light carbs.'
  },
  {
    id: 'caffeine_fizz',
    cat: 'hunger',
    tag: 'CRAVING KILLER',
    metric: '0 kcal appetite bridge',
    title: 'Black Coffee / Green Tea + Sparkling Water Between Meals',
    why: 'Mild caffeine blunts appetite hormones for 2–3 hours, while carbonated/cold water physically fills the stomach during late-afternoon study cravings when most diets break.',
    action: 'When 5 PM snack cravings hit at uni/desk: drink black coffee or green tea (no sugar/milk) + cold water, wait 15 minutes, craving vanishes.'
  },
  {
    id: 'neat_steps',
    cat: 'cardio_sleep',
    tag: 'SILENT BURNER',
    metric: '300–500 kcal/day effortlessly',
    title: 'Weaponize NEAT (8,000–10,000 Steps) Over Exhausting Cardio',
    why: 'Non-Exercise Activity Thermogenesis (walking between AUST classes, taking stairs, pacing during phone calls) burns more weekly fat than 3 gym cardio sessions, and never interferes with lifting to failure.',
    action: 'Take stairs up to 4 floors, pace while reviewing notes or taking calls, and stack a 10-min walk after every meal to hit 8k–10k steps on autopilot.'
  }
];

const TIPS_LIBRARY = {
  study: [
    'Active recall beats re-reading. Close the book and try to write down what you remember before checking - the struggle to recall is what builds the memory.',
    'Spaced repetition works better than cramming. Review a topic after 1 day, then 3 days, then a week - each review takes less time than the last.',
    'Teach it out loud to an empty room, or explain it as if to a junior student. If you can\'t explain it simply, you don\'t know it yet.',
    'Interleave subjects instead of blocking them. Studying CIM then Quality Management then CIM again beats 3 hours of only one subject.',
    'Past papers and problem sets teach you more per hour than reading notes. Prioritize doing over reading whenever exams are the goal.',
    'Study in the same format you\'ll be tested in. If the exam is handwritten, practice handwriting answers, not just typing or reading them.',
    'A 5-minute walk between subjects resets focus better than switching straight from one dense topic to another.',
    'Write a one-line summary of each lecture within 24 hours. This single habit does more for retention than almost anything else.',
    'When stuck on a hard problem, explain out loud exactly what you understand so far - often the gap reveals itself as you talk.',
    'Group study works only if everyone prepares first. Unprepared group study turns into a slower version of reading alone.'
  ],
  workout: [
    'Progressive overload is the actual driver of results - small consistent increases in weight, reps, or sets over weeks, not any single hard session.',
    'Compound lifts (squat, bench, row, press, deadlift) give more return per minute in the gym than isolation exercises. Build sessions around them.',
    'Form beats weight, always. A lighter weight done correctly builds more long-term strength than a heavier weight done sloppily.',
    'Rest 48 hours before training the same muscle group again - muscles grow during recovery, not during the workout itself.',
    'Track your lifts. If you don\'t know what you did last time, you can\'t tell if you\'re actually progressing.',
    'Warm up with a lighter set before your working weight, especially for squats, bench, and deadlift - it isn\'t optional past a certain weight.',
    'Sleep is part of training. Consistently under 6 hours of sleep blunts strength gains and recovery more than most people expect.',
    'A workout doesn\'t need to be long to count. 30 focused minutes with compound lifts beats 90 unfocused minutes on your phone between sets.',
    'Plateaus are normal, not a sign you\'re doing something wrong. Change rep ranges, exercise order, or take a lighter deload week before assuming failure.',
    'Cardio and lifting aren\'t in competition. Some cardio supports recovery and heart health without meaningfully hurting strength gains.'
  ],
  nutrition: [
    'Protein is the macro to prioritize. Aim for roughly 1.6–2.2g per kg of bodyweight per day if you\'re lifting regularly - it protects muscle whether cutting or building.',
    'Whole foods keep you fuller per calorie than processed ones. Rice, eggs, fish, and vegetables satisfy hunger far better than the equivalent calories in snacks.',
    'You don\'t need to eat perfectly every meal - you need your average over a week to be good. One meal doesn\'t make or break progress.',
    'Water and fiber (vegetables, dal, whole grains) are the cheapest tools for feeling full on fewer calories.',
    'Eating protein and vegetables first in a meal, before rice or bread, tends to naturally reduce total intake without any willpower needed.',
    'Meal timing matters far less than total daily intake for most goals. Eating late isn\'t inherently bad if your daily totals are on target.',
    'Cravings often fade in 10–15 minutes. Drink water, wait it out, and revisit the decision instead of acting on it immediately.',
    'A simple, repeatable meal you actually enjoy beats an elaborate "perfect" meal plan you abandon after 5 days.'
  ],
  fatloss: UNFAIR_FAT_LOSS_HACKS.map(h => `${h.title} (${h.metric}): ${h.action}`),
  cutting: [
    'A cut works through a moderate calorie deficit - roughly 300–500 kcal below your maintenance level per day. Larger deficits usually cost more muscle and energy than they\'re worth.',
    'Keep protein high while cutting (1.8–2.2g/kg bodyweight). This is what protects muscle mass while the deficit removes fat.',
    'Keep lifting heavy while cutting, even if the weights don\'t go up. Maintaining strength signals your body to preserve muscle rather than burn it.',
    'Expect roughly 0.5–1% of bodyweight lost per week as a sustainable pace. Faster than that usually means muscle loss and rebound weight gain.',
    'Track weight as a weekly average, not a daily number - day-to-day weight swings from water and food volume are normal and not meaningful on their own.',
    'A planned refeed or slightly higher-calorie day every 1–2 weeks can help both adherence and hormone levels on a longer cut - this isn\'t "cheating," it\'s part of the plan.',
    'Cutting doesn\'t require cutting out entire food groups. It requires a consistent deficit - what you eat matters less than the total, as long as protein and basic nutrition needs are met.',
    'Diet breaks (1–2 weeks at maintenance calories) every 8–12 weeks of cutting can help both mentally and physically on a longer fat-loss run.',
    'If energy, sleep, or mood are dropping hard, the deficit is likely too aggressive - this is a signal to ease up, not push through.',
    'This is general fitness guidance, not medical advice - check with a doctor before a cut if you have any underlying health conditions.'
  ]
};
