// ===== GUARDIAN v2.5 - 11-MUSCLE ANATOMICAL HEATMAP & EXERCISE FOCUS ENGINE =====
// Inspired by the 11-muscle hypertrophy blueprint (Front + Back sculpted SVG anatomy).

const MUSCLE_GROUPS_11 = [
  { id: 'shoulders',  name: 'Shoulders',  color: '#a855f7', targetMin: 10, targetMax: 18, tip: 'Train Front (Press), Side (Lateral Raise), and Rear (Face Pull / Reverse Fly).', suggest: 'Dumbbell Lateral Raise + Face Pull' },
  { id: 'chest',      name: 'Chest',      color: '#f43f5e', targetMin: 10, targetMax: 18, tip: 'Hit Flat (middle), Incline (upper), and Dips/Flys for full fiber coverage.', suggest: 'Barbell Bench Press + Incline DB Press' },
  { id: 'back',       name: 'Back',       color: '#a8b2bd', targetMin: 12, targetMax: 20, tip: 'Combine vertical pulls (Lats width) with horizontal rows (Mid-back thickness).', suggest: 'Pull-Ups + Seated Cable Row' },
  { id: 'biceps',     name: 'Biceps',     color: '#eab308', targetMin: 8,  targetMax: 14, tip: 'Use supinated curls + Hammer Curls (Brachialis) for thicker arms.', suggest: 'EZ-Bar Curl + Hammer Curl' },
  { id: 'triceps',    name: 'Triceps',    color: '#fb923c', targetMin: 8,  targetMax: 14, tip: '2/3 of upper arm size. Pair Pushdowns with Overhead Extensions for the Long Head.', suggest: 'Cable Pushdown + Overhead Rope Ext' },
  { id: 'forearms',   name: 'Forearms',   color: '#ec4899', targetMin: 6,  targetMax: 12, tip: 'Train Flexors (Wrist Curl) and Extensors (Reverse Curl) for finished arms.', suggest: 'Wrist Curl + Reverse Barbell Curl' },
  { id: 'abs',        name: 'Abs / Core', color: '#22d3ee', targetMin: 8,  targetMax: 16, tip: 'Build Rectus, Obliques & Transverse with Leg Raises, Crunches, and Planks.', suggest: 'Hanging Leg Raise + Plank' },
  { id: 'glutes',     name: 'Glutes',     color: '#d946ef', targetMin: 8,  targetMax: 16, tip: 'Biggest muscle in your body. Drives hip extension and protects your lower back.', suggest: 'Barbell Squat + Hip Thrust / RDL' },
  { id: 'quads',      name: 'Quads',      color: '#818cf8', targetMin: 10, targetMax: 18, tip: 'Go full depth on Squats, Leg Presses, and Split Squats, avoid half-reps.', suggest: 'Barbell Back Squat + Leg Press' },
  { id: 'hamstrings', name: 'Hamstrings', color: '#f59e0b', targetMin: 8,  targetMax: 14, tip: 'Train BOTH jobs: Knee Flexion (Leg Curl) AND Hip Hinge (Romanian Deadlift).', suggest: 'Romanian Deadlift + Leg Curl' },
  { id: 'calves',     name: 'Calves',     color: '#fb7185', targetMin: 8,  targetMax: 16, tip: 'Pair Standing (Gastrocnemius) + Seated (Soleus) raises multiple times/week.', suggest: 'Standing + Seated Calf Raise' }
];

