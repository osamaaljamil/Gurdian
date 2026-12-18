// ===== STATE & CORE ENGINE - Guardian v2.1 (Spring 2026 · Group B2) =====
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

function defaultState() {
  return {
    points: 0, logs: [], health: [], workoutNotes: [],
    thesis: [], notified: {}, semesterHistory: [],
    sessions: deepClone(WORKOUT_SESSION_TEMPLATES),
    workoutPlanVersion: typeof WORKOUT_PLAN_VERSION !== 'undefined' ? WORKOUT_PLAN_VERSION : 27,
    workoutHistory: [], meals: [], progressLog: [], cardioLog: [], savedSparks: [],
    nutritionTargets: { calories: 2100, protein: 180, carbs: 190, fat: 60 },
    weightGoal: { start: null, goal: null },
    semesterConfig: null,
    gpaTarget: null,
    courseGrades: {},
    customRoutine: null, // null = use Spring 2026 ROUTINE default; object = user-edited routine
    attendance: {},      // { courseKey: { attended: 0, total: 0 } }
    syllabus: {},        // { courseKey: [{ id, title, done }] }
    thesisMilestones: deepClone(DEFAULT_THESIS_MILESTONES),
    mealCombos: deepClone(DEFAULT_MEAL_COMBOS)
  };
}

function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

function effectiveSemester() { return state.semesterConfig || SEMESTER; }
function effectiveGpaTarget() { return state.gpaTarget || GOALS.targetGpa; }

function getRoutineForDay(dayName) {
  const src = state.customRoutine || ROUTINE;
  return (src[dayName] || []).slice().sort((a, b) => a.start.localeCompare(b.start));
}

function getUniScheduleForDay(dayName) {
  return UNI_SCHEDULE[dayName] || [];
}

let state = defaultState();
let stateReady = initState();

async function initState() {
  const existing = await idbGet('gr_state');
  if (existing) {
    if (!existing.sessions) existing.sessions = deepClone(WORKOUT_SESSION_TEMPLATES);
    if (!existing.sessions['Leg & Abs']) existing.sessions['Leg & Abs'] = deepClone(WORKOUT_SESSION_TEMPLATES['Leg & Abs']);
    if (typeof WORKOUT_PLAN_VERSION !== 'undefined' && existing.workoutPlanVersion !== WORKOUT_PLAN_VERSION) {
      existing.sessions = deepClone(WORKOUT_SESSION_TEMPLATES);
      if (existing.nutritionTargets && existing.nutritionTargets.calories === 2200 && existing.nutritionTargets.protein === 160) {
        existing.nutritionTargets = { calories: 2100, protein: 180, carbs: 190, fat: 60 };
      }
      existing.workoutPlanVersion = WORKOUT_PLAN_VERSION;
    }
    if (!existing.workoutHistory) existing.workoutHistory = [];
    if (!existing.meals) existing.meals = [];
    if (!existing.progressLog) existing.progressLog = [];
    if (!existing.nutritionTargets) existing.nutritionTargets = { calories: 2100, protein: 180, carbs: 190, fat: 60 };
    if (!existing.weightGoal) existing.weightGoal = { start: null, goal: null };
    if (!existing.cardioLog) existing.cardioLog = [];
    if (!existing.savedSparks) existing.savedSparks = [];
    if (existing.semesterConfig === undefined) existing.semesterConfig = null;
    if (existing.gpaTarget === undefined) existing.gpaTarget = null;
    if (!existing.courseGrades) existing.courseGrades = {};
    if (existing.customRoutine === undefined) existing.customRoutine = null;
    if (!existing.attendance) existing.attendance = {};
    if (!existing.syllabus) existing.syllabus = {};
    if (!Array.isArray(existing.thesisMilestones)) existing.thesisMilestones = deepClone(DEFAULT_THESIS_MILESTONES);
    if (!Array.isArray(existing.mealCombos)) existing.mealCombos = deepClone(DEFAULT_MEAL_COMBOS);
    state = existing;
    return;
  }
  const legacy = localStorage.getItem('gr_points');
  if (legacy !== null) {
    state = Object.assign(defaultState(), {
      points: parseInt(legacy || '0', 10),
      logs: JSON.parse(localStorage.getItem('gr_logs') || '[]'),
      health: JSON.parse(localStorage.getItem('gr_health') || '[]'),
      workoutNotes: JSON.parse(localStorage.getItem('gr_workoutNotes') || '[]'),
      thesis: JSON.parse(localStorage.getItem('gr_thesis') || '[]'),
      notified: JSON.parse(localStorage.getItem('gr_notified') || '{}'),
      semesterHistory: JSON.parse(localStorage.getItem('gr_semesterHistory') || '[]')
    });
    await idbSet('gr_state', state);
  }
}

