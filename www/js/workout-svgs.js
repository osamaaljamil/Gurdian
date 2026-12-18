// ===== GUARDIAN v2.2 - ANIMATED BIOMECHANICAL WORKOUT SVGs =====
// Pure inline SVG + CSS @keyframes animations (60fps, 100% offline, zero external assets).

const WORKOUT_EXERCISE_META = {
  'Prone Superman / Y-T-W Raises': {
    muscle: 'Posture · Lower Traps · Spinal Erectors',
    equipment: 'Mat / Floor (Home)',
    cues: [
      'Lie face down with forehead neutral (tuck chin slightly—do not crane your neck up).',
      'Lift chest and arms smoothly into Y, then T, then W positions, squeezing shoulder blades down and back.',
      'Hold each rep for 2 seconds to reverse rounded shoulders and desk-student hunch.'
    ],
    anim: 'facePull'
  },
  'Bayesian Cable Curl': {
    muscle: 'Biceps Long Head (Full Stretch)',
    equipment: 'Low Cable Pulley + Single Handle',
    cues: [
      'Face away from a low cable pulley and step forward so your arm is pulled behind your torso.',
      'Keep your elbow pinned slightly behind your ribs throughout the curl, do not let it drift forward.',
      'Curl smoothly up and squeeze hard at the top, then control a slow stretch back behind your body to failure.'
    ],
    anim: 'barbellCurl'
  },
  'Machine Leg Press': {
    muscle: 'Quads · Glutes',
    equipment: 'Leg Press Machine',
    cues: [
      'Place feet shoulder-width and slightly lower on the sled to emphasize quads (keep lower back glued to the pad).',
      'Lower slowly to full knee flexion without letting your hips curl off the seat.',
      'Drive through mid-foot to near-lockout without snapping your knees.'
    ],
    anim: 'legPress'
  },
  'Dumbbell / Smith Shrugs': {
    muscle: 'Upper Traps · Forearm Grip',
    equipment: 'Dumbbells or Smith Machine',
    cues: [
      'Stand tall with arms straight and chest up, avoid rolling your shoulders.',
      'Elevate shoulders straight up toward your ears and hold a hard 1-second squeeze at the top.',
      'Lower slowly to a full stretch at the bottom; push all 3 sets to failure.'
    ],
    anim: 'bentRow'
  },
  'Arm Circles': {
    muscle: 'Shoulder Capsule · Rotator Cuff (Warm-Up)',
    equipment: 'Bodyweight',
    cues: [
      'Start with small controlled circles forward for 30 seconds, gradually widening the arc.',
      'Reverse direction for 30 seconds to lubricate the shoulder joint before pressing.'
    ],
    anim: 'lateralRaise'
  },
  'Cable External Rotation': {
    muscle: 'Rotator Cuff · Rear Delts (Warm-Up)',
    equipment: 'Light Cable or Band',
    cues: [
      'Pin elbow at your side at 90° and rotate your forearm outward under light tension.',
      'Keep wrist neutral and shoulder blade down, do 2 light sets of 15 before heavy chest pressing.'
    ],
    anim: 'facePull'
  },
  'Scapular Push-Ups': {
    muscle: 'Serratus Anterior · Scapular Stability (Warm-Up)',
    equipment: 'Bodyweight',
    cues: [
      'Hold a straight-arm plank and pinch your shoulder blades together without bending elbows.',
      'Push the floor away to spread your shoulder blades apart, 15 crisp reps.'
    ],
    anim: 'bench'
  },
  'Cat-Cow & Thoracic Opener': {
    muscle: 'Thoracic Spine · Upper Back (Warm-Up)',
    equipment: 'Bodyweight',
    cues: [
      'Alternate rounding your upper back (exhale) and extending your chest (inhale) for 10 slow reps.',
      'Loosens the upper spine before heavy pulldowns and rows.'
    ],
    anim: 'bentRow'
  },
  'Light Cable Face Pull': {
    muscle: 'Rear Delts · External Rotators (Warm-Up)',
    equipment: 'Light Rope Cable',
    cues: [
      'Use very light weight to pull rope toward your forehead while rotating thumbs back.',
      'Wakes up rear delts and stabilizers before heavy pulling.'
    ],
    anim: 'facePull'
  },
  'Scapular Pull-Downs': {
    muscle: 'Lower Traps · Lat Activation (Warm-Up)',
    equipment: 'Lat Pulldown Bar',
    cues: [
      'With straight arms holding the pulldown bar, pull your shoulder blades down away from your ears.',
      'Pause 1 second at the bottom of each rep to lock in your lat mind-muscle connection.'
    ],
    anim: 'pullup'
  },
  'Dynamic Leg Swings': {
    muscle: 'Hip Flexors · Hamstrings · Adductors (Warm-Up)',
    equipment: 'Bodyweight',
    cues: [
      'Hold a rack or wall and swing one leg smoothly front-to-back 12 times, then side-to-side 12 times.',
      'Opens tight hips before squats and Romanian deadlifts.'
    ],
    anim: 'squat'
  },
  'Bodyweight Glute Bridge': {
    muscle: 'Glutes · Hip Extension (Warm-Up)',
    equipment: 'Bodyweight',
    cues: [
      'Drive through your heels to lift hips until torso is straight; pause 2 seconds squeezing glutes.',
      'Primes glutes before Machine Hip Thrust and squats.'
    ],
    anim: 'rdl'
  },
  'Bodyweight Squat': {
    muscle: 'Quads · Ankles · Knees (Warm-Up)',
    equipment: 'Bodyweight',
    cues: [
      'Sit smoothly into a deep squat with chest tall and knees tracking over toes.',
      'Do 15 controlled reps to warm knees and ankles before loading the Smith machine.'
    ],
    anim: 'squat'
  },

  'Smith Incline Bench Press': {
    muscle: 'Upper Chest · Front Delts',
    equipment: 'Smith Machine + 30° Bench',
    cues: [
      'Set bench at 30° so the Smith bar touches your upper chest just below the collarbone.',
      'Control a 2-second negative to full stretch, elbows ~45° from torso.',
      'Leave 1–2 reps in reserve on Sets 1–2, then push Set 3 to clean failure.'
    ],
    anim: 'inclinePress'
  },
  'Machine Chest Press': {
    muscle: 'Mid Chest · Triceps',
    equipment: 'Chest Press Machine',
    cues: [
      'Adjust seat so handles align with mid-chest; retract shoulder blades into the pad.',
      'Press smoothly without locking elbows hard, squeezing pecs together at the top.',
      'Control the stretch all the way back, zero bouncing off the stack.'
    ],
    anim: 'bench'
  },
  'Pec Deck': {
    muscle: 'Inner & Mid Chest (Constant Tension)',
    equipment: 'Pec Deck / Butterfly Machine',
    cues: [
      'Keep chest proud and shoulders pinned back against the pad throughout.',
      'Sweep arms together in a wide hug, focus on bringing elbows together, not just hands.',
      'Hold a 1-second hard squeeze at the center and take every set to failure.'
    ],
    anim: 'cableFly'
  },
  'High-to-Low Cable Fly / Pulldown': {
    muscle: 'Lower Chest (Dip Alternative)',
    equipment: 'Dual High Pulleys',
    cues: [
      'Lean slightly forward with a braced core and slight bend locked in your elbows.',
      'Sweep handles downward and inward across your lower chest / belt line.',
      'Pause 1 second at peak squeeze to hammer lower pecs without bodyweight dips.'
    ],
    anim: 'cableFly'
  },
  'Machine Shoulder Press': {
    muscle: 'Front & Side Delts',
    equipment: 'Shoulder Press Machine',
    cues: [
      'Keep elbows slightly forward (~30° scapular plane) to protect shoulder joints.',
      'Lower to ear/chin level and press smoothly overhead without arching your lower back.'
    ],
    anim: 'inclinePress'
  },
  'Cable Side Lateral Raise': {
    muscle: 'Side Delts (Width)',
    equipment: 'Low Single-Arm Cable',
    cues: [
      'Stand sideways to a low pulley and sweep your arm out in the scapular plane.',
      'Cables keep tension right at the bottom stretch where dumbbells go slack.',
      'Lead with your elbow, keep traps relaxed, and push every set to failure.'
    ],
    anim: 'lateralRaise'
  },
  'Wide-Grip Lat Pulldown': {
    muscle: 'Lats (V-Taper Width)',
    equipment: 'Lat Pulldown Machine',
    cues: [
      'Take a grip slightly wider than shoulder width and lean back ~10°.',
      'Drive elbows straight down toward your hips, pull bar to upper chest, not behind neck.',
      'Stretch lats fully at the top before every rep.'
    ],
    anim: 'pullup'
  },
  'Chest-Supported T-Bar Row': {
    muscle: 'Mid-Back Thickness · Rhomboids',
    equipment: 'Chest-Supported T-Bar Machine',
    cues: [
      'Plant chest firmly into the pad, zero lower-back strain or momentum.',
      'Pull elbows back past your torso and squeeze shoulder blades together hard.',
      'Control the negative to a full protraction stretch at the bottom.'
    ],
    anim: 'bentRow'
  },
  'Close-Grip Seated Row': {
    muscle: 'Lower Lats · Mid-Back',
    equipment: 'Seated Cable Row (V-Handle)',
    cues: [
      'Keep elbows tucked tight to your sides and pull handle into your lower abdomen.',
      'Sit tall without rocking excessively; pause at peak contraction.'
    ],
    anim: 'seatedRow'
  },
  'Wide-Grip Seated Row': {
    muscle: 'Upper Back (Demon Back) · Traps · Rhomboids',
    equipment: 'Seated Cable Row (Wide Bar)',
    cues: [
      'Flare elbows ~45–60° and pull bar toward your lower chest/sternum.',
      'Focus on pinching your upper shoulder blades together on every rep.'
    ],
    anim: 'seatedRow'
  },
  'Reverse Pec Deck': {
    muscle: 'Rear Delts (Pure Isolation)',
    equipment: 'Reverse Fly / Pec Deck Machine',
    cues: [
      'Sit chest-against-pad with neutral or pronated grip and soft elbows.',
      'Sweep arms wide to the sides, stop when arms align with your torso (don\'t pinch traps too hard).',
      'Control every rep slowly to failure.'
    ],
    anim: 'facePull'
  },
  'Smith Machine Squat': {
    muscle: 'Quads · Glutes',
    equipment: 'Smith Machine',
    cues: [
      'Place feet slightly forward of the bar so your torso stays upright and knees track over toes.',
      'Control down to parallel or deeper with a braced core.',
      'Leave 1–2 RIR on Sets 1–2, push Set 3 cleanly.'
    ],
    anim: 'squat'
  },
  'Leg Extension': {
    muscle: 'Quads (Rectus Femoris)',
    equipment: 'Leg Extension Machine',
    cues: [
      'Align knee joint with the machine pivot and grip the side handles firmly.',
      'Kick up to full lockout, pause 1 second at peak quad squeeze, and lower slowly.'
    ],
    anim: 'legPress'
  },
  'Machine Hip Thrust (Leg Curl Pad)': {
    muscle: 'Glutes (Peak Contraction)',
    equipment: 'Leg Curl / Extension Machine Pad',
    cues: [
      'Position upper back firmly against the bench/seat edge with the leg-curl roller across your hip crease.',
      'Keep chin tucked and ribs down, drive through your heels to full hip lockout without hyperextending lower back.',
      'Hold a hard 1-second glute squeeze at the top of every rep.'
    ],
    anim: 'rdl'
  },
  'Smith/DB Romanian Deadlift': {
    muscle: 'Hamstrings · Glutes (Hip Hinge)',
    equipment: 'Smith Machine or Dumbbells',
    cues: [
      'Keep a soft 15° knee bend and push your hips straight back while bar/DBs glide down your thighs.',
      'Stop as soon as hips stop moving back (deep hamstring stretch), then snap hips forward.'
    ],
    anim: 'rdl'
  },
  'Standing Smith Calf Raise': {
    muscle: 'Calves (Gastrocnemius)',
    equipment: 'Smith Machine + Raised Block',
    cues: [
      'Drop heels all the way down for a full 1-second pause at the bottom (kills Achilles bounce).',
      'Press high onto your big toes and squeeze calves hard at the top.'
    ],
    anim: 'calfRaise'
  },
  'Lying Leg Raise': {
    muscle: 'Lower Abs · Core',
    equipment: 'Mat / Floor',
    cues: [
      'Press lower back flat into the floor and lift legs smoothly with pelvis curling up at the top.',
      'Lower slowly without letting your lower back arch off the mat.'
    ],
    anim: 'legRaise'
  },

  'Hammer Curl': {
    muscle: 'Biceps (Brachialis) · Forearms',
    equipment: 'Dumbbells',
    cues: [
      'Hold dumbbells with a neutral (palms facing each other) grip to hit the brachialis.',
      'Keep elbows locked at your ribs and curl smoothly to shoulder height without swinging.',
      'Lower slowly to full arm extension and push every set to true technical failure.'
    ],
    anim: 'barbellCurl'
  },
  'Preacher Curl': {
    muscle: 'Biceps (Short Head Peak)',
    equipment: 'Preacher Bench + EZ-Bar / DB',
    cues: [
      'Rest the backs of your upper arms flat against the preacher pad, zero shoulder swing.',
      'Lower under strict control to a deep near-full stretch without snapping elbows.',
      'Curl up smoothly and squeeze hard at the top until muscular failure.'
    ],
    anim: 'barbellCurl'
  },
  'T-Bar Row': {
    muscle: 'Mid-Back Thickness · Lats · Rhomboids',
    equipment: 'T-Bar Row / Landmine + V-Handle',
    cues: [
      'Hinge at the hips with a flat, braced lower back and chest proud.',
      'Drive elbows tight past your ribs, pulling the handle into your lower chest/sternum.',
      'Pause and squeeze shoulder blades together at peak contraction, then stretch fully at the bottom.'
    ],
    anim: 'bentRow'
  },
  'Barbell Bench Press': {
    muscle: 'Chest · Front Delts',
    equipment: 'Barbell + Flat Bench',
    cues: [
      'Retract shoulder blades into the bench and keep a slight natural arch.',
      'Lower the bar under control to mid-chest with elbows ~45° from torso.',
      'Drive feet into the floor and press back up over the shoulders.'
    ],
    anim: 'bench'
  },
  'Incline Dumbbell Press': {
    muscle: 'Upper Chest · Delts',
    equipment: 'Dumbbells + 30° Bench',
    cues: [
      'Set bench to 30–35° to emphasize clavicular (upper) chest fibers.',
      'Lower dumbbells outside upper chest until elbows sit just below shoulders.',
      'Press upward in a slight arc without clanking weights at the top.'
    ],
    anim: 'inclinePress'
  },
  'Cable Fly (low-to-high)': {
    muscle: 'Upper / Inner Chest',
    equipment: 'Dual Low Pulleys',
    cues: [
      'Keep a soft 15° bend locked in your elbows throughout the sweep.',
      'Scoop handles upward and inward until hands meet at upper-chest height.',
      'Pause 1 second at peak contraction, then control the stretch back down.'
    ],
    anim: 'cableFly'
  },
  'Dumbbell Lateral Raise': {
    muscle: 'Side Delts',
    equipment: 'Dumbbells',
    cues: [
      'Lead with your elbows slightly in front of the torso (scapular plane).',
      'Raise until arms are parallel to the floor, avoid shrugging your traps.',
      'Lower slowly over 2–3 seconds to keep constant tension on side delts.'
    ],
    anim: 'lateralRaise'
  },
  'Barbell/EZ-Bar Curl': {
    muscle: 'Biceps',
    equipment: 'Barbell / EZ-Bar',
    cues: [
      'Pin elbows softly at your sides and keep your torso still, no swinging.',
      'Curl smoothly up to shoulder level and squeeze biceps hard at the top.',
      'Lower all the way down to a full stretch before starting the next rep.'
    ],
    anim: 'barbellCurl'
  },
  'Incline Dumbbell Curl': {
    muscle: 'Biceps (Long Head)',
    equipment: 'Dumbbells + 45° Bench',
    cues: [
      'Let arms hang straight down behind your torso to pre-stretch the long head.',
      'Keep upper arms vertical, only hinge at the elbows as you curl up.',
      'Control the eccentric back to a full dead hang at the bottom.'
    ],
    anim: 'inclineCurl'
  },
  'Pull-Ups (or Lat Pulldown)': {
    muscle: 'Lats · Upper Back',
    equipment: 'Pull-Up Bar / Pulldown',
    cues: [
      'Initiate every rep by pulling shoulder blades down and back.',
      'Drive elbows toward your ribs until chin clears the bar (or bar meets upper chest).',
      'Lower under control to a full overhead lat stretch.'
    ],
    anim: 'pullUp'
  },
  'Barbell Bent-Over Row': {
    muscle: 'Mid Back · Lats',
    equipment: 'Barbell',
    cues: [
      'Hinge at the hips to ~45° with a flat, braced lower back.',
      'Pull the barbell toward your lower ribs / belly button, leading with elbows.',
      'Squeeze shoulder blades together at the top, then lower smoothly.'
    ],
    anim: 'bentRow'
  },
  'Seated Cable Row': {
    muscle: 'Mid Back · Rhomboids',
    equipment: 'Cable Row Machine',
    cues: [
      'Sit tall with knees slightly bent and chest proud, avoid rounding forward.',
      'Pull the handle cleanly to your lower sternum while retracting scapulae.',
      'Extend arms forward under control for a full upper-back stretch.'
    ],
    anim: 'cableRow'
  },
  'Face Pull': {
    muscle: 'Rear Delts · Rotator Cuff',
    equipment: 'High Pulley + Rope',
    cues: [
      'Pull the rope toward your forehead while splitting the handles apart.',
      'Externally rotate at the end so knuckles point behind you (double-bicep finish).',
      'Hold the squeeze for 1 full second before letting the stack return.'
    ],
    anim: 'facePull'
  },
  'Overhead Rope Tricep Extension': {
    muscle: 'Triceps (Long Head)',
    equipment: 'Cable + Rope',
    cues: [
      'Lean slightly forward with elbows pointing straight ahead near your ears.',
      'Extend forearms forward/upward to full lockout and flare the rope ends.',
      'Let forearms travel deep behind your head for a loaded long-head stretch.'
    ],
    anim: 'overheadTri'
  },
  'Cable Rope Pushdown': {
    muscle: 'Triceps (Lateral/Medial)',
    equipment: 'High Pulley + Rope',
    cues: [
      'Lock elbows tightly against your ribs throughout the entire set.',
      'Press down and pull the rope ends apart at the bottom lockout.',
      'Control the return up to 90° without letting elbows drift forward.'
    ],
    anim: 'tricepPushdown'
  },
  'Barbell Back Squat': {
    muscle: 'Quads · Glutes',
    equipment: 'Barbell + Rack',
    cues: [
      'Brace your core 360° before descending and keep knees tracking over toes.',
      'Sit down between your hips until thighs reach at least parallel.',
      'Drive smoothly up through mid-foot keeping chest and hips rising together.'
    ],
    anim: 'squat'
  },
  'Squat': {
    muscle: 'Quads · Glutes',
    equipment: 'Barbell + Rack',
    cues: [
      'Brace your core before descending and track knees in line with toes.',
      'Descend under control until hip crease passes parallel.',
      'Drive through mid-foot to full hip and knee extension.'
    ],
    anim: 'squat'
  },
  'Romanian Deadlift': {
    muscle: 'Hamstrings · Glutes',
    equipment: 'Barbell / Dumbbells',
    cues: [
      'Keep a soft 15° knee bend and push your hips straight back like closing a door.',
      'Keep the bar glued to your thighs/shins with a completely flat spine.',
      'Stop once hips stop moving back (mid-shin), then drive hips forward.'
    ],
    anim: 'rdl'
  },
  'Leg Press': {
    muscle: 'Quads · Glutes',
    equipment: '45° Leg Press Sled',
    cues: [
      'Keep your lower back and glutes pressed firmly into the seat pad at all times.',
      'Lower the sled smoothly until knees reach ~90–100° without tailbone tucking.',
      'Press through full foot without hyper-locking knees at the top.'
    ],
    anim: 'legPress'
  },
  'Bulgarian Split Squat': {
    muscle: 'Quads · Glutes (Unilateral)',
    equipment: 'Dumbbells + Bench',
    cues: [
      'Rest back laces on the bench and lean torso slightly forward over the front leg.',
      'Drop the back knee straight toward the floor with front knee over mid-foot.',
      'Drive up cleanly through the front heel and mid-foot.'
    ],
    anim: 'splitSquat'
  },
  'Seated/Lying Leg Curl': {
    muscle: 'Hamstrings',
    equipment: 'Leg Curl Machine',
    cues: [
      'Lock hips down into the pad so your lower back does not arch during curls.',
      'Curl heels fully toward glutes with a 1-second squeeze at peak flexion.',
      'Control the eccentric all the way back to a full hamstring stretch.'
    ],
    anim: 'legCurl'
  },
  'Leg Curl': {
    muscle: 'Hamstrings',
    equipment: 'Leg Curl Machine',
    cues: [
      'Keep hips pinned flat against the pad, no momentum swings.',
      'Curl smoothly to peak contraction and pause briefly.',
      'Lower slowly for 2–3 seconds on each rep.'
    ],
    anim: 'legCurl'
  },
  'Standing Calf Raise': {
    muscle: 'Calves (Gastrocnemius)',
    equipment: 'Calf Block / Machine',
    cues: [
      'Drop heels below the step for a full 1-second bottom stretch (kill the bounce).',
      'Drive high onto the balls of your feet and squeeze at the top.',
      'Keep knees straight (not locked hard) throughout every rep.'
    ],
    anim: 'calfRaise'
  },
  'Calf Raise': {
    muscle: 'Calves',
    equipment: 'Calf Block / Machine',
    cues: [
      'Pause 1 second at the bottom stretch to remove Achilles bounce.',
      'Rise smoothly onto the balls of your feet and squeeze hard at the top.',
      'Control every rep with full ankle range of motion.'
    ],
    anim: 'calfRaise'
  },
  'Hanging Leg Raise': {
    muscle: 'Lower Abs · Hip Flexors',
    equipment: 'Pull-Up Bar',
    cues: [
      'Start from a dead hang with shoulders active and zero body swing.',
      'Curl pelvis upward as legs lift past 90° so abs, not just hip flexors, work.',
      'Lower legs slowly under control back to vertical.'
    ],
    anim: 'legRaise'
  },
  'Cable Woodchopper': {
    muscle: 'Obliques · Rotational Core',
    equipment: 'Cable Pulley',
    cues: [
      'Keep arms relatively straight and rotate through your thoracic spine and hips.',
      'Pivot your back foot as you drive the handle diagonally across your body.',
      'Resist the stack smoothly on the return, do not let it yank you back.'
    ],
    anim: 'woodchopper'
  },
  'Plank': {
    muscle: 'Deep Core · Transverse Abs',
    equipment: 'Bodyweight / Mat',
    cues: [
      'Form one straight line from ears through shoulders, hips, and ankles.',
      'Squeeze glutes and lightly tuck pelvis (posterior tilt) so lower back never sags.',
      'Breathe steadily through your nose while bracing your abs tight.'
    ],
    anim: 'plank'
  },
  'Cable Crunch': {
    muscle: 'Upper & Mid Abs',
    equipment: 'High Pulley + Rope',
    cues: [
      'Hold rope handles beside your ears and lock hips stationary over knees.',
      'Flex your spine downward, bring ribs toward pelvis, not hips toward heels.',
      'Exhale fully at the bottom crunch, then uncurl slowly.'
    ],
    anim: 'cableCrunch'
  },
  'Russian Twist': {
    muscle: 'Obliques · Core',
    equipment: 'Plate / Dumbbell',
    cues: [
      'Lean back ~45° with a tall chest and braced core (heels lightly down or lifted).',
      'Rotate your shoulders and ribcage side-to-side, not just your hands.',
      'Move with deliberate control and tap gently near each hip.'
    ],
    anim: 'russianTwist'
  },
  'Dead Bug': {
    muscle: 'Deep Core · Stability',
    equipment: 'Bodyweight / Mat',
    cues: [
      'Press your lower back flat into the floor, zero gap under your lumbar spine.',
      'Extend opposite arm and leg slowly while exhaling, keeping ribs down.',
      'Return to center with control and alternate sides.'
    ],
    anim: 'deadBug'
  }
};

