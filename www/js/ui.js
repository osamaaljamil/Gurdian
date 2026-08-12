// ===== RENDERING =====
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

function fmtTime(t) {
  const [h,m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2,'0')} ${ampm}`;
}

// ---- Animation helpers ----
const _numAnimFrames = new WeakMap();
function animateNumber(el, to, opts = {}) {
  if (!el) return;
  const duration = opts.duration || 500;
  const suffix = opts.suffix || '';
  const from = parseInt(el.dataset.animVal || '0', 10) || 0;
  if (from === to) { el.textContent = to + suffix; el.dataset.animVal = to; return; }
  const prevFrame = _numAnimFrames.get(el);
  if (prevFrame) cancelAnimationFrame(prevFrame);
  const start = performance.now();
  function step(now) {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = Math.round(from + (to - from) * eased);
    el.textContent = val + suffix;
    if (p < 1) { _numAnimFrames.set(el, requestAnimationFrame(step)); }
    else { el.dataset.animVal = to; }
  }
  _numAnimFrames.set(el, requestAnimationFrame(step));
}

function animateCanvasDraw(drawFn, duration = 450) {
  const start = performance.now();
  function step(now) {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    drawFn(eased);
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

let _lastTierIdx = null;

function renderHeader() {
  const idx = currentTierIndex(state.points);
  const tier = TIERS[idx];
  const nxt = nextTier(idx);
  $('#tierBadge').textContent = tier.name;
  $('#tierGem').textContent = `${tier.gem} · ${tier.rarity}`;
  $('#tierBadge').style.borderColor = tier.color;
  $('#tierBadge').style.color = tier.color;
  $('#tierBadge').style.setProperty('--glow', (tier.glow || 10) + 'px');
  document.documentElement.style.setProperty('--glow-color', tier.color);
  $('#tierBadge').classList.toggle('tier-pulse', idx >= 8); // S and above
  animateNumber($('#pointsNow'), state.points);
  if (nxt) {
    const span = nxt.threshold - tier.threshold;
    const have = state.points - tier.threshold;
    const pct = Math.min(100, Math.round((have/span)*100));
    $('#progressFill').style.width = pct + '%';
    $('#progressFill').style.background = nxt.color;
    $('#progressLabel').textContent = `${have}/${span} to ${nxt.name} (${nxt.gem} · ${nxt.rarity})`;
  } else {
    $('#progressFill').style.width = '100%';
    $('#progressFill').style.background = tier.color;
    $('#progressLabel').textContent = 'Peak tier reached.';
  }

  if (_lastTierIdx !== null && idx > _lastTierIdx) {
    const badge = $('#tierBadge');
    badge.classList.remove('tier-levelup'); void badge.offsetWidth; // restart animation
    badge.classList.add('tier-levelup');
    setTimeout(() => badge.classList.remove('tier-levelup'), 1400);
    if (typeof hapticSuccess === 'function') hapticSuccess();
    showToast(`Ranked up — ${tier.name} · ${tier.gem} · ${tier.rarity}.`);
  }
  _lastTierIdx = idx;
}

function getTodayTasks() {
  const dayName = DAYS[new Date().getDay()];
  return { dayName, tasks: ROUTINE[dayName] || [] };
}

function isLoggedToday(task, dayName) {
  const id = taskId(dayName, task) + '_' + todayKey();
  return state.logs.find(l => l.id === id);
}

function renderCountdown() {
  const c = semesterCountdown();
  const el = $('#countdownBox');
  if (!el) return;
  el.className = 'countdown-box phase-' + c.phase;
  el.innerHTML = `
    <div class="cd-days" id="cdDaysNum">0</div>
    <div class="cd-label">${c.label}</div>
    <div class="cd-message">${c.message}</div>
  `;
  animateNumber($('#cdDaysNum'), c.days, { duration: 700 });
}

function renderHealthCheckBanner() {
  const el = $('#healthCheckBanner');
  if (!el) return;
  const issues = healthCheck();
  if (!issues.length) { el.innerHTML = ''; return; }

  el.innerHTML = issues.map(issue => `
    <div class="health-banner ${issue.type}">
      <span class="health-banner-icon">${issue.type === 'workout' ? '●' : '◆'}</span>
      <span class="health-banner-text">${issue.text}</span>
    </div>
  `).join('');

  el.querySelectorAll('.health-banner').forEach(b => {
    b.addEventListener('click', () => showTab('workout'));
  });
}

function renderDashboard() {
  renderHealthCheckBanner();
  const { dayName, tasks } = getTodayTasks();
  $('#todayLabel').textContent = dayName;
  const list = $('#todayTaskList');
  list.innerHTML = '';
  const now = new Date();
  const nowMin = now.getHours()*60 + now.getMinutes();

  tasks.forEach(task => {
    const logged = isLoggedToday(task, dayName);
    const [sh, sm] = task.start.split(':').map(Number);
    const startMin = sh*60+sm;
    const isNow = Math.abs(nowMin - startMin) <= 15;
    const isPast = nowMin > startMin + 30;

    const row = document.createElement('div');
    row.className = 'task-row' + (logged ? ' logged-'+logged.status : '') + (isNow && !logged ? ' active-now' : '') + (logged && logged.id === _justLoggedId ? ' just-logged' : '');
    row.innerHTML = `
      <div class="task-time">${fmtTime(task.start)}</div>
      <div class="task-info">
        <div class="task-name">${task.label || SUBJECTS[task.subject].name}</div>
        <div class="task-meta pri-${task.priority}">${PRIORITY[task.priority].label}${task.optional ? ' · optional' : ''}</div>
      </div>
      <div class="task-actions"></div>
    `;
    const actions = row.querySelector('.task-actions');
    if (logged) {
      const tag = document.createElement('span');
      tag.className = 'status-tag ' + logged.status;
      tag.textContent = logged.status === 'done' ? 'DONE' : 'SKIPPED';
      tag.title = 'Tap to fix a mis-tap';
      tag.onclick = () => handleToggleStatus(logged.id);
      actions.appendChild(tag);
    } else {
      const doneBtn = document.createElement('button');
      doneBtn.className = 'btn-done'; doneBtn.textContent = '✓';
      doneBtn.onclick = () => handleLog(dayName, task, 'done');
      const skipBtn = document.createElement('button');
      skipBtn.className = 'btn-skip'; skipBtn.textContent = '✕';
      skipBtn.onclick = () => openSkipReason(dayName, task);
      const stuckBtn = document.createElement('button');
      stuckBtn.className = 'btn-stuck'; stuckBtn.textContent = '?';
      stuckBtn.title = "I'm stuck";
      stuckBtn.onclick = () => openStuck();
      actions.appendChild(doneBtn);
      actions.appendChild(skipBtn);
      actions.appendChild(stuckBtn);
    }
    list.appendChild(row);
  });

  // streak: consecutive days with >=1 done and 0 skipped high-priority in last N days (simple version)
  animateNumber($('#streakCount'), computeStreak());
  if (_justLoggedId) setTimeout(() => { _justLoggedId = null; }, 700);
}

function computeStreak() {
  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const d = new Date(); d.setDate(d.getDate()-i);
    const key = todayKey(d);
    const dayLogs = state.logs.filter(l => l.date === key && l.priority !== 'unscored');
    if (dayLogs.length === 0) { if (i===0) continue; else break; }
    const anySkip = dayLogs.some(l => l.status === 'skipped');
    if (anySkip) break;
    streak++;
  }
  return streak;
}

let _justLoggedId = null;

async function handleLog(dayName, task, status, reason) {
  const entry = await logTask(dayName, task, status, reason);
  if (!entry) return;
  _justLoggedId = entry.id;
  if (typeof cancelTaskNotifications === 'function') cancelTaskNotifications(dayName, task, todayKey());
  if (status === 'done') { if (typeof hapticSuccess === 'function') hapticSuccess(); }
  else { if (typeof hapticLight === 'function') hapticLight(); }
  renderHeader();
  renderDashboard();
  showToast(messageFor(entry));
}

async function handleToggleStatus(logId) {
  const entry = await toggleLogStatus(logId);
  if (!entry) return;
  if (typeof hapticLight === 'function') hapticLight();
  renderHeader();
  renderDashboard();
  showToast(`Corrected — ${entry.label} is now marked ${entry.status === 'done' ? 'DONE' : 'SKIPPED'}.`);
}

// ---- Skip reason picker ----
let _pendingSkip = null;
function openSkipReason(dayName, task) {
  _pendingSkip = { dayName, task };
  $('#skipCustomReason').value = '';
  $('#skipReasonModal').classList.add('show');
}
function closeSkipReason() {
  $('#skipReasonModal').classList.remove('show');
  _pendingSkip = null;
}
async function confirmSkip(reason) {
  if (!_pendingSkip) return;
  const { dayName, task } = _pendingSkip;
  closeSkipReason();
  await handleLog(dayName, task, 'skipped', reason || null);
}

function showToast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 4200);
}

// ===== RANK TAB =====
function renderRank() {
  const idx = currentTierIndex(state.points);
  const wrap = $('#tierList');
  wrap.innerHTML = '';
  TIERS.forEach((t, i) => {
    const locked = i > idx;
    const row = document.createElement('div');
    row.className = 'tier-row' + (i === idx ? ' current' : '') + (i < idx ? ' passed' : '') + (locked ? ' locked' : '');
    const swatchStyle = locked
      ? `border:1.5px solid ${t.color}55; background:transparent;`
      : `background:${t.color}; box-shadow:0 0 ${Math.min(t.glow,20)}px -8px ${t.color};`;
    row.innerHTML = `
      <span class="tier-swatch" style="${swatchStyle}"></span>
      <span class="tier-name">${t.name}</span>
      <span class="tier-gem">${locked ? '???' : t.gem}<em>${t.rarity}</em></span>
      <span class="tier-threshold">${t.threshold} pts</span>
    `;
    wrap.appendChild(row);
  });
  $('#semesterHistoryList').innerHTML = state.semesterHistory.slice().reverse().map(h =>
    `<div class="hist-row">${h.date} — ended at ${h.endedAtTier} (${h.endPoints} pts)</div>`
  ).join('') || '<div class="empty">No semester transitions yet.</div>';
}

$('#newSemesterBtn')?.addEventListener('click', async () => {
  if (!confirm('Start new semester? This drops your tier 5 steps and begins a fresh grind.')) return;
  const t = await startNewSemester();
  renderHeader(); renderRank();
  showToast(`New semester started. Reset to ${t.name} (${t.gem}).`);
});

$('#setPointsBtn')?.addEventListener('click', async () => {
  const val = $('#manualPointsInput').value;
  if (val === '') return;
  await setPointsManually(val);
  $('#manualPointsInput').value = '';
  renderHeader(); renderRank();
  showToast(`Points set to ${state.points}.`);
});

$('#exportBackupBtn')?.addEventListener('click', () => exportBackup());

$('#importBackupInput')?.addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  if (!confirm('Importing will overwrite all current data on this device. Continue?')) { e.target.value=''; return; }
  try {
    const text = await file.text();
    await importBackup(text);
    showToast('Backup restored.');
    renderHeader(); renderRank(); renderDashboard();
  } catch (err) {
    showToast('Invalid backup file.');
  }
  e.target.value = '';
});

// ===== WEEKLY REPORT =====
function renderWeekly() {
  const r = weeklyReport();
  animateNumber($('#weekDone'), r.done);
  animateNumber($('#weekSkipped'), r.skipped);
  animateNumber($('#weekPct'), r.pct, { suffix: '%' });
  $('#weekVerdict').textContent = r.verdict;
  renderWeeklyHistoryLog();
}

function renderWeeklyHistoryLog() {
  const weeks = weeklyHistoryLog(6);
  const wrap = $('#weeklyHistoryLog');
  if (!weeks.length) { wrap.innerHTML = '<div class="empty">No weeks logged yet.</div>'; return; }

  wrap.innerHTML = weeks.map(w => {
    const feedback = weekPatternFeedback(w, weeks);
    const skippedName = w.mostSkippedSubject ? (SUBJECTS[w.mostSkippedSubject] ? SUBJECTS[w.mostSkippedSubject].name : w.mostSkippedSubject) : null;
    return `
      <div class="week-log-card">
        <div class="week-log-header">
          <strong>${w.weekIndex === 0 ? 'This Week' : 'Week of ' + w.label}</strong>
          <span class="week-log-pct">${w.pct}%</span>
        </div>
        <div class="week-log-sub">${w.done} done · ${w.skipped} skipped${skippedName ? ` · most skipped: ${skippedName} (${w.mostSkippedCount}x)` : ''}</div>
        <div class="week-log-feedback">${feedback}</div>
      </div>
    `;
  }).join('');
}

// ===== GRADES (CGPA TRACKER) =====
function renderGrades() {
  const p = cgpaProjection();
  $('#gpaProjected').textContent = p.projectedGpa.toFixed(3);
  $('#gpaConfirmed').textContent = p.confirmedGpa !== null ? p.confirmedGpa.toFixed(3) : '—';
  $('#gpaCreditsGraded').textContent = `${p.confirmedCredits}/${p.totalCredits}`;

  $('#courseList').innerHTML = SEMESTER_COURSES.map(c => {
    const current = state.courseGrades[c.key] || '';
    const options = ['<option value="">Not graded yet</option>']
      .concat(GRADE_SCALE.map(g => `<option value="${g.letter}" ${g.letter===current?'selected':''}>${g.letter} (${g.gp.toFixed(2)})</option>`));
    return `
      <div class="course-row">
        <div class="course-info">
          <div class="course-name">${c.name}</div>
          <div class="course-meta">${c.credits} credits · target ${c.targetLetter}</div>
        </div>
        <select class="course-grade-select select-input" data-key="${c.key}">${options.join('')}</select>
      </div>
    `;
  }).join('');

  $$('.course-grade-select').forEach(sel => {
    sel.addEventListener('change', async (e) => {
      await setCourseGrade(e.target.dataset.key, e.target.value);
      renderGrades();
    });
  });
}

$$('.grades-subnav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.grades-subnav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    $('#grades-sub-cgpa').classList.toggle('active', btn.dataset.gradessub === 'cgpa');
    $('#grades-sub-materials').classList.toggle('active', btn.dataset.gradessub === 'materials');
    if (btn.dataset.gradessub === 'materials') renderMaterials();
  });
});

// ===== MATERIALS (subject PDFs) =====
function fmtFileSize(bytes) {
  if (bytes < 1024*1024) return Math.round(bytes/1024) + ' KB';
  return (bytes/(1024*1024)).toFixed(1) + ' MB';
}

async function renderMaterials() {
  const materials = await loadMaterials();
  const wrap = $('#materialsList');
  wrap.innerHTML = SEMESTER_COURSES.map(c => {
    const files = materials[c.key] || [];
    return `
      <div class="material-course-block">
        <div class="day-title-row">
          <span class="day-title">${c.name}</span>
          <label class="material-add-btn">
            + Add PDF
            <input type="file" accept="application/pdf" class="material-file-input" data-key="${c.key}" style="display:none;">
          </label>
        </div>
        ${files.length ? files.map(f => `
          <div class="history-item">
            <div class="material-file-info" data-key="${c.key}" data-id="${f.id}">
              <strong>${escapeHtml(f.name)}</strong>
              <div class="hist-sub">${fmtFileSize(f.size)}</div>
            </div>
            <button class="ex-remove-btn" data-key="${c.key}" data-id="${f.id}">✕</button>
          </div>
        `).join('') : '<div class="empty">No files yet.</div>'}
      </div>
    `;
  }).join('');

  wrap.querySelectorAll('.material-file-input').forEach(input => {
    input.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (file.type !== 'application/pdf') { showToast('Only PDF files are supported.'); return; }
      await addMaterial(e.target.dataset.key, file);
      showToast(`${file.name} added.`);
      renderMaterials();
    });
  });
  wrap.querySelectorAll('.material-file-info').forEach(el => {
    el.addEventListener('click', async () => {
      const materials = await loadMaterials();
      const file = (materials[el.dataset.key] || []).find(f => f.id === el.dataset.id);
      if (file) openPdfViewer(file);
    });
  });
  wrap.querySelectorAll('.ex-remove-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await removeMaterial(btn.dataset.key, btn.dataset.id);
      renderMaterials();
    });
  });
}

// ---- PDF Viewer (pdf.js, fully offline, continuous scroll) ----
let _pdfDoc = null;
let _pdfObserver = null;
if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'js/pdfjs/pdf.worker.min.js';
}

async function openPdfViewer(file) {
  $('#pdfViewerModal').classList.add('show');
  $('#pdfViewerTitle').textContent = file.name;
  const wrap = $('#pdfViewerCanvasWrap');
  wrap.innerHTML = '';
  try {
    const loadingTask = pdfjsLib.getDocument({ url: file.data });
    _pdfDoc = await loadingTask.promise;
    $('#pdfViewerPage').textContent = `1 / ${_pdfDoc.numPages}`;
    await buildPdfPages(wrap);
  } catch (err) {
    showToast('Could not open this PDF.');
    closePdfViewer();
  }
}

async function buildPdfPages(wrap) {
  const dpr = window.devicePixelRatio || 1;
  const containerWidth = wrap.clientWidth - 20;
  const canvases = [];

  for (let i = 1; i <= _pdfDoc.numPages; i++) {
    const page = await _pdfDoc.getPage(i);
    const unscaledViewport = page.getViewport({ scale: 1 });
    const cssScale = containerWidth / unscaledViewport.width;
    const cssViewport = page.getViewport({ scale: cssScale });

    const canvas = document.createElement('canvas');
    canvas.className = 'pdf-page-canvas';
    canvas.dataset.pageNum = i;
    canvas.style.width = cssViewport.width + 'px';
    canvas.style.height = cssViewport.height + 'px';
    // Render at full device-pixel-ratio resolution, then display at CSS size — this is what actually fixes the blur.
    canvas.width = Math.round(cssViewport.width * dpr);
    canvas.height = Math.round(cssViewport.height * dpr);
    canvas._pdfPage = page;
    canvas._pdfScale = cssScale * dpr;
    canvas._pdfRendered = false;
    wrap.appendChild(canvas);
    canvases.push(canvas);
  }

  if (_pdfObserver) _pdfObserver.disconnect();
  _pdfObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const canvas = entry.target;
      if (entry.isIntersecting) {
        $('#pdfViewerPage').textContent = `${canvas.dataset.pageNum} / ${_pdfDoc.numPages}`;
        if (!canvas._pdfRendered) renderPdfCanvas(canvas);
      }
    });
  }, { root: wrap, rootMargin: '800px 0px', threshold: 0.01 });

  canvases.forEach(c => _pdfObserver.observe(c));
}

async function renderPdfCanvas(canvas) {
  canvas._pdfRendered = true;
  const viewport = canvas._pdfPage.getViewport({ scale: canvas._pdfScale });
  const ctx = canvas.getContext('2d');
  await canvas._pdfPage.render({ canvasContext: ctx, viewport }).promise;
}

function closePdfViewer() {
  $('#pdfViewerModal').classList.remove('show');
  if (_pdfObserver) { _pdfObserver.disconnect(); _pdfObserver = null; }
  if (_pdfDoc) { _pdfDoc.destroy(); _pdfDoc = null; }
  $('#pdfViewerCanvasWrap').innerHTML = '';
}
$('#pdfViewerClose')?.addEventListener('click', closePdfViewer);

// ===== JOURNALS =====
function renderJournalList(containerSel, arr, emptyText) {
  const el = $(containerSel);
  if (!arr.length) { el.innerHTML = `<div class="empty">${emptyText}</div>`; return; }
  el.innerHTML = arr.slice().reverse().map(e =>
    `<div class="journal-entry"><div class="j-date">${new Date(e.ts).toLocaleString()}</div><div class="j-text">${escapeHtml(e.text)}</div></div>`
  ).join('');
}
function escapeHtml(s){ const d=document.createElement('div'); d.textContent=s; return d.innerHTML; }

function renderThesis() { renderJournalList('#thesisList', state.thesis, 'No notes yet.'); }

// ===== CALENDAR =====
let _calYear = new Date().getFullYear();
let _calMonth = new Date().getMonth();

function renderCalendar() {
  const label = new Date(_calYear, _calMonth, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  $('#calMonthLabel').textContent = label;
  const cells = monthCalendarData(_calYear, _calMonth);
  const grid = $('#calGrid');
  grid.innerHTML = cells.map((c, i) => {
    if (!c) return `<div class="cal-cell empty"></div>`;
    const isWeekend = c.weekday === 5 || c.weekday === 6; // Fri/Sat = actual rest days
    let fillClass = 'none';
    if (c.stats.pct !== null) {
      fillClass = c.stats.pct >= 80 ? 'high' : c.stats.pct >= 40 ? 'mid' : 'low';
    }
    const prev = cells[i-1];
    const streak = prev && c.stats.pct !== null && c.stats.pct >= 70 && prev.stats && prev.stats.pct !== null && prev.stats.pct >= 70;
    return `
      <div class="cal-cell ${c.isFuture ? 'future' : ''} ${isWeekend ? 'weekend' : ''} fill-${fillClass} ${streak ? 'streak' : ''}" data-date="${c.dateKey}">
        <span class="cal-daynum">${c.day}</span>
        ${c.stats.workoutLogged ? '<span class="cal-workout-dot"></span>' : ''}
      </div>
    `;
  }).join('');

  grid.querySelectorAll('.cal-cell[data-date]').forEach(cell => {
    cell.addEventListener('click', () => openCalDayDetail(cell.dataset.date));
  });
}

function openCalDayDetail(dateKey) {
  const stats = dayCompletionStats(dateKey);
  $('#calDayTitle').textContent = new Date(dateKey+'T00:00:00').toLocaleDateString(undefined, { weekday:'long', month:'long', day:'numeric' });
  const rows = stats.logs.map(l => `
    <div class="day-task pri-border-${l.priority}">
      <span class="dt-name">${escapeHtml(l.label)}</span>
      <span class="dt-pri" style="color:${l.status==='done'?'var(--green)':'var(--red)'}">${l.status === 'done' ? 'DONE' : 'SKIPPED'}</span>
    </div>
  `).join('');
  $('#calDayBody').innerHTML = `
    <div class="hist-sub" style="margin-bottom:10px;">${stats.done} done · ${stats.skipped} skipped${stats.pct!==null ? ' · '+stats.pct+'%' : ''} · workout ${stats.workoutLogged ? 'logged ✓' : 'not logged'}</div>
    ${rows || '<div class="empty">No tasks logged this day.</div>'}
  `;
  $('#calDayModal').classList.add('show');
}
$('#calDayClose')?.addEventListener('click', () => $('#calDayModal').classList.remove('show'));
$('#calPrevBtn')?.addEventListener('click', () => {
  _calMonth--; if (_calMonth < 0) { _calMonth = 11; _calYear--; }
  renderCalendar();
});
$('#calNextBtn')?.addEventListener('click', () => {
  _calMonth++; if (_calMonth > 11) { _calMonth = 0; _calYear++; }
  renderCalendar();
});

// ===== WORKOUT TAB (sub-nav) =====
let activeSession = null;

function renderWorkout() {
  renderSessionSelect();
  populateCardioSelect();
  renderWorkoutHistoryList();
  renderNutrition();
  renderProgressTracker();
}

function populateCardioSelect() {
  const sel = $('#cardioActivity');
  if (!sel || sel.childElementCount) return;
  sel.innerHTML = CARDIO_ACTIVITIES.map(a => `<option value="${a.name}">${a.name}</option>`).join('');
}

$$('.subnav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.subnav-btn').forEach(b => b.classList.remove('active'));
    $$('.subpanel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    $(`#sub-${btn.dataset.sub}`).classList.add('active');
    if (btn.dataset.sub === 'progress') animateCanvasDraw(drawWeightChart);
    if (btn.dataset.sub === 'nutrition') animateCanvasDraw(drawCalorieChart);
    if (btn.dataset.sub === 'calendar') renderCalendar();
  });
});

