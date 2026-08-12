// ===== NATIVE NOTIFICATION BRIDGE (Capacitor) =====
// Runs only inside the wrapped Android app. In a plain browser (no Capacitor),
// isNative() is false and the app quietly falls back to the old web behavior
// already defined in app.js (checkRoutineNotifications / fireNotification).

function isNative() {
  return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}

// ---- Haptic feedback (native only, silently no-ops elsewhere) ----
function getHaptics() {
  return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
}
async function hapticLight() {
  if (!isNative()) return;
  const H = getHaptics();
  if (!H) return;
  try { await H.impact({ style: 'LIGHT' }); } catch (e) {}
}
async function hapticMedium() {
  if (!isNative()) return;
  const H = getHaptics();
  if (!H) return;
  try { await H.impact({ style: 'MEDIUM' }); } catch (e) {}
}
async function hapticSuccess() {
  if (!isNative()) return;
  const H = getHaptics();
  if (!H) return;
  try { await H.notification({ type: 'SUCCESS' }); } catch (e) {}
}

function getLocalNotifications() {
  return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
}

// Deterministic 31-bit integer id from a string, required by the native scheduler
function idFromString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 2147483647;
}

async function nativeRequestPermission() {
  const LN = getLocalNotifications();
  if (!LN) return 'unsupported';
  const res = await LN.requestPermissions();
  return res.display; // 'granted' | 'denied' | 'prompt'
}

async function nativeRegisterActionTypes() {
  const LN = getLocalNotifications();
  if (!LN) return;
  await LN.registerActionTypes({
    types: [
      {
        id: 'ROUTINE_END',
        actions: [
          { id: 'done', title: '✓ Done' },
          { id: 'skipped', title: '✕ Skipped' }
        ]
      }
    ]
  });
}

// Schedules real OS-level alarms for every routine task's start + end time,
// for the next 7 days. Safe to call every time the app opens: it cancels
// anything previously scheduled by this app first, so there's never drift
// or duplicate notifications building up.
async function nativeScheduleRoutine() {
  const LN = getLocalNotifications();
  if (!LN) return;

  const pending = await LN.getPending();
  if (pending.notifications.length) {
    await LN.cancel({ notifications: pending.notifications.map(n => ({ id: n.id })) });
  }

  const notifications = [];
  const now = new Date();

  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const targetDate = new Date(now);
    targetDate.setDate(now.getDate() + dayOffset);
    const dayName = DAYS[targetDate.getDay()];
    const tasks = ROUTINE[dayName] || [];
    const dateKey = todayKey(targetDate);

    tasks.forEach(task => {
      const name = task.label || SUBJECTS[task.subject].name;
      const id = taskId(dayName, task);

      const [sh, sm] = task.start.split(':').map(Number);
      const startAt = new Date(targetDate);
      startAt.setHours(sh, sm, 0, 0);
      if (startAt > now) {
        const pool = task.priority === 'high' ? START_PUSH_HIGH : START_PUSH_MEDIUM;
        const line = pool[Math.floor(Math.random() * pool.length)].replace('{name}', name);
        notifications.push({
          id: idFromString('start_' + id + '_' + dateKey),
          title: 'Start now',
          body: line,
          schedule: { at: startAt },
          smallIcon: 'ic_stat_icon'
        });
      }

      const [eh, em] = task.end.split(':').map(Number);
      const endAt = new Date(targetDate);
      endAt.setHours(eh, em, 0, 0);
      if (endAt > now) {
        notifications.push({
          id: idFromString('end_' + id + '_' + dateKey),
          title: "Time's up",
          body: `${name} — did you get it done?`,
          schedule: { at: endAt },
          actionTypeId: 'ROUTINE_END',
          extra: { day: dayName, taskId: id, name, priority: task.priority, subject: task.subject, label: task.label || null, date: dateKey },
          smallIcon: 'ic_stat_icon'
        });
      }
    });

    // Sunday evening: a reminder to check the Weekly Report (the actual
    // numbers are computed live in-app when you open it, not baked into
    // this notification, since they'd be stale by the time it fires)
    if (dayName === 'Sunday') {
      const reportAt = new Date(targetDate);
      reportAt.setHours(20, 0, 0, 0);
      if (reportAt > now) {
        notifications.push({
          id: idFromString('weeklyreport_' + dateKey),
          title: 'Weekly Report ready',
          body: 'Your week is done — tap to see the verdict.',
          schedule: { at: reportAt },
          smallIcon: 'ic_stat_icon'
        });
      }
    }

    // Today only: an evening nudge if workout/nutrition logging has actually
    // gone quiet. Computed live right now, at schedule time — future days in
    // this window get re-evaluated fresh every time the app reopens.
    if (dayOffset === 0 && typeof healthCheck === 'function') {
      const issues = healthCheck();
      if (issues.length) {
        const checkAt = new Date(targetDate);
        checkAt.setHours(21, 30, 0, 0);
        if (checkAt > now) {
          notifications.push({
            id: idFromString('healthcheck_' + dateKey),
            title: issues.length > 1 ? 'Slipping on two fronts' : (issues[0].type === 'workout' ? 'Gym check' : 'Nutrition check'),
            body: issues.map(i => i.text).join(' '),
            schedule: { at: checkAt },
            smallIcon: 'ic_stat_icon'
          });
        }
      }
    }
  }

  // native schedulers cap batch size; chunk into groups of 60 to be safe
  for (let i = 0; i < notifications.length; i += 60) {
    await LN.schedule({ notifications: notifications.slice(i, i + 60) });
  }
}