function getExerciseMeta(name) {
  if (WORKOUT_EXERCISE_META[name]) return WORKOUT_EXERCISE_META[name];
  const low = (name || '').toLowerCase();
  if (low.includes('bench')) return WORKOUT_EXERCISE_META['Barbell Bench Press'];
  if (low.includes('incline') && low.includes('curl')) return WORKOUT_EXERCISE_META['Incline Dumbbell Curl'];
  if (low.includes('incline')) return WORKOUT_EXERCISE_META['Incline Dumbbell Press'];
  if (low.includes('fly')) return WORKOUT_EXERCISE_META['Cable Fly (low-to-high)'];
  if (low.includes('lateral')) return WORKOUT_EXERCISE_META['Dumbbell Lateral Raise'];
  if (low.includes('curl') && low.includes('leg')) return WORKOUT_EXERCISE_META['Leg Curl'];
  if (low.includes('hammer')) return WORKOUT_EXERCISE_META['Hammer Curl'];
  if (low.includes('preacher')) return WORKOUT_EXERCISE_META['Preacher Curl'];
  if (low.includes('t-bar') || low.includes('tbar')) return WORKOUT_EXERCISE_META['T-Bar Row'];
  if (low.includes('curl')) return WORKOUT_EXERCISE_META['Barbell/EZ-Bar Curl'];
  if (low.includes('pull-up') || low.includes('pulldown')) return WORKOUT_EXERCISE_META['Pull-Ups (or Lat Pulldown)'];
  if (low.includes('cable row') || low.includes('seated row')) return WORKOUT_EXERCISE_META['Seated Cable Row'];
  if (low.includes('row')) return WORKOUT_EXERCISE_META['Barbell Bent-Over Row'];
  if (low.includes('face pull')) return WORKOUT_EXERCISE_META['Face Pull'];
  if (low.includes('overhead') || low.includes('tricep ext')) return WORKOUT_EXERCISE_META['Overhead Rope Tricep Extension'];
  if (low.includes('pushdown')) return WORKOUT_EXERCISE_META['Cable Rope Pushdown'];
  if (low.includes('split squat')) return WORKOUT_EXERCISE_META['Bulgarian Split Squat'];
  if (low.includes('squat')) return WORKOUT_EXERCISE_META['Barbell Back Squat'];
  if (low.includes('deadlift') || low.includes('rdl')) return WORKOUT_EXERCISE_META['Romanian Deadlift'];
  if (low.includes('leg press')) return WORKOUT_EXERCISE_META['Leg Press'];
  if (low.includes('calf')) return WORKOUT_EXERCISE_META['Standing Calf Raise'];
  if (low.includes('leg raise')) return WORKOUT_EXERCISE_META['Hanging Leg Raise'];
  if (low.includes('woodchop')) return WORKOUT_EXERCISE_META['Cable Woodchopper'];
  if (low.includes('plank')) return WORKOUT_EXERCISE_META['Plank'];
  if (low.includes('crunch')) return WORKOUT_EXERCISE_META['Cable Crunch'];
  if (low.includes('twist')) return WORKOUT_EXERCISE_META['Russian Twist'];
  if (low.includes('dead bug')) return WORKOUT_EXERCISE_META['Dead Bug'];
  return {
    muscle: 'Strength · Full Body',
    equipment: 'Gym Equipment',
    cues: ['Control both the lifting and lowering phases.', 'Maintain a braced core and neutral spine.', 'Focus on full range of motion.'],
    anim: 'bench'
  };
}


