// ===== STATIC DATA =====

// Priority weights determine points gained/lost
const PRIORITY = {
  high:      { done: 10, skip: -15, label: 'High' },
  medium:    { done: 6,  skip: -6,  label: 'Medium' },
  unscored:  { done: 0,  skip: 0,   label: 'Unscored' }
};

// Subject registry (short keys used in routine)
const SUBJECTS = {
  ops_pm:   { name: 'Operation & Project Management' },
  mt1:      { name: 'Machine Tools 1' },
  mt2:      { name: 'Machining (Machine Tools 2)' },
  amp:      { name: 'AMP' },
  sc:       { name: 'Supply Chain Mgmt' },
  sm:       { name: 'Solid Mechanics (ME2201)' },
  mkt:      { name: 'Marketing Management' },
  ppc:      { name: 'PPC (IPE 3205)' },
  mmp:      { name: 'MMP (IPE 3105)' },
  lab:      { name: 'Lab Reports / Sessional' },
  uni:      { name: 'Uni Classes' },
  workout:  { name: 'Workout' },
  thesis:   { name: 'Thesis' }
};

// Actual university class timetable — reference-only display (course/room/
// instructor), kept separate from ROUTINE so it doesn't affect notifications
// or the accountability/points system, just shown as a Uni view.
const UNI_SCHEDULE = {
  Sunday: [
    { start: '13:00', end: '13:50', course: 'IPE 4011', room: '8A03', instructor: 'Shahed' }
  ],
  Monday: [],
  Tuesday: [
    { start: '13:00', end: '14:40', course: 'IPE 4103', room: '8A03', instructor: 'Sarwar Morshed' },
    { start: '14:40', end: '16:20', course: 'IPE 4105', room: '9C07', instructor: 'Pranto, Afia' },
    { start: '17:10', end: '18:00', course: 'IPE 4105', room: '8A05', instructor: 'Pranto' }
  ],
  Wednesday: [
    { start: '08:50', end: '10:30', course: 'IPE 4011', room: '9205', instructor: 'Shahed' },
    { start: '12:10', end: '13:00', course: 'IPE 4101', room: '8A05', instructor: 'Nurul Absar' },
    { start: '13:00', end: '13:50', course: 'IPE 4101', room: '8A05', instructor: 'Adhira, Nurul Absar' },
    { start: '13:50', end: '15:30', course: 'IPE 4103', room: '8A05', instructor: 'Inzamam' }
  ],
  Thursday: [
    { start: '08:50', end: '09:40', course: 'IPE 4023', room: '9C05', instructor: 'Dr. Imran' },
    { start: '10:30', end: '13:00', course: 'IPE 4102(B) — Machine Shop Lab', room: 'Basement-1', instructor: 'Pranto, Rouf, Bhattacharjee, Haq' },
    { start: '13:50', end: '14:40', course: 'IPE 4101', room: '9C07', instructor: 'Adhira' }
  ],
  Friday: [],
  Saturday: []
};

// Quick skip-reason options (in-app only)
const SKIP_REASONS = ['Overslept', 'Sick', 'Unexpected event', "Didn't want to"];