// Cancels the scheduled start/end alarms for one specific task occurrence.
// Called right after an in-app Done/Skip so a task already resolved through
// the UI doesn't still get a "did you get it done?" alert later.
async function cancelTaskNotifications(dayName, task, dateKey) {
  if (!isNative()) return;
  const LN = getLocalNotifications();
  if (!LN) return;
  const id = taskId(dayName, task);
  try {
    await LN.cancel({ notifications: [
      { id: idFromString('start_' + id + '_' + dateKey) },
      { id: idFromString('end_' + id + '_' + dateKey) }
    ] });
  } catch (e) {}
}

async function nativeHandleAction(actionId, extra) {
  if (!extra || !extra.taskId) return;
  const status = actionId === 'done' ? 'done' : actionId === 'skipped' ? 'skipped' : null;
  if (!status) return;

  const id = extra.taskId + '_' + extra.date;
  const s = (await idbGet('gr_state')) || defaultState();
  if (s.logs.find(l => l.id === id)) return; // already logged

  const weight = PRIORITY[extra.priority] || PRIORITY.unscored;
  const delta = status === 'done' ? weight.done : weight.skip;
  s.points = Math.max(0, (s.points || 0) + delta);
  s.logs.push({
    id, day: extra.day, date: extra.date, subject: extra.subject,
    label: extra.label || extra.name, priority: extra.priority,
    status, delta, ts: Date.now(), reason: null
  });
  await idbSet('gr_state', s);

  // escalated nudge if this subject has now been skipped 3+ times running,
  // even if you never reopen the app to see it in the normal toast
  if (status === 'skipped') {
    const relevant = s.logs
      .filter(l => l.subject === extra.subject && l.priority !== 'unscored')
      .slice().sort((a,b) => a.ts - b.ts);
    let streak = 0;
    for (let i = relevant.length - 1; i >= 0; i--) {
      if (relevant[i].status === 'skipped') streak++; else break;
    }
    if (streak >= 3) {
      const LN = getLocalNotifications();
      if (LN) {
        await LN.schedule({ notifications: [{
          id: Math.floor(Math.random()*1000000),
          title: 'This is becoming a pattern',
          body: `${extra.label || extra.name} skipped ${streak} times in a row now. Worth fixing the slot itself.`,
          schedule: { at: new Date(Date.now() + 1500) },
          smallIcon: 'ic_stat_icon'
        }]});
      }
    }
  }

  // if the app happens to be open, refresh what's on screen
  if (typeof refreshStateFromDB === 'function') {
    await refreshStateFromDB();
    if (typeof renderHeader === 'function') renderHeader();
    if (typeof renderDashboard === 'function') renderDashboard();
  }
}

async function initNativeNotifications() {
  if (!isNative()) return;
  await nativeRegisterActionTypes();

  const LN = getLocalNotifications();
  LN.addListener('localNotificationActionPerformed', (event) => {
    nativeHandleAction(event.actionId, event.notification && event.notification.extra);
  });

  // reschedule the rolling 7-day window every time the app opens
  await stateReady;
  await nativeScheduleRoutine();
}

document.addEventListener('DOMContentLoaded', () => {
  initNativeNotifications();
});