// Primary & secondary muscle mapping + exact sub-head focus for every exercise
const EXERCISE_ANATOMY_MAP = {
  'Prone Superman / Y-T-W Raises':      { primary: ['posture'], secondary: ['back', 'shoulders', 'glutes'], head: 'Lower Traps · Rhomboids · Spinal Erectors', why: 'Directly strengthens the postural back chain to pull rounded shoulders back and open the chest.' },
  'Bayesian Cable Curl':                { primary: ['biceps'], secondary: ['forearms'], head: 'Biceps Long Head (Stretched Cable Tension)', why: 'Arm behind torso + constant low-cable pull gives maximal stretch-mediated bicep growth.' },
  'Machine Leg Press':                  { primary: ['quads'], secondary: ['glutes'], head: 'Quads (High-Stability Overload)', why: 'Lets you push heavy quad volume safely to failure with zero spinal fatigue.' },
  'Dumbbell / Smith Shrugs':            { primary: ['back'], secondary: ['forearms'], focusPrimary: ['traps_upper'], focusSecondary: ['forearms'], head: 'Upper Trapezius · Grip / Forearms', why: 'Isolates the upper traps above the collarbone, the finishing piece for neck and shoulder-frame thickness.' },
  'Arm Circles':                        { primary: ['shoulders'], secondary: [], focusPrimary: ['delts_front_side', 'delts_rear'], focusSecondary: [], head: 'Shoulder Joint Capsule (Warm-Up)', why: 'Lubricates the glenohumeral joint before heavy incline and machine pressing.' },
  'Cable External Rotation':            { primary: ['shoulders'], secondary: [], focusPrimary: ['delts_rear'], focusSecondary: ['upper_back'], head: 'Rotator Cuff (Infraspinatus / Teres Minor)', why: 'Activates shoulder external rotators to keep your joints pain-free under pressing load.' },
  'Scapular Push-Ups':                  { primary: ['chest', 'shoulders'], secondary: [], focusPrimary: ['upper_back', 'chest_mid'], focusSecondary: ['delts_front_side'], head: 'Serratus Anterior · Scapular Control', why: 'Primes shoulder-blade glide and chest stability.' },
  'Cat-Cow & Thoracic Opener':          { primary: ['back'], secondary: [], focusPrimary: ['upper_back', 'lower_back'], focusSecondary: [], head: 'Thoracic Spine Mobility', why: 'Unlocks upper-back extension before heavy pulldowns and rows.' },
  'Light Cable Face Pull':              { primary: ['shoulders'], secondary: ['back'], focusPrimary: ['delts_rear'], focusSecondary: ['upper_back'], head: 'Rear Delts · Rotator Cuff (Warm-Up)', why: 'Warms up posterior shoulder stabilizers before pulling.' },
  'Scapular Pull-Downs':                { primary: ['back'], secondary: [], focusPrimary: ['lats', 'upper_back'], focusSecondary: [], head: 'Lats · Lower Traps Activation', why: 'Cues shoulder depression so your lats do the work instead of your biceps.' },
  'Dynamic Leg Swings':                 { primary: ['glutes', 'hamstrings'], secondary: ['quads'], focusPrimary: ['glutes', 'hamstrings'], focusSecondary: ['quads'], head: 'Hip Mobility · Hamstrings', why: 'Opens tight hips and hamstrings before squats and RDLs.' },
  'Bodyweight Glute Bridge':            { primary: ['glutes'], secondary: ['hamstrings'], focusPrimary: ['glutes'], focusSecondary: ['hamstrings'], head: 'Gluteus Maximus Activation', why: 'Wakes up glute firing before Machine Hip Thrust and squats.' },
  'Bodyweight Squat':                   { primary: ['quads', 'glutes'], secondary: [], focusPrimary: ['quads'], focusSecondary: ['glutes'], head: 'Knees · Ankles · Quads Warm-Up', why: 'Greases squat depth and knee tracking before loading the Smith bar.' },

  'Smith Incline Bench Press':          { focusPrimary: ['chest_upper'], focusSecondary: ['delts_front_side', 'triceps'],  primary: ['chest', 'shoulders'], secondary: ['triceps'], head: 'Upper (Clavicular) Chest · Front Delts', why: 'Fixed 30° Smith track locks stability so you can push upper chest safely to failure.' },
  'Machine Chest Press':                { focusPrimary: ['chest_mid'], focusSecondary: ['triceps', 'delts_front_side'],  primary: ['chest'], secondary: ['triceps', 'shoulders'], head: 'Mid Pecs · Converging Squeeze', why: 'Zero shoulder-stabilization leak, pure mechanical tension on mid-chest fibers.' },
  'Pec Deck':                           { focusPrimary: ['chest_mid'], focusSecondary: ['chest_upper'],  primary: ['chest'], secondary: ['shoulders'], head: 'Inner & Mid Pec Fibers (Peak Adduction)', why: 'Isolates horizontal adduction across the sternum for maximal pec thickness.' },
  'High-to-Low Cable Fly / Pulldown':   { focusPrimary: ['chest_lower'], focusSecondary: ['chest_mid'],  primary: ['chest'], secondary: ['shoulders'], head: 'Lower (Costal) Chest · Dip Alternative', why: 'Matches the downward pressing angle of dips without bodyweight joint stress.' },
  'Machine Shoulder Press': { focusPrimary: ['delts_front_side'], focusSecondary: ['triceps'],  primary: ['shoulders'], secondary: ['triceps'], head: 'Anterior & Lateral Deltoids', why: 'Builds overhead pressing strength and capped front/side delts.' },
  'Cable Side Lateral Raise':           { focusPrimary: ['delts_front_side'], focusSecondary: [],  primary: ['shoulders'], secondary: [], head: 'Lateral (Side) Deltoid (Full Stretch)', why: 'Constant bottom-range cable tension builds shoulder width faster than dumbbells alone.' },
  'Wide-Grip Lat Pulldown':             { focusPrimary: ['lats'], focusSecondary: ['upper_back', 'biceps'],  primary: ['back'], secondary: ['biceps', 'forearms'], head: 'Lats (V-Taper Width)', why: 'Vertical pulling widens the lats and balances your horizontal rowing.' },
  'Chest-Supported T-Bar Row':          { focusPrimary: ['upper_back'], focusSecondary: ['lats', 'delts_rear'],  primary: ['back'], secondary: ['biceps', 'forearms', 'shoulders'], head: 'Mid-Back Thickness · Rhomboids · Traps', why: 'Chest pad removes lower-back fatigue so you can load mid-back thickness safely to failure.' },
  'Close-Grip Seated Row':              { focusPrimary: ['lats', 'upper_back'], focusSecondary: ['biceps'],  primary: ['back'], secondary: ['biceps', 'forearms'], head: 'Lower Lats · Mid-Back', why: 'Elbows tight to ribs biases the lower lat sweep and mid-back.' },
  'Wide-Grip Seated Row':               { focusPrimary: ['upper_back'], focusSecondary: ['delts_rear'],  primary: ['back', 'shoulders'], secondary: ['biceps', 'forearms'], head: 'Upper Back (Demon Back) · Traps · Rhomboids · Rear Delts', why: 'Flared-elbow wide row carves thick upper-back detail, mid-traps, and rhomboids.' },
  'Reverse Pec Deck':                   { focusPrimary: ['delts_rear'], focusSecondary: ['upper_back'],  primary: ['shoulders'], secondary: ['back'], head: 'Rear Deltoids (Strict Isolation)', why: 'Highest-stability rear delt builder for balanced 3D shoulders.' },
  'Smith Machine Squat':                { focusPrimary: ['quads'], focusSecondary: ['glutes', 'lower_back'],  primary: ['quads'], secondary: ['glutes', 'abs'], head: 'All 4 Quad Heads · Glutes', why: 'Forward foot stance on Smith locks upright torso for maximal quad knee flexion.' },
  'Leg Extension':                      { primary: ['quads'], secondary: [], head: 'Rectus Femoris · Full Quad Sweep', why: 'Only movement that loads the rectus femoris fully in shortened knee extension.' },
  'Machine Hip Thrust (Leg Curl Pad)':  { focusPrimary: ['glutes'], focusSecondary: ['hamstrings'],  primary: ['glutes'], secondary: ['hamstrings'], head: 'Gluteus Maximus (Peak Lockout)', why: 'Zero spinal compression; directly overloads hip extension for full glute development.' },
  'Smith/DB Romanian Deadlift':         { focusPrimary: ['hamstrings', 'glutes'], focusSecondary: ['lower_back'],  primary: ['hamstrings', 'glutes'], secondary: ['back', 'forearms'], head: 'Hamstrings (Hip Hinge) · Glutes', why: 'Loads stretched hamstring fibers and glutes cleanly without rounding the spine.' },
  'Standing Smith Calf Raise':          { primary: ['calves'], secondary: [], head: 'Gastrocnemius (Straight-Leg Calf)', why: 'Fixed Smith track allows heavy paused calf raises without balance limits.' },
  'Lying Leg Raise':                    { primary: ['abs'], secondary: [], head: 'Lower Rectus Abdominis', why: 'Pelvic curl at home with zero equipment.' },

  'Hammer Curl':                    { primary: ['biceps', 'forearms'], secondary: [], head: 'Brachialis · Forearm Brachioradialis', why: 'Neutral grip targets the brachialis beneath the biceps, pushing your upper arm wider and thicker.' },
  'Preacher Curl':                  { primary: ['biceps'], secondary: ['forearms'], head: 'Biceps Short Head (Strict Isolation)', why: 'Pad eliminates momentum and forces pure biceps tension in the stretched bottom half.' },
  'T-Bar Row':                      { focusPrimary: ['upper_back'], focusSecondary: ['lats', 'lower_back'],  primary: ['back'], secondary: ['biceps', 'forearms', 'shoulders'], head: 'Mid-Back Thickness · Lats · Rhomboids', why: 'Heavy chest-supported or landmine rowing loads maximum mid-back thickness safely to failure.' },
  'Barbell Bench Press':            { focusPrimary: ['chest_mid'], focusSecondary: ['triceps', 'delts_front_side'],  primary: ['chest'], secondary: ['shoulders', 'triceps'], head: 'Mid Pecs · Front Delts · Triceps', why: 'Primary horizontal push loading mid-chest fibers and pressing strength.' },
  'Incline Dumbbell Press':         { focusPrimary: ['chest_upper'], focusSecondary: ['delts_front_side', 'triceps'],  primary: ['chest', 'shoulders'], secondary: ['triceps'], head: 'Upper (Clavicular) Chest · Front Delts', why: '30–35° bench angle specifically targets upper chest fibers flat bench misses.' },
  'Cable Fly (low-to-high)':        { focusPrimary: ['chest_upper'], focusSecondary: ['chest_mid'],  primary: ['chest'], secondary: ['shoulders'], head: 'Upper & Inner Pec Fibers', why: 'Constant cable tension through full horizontal adduction across the chest.' },
  'Dumbbell Lateral Raise':         { focusPrimary: ['delts_front_side'], focusSecondary: [],  primary: ['shoulders'], secondary: [], head: 'Lateral (Side) Deltoid', why: 'Isolates side delts, the #1 head responsible for shoulder width.' },
  'Barbell/EZ-Bar Curl':            { primary: ['biceps'], secondary: ['forearms'], head: 'Biceps Short & Long Heads', why: 'Supinated grip maximizes elbow flexion + forearm supination.' },
  'Incline Dumbbell Curl':          { primary: ['biceps'], secondary: ['forearms'], head: 'Biceps Long Head (Stretched)', why: 'Arms behind torso pre-stretch the biceps long head for peak hypertrophy.' },
  'Pull-Ups (or Lat Pulldown)':     { primary: ['back'], secondary: ['biceps', 'forearms'], head: 'Lats (Width / V-Taper)', why: 'Vertical pulling widens the lats and builds the V-shape.' },
  'Barbell Bent-Over Row':          { primary: ['back'], secondary: ['biceps', 'forearms', 'glutes'], head: 'Mid-Back · Rhomboids · Lats · Erectors', why: 'Heavy horizontal pull builds upper/mid-back thickness and spinal brace.' },
  'Seated Cable Row':               { primary: ['back'], secondary: ['biceps', 'forearms'], head: 'Mid-Back · Rhomboids · Lower Traps', why: 'Strict horizontal pull toward sternum thickens the middle back.' },
  'Face Pull':                      { focusPrimary: ['delts_rear'], focusSecondary: ['upper_back'],  primary: ['shoulders', 'back'], secondary: [], head: 'Rear Delts · External Rotators · Traps', why: 'Fixes the most skipped shoulder head (rear delts) and protects shoulder health.' },
  'Overhead Rope Tricep Extension': { primary: ['triceps'], secondary: [], head: 'Triceps Long Head (Full Stretch)', why: 'Only position that fully stretches the long head (biggest part of triceps).' },
  'Cable Rope Pushdown':            { primary: ['triceps'], secondary: [], head: 'Triceps Lateral & Medial Heads', why: 'Locks elbows at ribs for crisp lateral/medial head lockout.' },
  'Barbell Back Squat':             { primary: ['quads', 'glutes'], secondary: ['abs', 'back'], head: 'All 4 Quad Heads · Glutes · Core', why: 'Full depth maximizes quad stretch and glute drive out of the hole.' },
  'Squat':                          { primary: ['quads', 'glutes'], secondary: ['abs', 'back'], head: 'All 4 Quad Heads · Glutes · Core', why: 'Full depth maximizes quad stretch and glute drive.' },
  'Romanian Deadlift':              { focusPrimary: ['hamstrings', 'glutes'], focusSecondary: ['lower_back'],  primary: ['hamstrings', 'glutes'], secondary: ['back', 'forearms'], head: 'Hamstrings (Hip Hinge) · Glutes', why: 'Trains the hip-extension job of hamstrings and builds glute/back armor.' },
  'Leg Press':                      { primary: ['quads'], secondary: ['glutes'], head: 'Quads (High-Stability Overload)', why: 'Allows heavy quad knee-extension volume without lower-back fatigue.' },
  'Bulgarian Split Squat':          { primary: ['quads', 'glutes'], secondary: ['hamstrings', 'abs'], head: 'Unilateral Quads & Deep Glutes', why: 'Fixes left-right leg imbalances and stretches glutes under load.' },
  'Seated/Lying Leg Curl':          { primary: ['hamstrings'], secondary: ['calves'], head: 'Hamstrings (Knee Flexion)', why: 'Trains the knee-bending job of hamstrings, prevents quad/hamstring knee issues.' },
  'Leg Curl':                       { primary: ['hamstrings'], secondary: ['calves'], head: 'Hamstrings (Knee Flexion)', why: 'Isolates knee flexion to balance heavy quad work.' },
  'Standing Calf Raise':            { primary: ['calves'], secondary: [], head: 'Gastrocnemius (Straight-Leg Calf)', why: 'Straight knees load the diamond-shaped upper calf muscle.' },
  'Calf Raise':                     { primary: ['calves'], secondary: [], head: 'Gastrocnemius (Upper Calf)', why: 'Full bottom pause kills Achilles bounce for real calf growth.' },
  'Hanging Leg Raise':              { primary: ['abs'], secondary: ['forearms'], head: 'Lower Rectus Abdominis · Grip', why: 'Curling pelvis up targets deep abdominal flexion plus grip strength.' },
  'Cable Woodchopper':              { primary: ['abs'], secondary: ['shoulders'], head: 'Obliques · Rotational Core', why: 'Loads anti-rotation and oblique power diagonally.' },
  'Plank':                          { primary: ['abs'], secondary: ['glutes', 'shoulders'], head: 'Transverse Abdominis (Deep Belt)', why: 'Isometrically strengthens the deep core belt stabilizing your spine.' },
  'Cable Crunch':                   { primary: ['abs'], secondary: [], head: 'Upper & Mid Rectus Abdominis', why: 'Weighted spinal flexion builds thick, visible abdominal walls.' },
  'Russian Twist':                  { primary: ['abs'], secondary: [], head: 'Obliques · Core Rotation', why: 'Rotates ribcage side-to-side to sculpt oblique lines.' },
  'Dead Bug':                       { primary: ['abs'], secondary: [], head: 'Deep Core · Lumbar Stability', why: 'Teaches pelvic control while limbs move independently.' }
};

