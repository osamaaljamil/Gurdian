// ===== STATE =====
// State now lives in IndexedDB (via js/idb.js) instead of localStorage, because
// the service worker needs to write to it directly when you tap Done/Skipped
// on a notification while the app itself is closed.
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

function defaultState() {
  return {
    points: 0, logs: [], health: [], workoutNotes: [],
    thesis: [], notified: {}, semesterHistory: [], exerciseLog: [],
    sessions: deepClone(WORKOUT_SESSION_TEMPLATES),
    workoutTemplateVersion: WORKOUT_TEMPLATE_VERSION,
    workoutHistory: [], meals: [], progressLog: [], cardioLog: [],
    nutritionTargets: { calories: 2200, protein: 160, carbs: 220, fat: 70 },
    weightGoal: { start: null, goal: null },
    semesterConfig: null, // overrides SEMESTER default when set
    gpaTarget: null,      // overrides GOALS.targetGpa default when set
    courseGrades: {},     // { courseKey: 'B+' } as grades are actually confirmed
    lastRolloverDate: todayKey()
  };
}

function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

function effectiveSemester() { return state.semesterConfig || SEMESTER; }
function effectiveGpaTarget() { return state.gpaTarget || GOALS.targetGpa; }

let state = defaultState();
let stateReady = initState();

async function initState() {
  // one-time migration from the old localStorage version, if present
  const existing = await idbGet('gr_state');
  if (existing) {
    if (!existing.exerciseLog) existing.exerciseLog = [];
    if (!existing.sessions) existing.sessions = deepClone(WORKOUT_SESSION_TEMPLATES);
    if (existing.workoutTemplateVersion !== WORKOUT_TEMPLATE_VERSION) {
      const fresh = deepClone(WORKOUT_SESSION_TEMPLATES);
      Object.keys(fresh).forEach(sessionName => {
        const old = existing.sessions[sessionName];
        if (!old) return;
        fresh[sessionName].exercises.forEach(ex => {
          const match = old.exercises.find(e => e.name === ex.name);
          if (match && match.weight) ex.weight = match.weight;
        });
      });
      existing.sessions = fresh;
      existing.workoutTemplateVersion = WORKOUT_TEMPLATE_VERSION;
    }
    if (!existing.workoutHistory) existing.workoutHistory = [];
    if (!existing.meals) existing.meals = [];
    if (!existing.progressLog) existing.progressLog = [];
    if (!existing.nutritionTargets) existing.nutritionTargets = { calories: 2200, protein: 160, carbs: 220, fat: 70 };
    if (!existing.weightGoal) existing.weightGoal = { start: null, goal: null };
    if (!existing.cardioLog) existing.cardioLog = [];
    if (existing.semesterConfig === undefined) existing.semesterConfig = null;
    if (existing.gpaTarget === undefined) existing.gpaTarget = null;
    if (!existing.courseGrades) existing.courseGrades = {};
    state = existing;
    return;
  }
  const legacy = localStorage.getItem('gr_points');
  if (legacy !== null) {
    state = {
      points: parseInt(legacy || '0', 10),
      logs: JSON.parse(localStorage.getItem('gr_logs') || '[]'),
      health: JSON.parse(localStorage.getItem('gr_health') || '[]'),
      workoutNotes: JSON.parse(localStorage.getItem('gr_workoutNotes') || '[]'),
      thesis: JSON.parse(localStorage.getItem('gr_thesis') || '[]'),
      notified: JSON.parse(localStorage.getItem('gr_notified') || '{}'),
      semesterHistory: JSON.parse(localStorage.getItem('gr_semesterHistory') || '[]')
    };
    await idbSet('gr_state', state);
  }
}

async function saveState() {
  await idbSet('gr_state', state);
}

// re-pulls the latest state from IndexedDB (used after the SW logs a task
// while the app was closed, so the UI reflects it once reopened)
async function refreshStateFromDB() {
  const fresh = await idbGet('gr_state');
  if (fresh) state = fresh;
}

function todayKey(d = new Date()) {
  return d.toISOString().slice(0,10);
}

function taskId(dayName, task) {
  return `${dayName}_${task.start}_${task.subject}_${task.label || ''}`;
}

// ===== RANK LOGIC =====
function currentTierIndex(points) {
  let idx = 0;
  for (let i = 0; i < TIERS.length; i++) {
    if (points >= TIERS[i].threshold) idx = i; else break;
  }
  return idx;
}

function nextTier(idx) {
  return idx < TIERS.length - 1 ? TIERS[idx + 1] : null;
}

// ===== LOGGING =====