// -- SESSIONS --
let _forceEditSession = false;
function renderSessionSelect() {
  const select = $('#sessionSelect');
  const names = Object.keys(state.sessions);
  select.innerHTML = names.map(n => `<option value="${n}">${n}</option>`).join('');
  if (!activeSession || !state.sessions[activeSession]) {
    activeSession = todaysSessionName() || names[0];
  }
  select.value = activeSession;
  _forceEditSession = false;
  renderSessionDetail();
}
$('#sessionSelect')?.addEventListener('change', e => { activeSession = e.target.value; _forceEditSession = false; renderSessionDetail(); });

function renderSessionDetail() {
  const s = state.sessions[activeSession];
  if (!s) return;
  ensureSessionFreshForToday(activeSession);
  $('#sessionMeta').innerHTML = `<div class="session-type">${s.type}${s.approxCalories ? ` · ~${s.approxCalories} kcal` : ''}</div><div class="session-focus">${escapeHtml(s.focus||'')}</div>`;

  if (isSessionLoggedToday(activeSession) && !_forceEditSession) {
    const entry = state.workoutHistory.filter(h => h.session === activeSession && h.date === todayKey()).slice(-1)[0];
    $('#exerciseTableWrap').innerHTML = `
      <div class="session-logged-summary">
        <div class="session-logged-check">✓ Already logged today</div>
        <div class="hist-sub">${entry.completed}/${entry.total} exercises${entry.calories ? ' · ~'+entry.calories+' kcal' : ''}</div>
        <button id="editLoggedSessionBtn" class="ghost-btn full-width">Edit Today's Log</button>
      </div>
    `;
    $('#editLoggedSessionBtn')?.addEventListener('click', () => { _forceEditSession = true; renderSessionDetail(); });
    $('#logSessionBtn').style.display = 'none';
    $('#clearSessionBtn').style.display = 'none';
    return;
  }
  $('#logSessionBtn').style.display = '';
  $('#clearSessionBtn').style.display = '';

  $('#exerciseTableWrap').innerHTML = `
    <table class="ex-table"><tbody>
      ${s.exercises.map((ex,i) => {
        const suggestion = exerciseSuggestion(activeSession, ex.name);
        return `
        <tr>
          <td class="ex-done-cell"><input type="checkbox" data-i="${i}" class="ex-done-check" ${ex.done?'checked':''}></td>
          <td class="ex-name-cell">${escapeHtml(ex.name)}</td>
          <td><input type="number" class="ex-inline-input ex-sets-input" data-i="${i}" value="${ex.sets}" style="width:44px;"></td>
          <td><input type="text" class="ex-inline-input ex-reps-input" data-i="${i}" value="${escapeHtml(ex.reps)}" style="width:56px;"></td>
          <td><input type="text" class="ex-inline-input ex-weight-input" data-i="${i}" value="${escapeHtml(ex.weight)}" placeholder="kg" style="width:52px;"></td>
          <td><button class="ex-remove-btn" data-i="${i}">✕</button></td>
        </tr>
        ${suggestion ? `<tr class="ex-suggestion-row"><td></td><td colspan="5">${suggestion}</td></tr>` : ''}
      `;}).join('')}
    </tbody></table>
  `;
  $$('.ex-done-check').forEach(el => el.addEventListener('change', async e => {
    await updateExerciseField(activeSession, +e.target.dataset.i, 'done', e.target.checked);
  }));
  $$('.ex-sets-input').forEach(el => el.addEventListener('change', async e => {
    await updateExerciseField(activeSession, +e.target.dataset.i, 'sets', e.target.value);
  }));
  $$('.ex-reps-input').forEach(el => el.addEventListener('change', async e => {
    await updateExerciseField(activeSession, +e.target.dataset.i, 'reps', e.target.value);
  }));
  $$('.ex-weight-input').forEach(el => el.addEventListener('change', async e => {
    await updateExerciseField(activeSession, +e.target.dataset.i, 'weight', e.target.value);
  }));
  $$('.ex-remove-btn').forEach(el => el.addEventListener('click', async e => {
    await removeExerciseFromSession(activeSession, +e.target.dataset.i);
    renderSessionDetail();
  }));
}

