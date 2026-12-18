// ===== GUARDIAN v2.1 - NEXT-GEN FEATURE MODULES =====
// Focus/Pomodoro Timer, Auto Workout Rest Timer, In-App Routine Editor,
// Attendance (75% Margin) + Syllabus Checklist, Thesis Milestone Pipeline,
// and 1-Tap Saved Meal Combos.

// =========================================================================
// 1. LIVE FOCUS / POMODORO SLOT TIMER (with Screen Wake Lock + Web Audio)
// =========================================================================
let _focusTask = null;
let _focusTotalSec = 25 * 60;
let _focusRemSec = 25 * 60;
let _focusInterval = null;
let _focusRunning = false;
let _wakeLock = null;

async function acquireWakeLock() {
  try {
    if ('wakeLock' in navigator && !_wakeLock) {
      _wakeLock = await navigator.wakeLock.request('screen');
      _wakeLock.addEventListener('release', () => { _wakeLock = null; });
    }
  } catch (e) {}
}
function releaseWakeLock() {
  if (_wakeLock) { try { _wakeLock.release(); } catch (e) {} _wakeLock = null; }
}

function fmtMMSS(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function renderFocusTimerUI() {
  const timeEl = $('#focusTimeText');
  const ringEl = $('#focusRingProgress');
  const playBtn = $('#focusPlayPauseBtn');
  if (!timeEl || !ringEl) return;
  timeEl.textContent = fmtMMSS(_focusRemSec);
  const r = 74, circ = 2 * Math.PI * r;
  const pct = _focusTotalSec > 0 ? (_focusRemSec / _focusTotalSec) : 0;
  ringEl.setAttribute('stroke-dasharray', circ);
  ringEl.setAttribute('stroke-dashoffset', circ * (1 - pct));
  if (playBtn) {
    playBtn.innerHTML = _focusRunning ? `${svgIcon('pause', 16)} Pause` : `${svgIcon('play', 16)} Start`;
  }
}

function openFocusTimer(dayName, task) {
  stopFocusTimer();
  _focusTask = { dayName, task };
  const subj = SUBJECTS[task.subject] || { name: task.subject, accent: '#d4c4a8' };
  const title = task.label || subj.name;
  $('#focusTaskTitle').textContent = title;
  $('#focusTaskSub').textContent = `${fmtTime(task.start)} – ${fmtTime(task.end)}`;
  $('#focusTaskIcon').innerHTML = subjectBadgeHtml(task.subject, 18);
  $('#focusRingProgress').setAttribute('stroke', subj.accent || '#d4c4a8');

  // Default to remaining slot duration (clamped 5..90m) or 25m Pomodoro
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const remMin = parseMinutes(task.end) - nowMin;
  const initMin = (remMin >= 5 && remMin <= 90) ? remMin : 25;
  setFocusDuration(initMin);
  $('#focusModal').classList.add('show');
}

function setFocusDuration(minutes) {
  stopFocusTimer();
  _focusTotalSec = Math.max(60, Math.round(minutes * 60));
  _focusRemSec = _focusTotalSec;
  renderFocusTimerUI();
}

function toggleFocusTimer() {
  if (_focusRunning) {
    stopFocusTimer();
  } else {
    if (_focusRemSec <= 0) _focusRemSec = _focusTotalSec;
    _focusRunning = true;
    window._focusEndTs = Date.now() + (_focusRemSec * 1000);
    if (typeof nativeScheduleFocusTimerEnd === 'function') {
      const tTitle = (_focusTask && _focusTask.task) ? (_focusTask.task.label || _focusTask.task.subject) : 'Focus Timer';
      nativeScheduleFocusTimerEnd(tTitle, _focusRemSec);
    }
    acquireWakeLock();
    if (typeof hapticLight === 'function') hapticLight();
    const tickFocus = () => {
      if (!_focusRunning || !window._focusEndTs) return;
      _focusRemSec = Math.max(0, Math.ceil((window._focusEndTs - Date.now()) / 1000));
      renderFocusTimerUI();
      if (_focusRemSec <= 0) {
        stopFocusTimer();
        if (typeof playChimeComplete === 'function') playChimeComplete();
        if (typeof hapticSuccess === 'function') hapticSuccess();
        showToast('Focus block complete.');
      }
    };
    window._tickFocusBgSync = tickFocus;
    _focusInterval = setInterval(tickFocus, 500);
    renderFocusTimerUI();
  }
}

function stopFocusTimer() {
  if (_focusInterval) { clearInterval(_focusInterval); _focusInterval = null; }
  _focusRunning = false;
  releaseWakeLock();
  renderFocusTimerUI();
}

function closeFocusTimer() {
  stopFocusTimer();
  $('#focusModal')?.classList.remove('show');
}

$('#focusPlayPauseBtn')?.addEventListener('click', toggleFocusTimer);
$('#focusResetBtn')?.addEventListener('click', () => {
  stopFocusTimer();
  _focusRemSec = _focusTotalSec;
  renderFocusTimerUI();
});
$('#focusCloseBtn')?.addEventListener('click', closeFocusTimer);
$('#focusFinishDoneBtn')?.addEventListener('click', async () => {
  if (_focusTask) {
    const { dayName, task } = _focusTask;
    closeFocusTimer();
    await handleLog(dayName, task, 'done');
  } else {
    closeFocusTimer();
  }
});
$$('.focus-preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.focus-preset-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    setFocusDuration(parseInt(btn.dataset.mins, 10) || 25);
  });
});