// If a routine task is left completely unmarked past midnight, it was silently
// costing nothing — ignoring a task and explicitly skipping it should not be
// different outcomes. This walks every day between the last time the app was
// opened and today, and for any task with no log entry that day, logs it as
// skipped with the same point penalty a manual skip would apply.
// First-ever run only looks back to yesterday, so days before this existed
// aren't retroactively penalized.
async function catchUpMissedTasks() {
  const today = todayKey();
  let cursor;
  if (state.lastRolloverDate) {
    cursor = new Date(state.lastRolloverDate);
    cursor.setDate(cursor.getDate() + 1);
  } else {
    cursor = new Date();
    cursor.setDate(cursor.getDate() - 1);
  }

  while (todayKey(cursor) < today) {
    const dateKey = todayKey(cursor);
    const dayName = DAYS[cursor.getDay()];
    (ROUTINE[dayName] || []).forEach(task => {
      if (task.priority === 'unscored') return;
      const id = taskId(dayName, task) + '_' + dateKey;
      if (state.logs.find(l => l.id === id)) return;
      const weight = PRIORITY[task.priority];
      state.points = Math.max(0, state.points + weight.skip);
      state.logs.push({
        id, day: dayName, date: dateKey, subject: task.subject,
        label: task.label || SUBJECTS[task.subject].name,
        priority: task.priority, status: 'skipped', delta: weight.skip,
        ts: Date.now(), reason: 'Not marked'
      });
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  state.lastRolloverDate = today;
  await saveState();
}

async function logTask(dayName, task, status, reason) {
  const id = taskId(dayName, task) + '_' + todayKey();
  // prevent double logging same occurrence same day
  if (state.logs.find(l => l.id === id)) return null;

  const weight = PRIORITY[task.priority];
  const delta = status === 'done' ? weight.done : weight.skip;
  state.points = Math.max(0, state.points + delta);

  const entry = {
    id, day: dayName, date: todayKey(), subject: task.subject,
    label: task.label || SUBJECTS[task.subject].name,
    priority: task.priority, status, delta, ts: Date.now(),
    reason: reason || null
  };
  state.logs.push(entry);
  await saveState();
  return entry;
}

// Flips an already-logged entry between done/skipped, correcting mis-taps.
// Reverses the old point delta and applies the correct one for the new status.
async function toggleLogStatus(logId) {
  const entry = state.logs.find(l => l.id === logId);
  if (!entry) return null;
  state.points = Math.max(0, state.points - entry.delta);
  entry.status = entry.status === 'done' ? 'skipped' : 'done';
  const weight = PRIORITY[entry.priority] || PRIORITY.unscored;
  entry.delta = entry.status === 'done' ? weight.done : weight.skip;
  if (entry.status === 'done') entry.reason = null; // reason no longer applies once flipped to done
  state.points = Math.max(0, state.points + entry.delta);
  await saveState();
  return entry;
}

// Counts consecutive most-recent skips for a given subject (stops at the
// first 'done' found going backwards). Used to escalate tone on a real pattern.
function subjectSkipStreak(subject) {
  const relevant = state.logs
    .filter(l => l.subject === subject && l.priority !== 'unscored')
    .slice().sort((a,b) => a.ts - b.ts);
  let streak = 0;
  for (let i = relevant.length - 1; i >= 0; i--) {
    if (relevant[i].status === 'skipped') streak++; else break;
  }
  return streak;
}

function messageFor(entry) {
  const name = entry.label;
  if (entry.priority === 'unscored') {
    return status_neutral(name, entry.status);
  }
  if (entry.status === 'done') {
    const lines = [
      `${name} logged. That's another block toward ${effectiveGpaTarget()}.`,
      `Done. ${name} doesn't slip through this time.`,
      `Locked in — ${name} complete. Keep this exact pace and the target holds.`,
      `${name}, handled. This is what a 3.538 semester actually looks like — one slot at a time.`,
      `Good. ${name} is off the board. Don't let this turn into a reason to relax the next one.`,
      `${name} done on schedule. Small, boring, consistent — exactly what gets you to the MSc applications in shape.`,
      `That's ${name} closed out. The version of you that hits 3.538 does this every single time, not most times.`,
      `${name} — checked off before it could become an excuse tomorrow.`,
      `Another one banked. ${name} done means one less thing standing between you and the target.`,
      `${name} complete. This is the unglamorous part nobody sees — and the part that actually moves the number.`
    ];
    return lines[Math.floor(Math.random()*lines.length)];
  } else {
    const streak = subjectSkipStreak(entry.subject);
    if (streak >= 3) {
      const escalated = [
        `${name} skipped again — that's ${streak} in a row now. This isn't a bad day anymore, it's a pattern.`,
        `${streak} straight misses on ${name}. At this rate this subject alone could sink the whole semester target.`,
        `You've skipped ${name} ${streak} times running. Something about this specific slot isn't working — fix the slot, not just today.`
      ];
      return escalated[Math.floor(Math.random()*escalated.length)];
    }
    const lines = [
      `${name} skipped. That's ground you now have to make up somewhere else before finals.`,
      `You didn't do ${name}. The ${effectiveGpaTarget()} target just got harder to hit.`,
      `Missed: ${name}. This is exactly the kind of gap that costs a full grade band later.`,
      `${name} didn't happen. Every skip like this is a quiet trade against the CGPA you're trying to build.`,
      `Skipped. Be honest — was ${name} actually impossible right now, or just uncomfortable?`,
      `${name} gone for today. One miss is recoverable. A pattern of them is how 2.78 stays 2.78.`,
      `You let ${name} slide. The MSc abroad plan doesn't care about your excuse, only your average.`,
      `${name} skipped. Nobody's watching this slot except you — that's exactly why it's the one that matters.`,
      `Missed ${name}. The routine only works if the routine actually happens.`,
      `${name} didn't get done. Tomorrow doesn't owe you a make-up slot — today did.`
    ];
    return lines[Math.floor(Math.random()*lines.length)];
  }
}
function status_neutral(name, status) {
  return status === 'done' ? `${name} logged.` : `${name} marked as skipped today.`;
}

// ===== WEEKLY REPORT =====
function weeklyReport() {
  const since = Date.now() - 7*24*60*60*1000;
  const logs = state.logs.filter(l => l.ts >= since);
  const done = logs.filter(l => l.status === 'done').length;
  const skipped = logs.filter(l => l.status === 'skipped').length;
  const total = done + skipped;
  const pct = total ? Math.round((done/total)*100) : 0;

  let verdict;
  if (total === 0) {
    const lines = [
      'No sessions logged this week. The routine only works if you actually log it.',
      'Nothing recorded this week. Silence in the log usually means silence in the actual work too.',
      'Zero entries this week. Either you did nothing, or you did things and didn\'t log them — both are a problem you can fix starting now.'
    ];
    verdict = lines[Math.floor(Math.random()*lines.length)];
  } else if (pct >= 85) {
    const lines = [
      `${pct}% completion. This is the pace that actually gets you to ${effectiveGpaTarget()}. Don't loosen up now.`,
      `${pct}% this week. This is what discipline actually looks like on paper — repeat it.`,
      `${pct}% completion. If every week looked like this one, the 2.78 to 3.0 climb is a formality, not a fight.`
    ];
    verdict = lines[Math.floor(Math.random()*lines.length)];
  } else if (pct >= 60) {
    const lines = [
      `${pct}% completion. Workable, but the gaps are exactly where the GPA target slips. Tighten it up.`,
      `${pct}% this week. Not a disaster, not good enough either — you know exactly which slots you let go.`,
      `${pct}% completion. This is the "coasting" zone. It feels fine week to week and quietly kills a semester.`
    ];
    verdict = lines[Math.floor(Math.random()*lines.length)];
  } else {
    const lines = [
      `${pct}% completion. At this rate the ${effectiveGpaTarget()} target is at real risk. Something has to change next week.`,
      `${pct}% this week. This is how a 3.538 target semester turns back into another 2.78 year.`,
      `${pct}% completion. Be honest with yourself about what actually happened this week — the routine isn't the problem.`
    ];
    verdict = lines[Math.floor(Math.random()*lines.length)];
  }
  return { done, skipped, total, pct, verdict };
}

// ===== WEEKLY CALENDAR LOG (Sun-Sat weeks, with skip-pattern feedback) =====
function weekBounds(date) {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sunday
  const start = new Date(d);
  start.setDate(d.getDate() - day);
  start.setHours(0,0,0,0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23,59,59,999);
  return { start, end };
}

function weeklyHistoryLog(numWeeks = 6) {
  const weeks = [];
  const current = weekBounds(new Date());

  for (let i = 0; i < numWeeks; i++) {
    const start = new Date(current.start);
    start.setDate(start.getDate() - 7*i);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23,59,59,999);

    const logs = state.logs.filter(l =>
      l.priority !== 'unscored' && l.ts >= start.getTime() && l.ts <= end.getTime()
    );
    if (logs.length === 0 && i > 0) continue; // skip empty past weeks, always show current week

    const done = logs.filter(l => l.status === 'done').length;
    const skipped = logs.filter(l => l.status === 'skipped').length;
    const total = done + skipped;
    const pct = total ? Math.round((done/total)*100) : 0;

    const skipCounts = {};
    logs.filter(l => l.status === 'skipped').forEach(l => {
      skipCounts[l.subject] = (skipCounts[l.subject] || 0) + 1;
    });
    let mostSkippedSubject = null, mostSkippedCount = 0;
    Object.entries(skipCounts).forEach(([subj, count]) => {
      if (count > mostSkippedCount) { mostSkippedSubject = subj; mostSkippedCount = count; }
    });

    weeks.push({
      weekIndex: i, start, end, done, skipped, total, pct,
      mostSkippedSubject, mostSkippedCount, logs,
      label: `${start.toLocaleDateString(undefined,{month:'short',day:'numeric'})} – ${end.toLocaleDateString(undefined,{month:'short',day:'numeric'})}`
    });
  }
  return weeks;
}

function weekPatternFeedback(week, allWeeks) {
  if (week.total === 0) return 'No sessions logged this week.';
  if (!week.mostSkippedSubject) return 'Clean week — no repeated skip pattern stands out.';

  const subjName = SUBJECTS[week.mostSkippedSubject] ? SUBJECTS[week.mostSkippedSubject].name : week.mostSkippedSubject;
  const repeatWeeks = allWeeks.filter(w => w.weekIndex > week.weekIndex && w.mostSkippedSubject === week.mostSkippedSubject).length;

  if (repeatWeeks >= 1) {
    return `${subjName} is your most-skipped subject again — that's ${repeatWeeks + 1} weeks running now. This isn't bad luck anymore, it's the slot itself. Worth moving the time or changing the approach.`;
  }
  if (week.mostSkippedCount >= 3) {
    return `${subjName} took the brunt this week — skipped ${week.mostSkippedCount} times. Watch if this repeats next week before assuming it's a one-off.`;
  }
  return `${subjName} was skipped ${week.mostSkippedCount}x this week — noted, not yet a pattern.`;
}

// ===== SEMESTER COUNTDOWN =====
function daysUntil(dateStr) {
  const target = new Date(dateStr + 'T00:00:00');
  const now = new Date();
  const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - nowMidnight) / (1000*60*60*24));
}

