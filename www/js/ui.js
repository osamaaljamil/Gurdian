// ===== RENDERING (Guardian v2.0 - Graphical Overhaul) =====
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

// Hydrate all static [data-ico] placeholders with crisp Lucide-style SVGs
function hydrateStaticIcons() {
  $$('[data-ico]').forEach(el => {
    const name = el.dataset.ico;
    const size = el.classList.contains('fab-btn') ? 20 : el.classList.contains('streak-ico') ? 15 : 18;
    el.innerHTML = svgIcon(name, size);
  });
}

function fmtTime(t) {
  const [h,m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2,'0')} ${ampm}`;
}

function escapeHtml(s) {
  const d = document.createElement('div');
  d.textContent = s == null ? '' : String(s);
  return d.innerHTML;
}

// ---- Confetti helper (canvas-confetti) ----
function fireCelebration(accentColor = '#34a873', intense = false) {
  if (typeof confetti !== 'function') return;
  try {
    confetti({
      particleCount: intense ? 70 : 38,
      spread: intense ? 75 : 55,
      origin: { y: 0.65 },
      colors: [accentColor, '#ffffff', '#d4c4a8', '#c99a5b'],
      disableForReducedMotion: true
    });
  } catch (e) {}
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


function buildRadialRingSVG(pct, size = 64, stroke = 5.5, color = '#c4b192', trackColor = '#141417') {
  const safePct = Math.max(0, Math.min(100, Math.round(pct || 0)));
  const r = (size / 2) - stroke - 1;
  const cx = size / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (safePct / 100) * circ;
  return `
    <div class="obs-rad-wrap" style="width:${size}px;height:${size}px;">
      <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true">
        <circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${trackColor}" stroke-width="${stroke}"/>
        <circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}"
          stroke-linecap="round" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"
          transform="rotate(-90 ${cx} ${cx})"
          style="transition: stroke-dashoffset .55s cubic-bezier(.2,.7,.3,1); filter: drop-shadow(0 0 6px ${color}66);"/>
      </svg>
      <div class="obs-rad-pct" style="color:${color};">${safePct}%</div>
    </div>
  `;
}

let _lastTierIdx = null;

function renderHeader() {
  const idx = currentTierIndex(state.points);
  const tier = TIERS[idx];
  const nxt = nextTier(idx);
  const badge = $('#tierBadge');
  const crestPct = nxt ? Math.min(100, Math.max(0, Math.round(((state.points - tier.threshold) / Math.max(1, nxt.threshold - tier.threshold)) * 100))) : 100;
  const cr = 27, cCirc = 2 * Math.PI * cr, cOff = cCirc - (crestPct / 100) * cCirc;
  $('#tierGemSvg').innerHTML = `
    <svg class="crest-ring-svg" viewBox="0 0 60 60" width="60" height="60" aria-hidden="true">
      <circle cx="30" cy="30" r="${cr}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="3"/>
      <circle cx="30" cy="30" r="${cr}" fill="none" stroke="${tier.color}" stroke-width="3"
        stroke-linecap="round" stroke-dasharray="${cCirc.toFixed(1)}" stroke-dashoffset="${cOff.toFixed(1)}"
        transform="rotate(-90 30 30)" style="transition:stroke-dashoffset .55s cubic-bezier(.2,.7,.3,1); filter:drop-shadow(0 0 6px ${tier.color}aa);"/>
    </svg>
    <div class="crest-gem-inner">${gemstoneSvg(tier, 34, false)}</div>
  `;
  $('#tierLetter').textContent = tier.name;
  $('#tierGem').textContent = `${tier.gem} · ${tier.rarity}`;
  badge.style.borderColor = tier.color + '88';
  badge.style.color = tier.color;
  badge.style.setProperty('--glow', (tier.glow || 10) + 'px');
  document.documentElement.style.setProperty('--glow-color', tier.color);
  badge.classList.toggle('tier-pulse', idx >= 8);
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
    badge.classList.remove('tier-levelup'); void badge.offsetWidth;
    badge.classList.add('tier-levelup');
    setTimeout(() => badge.classList.remove('tier-levelup'), 1400);
    if (typeof hapticSuccess === 'function') hapticSuccess();
    fireCelebration(tier.color, true);
    showToast(`Ranked up - ${tier.name} · ${tier.gem} · ${tier.rarity}.`);
  }
  _lastTierIdx = idx;
}

function getTodayTasks() {
  const dayName = DAYS[new Date().getDay()];
  return { dayName, tasks: getRoutineForDay(dayName) };
}

function isLoggedToday(task, dayName) {
  const id = taskId(dayName, task) + '_' + todayKey();
  return state.logs.find(l => l.id === id);
}

let _cdTickTimer = null;

function renderCountdown() {
  const c = semesterCountdown();
  const sem = effectiveSemester();
  const el = $('#countdownBox');
  if (!el) return;

  const totalSpanDays = 140;
  const elapsedPct = c.phase === 'done'
    ? 100
    : Math.max(4, Math.min(100, Math.round(((totalSpanDays - Math.min(totalSpanDays, c.days)) / totalSpanDays) * 100)));

  const dayVal = Math.max(0, c.days);
  const titleText = c.phase === 'in_finals'
    ? 'FINALS IN PROGRESS'
    : c.phase === 'done'
      ? 'SEMESTER COMPLETE'
      : `${(sem.name || 'SPRING 2026').toUpperCase()} FINALS`;

  if (!window._homeFactText) {
    window._homeFactText = (typeof pickRealityLine === 'function')
      ? pickRealityLine(null, 'home_' + todayKey())
      : (c.message || 'Stay locked in.');
  }

  el.className = 'countdown-box cd-compact phase-' + c.phase;
  el.innerHTML = `
    <div class="cd-cmp-row">
      <div class="cd-cmp-left">
        <div class="cd-cmp-title"><span class="cd-pulse-dot"></span>${escapeHtml(titleText)}</div>
        <div class="cd-cmp-sub">${escapeHtml(sem.finalStart || '')} · ${elapsedPct}% elapsed</div>
      </div>
      <div class="cd-cmp-right" aria-label="${dayVal} days remaining">
        <div class="cd-cmp-days">
          <span class="cd-cmp-num">${dayVal}</span><span class="cd-cmp-unit">${dayVal === 1 ? 'day' : 'days'}</span>
        </div>
        <div class="cd-cmp-clock" id="cdLiveClock">
          <span id="cdHrs">00</span><span class="cd-cmp-colon">:</span><span id="cdMins">00</span><span class="cd-cmp-colon">:</span><span id="cdSecs">00</span>
        </div>
      </div>
    </div>
    <div class="cd-cmp-hairline"><div class="cd-cmp-hairline-fill" style="width:${elapsedPct}%"></div></div>
    <div class="cd-fact-strip" id="cdFactStrip" title="Tap for another random fact or hack">
      <span class="cd-fact-badge">FACT</span>
      <span class="cd-fact-text" id="cdFactText">${escapeHtml(window._homeFactText)}</span>
      <span class="cd-fact-next">↻</span>
    </div>
  `;

  $('#cdFactStrip')?.addEventListener('click', () => {
    window._homeFactText = (typeof pickRealityLine === 'function')
      ? pickRealityLine(null, 'tap_' + Date.now() + '_' + Math.random())
      : (c.message || 'Do the work.');
    const ft = $('#cdFactText');
    if (ft) ft.textContent = window._homeFactText;
  });

  if (_cdTickTimer) clearInterval(_cdTickTimer);
  const targetStr = (c.phase === 'in_finals' ? sem.finalEnd : sem.finalStart) || '2027-04-15';
  const targetMs = new Date(targetStr + 'T09:00:00').getTime();

  function updateClock() {
    const hEl = $('#cdHrs'), mEl = $('#cdMins'), sEl = $('#cdSecs');
    if (!hEl || !mEl || !sEl) return;
    const diff = Math.max(0, targetMs - Date.now());
    const hrs = Math.floor((diff / 3600000) % 24);
    const mins = Math.floor((diff / 60000) % 60);
    const secs = Math.floor((diff / 1000) % 60);
    hEl.textContent = String(hrs).padStart(2, '0');
    mEl.textContent = String(mins).padStart(2, '0');
    const newSec = String(secs).padStart(2, '0');
    if (sEl.textContent !== newSec) {
      sEl.textContent = newSec;
      sEl.classList.remove('is-tick');
      void sEl.offsetWidth;
      sEl.classList.add('is-tick');
    }
  }
  updateClock();
  _cdTickTimer = setInterval(updateClock, 1000);
}

function renderTodayHero() {
  const el = $('#todayHeroCard');
  if (!el) return;
  const s = todayProgressSummary();
  const r = 28, circ = 2 * Math.PI * r;
  const offset = circ - (s.pct / 100) * circ;
  const ringColor = s.pct >= 80 ? '#34a873' : s.pct >= 40 ? '#c99a5b' : '#d4c4a8';

  let liveHtml = '';
  if (s.activeTask) {
    const subj = SUBJECTS[s.activeTask.subject] || { name: s.activeTask.subject };
    const title = s.activeTask.label || subj.name;
    liveHtml = `
      <div class="hero-live-badge live">${svgIcon('clock', 13)} NOW · ${s.minsLeft}m left</div>
      <div class="hero-live-title">${escapeHtml(title)}</div>
      <div class="hero-live-sub">${fmtTime(s.activeTask.start)} – ${fmtTime(s.activeTask.end)}</div>
    `;
  } else if (s.nextTask) {
    const subj = SUBJECTS[s.nextTask.subject] || { name: s.nextTask.subject };
    const title = s.nextTask.label || subj.name;
    liveHtml = `
      <div class="hero-live-badge next">${svgIcon('clock', 13)} UP NEXT · ${fmtTime(s.nextTask.start)}</div>
      <div class="hero-live-title">${escapeHtml(title)}</div>
      <div class="hero-live-sub">${s.done}/${s.total} scored blocks done today</div>
    `;
  } else {
    liveHtml = `
      <div class="hero-live-badge done">${svgIcon('check', 13)} DAY COMPLETE</div>
      <div class="hero-live-title">${s.done}/${s.total} scored blocks completed</div>
      <div class="hero-live-sub">${s.skipped ? s.skipped + ' skipped today' : 'Clean execution today'}</div>
    `;
  }

  el.innerHTML = `
    <div class="hero-ring-wrap">
      <svg viewBox="0 0 68 68" width="68" height="68" aria-hidden="true">
        <circle cx="34" cy="34" r="${r}" fill="none" stroke="#1c1c1c" stroke-width="6"/>
        <circle cx="34" cy="34" r="${r}" fill="none" stroke="${ringColor}" stroke-width="6"
          stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"
          transform="rotate(-90 34 34)" style="transition: stroke-dashoffset .55s ease;"/>
      </svg>
      <div class="hero-ring-pct">${s.pct}%</div>
    </div>
    <div class="hero-live-info">${liveHtml}</div>
  `;
}

function renderHealthCheckBanner() {
  const el = $('#healthCheckBanner');
  if (!el) return;
  const issues = healthCheck().filter(i => i.type !== 'meal' && i.type !== 'nutrition');
  if (!issues.length) { el.innerHTML = ''; return; }

  el.innerHTML = issues.map(issue => `
    <div class="health-banner ${issue.type}">
      <span class="health-banner-icon">${svgIcon(issue.type === 'workout' ? 'workout' : 'utensils', 16)}</span>
      <span class="health-banner-text">${escapeHtml(issue.text)}</span>
    </div>
  `).join('');

  el.querySelectorAll('.health-banner').forEach(b => {
    b.addEventListener('click', () => showTab('workout'));
  });
}


function renderTodayCalorieCard() {
  const el = $('#todayCalorieCard');
  if (!el) return;
  const totals = todaysMealTotals();
  const limit = (state.nutritionTargets && state.nutritionTargets.calories) ? state.nutritionTargets.calories : 2100;
  const pTarget = (state.nutritionTargets && state.nutritionTargets.protein) ? state.nutritionTargets.protein : 180;
  const eaten = totals.calories || 0;
  const remaining = limit - eaten;
  const over = remaining < 0;
  const pct = limit > 0 ? Math.min(100, Math.round((eaten / limit) * 100)) : 0;
  const pPct = pTarget > 0 ? Math.min(100, Math.round(((totals.protein || 0) / pTarget) * 100)) : 0;
  const barColor = over ? '#ef4444' : (pct >= 85 ? '#c99a5b' : '#34a873');

  el.innerHTML = `
    <div class="today-cut-card ${over ? 'is-over' : ''}">
      <div class="tcut-top">
        <div>
          <div class="tcut-badge">CUTTING DEFICIT LIMIT · ${limit.toLocaleString()} KCAL/DAY</div>
          <div class="tcut-main">
            ${over
              ? `<span style="color:#f87171;">Over by ${Math.abs(remaining).toLocaleString()} kcal</span>`
              : `<span style="color:#4cc28b;">${remaining.toLocaleString()} kcal left</span> <span class="tcut-of">you can eat today</span>`
            }
          </div>
        </div>
        <button type="button" id="todayLogMealBtn" class="tcut-btn">+ Log Meal</button>
      </div>
      <div class="tcut-track">
        <div class="tcut-fill" style="width:${pct}%;background:${barColor};"></div>
      </div>
      <div class="tcut-stats">
        <span>Eaten: <strong>${eaten.toLocaleString()}</strong> / ${limit.toLocaleString()} kcal</span>
        <span>Protein: <strong>${totals.protein || 0}g</strong> / ${pTarget}g (${pPct}%)</span>
      </div>
    </div>
  `;

  $('#todayLogMealBtn')?.addEventListener('click', () => {
    showTab('workout');
    const nutBtn = $('.subnav-btn[data-sub="nutrition"]');
    if (nutBtn) nutBtn.click();
  });
}

function renderDashboard() {
  if (typeof renderDashboardMindSpark === 'function') renderDashboardMindSpark();
  renderTodayHero();
  renderTodayCalorieCard();
  renderHealthCheckBanner();
  const { dayName, tasks } = getTodayTasks();
  $('#todayLabel').textContent = dayName;
  const list = $('#todayTaskList');
  list.innerHTML = '';
  const now = new Date();
  const nowMin = now.getHours()*60 + now.getMinutes();

  tasks.forEach(task => {
    const logged = isLoggedToday(task, dayName);
    const startMin = parseMinutes(task.start);
    const endMin = parseMinutes(task.end);
    const isNow = nowMin >= startMin && nowMin < endMin;
    const subjName = SUBJECTS[task.subject] ? SUBJECTS[task.subject].name : task.subject;

    const row = document.createElement('div');
    row.className = 'task-row' + (logged ? ' logged-'+logged.status : '') + (isNow && !logged ? ' active-now' : '') + (logged && logged.id === _justLoggedId ? ' just-logged' : '');
    row.innerHTML = `
      ${subjectBadgeHtml(task.subject, 16)}
      <div class="task-info">
        <div class="task-name">${escapeHtml(task.label || subjName)}</div>
        <div class="task-meta-line">
          <span class="task-time-inline">${fmtTime(task.start)} – ${fmtTime(task.end)}</span>
          <span class="task-meta pri-${task.priority}">${PRIORITY[task.priority].label}${task.optional ? ' · optional' : ''}</span>
        </div>
      </div>
      <div class="task-actions"></div>
    `;
    const actions = row.querySelector('.task-actions');
    if (logged) {
      const tag = document.createElement('span');
      tag.className = 'status-tag ' + logged.status;
      tag.innerHTML = `${svgIcon(logged.status === 'done' ? 'check' : 'x', 12)} ${logged.status === 'done' ? 'DONE' : 'SKIPPED'}`;
      tag.title = 'Tap to fix a mis-tap';
      tag.onclick = () => handleToggleStatus(logged.id);
      actions.appendChild(tag);
    } else {
      const focusBtn = document.createElement('button');
      focusBtn.className = 'btn-focus';
      focusBtn.setAttribute('aria-label', 'Start focus timer');
      focusBtn.innerHTML = svgIcon('play', 14);
      focusBtn.onclick = () => { if (typeof openFocusTimer === 'function') openFocusTimer(dayName, task); };
      actions.appendChild(focusBtn);

      const doneBtn = document.createElement('button');
      doneBtn.className = 'btn-done';
      doneBtn.setAttribute('aria-label', 'Mark done');
      doneBtn.innerHTML = svgIcon('check', 16);
      doneBtn.onclick = () => handleLog(dayName, task, 'done');

      const skipBtn = document.createElement('button');
      skipBtn.className = 'btn-skip';
      skipBtn.setAttribute('aria-label', 'Mark skipped');
      skipBtn.innerHTML = svgIcon('x', 16);
      skipBtn.onclick = () => openSkipReason(dayName, task);

      const stuckBtn = document.createElement('button');
      stuckBtn.className = 'btn-stuck';
      stuckBtn.setAttribute('aria-label', "I'm stuck");
      stuckBtn.innerHTML = svgIcon('help', 15);
      stuckBtn.onclick = () => openStuck();

      actions.appendChild(doneBtn);
      actions.appendChild(skipBtn);
      actions.appendChild(stuckBtn);
    }
    list.appendChild(row);
  });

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
    if (dayLogs.some(l => l.status === 'skipped')) break;
    streak++;
  }
  return streak;
}

let _justLoggedId = null;

async function handleLog(dayName, task, status, reason) {
  const entry = await logTask(dayName, task, status, reason);
  if (!entry) return;
  _justLoggedId = entry.id;
  if (status === 'done') {
    if (typeof playHonorHigh === 'function') playHonorHigh();
    if (typeof hapticSuccess === 'function') hapticSuccess();
    const sum = todayProgressSummary();
    if (sum.total > 0 && sum.done === sum.total) {
      fireCelebration('#34a873', false);
    }
  } else {
    if (typeof playHonorLow === 'function') playHonorLow();
    if (typeof hapticLight === 'function') hapticLight();
  }
  renderHeader();
  renderDashboard();
  showToast(messageFor(entry));
}

async function handleToggleStatus(logId) {
  const entry = await toggleLogStatus(logId);
  if (!entry) return;
  if (entry.status === 'done' && typeof playHonorHigh === 'function') playHonorHigh();
  else if (typeof playHonorLow === 'function') playHonorLow();
  if (typeof hapticLight === 'function') hapticLight();
  renderHeader();
  renderDashboard();
  showToast(`Corrected - ${entry.label} is now marked ${entry.status === 'done' ? 'DONE' : 'SKIPPED'}.`);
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
    row.innerHTML = `
      <span class="tier-gem-icon">${gemstoneSvg(t, 28, locked)}</span>
      <span class="tier-name" style="color:${locked ? '#666' : t.color}">${t.name}</span>
      <span class="tier-gem">${locked ? '???' : t.gem}<em>${t.rarity}</em></span>
      <span class="tier-threshold">${t.threshold.toLocaleString()} pts</span>
    `;
    wrap.appendChild(row);
  });
  $('#semesterHistoryList').innerHTML = state.semesterHistory.slice().reverse().map(h =>
    `<div class="hist-row">${escapeHtml(h.date)} - ended at ${escapeHtml(h.endedAtTier)} (${h.endPoints} pts)</div>`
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

$('#exportBackupBtn')?.addEventListener('click', async () => {
  const res = await exportBackup();
  if (res === 'clipboard') showToast('Backup JSON copied to clipboard.');
  else if (res === 'shared') showToast('Backup exported.');
  else if (res === 'unsupported') showToast('Export unavailable in this WebView.');
});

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

// ===== CHART.JS INSTANCES =====
let _adherenceChartInst = null;
let _calorieChartInst = null;
let _weightChartInst = null;

function renderAdherenceChart() {
  const canvas = $('#adherenceChart');
  const wrap = $('#adherenceChartWrap');
  const empty = $('#adherenceEmpty');
  if (!canvas || typeof Chart === 'undefined') return;

  const stats = subjectAdherenceStats(14);
  if (!stats.length) {
    if (empty) empty.style.display = '';
    if (wrap) wrap.style.display = 'none';
    if (_adherenceChartInst) { _adherenceChartInst.destroy(); _adherenceChartInst = null; }
    return;
  }
  if (empty) empty.style.display = 'none';
  if (wrap) {
    wrap.style.display = '';
    wrap.style.height = Math.max(150, stats.length * 36 + 34) + 'px';
  }
  if (_adherenceChartInst) _adherenceChartInst.destroy();

  _adherenceChartInst = new Chart(canvas.getContext('2d'), {
    type: 'bar',
    data: {
      labels: stats.map(s => s.label),
      datasets: [{
        label: 'Completion %',
        data: stats.map(s => s.pct),
        backgroundColor: stats.map(s => s.accent + 'cc'),
        borderColor: stats.map(s => s.accent),
        borderWidth: 1,
        borderRadius: 6,
        barThickness: 16
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#111',
          borderColor: '#2a2a2a',
          borderWidth: 1,
          callbacks: {
            label: ctx => {
              const s = stats[ctx.dataIndex];
              return ` ${s.pct}% (${s.done} done, ${s.skipped} skipped)`;
            }
          }
        }
      },
      scales: {
        x: {
          min: 0, max: 100,
          grid: { color: '#1a1a1a' },
          ticks: { color: '#777', font: { size: 10 }, callback: v => v + '%' }
        },
        y: {
          grid: { display: false },
          ticks: { color: '#d4d4d4', font: { size: 11 } }
        }
      }
    }
  });
}

// ===== WEEKLY REPORT =====
function renderWeekly() {
  const r = weeklyReport();
  animateNumber($('#weekDone'), r.done);
  animateNumber($('#weekSkipped'), r.skipped);
  animateNumber($('#weekPct'), r.pct, { suffix: '%' });
  $('#weekVerdict').textContent = r.verdict;

  // Update Hero SVG Ring & Status Pill
  const ring = $('#weekRingFg');
  const ringColor = r.pct >= 80 ? '#34a873' : r.pct >= 55 ? '#c99a5b' : '#f43f5e';
  if (ring) {
    const circ = 226.2;
    ring.style.stroke = ringColor;
    ring.style.strokeDashoffset = String(circ - (circ * Math.min(100, Math.max(0, r.pct))) / 100);
  }
  const pill = $('#weekStatusPill');
  if (pill) {
    pill.textContent = r.pct >= 80 ? 'LOCKED IN' : r.pct >= 55 ? 'BUILDING' : r.done === 0 ? 'FRESH WEEK' : 'PUSH HARDER';
    pill.style.color = ringColor;
    pill.style.borderColor = ringColor + '66';
    pill.style.background = ringColor + '1f';
  }

  // 7-day workout & cardio KPIs
  const cut = new Date();
  cut.setDate(cut.getDate() - 6);
  const cutKey = todayKey(cut);
  const wkCount = (state.workoutHistory || []).filter(h => h.date >= cutKey).length;
  const cardioMin = (state.cardioLog || []).filter(c => c.date >= cutKey).reduce((s, c) => s + (parseInt(c.minutes, 10) || 0), 0);
  if ($('#weekWorkouts')) $('#weekWorkouts').textContent = String(wkCount);
  if ($('#weekCardioMin')) $('#weekCardioMin').textContent = cardioMin + 'm';

  // 7-Day Execution Pulse Strip (last 7 days ending today)
  const pulseEl = $('#weekDailyPulse');
  if (pulseEl) {
    const todayStr = todayKey();
    const bars = [];
    let bestDay = null;
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const dk = todayKey(d);
      const stats = dayCompletionStats(dk);
      const pct = stats.pct !== null ? stats.pct : 0;
      const hasData = stats.pct !== null;
      const dayLbl = d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 3);
      if (hasData && (!bestDay || pct > bestDay.pct)) bestDay = { dayLbl, pct };
      const barCol = !hasData ? 'rgba(148,163,184,0.22)' : pct >= 80 ? '#34a873' : pct >= 50 ? '#c99a5b' : '#f43f5e';
      bars.push(`
        <div class="wkly-pulse-col ${dk === todayStr ? 'is-today' : ''}">
          <div class="wkly-pulse-pct">${hasData ? pct + '%' : '-'}</div>
          <div class="wkly-pulse-track">
            <div class="wkly-pulse-fill" style="height:${hasData ? Math.max(8, pct) : 6}%;background:${barCol};"></div>
          </div>
          <div class="wkly-pulse-day">${dayLbl}</div>
          <span class="wkly-pulse-wdot ${stats.workoutLogged ? 'on' : ''}" title="${stats.workoutLogged ? 'Workout logged' : ''}"></span>
        </div>
      `);
    }
    pulseEl.innerHTML = bars.join('');
    if ($('#weekBestDayBadge')) {
      $('#weekBestDayBadge').textContent = bestDay ? `Best: ${bestDay.dayLbl} (${bestDay.pct}%)` : 'Last 7 Days';
    }
  }

  renderAdherenceChart();
  renderWeeklyHistoryLog();
}

function renderWeeklyHistoryLog() {
  const weeks = weeklyHistoryLog(6);
  const wrap = $('#weeklyHistoryLog');
  if (!weeks.length) { wrap.innerHTML = '<div class="empty">No weeks logged yet.</div>'; return; }

  wrap.innerHTML = weeks.map(w => {
    const feedback = weekPatternFeedback(w, weeks);
    const skippedName = w.mostSkippedSubject ? (SUBJECTS[w.mostSkippedSubject] ? SUBJECTS[w.mostSkippedSubject].name : w.mostSkippedSubject) : null;
    const col = w.pct >= 80 ? '#34a873' : w.pct >= 55 ? '#c99a5b' : '#f43f5e';
    return `
      <div class="week-log-card" style="border-left:3px solid ${col};">
        <div class="week-log-header">
          <strong>${w.weekIndex === 0 ? 'This Week' : 'Week of ' + escapeHtml(w.label)}</strong>
          <span class="week-log-pct" style="color:${col};background:${col}1f;padding:2px 8px;border-radius:999px;">${w.pct}%</span>
        </div>
        <div class="wkly-mini-bar"><div class="wkly-mini-fill" style="width:${w.pct}%;background:${col};"></div></div>
        <div class="week-log-sub">${w.done} done · ${w.skipped} skipped${skippedName ? ` · most skipped: ${escapeHtml(skippedName)} (${w.mostSkippedCount}x)` : ''}</div>
        <div class="week-log-feedback">${escapeHtml(feedback)}</div>
      </div>
    `;
  }).join('');
}

// ===== GRADES (CGPA TRACKER) =====
function renderGrades() {
  const p = cgpaProjection();
  $('#gpaProjected').textContent = p.projectedGpa.toFixed(3);
  $('#gpaConfirmed').textContent = p.confirmedGpa !== null ? p.confirmedGpa.toFixed(3) : '-';
  $('#gpaCreditsGraded').textContent = `${p.confirmedCredits}/${p.totalCredits}`;
  if (typeof renderAustExamHacks === 'function') renderAustExamHacks();

  $('#courseList').innerHTML = SEMESTER_COURSES.map(c => {
    const current = state.courseGrades[c.key] || '';
    const options = ['<option value="">Not graded</option>']
      .concat(GRADE_SCALE.map(g => `<option value="${g.letter}" ${g.letter===current?'selected':''}>${g.letter} (${g.gp.toFixed(2)})</option>`));
    return `
      <div class="course-row">
        ${subjectBadgeHtml(c.subject, 17)}
        <div class="course-info">
          <div class="course-name">${escapeHtml(c.name)}</div>
          <div class="course-meta">${escapeHtml(c.code)} · ${c.credits} cr · target ${c.targetLetter}</div>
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
    const sub = btn.dataset.gradessub;
    ['cgpa', 'hacks', 'attendance', 'syllabus', 'materials'].forEach(k => {
      $(`#grades-sub-${k}`)?.classList.toggle('active', sub === k);
    });
    if (sub === 'hacks') renderAustExamHacks();
    if (sub === 'attendance' && typeof renderAttendance === 'function') renderAttendance();
    if (sub === 'syllabus' && typeof renderSyllabus === 'function') renderSyllabus();
    if (sub === 'materials') renderMaterials();
  });
});