// Weekly routine. Times are 24h "HH:MM". Tasks with priority 'unscored' are logged but don't affect rank.
const ROUTINE = {
  Sunday: [
    { start: '08:00', end: '09:00', subject: 'ops_pm', priority: 'high' },
    { start: '09:30', end: '10:30', subject: 'mt1', priority: 'high' },
    { start: '10:30', end: '11:30', subject: 'mt2', priority: 'high' },
    { start: '13:00', end: '13:50', subject: 'uni', label: 'Uni — AMP', priority: 'high' },
    { start: '16:00', end: '18:00', subject: 'workout', priority: 'medium' },
    { start: '19:00', end: '20:30', subject: 'amp', priority: 'high' },
    { start: '21:00', end: '23:00', subject: 'sc', label: 'Supply Chain 1', priority: 'high' },
    { start: '23:00', end: '23:59', subject: 'sm', priority: 'high' }
  ],
  Monday: [
    { start: '09:00', end: '10:30', subject: 'mt2', priority: 'high' },
    { start: '10:30', end: '12:00', subject: 'sc', label: 'Supply Chain 2', priority: 'high' },
    { start: '12:00', end: '13:00', subject: 'ops_pm', label: 'Project Management', priority: 'high' },
    { start: '14:00', end: '15:30', subject: 'mkt', priority: 'high' },
    { start: '16:00', end: '18:00', subject: 'workout', priority: 'medium' },
    { start: '19:00', end: '20:00', subject: 'thesis', priority: 'unscored' },
    { start: '20:00', end: '21:30', subject: 'mt1', priority: 'high' },
    { start: '22:00', end: '23:59', subject: 'ppc', priority: 'high' }
  ],
  Tuesday: [
    { start: '07:00', end: '09:30', subject: 'mt1', label: 'Machine Tools 1 & Machining', priority: 'high' },
    { start: '09:40', end: '11:30', subject: 'workout', priority: 'medium' },
    { start: '13:00', end: '18:00', subject: 'uni', priority: 'high' },
    { start: '20:00', end: '21:30', subject: 'ops_pm', label: 'Operation Management', priority: 'high' },
    { start: '21:30', end: '22:30', subject: 'sc', label: 'Supply Chain 1', priority: 'high' },
    { start: '22:30', end: '23:59', subject: 'sc', label: 'Supply Chain 2', priority: 'high' }
  ],
  Wednesday: [
    { start: '08:00', end: '15:30', subject: 'uni', priority: 'high' },
    { start: '10:30', end: '12:10', subject: 'amp', label: 'AMP self-study (uni gap)', priority: 'high' },
    { start: '16:30', end: '18:30', subject: 'workout', priority: 'medium' },
    { start: '20:00', end: '21:00', subject: 'mkt', priority: 'high' },
    { start: '21:00', end: '22:00', subject: 'ops_pm', label: 'Project Management', priority: 'high' },
    { start: '22:00', end: '23:59', subject: 'sc', label: 'Supply Chain 1&2', priority: 'high' },
    { start: '18:30', end: '20:00', subject: 'lab', label: 'Lab Reports (if needed)', priority: 'high', optional: true }
  ],
  Thursday: [
    { start: '08:00', end: '14:40', subject: 'uni', priority: 'high' },
    { start: '16:00', end: '18:00', subject: 'workout', priority: 'medium' },
    { start: '19:30', end: '21:00', subject: 'mkt', priority: 'high' },
    { start: '21:30', end: '23:00', subject: 'ops_pm', label: 'Ops & Project Management', priority: 'high' },
    { start: '23:00', end: '23:59', subject: 'amp', priority: 'high' }
  ],
  Friday: [
    { start: '09:00', end: '23:59', subject: 'thesis', label: 'Thesis (full day)', priority: 'unscored' },
    { start: '09:00', end: '23:59', subject: 'mmp', priority: 'high' },
    { start: '09:00', end: '23:59', subject: 'sm', label: 'Solid Mechanics', priority: 'high' }
  ],
  Saturday: [
    { start: '09:00', end: '23:59', subject: 'thesis', label: 'Thesis (full day)', priority: 'unscored' },
    { start: '09:00', end: '23:59', subject: 'lab', label: 'Lab Reports', priority: 'high' }
  ]
};