async function saveState() { await idbSet('gr_state', state); }

async function refreshStateFromDB() {
  const fresh = await idbGet('gr_state');
  if (fresh) state = fresh;
}

// Local calendar date YYYY-MM-DD
function todayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function taskId(dayName, task) {
  return `${dayName}_${task.start}_${task.subject}_${task.label || ''}`;
}

function parseMinutes(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

// ===== IN-APP ROUTINE EDITOR =====
async function rescheduleIfNative() {
  if (_runningNatively() && typeof nativeScheduleRoutine === 'function') {
    const perm = typeof nativeCheckPermission === 'function' ? await nativeCheckPermission() : 'denied';
    if (perm === 'granted') await nativeScheduleRoutine();
  }
}

async function addRoutineSlot(dayName, start, end, subject, label, priority) {
  if (!DAYS.includes(dayName) || !start || !end) return null;
  if (!state.customRoutine) state.customRoutine = deepClone(ROUTINE);
  if (!state.customRoutine[dayName]) state.customRoutine[dayName] = [];
  const slot = { start, end, subject: subject || 'cim', priority: priority || 'high' };
  if (label && label.trim()) slot.label = label.trim();
  state.customRoutine[dayName].push(slot);
  state.customRoutine[dayName].sort((a, b) => a.start.localeCompare(b.start));
  await saveState();
  await rescheduleIfNative();
  return slot;
}

async function removeRoutineSlot(dayName, index) {
  if (!state.customRoutine) state.customRoutine = deepClone(ROUTINE);
  const list = state.customRoutine[dayName];
  if (!list || index < 0 || index >= list.length) return;
  list.splice(index, 1);
  await saveState();
  await rescheduleIfNative();
}

async function resetRoutineToDefault() {
  state.customRoutine = null;
  await saveState();
  await rescheduleIfNative();
}

// ===== ATTENDANCE TRACKER (75% Margin Math) =====
function attendanceStats(courseKey, minPct = 75) {
  const rec = state.attendance[courseKey] || { attended: 0, total: 0 };
  const pct = rec.total ? Math.round((rec.attended / rec.total) * 100) : null;
  let status = 'neutral', note = 'No classes logged yet';
  if (rec.total > 0) {
    if (pct >= minPct) {
      const canMiss = Math.floor((rec.attended - (minPct / 100) * rec.total) / (minPct / 100));
      status = canMiss >= 2 ? 'safe' : 'warn';
      note = canMiss > 0 ? `Safe - can miss ${canMiss} more` : 'On the edge - attend next';
    } else {
      const mustAttend = Math.ceil(((minPct / 100) * rec.total - rec.attended) / (1 - minPct / 100));
      status = 'danger';
      note = `Below ${minPct}% - attend next ${mustAttend} straight`;
    }
  }
  return { attended: rec.attended, total: rec.total, pct, status, note };
}

async function markAttendance(courseKey, present) {
  if (!state.attendance[courseKey]) state.attendance[courseKey] = { attended: 0, total: 0 };
  state.attendance[courseKey].total += 1;
  if (present) state.attendance[courseKey].attended += 1;
  await saveState();
}

async function undoAttendance(courseKey) {
  const rec = state.attendance[courseKey];
  if (!rec || rec.total <= 0) return;
  rec.total = Math.max(0, rec.total - 1);
  if (rec.attended > rec.total) rec.attended = rec.total;
  await saveState();
}

// ===== SYLLABUS CHECKLIST =====
async function addSyllabusTopic(courseKey, title) {
  if (!title || !title.trim()) return null;
  if (!state.syllabus[courseKey]) state.syllabus[courseKey] = [];
  const item = { id: 'syl_' + Date.now() + '_' + Math.random().toString(36).slice(2,5), title: title.trim(), done: false };
  state.syllabus[courseKey].push(item);
  await saveState();
  return item;
}

async function toggleSyllabusTopic(courseKey, id) {
  const item = (state.syllabus[courseKey] || []).find(t => t.id === id);
  if (!item) return;
  item.done = !item.done;
  await saveState();
}

async function removeSyllabusTopic(courseKey, id) {
  state.syllabus[courseKey] = (state.syllabus[courseKey] || []).filter(t => t.id !== id);
  await saveState();
}

// ===== THESIS MILESTONE PIPELINE =====
async function cycleMilestoneStatus(id) {
  const m = state.thesisMilestones.find(x => x.id === id);
  if (!m) return null;
  m.status = m.status === 'todo' ? 'in_progress' : m.status === 'in_progress' ? 'done' : 'todo';
  await saveState();
  return m;
}

async function addThesisMilestone(title) {
  if (!title || !title.trim()) return null;
  const m = { id: 'ms_' + Date.now(), title: title.trim(), status: 'todo' };
  state.thesisMilestones.push(m);
  await saveState();
  return m;
}

async function removeThesisMilestone(id) {
  state.thesisMilestones = state.thesisMilestones.filter(x => x.id !== id);
  await saveState();
}

function thesisProgressPct() {
  const list = state.thesisMilestones || [];
  if (!list.length) return 0;
  const score = list.reduce((sum, m) => sum + (m.status === 'done' ? 1 : m.status === 'in_progress' ? 0.45 : 0), 0);
  return Math.round((score / list.length) * 100);
}

// ===== SAVED MEAL COMBOS =====
async function addMealCombo(name, calories, protein, carbs, fat) {
  if (!name || !name.trim()) return null;
  const combo = {
    id: 'combo_' + Date.now(),
    name: name.trim(),
    calories: parseInt(calories, 10) || 0,
    protein: parseInt(protein, 10) || 0,
    carbs: parseInt(carbs, 10) || 0,
    fat: parseInt(fat, 10) || 0
  };
  state.mealCombos.push(combo);
  await saveState();
  return combo;
}

async function removeMealCombo(id) {
  state.mealCombos = state.mealCombos.filter(c => c.id !== id);
  await saveState();
}

async function logMealCombo(id) {
  const combo = state.mealCombos.find(c => c.id === id);
  if (!combo) return null;
  return await addMeal(combo.name, combo.calories, combo.protein, combo.carbs, combo.fat);
}

// ===== EPLEY 1RM CALCULATOR =====
function estimate1RM(weight, repsStr) {
  const w = parseFloat(weight);
  const r = parseInt(String(repsStr || '').match(/\d+/)?.[0] || '0', 10);
  if (isNaN(w) || w <= 0 || isNaN(r) || r <= 1) return null;
  return Math.round(w * (1 + r / 30));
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

// ===== TODAY LIVE SUMMARY =====
function todayProgressSummary() {
  const now = new Date();
  const dayName = DAYS[now.getDay()];
  const tasks = getRoutineForDay(dayName);
  const key = todayKey(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();

  let done = 0, skipped = 0, total = 0;
  let activeTask = null, nextTask = null, minsLeft = 0;

  tasks.forEach(t => {
    const id = taskId(dayName, t) + '_' + key;
    const log = state.logs.find(l => l.id === id);
    if (t.priority !== 'unscored') {
      total++;
      if (log?.status === 'done') done++;
      else if (log?.status === 'skipped') skipped++;
    }
    const sMin = parseMinutes(t.start);
    const eMin = parseMinutes(t.end);
    if (!activeTask && nowMin >= sMin && nowMin < eMin) {
      activeTask = t;
      minsLeft = eMin - nowMin;
    } else if (!nextTask && sMin > nowMin && !log) {
      nextTask = t;
    }
  });

  const pct = total ? Math.round((done / total) * 100) : 0;
  return { dayName, done, skipped, total, pct, activeTask, nextTask, minsLeft };
}

// ===== LOGGING =====
async function logTask(dayName, task, status, reason) {
  const id = taskId(dayName, task) + '_' + todayKey();
  if (state.logs.find(l => l.id === id)) return null;

  const weight = PRIORITY[task.priority] || PRIORITY.unscored;
  const delta = status === 'done' ? weight.done : weight.skip;
  state.points = Math.max(0, state.points + delta);

  const subjName = SUBJECTS[task.subject] ? SUBJECTS[task.subject].name : task.subject;
  const entry = {
    id, day: dayName, date: todayKey(), subject: task.subject,
    label: task.label || subjName,
    priority: task.priority, status, delta, ts: Date.now(),
    reason: reason || null
  };
  state.logs.push(entry);
  await saveState();
  return entry;
}

async function toggleLogStatus(logId) {
  const entry = state.logs.find(l => l.id === logId);
  if (!entry) return null;
  state.points = Math.max(0, state.points - entry.delta);
  entry.status = entry.status === 'done' ? 'skipped' : 'done';
  const weight = PRIORITY[entry.priority] || PRIORITY.unscored;
  entry.delta = entry.status === 'done' ? weight.done : weight.skip;
  if (entry.status === 'done') entry.reason = null;
  state.points = Math.max(0, state.points + entry.delta);
  await saveState();
  return entry;
}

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
  const gpa = effectiveGpaTarget();
  if (entry.priority === 'unscored') {
    return status_neutral(name, entry.status);
  }
  if (entry.status === 'done') {
    return pick([
      `${name} logged. Another block toward ${gpa}.`,
      `Done. ${name} doesn't slip through this time.`,
      `Locked in - ${name} complete. Keep this pace and the target holds.`,
      `${name}, handled. This is what a ${gpa} semester looks like - one slot at a time.`,
      `Good. ${name} is off the board. Carry the momentum to the next block.`,
      `${name} done on schedule. Consistent execution builds the average.`
    ]);
  }
  const streak = subjectSkipStreak(entry.subject);
  if (streak >= 3) {
    return pick([
      `${name} skipped again - ${streak} in a row now. Time to adjust this slot.`,
      `${streak} straight misses on ${name}. Fix the schedule slot before it compounds.`
    ]);
  }
  return pick([
    `${name} skipped. That's ground to make up before finals.`,
    `Missed: ${name}. The ${gpa} target just got tighter.`,
    `${name} didn't happen. One miss is recoverable - don't make it two.`,
    `Skipped ${name}. Tomorrow doesn't owe you a make-up slot.`
  ]);
}
function status_neutral(name, status) {
  return status === 'done' ? `${name} logged.` : `${name} marked as skipped today.`;
}

// ===== WEEKLY REPORT & SUBJECT ADHERENCE =====
function weeklyReport() {
  const since = Date.now() - 7*24*60*60*1000;
  const logs = state.logs.filter(l => l.ts >= since && l.priority !== 'unscored');
  const done = logs.filter(l => l.status === 'done').length;
  const skipped = logs.filter(l => l.status === 'skipped').length;
  const total = done + skipped;
  const pct = total ? Math.round((done/total)*100) : 0;
  const gpa = effectiveGpaTarget();

  let verdict;
  if (total === 0) {
    verdict = 'No sessions logged this week. Log your blocks daily so the trends stay accurate.';
  } else if (pct >= 85) {
    verdict = `${pct}% completion. This is the pace that locks in ${gpa} - keep repeating it.`;
  } else if (pct >= 60) {
    verdict = `${pct}% completion. Workable, but the skipped slots are where the GPA target slips.`;
  } else {
    verdict = `${pct}% completion. At this rate ${gpa} is at risk - tighten the routine next week.`;
  }
  return { done, skipped, total, pct, verdict };
}

function subjectAdherenceStats(days = 14) {
  const since = Date.now() - days * 24 * 60 * 60 * 1000;
  const logs = state.logs.filter(l => l.ts >= since && l.priority !== 'unscored');
  const map = {};
  logs.forEach(l => {
    if (!map[l.subject]) map[l.subject] = { done: 0, skipped: 0 };
    if (l.status === 'done') map[l.subject].done++;
    else if (l.status === 'skipped') map[l.subject].skipped++;
  });
  return Object.entries(map).map(([key, counts]) => {
    const subj = SUBJECTS[key] || { short: key, name: key, accent: '#94a3b8' };
    const total = counts.done + counts.skipped;
    return {
      key,
      label: subj.short || subj.name,
      accent: subj.accent || '#94a3b8',
      done: counts.done,
      skipped: counts.skipped,
      total,
      pct: total ? Math.round((counts.done / total) * 100) : 0
    };
  }).sort((a, b) => b.total - a.total);
}

function weekBounds(date) {
  const d = new Date(date);
  const start = new Date(d);
  start.setDate(d.getDate() - d.getDay());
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

    const logs = state.logs.filter(l => l.priority !== 'unscored' && l.ts >= start.getTime() && l.ts <= end.getTime());
    if (logs.length === 0 && i > 0) continue;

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
  if (!week.mostSkippedSubject) return 'Clean week - no repeated skip pattern stands out.';
  const subjName = SUBJECTS[week.mostSkippedSubject] ? SUBJECTS[week.mostSkippedSubject].name : week.mostSkippedSubject;
  const repeatWeeks = allWeeks.filter(w => w.weekIndex > week.weekIndex && w.mostSkippedSubject === week.mostSkippedSubject).length;
  if (repeatWeeks >= 1) return `${subjName} is most-skipped ${repeatWeeks + 1} weeks running - consider moving this slot in the Routine Editor.`;
  if (week.mostSkippedCount >= 3) return `${subjName} was skipped ${week.mostSkippedCount} times this week. Watch if this repeats.`;
  return `${subjName} was skipped ${week.mostSkippedCount}x this week - noted.`;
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
  const gpa = effectiveGpaTarget();
  const daysToStart = daysUntil(sem.finalStart);
  const daysToEnd = daysUntil(sem.finalEnd);

  if (daysToStart <= 0 && daysToEnd >= 0) {
    return { phase: 'in_finals', days: daysToEnd, label: `${sem.name} finals - in progress`, message: `Finals are live. Every remaining paper counts toward ${gpa}.` };
  }
  if (daysToStart < 0) {
    return { phase: 'done', days: 0, label: `${sem.name} finals - completed`, message: 'Final window passed. Log confirmed grades and start the next cycle.' };
  }
  const d = daysToStart;
  let tier = d > 45 ? 'far' : d > 21 ? 'mid' : d > 7 ? 'close' : 'imminent';
  let message = d > 45
    ? `${d} days to ${sem.name} finals. Steady daily blocks now make exam month effortless.`
    : d > 21
    ? `${d} days to finals. This stretch decides whether ${gpa} holds.`
    : d > 7
    ? `${d} days out - crunch range. Protect every high-priority slot.`
    : `${d} days to finals. Sharpen high-yield problems and protect sleep.`;
  return { phase: tier, days: d, label: `days to ${sem.name} finals`, message };
}

function pick(arr) { return arr[Math.floor(Math.random()*arr.length)]; }

// ===== WORKOUT SESSION TRACKER =====
function getExerciseSetsDone(ex) {
  const count = Math.max(1, parseInt(ex.sets, 10) || 3);
  if (!Array.isArray(ex.setsDone) || ex.setsDone.length !== count) {
    ex.setsDone = Array.from({ length: count }, (_, idx) =>
      Array.isArray(ex.setsDone) && idx < ex.setsDone.length ? !!ex.setsDone[idx] : !!ex.done
    );
  }
  return ex.setsDone;
}

function ensureSessionFreshForToday(sessionName) {
  const s = state.sessions[sessionName];
  if (!s) return;
  const today = todayKey();
  if (s.activeDate !== today) {
    s.exercises.forEach(e => {
      e.done = false;
      e.setsDone = Array.from({ length: Math.max(1, parseInt(e.sets, 10) || 3) }, () => false);
    });
    s.activeDate = today;
  } else {
    s.exercises.forEach(e => getExerciseSetsDone(e));
  }
}

async function toggleExerciseSet(sessionName, exIndex, setIndex) {
  const ex = state.sessions[sessionName]?.exercises[exIndex];
  if (!ex) return false;
  const arr = getExerciseSetsDone(ex);
  if (setIndex < 0 || setIndex >= arr.length) return false;
  arr[setIndex] = !arr[setIndex];
  ex.done = arr.every(Boolean);
  await saveState();
  return arr[setIndex];
}

async function toggleExerciseAllSets(sessionName, exIndex) {
  const ex = state.sessions[sessionName]?.exercises[exIndex];
  if (!ex) return false;
  const arr = getExerciseSetsDone(ex);
  const nextVal = !arr.every(Boolean);
  ex.setsDone = arr.map(() => nextVal);
  ex.done = nextVal;
  await saveState();
  return nextVal;
}

async function bumpExerciseWeight(sessionName, exIndex, delta) {
  const ex = state.sessions[sessionName]?.exercises[exIndex];
  if (!ex) return;
  const cur = parseFloat(ex.weight);
  const base = isNaN(cur) ? 0 : cur;
  const next = Math.max(0, Math.round((base + delta) * 10) / 10);
  ex.weight = next === 0 ? '' : String(next);
  await saveState();
}

function calcSessionStats(sessionName) {
  const s = state.sessions[sessionName];
  if (!s) return { setsDone: 0, setsTotal: 0, exDone: 0, exTotal: 0, volumeKg: 0, pct: 0 };
  let setsDone = 0, setsTotal = 0, exDone = 0, volumeKg = 0;
  s.exercises.forEach(ex => {
    const arr = getExerciseSetsDone(ex);
    const doneCount = arr.filter(Boolean).length;
    setsDone += doneCount;
    setsTotal += arr.length;
    if (doneCount === arr.length && arr.length > 0) exDone++;
    const w = parseFloat(ex.weight);
    const repMatch = String(ex.reps || '').match(/(\d+)/);
    const repsNum = repMatch ? parseInt(repMatch[1], 10) : 10;
    if (!isNaN(w) && w > 0 && doneCount > 0) {
      volumeKg += Math.round(w * repsNum * doneCount);
    }
  });
  const pct = setsTotal ? Math.round((setsDone / setsTotal) * 100) : 0;
  return { setsDone, setsTotal, exDone, exTotal: s.exercises.length, volumeKg, pct };
}
function isSessionLoggedToday(sessionName) {
  return state.workoutHistory.some(h => h.session === sessionName && h.date === todayKey());
}
function todaysSessionName() {
  const dayName = DAYS[new Date().getDay()];
  const mapped = DAY_SESSION_MAP[dayName];
  return (mapped && state.sessions[mapped]) ? mapped : null;
}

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
  const cells = [];
  for (let i = 0; i < firstDay.getDay(); i++) cells.push(null);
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
    exercises: deepClone(exercises)
  };
  state.workoutHistory.push(entry);
  await saveState();
  return entry;
}