function semesterCountdown() {
  const sem = effectiveSemester();
  const daysToStart = daysUntil(sem.finalStart);
  const daysToEnd = daysUntil(sem.finalEnd);

  // during the exam window itself
  if (daysToStart <= 0 && daysToEnd >= 0) {
    return {
      phase: 'in_finals',
      days: daysToEnd,
      label: `${sem.name} finals — in progress`,
      message: pick([
        `You're inside the exam window right now. Every remaining paper still counts toward ${effectiveGpaTarget()}.`,
        `Finals are live. This is the only period where the whole semester's work actually gets converted into a grade.`,
        `No more prep time left — only execution time. Whatever you built these past weeks, this is where it's cashed in.`
      ])
    };
  }

  if (daysToStart < 0) {
    return {
      phase: 'done',
      days: 0,
      label: `${sem.name} finals — completed`,
      message: 'This semester\'s final window has passed. Time to log results and start the next cycle.'
    };
  }

  const d = daysToStart;
  let tier, message;
  if (d > 45) {
    tier = 'far';
    message = pick([
      `${d} days to ${sem.name} finals. Plenty of runway left — this is exactly when consistent habits are cheapest to build.`,
      `${d} days out. Nobody feels urgency this far from finals, which is exactly why the students who start now pull ahead quietly.`,
      `${d} days until finals start. What you log this week barely feels like it matters — it's actually when it matters most.`
    ]);
  } else if (d > 21) {
    tier = 'mid';
    message = pick([
      `${d} days to finals. The gap between a 3.0 semester and a 3.538 one is being decided right now, not during exam week.`,
      `${d} days left. This is the stretch where skipped sessions start compounding into real point loss on your target.`,
      `${d} days to go. Enough time to fix a bad pattern — not enough time to pretend one doesn't exist.`
    ]);
  } else if (d > 7) {
    tier = 'close';
    message = pick([
      `${d} days to finals. This is crunch range — every missed slot now has almost no time left to be made up.`,
      `${d} days left before ${sem.name} finals. The ${effectiveGpaTarget()} target is won or lost mostly in this window.`,
      `${d} days out. If the routine has been loose, tighten it now — there isn't a "next week" to fix it in anymore.`
    ]);
  } else {
    tier = 'imminent';
    message = pick([
      `${d} days to finals. Whatever state your prep is in right now is close to the state it'll be in walking into the exam.`,
      `${d} days left. This is not the time to start new material — it's the time to sharpen what you already have.`,
      `${d} days to go. Protect sleep and focus over cramming volume — panic study rarely beats calm review this close in.`
    ]);
  }
  return { phase: tier, days: d, label: `days to ${sem.name} finals`, message };
}