let _austHackFilter = 'all';

function renderAustExamHacks() {
  const wrap = $('#austHacksWrap');
  if (!wrap || typeof AUST_EXAM_HACKS === 'undefined') return;
  const filters = [
    { id: 'all',          label: 'All (10)' },
    { id: 'anti_partial', label: 'Anti-Partial' },
    { id: 'script',       label: 'Script & Neatness' },
    { id: 'root_prep',    label: 'Root-to-Finals' },
    { id: 'gpa_math',     label: '3.90 Math' }
  ];
  const items = _austHackFilter === 'all'
    ? AUST_EXAM_HACKS
    : AUST_EXAM_HACKS.filter(h => h.cat === _austHackFilter);

  wrap.innerHTML = `
    <div class="cardio-hud-card" style="border-color:rgba(212,196,168,0.32);background:linear-gradient(135deg,rgba(212,196,168,0.12),rgba(20,20,23,0.82));">
      <div class="wk-hud-top">
        <div>
          <div class="wk-hud-title-row">
            <span class="wk-hud-title">AUST 3.90 Exam Survival Hacks</span>
            <span class="wk-fixed-badge" style="color:#d4c4a8;border-color:rgba(212,196,168,0.45);background:rgba(212,196,168,0.12);">TARGET 3.900</span>
          </div>
          <div class="wk-hud-focus">Stop strict partial-mark cuts (4.0 → 3.0) &amp; build from Week 1 so finals stay calm.</div>
        </div>
      </div>
      <div class="wk-hud-metrics" style="grid-template-columns:repeat(3,1fr);margin-top:8px;">
        <div class="wk-metric"><span class="wk-m-val" style="color:#d4c4a8;">4× A+</span><span class="wk-m-lbl">CIM · QM · Labs</span></div>
        <div class="wk-metric"><span class="wk-m-val" style="color:#4cc28b;">2× A</span><span class="wk-m-lbl">IBM · ETMT</span></div>
        <div class="wk-metric"><span class="wk-m-val" style="color:#d4b483;">28/30</span><span class="wk-m-lbl">Quiz Shield</span></div>
      </div>
    </div>

    <div class="fatloss-deck">
      <div class="fl-filter-row" style="margin-top:0;">
        ${filters.map(f => `<button type="button" class="fl-filter-btn aust-fl-btn ${_austHackFilter === f.id ? 'active' : ''}" data-af="${f.id}">${f.label}</button>`).join('')}
      </div>
      <div class="fl-cards">
        ${items.map((h, idx) => `
          <div class="fl-card">
            <div class="fl-card-top">
              <span class="fl-tag" style="background:rgba(212,196,168,0.16);color:#d4c4a8;border-color:rgba(212,196,168,0.35);">${escapeHtml(h.tag)}</span>
              <span class="fl-metric">${escapeHtml(h.metric)}</span>
            </div>
            <div class="fl-card-title">${idx + 1}. ${escapeHtml(h.title)}</div>
            <div class="fl-card-why">${escapeHtml(h.why)}</div>
            <div class="fl-card-action"><strong>Hack:</strong> ${escapeHtml(h.action)}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  wrap.querySelectorAll('.aust-fl-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      _austHackFilter = btn.dataset.af;
      renderAustExamHacks();
    });
  });
}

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
          <span class="mat-title-with-ico">${subjectBadgeHtml(c.subject, 14)} <span class="day-title">${escapeHtml(c.code)} → ${escapeHtml(c.name)}</span></span>
          <label class="material-add-btn">
            + Add PDF
            <input type="file" accept="application/pdf" class="material-file-input" data-key="${c.key}" style="display:none;">
          </label>
        </div>
        ${files.length ? files.map(f => `
          <div class="history-item">
            <div class="material-file-info" data-key="${c.key}" data-id="${f.id}">
              <span class="mat-file-ico">${svgIcon('fileText', 15)}</span>
              <div>
                <strong>${escapeHtml(f.name)}</strong>
                <div class="hist-sub">${fmtFileSize(f.size)}</div>
              </div>
            </div>
            <button class="ex-remove-btn" data-key="${c.key}" data-id="${f.id}" aria-label="Remove">${svgIcon('x', 14)}</button>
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

// ---- Pro PDF Viewer (pdf.js, HiDPI, Zoom, Full-Doc Lazy Scroll, Live Page Sync, Dark Mode) ----
let _pdfDoc = null;
let _pdfPageNum = 1;
let _pdfZoom = 1.0;
let _pdfContinuous = true;
let _pdfInvert = (() => {
  try { return localStorage.getItem('gr_pdf_dark') === '1'; } catch (_) { return false; }
})();
let _pdfCurrentFile = null;
let _pdfRenderSeq = 0;
let _pdfRenderObserver = null;
let _pdfTrackObserver = null;
let _pdfVisibleRatios = new Map();
let _pdfRenderedPages = [];
let _pdfRenderingSet = new Set();
let _pdfProgrammaticScrollUntil = 0;

if (window.pdfjsLib) {
  // Only point to external worker when served over http/capacitor with separate files; single-file preview runs safely without external worker
  const isSingleFile = !document.querySelector('script[src*="pdf.min.js"]');
  if (!isSingleFile) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'js/pdfjs/pdf.worker.min.js';
  }
}

function dataUrlToUint8Array(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  const idx = dataUrl.indexOf('base64,');
  if (idx === -1) return null;
  const bin = atob(dataUrl.slice(idx + 7));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function teardownPdfObservers() {
  if (_pdfRenderObserver) { _pdfRenderObserver.disconnect(); _pdfRenderObserver = null; }
  if (_pdfTrackObserver) { _pdfTrackObserver.disconnect(); _pdfTrackObserver = null; }
  _pdfVisibleRatios.clear();
  _pdfRenderingSet.clear();
  _pdfRenderedPages = [];
}

function resetPdfScrollTop() {
  const wrap = $('#pdfViewerCanvasWrap');
  if (!wrap) return;
  wrap.scrollTop = 0;
  wrap.scrollLeft = 0;
}

async function openPdfViewer(file) {
  _pdfCurrentFile = file;
  _pdfZoom = 1.0;
  _pdfPageNum = 1;
  _pdfContinuous = true;
  teardownPdfObservers();

  const modal = $('#pdfViewerModal');
  if (modal) modal.classList.add('show');
  if ($('#pdfViewerTitle')) $('#pdfViewerTitle').textContent = file.name || 'Document.pdf';
  if ($('#pdfLoadingState')) $('#pdfLoadingState').style.display = 'flex';
  if ($('#pdfPagesContainer')) $('#pdfPagesContainer').innerHTML = '';
  resetPdfScrollTop();
  updatePdfToolbarUI();

  try {
    const rawBytes = dataUrlToUint8Array(file.data);
    const isSingleFile = !document.querySelector('script[src*="pdf.min.js"]');
    const opts = rawBytes ? { data: rawBytes } : { url: file.data };
    if (isSingleFile) opts.disableWorker = true;
    const loadingTask = pdfjsLib.getDocument(opts);
    _pdfDoc = await loadingTask.promise;
    if ($('#pdfLoadingState')) $('#pdfLoadingState').style.display = 'none';
    updatePdfToolbarUI();
    await renderPdfView({ resetScroll: true });
  } catch (err) {
    console.error('PDF load error:', err);
    if ($('#pdfLoadingState')) $('#pdfLoadingState').style.display = 'none';
    // Graceful browser iframe fallback if pdf.js fails
    const container = $('#pdfPagesContainer');
    if (container && file.data) {
      container.innerHTML = `<iframe src="${file.data}" class="pdf-fallback-frame" title="${escapeHtml(file.name)}"></iframe>`;
      resetPdfScrollTop();
    } else {
      showToast('Could not open this PDF.');
      closePdfViewer();
    }
  }
}

function updatePdfToolbarUI() {
  const total = _pdfDoc ? _pdfDoc.numPages : 1;
  if ($('#pdfViewerPage')) $('#pdfViewerPage').textContent = `/ ${total}`;
  const inp = $('#pdfPageInput');
  if (inp && document.activeElement !== inp) {
    inp.max = total;
    inp.value = _pdfPageNum;
  }
  if ($('#pdfZoomFitBtn')) $('#pdfZoomFitBtn').textContent = Math.round(_pdfZoom * 100) + '%';
  if ($('#pdfModeBtn')) {
    $('#pdfModeBtn').textContent = _pdfContinuous ? 'All' : '1P';
    $('#pdfModeBtn').classList.toggle('active', _pdfContinuous);
  }
  const darkBtn = $('#pdfInvertBtn');
  if (darkBtn) {
    darkBtn.classList.toggle('active', _pdfInvert);
    darkBtn.textContent = _pdfInvert ? '☀️ Light' : '🌙 Dark';
    darkBtn.setAttribute('aria-pressed', _pdfInvert ? 'true' : 'false');
  }
  $('#pdfViewerModal')?.classList.toggle('is-dark-pdf', _pdfInvert);
  $('#pdfPagesContainer')?.classList.toggle('is-inverted', _pdfInvert);
}

function computePageMetrics(page) {
  const wrap = $('#pdfViewerCanvasWrap');
  const availWidth = Math.max(260, (wrap ? wrap.clientWidth : 380) - 28);
  const baseVp = page.getViewport({ scale: 1 });
  const fitScale = availWidth / baseVp.width;
  const cssScale = fitScale * _pdfZoom;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.25);
  return {
    cssVp: page.getViewport({ scale: cssScale }),
    hiVp: page.getViewport({ scale: cssScale * dpr })
  };
}

function createPageSheetPlaceholder(pageNum, totalPages, cssWidth, cssHeight) {
  const pageWrap = document.createElement('div');
  pageWrap.className = 'pdf-page-sheet';
  pageWrap.dataset.page = String(pageNum);

  const box = document.createElement('div');
  box.className = 'pdf-page-box';
  box.style.width = Math.floor(cssWidth) + 'px';
  box.style.height = Math.floor(cssHeight) + 'px';

  const ph = document.createElement('div');
  ph.className = 'pdf-page-placeholder';
  ph.textContent = `Page ${pageNum}`;
  box.appendChild(ph);

  const badge = document.createElement('div');
  badge.className = 'pdf-page-num-badge';
  badge.textContent = `Page ${pageNum} of ${totalPages}`;

  pageWrap.appendChild(box);
  pageWrap.appendChild(badge);
  return pageWrap;
}

function pruneFarPdfCanvases(centerPage) {
  const MAX_CACHED = 18;
  if (_pdfRenderedPages.length <= MAX_CACHED) return;
  _pdfRenderedPages.sort((a, b) => Math.abs(b - centerPage) - Math.abs(a - centerPage));
  while (_pdfRenderedPages.length > MAX_CACHED) {
    const farPage = _pdfRenderedPages.shift();
    if (Math.abs(farPage - centerPage) <= 3) break;
    const sheet = $('#pdfPagesContainer')?.querySelector(`.pdf-page-sheet[data-page="${farPage}"]`);
    const box = sheet?.querySelector('.pdf-page-box');
    if (box) {
      box.innerHTML = `<div class="pdf-page-placeholder">Page ${farPage}</div>`;
      sheet.dataset.rendered = '';
    }
  }
}

async function ensurePdfPageRendered(pageNum, seq) {
  if (!_pdfDoc || seq !== _pdfRenderSeq) return;
  const container = $('#pdfPagesContainer');
  if (!container) return;
  const sheet = container.querySelector(`.pdf-page-sheet[data-page="${pageNum}"]`);
  if (!sheet || sheet.dataset.rendered === '1' || _pdfRenderingSet.has(pageNum)) return;

  _pdfRenderingSet.add(pageNum);
  try {
    const page = await _pdfDoc.getPage(pageNum);
    if (seq !== _pdfRenderSeq || !_pdfDoc) return;
    const { cssVp, hiVp } = computePageMetrics(page);

    const box = sheet.querySelector('.pdf-page-box');
    if (!box) return;
    box.style.width = Math.floor(cssVp.width) + 'px';
    box.style.height = Math.floor(cssVp.height) + 'px';

    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(hiVp.width);
    canvas.height = Math.floor(hiVp.height);
    canvas.style.width = Math.floor(cssVp.width) + 'px';
    canvas.style.height = Math.floor(cssVp.height) + 'px';

    const ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport: hiVp }).promise;
    if (seq !== _pdfRenderSeq || !_pdfDoc) return;

    box.innerHTML = '';
    box.appendChild(canvas);
    sheet.dataset.rendered = '1';
    if (!_pdfRenderedPages.includes(pageNum)) _pdfRenderedPages.push(pageNum);
    pruneFarPdfCanvases(_pdfPageNum);
  } catch (err) {
    console.warn('Page render error:', pageNum, err);
  } finally {
    _pdfRenderingSet.delete(pageNum);
  }
}

async function renderPdfView(opts = {}) {
  if (!_pdfDoc) return;
  const seq = ++_pdfRenderSeq;
  teardownPdfObservers();

  const container = $('#pdfPagesContainer');
  const wrap = $('#pdfViewerCanvasWrap');
  if (!container) return;
  container.innerHTML = '';
  updatePdfToolbarUI();

  if (opts.resetScroll || _pdfPageNum <= 1) {
    resetPdfScrollTop();
  }

  if (_pdfContinuous) {
    const firstPage = await _pdfDoc.getPage(Math.min(_pdfPageNum, _pdfDoc.numPages));
    if (seq !== _pdfRenderSeq) return;
    const { cssVp } = computePageMetrics(firstPage);

    const frag = document.createDocumentFragment();
    for (let p = 1; p <= _pdfDoc.numPages; p++) {
      frag.appendChild(createPageSheetPlaceholder(p, _pdfDoc.numPages, cssVp.width, cssVp.height));
    }
    container.appendChild(frag);

    if (opts.resetScroll || _pdfPageNum <= 1) {
      resetPdfScrollTop();
      requestAnimationFrame(() => {
        if (seq === _pdfRenderSeq && _pdfPageNum <= 1) resetPdfScrollTop();
      });
    } else {
      const targetSheet = container.querySelector(`.pdf-page-sheet[data-page="${_pdfPageNum}"]`);
      if (targetSheet && wrap) {
        _pdfProgrammaticScrollUntil = Date.now() + 450;
        wrap.scrollTop = Math.max(0, targetSheet.offsetTop - 12);
      }
    }

    // Render initial page + neighbor immediately so first screen is crisp
    const startP = Math.max(1, Math.min(_pdfPageNum, _pdfDoc.numPages));
    await ensurePdfPageRendered(startP, seq);
    if (startP + 1 <= _pdfDoc.numPages) ensurePdfPageRendered(startP + 1, seq);
    if (startP === 1 && (opts.resetScroll || _pdfPageNum === 1)) {
      resetPdfScrollTop();
    }

    // Lazy-render pages as user scrolls through the full document
    if (wrap && 'IntersectionObserver' in window) {
      _pdfRenderObserver = new IntersectionObserver((entries) => {
        if (seq !== _pdfRenderSeq) return;
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const pNum = parseInt(entry.target.dataset.page, 10);
            if (!isNaN(pNum)) ensurePdfPageRendered(pNum, seq);
          }
        });
      }, { root: wrap, rootMargin: '900px 0px', threshold: 0.01 });

      _pdfTrackObserver = new IntersectionObserver((entries) => {
        if (seq !== _pdfRenderSeq) return;
        entries.forEach(entry => {
          const pNum = parseInt(entry.target.dataset.page, 10);
          if (isNaN(pNum)) return;
          if (entry.isIntersecting) {
            _pdfVisibleRatios.set(pNum, entry.intersectionRatio);
          } else {
            _pdfVisibleRatios.delete(pNum);
          }
        });
        if (Date.now() < _pdfProgrammaticScrollUntil || _pdfVisibleRatios.size === 0) return;
        let bestPage = _pdfPageNum;
        let bestRatio = -1;
        _pdfVisibleRatios.forEach((ratio, pNum) => {
          if (ratio > bestRatio) { bestRatio = ratio; bestPage = pNum; }
        });
        if (bestPage !== _pdfPageNum) {
          _pdfPageNum = bestPage;
          updatePdfToolbarUI();
        }
      }, { root: wrap, threshold: [0.1, 0.35, 0.65] });

      container.querySelectorAll('.pdf-page-sheet').forEach(sheet => {
        _pdfRenderObserver.observe(sheet);
        _pdfTrackObserver.observe(sheet);
      });
    }
  } else {
    const page = await _pdfDoc.getPage(_pdfPageNum);
    if (seq !== _pdfRenderSeq) return;
    const { cssVp } = computePageMetrics(page);
    container.appendChild(createPageSheetPlaceholder(_pdfPageNum, _pdfDoc.numPages, cssVp.width, cssVp.height));
    resetPdfScrollTop();
    await ensurePdfPageRendered(_pdfPageNum, seq);
    resetPdfScrollTop();
  }
}

function goToPdfPage(num) {
  if (!_pdfDoc) return;
  const target = Math.max(1, Math.min(_pdfDoc.numPages, num));
  _pdfPageNum = target;
  updatePdfToolbarUI();
  if (_pdfContinuous) {
    const wrap = $('#pdfViewerCanvasWrap');
    const sheet = $('#pdfPagesContainer')?.querySelector(`.pdf-page-sheet[data-page="${target}"]`);
    if (sheet && wrap) {
      _pdfProgrammaticScrollUntil = Date.now() + 650;
      ensurePdfPageRendered(target, _pdfRenderSeq);
      if (target + 1 <= _pdfDoc.numPages) ensurePdfPageRendered(target + 1, _pdfRenderSeq);
      wrap.scrollTo({ top: Math.max(0, sheet.offsetTop - 12), behavior: 'smooth' });
      return;
    }
  }
  renderPdfView({ resetScroll: true });
}

function closePdfViewer() {
  teardownPdfObservers();
  $('#pdfViewerModal')?.classList.remove('show');
  _pdfDoc = null;
  _pdfCurrentFile = null;
  _pdfRenderSeq++;
  if ($('#pdfPagesContainer')) $('#pdfPagesContainer').innerHTML = '';
}

$('#pdfViewerClose')?.addEventListener('click', closePdfViewer);
$('#pdfPrevBtn')?.addEventListener('click', () => goToPdfPage(_pdfPageNum - 1));
$('#pdfNextBtn')?.addEventListener('click', () => goToPdfPage(_pdfPageNum + 1));
$('#pdfPageInput')?.addEventListener('change', (e) => {
  const n = parseInt(e.target.value, 10);
  if (!isNaN(n)) goToPdfPage(n);
});
$('#pdfZoomInBtn')?.addEventListener('click', () => {
  _pdfZoom = Math.min(2.5, Math.round((_pdfZoom + 0.25) * 100) / 100);
  renderPdfView();
});
$('#pdfZoomOutBtn')?.addEventListener('click', () => {
  _pdfZoom = Math.max(0.5, Math.round((_pdfZoom - 0.25) * 100) / 100);
  renderPdfView();
});
$('#pdfZoomFitBtn')?.addEventListener('click', () => {
  _pdfZoom = 1.0;
  renderPdfView();
});
$('#pdfModeBtn')?.addEventListener('click', () => {
  _pdfContinuous = !_pdfContinuous;
  renderPdfView();
});
$('#pdfInvertBtn')?.addEventListener('click', () => {
  _pdfInvert = !_pdfInvert;
  try { localStorage.setItem('gr_pdf_dark', _pdfInvert ? '1' : '0'); } catch (_) {}
  updatePdfToolbarUI();
});
$('#pdfDownloadBtn')?.addEventListener('click', () => {
  if (!_pdfCurrentFile || !_pdfCurrentFile.data) return;
  const a = document.createElement('a');
  a.href = _pdfCurrentFile.data;
  a.download = _pdfCurrentFile.name || 'document.pdf';
  a.click();
});
document.addEventListener('keydown', (e) => {
  if (!$('#pdfViewerModal')?.classList.contains('show')) return;
  if (e.key === 'Escape') closePdfViewer();
  if (e.key === 'ArrowRight') goToPdfPage(_pdfPageNum + 1);
  if (e.key === 'ArrowLeft') goToPdfPage(_pdfPageNum - 1);
});

// ===== JOURNALS =====
function renderJournalList(containerSel, arr, emptyText) {
  const el = $(containerSel);
  if (!arr.length) { el.innerHTML = `<div class="empty">${emptyText}</div>`; return; }
  el.innerHTML = arr.slice().reverse().map(e =>
    `<div class="journal-entry"><div class="j-date">${new Date(e.ts).toLocaleString()}</div><div class="j-text">${escapeHtml(e.text)}</div></div>`
  ).join('');
}

function renderHealth() { renderJournalList('#healthList', state.health, 'No entries yet.'); }
function renderThesis() {
  if (typeof renderThesisMilestones === 'function') renderThesisMilestones();
  renderJournalList('#thesisList', state.thesis, 'No notes yet.');
}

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
    const isWeekend = c.weekday === 5 || c.weekday === 6;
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
      ${subjectBadgeHtml(l.subject, 14)}
      <span class="dt-name">${escapeHtml(l.label)}</span>
      <span class="dt-pri" style="color:${l.status==='done'?'var(--green)':'var(--red)'}">${l.status === 'done' ? 'DONE' : 'SKIPPED'}</span>
    </div>
  `).join('');
  $('#calDayBody').innerHTML = `
    <div class="hist-sub" style="margin-bottom:10px;">${stats.done} done · ${stats.skipped} skipped${stats.pct!==null ? ' · '+stats.pct+'%' : ''} · workout ${stats.workoutLogged ? 'logged' : 'not logged'}</div>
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
  if ($('#workoutList')) renderJournalList('#workoutList', state.workoutNotes, 'No notes yet.');
  if ($('#healthList')) renderHealth();
  renderSessionSelect();
  populateCardioSelect();
  renderWorkoutHistoryList();
  if (typeof renderWeeklyReportSection === 'function') renderWeeklyReportSection();
  renderNutrition();
  renderProgressTracker();
  if (typeof render11MuscleHeatmapCard === 'function') render11MuscleHeatmapCard();
  if (typeof renderMonthlyWorkoutDiagrams === 'function') renderMonthlyWorkoutDiagrams();
}

function populateCardioSelect() {
  const sel = $('#cardioActivity');
  if (!sel || sel.childElementCount === CARDIO_ACTIVITIES.length) return;
  sel.innerHTML = CARDIO_ACTIVITIES.map(a => `<option value="${a.name}">${a.name}</option>`).join('');
}

$$('.subnav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.subnav-btn').forEach(b => b.classList.remove('active'));
    $$('.subpanel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    $(`#sub-${btn.dataset.sub}`).classList.add('active');
    if (btn.dataset.sub === 'progress') { drawWeightChart(); if (typeof render11MuscleHeatmapCard === 'function') render11MuscleHeatmapCard();
  if (typeof renderMonthlyWorkoutDiagrams === 'function') renderMonthlyWorkoutDiagrams(); }
    if (btn.dataset.sub === 'cardio') renderCardioSection();
    if (btn.dataset.sub === 'history' && typeof renderWeeklyReportSection === 'function') renderWeeklyReportSection();
    if (btn.dataset.sub === 'nutrition') drawCalorieChart();
    if (btn.dataset.sub === 'calendar') renderCalendar();
  });
});

