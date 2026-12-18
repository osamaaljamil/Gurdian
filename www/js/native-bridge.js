// ===== NATIVE BACKGROUND NOTIFICATION BRIDGE (Capacitor · Guardian v2.11) =====
function isNative() {
  return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}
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

// Android 12–15 resilient scheduler: tries custom channel/exact alarm first,
// then automatically falls back to default sound/icon & standard alarm if Android blocks exact alarms or missing res/raw/drawable!
async function safeScheduleNotifications(LN, notifications) {
  if (!LN || !notifications || !notifications.length) return { ok: false, count: 0, fallback: false };
  // Enforce Android BigTextStyle (largeBody) on every notification so lockscreen never truncates text with "..."
  const enriched = notifications.map(n => {
    const copy = { ...n };
    if (copy.body && !copy.largeBody) copy.largeBody = copy.body;
    if (!copy.summaryText) copy.summaryText = 'Guardian';
    return copy;
  });
  try {
    await LN.schedule({ notifications: enriched });
    return { ok: true, count: notifications.length, fallback: false };
  } catch (err1) {
    // Fallback: drop allowWhileIdle if Android 12–15 exact-alarm permission is restricted,
    // while PRESERVING channelId & custom honor_low/honor_high sound!
    const safeList = enriched.map(n => {
      const copy = { ...n };
      if (copy.schedule && copy.schedule.at) {
        copy.schedule = { at: copy.schedule.at };
      }
      return copy;
    });
    try {
      await LN.schedule({ notifications: safeList });
      return { ok: true, count: safeList.length, fallback: true, err: String(err1 && err1.message || err1) };
    } catch (err2) {
      return { ok: false, count: 0, fallback: true, err: String(err2 && err2.message || err2) };
    }
  }
}

async function nativeGetPendingCount() {
  const LN = getLocalNotifications();
  if (!isNative() || !LN) return 0;
  try {
    const res = await LN.getPending();
    return (res && Array.isArray(res.notifications)) ? res.notifications.length : 0;
  } catch (e) { return 0; }
}

async function nativeEnsurePermission() {
  const LN = getLocalNotifications();
  if (!isNative() || !LN) return 'unsupported';
  let perm = await nativeCheckPermission();
  if (perm !== 'granted') {
    try { perm = await nativeRequestPermission(); } catch (e) {}
  }
  if (perm === 'granted') {
    await nativeRegisterSoundChannels();
    await nativeRegisterActionTypes();
  }
  return perm;
}

function getLocalNotifications() {
  return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
}
function idFromString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) | 0;
  return (Math.abs(hash) % 2000000000) + 1;
}

function fmt12hNotif(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return hhmm || '';
  const [hRaw, mRaw] = hhmm.split(':').map(Number);
  const suffix = hRaw >= 12 ? 'PM' : 'AM';
  const h12 = (hRaw % 12) || 12;
  const mm = String(mRaw || 0).padStart(2, '0');
  return `${h12}:${mm} ${suffix}`;
}

function formatTaskNotifTitle(task) {
  const subj = (typeof SUBJECTS !== 'undefined' && SUBJECTS[task.subject]) ? SUBJECTS[task.subject] : null;
  if (task.label && subj && task.subject && /^[A-Z]{2,4}\s?\d{3,4}/.test(task.subject)) {
    return task.label.includes(task.subject) ? task.label : `${task.label} (${task.subject})`;
  }
  if (task.label) return task.label;
  if (subj) {
    const hasCode = task.subject && /^[A-Z]{2,4}\s?\d{3,4}/.test(task.subject);
    return hasCode && !subj.name.includes(task.subject) ? `${subj.name} (${task.subject})` : subj.name;
  }
  return task.subject || 'Scheduled Task';
}


function getCountdownNotifTag() {
  try {
    if (typeof semesterCountdown === 'function') {
      const c = semesterCountdown();
      if (c && typeof c.days === 'number') {
        const d = Math.max(0, c.days);
        return `⏱ ${d}d to Finals`;
      }
    }
  } catch (e) {}
  return '⏱ Guardian Timer';
}

function getRandomFactForNotif(cat, seed) {
  if (typeof pickRealityLine === 'function') {
    return pickRealityLine(cat || null, seed || ('rf_' + Date.now() + '_' + Math.random()));
  }
  return 'Every hour you delay is a debt your future self pays with interest.';
}

const FOCUS_TIMER_NOTIF_ID = 1999990001;