function pick(arr) { return arr[Math.floor(Math.random()*arr.length)]; }

// ===== WORKOUT TRACKER =====
async function addExercise(name, sets, reps, weight) {
  if (!name || !name.trim()) return null;
  const entry = {
    id: 'ex_' + Date.now() + '_' + Math.random().toString(36).slice(2,7),
    date: todayKey(),
    ts: Date.now(),
    name: name.trim(),
    sets: sets ? parseInt(sets, 10) : null,
    reps: reps ? parseInt(reps, 10) : null,
    weight: weight ? parseFloat(weight) : null
  };
  state.exerciseLog.push(entry);
  await saveState();
  return entry;
}

async function removeExercise(id) {
  state.exerciseLog = state.exerciseLog.filter(e => e.id !== id);
  await saveState();
}

function workoutStats() {
  const since7 = Date.now() - 7*24*60*60*1000;
  const daysWithSession = new Set(
    state.exerciseLog.filter(e => e.ts >= since7).map(e => e.date)
  );
  // workout streak: consecutive days (including today) with at least one exercise logged
  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const d = new Date(); d.setDate(d.getDate()-i);
    const key = todayKey(d);
    const hasEntry = state.exerciseLog.some(e => e.date === key);
    if (!hasEntry) { if (i===0) continue; else break; }
    streak++;
  }
  return { sessionsThisWeek: daysWithSession.size, streak };
}