function exerciseSuggestion(sessionName, exerciseName) {
  const past = state.workoutHistory
    .filter(h => h.session === sessionName && h.exercises)
    .slice().reverse();
  for (const h of past) {
    const match = h.exercises.find(e => e.name === exerciseName);
    if (!match) continue;
    const w = parseFloat(match.weight);
    if (isNaN(w) || w <= 0) return null;
    if (match.done) return `Last: ${match.weight}kg - try ${(w + 2.5).toFixed(1)}kg`;
    return `Last: ${match.weight}kg - repeat this weight`;
  }
  return null;
}

function workoutSessionMessage(sessionName, completed, total, calories) {
  const calText = calories ? ` ~${calories} kcal.` : '';
  const ratio = total ? completed/total : 0;
  if (ratio === 1) return `${sessionName} complete - ${completed}/${total} exercises.${calText} Full session logged.`;
  if (ratio >= 0.5) return `${sessionName} logged - ${completed}/${total} exercises.${calText} Solid work.`;
  return `${sessionName} logged - ${completed}/${total} exercises.${calText} Better than zero.`;
}

async function addCardioEntry(activityName, minutes) {
  const mins = parseInt(minutes, 10);
  if (!mins || mins <= 0) return null;
  const matched = (typeof CARDIO_ACTIVITIES !== 'undefined')
    ? CARDIO_ACTIVITIES.find(a => a.name === activityName)
    : null;
  const calsPerMin = matched ? matched.calsPerMin : 6.5;
  const label = matched ? matched.name : (String(activityName || 'Cardio').trim() || 'Cardio');
  if (!Array.isArray(state.cardioLog)) state.cardioLog = [];
  const entry = {
    id: 'cd_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    ts: Date.now(),
    date: todayKey(),
    activity: label,
    minutes: mins,
    calories: Math.round(calsPerMin * mins)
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
  state.sessions[sessionName].exercises.forEach(e => {
    e.done = false;
    e.setsDone = Array.from({ length: Math.max(1, parseInt(e.sets, 10) || 3) }, () => false);
  });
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
  return state.meals.filter(m => m.date === today).reduce((acc, m) => {
    acc.calories += m.calories; acc.protein += m.protein; acc.carbs += m.carbs; acc.fat += m.fat;
    return acc;
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
}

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

// ===== PROGRESS LOG =====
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
  const diff = goal - start;
  if (Math.abs(diff) < 0.01) return { pct: 100, current, start, goal };
  const ratio = (current - start) / diff;
  return { pct: Math.max(0, Math.min(100, Math.round(ratio * 100))), current, start, goal };
}

// ===== HEALTH CHECK =====
function daysSinceLastWorkout() {
  const allTs = [...state.workoutHistory.map(h => h.ts), ...state.cardioLog.map(c => c.ts)];
  if (!allTs.length) return null;
  return Math.floor((Date.now() - Math.max(...allTs)) / (1000*60*60*24));
}

function daysSinceLastMeal() {
  if (!state.meals.length) return null;
  const mostRecentDate = state.meals.reduce((latest, m) => m.date > latest ? m.date : latest, state.meals[0].date);
  return Math.floor((new Date(todayKey()+'T00:00:00') - new Date(mostRecentDate+'T00:00:00')) / (1000*60*60*24));
}

function healthCheck() {
  const workoutGapDays = daysSinceLastWorkout();
  const mealGapDays = daysSinceLastMeal();
  const issues = [];
  if (workoutGapDays === null) issues.push({ type: 'workout', text: "No workout logged yet. Open Workout to start tracking." });
  else if (workoutGapDays >= 5) issues.push({ type: 'workout', text: `${workoutGapDays} days since your last workout. Break the pause today.` });
  else if (workoutGapDays >= 3) issues.push({ type: 'workout', text: `${workoutGapDays} days since your last workout. Stay consistent.` });

  if (mealGapDays === null) issues.push({ type: 'nutrition', text: "No meals logged yet. Use quick-add or meal combos to start." });
  else if (mealGapDays >= 3) issues.push({ type: 'nutrition', text: `${mealGapDays} days since your last logged meal.` });
  else if (mealGapDays >= 1) issues.push({ type: 'nutrition', text: "Nothing logged today yet - tap a meal combo to log fast." });
  return issues;
}

// ===== MATERIALS (subject PDFs) =====
async function loadMaterials() { return (await idbGet('gr_materials')) || {}; }
async function saveMaterials(materials) { await idbSet('gr_materials', materials); }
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
async function exportBackup() {
  const json = JSON.stringify(state, null, 2);
  const filename = `guardian-backup-${todayKey()}.json`;
  if (_runningNatively()) {
    try {
      const file = new File([json], filename, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ title: 'Guardian Backup', files: [file] });
        return 'shared';
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled';
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(json);
        return 'clipboard';
      }
    } catch (err) {}
    return 'unsupported';
  }
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
  return 'downloaded';
}