async function nativeScheduleFocusTimerEnd(title, remSeconds) {
  const LN = getLocalNotifications();
  const cdTag = getCountdownNotifTag();
  const fact = getRandomFactForNotif('study');
  const mins = Math.max(1, Math.round((remSeconds || 60) / 60));
  const body = `${cdTag} · ${mins}m timer done — ${fact}`;
  if (isNative() && LN) {
    try {
      await nativeEnsurePermission();
      await LN.cancel({ notifications: [{ id: FOCUS_TIMER_NOTIF_ID }] });
      const r = await safeScheduleNotifications(LN, [{
        id: FOCUS_TIMER_NOTIF_ID,
        title: `⏱ ${title || 'Focus Timer'} — Done`,
        body,
        schedule: { at: new Date(Date.now() + Math.max(1000, remSeconds * 1000)), allowWhileIdle: true },
        channelId: 'guardian_high_honor_v4',
        sound: 'honor_high.mp3',
        smallIcon: 'ic_stat_icon',
        autoCancel: true
      }]);
      return r.ok;
    } catch (e) {}
  }
  return false;
}

async function nativeCancelFocusTimerEnd() {
  const LN = getLocalNotifications();
  if (isNative() && LN) {
    try { await LN.cancel({ notifications: [{ id: FOCUS_TIMER_NOTIF_ID }] }); } catch (e) {}
  }
}

async function nativeSendLockscreenCountdownPush() {
  if (typeof playF1Radio === 'function') playF1Radio();
  const cdTag = getCountdownNotifTag();
  const fact = getRandomFactForNotif();
  const title = `${cdTag} · Guardian Alert`;
  const body = fact;
  const LN = getLocalNotifications();
  if (isNative() && LN) {
    const perm = await nativeEnsurePermission();
    if (perm !== 'granted') return { native: false, perm, title, body };
    const r = await safeScheduleNotifications(LN, [{
      id: Math.floor(Math.random() * 1000000) + 77,
      title,
      body,
      schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true },
      largeBody: body,
      summaryText: cdTag,
      channelId: 'guardian_live_start_v5',
      sound: 'f1_radio.mp3',
      smallIcon: 'ic_stat_icon',
      ongoing: false,
      autoCancel: true
    }]);
    return { native: r.ok, title, body };
  }
  return { native: false, title, body };
}

function formatTaskTimeWindow(task) {
  return `${fmt12hNotif(task.start)} – ${fmt12hNotif(task.end)}`;
}

async function nativeCheckPermission() {
  const LN = getLocalNotifications();
  if (!LN) return 'unsupported';
  const res = await LN.checkPermissions();
  return res.display;
}
async function nativeRequestPermission() {
  const LN = getLocalNotifications();
  if (!LN) return 'unsupported';
  const res = await LN.requestPermissions();
  return res.display;
}

// High-importance Android channels with custom Low Honor / High Honor sounds from res/raw/
async function nativeRegisterSoundChannels() {
  const LN = getLocalNotifications();
  if (!LN || typeof LN.createChannel !== 'function') return;
  try {
    if (typeof LN.deleteChannel === 'function') {
      const stale = [
        'guardian_default', 'guardian_live_start', 'guardian_live_end', 'guardian_high_honor',
        'guardian_default_v3', 'guardian_live_start_v3', 'guardian_live_end_v3', 'guardian_high_honor_v3',
        'guardian_default_v4', 'guardian_live_start_v4', 'guardian_live_end_v4', 'guardian_reality_v4', 'guardian_low_honor_v4'
      ];
      for (const oldId of stale) {
        try { await LN.deleteChannel({ id: oldId }); } catch (e) {}
      }
    }
    await LN.createChannel({
      id: 'guardian_default_v5',
      name: 'Guardian Alerts (F1 Radio)',
      description: 'Default high-priority Guardian reminders with F1 radio sound.',
      sound: 'f1_radio.mp3',
      importance: 5,
      visibility: 1,
      vibration: true
    });
    await LN.createChannel({
      id: 'guardian_live_start_v5',
      name: 'Live Task Start Alerts (F1 Radio)',
      description: 'Fires in real time when a scheduled class or task starts with the F1 Radio notification sound.',
      sound: 'f1_radio.mp3',
      importance: 5,
      visibility: 1,
      vibration: true,
      lights: true
    });
    await LN.createChannel({
      id: 'guardian_live_end_v5',
      name: 'Task End Check-In (F1 Radio · Done / Crossed)',
      description: 'Fires when a scheduled task ends with F1 Radio sound and ✓ Done / ✕ Crossed buttons.',
      sound: 'f1_radio.mp3',
      importance: 5,
      visibility: 1,
      vibration: true,
      lights: true
    });
    await LN.createChannel({
      id: 'guardian_reality_v5',
      name: 'Random Texts & Reality Pings (F1 Radio)',
      description: 'Full-text lockscreen random nudges and reality checks with the F1 Radio notification sound.',
      sound: 'f1_radio.mp3',
      importance: 5,
      visibility: 1,
      vibration: true,
      lights: true
    });
    await LN.createChannel({
      id: 'guardian_low_honor_v5',
      name: 'Crossed / Missed Penalty (Low Honor)',
      description: 'Plays the Low Honor sound when tasks are crossed or skipped repeatedly.',
      sound: 'honor_low.mp3',
      importance: 5,
      visibility: 1,
      vibration: true
    });
    await LN.createChannel({
      id: 'guardian_high_honor_v4',
      name: 'Completed & Reports (High Honor)',
      description: 'Plays the High Honor sound for completions and weekly reports.',
      sound: 'honor_high.mp3',
      importance: 5,
      visibility: 1,
      vibration: true
    });
  } catch (e) {}
}