// Rank tiers: cumulative point thresholds + gemstone identity
const TIERS = [
  { name: 'F',    gem: 'Onyx',        color: '#3a3a3a', threshold: 0,     rarity: 'Foundation', glow: 6 },
  { name: 'D',    gem: 'Garnet',      color: '#8a2332', threshold: 50,    rarity: 'Foundation', glow: 7 },
  { name: 'C',    gem: 'Smoky Quartz',color: '#6e5a48', threshold: 150,   rarity: 'Foundation', glow: 8 },
  { name: 'B-',   gem: 'Labradorite', color: '#3d7a8c', threshold: 300,   rarity: 'Grounded',   glow: 9 },
  { name: 'B',    gem: 'Moonstone',   color: '#a9b8e8', threshold: 500,   rarity: 'Grounded',   glow: 10 },
  { name: 'A-',   gem: 'Amethyst',    color: '#a339e0', threshold: 800,   rarity: 'Skilled',    glow: 13 },
  { name: 'A',    gem: 'Sapphire',    color: '#1f5fd0', threshold: 1200,  rarity: 'Skilled',    glow: 15 },
  { name: 'A+',   gem: 'Emerald',     color: '#17c264', threshold: 1700,  rarity: 'Skilled',    glow: 17 },
  { name: 'S',    gem: 'Ruby',        color: '#e2183f', threshold: 2400,  rarity: 'Elite',      glow: 21 },
  { name: 'S+',   gem: 'Citrine',     color: '#f0c020', threshold: 3300,  rarity: 'Elite',      glow: 24 },
  { name: 'Z',    gem: 'Tanzanite',   color: '#5c4fea', threshold: 4500,  rarity: 'Rare',       glow: 28 },
  { name: 'Z+',   gem: 'Aquamarine', color: '#22e0d0', threshold: 6000,  rarity: 'Rare',       glow: 31 },
  { name: 'X',    gem: 'Rutile',      color: '#e8a020', threshold: 8000,  rarity: 'Legendary',  glow: 36 },
  { name: 'X+',   gem: 'Tiger Eye',   color: '#c1611a', threshold: 10500, rarity: 'Legendary',  glow: 40 },
  { name: 'X++',  gem: 'Diamond',     color: '#f2f6ff', threshold: 13500, rarity: 'Mythic',     glow: 48 }
];

// "I'm stuck" hacks, paraphrased and organized by situation
const HACKS = {
  starting: [
    'Commit to just 2 minutes on it. Momentum almost always carries you past that point once you begin.',
    'Say out loud exactly when and where you\'ll start — a specific plan beats a vague intention to "do it later."',
    'Do the worst part first, before anything else today. It sets the tone for everything after.',
    'Open the file or notebook and just look at it for 60 seconds. Starting the container starts the task.',
    'Lower the bar on purpose: tell yourself you\'ll only do a bad, rough version. Perfectionism is what\'s actually stalling you.',
    'Set a visible timer for 5 minutes before you\'re "allowed" to stop. Most resistance dissolves once the clock is running.'
  ],
  overwhelmed: [
    'Break it down to the next single physical action — not the whole task, just the next step.',
    'Just start engaging with the material, even messily. Familiarity builds fast once you\'re actually in it.',
    'Write down everything in your head onto paper first. A cluttered task list feels heavier than it is.',
    'Pick the smallest sub-piece of the task and finish only that. A finished small piece beats a half-touched big one.',
    'Separate "thinking about the task" from "doing the task." Do a 2-minute brain dump, then work only from that list.',
    'Ask: what does done actually look like right now? Overwhelm often comes from an undefined finish line, not the work itself.'
  ],
  focus: [
    'Put your phone in another room, not just on silent. Removing the trigger works far better than muting it.',
    'Run a 25-minute focus block, then a 5-minute movement break — no screens during the break.',
    'Close every tab except the one you need. Visual clutter pulls focus even when you\'re not clicking it.',
    'Work in a different spot than where you scroll or relax. Your brain links location to behavior faster than you\'d think.',
    'Write your one target for this block on paper in front of you. A visible single goal beats a mental list of five.',
    'If your mind keeps drifting to something else, write it on a "later" list instead of chasing it now — then get back to the block.'
  ],
  motivation: [
    'Connect this task to something bigger — the skill it builds for your actual degree, your MSc goal, your career.',
    'Forgive yourself for the last miss. Guilt-spiraling makes the next skip more likely, not less.',
    'Picture finishing, not starting. The relief of being done is usually stronger motivation than the fear of starting.',
    'Remember why the 3.538 target matters — it\'s not the number, it\'s what it opens up for your MSc applications later.',
    'Motivation follows action more often than it leads it. Don\'t wait to feel ready — start rough, motivation catches up.',
    'Think about future-you tonight, looking back on this exact hour. Which version do you want to have been?'
  ],
  badstreak: [
    'Don\'t try to fix the whole week at once. Just hit the next scheduled slot — that\'s the only one that matters right now.',
    'One bad stretch doesn\'t erase your climb. The next logged task starts rebuilding it immediately.',
    'Lower the bar for just today: show up and do a reduced version of the task, rather than skipping entirely.',
    'Look at exactly what broke the streak — same time, same subject, same excuse? Fix that one variable, not everything.',
    'A missed week doesn\'t change the semester math as much as your instinct says. But two missed weeks does — stop it here.',
    'Restart the count today, not tomorrow. "I\'ll start fresh Monday" is how bad streaks turn into bad months.'
  ],
  workout: [
    'Not feeling it today? Commit to just the warm-up set. Most sessions that almost got skipped turn into full sessions once you\'re moving.',
    'Cut the session in half on purpose rather than skipping it entirely — half a workout beats zero every time for staying consistent.',
    'If a lift feels stuck at the same weight for weeks, change the rep range instead of the weight — try 3 sets of 15 instead of 3 sets of 8 for a few sessions.',
    'Soreness isn\'t the same as fatigue. Move anyway with lighter weight — blood flow usually helps recovery more than resting completely.',
    'Low energy before a session is often just low blood sugar or dehydration, not actual lack of motivation. Eat something small and drink water first.',
    'Boredom with a routine is normal after 6-8 weeks. Swap one or two exercises for variations — same muscle group, different stimulus.'
  ],
  nutrition: [
    'Craving something specific? Drink a full glass of water first and wait 10 minutes — thirst gets misread as hunger more often than you\'d think.',
    'If you\'re about to binge, eat a small protein-rich snack first, not nothing. Arriving at a meal starving makes portion control much harder.',
    'One "bad" meal doesn\'t undo a week of good ones. The math of a single meal is smaller than it feels emotionally.',
    'Pre-log your next meal before you\'re hungry for it. Decisions made on a full stomach are almost always better than decisions made on an empty one.',
    'If takeout is the only realistic option today, pick the version with visible protein (grilled, not fried) and add a side salad or vegetable if available.',
    'Keep one "safe" easy meal always available (eggs, rice, dal) for exhausted days — the goal is consistency, not a perfect meal every time.'
  ]
};