// =========================================================================
// 2. WORKOUT AUTO REST TIMER (Floating Non-Intrusive Bar)
// =========================================================================
let _restSec = 0;
let _restInterval = null;

function renderRestBar() {
  const bar = $('#restTimerBar');
  const txt = $('#restTimeText');
  if (!bar || !txt) return;
  if (_restSec <= 0) {
    bar.classList.remove('show');
    return;
  }
  bar.classList.add('show');
  txt.textContent = fmtMMSS(_restSec);
}

function startRestTimer(seconds = 90) { /* rest timer disabled */ return;
  stopRestTimer();
  _restSec = seconds;
  renderRestBar();
  _restInterval = setInterval(() => {
    _restSec--;
    if (_restSec <= 0) {
      stopRestTimer();
      if (typeof playChimeRestDone === 'function') playChimeRestDone();
      if (typeof hapticSuccess === 'function') hapticSuccess();
      showToast('Rest complete - next set.');
    } else {
      renderRestBar();
    }
  }, 1000);
}

function stopRestTimer() {
  if (_restInterval) { clearInterval(_restInterval); _restInterval = null; }
  _restSec = 0;
  renderRestBar();
}

$('#restAdd15Btn')?.addEventListener('click', () => { _restSec += 15; renderRestBar(); });
$('#restSkipBtn')?.addEventListener('click', stopRestTimer);
$$('.rest-preset-btn').forEach(btn => {
  btn.addEventListener('click', () => startRestTimer(parseInt(btn.dataset.sec, 10) || 90));
});

// =========================================================================
// 3. IN-APP ROUTINE EDITOR
// =========================================================================
function populateRoutineEditorSubjects() {
  const sel = $('#reSubject');
  if (!sel || sel.childElementCount) return;
  sel.innerHTML = Object.entries(SUBJECTS)
    .map(([k, s]) => `<option value="${k}">${escapeHtml(s.name)}</option>`)
    .join('');
}

function renderRoutineEditor() {
  populateRoutineEditorSubjects();
  const day = $('#reDaySelect')?.value || DAYS[new Date().getDay()];
  const tasks = getRoutineForDay(day);
  const wrap = $('#reSlotList');
  if (!wrap) return;

  wrap.innerHTML = tasks.length ? tasks.map((t, i) => {
    const subjName = SUBJECTS[t.subject] ? SUBJECTS[t.subject].name : t.subject;
    return `
      <div class="history-item">
        <div class="re-slot-info">
          ${subjectBadgeHtml(t.subject, 14)}
          <div>
            <strong>${escapeHtml(t.label || subjName)}</strong>
            <div class="hist-sub">${fmtTime(t.start)} – ${fmtTime(t.end)} · ${PRIORITY[t.priority].label}</div>
          </div>
        </div>
        <button class="ex-remove-btn re-del-btn" data-day="${day}" data-idx="${i}" aria-label="Delete slot">${svgIcon('x', 14)}</button>
      </div>
    `;
  }).join('') : '<div class="empty">No slots on this day. Add one below.</div>';

  wrap.querySelectorAll('.re-del-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      await removeRoutineSlot(btn.dataset.day, +btn.dataset.idx);
      renderRoutineEditor();
      renderRoutineWeek();
      renderDashboard();
      showToast('Slot removed.');
    });
  });
}

$('#reDaySelect')?.addEventListener('change', renderRoutineEditor);

$('#reAddForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const day = $('#reDaySelect').value;
  const start = $('#reStart').value;
  const end = $('#reEnd').value;
  const subject = $('#reSubject').value;
  const label = $('#reLabel').value;
  const priority = $('#rePriority').value;
  if (!start || !end) { showToast('Pick start and end times.'); return; }
  await addRoutineSlot(day, start, end, subject, label, priority);
  $('#reLabel').value = '';
  renderRoutineEditor();
  renderRoutineWeek();
  renderDashboard();
  showToast(`Added to ${day}.`);
});