// -- SESSIONS (v2.2 Fixed Plan + Animated Biomechanical SVG Overhaul) --
let _forceEditSession = false;
let _autoRestSec = 90;

const WK_SHORT_LABELS = {
  'Push A': 'Push A',
  'Pull B': 'Pull B',
  'Leg & Abs': 'Leg+Abs',
  'Legs': 'Legs',
  'Pull A': 'Pull A',
  'Push B': 'Push B',
  'Park Walk & Core': 'Park+Core'
};

function openFigureZoom(title, innerHtml) {
  let lb = $('#figureZoomModal');
  if (!lb) {
    lb = document.createElement('div');
    lb.id = 'figureZoomModal';
    lb.innerHTML = `
      <div class="fz-sheet">
        <div class="fz-head">
          <span id="fzTitle" class="fz-title"></span>
          <button type="button" id="fzCloseBtn" class="fz-close">✕ Close</button>
        </div>
        <div id="fzBody" class="fz-body"></div>
      </div>
    `;
    document.body.appendChild(lb);
    lb.addEventListener('click', e => { if (e.target.id === 'figureZoomModal') lb.classList.remove('show'); });
    lb.querySelector('#fzCloseBtn').addEventListener('click', () => lb.classList.remove('show'));
  }
  lb.querySelector('#fzTitle').textContent = title || 'Zoom View';
  lb.querySelector('#fzBody').innerHTML = innerHtml;
  lb.classList.add('show');
}