async function importBackup(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (typeof parsed !== 'object' || parsed === null) throw new Error('Invalid backup file');
  state = Object.assign(defaultState(), parsed);
  await saveState();
}

async function setPointsManually(value) { state.points = Math.max(0, parseInt(value, 10) || 0); await saveState(); }
async function setSemesterConfig(name, finalStart, finalEnd) {
  if (!name || !finalStart || !finalEnd) return;
  state.semesterConfig = { name: name.trim(), finalStart, finalEnd };
  await saveState();
}
async function resetSemesterConfig() { state.semesterConfig = null; await saveState(); }
async function setGpaTarget(value) { const v = parseFloat(value); state.gpaTarget = (v && v > 0) ? v : null; await saveState(); }
async function resetAllData() {
  state = defaultState();
  await saveState();
  if (typeof idbDelete === 'function') await idbDelete('gr_materials');
}

// ===== CGPA TRACKER =====
function gradeLetterToGP(letter) {
  const g = GRADE_SCALE.find(x => x.letter === letter);
  return g ? g.gp : null;
}
async function setCourseGrade(courseKey, letter) { state.courseGrades[courseKey] = letter || null; await saveState(); }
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

// ===== NOTIFICATIONS (Web Fallback) =====
async function requestNotifPermission() {
  if (!('Notification' in window)) return 'unsupported';
  return await Notification.requestPermission();
}
async function fireNotification(title, body, opts = {}) {
  if (!('serviceWorker' in navigator)) return;
  const reg = await navigator.serviceWorker.ready;
  reg.showNotification(title, {
    body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png',
    tag: opts.tag || title, data: opts.data || {}, actions: opts.actions || [],
    requireInteraction: true, vibrate: [200, 100, 200], renotify: true
  });
}
async function checkRoutineNotifications() {
  const now = new Date();
  const dayName = DAYS[now.getDay()];
  const tasks = getRoutineForDay(dayName);
  const dateKey = todayKey();
  if (!state.notified[dateKey] || Array.isArray(state.notified[dateKey])) {
    state.notified[dateKey] = { start: [], end: [] };
  }
  const nowMin = now.getHours()*60 + now.getMinutes();
  let changed = false;
  for (const task of tasks) {
    const id = taskId(dayName, task);
    const subjName = SUBJECTS[task.subject] ? SUBJECTS[task.subject].name : task.subject;
    const name = task.label || subjName;
    const startMin = parseMinutes(task.start);
    const endMin = parseMinutes(task.end);
    if (nowMin >= startMin && nowMin <= startMin + 4 && !state.notified[dateKey].start.includes(id)) {
      fireNotification('Start now', `Remember to work on ${name}.`, { tag: 'start_' + id });
      state.notified[dateKey].start.push(id);
      changed = true;
    }
    if (nowMin >= endMin && nowMin <= endMin + 4 && !state.notified[dateKey].end.includes(id)) {
      fireNotification("Time's up", `${name} - did you get it done?`, {
        tag: 'end_' + id,
        data: { day: dayName, taskId: id, name, priority: task.priority, subject: task.subject, label: task.label || null, date: dateKey },
        actions: [{ action: 'done', title: 'Done' }, { action: 'skipped', title: 'Skipped' }]
      });
      state.notified[dateKey].end.push(id);
      changed = true;
    }
  }
  if (changed) await saveState();
}
async function sendTestNotification() {
  await fireNotification('Test notification', 'If you see this, notifications are working correctly.', { tag: 'guardian_test' });
}
function _runningNatively() {
  return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}