$('#reResetBtn')?.addEventListener('click', async () => {
  if (!confirm('Reset your entire routine back to the Spring 2026 (Group B2) default?')) return;
  await resetRoutineToDefault();
  renderRoutineEditor();
  renderRoutineWeek();
  renderDashboard();
  showToast('Routine reset to Spring 2026 default.');
});

// =========================================================================
// 4. ATTENDANCE (75% MARGIN) & SYLLABUS CHECKLIST (Grades Sub-Tabs)
// =========================================================================
function renderAttendance() {
  const wrap = $('#attendanceList');
  if (!wrap) return;
  // Theory courses ONLY (3.0 credits) — mandatory Sessional Labs (1.5 cr) excluded
  const theoryCourses = SEMESTER_COURSES.filter(c => (c.credits || 0) >= 3.0);
  const allStats = theoryCourses.map(c => ({ course: c, st: calcAustAttendanceMarks(c.key) }));
  const tracked = allStats.filter(x => x.st.totalHeld > 0);
  const avgMarks = tracked.length
    ? (tracked.reduce((s, x) => s + x.st.marksPace, 0) / tracked.length).toFixed(1)
    : '—';
  const totalPresentAll = allStats.reduce((s, x) => s + x.st.totalAtt, 0);
  const totalHeldAll = allStats.reduce((s, x) => s + x.st.totalHeld, 0);

  const summaryHtml = `
    <div class="att-summary-banner">
      <div>
        <div class="att-sum-title">14-Week Theory Attendance Marks</div>
        <div class="att-sum-sub">Part A (14) + Part B (14) · ≤14 scales /14→10 · 15–28 scales /28→10</div>
      </div>
      <div class="att-sum-right">
        <div class="att-sum-score">${avgMarks}<span>/10</span></div>
        <div class="att-sum-meta">${totalPresentAll}/${totalHeldAll} classes</div>
      </div>
    </div>
  `;

  const cardsHtml = allStats.map(({ course: c, st }) => {
    const barColor = st.status === 'safe' ? '#10b981' : st.status === 'warn' ? '#f59e0b' : st.status === 'danger' ? '#ef4444' : '#475569';
    const pctText = st.pacePct !== null ? `${st.pacePct}%` : '—';
    const scaleTag = st.scaleDenom === 14 ? 'Part A Scale (÷14 → 10)' : 'Full 14-Wk Scale (÷28 → 10)';
    return `
      <div class="att-card att-theory-card">
        <div class="att-top">
          ${subjectBadgeHtml(c.subject, 16)}
          <div class="att-info">
            <div class="course-name">${escapeHtml(c.code)} — ${escapeHtml(c.name)}</div>
            <div class="att-note status-${st.status}">
              ${st.totalHeld > 0
                ? `${scaleTag} · Locked: <strong>${st.marksLocked}/10</strong> · Pace: <strong>${st.marksPace}/10</strong> (Slab ${st.slab}/10)`
                : 'No classes logged yet · Tap Part A or Part B below'}
            </div>
          </div>
          <div class="att-marks-pill" style="border-color:${barColor}66; color:${barColor};">
            <div class="att-mp-val">${st.totalHeld > 0 ? st.marksLocked : '0'}<span>/10</span></div>
            <div class="att-mp-pct">${pctText}</div>
          </div>
        </div>

        <div class="macro-track" style="margin:8px 0 10px;">
          <div class="macro-fill" style="width:${st.pacePct || 0}%; background:${barColor};"></div>
        </div>

        <div class="att-parts-grid">
          <div class="att-part-box">
            <div class="att-part-head">
              <span class="att-part-lbl">Part A (14 Wks)</span>
              <span class="att-part-cnt">${st.rec.partA.attended}/${st.rec.partA.total} <small>(max 14)</small></span>
            </div>
            <div class="att-part-btns">
              <button class="att-btn present" data-key="${c.key}" data-part="A" ${st.rec.partA.total >= 14 ? 'disabled' : ''}>${svgIcon('check', 12)} +P</button>
              <button class="att-btn absent" data-key="${c.key}" data-part="A" ${st.rec.partA.total >= 14 ? 'disabled' : ''}>${svgIcon('x', 12)} +A</button>
              <button class="att-btn undo" data-key="${c.key}" data-part="A" aria-label="Undo Part A">${svgIcon('rotateCcw', 12)}</button>
            </div>
          </div>

          <div class="att-part-box">
            <div class="att-part-head">
              <span class="att-part-lbl">Part B (14 Wks)</span>
              <span class="att-part-cnt">${st.rec.partB.attended}/${st.rec.partB.total} <small>(max 14)</small></span>
            </div>
            <div class="att-part-btns">
              <button class="att-btn present" data-key="${c.key}" data-part="B" ${st.rec.partB.total >= 14 ? 'disabled' : ''}>${svgIcon('check', 12)} +P</button>
              <button class="att-btn absent" data-key="${c.key}" data-part="B" ${st.rec.partB.total >= 14 ? 'disabled' : ''}>${svgIcon('x', 12)} +A</button>
              <button class="att-btn undo" data-key="${c.key}" data-part="B" aria-label="Undo Part B">${svgIcon('rotateCcw', 12)}</button>
            </div>
          </div>
        </div>

        <div class="att-foot-row">
          <span class="hist-sub">Total: <strong>${st.totalAtt}/${st.totalHeld}</strong> of ${st.scaleDenom} · Max possible: <strong>${st.maxPossibleMarks}/10</strong></span>
          <button class="att-reset-link" data-reset="${c.key}">Reset</button>
        </div>
      </div>
    `;
  }).join('');

  const labNote = `<div class="att-lab-note">Mandatory sessional labs (IPE 4206 Simulation Lab, IPE 4208 Seminar) are excluded from the theory attendance marks calculator.</div>`;

  wrap.innerHTML = summaryHtml + cardsHtml + labNote;

  wrap.querySelectorAll('.att-btn.present').forEach(b => b.addEventListener('click', async () => {
    if (typeof hapticLight === 'function') hapticLight();
    await markTheoryAttendance(b.dataset.key, b.dataset.part, true);
    renderAttendance();
  }));
  wrap.querySelectorAll('.att-btn.absent').forEach(b => b.addEventListener('click', async () => {
    if (typeof hapticLight === 'function') hapticLight();
    await markTheoryAttendance(b.dataset.key, b.dataset.part, false);
    renderAttendance();
  }));
  wrap.querySelectorAll('.att-btn.undo').forEach(b => b.addEventListener('click', async () => {
    await undoTheoryAttendance(b.dataset.key, b.dataset.part);
    renderAttendance();
  }));
  wrap.querySelectorAll('.att-reset-link').forEach(b => b.addEventListener('click', async () => {
    if (!confirm('Reset Part A & Part B attendance for this course?')) return;
    await resetTheoryAttendance(b.dataset.reset);
    renderAttendance();
  }));
}