function openWorkoutFormModal(exerciseName, explicitSlug) {
  const modal = $('#wkFormModal');
  if (!modal) return;
  const meta = (typeof getExerciseMeta === 'function') ? getExerciseMeta(exerciseName) : { muscle: 'Strength', equipment: 'Gym', cues: [] };
  const anat = (typeof getExerciseAnatomy === 'function') ? getExerciseAnatomy(exerciseName) : { primary: [], secondary: [], head: meta.muscle, why: '' };
  $('#wkFormTitle').textContent = exerciseName;
  $('#wkFormSub').textContent = `${anat.head || meta.muscle} · ${meta.equipment}`;
  const stageHtml = (typeof getWorkoutAnimSVG === 'function') ? getWorkoutAnimSVG(exerciseName, 196, explicitSlug) : '';
  const stageEl = $('#wkFormStage');
  stageEl.innerHTML = `<div class="fz-tap-wrap" id="wkFormAnimZoomTrigger">${stageHtml}<span class="fz-zoom-badge">🔍 Tap to Zoom</span></div>`;
  stageEl.querySelector('#wkFormAnimZoomTrigger')?.addEventListener('click', () => {
    openFigureZoom(`${exerciseName} - Form Demo`, `<div class="fz-anim-big">${stageHtml}</div>`);
  });

  const anatBox = $('#wkFormAnatomyBox');
  if (anatBox && typeof buildAnatomicalBodySVG === 'function' && typeof compute11MuscleHeat === 'function') {
    const heatList = compute11MuscleHeat(7);
    const primId = (anat.primary && anat.primary[0]) || 'chest';
    const primHeat = heatList.find(h => h.id === primId) || { name: meta.muscle, sets: 0, targetMin: 10, targetMax: 16, status: '0 sets', level: 'zero' };
    const pct = Math.min(100, Math.round((primHeat.sets / primHeat.targetMin) * 100));
    const tiers = (typeof getExerciseImpactTiers === 'function')
      ? getExerciseImpactTiers(exerciseName)
      : { primary: anat.primary || [], secondary: anat.secondary || [], low: [] };
    const lblOf = (id) => (typeof ANAT_ZONE_LABELS !== 'undefined' && ANAT_ZONE_LABELS[id]) ? ANAT_ZONE_LABELS[id] : id;
    const fmtTier = (arr) => arr && arr.length ? arr.map(lblOf).join(' · ') : '-';
    const anatSvgHtml = buildAnatomicalBodySVG({ mode: 'focus', primary: tiers.primary, secondary: tiers.secondary, low: tiers.low, compact: true });
    const legendStripHtml = `
      <div class="wk-impact-breakdown">
        <div class="wk-imp-row"><span class="wk-imp-dot is-high"></span><strong>High Impact:</strong> <span>${escapeHtml(fmtTier(tiers.primary))}</span></div>
        ${tiers.secondary.length ? `<div class="wk-imp-row"><span class="wk-imp-dot is-mod"></span><strong>Passive (Mod):</strong> <span>${escapeHtml(fmtTier(tiers.secondary))}</span></div>` : ''}
        ${tiers.low.length ? `<div class="wk-imp-row"><span class="wk-imp-dot is-low"></span><strong>Stabilizer (Low):</strong> <span>${escapeHtml(fmtTier(tiers.low))}</span></div>` : ''}
      </div>
    `;
    anatBox.innerHTML = `
      <div class="wk-anat-focus-head">
        <span class="wk-form-cues-title" style="margin:0;">Muscle Impact Map</span>
        <span class="wk-anat-legend-mini">
          <i style="background:#ef4444;"></i>High
          <i style="background:#facc15;margin-left:6px;"></i>Passive
          <i style="background:#22d3ee;margin-left:6px;"></i>Low
        </span>
      </div>
      <div class="wk-anat-mini-stage fz-tap-wrap" id="wkFormAnatZoomTrigger">
        ${anatSvgHtml}
        <span class="fz-zoom-badge">🔍 Tap Figure to Zoom</span>
      </div>
      ${legendStripHtml}
      ${anat.why ? `<div class="wk-anat-why">${escapeHtml(anat.why)}</div>` : ''}
      <div class="wk-hit-gauge">
        <div class="wk-hit-row">
          <span><strong>${escapeHtml(primHeat.name)}</strong> weekly load: ${primHeat.sets}/${primHeat.targetMin} sets</span>
          <span class="wk-verdict-badge ${primHeat.level === 'opt' ? 'tone-good' : primHeat.level === 'mid' ? 'tone-neutral' : 'tone-warn'}">${escapeHtml(primHeat.status)}</span>
        </div>
        <div class="wk-progress-track" style="margin:6px 0 0;height:6px;">
          <div class="wk-progress-fill" style="width:${pct}%"></div>
        </div>
      </div>
    `;
    anatBox.querySelector('#wkFormAnatZoomTrigger')?.addEventListener('click', () => {
      const bigAnatSvg = buildAnatomicalBodySVG({ mode: 'focus', primary: tiers.primary, secondary: tiers.secondary, low: tiers.low, compact: false });
      openFigureZoom(`${exerciseName} - Muscle Impact Map`, `<div class="fz-anat-big">${bigAnatSvg}${legendStripHtml}</div>`);
    });
  }

  $('#wkFormCues').innerHTML = (meta.cues || []).map(c => `<li>${escapeHtml(c)}</li>`).join('');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeWorkoutFormModal() {
  const modal = $('#wkFormModal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

$('#wkFormClose')?.addEventListener('click', closeWorkoutFormModal);
$('#wkFormModal')?.addEventListener('click', e => {
  if (e.target.id === 'wkFormModal') closeWorkoutFormModal();
});

function renderWorkoutSplitStrip() {
  const strip = $('#wkSplitStrip');
  const pillsWrap = $('#wkTemplatePills');
  const todayIdx = new Date().getDay();
  if (strip) {
    strip.innerHTML = DAYS.map((dayName, idx) => {
      const mapped = DAY_SESSION_MAP[dayName];
      const isToday = idx === todayIdx;
      const isActive = mapped && activeSession === mapped && isToday;
      const shortDay = dayName.slice(0, 3);
      const shortSes = mapped ? (WK_SHORT_LABELS[mapped] || mapped) : 'Rest';
      return `
        <button class="wk-day-chip ${isToday ? 'is-today' : ''} ${mapped === activeSession ? 'is-selected' : ''} ${!mapped ? 'is-rest' : ''}"
          data-session="${mapped || ''}" data-day="${dayName}">
          <span class="wk-day-name">${shortDay}</span>
          <span class="wk-day-ses">${shortSes}</span>
        </button>
      `;
    }).join('');
    strip.querySelectorAll('.wk-day-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const ses = btn.dataset.session;
        if (ses && state.sessions[ses]) {
          activeSession = ses;
          _forceEditSession = false;
          renderSessionSelect();
        } else {
          showToast(`${btn.dataset.day} is Gym-Off Rest + 1–2 hr Outdoor Park Walk! Opening Cardio Hub.`); $('.subnav-btn[data-sub="cardio"]')?.click();
        }
      });
    });
  }
  if (pillsWrap) {
    const names = Object.keys(state.sessions);
    pillsWrap.innerHTML = names.map(n => `
      <button class="wk-tpl-pill ${n === activeSession ? 'active' : ''}" data-session="${escapeHtml(n)}">
        ${escapeHtml(n)}
      </button>
    `).join('');
    pillsWrap.querySelectorAll('.wk-tpl-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        activeSession = btn.dataset.session;
        _forceEditSession = false;
        renderSessionSelect();
      });
    });
  }
}

function renderSessionSelect() {
  const names = Object.keys(state.sessions);
  if (!activeSession || !state.sessions[activeSession]) {
    const def = todaysSessionName();
    activeSession = (def && state.sessions[def]) ? def : names[0];
  }
  renderWorkoutSplitStrip();
  renderSessionDetail();
}