// ===== WORKOUT SESSION TRACKER (Push/Pull) =====

// Fixes the "old checkmarks carried over" bug: a session's ticks now belong
// to a specific date. Opening it on a new day auto-clears them.
function ensureSessionFreshForToday(sessionName) {
  const s = state.sessions[sessionName];
  if (!s) return;
  const today = todayKey();
  if (s.activeDate !== today) {
    s.exercises.forEach(e => e.done = false);
    s.activeDate = today;
  }
}
function isSessionLoggedToday(sessionName) {
  return state.workoutHistory.some(h => h.session === sessionName && h.date === todayKey());
}
function todaysSessionName() {
  const dayName = DAYS[new Date().getDay()];
  return DAY_SESSION_MAP[dayName] || null;
}

// ===== CALENDAR (day-by-day completion) =====
function dayCompletionStats(dateKey) {
  const logs = state.logs.filter(l => l.date === dateKey && l.priority !== 'unscored');
  const done = logs.filter(l => l.status === 'done').length;
  const skipped = logs.filter(l => l.status === 'skipped').length;
  const total = done + skipped;
  const pct = total ? Math.round((done/total)*100) : null;
  const workoutLogged = state.workoutHistory.some(h => h.date === dateKey) || state.cardioLog.some(c => c.date === dateKey);
  return { date: dateKey, done, skipped, total, pct, workoutLogged, logs };
}
function monthCalendarData(year, month) {
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month+1, 0).getDate();
  const startWeekday = firstDay.getDay();
  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  const now = new Date();
  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(year, month, d);
    const key = todayKey(dateObj);
    cells.push({ day: d, dateKey: key, weekday: dateObj.getDay(), stats: dayCompletionStats(key), isFuture: dateObj > now });
  }
  return cells;
}
async function updateExerciseField(sessionName, index, field, value) {
  const ex = state.sessions[sessionName].exercises[index];
  if (!ex) return;
  ex[field] = field === 'sets' ? (parseInt(value,10) || 0) : field === 'done' ? !!value : value;
  await saveState();
}

async function addExerciseToSession(sessionName, name, sets, reps) {
  if (!name || !name.trim()) return null;
  const entry = { name: name.trim(), sets: parseInt(sets,10) || 3, reps: (reps||'8–12').trim(), weight: '', done: false };
  state.sessions[sessionName].exercises.push(entry);
  await saveState();
  return entry;
}

async function removeExerciseFromSession(sessionName, index) {
  state.sessions[sessionName].exercises.splice(index, 1);
  await saveState();
}

async function logWorkoutSession(sessionName) {
  const exercises = state.sessions[sessionName].exercises;
  const entry = {
    id: 'wh_' + Date.now(), ts: Date.now(), date: todayKey(),
    session: sessionName, completed: exercises.filter(e => e.done).length, total: exercises.length,
    calories: state.sessions[sessionName].approxCalories || null,
    exercises: deepClone(exercises) // snapshot for progressive-overload suggestions
  };
  state.workoutHistory.push(entry);
  await saveState();
  return entry;
}

// Looks at the most recent logged occurrence of this exact session and
// suggests a next weight for the named exercise: nudge up if it was
// completed last time, repeat the same weight if it wasn't.
function exerciseSuggestion(sessionName, exerciseName) {
  const past = state.workoutHistory
    .filter(h => h.session === sessionName && h.exercises)
    .slice().reverse();
  for (const h of past) {
    const match = h.exercises.find(e => e.name === exerciseName);
    if (!match) continue;
    const w = parseFloat(match.weight);
    if (isNaN(w) || w <= 0) return null;
    if (match.done) {
      return `Last: ${match.weight}kg ✓ — try ${(w + 2.5).toFixed(1)}kg`;
    }
    return `Last: ${match.weight}kg — repeat this weight`;
  }
  return null;
}