async function nativeRegisterActionTypes() {
  const LN = getLocalNotifications();
  if (!LN) return;
  await LN.registerActionTypes({
    types: [{
      id: 'ROUTINE_END',
      actions: [
        { id: 'done', title: '✓ Done' },
        { id: 'skipped', title: '✕ Crossed' }
      ]
    }]
  });
}

async function nativeScheduleRoutine() {
  const LN = getLocalNotifications();
  if (!LN) return 0;
  try {
    const pending = await LN.getPending();
    if (pending && pending.notifications && pending.notifications.length) {
      await LN.cancel({ notifications: pending.notifications.map(n => ({ id: n.id })) });
    }
  } catch (e) {}

  const notifications = [];
  const now = new Date();

  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const targetDate = new Date(now);
    targetDate.setDate(now.getDate() + dayOffset);
    const dayName = DAYS[targetDate.getDay()];
    const tasks = getRoutineForDay(dayName);
    const dateKey = todayKey(targetDate);

    tasks.forEach(task => {
      const title = formatTaskNotifTitle(task);
      const timeWindow = formatTaskTimeWindow(task);
      const id = taskId(dayName, task);
      const extraPayload = {
        day: dayName, taskId: id, name: title, timeWindow,
        priority: task.priority, subject: task.subject, label: task.label || null, date: dateKey
      };

      // 1. START PUSH: Exact title + time range (e.g. "7:30 PM – 9:00 PM") + Low Honor sound + wakes idle phone
      if (task.start) {
        const [sh, sm] = task.start.split(':').map(Number);
        const startAt = new Date(targetDate);
        startAt.setHours(sh, sm, 0, 0);
        if (startAt > now) {
          const startCat = (typeof getRealityCategoryForTask === 'function') ? getRealityCategoryForTask(task) : null;
          const startPunch = (typeof pickRealityLine === 'function') ? pickRealityLine(startCat, 'st_' + id + '_' + dateKey) : '';
          notifications.push({
            id: idFromString('start_' + id + '_' + dateKey),
            title: title,
            body: `${getCountdownNotifTag()} · ${timeWindow} · ${startPunch || getRandomFactForNotif(startCat, 'st_' + id + '_' + dateKey)}`,
            schedule: { at: startAt, allowWhileIdle: true },
            channelId: 'guardian_live_start_v5',
            sound: 'f1_radio.mp3',
            smallIcon: 'ic_stat_icon',
            extra: { ...extraPayload, phase: 'start' }
          });
        }
      }

      // 2. END PUSH: Fires when block ends with ✓ Done / ✕ Crossed buttons + Low Honor sound + wakes idle phone
      if (task.end) {
        const [eh, em] = task.end.split(':').map(Number);
        const endAt = new Date(targetDate);
        endAt.setHours(eh, em, 0, 0);
        if (endAt > now) {
          const endPunch = (typeof pickRealityLine === 'function') ? pickRealityLine('discipline', 'en_' + id + '_' + dateKey) : 'Mark ✓ Done or ✕ Crossed.';
          notifications.push({
            id: idFromString('end_' + id + '_' + dateKey),
            title: `${title} — Ended`,
            body: `${getCountdownNotifTag()} · ${timeWindow} · ${endPunch}`,
            schedule: { at: endAt, allowWhileIdle: true },
            actionTypeId: 'ROUTINE_END',
            channelId: 'guardian_live_end_v5',
            sound: 'f1_radio.mp3',
            smallIcon: 'ic_stat_icon',
            extra: { ...extraPayload, phase: 'end' }
          });
        }
      }
    });


    // 3. DAILY RANDOM REALITY-CHECK PINGS (Diet, Study, Discipline — pessimistic push)
    const dailyRealitySlots = [
      { h: 10, m: 30, cat: 'study',      tag: 'Study Reality Check' },
      { h: 13, m: 45, cat: 'diet',       tag: 'Diet Reality Check' },
      { h: 20, m: 30, cat: 'discipline', tag: 'Guardian Reality Check' }
    ];
    dailyRealitySlots.forEach(slot => {
      const pingAt = new Date(targetDate);
      pingAt.setHours(slot.h, slot.m, 0, 0);
      if (pingAt > now) {
        const line = (typeof pickRealityLine === 'function')
          ? pickRealityLine(slot.cat, `ping_${slot.cat}_${dateKey}`)
          : 'Stop negotiating with your own laziness. Do the work.';
        notifications.push({
          id: idFromString(`reality_${slot.cat}_${dateKey}`),
          title: slot.tag,
          body: line,
          largeBody: line,
          summaryText: getCountdownNotifTag(),
          schedule: { at: pingAt, allowWhileIdle: true },
          channelId: 'guardian_reality_v5',
          sound: 'f1_radio.mp3',
          smallIcon: 'ic_stat_icon',
          extra: { phase: 'reality', cat: slot.cat }
        });
      }
    });

    if (dayName === 'Sunday') {
      const reportAt = new Date(targetDate);
      reportAt.setHours(20, 0, 0, 0);
      if (reportAt > now) {
        notifications.push({
          id: idFromString('weeklyreport_' + dateKey),
          title: 'Weekly Report Ready',
          body: 'Your week is complete — tap to review your score and strength delta.',
          schedule: { at: reportAt, allowWhileIdle: true },
          channelId: 'guardian_high_honor_v4',
          sound: 'honor_high.mp3',
          smallIcon: 'ic_stat_icon'
        });
      }
    }
  }

  let scheduledTotal = 0;
  for (let i = 0; i < notifications.length; i += 40) {
    const r = await safeScheduleNotifications(LN, notifications.slice(i, i + 40));
    if (r.ok) scheduledTotal += r.count;
  }
  window._scheduledAlarmCount = scheduledTotal;
  return scheduledTotal;
}