$('#addExToSession')?.addEventListener('click', async () => {
  const name = $('#newExName').value, sets = $('#newExSets').value, reps = $('#newExReps').value;
  const entry = await addExerciseToSession(activeSession, name, sets, reps);
  if (!entry) return;
  $('#newExName').value=''; $('#newExSets').value=''; $('#newExReps').value='';
  renderSessionDetail();
});
$('#logSessionBtn')?.addEventListener('click', async () => {
  const s = state.sessions[activeSession];
  await logWorkoutSession(activeSession);
  const completed = s.exercises.filter(e=>e.done).length;
  showToast(workoutSessionMessage(activeSession, completed, s.exercises.length, s.approxCalories));
  renderWorkoutHistoryList();
  _forceEditSession = false;
  renderSessionDetail();
});
$('#clearSessionBtn')?.addEventListener('click', async () => {
  await clearSessionCompletion(activeSession);
  renderSessionDetail();
});

// -- HISTORY --
function renderWorkoutHistoryList() {
  const wrap = $('#workoutHistoryList');
  const entries = state.workoutHistory.slice().reverse();
  if (!entries.length) { wrap.innerHTML = '<div class="empty">No workouts logged yet.</div>'; }
  else {
    wrap.innerHTML = entries.map(h => `
      <div class="history-item">
        <div><strong>${h.session}</strong><div class="hist-sub">${h.date} · ${h.completed}/${h.total} exercises${h.calories ? ' · ~'+h.calories+' kcal' : ''}</div></div>
        <button class="ex-remove-btn" data-id="${h.id}">✕</button>
      </div>
    `).join('');
    wrap.querySelectorAll('.ex-remove-btn').forEach(b => b.addEventListener('click', async () => {
      await removeWorkoutHistoryEntry(b.dataset.id);
      renderWorkoutHistoryList();
    }));
  }
  renderCardioLog();
}
$('#clearHistoryBtn')?.addEventListener('click', async () => {
  if (!confirm('Clear all workout history?')) return;
  state.workoutHistory = []; await saveState(); renderWorkoutHistoryList();
});