const WORKOUT_MEDIA_SLUGS = {
  'Prone Superman / Y-T-W Raises': 'posture_superman',
  'Wall Angels (Posture Slide)': 'wu_wall_angels',
  'Chin Tucks & Wall Angels': 'wu_wall_angels',
  'Kneeling Hip Flexor Stretch': 'wu_hip_flexor',
  'Bayesian Cable Curl': 'bayesian_curl',
  'Machine Leg Press': 'leg_press',
  'Dumbbell / Smith Shrugs': 'shrugs',
  'Smith Incline Bench Press': 'smith_incline',
  'Machine Chest Press': 'machine_chest_press',
  'Pec Deck': 'pec_deck',
  'High-to-Low Cable Fly / Pulldown': 'high_to_low_fly',
  'Machine Shoulder Press': 'shoulder_press',
  'Cable Side Lateral Raise': 'cable_lateral_raise',
  'Wide-Grip Lat Pulldown': 'wide_lat_pulldown',
  'Chest-Supported T-Bar Row': 't_bar_row',
  'Close-Grip Seated Row': 'seated_cable_row',
  'Wide-Grip Seated Row': 'seated_cable_row',
  'Reverse Pec Deck': 'reverse_pec_deck',
  'Smith Machine Squat': 'smith_squat',
  'Leg Extension': 'leg_extension',
  'Machine Hip Thrust (Leg Curl Pad)': 'hip_thrust',
  'Smith/DB Romanian Deadlift': 'romanian_deadlift',
  'Standing Smith Calf Raise': 'smith_calf_raise',
  'Lying Leg Raise': 'lying_leg_raise',
  'Arm Circles': 'wu_arm_circles',
  'Cable External Rotation': 'wu_external_rot',
  'Scapular Push-Ups': 'wu_scap_pushup',
  'Cat-Cow & Thoracic Opener': 'wu_cat_cow',
  'Light Cable Face Pull': 'face_pull',
  'Scapular Pull-Downs': 'wide_lat_pulldown',
  'Dynamic Leg Swings': 'wu_leg_swings',
  'Bodyweight Glute Bridge': 'wu_glute_bridge',
  'Bodyweight Squat': 'wu_bw_squat',

  'Hammer Curl': 'hammer_curl',
  'Preacher Curl': 'preacher_curl',
  'T-Bar Row': 't_bar_row',
  'Barbell Bench Press': 'bench_press',
  'Incline Dumbbell Press': 'incline_db_press',
  'Cable Fly (low-to-high)': 'cable_fly',
  'Dumbbell Lateral Raise': 'lateral_raise',
  'Barbell/EZ-Bar Curl': 'ez_bar_curl',
  'Incline Dumbbell Curl': 'incline_db_curl',
  'Pull-Ups (or Lat Pulldown)': 'pullups',
  'Barbell Bent-Over Row': 'bent_barbell_row',
  'Seated Cable Row': 'seated_cable_row',
  'Face Pull': 'face_pull',
  'Overhead Rope Tricep Extension': 'overhead_tri_ext',
  'Cable Rope Pushdown': 'cable_pushdown',
  'Barbell Back Squat': 'barbell_squat',
  'Squat': 'barbell_squat',
  'Romanian Deadlift': 'romanian_deadlift',
  'Leg Press': 'leg_press',
  'Bulgarian Split Squat': 'split_squat',
  'Seated/Lying Leg Curl': 'leg_curl',
  'Leg Curl': 'leg_curl',
  'Standing Calf Raise': 'calf_raise',
  'Calf Raise': 'calf_raise',
  'Hanging Leg Raise': 'hanging_leg_raise',
  'Cable Woodchopper': 'cable_woodchop',
  'Plank': 'plank',
  'Cable Crunch': 'cable_crunch',
  'Russian Twist': 'russian_twist',
  'Dead Bug': 'dead_bug'
};