function workoutSessionMessage(sessionName, completed, total, calories) {
  const calText = calories ? ` ~${calories} kcal.` : '';
  const ratio = total ? completed/total : 0;
  let lines;
  if (ratio === 1) {
    lines = [
      `${sessionName} fully complete — ${completed}/${total} exercises.${calText} That's the whole session, no shortcuts.`,
      `Every exercise in ${sessionName} done.${calText} This is what consistency actually looks like on paper.`,
      `${sessionName}: ${completed}/${total} complete.${calText} Full session, logged, no half-measures.`
    ];
  } else if (ratio >= 0.5) {
    lines = [
      `${sessionName} logged — ${completed}/${total} exercises.${calText} More than half, but you know which ones you skipped.`,
      `${completed}/${total} on ${sessionName}.${calText} A real session, just not the full one — worth finishing next time.`
    ];
  } else {
    lines = [
      `${sessionName} logged — only ${completed}/${total} exercises done.${calText} Something cut the session short. Worth noticing what.`,
      `${completed}/${total} on ${sessionName}.${calText} Better than skipping entirely, but this isn't the standard to repeat.`
    ];
  }
  return lines[Math.floor(Math.random()*lines.length)];
}
async function addCardioEntry(activityName, minutes) {
  const activity = CARDIO_ACTIVITIES.find(a => a.name === activityName);
  if (!activity || !minutes || minutes <= 0) return null;
  const entry = {
    id: 'cd_' + Date.now(), ts: Date.now(), date: todayKey(),
    activity: activity.name,
    minutes: parseInt(minutes, 10),
    calories: Math.round(activity.calsPerMin * parseInt(minutes, 10))
  };
  state.cardioLog.push(entry);
  await saveState();
  return entry;
}

async function removeCardioEntry(id) {
  state.cardioLog = state.cardioLog.filter(c => c.id !== id);
  await saveState();
}

async function clearSessionCompletion(sessionName) {
  state.sessions[sessionName].exercises.forEach(e => e.done = false);
  await saveState();
}

async function removeWorkoutHistoryEntry(id) {
  state.workoutHistory = state.workoutHistory.filter(h => h.id !== id);
  await saveState();
}

// ===== NUTRITION TRACKER =====
async function addMeal(name, calories, protein, carbs, fat) {
  if (!name || !name.trim()) return null;
  const entry = {
    id: 'meal_' + Date.now(), ts: Date.now(), date: todayKey(),
    name: name.trim(),
    calories: parseInt(calories,10) || 0,
    protein: parseInt(protein,10) || 0,
    carbs: parseInt(carbs,10) || 0,
    fat: parseInt(fat,10) || 0
  };
  state.meals.push(entry);
  await saveState();
  return entry;
}

async function removeMeal(id) {
  state.meals = state.meals.filter(m => m.id !== id);
  await saveState();
}

function todaysMealTotals() {
  const today = todayKey();
  const meals = state.meals.filter(m => m.date === today);
  return meals.reduce((acc, m) => {
    acc.calories += m.calories; acc.protein += m.protein; acc.carbs += m.carbs; acc.fat += m.fat;
    return acc;
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
}

// last 7 days (oldest first) of total calorie intake, for the weekly trend chart
function weeklyCalorieTotals() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = todayKey(d);
    const total = state.meals.filter(m => m.date === key).reduce((sum,m) => sum + m.calories, 0);
    days.push({ date: key, label: d.toLocaleDateString(undefined,{weekday:'short'}), calories: total });
  }
  return days;
}

async function setNutritionTargets(calories, protein, carbs, fat) {
  state.nutritionTargets = {
    calories: parseInt(calories,10) || 0, protein: parseInt(protein,10) || 0,
    carbs: parseInt(carbs,10) || 0, fat: parseInt(fat,10) || 0
  };
  await saveState();
}

// ===== PROGRESS LOG (weight / waist / chest) =====
async function addProgressEntry(date, weight, waist, chest, note) {
  const entry = {
    id: 'pg_' + Date.now(), ts: Date.now(),
    date: date || todayKey(),
    weight: weight ? parseFloat(weight) : null,
    waist: waist ? parseFloat(waist) : null,
    chest: chest ? parseFloat(chest) : null,
    note: (note||'').trim()
  };
  state.progressLog.push(entry);
  state.progressLog.sort((a,b) => a.date.localeCompare(b.date));
  if (state.weightGoal.start === null && entry.weight) state.weightGoal.start = entry.weight;
  await saveState();
  return entry;
}

async function removeProgressEntry(id) {
  state.progressLog = state.progressLog.filter(p => p.id !== id);
  await saveState();
}

async function setWeightGoal(goal) {
  state.weightGoal.goal = goal ? parseFloat(goal) : null;
  await saveState();
}

function weightGoalProgress() {
  const { start, goal } = state.weightGoal;
  const withWeight = state.progressLog.filter(p => p.weight !== null);
  const current = withWeight.length ? withWeight[withWeight.length-1].weight : start;
  if (!start || !goal || !current) return { pct: 0, current, start, goal };
  const total = Math.max(0.1, start - goal);
  const achieved = Math.max(0, start - current);
  const pct = Math.max(0, Math.min(100, Math.round((achieved/total)*100)));
  return { pct, current, start, goal };
}