function renderCardioLog() {
  const wrap = $('#cardioLogList');
  if (!wrap) return;
  const entries = state.cardioLog.slice().reverse();
  wrap.innerHTML = entries.length ? entries.map(c => `
    <div class="history-item">
      <div><strong>${c.activity}</strong><div class="hist-sub">${c.date} · ${c.minutes} min · ~${c.calories} kcal</div></div>
      <button class="ex-remove-btn" data-id="${c.id}">✕</button>
    </div>
  `).join('') : '<div class="empty">No cardio logged yet.</div>';
  wrap.querySelectorAll('.ex-remove-btn').forEach(b => b.addEventListener('click', async () => {
    await removeCardioEntry(b.dataset.id);
    renderCardioLog();
  }));
}

$('#cardioForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const activity = $('#cardioActivity').value;
  const minutes = $('#cardioMinutes').value;
  const entry = await addCardioEntry(activity, minutes);
  if (!entry) return;
  $('#cardioMinutes').value = '';
  showToast(`${entry.activity} logged. ~${entry.calories} kcal for ${entry.minutes} min.`);
  renderCardioLog();
});

// -- NUTRITION --
function renderNutrition() {
  const totals = todaysMealTotals();
  const t = state.nutritionTargets;
  const bar = (label, val, target) => {
    const pct = target ? Math.min(100, Math.round((val/target)*100)) : 0;
    return `<div class="macro-row"><div class="macro-label">${label}<span>${val}/${target}</span></div><div class="macro-track"><div class="macro-fill" style="width:${pct}%"></div></div></div>`;
  };
  $('#macroBars').innerHTML =
    bar('Calories', totals.calories, t.calories) +
    bar('Protein (g)', totals.protein, t.protein) +
    bar('Carbs (g)', totals.carbs, t.carbs) +
    bar('Fat (g)', totals.fat, t.fat);

  $('#quickFoods').innerHTML = QUICK_FOODS.map((f,i) => `<button class="food-chip-btn" data-i="${i}">${f.name}</button>`).join('');
  $$('.food-chip-btn').forEach(b => b.addEventListener('click', async () => {
    const f = QUICK_FOODS[+b.dataset.i];
    await addMeal(f.name, f.calories, f.protein, f.carbs, f.fat);
    renderNutrition();
  }));

  const todayMeals = state.meals.filter(m => m.date === todayKey()).slice().reverse();
  $('#mealList').innerHTML = todayMeals.length ? todayMeals.map(m => `
    <div class="meal-item">
      <div><strong>${escapeHtml(m.name)}</strong><div class="hist-sub">${m.calories} cal · P${m.protein} C${m.carbs} F${m.fat}</div></div>
      <button class="ex-remove-btn" data-id="${m.id}">✕</button>
    </div>
  `).join('') : '<div class="empty">No meals logged today.</div>';
  $('#mealList').querySelectorAll('.ex-remove-btn').forEach(b => b.addEventListener('click', async () => {
    await removeMeal(b.dataset.id); renderNutrition();
  }));

  $('#targetCalories').value = t.calories; $('#targetProtein').value = t.protein;
  $('#targetCarbs').value = t.carbs; $('#targetFat').value = t.fat;

  animateCanvasDraw(drawCalorieChart);
}