function getExerciseAnatomy(name) {
  if (EXERCISE_ANATOMY_MAP[name]) return EXERCISE_ANATOMY_MAP[name];
  const low = (name || '').toLowerCase();
  if (low.includes('bench') || low.includes('fly') || low.includes('dip')) return EXERCISE_ANATOMY_MAP['Barbell Bench Press'];
  if (low.includes('lateral') || low.includes('shoulder')) return EXERCISE_ANATOMY_MAP['Dumbbell Lateral Raise'];
  if (low.includes('curl') && low.includes('leg')) return EXERCISE_ANATOMY_MAP['Leg Curl'];
  if (low.includes('curl')) return EXERCISE_ANATOMY_MAP['Barbell/EZ-Bar Curl'];
  if (low.includes('pull') || low.includes('row')) return EXERCISE_ANATOMY_MAP['Pull-Ups (or Lat Pulldown)'];
  if (low.includes('tricep') || low.includes('pushdown')) return EXERCISE_ANATOMY_MAP['Cable Rope Pushdown'];
  if (low.includes('squat')) return EXERCISE_ANATOMY_MAP['Barbell Back Squat'];
  if (low.includes('deadlift') || low.includes('rdl')) return EXERCISE_ANATOMY_MAP['Romanian Deadlift'];
  if (low.includes('calf')) return EXERCISE_ANATOMY_MAP['Standing Calf Raise'];
  return { primary: ['abs'], secondary: [], head: 'Full Body / Core', why: 'Controlled resistance exercise.' };
}