// GPA target context, used in consequence/motivation messages
// Standard 4.0 grade scale used to convert letter grades to grade points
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

// This semester's courses, credit hours, and the target grade for each,
// matching the 3.538 semester GPA plan.
const SEMESTER_COURSES = [
  { key: 'machine_tools', name: 'Machine Tools & Machining', credits: 3,   targetLetter: 'B+' },
  { key: 'ops_pm',        name: 'Operations & Project Management', credits: 3, targetLetter: 'A-' },
  { key: 'supply_chain',  name: 'Supply Chain Management', credits: 3,   targetLetter: 'A-' },
  { key: 'marketing',     name: 'Marketing Management', credits: 3,       targetLetter: 'A'  },
  { key: 'amp',           name: 'AMP', credits: 3,                       targetLetter: 'B+' },
  { key: 'sessional',     name: 'Machine Tools Sessional', credits: 1.5,  targetLetter: 'A'  }
];

// Start-of-task push notifications — rotated randomly so they never feel
// like the same flat line. High priority gets sharper wording than medium.
const START_PUSH_HIGH = [
  '{name} starts now. Every skipped slot pushes 3.538 further out of reach.',
  'No excuses — {name} begins now. Sit down and start before the excuse forms.',
  '{name} time. Future you is counting on present you not flaking on this one.',
  'This is {name} o\'clock. The target doesn\'t care how you feel right now — start.',
  '{name} — begin now. This exact slot is part of the actual GPA math, not optional.',
  'Time to move on {name}. Waiting five more minutes usually becomes an hour.',
  '{name} starts now. This is the boring, repeatable part that actually gets you to 3.538.',
  'Clock\'s on {name}. Get moving — momentum only shows up after you start, never before.'
];
const START_PUSH_MEDIUM = [
  '{name} time. Show up for this one too — it\'s part of the same discipline as everything else.',
  '{name} starts now. Skipping this quietly costs more than it feels like in the moment.',
  'Time for {name}. Consistency here matters as much as anywhere else on the schedule.',
  '{name} — begin now. This is still a commitment, not a suggestion.'
];