function drawCalorieChart(progress = 1) {
  const canvas = $('#calorieChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const width = canvas.width, height = canvas.height;
  ctx.clearRect(0,0,width,height);

  const days = weeklyCalorieTotals();
  const target = state.nutritionTargets.calories || 0;
  const maxVal = Math.max(target, ...days.map(d => d.calories), 100) * 1.15;
  const padL = 34, padB = 22, padT = 14, padR = 10;
  const chartW = width - padL - padR, chartH = height - padT - padB;
  const barGap = 10;
  const barW = (chartW - barGap*(days.length-1)) / days.length;

  // axis
  ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, height-padB); ctx.lineTo(width-padR, height-padB); ctx.stroke();

  // target line
  if (target) {
    const ty = padT + (1 - target/maxVal) * chartH;
    ctx.strokeStyle = '#555'; ctx.setLineDash([4,3]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL, ty); ctx.lineTo(width-padR, ty); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#777'; ctx.font = '9px sans-serif';
    ctx.fillText('target', width-padR-32, ty-4);
  }

  days.forEach((d,i) => {
    const x = padL + i*(barW+barGap);
    const barH = maxVal ? (d.calories/maxVal) * chartH * progress : 0;
    const y = height - padB - barH;
    const isToday = d.date === todayKey();
    const overTarget = target && d.calories > target;
    ctx.fillStyle = d.calories === 0 ? '#181818' : (overTarget ? '#e14b4b' : (isToday ? '#d8d8d8' : '#8a8a8a'));
    const r = 3;
    ctx.beginPath();
    ctx.moveTo(x, y+r);
    ctx.arc(x+r, y+r, r, Math.PI, 1.5*Math.PI);
    ctx.arc(x+barW-r, y+r, r, 1.5*Math.PI, 2*Math.PI);
    ctx.lineTo(x+barW, height-padB);
    ctx.lineTo(x, height-padB);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#666'; ctx.font = '9.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(d.label, x+barW/2, height-padB+13);
  });
  ctx.textAlign = 'left';
}