async function nativeHandleAction(actionId, extra) {
  if (!extra || !extra.taskId) return;
  const status = actionId === 'done' ? 'done' : actionId === 'skipped' ? 'skipped' : null;
  if (!status) return;
  const id = extra.taskId + '_' + extra.date;
  const s = (await idbGet('gr_state')) || defaultState();
  if (s.logs.find(l => l.id === id)) return;
  const weight = PRIORITY[extra.priority] || PRIORITY.unscored;
  const delta = status === 'done' ? weight.done : weight.skip;
  s.points = Math.max(0, (s.points || 0) + delta);
  s.logs.push({
    id, day: extra.day, date: extra.date, subject: extra.subject,
    label: extra.label || extra.name, priority: extra.priority,
    status, delta, ts: Date.now(), reason: null
  });
  await idbSet('gr_state', s);
  if (status === 'done' && typeof playHonorHigh === 'function') playHonorHigh();
  if (status === 'skipped' && typeof playHonorLow === 'function') playHonorLow();
  if (status === 'skipped') {
    const relevant = s.logs.filter(l => l.subject === extra.subject && l.priority !== 'unscored').slice().sort((a,b) => a.ts - b.ts);
    let streak = 0;
    for (let i = relevant.length - 1; i >= 0; i--) { if (relevant[i].status === 'skipped') streak++; else break; }
    if (streak >= 3) {
      const LN = getLocalNotifications();
      if (LN) {
        await LN.schedule({ notifications: [{
          id: Math.floor(Math.random()*1000000),
          title: 'This is becoming a pattern',
          body: `You crossed/skipped ${extra.label || extra.name} ${streak} times in a row.`,
          schedule: { at: new Date(Date.now() + 1500), allowWhileIdle: true },
          channelId: 'guardian_low_honor_v5', sound: 'honor_low.mp3', smallIcon: 'ic_stat_icon'
        }]});
      }
    }
  }
  if (typeof refreshStateFromDB === 'function') {
    await refreshStateFromDB();
    if (typeof renderHeader === 'function') renderHeader();
    if (typeof renderDashboard === 'function') renderDashboard();
  }
}