// ===== HEALTH CHECK (workout/nutrition consistency, separate from the routine task) =====
function daysSinceLastWorkout() {
  const allTs = [
    ...state.workoutHistory.map(h => h.ts),
    ...state.cardioLog.map(c => c.ts)
  ];
  if (!allTs.length) return null; // never logged anything
  const mostRecent = Math.max(...allTs);
  return Math.floor((Date.now() - mostRecent) / (1000*60*60*24));
}

function mealsLoggedToday() {
  return state.meals.some(m => m.date === todayKey());
}

function daysSinceLastMeal() {
  if (!state.meals.length) return null;
  const mostRecentDate = state.meals.reduce((latest, m) => m.date > latest ? m.date : latest, state.meals[0].date);
  const diffMs = new Date(todayKey()+'T00:00:00') - new Date(mostRecentDate+'T00:00:00');
  return Math.floor(diffMs / (1000*60*60*24));
}

function healthCheck() {
  const workoutGapDays = daysSinceLastWorkout();
  const mealGapDays = daysSinceLastMeal();
  const issues = [];

  if (workoutGapDays === null) {
    issues.push({ type: 'workout', text: "No workout session logged yet. The Sessions tab is sitting empty — that's the actual gap, not just a bad week." });
  } else if (workoutGapDays >= 5) {
    issues.push({ type: 'workout', text: `${workoutGapDays} days since your last logged workout. This isn't a slow week anymore — this is the routine breaking down.` });
  } else if (workoutGapDays >= 3) {
    issues.push({ type: 'workout', text: `${workoutGapDays} days since your last logged workout. Worth getting back in before this becomes the new normal.` });
  }

  if (mealGapDays === null) {
    issues.push({ type: 'nutrition', text: "No meals logged at all yet. You can't see your own pattern until you start tracking it." });
  } else if (mealGapDays >= 3) {
    issues.push({ type: 'nutrition', text: `${mealGapDays} days since you last logged a meal. Untracked eating is how a cut or a bulk quietly turns into neither.` });
  } else if (mealGapDays >= 1) {
    issues.push({ type: 'nutrition', text: `Nothing logged today yet. Doesn't need to be perfect — just log what you actually ate.` });
  }

  return issues;
}

// ===== MATERIALS (subject PDFs) =====
// Stored under a separate IndexedDB key from the main state, since PDFs can
// be large and the main state gets rewritten on every routine tap/log.
async function loadMaterials() {
  const m = await idbGet('gr_materials');
  return m || {};
}
async function saveMaterials(materials) {
  await idbSet('gr_materials', materials);
}
function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
async function addMaterial(courseKey, file) {
  const materials = await loadMaterials();
  if (!materials[courseKey]) materials[courseKey] = [];
  const data = await fileToDataUrl(file);
  const entry = { id: 'mat_' + Date.now(), name: file.name, size: file.size, data, addedTs: Date.now() };
  materials[courseKey].push(entry);
  await saveMaterials(materials);
  return entry;
}
async function removeMaterial(courseKey, id) {
  const materials = await loadMaterials();
  materials[courseKey] = (materials[courseKey] || []).filter(f => f.id !== id);
  await saveMaterials(materials);
}

// ===== BACKUP / RESTORE =====
function exportBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `guardian-backup-${todayKey()}.json`; a.click();
  URL.revokeObjectURL(url);
}

async function importBackup(jsonText) {
  const parsed = JSON.parse(jsonText);
  // basic sanity check before overwriting
  if (typeof parsed !== 'object' || parsed === null) throw new Error('Invalid backup file');
  state = parsed;
  await saveState();
}

async function setPointsManually(value) {
  state.points = Math.max(0, parseInt(value, 10) || 0);
  await saveState();
}

// ===== SETTINGS =====
async function setSemesterConfig(name, finalStart, finalEnd) {
  if (!name || !finalStart || !finalEnd) return;
  state.semesterConfig = { name: name.trim(), finalStart, finalEnd };
  await saveState();
}

async function resetSemesterConfig() {
  state.semesterConfig = null;
  await saveState();
}

async function setGpaTarget(value) {
  const v = parseFloat(value);
  state.gpaTarget = (v && v > 0) ? v : null;
  await saveState();
}

async function resetAllData() {
  state = defaultState();
  await saveState();
}

// ===== CGPA TRACKER =====
function gradeLetterToGP(letter) {
  const g = GRADE_SCALE.find(x => x.letter === letter);
  return g ? g.gp : null;
}

async function setCourseGrade(courseKey, letter) {
  state.courseGrades[courseKey] = letter || null;
  await saveState();
}