$('#mealForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  await addMeal($('#mealName').value, $('#mealCalories').value, $('#mealProtein').value, $('#mealCarbs').value, $('#mealFat').value);
  e.target.reset(); renderNutrition();
});
$('#targetsForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  await setNutritionTargets($('#targetCalories').value, $('#targetProtein').value, $('#targetCarbs').value, $('#targetFat').value);
  renderNutrition();
});

// -- PROGRESS --
function renderProgressTracker() {
  const g = weightGoalProgress();
  if (g.goal) {
    const r = 52, circ = 2 * Math.PI * r;
    const offset = circ - (g.pct/100) * circ;
    $('#goalRingBox').innerHTML = `
      <div class="goal-ring-svg-wrap">
        <svg viewBox="0 0 120 120" width="120" height="120">
          <circle cx="60" cy="60" r="${r}" fill="none" stroke="#181818" stroke-width="9"/>
          <circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--header)" stroke-width="9"
            stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"
            transform="rotate(-90 60 60)" style="transition: stroke-dashoffset .6s ease;"/>
        </svg>
        <div class="goal-ring-center">
          <strong>${g.pct}%</strong>
        </div>
      </div>
      <div class="goal-sub">${g.current ?? '—'} kg → ${g.goal} kg goal</div>
    `;
  } else {
    $('#goalRingBox').innerHTML = `<div class="empty">Set a weight goal below to see progress here.</div>`;
  }

  const entries = state.progressLog.slice().reverse();
  $('#progressList').innerHTML = entries.length ? entries.map(p => `
    <div class="history-item">
      <div><strong>${p.date}</strong><div class="hist-sub">${[p.weight?p.weight+' kg':null, p.waist?'waist '+p.waist+'cm':null, p.chest?'chest '+p.chest+'cm':null].filter(Boolean).join(' · ')}${p.note ? ' — '+escapeHtml(p.note) : ''}</div></div>
      <button class="ex-remove-btn" data-id="${p.id}">✕</button>
    </div>
  `).join('') : '<div class="empty">No check-ins yet.</div>';
  $('#progressList').querySelectorAll('.ex-remove-btn').forEach(b => b.addEventListener('click', async () => {
    await removeProgressEntry(b.dataset.id); renderProgressTracker(); animateCanvasDraw(drawWeightChart);
  }));
  if (!$('#progressDate').value) $('#progressDate').value = todayKey();
}