function renderSessionDetail() {
  if (!state.sessions[activeSession]) {
    activeSession = Object.keys(state.sessions)[0] || 'Push A';
  }
  const s = state.sessions[activeSession];
  if (!s) return;
  ensureSessionFreshForToday(activeSession);
  const stats = calcSessionStats(activeSession);

  // Render Live Workout HUD Card
  const hud = $('#wkSessionHud');
  if (hud) {
    hud.innerHTML = `
      <div class="wk-hud-top">
        <div>
          <div class="wk-hud-title-row">
            <span class="wk-hud-title">${escapeHtml(activeSession)}</span>
            <span class="wk-fixed-badge">FIXED PLAN</span>
          </div>
          <div class="wk-hud-focus">${escapeHtml(s.focus || '')}</div>
        </div>
        ${buildRadialRingSVG(stats.pct, 58, 5, stats.pct >= 100 ? '#34a873' : '#c4b192', '#141417')}
      </div>
      <div class="wk-progress-track">
        <div class="wk-progress-fill" style="width:${stats.pct}%"></div>
      </div>
      <div class="wk-hud-metrics">
        <div class="wk-metric"><span class="wk-m-val">${stats.setsDone}/${stats.setsTotal}</span><span class="wk-m-lbl">Sets</span></div>
        <div class="wk-metric"><span class="wk-m-val">${stats.exDone}/${stats.exTotal}</span><span class="wk-m-lbl">Exercises</span></div>
        <div class="wk-metric"><span class="wk-m-val">${stats.volumeKg ? stats.volumeKg.toLocaleString() + ' kg' : '-'}</span><span class="wk-m-lbl">Volume</span></div>
        <div class="wk-metric"><span class="wk-m-val">~${s.approxCalories || 300}</span><span class="wk-m-lbl">kcal</span></div>
      </div>
    `;
    hud.querySelectorAll('.wk-rest-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        _autoRestSec = parseInt(btn.dataset.sec, 10) || 0;
        renderSessionDetail();
      });
    });
  }

  if (isSessionLoggedToday(activeSession) && !_forceEditSession) {
    const entry = state.workoutHistory.filter(h => h.session === activeSession && h.date === todayKey()).slice(-1)[0];
    $('#exerciseTableWrap').innerHTML = `
      <div class="session-logged-summary">
        <div class="session-logged-check">${svgIcon('check', 18)} ${escapeHtml(activeSession)} Logged Today</div>
        <div class="hist-sub">${entry.completed}/${entry.total} exercises${stats.volumeKg ? ' · ' + stats.volumeKg.toLocaleString() + ' kg volume' : ''}${entry.calories ? ' · ~' + entry.calories + ' kcal' : ''}</div>
        <button id="editLoggedSessionBtn" class="ghost-btn full-width" style="margin-top:10px;">Edit Today's Sets</button>
      </div>
    `;
    $('#editLoggedSessionBtn')?.addEventListener('click', () => { _forceEditSession = true; renderSessionDetail(); });
    $('#logSessionBtn').style.display = 'none';
    $('#clearSessionBtn').style.display = 'none';
    return;
  }

  $('#logSessionBtn').style.display = '';
  $('#clearSessionBtn').style.display = '';

  // Categorize exercises by muscle group bar (preserving original index `i` for all handlers)
  const MUSCLE_BAR_META = {
    chest:             { label: 'CHEST',               sub: 'Upper · Mid · Inner Pecs',         color: '#c88a78' },
    shoulders:         { label: 'SHOULDERS',           sub: 'Side & Rear Delts',                color: '#b4a5c8' },
    back:              { label: 'BACK',                sub: 'Lats · Mid-Back · Rhomboids',      color: '#d4c4a8' },
    traps:             { label: 'TRAPS',               sub: 'Upper Trapezius & Neck Armor',     color: '#14b8a6' },
    biceps:            { label: 'BICEPS',              sub: 'Long · Short Head · Brachialis',   color: '#d4c4a8' },
    triceps:           { label: 'TRICEPS',             sub: 'Long · Lateral · Medial Heads',    color: '#c99a6b' },
    quads:             { label: 'QUADS',               sub: 'Anterior Thigh & Knee Extension',  color: '#a8b2bd' },
    glutes:            { label: 'GLUTES',              sub: 'Gluteus Maximus & Hip Lockout',    color: '#c295a8' },
    hamstrings:        { label: 'HAMSTRINGS',          sub: 'Posterior Chain & Knee Flexion',   color: '#c99a5b' },
    calves:            { label: 'CALVES',              sub: 'Gastrocnemius & Soleus',           color: '#a1a1aa' },
    abs:               { label: 'ABS & CORE',          sub: 'Rectus · Obliques · Deep Core',    color: '#8fb3a8' },
    other:             { label: 'STRENGTH',            sub: 'Compound & Accessory',             color: '#94a3b8' }
  };

  function getSessionMuscleCatId(exName) {
    const anat = (typeof getExerciseAnatomy === 'function') ? getExerciseAnatomy(exName) : null;
    if ((exName || '').toLowerCase().includes('shrug')) return 'traps';
    const p = (anat && Array.isArray(anat.primary) && anat.primary[0]) ? anat.primary[0] : 'other';
    if (p === 'quads') return 'quads';
    if (p === 'glutes') return 'glutes';
    if (p === 'hamstrings') return 'hamstrings';
    return MUSCLE_BAR_META[p] ? p : 'other';
  }

  const grouped = [];
  const groupMap = {};
  s.exercises.forEach((ex, i) => {
    const catId = getSessionMuscleCatId(ex.name);
    if (!groupMap[catId]) {
      groupMap[catId] = { catId, meta: MUSCLE_BAR_META[catId] || MUSCLE_BAR_META.other, items: [] };
      grouped.push(groupMap[catId]);
    }
    groupMap[catId].items.push({ ex, i });
  });

  if (typeof window._collapsedMuscleGroups !== 'object' || !window._collapsedMuscleGroups) {
    window._collapsedMuscleGroups = {};
  }


  if (typeof window._warmupDoneMap !== 'object' || !window._warmupDoneMap) window._warmupDoneMap = {};
  if (typeof window._warmupCollapsed !== 'object' || !window._warmupCollapsed) window._warmupCollapsed = {};

  const warmups = Array.isArray(s.warmups) ? s.warmups : [];
  const wuDoneCount = warmups.filter((w, wi) => !!window._warmupDoneMap[`${activeSession}::${wi}`]).length;
  const wuAllDone = warmups.length > 0 && wuDoneCount === warmups.length;
  const wuCollapsed = !!window._warmupCollapsed[activeSession];

  const warmupHtml = warmups.length ? `
    <div class="wk-warmup-box ${wuCollapsed ? 'is-collapsed' : ''}">
      <button type="button" class="wk-warmup-bar ${wuAllDone ? 'is-done' : ''}" id="toggleWarmupBarBtn">
        <div class="wk-mg-left">
          <span class="wk-mg-dot" style="background:${wuAllDone ? '#34a873' : '#c99a5b'};"></span>
          <div class="wk-mg-titles">
            <span class="wk-mg-name">PRE-WORKOUT WARM-UP (5 MIN)</span>
            <span class="wk-mg-sub">Animated mobility &amp; joint prep before heavy sets</span>
          </div>
        </div>
        <div class="wk-mg-right">
          <span class="wk-mg-sets ${wuAllDone ? 'is-done' : ''}">${wuAllDone ? '✓ ' : ''}${wuDoneCount}/${warmups.length} done</span>
          <span class="wk-mg-chev">${wuCollapsed ? '▸' : '▾'}</span>
        </div>
      </button>
      <div class="wk-warmup-list">
        ${warmups.map((w, wi) => {
          const wkKey = `${activeSession}::${wi}`;
          const isDone = !!window._warmupDoneMap[wkKey];
          const wuAnim = (typeof getWorkoutAnimSVG === 'function') ? getWorkoutAnimSVG(w.name, 60, w.slug) : '';
          return `
            <div class="wk-warmup-item ${isDone ? 'is-done' : ''}">
              <button type="button" class="wk-warmup-thumb wk-wu-open" data-form="${escapeHtml(w.name)}" data-slug="${escapeHtml(w.slug || '')}" aria-label="Zoom ${escapeHtml(w.name)}">
                ${wuAnim}
                <span class="wk-wu-zoom-pill">ZOOM</span>
              </button>
              <button type="button" class="wk-warmup-info wk-wu-open" data-form="${escapeHtml(w.name)}" data-slug="${escapeHtml(w.slug || '')}">
                <div class="wk-warmup-name">${escapeHtml(w.name)}</div>
                <div class="wk-warmup-target">${escapeHtml(w.target)} · Tap to zoom</div>
              </button>
              <button type="button" class="wk-wu-check ${isDone ? 'done' : ''}" data-wukey="${escapeHtml(wkKey)}">
                ${isDone ? '✓ Done' : 'Done'}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  ` : '';

  const postCardioHtml = s.postCardio ? `
    <div class="wk-post-cardio-bar">
      <div class="wk-pc-left">
        <div class="wk-pc-tag">POST-LIFT CARDIO (10-MIN TREADMILL CAP)</div>
        <div class="wk-pc-label">${escapeHtml(s.postCardio.label)}</div>
      </div>
      <button type="button" id="logPostLiftCardioBtn" class="wk-cardio-jump-btn">+ Log ${s.postCardio.minutes}m</button>
    </div>
  ` : '';

  const cardioJumpBanner = (s.type === 'Cardio') ? `
    <div class="wk-cardio-jump-banner">
      <div>
        <div class="wk-cardio-jump-title">Cardio Tracker &amp; Unfair Fat Loss Hacks</div>
        <div class="wk-cardio-jump-sub">Log incline walks, post-meal walks, HIIT &amp; view science-backed fat-loss cheat codes.</div>
      </div>
      <button type="button" id="jumpToCardioTabBtn" class="wk-cardio-jump-btn">Open Cardio →</button>
    </div>
  ` : '';

  $('#exerciseTableWrap').innerHTML = cardioJumpBanner + warmupHtml + grouped.map(grp => {
    let grpSetsDone = 0, grpSetsTotal = 0;
    grp.items.forEach(({ ex }) => {
      const arr = getExerciseSetsDone(ex);
      grpSetsDone += arr.filter(Boolean).length;
      grpSetsTotal += arr.length;
    });
    const grpPct = grpSetsTotal ? Math.round((grpSetsDone / grpSetsTotal) * 100) : 0;
    const grpDone = grpSetsTotal > 0 && grpSetsDone === grpSetsTotal;
    const collapseKey = `${activeSession}::${grp.catId}`;
    const isCollapsed = !!window._collapsedMuscleGroups[collapseKey];

    const cardsHtml = grp.items.map(({ ex, i }) => {
      const setsArr = getExerciseSetsDone(ex);
      const doneCount = setsArr.filter(Boolean).length;
      const allDone = doneCount === setsArr.length && setsArr.length > 0;
      const meta = (typeof getExerciseMeta === 'function') ? getExerciseMeta(ex.name) : { muscle: 'Strength', equipment: '' };
      const animSvg = (typeof getWorkoutAnimSVG === 'function') ? getWorkoutAnimSVG(ex.name, 84) : '';
      const rm = (typeof estimate1RM === 'function') ? estimate1RM(ex.weight, ex.reps) : null;
      const coach = (typeof getExerciseCoachData === 'function') ? getExerciseCoachData(ex.name) : null;

      return `
        <div class="wk-ex-card ${allDone ? 'is-complete' : ''}" data-i="${i}">
          <div class="wk-ex-top">
            <button class="wk-svg-stage" data-form="${escapeHtml(ex.name)}" aria-label="View animated form for ${escapeHtml(ex.name)}">
              ${animSvg}
              <span class="wk-svg-hint">FORM</span>
            </button>
            <div class="wk-ex-info">
              <div class="wk-ex-title-row">
                <button class="wk-ex-name-btn" data-form="${escapeHtml(ex.name)}">${escapeHtml(ex.name)}</button>
                <button class="wk-all-btn ${allDone ? 'done' : ''}" data-i="${i}" title="Toggle all sets">
                  ${allDone ? svgIcon('check', 14) + ' Done' : doneCount + '/' + setsArr.length}
                </button>
              </div>
              <div class="wk-ex-tags">
                <span class="wk-muscle-tag">${escapeHtml(meta.muscle)}</span>
                <span class="wk-target-tag">${ex.sets} × ${escapeHtml(ex.reps)}</span>
                ${rm ? `<span class="ex-1rm-tag">1RM ~${rm}kg</span>` : ''}
              </div>
            </div>
          </div>

          ${coach ? `
            <div class="wk-coach-strip">
              <div class="wk-coach-text">
                <strong>Last (${escapeHtml(coach.lastDateShort)}): ${coach.lastWeight} kg</strong> · Start ${coach.startKg} kg, then adjust:
              </div>
              <div class="wk-coach-chips">
                <button class="wk-coach-chip" data-i="${i}" data-w="${coach.startKg}">Start ${coach.startKg}kg</button>
                <button class="wk-coach-chip is-up" data-i="${i}" data-w="${coach.upSmallKg}">+2.5 (${coach.upSmallKg})</button>
                <button class="wk-coach-chip is-up" data-i="${i}" data-w="${coach.upBigKg}">+5 (${coach.upBigKg})</button>
                <button class="wk-coach-chip is-down" data-i="${i}" data-w="${coach.downKg}">−5 (${coach.downKg})</button>
              </div>
            </div>
          ` : ''}

          <div class="wk-ex-controls">
            <div class="wk-set-pills">
              ${setsArr.map((isDone, sIdx) => `
                <button class="wk-set-pill ${isDone ? 'done' : ''}" data-i="${i}" data-s="${sIdx}">
                  ${isDone ? '✓' : 'S' + (sIdx + 1)}
                </button>
              `).join('')}
            </div>
            <div class="wk-weight-stepper">
              <button class="wk-step-btn" data-i="${i}" data-delta="-2.5" aria-label="Decrease weight">−</button>
              <input type="text" inputmode="decimal" class="wk-weight-input" data-i="${i}" value="${escapeHtml(ex.weight)}" placeholder="kg">
              <button class="wk-step-btn" data-i="${i}" data-delta="2.5" aria-label="Increase weight">+</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="wk-muscle-group ${isCollapsed ? 'is-collapsed' : ''}" style="--mg-color:${grp.meta.color};">
        <button type="button" class="wk-muscle-bar ${grpDone ? 'is-done' : ''}" data-collapse="${escapeHtml(collapseKey)}">
          <div class="wk-mg-left">
            <span class="wk-mg-dot"></span>
            <div class="wk-mg-titles">
              <span class="wk-mg-name">${escapeHtml(grp.meta.label)}</span>
              <span class="wk-mg-sub">${escapeHtml(grp.meta.sub)} · ${grp.items.length} ${grp.items.length === 1 ? 'exercise' : 'exercises'}</span>
            </div>
          </div>
          <div class="wk-mg-right">
            <span class="wk-mg-sets ${grpDone ? 'is-done' : ''}">${grpDone ? '✓ ' : ''}${grpSetsDone}/${grpSetsTotal} sets</span>
            <span class="wk-mg-chev">${isCollapsed ? '▸' : '▾'}</span>
          </div>
          <div class="wk-mg-progress"><div class="wk-mg-progress-fill" style="width:${grpPct}%;"></div></div>
        </button>
        <div class="wk-muscle-cards">
          ${cardsHtml}
        </div>
      </div>
    `;
  }).join('') + postCardioHtml;

  $('#toggleWarmupBarBtn')?.addEventListener('click', () => {
    window._warmupCollapsed[activeSession] = !window._warmupCollapsed[activeSession];
    renderSessionDetail();
  });
  $$('.wk-wu-check').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.wukey;
      window._warmupDoneMap[k] = !window._warmupDoneMap[k];
      renderSessionDetail();
    });
  });
  $('#logPostLiftCardioBtn')?.addEventListener('click', async () => {
    if (!s.postCardio) return;
    const entry = await addCardioEntry(s.postCardio.activity, s.postCardio.minutes);
    if (entry) {
      showToast(`Logged ${entry.activity} (${entry.minutes}m · ~${entry.calories} kcal).`);
      renderCardioHud(); renderCardioLog();
    }
  });

  $('#jumpToCardioTabBtn')?.addEventListener('click', () => {
    const cardioBtn = $('.subnav-btn[data-sub="cardio"]');
    if (cardioBtn) cardioBtn.click();
  });

  $$('.wk-muscle-bar').forEach(bar => {
    bar.addEventListener('click', () => {
      const k = bar.dataset.collapse;
      window._collapsedMuscleGroups[k] = !window._collapsedMuscleGroups[k];
      renderSessionDetail();
    });
  });

  // Bind Animated Form Modal trigger (exercises + warm-ups)
  $$('.wk-svg-stage, .wk-ex-name-btn, .wk-wu-open').forEach(btn => {
    btn.addEventListener('click', () => openWorkoutFormModal(btn.dataset.form, btn.dataset.slug || null));
  });

  // Bind individual Set Pill toggles
  $$('.wk-set-pill').forEach(btn => {
    btn.addEventListener('click', async () => {
      const exIdx = +btn.dataset.i;
      const setIdx = +btn.dataset.s;
      const becameDone = await toggleExerciseSet(activeSession, exIdx, setIdx);
      
      renderSessionDetail();
    });
  });

  // Bind 1-tap All-Sets toggle
  $$('.wk-all-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const exIdx = +btn.dataset.i;
      const becameDone = await toggleExerciseAllSets(activeSession, exIdx);
      
      renderSessionDetail();
    });
  });

  // Bind Smart Overload Coach quick-apply chips
  $$('.wk-coach-chip').forEach(btn => {
    btn.addEventListener('click', async () => {
      await updateExerciseField(activeSession, +btn.dataset.i, 'weight', btn.dataset.w);
      showToast(`Set target weight to ${btn.dataset.w} kg`);
      renderSessionDetail();
    });
  });

  // Bind Weight Steppers & direct input
  $$('.wk-step-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      await bumpExerciseWeight(activeSession, +btn.dataset.i, parseFloat(btn.dataset.delta));
      renderSessionDetail();
    });
  });
  $$('.wk-weight-input').forEach(inp => {
    inp.addEventListener('change', async () => {
      await updateExerciseField(activeSession, +inp.dataset.i, 'weight', inp.value.trim());
      renderSessionDetail();
    });
  });
}

$('#logSessionBtn')?.addEventListener('click', async () => {
  const s = state.sessions[activeSession];
  await logWorkoutSession(activeSession);
  if (typeof playHonorHigh === 'function') playHonorHigh();
  const completed = s.exercises.filter(e => e.done).length;
  if (completed === s.exercises.length && s.exercises.length > 0 && typeof fireCelebration === 'function') {
    fireCelebration('#34a873', false);
  }
  showToast(workoutSessionMessage(activeSession, completed, s.exercises.length, s.approxCalories));
  renderWorkoutHistoryList();
  if (typeof renderWeeklyReportSection === 'function') renderWeeklyReportSection();
  if (typeof render11MuscleHeatmapCard === 'function') render11MuscleHeatmapCard();
  if (typeof renderMonthlyWorkoutDiagrams === 'function') renderMonthlyWorkoutDiagrams();
  _forceEditSession = false;
  renderSessionDetail();
});

$('#clearSessionBtn')?.addEventListener('click', async () => {
  await clearSessionCompletion(activeSession);
  showToast('Reset all sets for this session.');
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
        <div><strong>${escapeHtml(h.session)}</strong><div class="hist-sub">${escapeHtml(h.date)} · ${h.completed}/${h.total} exercises${h.calories ? ' · ~'+h.calories+' kcal' : ''}</div></div>
        <button class="ex-remove-btn" data-id="${h.id}" aria-label="Remove">${svgIcon('x', 14)}</button>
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
  const all = (state.cardioLog || []).slice().reverse();
  if (!all.length) {
    wrap.innerHTML = '<div class="empty" style="padding:10px 0;font-size:0.78rem;">No cardio logged yet — tap any quick tile above to start your streak.</div>';
    return;
  }
  const visible = _cardioShowAll ? all : all.slice(0, 4);
  wrap.innerHTML = visible.map(c => `
    <div class="history-item" style="padding:8px 10px;">
      <div>
        <strong style="font-size:0.82rem;">${escapeHtml(c.activity)}</strong>
        <div class="hist-sub">${escapeHtml(c.date)} · ${c.minutes} min · ~${c.calories} kcal</div>
      </div>
      <button class="ex-remove-btn" data-id="${c.id}" aria-label="Remove">${svgIcon('x', 14)}</button>
    </div>
  `).join('') + (all.length > 4 ? `
    <button type="button" id="cardioShowAllBtn" class="cardio-more-btn">${_cardioShowAll ? 'Show less' : `Show all ${all.length} sessions`}</button>
  ` : '');
  wrap.querySelectorAll('.ex-remove-btn').forEach(b => b.addEventListener('click', async () => {
    await removeCardioEntry(b.dataset.id);
    renderCardioHud();
    renderCardioLog();
  }));
  $('#cardioShowAllBtn')?.addEventListener('click', () => {
    _cardioShowAll = !_cardioShowAll;
    renderCardioLog();
  });
}

$('#cardioForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const activity = $('#cardioActivity').value;
  const minutes = $('#cardioMinutes').value;
  const entry = await addCardioEntry(activity, minutes);
  if (!entry) return;
  $('#cardioMinutes').value = '';
  showToast(`${entry.activity} logged. ~${entry.calories} kcal for ${entry.minutes} min.`);
  renderCardioHud();
  renderCardioLog();
});

let _fatLossFilter = 'all';
let _flSpotlightIdx = 0;
let _flOpenId = null;
let _cardioShowAll = false;

function computeCardioStreak() {
  const dates = new Set((state.cardioLog || []).map(c => c.date));
  if (!dates.size) return 0;
  let streak = 0;
  const d = new Date();
  if (!dates.has(todayKey(d))) d.setDate(d.getDate() - 1);
  while (dates.has(todayKey(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

function renderCardioSection() {
  populateCardioSelect();
  renderCardioHud();
  renderCardioLog();
  renderFatLossHacksDeck();
}

function renderCardioHud() {
  const wrap = $('#cardioHudWrap');
  if (!wrap) return;
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 6);
  const weekCut = todayKey(weekAgo);
  const weekEntries = (state.cardioLog || []).filter(c => c.date >= weekCut);
  const totalMin = weekEntries.reduce((s, c) => s + (parseInt(c.minutes, 10) || 0), 0);
  const totalCal = weekEntries.reduce((s, c) => s + (parseInt(c.calories, 10) || 0), 0);
  const streak = computeCardioStreak();
  const goalMin = 150;
  const pct = Math.min(100, Math.round((totalMin / goalMin) * 100));
  const remMin = Math.max(0, goalMin - totalMin);
  const fatKg = (totalCal / 7700).toFixed(2);

  let nudge = 'Start with a 10-min walk today — momentum beats perfection.';
  if (totalMin >= goalMin) nudge = 'Weekly target smashed! Every extra walk now is pure fat-loss bonus.';
  else if (totalMin >= 90) nudge = `Only ${remMin} min left to crush your 150-min weekly goal — finish strong.`;
  else if (totalMin > 0) nudge = `Nice start (${totalMin}m logged). One 20-min gym rotation pushes you way ahead.`;

  const radius = 36;
  const circ = 2 * Math.PI * radius;
  const offset = circ * (1 - pct / 100);

  const tiles = [
    { title: 'Treadmill + Cross', sub: '10m + 10m · ~150 kcal', activity: '10m Treadmill + 10m Cross Trainer', min: 20, accent: '#d4c4a8' },
    { title: '10/10/10 Gym Mix',  sub: '30 min · ~234 kcal',    activity: '10/10/10 Gym Cardio Mix',           min: 30, accent: '#a855f7' },
    { title: 'Outdoor Park Walk', sub: '60 min · ~330 kcal',    activity: 'Outdoor Park Walk (1–2 hr)',        min: 60, accent: '#34a873' },
    { title: 'Post-Meal Walk',    sub: '10 min · ~45 kcal',     activity: 'Post-Meal Walk (10–15 min)',        min: 10, accent: '#c99a5b' }
  ];

  wrap.innerHTML = `
    <div class="cardio-hero">
      <div class="cardio-hero-row">
        <div class="cardio-ring-wrap">
          <svg class="cardio-ring-svg" viewBox="0 0 88 88">
            <circle class="cardio-ring-bg" cx="44" cy="44" r="${radius}" />
            <circle class="cardio-ring-fg" cx="44" cy="44" r="${radius}"
              stroke-dasharray="${circ.toFixed(1)}"
              stroke-dashoffset="${offset.toFixed(1)}" />
          </svg>
          <div class="cardio-ring-center">
            <span class="cardio-ring-min">${totalMin}</span>
            <span class="cardio-ring-goal">/ ${goalMin}m</span>
          </div>
        </div>
        <div class="cardio-hero-info">
          <div class="cardio-kicker">WEEKLY FAT-BURN PACE</div>
          <div class="cardio-nudge">${escapeHtml(nudge)}</div>
          <div class="cardio-pill-stats">
            <span class="c-pill">🔥 ${streak}d streak</span>
            <span class="c-pill">⚡ ${totalCal.toLocaleString()} kcal</span>
            <span class="c-pill">📉 ~${fatKg} kg eq</span>
          </div>
        </div>
      </div>

      <div class="cardio-tile-grid">
        ${tiles.map((t, idx) => `
          <button type="button" class="cardio-tile" data-tidx="${idx}" style="--tile-acc:${t.accent};">
            <span class="ct-dot"></span>
            <div class="ct-body">
              <div class="ct-title">${escapeHtml(t.title)}</div>
              <div class="ct-sub">${escapeHtml(t.sub)}</div>
            </div>
            <span class="ct-plus">+</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  wrap.querySelectorAll('.cardio-tile').forEach(btn => {
    btn.addEventListener('click', async () => {
      const t = tiles[+btn.dataset.tidx];
      if (!t) return;
      const beforeMin = totalMin;
      const entry = await addCardioEntry(t.activity, t.min);
      if (entry) {
        if (beforeMin < goalMin && (beforeMin + entry.minutes) >= goalMin && typeof fireCelebration === 'function') {
          fireCelebration('#34a873', false);
          showToast(`Weekly 150m cardio goal smashed! (+${entry.minutes}m · ~${entry.calories} kcal)`);
        } else {
          showToast(`Logged ${t.title} (+${entry.minutes}m · ~${entry.calories} kcal)`);
        }
        renderCardioHud();
        renderCardioLog();
      }
    });
  });
}

$('#toggleCustomCardioBtn')?.addEventListener('click', () => {
  const drawer = $('#cardioCustomDrawer');
  if (!drawer) return;
  const open = drawer.style.display !== 'none';
  drawer.style.display = open ? 'none' : 'block';
  $('#toggleCustomCardioBtn').textContent = open ? '+ Custom' : 'Close';
});

function renderFatLossHacksDeck() {
  const wrap = $('#fatLossHacksWrap');
  if (!wrap || typeof UNFAIR_FAT_LOSS_HACKS === 'undefined' || !UNFAIR_FAT_LOSS_HACKS.length) return;

  const spot = UNFAIR_FAT_LOSS_HACKS[_flSpotlightIdx % UNFAIR_FAT_LOSS_HACKS.length];

  wrap.innerHTML = `
    <div class="fl-sleek-wrap">
      <div class="fl-spotlight">
        <div class="fl-spot-top">
          <span class="fl-spot-kicker">DAILY FAT-LOSS CHEAT CODE · ${(_flSpotlightIdx % UNFAIR_FAT_LOSS_HACKS.length) + 1}/${UNFAIR_FAT_LOSS_HACKS.length}</span>
          <button type="button" id="nextFlSpotBtn" class="fl-next-btn">Next →</button>
        </div>
        <div class="fl-spot-title">${escapeHtml(spot.title)}</div>
        <div class="fl-spot-metric">${escapeHtml(spot.metric)}</div>
        <div class="fl-spot-action">${escapeHtml(spot.action)}</div>
      </div>

      <div class="fl-acc-head">All ${UNFAIR_FAT_LOSS_HACKS.length} Unfair Fat-Loss Hacks <span style="opacity:0.6;font-weight:500;">(tap to expand)</span></div>
      <div class="fl-acc-list">
        ${UNFAIR_FAT_LOSS_HACKS.map(h => {
          const isOpen = _flOpenId === h.id;
          return `
            <div class="fl-acc-item ${isOpen ? 'is-open' : ''}">
              <button type="button" class="fl-acc-row" data-flid="${escapeHtml(h.id)}">
                <span class="fl-acc-tag">${escapeHtml(h.tag)}</span>
                <span class="fl-acc-title">${escapeHtml(h.title)}</span>
                <span class="fl-acc-chev">${isOpen ? '▾' : '▸'}</span>
              </button>
              ${isOpen ? `
                <div class="fl-acc-body">
                  <div class="fl-acc-why">${escapeHtml(h.why)}</div>
                  <div class="fl-acc-do"><strong>Action:</strong> ${escapeHtml(h.action)}</div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  $('#nextFlSpotBtn')?.addEventListener('click', () => {
    _flSpotlightIdx = (_flSpotlightIdx + 1) % UNFAIR_FAT_LOSS_HACKS.length;
    renderFatLossHacksDeck();
  });

  wrap.querySelectorAll('.fl-acc-row').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.flid;
      _flOpenId = (_flOpenId === id) ? null : id;
      renderFatLossHacksDeck();
    });
  });
}