function cgpaProjection() {
  let totalCredits = 0, projectedQP = 0, confirmedCredits = 0, confirmedQP = 0;
  SEMESTER_COURSES.forEach(c => {
    const actualLetter = state.courseGrades[c.key];
    const targetGP = gradeLetterToGP(c.targetLetter);
    const actualGP = actualLetter ? gradeLetterToGP(actualLetter) : null;
    const gpUsed = actualGP !== null ? actualGP : targetGP;
    totalCredits += c.credits;
    projectedQP += gpUsed * c.credits;
    if (actualGP !== null) { confirmedCredits += c.credits; confirmedQP += actualGP * c.credits; }
  });
  return {
    projectedGpa: totalCredits ? +(projectedQP/totalCredits).toFixed(3) : 0,
    confirmedGpa: confirmedCredits ? +(confirmedQP/confirmedCredits).toFixed(3) : null,
    confirmedCredits, totalCredits
  };
}

async function startNewSemester() {
  const idx = currentTierIndex(state.points);
  const newIdx = Math.max(0, idx - 5);
  state.semesterHistory.push({ date: todayKey(), endedAtTier: TIERS[idx].name, endPoints: state.points });
  state.points = TIERS[newIdx].threshold;
  await saveState();
  return TIERS[newIdx];
}

// ===== NOTIFICATIONS =====
async function requestNotifPermission() {
  if (!('Notification' in window)) return 'unsupported';
  const perm = await Notification.requestPermission();
  return perm;
}

async function fireNotification(title, body, opts = {}) {
  if (!('serviceWorker' in navigator)) return;
  const reg = await navigator.serviceWorker.ready;
  reg.showNotification(title, {
    body,
    icon: 'icons/icon-192.png',
    badge: 'icons/icon-192.png',
    tag: opts.tag || title,
    data: opts.data || {},
    actions: opts.actions || [],
    requireInteraction: true,
    vibrate: [200, 100, 200],
    renotify: true
  });
}

async function checkRoutineNotifications() {
  const now = new Date();
  const dayName = DAYS[now.getDay()];
  const tasks = ROUTINE[dayName] || [];
  const dateKey = todayKey();
  if (!state.notified[dateKey] || Array.isArray(state.notified[dateKey])) {
    state.notified[dateKey] = { start: [], end: [] };
  }

  const nowMin = now.getHours()*60 + now.getMinutes();
  let changed = false;

  function toMin(t) {
    const [h,m] = t.split(':').map(Number);
    return h*60+m;
  }

  for (const task of tasks) {
    const id = taskId(dayName, task);
    const name = task.label || SUBJECTS[task.subject].name;
    const startMin = toMin(task.start);
    const endMin = toMin(task.end);

    // START reminder — fires any time from the exact minute up to 4 minutes late,
    // so a throttled background timer doesn't cause a silently missed notification
    if (nowMin >= startMin && nowMin <= startMin + 4 && !state.notified[dateKey].start.includes(id)) {
      fireNotification('Start now', `Remember to work on your ${name}.`, {
        tag: 'start_' + id
      });
      state.notified[dateKey].start.push(id);
      changed = true;
    }

    // END reminder — same widened window, actionable Done/Skipped buttons
    if (nowMin >= endMin && nowMin <= endMin + 4 && !state.notified[dateKey].end.includes(id)) {
      fireNotification('Time\'s up', `${name} — did you get it done?`, {
        tag: 'end_' + id,
        data: { day: dayName, taskId: id, name, priority: task.priority, subject: task.subject, label: task.label || null, date: dateKey },
        actions: [
          { action: 'done', title: '✓ Done' },
          { action: 'skipped', title: '✕ Skipped' }
        ]
      });
      state.notified[dateKey].end.push(id);
      changed = true;
    }
  }
  if (changed) await saveState();
}

// re-check immediately whenever the tab becomes visible again (covers the
// gap where Android suspended the timer while the app was backgrounded)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') checkRoutineNotifications();
});

// manual test button, so notification setup can be verified independent of timing
async function sendTestNotification() {
  await fireNotification('Test notification', 'If you see this, notifications are working correctly.', { tag: 'guardian_test' });
}

// Web-only fallback: skipped entirely inside the native Android app, where
// native-bridge.js handles real OS-level scheduling instead.
function _runningNatively() {
  return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}

if (!_runningNatively()) {
  // checks every 15s while app/tab is alive; also runs once immediately on load
  setInterval(checkRoutineNotifications, 15000);
  checkRoutineNotifications();

  // register service worker (web/PWA install only)
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js');
    });
    // when the SW logs a Done/Skipped tap from a notification, sync it in
    navigator.serviceWorker.addEventListener('message', async (e) => {
      if (e.data && e.data.type === 'LOG_SYNCED') {
        await refreshStateFromDB();
        if (typeof renderHeader === 'function') renderHeader();
        if (typeof renderDashboard === 'function') renderDashboard();
      }
    });
  }
}