$('#progressForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  await addProgressEntry($('#progressDate').value, $('#progressWeight').value, $('#progressWaist').value, $('#progressChest').value, $('#progressNote').value);
  e.target.reset(); $('#progressDate').value = todayKey();
  renderProgressTracker(); animateCanvasDraw(drawWeightChart);
});
$('#goalForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  await setWeightGoal($('#goalWeight').value);
  renderProgressTracker();
});

function drawWeightChart(progress = 1) {
  const canvas = $('#weightChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const width = canvas.width, height = canvas.height;
  ctx.clearRect(0,0,width,height);
  const entries = state.progressLog.filter(p => p.weight !== null);
  if (entries.length < 2) {
    ctx.fillStyle = '#555'; ctx.font = '12px sans-serif';
    ctx.fillText('Log at least 2 weight check-ins to see a trend.', 14, height/2);
    return;
  }
  const weights = entries.map(e => e.weight);
  const min = Math.min(...weights) - 1, max = Math.max(...weights) + 1;
  const padL = 30, padB = 20, padT = 10, padR = 10;
  const x = i => padL + (i/(entries.length-1)) * (width-padL-padR);
  const y = w => padT + (1 - (w-min)/(max-min)) * (height-padT-padB);

  ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, height-padB); ctx.lineTo(width-padR, height-padB); ctx.stroke();

  // reveal the line left-to-right based on progress
  const revealIdx = progress * (entries.length - 1);
  const fullCount = Math.floor(revealIdx);
  const frac = revealIdx - fullCount;

  ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = 2; ctx.beginPath();
  for (let i = 0; i <= fullCount; i++) {
    const px = x(i), py = y(entries[i].weight);
    i === 0 ? ctx.moveTo(px,py) : ctx.lineTo(px,py);
  }
  if (fullCount < entries.length - 1 && frac > 0) {
    const w1 = entries[fullCount].weight, w2 = entries[fullCount+1].weight;
    const interpW = w1 + (w2-w1)*frac;
    ctx.lineTo(x(fullCount+frac), y(interpW));
  }
  ctx.stroke();

  for (let i = 0; i <= fullCount; i++) {
    ctx.fillStyle = '#d8d8d8';
    ctx.beginPath(); ctx.arc(x(i), y(entries[i].weight), 3, 0, Math.PI*2); ctx.fill();
  }
}
window.addEventListener('resize', () => {
  if ($('#sub-progress')?.classList.contains('active')) animateCanvasDraw(drawWeightChart);
  if ($('#sub-nutrition')?.classList.contains('active')) animateCanvasDraw(drawCalorieChart);
});

$('#thesisForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const input = $('#thesisInput');
  if (!input.value.trim()) return;
  state.thesis.push({ ts: Date.now(), text: input.value.trim() });
  input.value = ''; await saveState(); renderThesis();
});

// ===== STUCK MODAL =====
function openStuck() {
  $('#stuckModal').classList.add('show');
}
function closeStuck() {
  $('#stuckModal').classList.remove('show');
}
$('#stuckClose')?.addEventListener('click', closeStuck);
$$('.stuck-cat-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const cat = btn.dataset.cat;
    const pool = HACKS[cat].slice();
    // shuffle, take up to 3
    for (let i = pool.length-1; i>0; i--){ const j=Math.floor(Math.random()*(i+1)); [pool[i],pool[j]]=[pool[j],pool[i]]; }
    const picked = pool.slice(0,3);
    $('#stuckResults').innerHTML = picked.map(h => `<div class="hack-line">${h}</div>`).join('');
  });
});
$('#stuckBtnGlobal')?.addEventListener('click', openStuck);

// ===== TIPS & TRICKS (full browsable reference, not random picks) =====
function openTips() {
  $('#tipsModal').classList.add('show');
  renderTipsCategory('study');
}
function closeTips() {
  $('#tipsModal').classList.remove('show');
}
function renderTipsCategory(cat) {
  $('#tipsResults').innerHTML = TIPS_LIBRARY[cat].map(t => `<div class="hack-line">${t}</div>`).join('');
}
$('#tipsClose')?.addEventListener('click', closeTips);
$('#tipsBtnGlobal')?.addEventListener('click', openTips);
$$('.tips-cat-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.tips-cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderTipsCategory(btn.dataset.cat);
  });
});

// ---- Skip reason modal wiring ----
(function initSkipReasonModal() {
  const quick = $('#skipReasonQuick');
  if (quick) {
    quick.innerHTML = SKIP_REASONS.map(r => `<button class="stuck-cat-btn" data-reason="${r}">${r}</button>`).join('');
    quick.querySelectorAll('button').forEach(b => {
      b.addEventListener('click', () => confirmSkip(b.dataset.reason));
    });
  }
})();
$('#skipConfirmBtn')?.addEventListener('click', () => {
  const custom = $('#skipCustomReason').value.trim();
  confirmSkip(custom || null);
});
$('#skipNoReasonBtn')?.addEventListener('click', () => confirmSkip(null));
$('#skipReasonCancel')?.addEventListener('click', closeSkipReason);

// ===== ROUTINE TAB (full week view) =====
function renderRoutineWeek() {
  const wrap = $('#routineWeek');
  wrap.innerHTML = '';
  const todayName = DAYS[new Date().getDay()];
  DAYS.forEach(day => {
    const tasks = ROUTINE[day] || [];
    const isToday = day === todayName;
    const block = document.createElement('div');
    block.className = 'day-block' + (isToday ? ' is-today' : '');
    block.innerHTML = `
      <div class="day-title-row">
        <span class="day-title">${day}</span>
        ${isToday ? '<span class="today-tag">TODAY</span>' : ''}
        <span class="day-count">${tasks.length} task${tasks.length===1?'':'s'}</span>
      </div>
      ${tasks.map(t => `
        <div class="day-task pri-border-${t.priority}">
          <span class="dt-time">${fmtTime(t.start)}</span>
          <span class="dt-name">${t.label || SUBJECTS[t.subject].name}</span>
          <span class="dt-pri pri-${t.priority}">${PRIORITY[t.priority].label}</span>
        </div>
      `).join('')}
    `;
    wrap.appendChild(block);
  });
}