// -- NUTRITION (Chart.js) --
function renderNutrition() {
  if (typeof renderTodayCalorieCard === "function") renderTodayCalorieCard();
  if (typeof renderFoodScannerCard === 'function') renderFoodScannerCard(false);
  const totals = todaysMealTotals();
  const t = state.nutritionTargets;
  const bar = (label, val, target, color) => {
    const pct = target ? Math.min(100, Math.round((val/target)*100)) : 0;
    return `<div class="macro-row"><div class="macro-label">${label}<span>${val}/${target}</span></div><div class="macro-track"><div class="macro-fill" style="width:${pct}%; background:${color};"></div></div></div>`;
  };
  $('#macroBars').innerHTML =
    bar('Calories', totals.calories, t.calories, '#d4c4a8') +
    bar('Protein (g)', totals.protein, t.protein, '#34a873') +
    bar('Carbs (g)', totals.carbs, t.carbs, '#c99a5b') +
    bar('Fat (g)', totals.fat, t.fat, '#a855f7');

  if (typeof renderMealCombos === 'function') renderMealCombos();
  $('#quickFoods').innerHTML = QUICK_FOODS.map((f,i) => `<button class="food-chip-btn" data-i="${i}">${escapeHtml(f.name)}</button>`).join('');
  $$('.food-chip-btn').forEach(b => b.addEventListener('click', async () => {
    const f = QUICK_FOODS[+b.dataset.i];
    await addMeal(f.name, f.calories, f.protein, f.carbs, f.fat);
    renderNutrition();
  }));

  const todayMeals = state.meals.filter(m => m.date === todayKey()).slice().reverse();
  $('#mealList').innerHTML = todayMeals.length ? todayMeals.map(m => `
    <div class="meal-item">
      <div><strong>${escapeHtml(m.name)}</strong><div class="hist-sub">${m.calories} cal · P${m.protein} C${m.carbs} F${m.fat}</div></div>
      <button class="ex-remove-btn" data-id="${m.id}" aria-label="Remove">${svgIcon('x', 14)}</button>
    </div>
  `).join('') : '<div class="empty">No meals logged today.</div>';
  $('#mealList').querySelectorAll('.ex-remove-btn').forEach(b => b.addEventListener('click', async () => {
    await removeMeal(b.dataset.id); renderNutrition();
  }));

  $('#targetCalories').value = t.calories; $('#targetProtein').value = t.protein;
  $('#targetCarbs').value = t.carbs; $('#targetFat').value = t.fat;

  drawCalorieChart();
}