async function nativeSendTestStartPush() {
  if (typeof playF1Radio === 'function') playF1Radio();
  const LN = getLocalNotifications();
  if (isNative() && LN) {
    const perm = await nativeEnsurePermission();
    if (perm !== 'granted') return false;
    const r = await safeScheduleNotifications(LN, [{
      id: Math.floor(Math.random() * 1000000) + 10,
      title: 'Industrial & Business Management (IPE 4203)',
      body: `${getCountdownNotifTag()} · 7:30 PM – 9:00 PM · ${getRandomFactForNotif('study')}`,
      schedule: { at: new Date(Date.now() + 3000), allowWhileIdle: true },
      channelId: 'guardian_live_start_v5',
      sound: 'f1_radio.mp3',
      smallIcon: 'ic_stat_icon',
      extra: { phase: 'start' }
    }]);
    return r.ok;
  }
  return false;
}

async function nativeSendTestEndPush() {
  if (typeof playF1Radio === 'function') playF1Radio();
  const LN = getLocalNotifications();
  if (isNative() && LN) {
    const perm = await nativeEnsurePermission();
    if (perm !== 'granted') return false;
    const r = await safeScheduleNotifications(LN, [{
      id: Math.floor(Math.random() * 1000000) + 20,
      title: 'Industrial & Business Management (IPE 4203) — Ended',
      body: `${getCountdownNotifTag()} · 7:30 PM – 9:00 PM · ${getRandomFactForNotif('discipline')}`,
      schedule: { at: new Date(Date.now() + 3000), allowWhileIdle: true },
      actionTypeId: 'ROUTINE_END',
      channelId: 'guardian_live_end_v5',
      sound: 'f1_radio.mp3',
      smallIcon: 'ic_stat_icon',
      extra: {
        day: DAYS[new Date().getDay()],
        taskId: 'test_ipe4203',
        name: 'Industrial & Business Management (IPE 4203)',
        timeWindow: '7:30 PM – 9:00 PM',
        priority: 'high',
        subject: 'IPE 4203',
        label: 'Industrial & Business Management (IPE 4203)',
        date: todayKey()
      }
    }]);
    return r.ok;
  }
  return false;
}


async function nativeSendTestRealityPush() {
  if (typeof playF1Radio === 'function') playF1Radio();
  const cats = ['diet', 'study', 'workout', 'discipline'];
  const cat = cats[Math.floor(Math.random() * cats.length)];
  const labels = { diet: 'Diet Reality Check', study: 'Study Reality Check', workout: 'Training Reality Check', discipline: 'Guardian Reality Check' };
  const body = (typeof pickRealityLine === 'function') ? pickRealityLine(cat) : 'Stop negotiating with your own laziness.';
  const title = labels[cat] || 'Guardian Reality Check';
  const LN = getLocalNotifications();
  if (isNative() && LN) {
    const perm = await nativeEnsurePermission();
    if (perm !== 'granted') return { native: false, perm, title, body };
    const r = await safeScheduleNotifications(LN, [{
      id: Math.floor(Math.random() * 1000000) + 30,
      title,
      body,
      largeBody: body,
      summaryText: getCountdownNotifTag(),
      schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true },
      channelId: 'guardian_reality_v5',
      sound: 'f1_radio.mp3',
      smallIcon: 'ic_stat_icon',
      autoCancel: true,
      extra: { phase: 'reality', cat }
    }]);
    return { native: r.ok, title, body };
  }
  return { native: false, title, body };
}

async function initNativeNotifications() {
  if (!isNative()) return;
  await nativeRegisterSoundChannels();
  await nativeRegisterActionTypes();
  const LN = getLocalNotifications();
  LN.addListener('localNotificationReceived', (notif) => {
    const phase = notif && notif.extra && notif.extra.phase;
    if (phase === 'reality' && typeof playF1Radio === 'function') {
      playF1Radio();
    } else if ((phase === 'start' || phase === 'end') && typeof playF1Radio === 'function') {
      playF1Radio();
    }
  });
  LN.addListener('localNotificationActionPerformed', (event) => {
    nativeHandleAction(event.actionId, event.notification && event.notification.extra);
  });
  let perm = await nativeCheckPermission();
  if (perm === 'prompt' || perm === 'prompt-with-rationale') {
    try { perm = await nativeRequestPermission(); } catch (e) {}
  }
  await stateReady;
  let count = 0;
  if (perm === 'granted') {
    await nativeRegisterSoundChannels();
    await nativeRegisterActionTypes();
    count = await nativeScheduleRoutine();
  }
  if (typeof updateNotifRow === 'function') updateNotifRow(perm, count);
}
document.addEventListener('DOMContentLoaded', () => { initNativeNotifications(); });