function renderUniSchedule() {
  const wrap = $('#uniSchedule');
  wrap.innerHTML = '';
  const todayName = DAYS[new Date().getDay()];
  DAYS.forEach(day => {
    const classes = UNI_SCHEDULE[day] || [];
    if (!classes.length) return; // skip days with no uni classes entirely
    const isToday = day === todayName;
    const block = document.createElement('div');
    block.className = 'day-block' + (isToday ? ' is-today' : '');
    block.innerHTML = `
      <div class="day-title-row">
        <span class="day-title">${day}</span>
        ${isToday ? '<span class="today-tag">TODAY</span>' : ''}
        <span class="day-count">${classes.length} class${classes.length===1?'':'es'}</span>
      </div>
      ${classes.map(c => `
        <div class="uni-class-row">
          <span class="dt-time">${fmtTime(c.start)}</span>
          <div class="uni-class-info">
            <div class="uni-class-course">${escapeHtml(c.course)}</div>
            <div class="uni-class-meta">${escapeHtml(c.room)} · ${escapeHtml(c.instructor)}</div>
          </div>
        </div>
      `).join('')}
    `;
    wrap.appendChild(block);
  });
  if (!wrap.innerHTML) wrap.innerHTML = '<div class="empty">No university classes on record.</div>';
}

$$('.routine-subnav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.routine-subnav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    $('#routine-sub-overall').classList.toggle('active', btn.dataset.routinesub === 'overall');
    $('#routine-sub-uni').classList.toggle('active', btn.dataset.routinesub === 'uni');
    if (btn.dataset.routinesub === 'uni') renderUniSchedule();
  });
});

// ===== NAV =====
function showTab(name) {
  $$('.tab-panel').forEach(p => p.classList.remove('active'));
  $$('.nav-btn').forEach(b => b.classList.remove('active'));
  $(`#tab-${name}`).classList.add('active');
  const navBtn = $(`.nav-btn[data-tab="${name}"]`);
  if (navBtn) navBtn.classList.add('active');
  if (name === 'dashboard') { renderHeader(); renderDashboard(); renderCountdown(); }
  if (name === 'routine') renderRoutineWeek();
  if (name === 'rank') renderRank();
  if (name === 'weekly') renderWeekly();
  if (name === 'grades') { renderGrades(); renderMaterials(); }
  if (name === 'workout') renderWorkout();
  if (name === 'thesis') renderThesis();
  if (name === 'settings') renderSettings();
}
$$('.nav-btn').forEach(b => b.addEventListener('click', () => { if (typeof hapticLight === 'function') hapticLight(); showTab(b.dataset.tab); }));

// ===== NOTIFICATION PERMISSION BUTTON =====
$('#enableNotifs')?.addEventListener('click', async () => {
  if (typeof isNative === 'function' && isNative()) {
    const perm = await nativeRequestPermission();
    updateNotifRow(perm);
    if (perm === 'granted') await nativeScheduleRoutine();
    return;
  }
  const perm = await requestNotifPermission();
  updateNotifRow(perm);
});
$('#testNotif')?.addEventListener('click', async () => {
  if (typeof isNative === 'function' && isNative()) {
    const LN = getLocalNotifications();
    if (LN) {
      await LN.schedule({ notifications: [{
        id: Math.floor(Math.random()*1000000),
        title: 'Test notification',
        body: 'If you see this, native notifications are working correctly.',
        schedule: { at: new Date(Date.now() + 2000) }
      }]});
    }
    return;
  }
  sendTestNotification();
});

function updateNotifRow(perm) {
  const btn = $('#enableNotifs');
  const status = $('#notifStatus');
  if (perm === 'granted') {
    status.textContent = 'Notifications on.';
    btn.style.display = 'none';
  } else if (perm === 'denied') {
    status.textContent = 'Notifications blocked — enable from phone Settings.';
    btn.style.display = 'none';
  } else {
    status.textContent = 'Notifications: tap to enable';
    btn.style.display = '';
  }
}

// reflect current permission state on load, without prompting (web fallback;
// native permission state is checked from native-bridge.js once it loads)
if (!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) {
  if ('Notification' in window) updateNotifRow(Notification.permission);
}

$('#settingsBtn')?.addEventListener('click', () => showTab('settings'));

// ===== SETTINGS =====
function renderSettings() {
  if ('Notification' in window) updateNotifRow(Notification.permission);
  const sem = effectiveSemester();
  $('#currentSemesterLabel').textContent = `${sem.name} (${sem.finalStart} → ${sem.finalEnd})`;
  $('#semName').value = sem.name;
  $('#semStart').value = sem.finalStart;
  $('#semEnd').value = sem.finalEnd;
  $('#currentGpaLabel').textContent = effectiveGpaTarget();
  $('#gpaTargetInput').value = state.gpaTarget || '';
}

$('#semesterForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  await setSemesterConfig($('#semName').value, $('#semStart').value, $('#semEnd').value);
  renderSettings(); renderCountdown();
  showToast('Semester dates updated.');
});
$('#resetSemesterBtn')?.addEventListener('click', async () => {
  await resetSemesterConfig();
  renderSettings(); renderCountdown();
  showToast('Semester dates reset to default.');
});
$('#setGpaBtn')?.addEventListener('click', async () => {
  await setGpaTarget($('#gpaTargetInput').value);
  renderSettings();
  showToast(`GPA target set to ${effectiveGpaTarget()}.`);
});
$('#resetAllBtn')?.addEventListener('click', async () => {
  if (!confirm('This permanently erases ALL data on this device — points, logs, workouts, everything. Export a backup first if unsure. Continue?')) return;
  if (!confirm('Are you absolutely sure? This cannot be undone.')) return;
  if (typeof hapticMedium === 'function') hapticMedium();
  await resetAllData();
  renderHeader(); renderDashboard(); renderRank(); renderSettings();
  showToast('All data erased. Starting fresh.');
});

$('#checkUpdateBtn')?.addEventListener('click', () => {
  const url = 'https://github.com/osamaaljamil/Gurdian/actions';
  try { window.open(url, '_system'); }
  catch (e) { window.location.href = url; }
});

// ===== INIT =====
stateReady.then(async () => {
  await catchUpMissedTasks();
  showTab('dashboard');
  setInterval(() => {
    if (document.hidden) return;
    if ($('#tab-dashboard').classList.contains('active')) renderDashboard();
  }, 30000);
});