function renderSyllabus() {
  const wrap = $('#syllabusList');
  if (!wrap) return;
  wrap.innerHTML = SEMESTER_COURSES.map(c => {
    const topics = state.syllabus[c.key] || [];
    const doneCount = topics.filter(t => t.done).length;
    const pct = topics.length ? Math.round((doneCount / topics.length) * 100) : 0;
    return `
      <div class="syl-card">
        <div class="day-title-row">
          <span class="mat-title-with-ico">${subjectBadgeHtml(c.subject, 14)} <span class="day-title">${escapeHtml(c.code)}</span></span>
          <span class="hist-sub">${doneCount}/${topics.length} (${pct}%)</span>
        </div>
        <div class="macro-track" style="margin:6px 0 10px;">
          <div class="macro-fill" style="width:${pct}%; background:${SUBJECTS[c.subject]?.accent || '#d4c4a8'};"></div>
        </div>
        <div class="syl-items">
          ${topics.length ? topics.map(t => `
            <div class="syl-row ${t.done ? 'done' : ''}">
              <label class="syl-check-label">
                <input type="checkbox" class="syl-chk" data-course="${c.key}" data-id="${t.id}" ${t.done ? 'checked' : ''}>
                <span>${escapeHtml(t.title)}</span>
              </label>
              <button class="ex-remove-btn syl-del" data-course="${c.key}" data-id="${t.id}" aria-label="Delete">${svgIcon('x', 13)}</button>
            </div>
          `).join('') : '<div class="empty" style="padding:4px 0;">No chapters added yet.</div>'}
        </div>
        <form class="inline-add-form syl-add-form" data-course="${c.key}" style="margin-top:8px;">
          <input type="text" class="syl-input" placeholder="Add chapter or topic...">
          <button type="submit">Add</button>
        </form>
      </div>
    `;
  }).join('');

  wrap.querySelectorAll('.syl-chk').forEach(chk => chk.addEventListener('change', async () => {
    if (typeof hapticLight === 'function') hapticLight();
    await toggleSyllabusTopic(chk.dataset.course, chk.dataset.id);
    renderSyllabus();
  }));
  wrap.querySelectorAll('.syl-del').forEach(btn => btn.addEventListener('click', async () => {
    await removeSyllabusTopic(btn.dataset.course, btn.dataset.id);
    renderSyllabus();
  }));
  wrap.querySelectorAll('.syl-add-form').forEach(form => form.addEventListener('submit', async e => {
    e.preventDefault();
    const inp = form.querySelector('.syl-input');
    if (!inp.value.trim()) return;
    await addSyllabusTopic(form.dataset.course, inp.value);
    renderSyllabus();
  }));
}