function drawCalorieChart() {
  const canvas = $('#calorieChart');
  if (!canvas || typeof Chart === 'undefined') return;
  const days = weeklyCalorieTotals();
  const target = state.nutritionTargets.calories || 0;
  const today = todayKey();

  if (_calorieChartInst) _calorieChartInst.destroy();
  const datasets = [{
    type: 'bar',
    label: 'Calories',
    data: days.map(d => d.calories),
    backgroundColor: days.map(d => {
      if (d.calories === 0) return '#1c1c1c';
      if (target && d.calories > target) return '#ef4444cc';
      return d.date === today ? '#d4c4a8dd' : '#64748baa';
    }),
    borderRadius: 6,
    barPercentage: 0.65
  }];
  if (target) {
    datasets.push({
      type: 'line',
      label: 'Target',
      data: days.map(() => target),
      borderColor: '#c99a5b99',
      borderDash: [5, 4],
      borderWidth: 1.5,
      pointRadius: 0,
      fill: false
    });
  }

  _calorieChartInst = new Chart(canvas.getContext('2d'), {
    data: { labels: days.map(d => d.label), datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#111',
          borderColor: '#2a2a2a',
          borderWidth: 1,
          callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.parsed.y} kcal` }
        }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#888', font: { size: 10 } } },
        y: { beginAtZero: true, grid: { color: '#181818' }, ticks: { color: '#777', font: { size: 10 } } }
      }
    }
  });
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

// -- PROGRESS (Chart.js) --
function renderProgressTracker() {
  const g = weightGoalProgress();
  if (g.goal) {
    const r = 52, circ = 2 * Math.PI * r;
    const offset = circ - (g.pct/100) * circ;
    $('#goalRingBox').innerHTML = `
      <div class="goal-ring-svg-wrap">
        <svg viewBox="0 0 120 120" width="120" height="120">
          <circle cx="60" cy="60" r="${r}" fill="none" stroke="#181818" stroke-width="9"/>
          <circle cx="60" cy="60" r="${r}" fill="none" stroke="#d4c4a8" stroke-width="9"
            stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"
            transform="rotate(-90 60 60)" style="transition: stroke-dashoffset .6s ease;"/>
        </svg>
        <div class="goal-ring-center">
          <strong>${g.pct}%</strong>
        </div>
      </div>
      <div class="goal-sub">${g.current ?? '-'} kg → ${g.goal} kg goal</div>
    `;
  } else {
    $('#goalRingBox').innerHTML = `<div class="empty">Set a weight goal below to see progress here.</div>`;
  }

  const entries = state.progressLog.slice().reverse();
  $('#progressList').innerHTML = entries.length ? entries.map(p => `
    <div class="history-item">
      <div><strong>${escapeHtml(p.date)}</strong><div class="hist-sub">${[p.weight?p.weight+' kg':null, p.waist?'waist '+p.waist+'cm':null, p.chest?'chest '+p.chest+'cm':null].filter(Boolean).join(' · ')}${p.note ? ' - '+escapeHtml(p.note) : ''}</div></div>
      <button class="ex-remove-btn" data-id="${p.id}" aria-label="Remove">${svgIcon('x', 14)}</button>
    </div>
  `).join('') : '<div class="empty">No check-ins yet.</div>';
  $('#progressList').querySelectorAll('.ex-remove-btn').forEach(b => b.addEventListener('click', async () => {
    await removeProgressEntry(b.dataset.id); renderProgressTracker(); drawWeightChart();
  }));
  if (!$('#progressDate').value) $('#progressDate').value = todayKey();
}

$('#progressForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  await addProgressEntry($('#progressDate').value, $('#progressWeight').value, $('#progressWaist').value, $('#progressChest').value, $('#progressNote').value);
  e.target.reset(); $('#progressDate').value = todayKey();
  renderProgressTracker(); drawWeightChart();
});
$('#goalForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  await setWeightGoal($('#goalWeight').value);
  renderProgressTracker(); drawWeightChart();
});

function drawWeightChart() {
  const canvas = $('#weightChart');
  const wrap = $('#weightChartWrap');
  const empty = $('#weightChartEmpty');
  if (!canvas || typeof Chart === 'undefined') return;
  const entries = state.progressLog.filter(p => p.weight !== null);

  if (entries.length < 2) {
    if (empty) empty.style.display = '';
    if (wrap) wrap.style.display = 'none';
    if (_weightChartInst) { _weightChartInst.destroy(); _weightChartInst = null; }
    return;
  }
  if (empty) empty.style.display = 'none';
  if (wrap) wrap.style.display = '';
  if (_weightChartInst) _weightChartInst.destroy();

  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 180);
  grad.addColorStop(0, 'rgba(212, 196, 168, 0.28)');
  grad.addColorStop(1, 'rgba(212, 196, 168, 0.0)');

  const datasets = [{
    label: 'Weight (kg)',
    data: entries.map(e => e.weight),
    borderColor: '#d4c4a8',
    backgroundColor: grad,
    borderWidth: 2,
    tension: 0.35,
    fill: true,
    pointRadius: 3.5,
    pointBackgroundColor: '#d4c4a8'
  }];
  if (state.weightGoal.goal) {
    datasets.push({
      label: 'Goal',
      data: entries.map(() => state.weightGoal.goal),
      borderColor: '#34a87388',
      borderDash: [5, 4],
      borderWidth: 1.5,
      pointRadius: 0,
      fill: false
    });
  }

  _weightChartInst = new Chart(ctx, {
    type: 'line',
    data: { labels: entries.map(e => e.date.slice(5)), datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#111',
          borderColor: '#2a2a2a',
          borderWidth: 1,
          callbacks: { label: c => ` ${c.dataset.label}: ${c.parsed.y} kg` }
        }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#888', font: { size: 10 } } },
        y: { grid: { color: '#181818' }, ticks: { color: '#777', font: { size: 10 } } }
      }
    }
  });
}

$('#healthForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const input = $('#healthInput');
  if (!input.value.trim()) return;
  state.health.push({ ts: Date.now(), text: input.value.trim() });
  input.value = ''; await saveState(); renderHealth();
});
$('#thesisForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const input = $('#thesisInput');
  if (!input.value.trim()) return;
  state.thesis.push({ ts: Date.now(), text: input.value.trim() });
  input.value = ''; await saveState(); renderThesis();
});
$('#workoutForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const input = $('#workoutInput');
  if (!input.value.trim()) return;
  state.workoutNotes.push({ ts: Date.now(), text: input.value.trim() });
  input.value = ''; await saveState(); renderWorkout();
});

// ===== STUCK & TIPS MODALS (Overhauled v2.9.2 — Pessimistic Reality Checks + Random Cheat Codes) =====
let _activeStuckCat = 'starting';

function renderStuckCategory(cat) {
  const safeCat = HACKS[cat] ? cat : 'starting';
  _activeStuckCat = safeCat;
  $$('.stuck-cat-btn').forEach(b => b.classList.toggle('active', b.dataset.cat === safeCat));
  const pool = (HACKS[safeCat] || []).slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked = pool.slice(0, 2);

  // Pair a randomized tactical counter-hack (Fat Loss / Craving hack for diet/workout or mixed; Study Cheat for study/focus)
  let counterHack = null;
  let counterLabel = '⚡ RANDOM TACTICAL COUNTER-HACK';
  const useFatLossPool = (
    safeCat === 'nutrition' ||
    safeCat === 'workout' ||
    ((safeCat === 'motivation' || safeCat === 'badstreak') && Math.random() < 0.5)
  );
  if (useFatLossPool && typeof UNFAIR_FAT_LOSS_HACKS !== 'undefined' && UNFAIR_FAT_LOSS_HACKS.length) {
    counterHack = UNFAIR_FAT_LOSS_HACKS[Math.floor(Math.random() * UNFAIR_FAT_LOSS_HACKS.length)];
    counterLabel = '⚡ RANDOM FAT-LOSS / CRAVING CHEAT CODE';
  } else if (typeof UNFAIR_STUDY_CHEATS !== 'undefined' && UNFAIR_STUDY_CHEATS.length) {
    counterHack = UNFAIR_STUDY_CHEATS[Math.floor(Math.random() * UNFAIR_STUDY_CHEATS.length)];
    counterLabel = '⚡ RANDOM STUDY / CAMPUS CHEAT CODE';
  }

  const resEl = $('#stuckResults');
  if (resEl) {
    const roastsHtml = picked.map(h => `
      <div class="hack-line is-brutal">${escapeHtml(h.replace('{gpa}', effectiveGpaTarget()))}</div>
    `).join('');

    const counterHtml = counterHack ? `
      <div class="stuck-counter-card">
        <div class="stuck-counter-hdr">${counterLabel}</div>
        <div class="fl-card-top">
          <span class="fl-tag">${escapeHtml(counterHack.tag)}</span>
          <span class="fl-metric">${escapeHtml(counterHack.metric)}</span>
        </div>
        <div class="fl-card-title">${escapeHtml(counterHack.title)}</div>
        <div class="fl-card-action"><strong>Do This Now:</strong> ${escapeHtml(counterHack.action)}</div>
      </div>
    ` : '';

    resEl.innerHTML = roastsHtml + counterHtml;
  }
}

function openStuck() {
  const modal = $('#stuckModal');
  if (!modal) return;
  modal.classList.add('show');
  renderStuckCategory(_activeStuckCat || 'starting');
}
function closeStuck() { $('#stuckModal')?.classList.remove('show'); }
$('#stuckClose')?.addEventListener('click', closeStuck);
$('#stuckShuffleBtn')?.addEventListener('click', () => renderStuckCategory(_activeStuckCat));
$('#stuckModal')?.addEventListener('click', e => { if (e.target.id === 'stuckModal') closeStuck(); });
$$('.stuck-cat-btn').forEach(btn => {
  btn.addEventListener('click', () => renderStuckCategory(btn.dataset.cat));
});
$('#stuckBtnGlobal')?.addEventListener('click', openStuck);

function renderTipsCategory(cat) {
  const safeCat = (cat === 'sparks' || TIPS_LIBRARY[cat]) ? cat : 'sparks';
  $$('.tips-cat-btn').forEach(b => b.classList.toggle('active', b.dataset.cat === safeCat));
  const resEl = $('#tipsResults');
  if (!resEl) return;
  if (safeCat === 'sparks' && typeof renderMindSparksDeck === 'function') {
    renderMindSparksDeck(resEl);
  } else if (safeCat === 'study' && typeof UNFAIR_STUDY_CHEATS !== 'undefined') {
    resEl.innerHTML = UNFAIR_STUDY_CHEATS.map((h, i) => `
      <div class="fl-card" style="margin-bottom:8px;">
        <div class="fl-card-top">
          <span class="fl-tag" style="background:rgba(56,189,248,0.16);color:#38bdf8;border-color:rgba(56,189,248,0.38);">${escapeHtml(h.tag)}</span>
          <span class="fl-metric">${escapeHtml(h.metric)}</span>
        </div>
        <div class="fl-card-title">${i + 1}. ${escapeHtml(h.title)}</div>
        <div class="fl-card-why">${escapeHtml(h.why)}</div>
        <div class="fl-card-action"><strong>Do This:</strong> ${escapeHtml(h.action)}</div>
      </div>
    `).join('');
  } else if (safeCat === 'fatloss' && typeof UNFAIR_FAT_LOSS_HACKS !== 'undefined') {
    resEl.innerHTML = UNFAIR_FAT_LOSS_HACKS.map((h, i) => `
      <div class="fl-card" style="margin-bottom:8px;">
        <div class="fl-card-top">
          <span class="fl-tag">${escapeHtml(h.tag)}</span>
          <span class="fl-metric">${escapeHtml(h.metric)}</span>
        </div>
        <div class="fl-card-title">${i + 1}. ${escapeHtml(h.title)}</div>
        <div class="fl-card-why">${escapeHtml(h.why)}</div>
        <div class="fl-card-action"><strong>Do This:</strong> ${escapeHtml(h.action)}</div>
      </div>
    `).join('');
  } else {
    resEl.innerHTML = (TIPS_LIBRARY[safeCat] || []).map(t => `<div class="hack-line">${escapeHtml(t)}</div>`).join('');
  }
}
function openTips() {
  const modal = $('#tipsModal');
  if (!modal) return;
  modal.classList.add('show');
  renderTipsCategory('study');
}
function closeTips() { $('#tipsModal')?.classList.remove('show'); }
$('#tipsClose')?.addEventListener('click', closeTips);
$('#tipsModal')?.addEventListener('click', e => { if (e.target.id === 'tipsModal') closeTips(); });
$('#tipsBtnGlobal')?.addEventListener('click', openTips);
$$('.tips-cat-btn').forEach(btn => {
  btn.addEventListener('click', () => renderTipsCategory(btn.dataset.cat));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeStuck(); closeTips(); }
});

// ---- Skip reason modal wiring ----
(function initSkipReasonModal() {
  const quick = $('#skipReasonQuick');
  if (quick) {
    quick.innerHTML = SKIP_REASONS.map(r => `<button class="stuck-cat-btn" data-reason="${escapeHtml(r)}">${escapeHtml(r)}</button>`).join('');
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
    const tasks = getRoutineForDay(day);
    const isToday = day === todayName;
    const block = document.createElement('div');
    block.className = 'day-block' + (isToday ? ' is-today' : '');
    block.innerHTML = `
      <div class="day-title-row">
        <span class="day-title">${day}</span>
        ${isToday ? '<span class="today-tag">TODAY</span>' : ''}
        <span class="day-count">${tasks.length} task${tasks.length===1?'':'s'}</span>
      </div>
      ${tasks.map(t => {
        const subjName = SUBJECTS[t.subject] ? SUBJECTS[t.subject].name : t.subject;
        return `
        <div class="day-task pri-border-${t.priority}">
          ${subjectBadgeHtml(t.subject, 14)}
          <span class="dt-time">${fmtTime(t.start)}</span>
          <span class="dt-name">${escapeHtml(t.label || subjName)}</span>
          <span class="dt-pri pri-${t.priority}">${PRIORITY[t.priority].label}</span>
        </div>`;
      }).join('')}
    `;
    wrap.appendChild(block);
  });
}

function renderUniSchedule() {
  const wrap = $('#uniSchedule');
  wrap.innerHTML = '';
  const todayName = DAYS[new Date().getDay()];
  DAYS.forEach(day => {
    const classes = getUniScheduleForDay(day);
    if (!classes.length) return;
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
          ${subjectBadgeHtml(c.subject || 'uni', 15)}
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
    const sub = btn.dataset.routinesub;
    ['overall', 'uni', 'edit'].forEach(k => {
      $(`#routine-sub-${k}`)?.classList.toggle('active', sub === k);
    });
    if (sub === 'uni') renderUniSchedule();
    if (sub === 'edit' && typeof renderRoutineEditor === 'function') renderRoutineEditor();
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
  if (name === 'grades') renderGrades();
  if (name === 'workout') renderWorkout();
  if (name === 'thesis') renderThesis();
  if (name === 'facts' && typeof renderMindSparksDeck === 'function') renderMindSparksDeck($('#factsContainer'));
  if (name === 'settings') renderSettings();
}
$$('.nav-btn').forEach(b => b.addEventListener('click', () => { if (typeof hapticLight === 'function') hapticLight(); showTab(b.dataset.tab); }));