// Compute weekly sets per each of the 11 muscle groups (primary = 1.0 set, secondary = 0.5 set)
function compute11MuscleHeat(daysBack = 7) {
  const cut = new Date();
  cut.setDate(cut.getDate() - daysBack);
  const cutKey = todayKey(cut);
  const setsMap = {};
  const exUsedMap = {};
  MUSCLE_GROUPS_11.forEach(m => { setsMap[m.id] = 0; exUsedMap[m.id] = new Set(); });

  (state.workoutHistory || []).filter(h => h.date >= cutKey).forEach(h => {
    (h.exercises || []).forEach(ex => {
      const arr = Array.isArray(ex.setsDone)
        ? ex.setsDone
        : Array.from({ length: Math.max(1, parseInt(ex.sets, 10) || 3) }, () => !!ex.done);
      const done = arr.filter(Boolean).length;
      if (done <= 0) return;
      const anat = getExerciseAnatomy(ex.name);
      (anat.primary || []).forEach(mid => {
        if (setsMap[mid] !== undefined) {
          setsMap[mid] += done;
          exUsedMap[mid].add(ex.name);
        }
      });
      (anat.secondary || []).forEach(mid => {
        if (setsMap[mid] !== undefined) {
          setsMap[mid] += Math.round(done * 0.5 * 10) / 10;
        }
      });
    });
  });

  return MUSCLE_GROUPS_11.map(m => {
    const sets = Math.round(setsMap[m.id] * 10) / 10;
    let status = 'Neglected (0 sets)';
    let level = 'zero'; // zero | low | mid | opt
    if (sets >= m.targetMin) { status = 'Hit Well Enough ✓'; level = 'opt'; }
    else if (sets >= Math.ceil(m.targetMin * 0.5)) { status = 'Moderate · Add 1–2 sets'; level = 'mid'; }
    else if (sets > 0) { status = 'Under-trained'; level = 'low'; }
    return {
      ...m,
      sets,
      status,
      level,
      exercises: Array.from(exUsedMap[m.id])
    };
  });
}