// =========================================================================
// 5. THESIS MILESTONE PIPELINE
// =========================================================================
function renderThesisMilestones() {
  const wrap = $('#thesisMilestoneList');
  const bar = $('#thesisProgressFill');
  const pctLbl = $('#thesisProgressPct');
  if (!wrap) return;

  const pct = thesisProgressPct();
  if (bar) bar.style.width = pct + '%';
  if (pctLbl) pctLbl.textContent = pct + '%';

  const list = state.thesisMilestones || [];
  wrap.innerHTML = list.map((m, idx) => {
    const label = m.status === 'done' ? 'Done' : m.status === 'in_progress' ? 'Active' : 'Pending';
    return `
      <div class="ms-row status-${m.status}">
        <button class="ms-pill" data-id="${m.id}" title="Tap to cycle status">
          <span class="ms-step">${idx + 1}</span>
          <span class="ms-title">${escapeHtml(m.title)}</span>
          <span class="ms-badge ${m.status}">${label}</span>
        </button>
        <button class="ex-remove-btn ms-del" data-id="${m.id}" aria-label="Remove">${svgIcon('x', 13)}</button>
      </div>
    `;
  }).join('');

  wrap.querySelectorAll('.ms-pill').forEach(btn => btn.addEventListener('click', async () => {
    const updated = await cycleMilestoneStatus(btn.dataset.id);
    if (updated?.status === 'done') {
      if (typeof hapticSuccess === 'function') hapticSuccess();
      if (thesisProgressPct() === 100) fireCelebration('#d4c4a8', true);
    } else if (typeof hapticLight === 'function') {
      hapticLight();
    }
    renderThesisMilestones();
  }));
  wrap.querySelectorAll('.ms-del').forEach(btn => btn.addEventListener('click', async () => {
    await removeThesisMilestone(btn.dataset.id);
    renderThesisMilestones();
  }));
}

$('#thesisMilestoneForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const inp = $('#thesisMilestoneInput');
  if (!inp.value.trim()) return;
  await addThesisMilestone(inp.value);
  inp.value = '';
  renderThesisMilestones();
});

// =========================================================================
// 6. SAVED MEAL COMBOS (1-Tap Full Meal Logging)
// =========================================================================
function renderMealCombos() {
  const wrap = $('#mealCombosList');
  if (!wrap) return;
  const combos = state.mealCombos || [];
  wrap.innerHTML = combos.length ? combos.map(c => `
    <div class="combo-chip">
      <button class="combo-log-btn" data-id="${c.id}">
        <strong>${escapeHtml(c.name)}</strong>
        <span>${c.calories} cal · P${c.protein} C${c.carbs} F${c.fat}</span>
      </button>
      <button class="ex-remove-btn combo-del" data-id="${c.id}" aria-label="Remove combo">${svgIcon('x', 12)}</button>
    </div>
  `).join('') : '<div class="empty">No saved combos yet.</div>';

  wrap.querySelectorAll('.combo-log-btn').forEach(btn => btn.addEventListener('click', async () => {
    if (typeof hapticLight === 'function') hapticLight();
    const logged = await logMealCombo(btn.dataset.id);
    if (logged) {
      showToast(`Logged ${logged.name} (${logged.calories} kcal).`);
      renderNutrition();
    }
  }));
  wrap.querySelectorAll('.combo-del').forEach(btn => btn.addEventListener('click', async () => {
    await removeMealCombo(btn.dataset.id);
    renderMealCombos();
  }));
}

$('#saveComboBtn')?.addEventListener('click', async () => {
  const name = $('#mealName').value.trim();
  if (!name) { showToast('Enter a meal name and macros first.'); return; }
  await addMealCombo(name, $('#mealCalories').value, $('#mealProtein').value, $('#mealCarbs').value, $('#mealFat').value);
  showToast(`Saved combo: ${name}`);
  renderMealCombos();
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && typeof window._tickFocusBgSync === 'function') {
    window._tickFocusBgSync();
  }
});