// ===== NOTIFICATION PERMISSION BUTTON =====
$('#enableNotifs')?.addEventListener('click', async () => {
  if (typeof isNative === 'function' && isNative()) {
    const perm = (typeof nativeEnsurePermission === 'function') ? await nativeEnsurePermission() : await nativeRequestPermission();
    let count = 0;
    if (perm === 'granted') count = await nativeScheduleRoutine();
    updateNotifRow(perm, count);
    showToast(perm === 'granted' ? `Notifications ON · ${count} exact alarms queued!` : 'Please allow Notifications in Android Settings.');
    return;
  }
  const perm = await requestNotifPermission();
  updateNotifRow(perm);
});
$('#testNotif')?.addEventListener('click', async () => {
  if (typeof isNative === 'function' && isNative()) {
    const perm = (typeof nativeEnsurePermission === 'function') ? await nativeEnsurePermission() : await nativeRequestPermission();
    if (perm !== 'granted') {
      updateNotifRow(perm);
      showToast('Notification permission denied — enable Notifications for Guardian in Android Settings.');
      return;
    }
    const ok = (typeof nativeSendTestStartPush === 'function') ? await nativeSendTestStartPush() : false;
    if (ok) {
      showToast('Test push scheduled in 3s — lock your screen or pull down status bar!');
    } else {
      showToast('Android blocked the alarm — allow Alarms & Reminders for Guardian in Settings.');
    }
    return;
  }
  sendTestNotification();
});

function updateNotifRow(perm, alarmCount) {
  const btn = $('#enableNotifs');
  const status = $('#notifStatus');
  if (perm === 'granted') {
    status.textContent = alarmCount ? `Background Push ON · ${alarmCount} exact alarms queued` : 'Background Push ON (Screen-Off Ready)';
    btn.style.display = 'none';
  } else if (perm === 'denied') {
    status.textContent = 'Notifications blocked - enable from phone Settings.';
    btn.style.display = 'none';
  } else {
    status.textContent = 'Notifications: tap to enable';
    btn.style.display = '';
  }
}

if (!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) {
  if ('Notification' in window) updateNotifRow(Notification.permission);
}

$('#settingsBtn')?.addEventListener('click', () => showTab('settings'));

// ===== SETTINGS =====
async function renderSettings() {
  if (typeof isNative === 'function' && isNative() && typeof nativeCheckPermission === 'function') {
    const _p = await nativeCheckPermission();
    const _cnt = (typeof nativeGetPendingCount === 'function') ? await nativeGetPendingCount() : (window._scheduledAlarmCount || 0);
    updateNotifRow(_p, _cnt);
  } else if ('Notification' in window) {
    updateNotifRow(Notification.permission);
  }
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
  if (!confirm('This permanently erases ALL data on this device - points, logs, workouts, PDFs, everything. Export a backup first if unsure. Continue?')) return;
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
hydrateStaticIcons();
stateReady.then(() => {
  showTab('dashboard');
  setInterval(() => {
    if (document.hidden) return;
    if ($('#tab-dashboard').classList.contains('active')) renderDashboard();
  }, 30000);
});

// ===== v2.10 HONOR AUDIO CONTROLS & LIVE MISSED-WORK ALERT DETECTOR =====
function updateSfxSettingsUI() {
  const on = (typeof isSoundEnabled === 'function') ? isSoundEnabled() : true;
  const lbl = $('#sfxStatusLabel');
  const btn = $('#toggleSfxBtn');
  if (lbl) lbl.innerHTML = `Audio SFX: <strong>${on ? 'ON' : 'OFF'}</strong> (F1 Radio on Notifications & Random Texts · High Honor on Done · Low Honor on Skip)`;
  if (btn) btn.textContent = on ? 'Mute' : 'Enable';
}

function triggerMissedTaskAlert(taskName) {
  if (typeof playHonorLow === 'function') playHonorLow();
  if (typeof showToast === 'function') {
    showToast(`Missed: ${taskName} — time's up! Mark it Done or Skipped.`);
  }
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    try {
      new Notification(`Missed: ${taskName}`, {
        body: `You missed ${taskName}. Open Guardian to log it.`
      });
    } catch (e) {}
  }
}

function checkMissedTasksLive() {
  if (typeof state === 'undefined' || typeof getRoutineForDay !== 'function') return;
  const now = new Date();
  const dayName = DAYS[now.getDay()];
  const tKey = todayKey(now);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const tasks = getRoutineForDay(dayName) || [];
  let alerted = {};
  try { alerted = JSON.parse(localStorage.getItem('gr_missed_alerted_' + tKey) || '{}'); } catch (e) {}

  let changed = false;
  tasks.forEach(task => {
    if (!task.end) return;
    const [eh, em] = task.end.split(':').map(Number);
    const endMins = eh * 60 + em;
    // Alert only if task ended within the last 1–30 minutes and hasn't been logged yet
    if (nowMins >= endMins + 1 && nowMins <= endMins + 30) {
      const id = taskId(dayName, task);
      const logKey = id + '_' + tKey;
      const isLogged = (state.logs || []).some(l => l.id === logKey);
      if (!isLogged && !alerted[logKey]) {
        const subjName = (typeof SUBJECTS !== 'undefined' && SUBJECTS[task.subject]) ? SUBJECTS[task.subject].name : task.subject;
        const name = task.label || subjName || 'Scheduled Task';
        alerted[logKey] = true;
        changed = true;
        triggerMissedTaskAlert(name);
      }
    }
  });
  if (changed) {
    try { localStorage.setItem('gr_missed_alerted_' + tKey, JSON.stringify(alerted)); } catch (e) {}
  }
}

(function initHonorAudioUI() {
  updateSfxSettingsUI();
  $('#toggleSfxBtn')?.addEventListener('click', () => {
    if (typeof setSoundEnabled === 'function' && typeof isSoundEnabled === 'function') {
      setSoundEnabled(!isSoundEnabled());
      updateSfxSettingsUI();
      showToast(isSoundEnabled() ? 'Honor sound effects enabled.' : 'Honor sound effects muted.');
    }
  });
  $('#testHighHonorBtn')?.addEventListener('click', () => {
    if (typeof playHonorHigh === 'function') playHonorHigh();
    showToast('High Honor — Task Completed!');
  });
  $('#testLowHonorBtn')?.addEventListener('click', () => {
    if (typeof playHonorLow === 'function') playHonorLow();
    showToast('Low Honor — Task Skipped / Missed.');
  });
  $('#testMissedBannerBtn')?.addEventListener('click', () => {
    triggerMissedTaskAlert('Scheduled Study Block');
  });
  setInterval(checkMissedTasksLive, 60000);
})();

// ===== v2.11 LIVE HEADS-UP PUSH NOTIFICATION BANNER (START + END WITH ✓ / ✕) =====
let _livePushTimer = null;
function showLivePushBanner({ title, body, phase = 'start', onDone = null, onSkip = null }) {
  const host = $('#livePushOverlay');
  if (!host) return;
  if (_livePushTimer) clearTimeout(_livePushTimer);
  const nowStr = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const isEnd = phase === 'end';
  host.innerHTML = `
    <div class="live-push-card ${isEnd ? 'is-end' : 'is-start'}">
      <div class="lp-meta">
        <span class="lp-app">GUARDIAN · ${isEnd ? 'TIME ENDED' : 'LIVE SCHEDULE'}</span>
        <span class="lp-time">${escapeHtml(nowStr)}</span>
        <button type="button" class="lp-close" id="lpCloseBtn" aria-label="Dismiss">✕</button>
      </div>
      <div class="lp-title">${escapeHtml(title)}</div>
      <div class="lp-body">${escapeHtml(body)}</div>
      ${isEnd ? `
        <div class="lp-actions">
          <button type="button" class="lp-btn is-done" id="lpDoneBtn">✓ Done</button>
          <button type="button" class="lp-btn is-skip" id="lpSkipBtn">✕ Crossed</button>
        </div>
      ` : ''}
    </div>
  `;
  host.classList.add('show');

  const dismiss = () => host.classList.remove('show');
  $('#lpCloseBtn')?.addEventListener('click', dismiss);
  $('#lpDoneBtn')?.addEventListener('click', async () => {
    dismiss();
    if (typeof playHonorHigh === 'function') playHonorHigh();
    if (onDone) await onDone();
    else showToast(`Marked ✓ Done: ${title}`);
  });
  $('#lpSkipBtn')?.addEventListener('click', async () => {
    dismiss();
    if (typeof playHonorLow === 'function') playHonorLow();
    if (onSkip) await onSkip();
    else showToast(`Marked ✕ Crossed: ${title}`);
  });

  _livePushTimer = setTimeout(dismiss, isEnd ? 14000 : 8500);
}

function checkLiveRoutineAlerts() {
  if (typeof state === 'undefined' || typeof getRoutineForDay !== 'function') return;
  const now = new Date();
  const dayName = DAYS[now.getDay()];
  const tKey = todayKey(now);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const tasks = getRoutineForDay(dayName) || [];
  let fired = {};
  try { fired = JSON.parse(localStorage.getItem('gr_live_alerts_' + tKey) || '{}'); } catch (e) {}

  let changed = false;
  tasks.forEach(task => {
    const id = taskId(dayName, task);
    const logKey = id + '_' + tKey;
    const title = (typeof formatTaskNotifTitle === 'function') ? formatTaskNotifTitle(task) : (task.label || task.subject);
    const timeWindow = (typeof formatTaskTimeWindow === 'function') ? formatTaskTimeWindow(task) : `${task.start} – ${task.end}`;

    // 1. Live Start Notification (within 0–2 mins of start time)
    if (task.start) {
      const [sh, sm] = task.start.split(':').map(Number);
      const startMins = sh * 60 + sm;
      const startKey = 'start_' + logKey;
      if (nowMins >= startMins && nowMins <= startMins + 2 && !fired[startKey]) {
        fired[startKey] = true;
        changed = true;
        if (typeof playF1Radio === 'function') playF1Radio();
        const _stCat = (typeof getRealityCategoryForTask === 'function') ? getRealityCategoryForTask(task) : null;
        const _stLine = (typeof pickRealityLine === 'function') ? pickRealityLine(_stCat) : '';
        showLivePushBanner({ title, body: _stLine ? `${timeWindow} · ${_stLine}` : timeWindow, phase: 'start' });
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          try { new Notification(title, { body: timeWindow }); } catch (e) {}
        }
      }
    }

    // 2. Live End Notification (within 0–15 mins of end time if not yet logged)
    if (task.end) {
      const [eh, em] = task.end.split(':').map(Number);
      const endMins = eh * 60 + em;
      const endKey = 'end_' + logKey;
      const isLogged = (state.logs || []).some(l => l.id === logKey);
      if (nowMins >= endMins && nowMins <= endMins + 15 && !isLogged && !fired[endKey]) {
        fired[endKey] = true;
        changed = true;
        if (typeof playF1Radio === 'function') playF1Radio();
        showLivePushBanner({
          title: `${title} — Ended`,
          body: `${timeWindow} · Mark ✓ Done or ✕ Crossed.`,
          phase: 'end',
          onDone: async () => {
            if (typeof logTask === 'function') { await logTask(dayName, task, 'done'); renderHeader(); renderDashboard(); }
          },
          onSkip: async () => {
            if (typeof logTask === 'function') { await logTask(dayName, task, 'skipped'); renderHeader(); renderDashboard(); }
          }
        });
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          try { new Notification(`${title} — Ended`, { body: `${timeWindow} · Mark ✓ Done or ✕ Crossed.` }); } catch (e) {}
        }
      }
    }
  });

  if (changed) {
    try { localStorage.setItem('gr_live_alerts_' + tKey, JSON.stringify(fired)); } catch (e) {}
  }
}

(function bindLiveNotifButtons() {
  const testStartBtn = $('#testNotif');
  if (testStartBtn) {
    const clone = testStartBtn.cloneNode(true);
    testStartBtn.parentNode.replaceChild(clone, testStartBtn);
    clone.addEventListener('click', async () => {
      if (typeof nativeSendTestStartPush === 'function' && await nativeSendTestStartPush()) {
        showToast('F1 Radio start push scheduled in 3s — lock screen to test!');
      } else {
        if (typeof playF1Radio === 'function') playF1Radio();
      }
      showLivePushBanner({
        title: 'Industrial & Business Management (IPE 4203)',
        body: '7:30 PM – 9:00 PM · ' + ((typeof pickRealityLine === 'function') ? pickRealityLine('study') : 'Start now.'),
        phase: 'start'
      });
    });
  }

  $('#testEndNotif')?.addEventListener('click', async () => {
    if (typeof nativeSendTestEndPush === 'function' && await nativeSendTestEndPush()) {
      showToast('F1 Radio end push (✓ Done / ✕ Crossed) scheduled in 3s — push ✕ for Low Honor!');
    } else {
      if (typeof playF1Radio === 'function') playF1Radio();
    }
    showLivePushBanner({
      title: 'Industrial & Business Management (IPE 4203) — Ended',
      body: '7:30 PM – 9:00 PM · Mark ✓ Done or ✕ Crossed.',
      phase: 'end'
    });
  });

    $('#testLockCountdownNotif')?.addEventListener('click', async () => {
    const res = (typeof nativeSendLockscreenCountdownPush === 'function')
      ? await nativeSendLockscreenCountdownPush()
      : { native: false, title: '⏱ Guardian Countdown Alert', body: (typeof pickRealityLine === 'function') ? pickRealityLine() : 'Stay locked in.' };
    if (typeof showLivePushBanner === 'function') {
      showLivePushBanner({ title: res.title, body: res.body, phase: 'start' });
    }
    showToast(res.native ? 'Lock-screen timer + fact push scheduled (fires in 2.5s).' : 'Lock-screen timer + fact preview shown.');
  });

  $('#testRealityNotif')?.addEventListener('click', async () => {
    let title = 'Guardian Reality Check';
    let body = (typeof pickRealityLine === 'function') ? pickRealityLine() : 'Stop negotiating with your own laziness.';
    if (typeof nativeSendTestRealityPush === 'function') {
      const res = await nativeSendTestRealityPush();
      if (res && res.title) { title = res.title; body = res.body; }
      if (res && res.native) showToast('Reality check queued in 3s — lock your screen to test!');
    } else if (typeof playF1Radio === 'function') {
      playF1Radio();
    }
    showLivePushBanner({ title, body, phase: 'start' });
  });

  $('#resyncNotifsBtn')?.addEventListener('click', async () => {
    if (typeof isNative === 'function' && isNative() && typeof nativeScheduleRoutine === 'function') {
      const count = await nativeScheduleRoutine();
      updateNotifRow('granted', count);
      showToast(`Resynced ${count} exact background alarms for the next 7 days.`);
    } else {
      showToast('Live browser preview active · Install APK for screen-off Android alarms.');
    }
  });

  setInterval(checkLiveRoutineAlerts, 15000);
})();