// Sculpted Front + Back Anatomical Body SVG (3D Ink Artwork + Blended Neon Muscle Overlays)

const ANAT_ZONE_LABELS = {
  chest: 'Chest', chest_upper: 'Upper Chest', chest_mid: 'Mid Chest', chest_lower: 'Lower Chest',
  shoulders: 'Shoulders', delts_front_side: 'Front & Side Delts', delts_rear: 'Rear Delts',
  back: 'Back', traps_upper: 'Upper Traps', upper_back: 'Upper & Mid Back', lats: 'Lats', lower_back: 'Lower Back',
  biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms',
  abs: 'Abs / Core', glutes: 'Glutes', quads: 'Quads', hamstrings: 'Hamstrings', calves: 'Calves'
};

// Detailed 3-tier impact overrides: primary (Red), secondary (Yellow = moderate passive), low (Cyan = stabilizer/low passive)
const EXERCISE_IMPACT_TIERS = {
  'Smith Incline Bench Press':          { primary: ['chest_upper'], secondary: ['chest_mid', 'delts_front_side', 'triceps'], low: ['abs', 'forearms'] },
  'Incline Dumbbell Press':             { primary: ['chest_upper'], secondary: ['chest_mid', 'delts_front_side', 'triceps'], low: ['abs', 'forearms'] },
  'Barbell Bench Press':                { primary: ['chest_mid'], secondary: ['chest_upper', 'chest_lower', 'triceps', 'delts_front_side'], low: ['abs', 'forearms'] },
  'Machine Chest Press':                { primary: ['chest_mid'], secondary: ['triceps', 'delts_front_side', 'chest_upper'], low: ['forearms'] },
  'Pec Deck':                           { primary: ['chest_mid', 'chest_upper'], secondary: ['delts_front_side'], low: ['biceps', 'forearms'] },
  'High-to-Low Cable Fly / Pulldown':   { primary: ['chest_lower'], secondary: ['chest_mid', 'delts_front_side'], low: ['abs', 'triceps'] },
  'Cable Fly (low-to-high)':            { primary: ['chest_upper'], secondary: ['chest_mid', 'delts_front_side'], low: ['abs', 'biceps'] },
  'Machine Shoulder Press': { primary: ['delts_front_side'], secondary: ['triceps', 'chest_upper'], low: ['traps_upper', 'abs'] },
  'Cable Side Lateral Raise':           { primary: ['delts_front_side'], secondary: ['traps_upper'], low: ['forearms', 'abs'] },
  'Dumbbell Lateral Raise':             { primary: ['delts_front_side'], secondary: ['traps_upper'], low: ['forearms'] },
  'Preacher Curl':                      { primary: ['biceps'], secondary: ['forearms'], low: ['delts_front_side'] },
  'Hammer Curl':                        { primary: ['biceps', 'forearms'], secondary: [], low: ['delts_front_side'] },
  'Incline Dumbbell Curl':              { primary: ['biceps'], secondary: ['forearms'], low: ['delts_front_side'] },
  'Barbell/EZ-Bar Curl':                { primary: ['biceps'], secondary: ['forearms'], low: ['abs'] },
  'Wide-Grip Lat Pulldown':             { primary: ['lats'], secondary: ['upper_back', 'biceps'], low: ['forearms', 'delts_rear'] },
  'Pull-Ups (or Lat Pulldown)':         { primary: ['lats'], secondary: ['upper_back', 'biceps'], low: ['forearms', 'abs'] },
  'Chest-Supported T-Bar Row':          { primary: ['upper_back', 'lats'], secondary: ['delts_rear', 'biceps'], low: ['forearms', 'traps_upper'] },
  'T-Bar Row':                          { primary: ['upper_back', 'lats'], secondary: ['delts_rear', 'biceps'], low: ['lower_back', 'forearms'] },
  'Close-Grip Seated Row':              { primary: ['lats', 'upper_back'], secondary: ['biceps', 'forearms'], low: ['delts_rear', 'lower_back'] },
  'Wide-Grip Seated Row':               { primary: ['upper_back'], secondary: ['delts_rear', 'lats', 'biceps'], low: ['traps_upper', 'forearms'] },
  'Seated Cable Row':                   { primary: ['upper_back', 'lats'], secondary: ['biceps', 'delts_rear'], low: ['forearms', 'lower_back'] },
  'Barbell Bent-Over Row':              { primary: ['upper_back', 'lats'], secondary: ['delts_rear', 'biceps', 'lower_back'], low: ['glutes', 'forearms'] },
  'Reverse Pec Deck':                   { primary: ['delts_rear'], secondary: ['upper_back'], low: ['traps_upper', 'triceps'] },
  'Face Pull':                          { primary: ['delts_rear', 'upper_back'], secondary: ['traps_upper'], low: ['biceps', 'forearms'] },
  'Overhead Rope Tricep Extension':     { primary: ['triceps'], secondary: [], low: ['abs', 'forearms'] },
  'Cable Rope Pushdown':                { primary: ['triceps'], secondary: [], low: ['forearms', 'abs'] },
  'Smith Machine Squat':                { primary: ['quads'], secondary: ['glutes'], low: ['hamstrings', 'abs', 'lower_back'] },
  'Barbell Back Squat':                 { primary: ['quads', 'glutes'], secondary: ['lower_back', 'abs'], low: ['hamstrings', 'calves'] },
  'Squat':                              { primary: ['quads', 'glutes'], secondary: ['lower_back', 'abs'], low: ['hamstrings', 'calves'] },
  'Leg Press':                          { primary: ['quads'], secondary: ['glutes'], low: ['hamstrings', 'calves'] },
  'Leg Extension':                      { primary: ['quads'], secondary: [], low: ['abs'] },
  'Machine Hip Thrust (Leg Curl Pad)':  { primary: ['glutes'], secondary: ['hamstrings'], low: ['quads', 'abs'] },
  'Bulgarian Split Squat':              { primary: ['quads', 'glutes'], secondary: ['hamstrings'], low: ['abs', 'calves'] },
  'Smith/DB Romanian Deadlift':         { primary: ['hamstrings', 'glutes'], secondary: ['lower_back'], low: ['forearms', 'upper_back'] },
  'Romanian Deadlift':                  { primary: ['hamstrings', 'glutes'], secondary: ['lower_back'], low: ['forearms', 'upper_back'] },
  'Leg Curl':                           { primary: ['hamstrings'], secondary: ['calves'], low: ['glutes'] },
  'Seated/Lying Leg Curl':              { primary: ['hamstrings'], secondary: ['calves'], low: ['glutes'] },
  'Standing Smith Calf Raise':          { primary: ['calves'], secondary: [], low: ['quads', 'abs'] },
  'Standing Calf Raise':                { primary: ['calves'], secondary: [], low: ['abs'] },
  'Calf Raise':                         { primary: ['calves'], secondary: [], low: ['abs'] },
  'Cable Crunch':                       { primary: ['abs'], secondary: [], low: ['lats', 'forearms'] },
  'Hanging Leg Raise':                  { primary: ['abs'], secondary: ['forearms'], low: ['quads'] },
  'Lying Leg Raise':                    { primary: ['abs'], secondary: [], low: ['quads'] },
  'Dead Bug':                           { primary: ['abs'], secondary: [], low: ['quads'] },
  'Plank':                              { primary: ['abs'], secondary: ['delts_front_side'], low: ['glutes', 'quads'] }
};