const GOALS = {
  targetGpa: 3.538,
  longTerm: 'MSc in Automotive Engineering abroad'
};

// Semester final exam window — drives the countdown + urgency messaging
const SEMESTER = {
  name: 'Fall 2025',
  finalStart: '2026-10-02',
  finalEnd: '2026-11-15'
};

// Common exercises for quick-add autocomplete in the workout tracker
const COMMON_EXERCISES = [
  'Bench Press', 'Squat', 'Deadlift', 'Overhead Press', 'Barbell Row',
  'Pull-up', 'Push-up', 'Dip', 'Lat Pulldown', 'Leg Press',
  'Bicep Curl', 'Tricep Pushdown', 'Lateral Raise', 'Plank', 'Running'
];

// Push/Pull workout session templates (editable per-user at runtime)
const WORKOUT_SESSION_TEMPLATES = {
  'Push A': {
    type: 'Push',
    approxCalories: 300,
    focus: 'Upper chest, side delts, and biceps.',
    exercises: [
      { name: 'Incline Machine Press', sets: 3, reps: '6–10 · RIR 1–2', weight: '', done: false },
      { name: 'Low-Incline Dumbbell Press', sets: 2, reps: '8–12 · RIR 1–2', weight: '', done: false },
      { name: 'Cable Fly', sets: 2, reps: '10–15 · RIR 1', weight: '', done: false },
      { name: 'Cable Lateral Raise', sets: 4, reps: '12–20 · RIR 1–2', weight: '', done: false },
      { name: 'Machine Shoulder Press', sets: 2, reps: '6–10 · RIR 1–2', weight: '', done: false },
      { name: 'Bayesian Cable Curl', sets: 2, reps: '10–15 · RIR 1–2', weight: '', done: false },
      { name: 'Preacher Curl', sets: 2, reps: '8–12 · RIR 1–2', weight: '', done: false }
    ]
  },
  'Pull A': {
    type: 'Pull',
    approxCalories: 310,
    focus: 'Lat width, back thickness, rear delts, and triceps.',
    exercises: [
      { name: 'Pull-Up / Assisted Pull-Up (or Lat Pulldown)', sets: 3, reps: '6–10 · RIR 1–2', weight: '', done: false },
      { name: 'Chest-Supported T-Bar Row', sets: 3, reps: '8–12 · RIR 1–2', weight: '', done: false },
      { name: 'Single-Arm Lat Pulldown', sets: 2, reps: '10–15 · RIR 1–2', weight: '', done: false },
      { name: 'Straight-Arm Pulldown', sets: 2, reps: '12–15 · RIR 1', weight: '', done: false },
      { name: 'Reverse Pec Deck', sets: 3, reps: '12–20 · RIR 1–2', weight: '', done: false },
      { name: 'Cable Pushdown', sets: 3, reps: '8–12 · RIR 1–2', weight: '', done: false },
      { name: 'Overhead Cable Extension', sets: 2, reps: '10–15 · RIR 1–2', weight: '', done: false }
    ]
  },
  'Leg & Abs': {
    type: 'Legs',
    approxCalories: 150,
    focus: 'Leg maintenance — only if cleared for the SI joint issue, otherwise skip straight to the walk. Follow with a 90-minute walk, logged separately via the Cardio tab.',
    exercises: [
      { name: 'Leg Extension', sets: 2, reps: '12–15 · RIR 3', weight: '', done: false },
      { name: 'Seated/Lying Leg Curl', sets: 2, reps: '12–15 · RIR 3', weight: '', done: false },
      { name: 'Leg Press (only if fully tolerated)', sets: 2, reps: '10–15 · RIR 3–4', weight: '', done: false },
      { name: 'Calf Raise', sets: 2, reps: '12–20 · RIR 2–3', weight: '', done: false }
    ]
  },
  'Push B': {
    type: 'Push',
    approxCalories: 310,
    focus: 'Chest, side delts, and biceps.',
    exercises: [
      { name: 'Smith Machine Low-Incline Press', sets: 3, reps: '8–12 · RIR 1–2', weight: '', done: false },
      { name: 'Machine Chest Press', sets: 2, reps: '8–12 · RIR 1–2', weight: '', done: false },
      { name: 'High-to-Low Cable Fly', sets: 2, reps: '12–15 · RIR 1', weight: '', done: false },
      { name: 'Cable Lateral Raise', sets: 3, reps: '12–20 · RIR 1–2', weight: '', done: false },
      { name: 'Lean-Away Cable Lateral Raise', sets: 2, reps: '12–20 · RIR 1–2', weight: '', done: false },
      { name: 'Reverse-Grip Cable Curl', sets: 2, reps: '10–15 · RIR 1–2', weight: '', done: false },
      { name: 'Hammer Curl', sets: 2, reps: '8–12 · RIR 1–2', weight: '', done: false }
    ]
  },
  'Pull B': {
    type: 'Pull',
    approxCalories: 330,
    focus: 'V-taper, rear delts, and triceps.',
    exercises: [
      { name: 'Neutral-Grip Lat Pulldown', sets: 3, reps: '8–12 · RIR 1–2', weight: '', done: false },
      { name: 'Chest-Supported Machine Row', sets: 3, reps: '8–12 · RIR 1–2', weight: '', done: false },
      { name: 'Seated Cable Row', sets: 2, reps: '8–12 · RIR 1–2', weight: '', done: false },
      { name: 'Single-Arm Lat Pulldown', sets: 2, reps: '10–15 · RIR 1–2', weight: '', done: false },
      { name: 'Reverse Pec Deck', sets: 3, reps: '12–20 · RIR 1–2', weight: '', done: false },
      { name: 'Cable Y-Raise', sets: 2, reps: '12–20 · RIR 1–2', weight: '', done: false },
      { name: 'Cable Pushdown', sets: 3, reps: '8–12 · RIR 1–2', weight: '', done: false },
      { name: 'Overhead Cable Extension', sets: 2, reps: '10–15 · RIR 1–2', weight: '', done: false }
    ]
  }
};
const WORKOUT_TEMPLATE_VERSION = 2; // bump whenever the above changes, forces a resync of on-device state.sessions