if (!_runningNatively()) {
  setInterval(checkRoutineNotifications, 15000);
  checkRoutineNotifications();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkRoutineNotifications();
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js'); });
    navigator.serviceWorker.addEventListener('message', async (e) => {
      if (e.data && e.data.type === 'LOG_SYNCED') {
        await refreshStateFromDB();
        if (typeof renderHeader === 'function') renderHeader();
        if (typeof renderDashboard === 'function') renderDashboard();
      }
    });
  }
}

// ===== 14-WEEK THEORY ATTENDANCE MARKS DATABASE (AUST Part A + Part B) =====
function getTheoryAttendanceRecord(courseKey) {
  const raw = state.attendance[courseKey];
  if (raw && typeof raw === 'object' && raw.partA && raw.partB) return raw;
  // Migrate legacy flat { attended, total } into Part A / Part B cleanly
  const oldAtt = (raw && raw.attended) ? raw.attended : 0;
  const oldTot = (raw && raw.total) ? raw.total : 0;
  const aTot = Math.min(14, oldTot);
  const aAtt = Math.min(aTot, oldAtt);
  const bTot = Math.max(0, Math.min(14, oldTot - 14));
  const bAtt = Math.max(0, Math.min(bTot, oldAtt - aAtt));
  return {
    partA: { attended: aAtt, total: aTot, history: [] },
    partB: { attended: bAtt, total: bTot, history: [] }
  };
}