function getExerciseImpactTiers(name) {
  if (EXERCISE_IMPACT_TIERS[name]) return EXERCISE_IMPACT_TIERS[name];
  const base = getExerciseAnatomy(name);
  return {
    primary: base.primary || [],
    secondary: base.secondary || [],
    low: []
  };
}

let _anatSvgUidCounter = 0;

function getAnatomyBaseImgSrc() {
  if (typeof _INLINE_ANATOMY_IMG !== 'undefined' && _INLINE_ANATOMY_IMG) return _INLINE_ANATOMY_IMG;
  return 'assets/anatomy_front_back.jpg';
}

function buildAnatomicalBodySVG(options = {}) {
  const { mode = 'heat', heatList = [], primary = [], secondary = [], low = [], selectedId = null, compact = false } = options;
  const uid = 'a' + (++_anatSvgUidCounter);

  const heatById = {};
  heatList.forEach(h => { heatById[h.id] = h; });

  const SUB_PARENT = {
    chest_upper: 'chest', chest_mid: 'chest', chest_lower: 'chest',
    delts_front_side: 'shoulders', delts_rear: 'shoulders',
    traps_upper: 'back', upper_back: 'back', lats: 'back', lower_back: 'back'
  };
  const SUB_COLOR = {
    chest_upper: '#f43f5e', chest_mid: '#f43f5e', chest_lower: '#f43f5e',
    delts_front_side: '#a855f7', delts_rear: '#a855f7',
    traps_upper: '#14b8a6', upper_back: '#a8b2bd', lats: '#d4c4a8', lower_back: '#6366f1'
  };

  function styleFor(muscleId) {
    const parentId = SUB_PARENT[muscleId] || muscleId;
    const meta = MUSCLE_GROUPS_11.find(m => m.id === parentId);
    const baseColor = SUB_COLOR[muscleId] || (meta ? meta.color : '#a8b2bd');

    if (mode === 'focus') {
      const matchTier = (arr) => {
        if (!arr || !arr.length) return false;
        if (arr.includes(muscleId)) return true;
        // Only fall back to parentId if no sub-zone of that same parent is explicitly listed in ANY tier
        const allSpecified = [...primary, ...secondary, ...low];
        const parentHasSub = allSpecified.some(id => SUB_PARENT[id] === parentId);
        return !parentHasSub && arr.includes(parentId);
      };
      if (matchTier(primary)) {
        // High Impact = Crimson Red
        return { active: true, color: '#ef4444', strokeColor: '#f87171', fillOp: 0.78, strokeOp: 0.98, cls: 'anat-zone is-primary' };
      }
      if (matchTier(secondary)) {
        // Moderate Passive = Amber Yellow
        return { active: true, color: '#facc15', strokeColor: '#fde047', fillOp: 0.52, strokeOp: 0.86, cls: 'anat-zone is-secondary' };
      }
      if (matchTier(low)) {
        // Low / Stabilizer Passive = Electric Cyan
        return { active: true, color: '#22d3ee', strokeColor: '#67e8f9', fillOp: 0.36, strokeOp: 0.72, cls: 'anat-zone is-low' };
      }
      return { active: false, color: 'transparent', fillOp: 0, strokeOp: 0, cls: 'anat-zone' };
    }

    const h = heatById[parentId];
    const isSel = selectedId === parentId;
    if (!h || h.level === 'zero') {
      return {
        active: isSel,
        color: isSel ? '#f43f5e' : 'transparent',
        fillOp: isSel ? 0.25 : 0,
        strokeOp: isSel ? 0.95 : 0.22,
        strokeColor: isSel ? '#fb7185' : '#64748b',
        dashed: true,
        cls: 'anat-zone is-zero' + (isSel ? ' is-sel' : '')
      };
    }
    if (h.level === 'low') {
      return { active: true, color: '#f59e0b', fillOp: 0.48, strokeOp: isSel ? 1 : 0.65, strokeColor: isSel ? '#ffffff' : '#fbbf24', cls: 'anat-zone' + (isSel ? ' is-sel' : '') };
    }
    if (h.level === 'mid') {
      return { active: true, color: '#a8b2bd', fillOp: 0.56, strokeOp: isSel ? 1 : 0.75, strokeColor: isSel ? '#ffffff' : '#7dd3fc', cls: 'anat-zone' + (isSel ? ' is-sel' : '') };
    }
    return { active: true, color: '#10b981', fillOp: 0.64, strokeOp: isSel ? 1 : 0.85, strokeColor: isSel ? '#ffffff' : '#34d399', cls: 'anat-zone is-opt' + (isSel ? ' is-sel' : '') };
  }

  function z(id, d) {
    const st = styleFor(id);
    const strokeCol = st.strokeColor || st.color;
    const dashAttr = st.dashed ? 'stroke-dasharray="6 5"' : '';
    const domId = SUB_PARENT[id] || id;
    return `
      <path data-muscle="${domId}" d="${d}"
        fill="${st.active ? st.color : 'rgba(255,255,255,0.001)'}"
        fill-opacity="${st.active ? st.fillOp : 0.01}"
        stroke="${strokeCol}"
        stroke-opacity="${st.strokeOp}"
        stroke-width="${st.cls.includes('is-sel') || st.cls.includes('is-primary') ? 3.2 : 1.8}"
        ${dashAttr}
        class="${st.cls}"
        style="${st.active ? 'mix-blend-mode:multiply;' : ''}"/>
      ${st.active ? `<path data-muscle="${id}" d="${d}" fill="${st.color}" fill-opacity="${st.fillOp * 0.45}" stroke="none" filter="url(#anatNeonGlow_${uid})" pointer-events="none" style="mix-blend-mode:screen;"/>` : ''}
    `;
  }

  const imgSrc = getAnatomyBaseImgSrc();
  const maxW = compact ? '100%' : '100%';

  return `
    <div class="anat-3d-wrap ${compact ? 'is-compact' : ''}">
      <svg class="anat-body-svg" viewBox="0 0 800 686" style="width:${maxW};height:auto;display:block;" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="anatNeonGlow_${uid}" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="9" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <linearGradient id="anatLaserGrad_${uid}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0"/>
            <stop offset="50%" stop-color="#38bdf8" stop-opacity="0.7"/>
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
          </linearGradient>
        </defs>

        <!-- High-Detail Sculpted Monochrome Anatomy Artwork -->
        <image href="${imgSrc}" x="0" y="0" width="800" height="686" preserveAspectRatio="xMidYMid meet"/>

        <!-- View Labels -->
        <text x="170" y="24" text-anchor="middle" fill="#64748b" font-size="16" font-weight="800" letter-spacing="3">FRONT</text>
        <text x="630" y="24" text-anchor="middle" fill="#64748b" font-size="16" font-weight="800" letter-spacing="3">BACK</text>

        <!-- ===== FRONT MUSCLE ZONES (pixel-aligned to 800x686 artwork) ===== -->
        <!-- Front Upper Traps -->
        ${z('traps_upper', 'M 142,116 L 154,116 L 146,142 L 114,140 Z')}
        ${z('traps_upper', 'M 198,116 L 186,116 L 194,142 L 226,140 Z')}
        <!-- Shoulders (Front/Side Delts) -->
        ${z('delts_front_side', 'M 105,136 Q 74,142 74,178 Q 76,196 92,196 Q 108,184 114,158 Z')}
        ${z('delts_front_side', 'M 235,136 Q 266,142 266,178 Q 264,196 248,196 Q 232,184 226,158 Z')}
        <!-- Chest: Upper (Clavicular) -->
        ${z('chest_upper', 'M 110,148 Q 140,142 167,152 L 166,173 L 106,171 Z')}
        ${z('chest_upper', 'M 230,148 Q 200,142 173,152 L 174,173 L 234,171 Z')}
        <!-- Chest: Mid / Inner -->
        ${z('chest_mid', 'M 106,171 L 166,173 L 166,193 L 106,191 Z')}
        ${z('chest_mid', 'M 234,171 L 174,173 L 174,193 L 234,191 Z')}
        <!-- Chest: Lower (Costal) -->
        ${z('chest_lower', 'M 106,191 L 166,193 L 165,206 Q 134,218 108,199 Z')}
        ${z('chest_lower', 'M 234,191 L 174,193 L 175,206 Q 206,218 232,199 Z')}
        <!-- Biceps -->
        ${z('biceps', 'M 76,196 L 104,194 L 96,256 L 64,252 Z')}
        ${z('biceps', 'M 264,196 L 236,194 L 244,256 L 276,252 Z')}
        <!-- Forearms (Front) -->
        ${z('forearms', 'M 64,254 L 94,258 L 70,342 L 48,338 Z')}
        ${z('forearms', 'M 276,254 L 246,258 L 270,342 L 292,338 Z')}
        <!-- Abs & Obliques -->
        ${z('abs', 'M 112,208 Q 170,218 228,208 L 222,302 Q 170,312 118,302 Z')}
        <!-- Quads -->
        ${z('quads', 'M 102,408 L 154,408 L 148,494 L 114,494 Z')}
        ${z('quads', 'M 186,408 L 238,408 L 226,494 L 192,494 Z')}
        <!-- Front Calves -->
        ${z('calves', 'M 108,504 L 144,504 L 134,606 L 114,606 Z')}
        ${z('calves', 'M 196,504 L 232,504 L 226,606 L 206,606 Z')}

        <!-- ===== BACK MUSCLE ZONES (pixel-aligned to 800x686 artwork) ===== -->
        <!-- Rear Delts -->
        ${z('delts_rear', 'M 564,136 Q 534,142 532,178 Q 538,196 556,194 Q 574,182 580,156 Z')}
        ${z('delts_rear', 'M 696,136 Q 726,142 728,178 Q 722,196 704,194 Q 686,182 680,156 Z')}
        <!-- Upper Traps (Shrugs) -->
        ${z('traps_upper', 'M 608,108 L 652,108 L 682,140 L 658,154 L 630,144 L 602,154 L 578,140 Z')}
        <!-- Upper & Mid Back (Rhomboids / Mid-Traps - T-Bar Row, Wide Row) -->
        ${z('upper_back', 'M 602,152 L 630,144 L 658,152 L 676,184 L 654,224 L 630,232 L 606,224 L 584,184 Z')}
        <!-- Lats (Outer V-Taper Wings - Lat Pulldown, Close Row) -->
        ${z('lats', 'M 578,176 L 598,196 L 602,256 L 584,284 L 566,246 L 560,196 Z')}
        ${z('lats', 'M 682,176 L 662,196 L 658,256 L 676,284 L 694,246 L 700,196 Z')}
        <!-- Lower Back (Spinal Erectors - RDL, Squat) -->
        ${z('lower_back', 'M 604,232 L 656,232 L 668,294 L 630,302 L 592,294 Z')}
        <!-- Triceps -->
        ${z('triceps', 'M 534,194 L 564,194 L 552,256 L 520,252 Z')}
        ${z('triceps', 'M 726,194 L 696,194 L 708,256 L 740,252 Z')}
        <!-- Forearms (Back) -->
        ${z('forearms', 'M 520,254 L 550,258 L 526,340 L 504,336 Z')}
        ${z('forearms', 'M 740,254 L 710,258 L 734,340 L 756,336 Z')}
        <!-- Glutes -->
        ${z('glutes', 'M 572,306 L 628,306 L 628,392 Q 582,402 560,378 Z')}
        ${z('glutes', 'M 632,306 L 688,306 L 700,378 Q 678,402 632,392 Z')}
        <!-- Hamstrings -->
        ${z('hamstrings', 'M 562,406 L 614,406 L 604,492 L 572,492 Z')}
        ${z('hamstrings', 'M 646,406 L 698,406 L 688,492 L 656,492 Z')}
        <!-- Back Calves (Gastrocnemius + Soleus) -->
        ${z('calves', 'M 566,496 L 604,496 L 594,610 L 574,610 Z')}
        ${z('calves', 'M 656,496 L 694,496 L 686,610 L 666,610 Z')}

        <!-- Subtle Video-Style Laser Scanline -->
        <rect class="anat-laser-line" x="20" y="40" width="760" height="3" fill="url(#anatLaserGrad_${uid})" pointer-events="none"/>
      </svg>
    </div>
  `;
}