// Which session template each weekday defaults to opening (Fri/Sat = rest, no default)
const DAY_SESSION_MAP = {
  Sunday: 'Push A', Monday: 'Pull A', Tuesday: 'Leg & Abs',
  Wednesday: 'Push B', Thursday: 'Pull B', Friday: null, Saturday: null
};

// Quick-add food chips for the nutrition tracker (approximate values)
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

// Cardio activities with approximate calorie burn per minute (moderate-vigorous effort)
const CARDIO_ACTIVITIES = [
  { name: 'Brisk Walk', calsPerMin: 5 },
  { name: 'Incline Treadmill Walk', calsPerMin: 6 },
  { name: 'Jog / Run', calsPerMin: 11 },
  { name: 'Interval Training', calsPerMin: 12 },
  { name: 'Cycling (Gym)', calsPerMin: 8 },
  { name: 'Rowing Machine', calsPerMin: 10 },
  { name: 'Cross Trainer', calsPerMin: 9 },
  { name: 'Swimming', calsPerMin: 9 }
];

// Browsable reference library — evergreen tips, not situational "stuck" hacks.
// Kept practical and evidence-based; not a substitute for professional advice.
const TIPS_LIBRARY = {
  study: [
    'Active recall beats re-reading. Close the book and try to write down what you remember before checking — the struggle to recall is what builds the memory.',
    'Spaced repetition works better than cramming. Review a topic after 1 day, then 3 days, then a week — each review takes less time than the last.',
    'Teach it out loud to an empty room, or explain it as if to a junior student. If you can\'t explain it simply, you don\'t know it yet.',
    'Interleave subjects instead of blocking them. Studying Machine Tools then Supply Chain then Machine Tools again beats 3 hours of only Machine Tools.',
    'Past papers and problem sets teach you more per hour than reading notes. Prioritize doing over reading whenever exams are the goal.',
    'Study in the same format you\'ll be tested in. If the exam is handwritten, practice handwriting answers, not just typing or reading them.',
    'A 5-minute walk between subjects resets focus better than switching straight from one dense topic to another.',
    'Write a one-line summary of each lecture within 24 hours. This single habit does more for retention than almost anything else.',
    'When stuck on a hard problem, explain out loud exactly what you understand so far — often the gap reveals itself as you talk.',
    'Group study works only if everyone prepares first. Unprepared group study turns into a slower version of reading alone.'
  ],
  workout: [
    'Progressive overload is the actual driver of results — small consistent increases in weight, reps, or sets over weeks, not any single hard session.',
    'Compound lifts (squat, bench, row, press, deadlift) give more return per minute in the gym than isolation exercises. Build sessions around them.',
    'Form beats weight, always. A lighter weight done correctly builds more long-term strength than a heavier weight done sloppily.',
    'Rest 48 hours before training the same muscle group again — muscles grow during recovery, not during the workout itself.',
    'Track your lifts. If you don\'t know what you did last time, you can\'t tell if you\'re actually progressing.',
    'Warm up with a lighter set before your working weight, especially for squats, bench, and deadlift — it isn\'t optional past a certain weight.',
    'Sleep is part of training. Consistently under 6 hours of sleep blunts strength gains and recovery more than most people expect.',
    'A workout doesn\'t need to be long to count. 30 focused minutes with compound lifts beats 90 unfocused minutes on your phone between sets.',
    'Plateaus are normal, not a sign you\'re doing something wrong. Change rep ranges, exercise order, or take a lighter deload week before assuming failure.',
    'Cardio and lifting aren\'t in competition. Some cardio supports recovery and heart health without meaningfully hurting strength gains.'
  ],
  nutrition: [
    'Protein is the macro to prioritize. Aim for roughly 1.6–2.2g per kg of bodyweight per day if you\'re lifting regularly — it protects muscle whether cutting or building.',
    'Whole foods keep you fuller per calorie than processed ones. Rice, eggs, fish, and vegetables satisfy hunger far better than the equivalent calories in snacks.',
    'You don\'t need to eat perfectly every meal — you need your average over a week to be good. One meal doesn\'t make or break progress.',
    'Water and fiber (vegetables, dal, whole grains) are the cheapest tools for feeling full on fewer calories.',
    'Eating protein and vegetables first in a meal, before rice or bread, tends to naturally reduce total intake without any willpower needed.',
    'Meal timing matters far less than total daily intake for most goals. Eating late isn\'t inherently bad if your daily totals are on target.',
    'Cravings often fade in 10–15 minutes. Drink water, wait it out, and revisit the decision instead of acting on it immediately.',
    'A simple, repeatable meal you actually enjoy beats an elaborate "perfect" meal plan you abandon after 5 days.'
  ],
  cutting: [
    'A cut works through a moderate calorie deficit — roughly 300–500 kcal below your maintenance level per day. Larger deficits usually cost more muscle and energy than they\'re worth.',
    'Keep protein high while cutting (1.8–2.2g/kg bodyweight). This is what protects muscle mass while the deficit removes fat.',
    'Keep lifting heavy while cutting, even if the weights don\'t go up. Maintaining strength signals your body to preserve muscle rather than burn it.',
    'Expect roughly 0.5–1% of bodyweight lost per week as a sustainable pace. Faster than that usually means muscle loss and rebound weight gain.',
    'Track weight as a weekly average, not a daily number — day-to-day weight swings from water and food volume are normal and not meaningful on their own.',
    'A planned refeed or slightly higher-calorie day every 1–2 weeks can help both adherence and hormone levels on a longer cut — this isn\'t "cheating," it\'s part of the plan.',
    'Cutting doesn\'t require cutting out entire food groups. It requires a consistent deficit — what you eat matters less than the total, as long as protein and basic nutrition needs are met.',
    'Diet breaks (1–2 weeks at maintenance calories) every 8–12 weeks of cutting can help both mentally and physically on a longer fat-loss run.',
    'If energy, sleep, or mood are dropping hard, the deficit is likely too aggressive — this is a signal to ease up, not push through.',
    'This is general fitness guidance, not medical advice — check with a doctor before a cut if you have any underlying health conditions.'
  ]
};