function getExerciseMediaSlug(name) {
  if (WORKOUT_MEDIA_SLUGS[name]) return WORKOUT_MEDIA_SLUGS[name];
  const low = (name || '').toLowerCase();
  if (low.includes('bench')) return 'bench_press';
  if (low.includes('incline') && low.includes('curl')) return 'incline_db_curl';
  if (low.includes('incline')) return 'incline_db_press';
  if (low.includes('fly')) return 'cable_fly';
  if (low.includes('lateral')) return 'lateral_raise';
  if (low.includes('curl') && low.includes('leg')) return 'leg_curl';
  if (low.includes('hammer')) return 'hammer_curl';
  if (low.includes('preacher')) return 'preacher_curl';
  if (low.includes('t-bar') || low.includes('tbar')) return 't_bar_row';
  if (low.includes('curl')) return 'ez_bar_curl';
  if (low.includes('pull-up') || low.includes('pulldown')) return 'pullups';
  if (low.includes('cable row') || low.includes('seated row')) return 'seated_cable_row';
  if (low.includes('row')) return 'bent_barbell_row';
  if (low.includes('face pull')) return 'face_pull';
  if (low.includes('overhead') || low.includes('tricep ext')) return 'overhead_tri_ext';
  if (low.includes('pushdown')) return 'cable_pushdown';
  if (low.includes('split squat')) return 'split_squat';
  if (low.includes('squat')) return 'barbell_squat';
  if (low.includes('deadlift') || low.includes('rdl')) return 'romanian_deadlift';
  if (low.includes('leg press')) return 'leg_press';
  if (low.includes('calf')) return 'calf_raise';
  if (low.includes('leg raise')) return 'hanging_leg_raise';
  if (low.includes('woodchop')) return 'cable_woodchop';
  if (low.includes('plank')) return 'plank';
  if (low.includes('crunch')) return 'cable_crunch';
  if (low.includes('twist')) return 'russian_twist';
  if (low.includes('dead bug')) return 'dead_bug';
  return 'bench_press';
}

function getWorkoutAnimSVG(name, size, explicitSlug) {
  const slug = explicitSlug || getExerciseMediaSlug(name);
  const p0 = `assets/exercises/${slug}_0.jpg`;
  const p1 = `assets/exercises/${slug}_1.jpg`;
  const inlineMap = (typeof window !== 'undefined' && window._INLINE_EX_FRAMES) ? window._INLINE_EX_FRAMES : null;
  const f0 = (inlineMap && inlineMap[p0]) ? inlineMap[p0] : p0;
  const f1 = (inlineMap && inlineMap[p1]) ? inlineMap[p1] : p1;
  const isLarge = (size || 84) > 120;
  const isMini = (size || 84) <= 64;
  return `
    <div class="wk-photo-anim ${isLarge ? 'is-large' : ''} ${isMini ? 'is-mini' : ''}">
      <img class="wk-frame wk-frame-0" src="${f0}" alt="${name} start position" loading="lazy">
      <img class="wk-frame wk-frame-1" src="${f1}" alt="${name} peak position" loading="lazy">
      <div class="wk-phase-bar"><span class="wk-phase-dot"></span></div>
    </div>
  `;
}