async function markTheoryAttendance(courseKey, part, present) {
  const rec = getTheoryAttendanceRecord(courseKey);
  const bucket = part === 'B' ? rec.partB : rec.partA;
  if (bucket.total >= 14) return false;
  bucket.total += 1;
  if (present) bucket.attended += 1;
  bucket.history = bucket.history || [];
  bucket.history.push(present ? 1 : 0);
  state.attendance[courseKey] = rec;
  await saveState();
  return true;
}

async function undoTheoryAttendance(courseKey, part) {
  const rec = getTheoryAttendanceRecord(courseKey);
  const bucket = part === 'B' ? rec.partB : rec.partA;
  if (bucket.total <= 0) return false;
  bucket.total -= 1;
  if (bucket.history && bucket.history.length) {
    const last = bucket.history.pop();
    if (last === 1 && bucket.attended > 0) bucket.attended -= 1;
  } else if (bucket.attended > bucket.total) {
    bucket.attended = bucket.total;
  }
  state.attendance[courseKey] = rec;
  await saveState();
  return true;
}

async function resetTheoryAttendance(courseKey) {
  state.attendance[courseKey] = {
    partA: { attended: 0, total: 0, history: [] },
    partB: { attended: 0, total: 0, history: [] }
  };
  await saveState();
}