// Render interactive 11-Muscle Heatmap + "Hit Well Enough?" Audit Card in Workout -> Progress
let _selectedAnatomyMuscle = 'chest';
function render11MuscleHeatmapCard() {
  const wrap = $('#wkAnatomyHeatmapWrap');
  if (!wrap) return;

  const heatList = compute11MuscleHeat(7);
  const hitWellCount = heatList.filter(h => h.level === 'opt').length;
  const zeroCount = heatList.filter(h => h.level === 'zero').length;
  const sel = heatList.find(h => h.id === _selectedAnatomyMuscle) || heatList[0];

  wrap.innerHTML = `
    <div class="wk-diagram-card">
      <div class="wk-report-head">
        <div>
          <div class="wk-report-title">11-Muscle Anatomy & Weekly Heat</div>
          <div class="wk-report-sub">Tap any muscle to check if it's hit well enough this week</div>
        </div>
        <span class="wk-verdict-badge ${zeroCount > 0 ? 'tone-warn' : 'tone-good'}">${hitWellCount}/11 Optimal</span>
      </div>

      <div class="anat-map-stage">
        ${buildAnatomicalBodySVG({ mode: 'heat', heatList, selectedId: sel.id })}
      </div>

      <div class="anat-legend">
        <span><i style="background:#172030;border:1px solid #334155;"></i>0 Sets</span>
        <span><i style="background:#f59e0b;"></i>Low</span>
        <span><i style="background:#38bdf8;"></i>Building</span>
        <span><i style="background:#10b981;"></i>Hit Well ✓</span>
      </div>

      <div class="anat-inspector">
        <div class="anat-insp-top">
          <div class="anat-insp-name" style="color:${sel.color}">${escapeHtml(sel.name)}</div>
          <span class="wk-verdict-badge ${sel.level === 'opt' ? 'tone-good' : sel.level === 'zero' || sel.level === 'low' ? 'tone-warn' : 'tone-neutral'}">${escapeHtml(sel.status)}</span>
        </div>
        <div class="anat-insp-sets">
          <strong>${sel.sets} sets</strong> this week · Target: ${sel.targetMin}–${sel.targetMax} sets/wk
        </div>
        <div class="anat-insp-tip">${escapeHtml(sel.tip)}</div>
        <div class="anat-insp-ex">
          ${sel.exercises.length
            ? `Trained with: <strong>${escapeHtml(sel.exercises.join(', '))}</strong>`
            : `No direct sets logged yet. Suggested: <strong>${escapeHtml(sel.suggest)}</strong>`}
        </div>
      </div>

      <div class="anat-audit-grid">
        ${heatList.map(h => `
          <button class="anat-audit-pill ${h.id === sel.id ? 'active' : ''} lvl-${h.level}" data-m="${h.id}">
            <span class="anat-dot" style="background:${h.color}"></span>
            <span class="anat-p-name">${escapeHtml(h.name)}</span>
            <span class="anat-p-sets">${h.sets}s</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  wrap.querySelectorAll('[data-muscle]').forEach(el => {
    el.addEventListener('click', () => {
      _selectedAnatomyMuscle = el.getAttribute('data-muscle');
      render11MuscleHeatmapCard();
    });
  });
  wrap.querySelectorAll('.anat-audit-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      _selectedAnatomyMuscle = btn.dataset.m;
      render11MuscleHeatmapCard();
    });
  });
}