function calcAustAttendanceMarks(courseKey) {
  const rec = getTheoryAttendanceRecord(courseKey);
  const totalHeld = rec.partA.total + rec.partB.total;
  const totalAtt = rec.partA.attended + rec.partB.attended;
  // User rule: if total <= 14 (Part A scale), convert out of 14 into 10 marks;
  // if > 14 and <= 28 (Part A + Part B full 14-week scale), convert out of 28 into 10 marks!
  const scaleDenom = (totalHeld > 14 || rec.partB.total > 0) ? 28 : 14;
  const marksLocked = Math.round((totalAtt / scaleDenom) * 10 * 10) / 10;
  const pacePct = totalHeld > 0 ? Math.round((totalAtt / totalHeld) * 100) : null;
  const marksPace = totalHeld > 0 ? Math.round((totalAtt / totalHeld) * 10 * 10) / 10 : 0;

  // AUST standard 10-mark slab from attendance %
  let slab = 0;
  if (pacePct !== null) {
    if (pacePct >= 90) slab = 10;
    else if (pacePct >= 85) slab = 9;
    else if (pacePct >= 80) slab = 8;
    else if (pacePct >= 75) slab = 7;
    else if (pacePct >= 70) slab = 6;
    else if (pacePct >= 60) slab = 5;
    else slab = 0;
  }

  let status = 'none';
  if (pacePct !== null) {
    if (pacePct >= 80) status = 'safe';
    else if (pacePct >= 70) status = 'warn';
    else status = 'danger';
  }

  const remaining = Math.max(0, scaleDenom - totalHeld);
  const maxPossibleMarks = Math.round(((totalAtt + remaining) / scaleDenom) * 10 * 10) / 10;

  return {
    rec,
    totalHeld,
    totalAtt,
    scaleDenom,
    marksLocked,
    marksPace,
    pacePct,
    slab,
    status,
    remaining,
    maxPossibleMarks
  };
}
