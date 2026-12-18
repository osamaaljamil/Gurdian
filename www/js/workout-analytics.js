// ===== GUARDIAN v2.3 - SMART OVERLOAD COACH, WEEKLY REPORTS & MONTHLY DIAGRAMS =====

function _parseRepsNum(repsStr) {
  const m = String(repsStr || '').match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 10;
}

function _entryVolumeAndSets(entry) {
  let sets = 0, volume = 0;
  (entry.exercises || []).forEach(ex => {
    const arr = Array.isArray(ex.setsDone)
      ? ex.setsDone
      : Array.from({ length: Math.max(1, parseInt(ex.sets, 10) || 3) }, () => !!ex.done);
    const doneSets = arr.filter(Boolean).length;
    sets += doneSets;
    const w = parseFloat(ex.weight);
    if (!isNaN(w) && w > 0 && doneSets > 0) {
      volume += Math.round(w * _parseRepsNum(ex.reps) * doneSets);
    }
  });
  return { sets, volume };
}

function _formatShortDate(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return dateStr;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// 1. SMART PROGRESSIVE OVERLOAD COACH
function getExerciseCoachData(exerciseName) {
  const hist = (state.workoutHistory || []).slice().sort((a, b) => (b.ts || 0) - (a.ts || 0));
  let last = null;
  let bestWeight = 0;
  let best1RM = 0;

  for (const h of hist) {
    const ex = (h.exercises || []).find(e => e.name === exerciseName);
    if (!ex) continue;
    const w = parseFloat(ex.weight);
    if (isNaN(w) || w <= 0) continue;
    if (!last) {
      last = { weight: w, date: h.date, done: !!ex.done, reps: ex.reps, sets: ex.sets };
    }
    if (w > bestWeight) bestWeight = w;
    const rm = (typeof estimate1RM === 'function') ? (estimate1RM(w, ex.reps) || 0) : 0;
    if (rm > best1RM) best1RM = rm;
  }

  if (!last) return null;
  const startKg = last.weight;
  const upSmallKg = Math.round((startKg + 2.5) * 10) / 10;
  const upBigKg = Math.round((startKg + 5) * 10) / 10;
  const downKg = Math.max(2.5, Math.round((startKg - 5) * 10) / 10);

  return {
    lastWeight: startKg,
    lastDate: last.date,
    lastDateShort: _formatShortDate(last.date),
    lastDone: last.done,
    bestWeight,
    best1RM,
    startKg,
    upSmallKg,
    upBigKg,
    downKg,
    headline: last.done
      ? `Last (${_formatShortDate(last.date)}): ${startKg} kg · Start at ${startKg} kg, then +5 kg or −5 kg`
      : `Last (${_formatShortDate(last.date)}): ${startKg} kg (partial) · Start at ${startKg} kg or drop −5 kg`
  };
}

// 2. WEEKLY WORKOUT REPORT ENGINE
function _weekBounds(weekOffset) {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day - (weekOffset * 7));
  start.setHours(0, 0, 0, 0);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return {
    start,
    end,
    startKey: todayKey(start),
    endKey: todayKey(end),
    label: `${_formatShortDate(todayKey(start))} – ${_formatShortDate(todayKey(end))}`
  };
}

function _aggregateWeek(startKey, endKey) {
  const entries = (state.workoutHistory || []).filter(h => h.date >= startKey && h.date <= endKey);
  let totalSets = 0, totalVolume = 0, totalCals = 0;
  const exMaxWeight = {};
  entries.forEach(h => {
    const sv = _entryVolumeAndSets(h);
    totalSets += sv.sets;
    totalVolume += sv.volume;
    totalCals += (h.calories || 300);
    (h.exercises || []).forEach(ex => {
      const w = parseFloat(ex.weight);
      if (!isNaN(w) && w > 0) {
        exMaxWeight[ex.name] = Math.max(exMaxWeight[ex.name] || 0, w);
      }
    });
  });
  return {
    sessions: entries.length,
    totalSets,
    totalVolume,
    totalCals,
    exMaxWeight
  };
}

function computeWeeklyReport(weekOffset = 0) {
  const curB = _weekBounds(weekOffset);
  const prevB = _weekBounds(weekOffset + 1);
  const cur = _aggregateWeek(curB.startKey, curB.endKey);
  const prev = _aggregateWeek(prevB.startKey, prevB.endKey);

  let volDeltaPct = null;
  if (prev.totalVolume > 0) {
    volDeltaPct = Math.round(((cur.totalVolume - prev.totalVolume) / prev.totalVolume) * 1000) / 10;
  }

  let verdict = 'New Baseline';
  let verdictTone = 'neutral';
  if (volDeltaPct !== null) {
    if (volDeltaPct >= 2) { verdict = `Improving (+${volDeltaPct}%)`; verdictTone = 'good'; }
    else if (volDeltaPct <= -5) { verdict = `Dip (${volDeltaPct}%)`; verdictTone = 'warn'; }
    else { verdict = `Steady (${volDeltaPct >= 0 ? '+' : ''}${volDeltaPct}%)`; verdictTone = 'neutral'; }
  } else if (cur.sessions > 0) {
    verdict = 'Week Active';
    verdictTone = 'good';
  }

  const allExNames = Array.from(new Set([...Object.keys(cur.exMaxWeight), ...Object.keys(prev.exMaxWeight)]));
  const exerciseRows = allExNames.map(name => {
    const thisKg = cur.exMaxWeight[name] || null;
    const lastKg = prev.exMaxWeight[name] || null;
    const delta = (thisKg !== null && lastKg !== null) ? Math.round((thisKg - lastKg) * 10) / 10 : null;
    return { name, lastKg, thisKg, delta };
  }).sort((a, b) => (b.thisKg || 0) - (a.thisKg || 0));

  return {
    label: curB.label,
    startKey: curB.startKey,
    endKey: curB.endKey,
    cur,
    prev,
    volDeltaPct,
    verdict,
    verdictTone,
    exerciseRows
  };
}

async function saveCurrentWeeklyReport() {
  if (!Array.isArray(state.weeklyReports)) state.weeklyReports = [];
  const rep = computeWeeklyReport(0);
  const existingIdx = state.weeklyReports.findIndex(r => r.startKey === rep.startKey);
  const snapshot = {
    id: 'wr_' + rep.startKey,
    savedAt: Date.now(),
    label: rep.label,
    startKey: rep.startKey,
    endKey: rep.endKey,
    sessions: rep.cur.sessions,
    totalSets: rep.cur.totalSets,
    totalVolume: rep.cur.totalVolume,
    verdict: rep.verdict,
    verdictTone: rep.verdictTone,
    topLifts: rep.exerciseRows.slice(0, 5)
  };
  if (existingIdx >= 0) state.weeklyReports[existingIdx] = snapshot;
  else state.weeklyReports.unshift(snapshot);
  await saveState();
  return snapshot;
}

// 3. DEMO 30-DAY DATA SEEDER (so user can inspect Monthly Diagrams + Overload Coach immediately)
function hasDemoWorkoutData() {
  return (state.workoutHistory || []).some(h => h.isDemo);
}

async function seedWorkoutDemoMonth() {
  if (hasDemoWorkoutData()) return;
  const now = new Date();
  // Realistic 4-week progressive overload schedule (Push A, Pull B, Leg & Abs)
  const plan = [
    // Week -3 (4 weeks ago)
    { daysAgo: 27, session: 'Push A',    weights: [50, 55, 45, 10, 25, 12.5] },
    { daysAgo: 26, session: 'Pull A',    weights: [50, 40, 45, 35, 22.5, 25] },
    { daysAgo: 25, session: 'Leg & Abs', weights: [60, 110, 45, 60, 50, 40, 50, 35, 0] },
    { daysAgo: 24, session: 'Push B',    weights: [20, 15, 45, 17.5, 10, 10, 12.5] },
    { daysAgo: 23, session: 'Pull B',    weights: [50, 45, 40, 20, 22.5, 25] },
    // Week -2
    { daysAgo: 20, session: 'Push A',    weights: [52.5, 57.5, 47.5, 10, 27.5, 12.5] },
    { daysAgo: 19, session: 'Pull A',    weights: [55, 42.5, 47.5, 37.5, 25, 27.5] },
    { daysAgo: 18, session: 'Leg & Abs', weights: [65, 50, 55, 55, 42.5, 55, 37.5] },
    { daysAgo: 17, session: 'Push B',    weights: [22.5, 17.5, 47.5, 17.5, 10, 12.5, 12.5] },
    { daysAgo: 16, session: 'Pull B',    weights: [55, 47.5, 42.5, 22.5, 25, 27.5] },
    // Week -1 (Last Week)
    { daysAgo: 13, session: 'Push A',    weights: [55, 60, 50, 12.5, 30, 15] },
    { daysAgo: 12, session: 'Pull A',    weights: [57.5, 45, 50, 40, 27.5, 30] },
    { daysAgo: 11, session: 'Leg & Abs', weights: [70, 52.5, 60, 60, 45, 60, 40] },
    { daysAgo: 10, session: 'Push B',    weights: [22.5, 17.5, 50, 20, 12.5, 12.5, 15] },
    { daysAgo: 9,  session: 'Pull B',    weights: [57.5, 50, 45, 25, 27.5, 30] },
    // This Week
    { daysAgo: 5,  session: 'Push A',    weights: [57.5, 62.5, 52.5, 12.5, 32.5, 15] },
    { daysAgo: 4,  session: 'Pull A',    weights: [60, 47.5, 52.5, 42.5, 30, 32.5] },
    { daysAgo: 3,  session: 'Leg & Abs', weights: [75, 55, 65, 65, 47.5, 65, 42.5] }
  ];

  plan.forEach((item, idx) => {
    const tpl = WORKOUT_SESSION_TEMPLATES[item.session];
    if (!tpl) return;
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - item.daysAgo, 17, 15, 0);
    const exercises = tpl.exercises.map((ex, i) => {
      const w = item.weights[i] || 0;
      const setsCount = Math.max(1, parseInt(ex.sets, 10) || 3);
      return {
        name: ex.name,
        sets: ex.sets,
        reps: ex.reps,
        weight: w ? String(w) : '',
        done: true,
        setsDone: Array.from({ length: setsCount }, () => true)
      };
    });
    state.workoutHistory.push({
      id: 'wh_demo_' + idx + '_' + d.getTime(),
      ts: d.getTime(),
      date: todayKey(d),
      session: item.session,
      completed: exercises.length,
      total: exercises.length,
      calories: tpl.approxCalories || 320,
      exercises,
      isDemo: true
    });
  });

  await saveState();
}

async function clearWorkoutDemoData() {
  state.workoutHistory = (state.workoutHistory || []).filter(h => !h.isDemo);
  await saveState();
}

// 4. RENDER WEEKLY REPORT IN HISTORY TAB
function renderWeeklyReportSection() {
  const wrap = $('#wkWeeklyReportWrap');
  if (!wrap) return;
  const rep = computeWeeklyReport(0);
  const demoOn = hasDemoWorkoutData();
  const savedReports = Array.isArray(state.weeklyReports) ? state.weeklyReports : [];

  wrap.innerHTML = `
    <div class="wk-report-card">
      <div class="wk-report-head">
        <div>
          <div class="wk-report-title">Weekly Strength Report</div>
          <div class="wk-report-sub">${escapeHtml(rep.label)}</div>
        </div>
        <span class="wk-verdict-badge tone-${rep.verdictTone}">${escapeHtml(rep.verdict)}</span>
      </div>

      <div class="wk-hud-metrics" style="margin-bottom:10px;">
        <div class="wk-metric"><span class="wk-m-val">${rep.cur.sessions}</span><span class="wk-m-lbl">Sessions</span></div>
        <div class="wk-metric"><span class="wk-m-val">${rep.cur.totalSets}</span><span class="wk-m-lbl">Sets</span></div>
        <div class="wk-metric"><span class="wk-m-val">${rep.cur.totalVolume ? rep.cur.totalVolume.toLocaleString() : '0'}</span><span class="wk-m-lbl">Vol (kg)</span></div>
        <div class="wk-metric"><span class="wk-m-val">${rep.prev.totalVolume ? rep.prev.totalVolume.toLocaleString() : '-'}</span><span class="wk-m-lbl">Last Wk</span></div>
      </div>

      ${rep.exerciseRows.length ? `
        <div class="wk-rep-table-wrap">
          <table class="wk-rep-table">
            <thead>
              <tr><th>Exercise</th><th>Last Wk</th><th>This Wk</th><th>Trend</th></tr>
            </thead>
            <tbody>
              ${rep.exerciseRows.slice(0, 8).map(r => {
                const deltaStr = r.delta === null ? '-' : (r.delta > 0 ? `+${r.delta} kg` : r.delta < 0 ? `${r.delta} kg` : '0 kg');
                const cls = r.delta > 0 ? 'delta-up' : r.delta < 0 ? 'delta-down' : 'delta-flat';
                return `
                  <tr>
                    <td>${escapeHtml(r.name)}</td>
                    <td>${r.lastKg ? r.lastKg + ' kg' : '-'}</td>
                    <td>${r.thisKg ? r.thisKg + ' kg' : '-'}</td>
                    <td class="${cls}">${deltaStr}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : `<div class="empty-msg" style="padding:10px 0;">Log workouts this week (or load 30-day sample data below) to track weight progression.</div>`}

      <div class="wk-report-actions">
        <button id="saveWeeklyReportBtn" class="primary-btn" style="flex:1;">Save Weekly Snapshot</button>
        <button id="toggleDemoHistoryBtn" class="ghost-btn">${demoOn ? 'Clear Sample Data' : 'Load 30-Day Demo'}</button>
      </div>
    </div>

    ${savedReports.length ? `
      <div class="wk-saved-reports">
        <div class="wk-sub-heading">Saved Weekly Snapshots</div>
        ${savedReports.map(sr => `
          <div class="wk-saved-row">
            <div>
              <div class="wk-saved-lbl">${escapeHtml(sr.label)}</div>
              <div class="hist-sub">${sr.sessions} sessions · ${sr.totalSets} sets · ${sr.totalVolume.toLocaleString()} kg</div>
            </div>
            <span class="wk-verdict-badge tone-${sr.verdictTone || 'neutral'}">${escapeHtml(sr.verdict)}</span>
          </div>
        `).join('')}
      </div>
    ` : ''}
  `;

  $('#saveWeeklyReportBtn')?.addEventListener('click', async () => {
    await saveCurrentWeeklyReport();
    showToast('Weekly report snapshot saved.');
    renderWeeklyReportSection();
  });

  $('#toggleDemoHistoryBtn')?.addEventListener('click', async () => {
    if (hasDemoWorkoutData()) {
      await clearWorkoutDemoData();
      showToast('Cleared sample 30-day demo data.');
    } else {
      await seedWorkoutDemoMonth();
      showToast('Loaded 30-day workout progression data.');
    }
    renderSessionDetail();
    renderWorkoutHistoryList();
    if (typeof render11MuscleHeatmapCard === 'function') render11MuscleHeatmapCard();
    renderMonthlyWorkoutDiagrams();
  });
}

// 5. MONTHLY IMPROVEMENT DIAGRAMS (Chart.js)
let _wkChartInstances = {};
function _destroyWkChart(key) {
  if (_wkChartInstances[key]) {
    try { _wkChartInstances[key].destroy(); } catch (e) {}
    delete _wkChartInstances[key];
  }
}

function _muscleCategory(exerciseName) {
  const meta = (typeof getExerciseMeta === 'function') ? getExerciseMeta(exerciseName) : { muscle: '' };
  const m = (meta.muscle || '').toLowerCase();
  if (m.includes('chest')) return 'Chest';
  if (m.includes('lat') || m.includes('back') || m.includes('rhomboid')) return 'Back';
  if (m.includes('quad') || m.includes('hamstring') || m.includes('glute') || m.includes('calf')) return 'Legs';
  if (m.includes('delt')) return 'Shoulders';
  if (m.includes('bicep') || m.includes('tricep')) return 'Arms';
  return 'Core';
}

function renderMonthlyWorkoutDiagrams() {
  const wrap = $('#wkMonthlyDiagramsWrap');
  if (!wrap) return;
  const demoOn = hasDemoWorkoutData();

  // Compute 4 weekly buckets across the last 28 days (Week -3 .. This Week)
  const weeks = [3, 2, 1, 0].map(off => {
    const b = _weekBounds(off);
    const agg = _aggregateWeek(b.startKey, b.endKey);
    return {
      label: off === 0 ? 'This Wk' : off === 1 ? 'Last Wk' : `${off}w Ago`,
      range: b.label,
      volume: agg.totalVolume,
      sets: agg.totalSets,
      sessions: agg.sessions
    };
  });

  const firstHalf = weeks[0].volume + weeks[1].volume;
  const secondHalf = weeks[2].volume + weeks[3].volume;
  let monthVerdict = 'Start logging to track monthly gains';
  let monthTone = 'neutral';
  if (firstHalf > 0 && secondHalf > 0) {
    const pct = Math.round(((secondHalf - firstHalf) / firstHalf) * 1000) / 10;
    if (pct >= 3) { monthVerdict = `Improving +${pct}% vs first half of month`; monthTone = 'good'; }
    else if (pct <= -5) { monthVerdict = `Volume down ${pct}% - push or deload check`; monthTone = 'warn'; }
    else { monthVerdict = `Consistent (${pct >= 0 ? '+' : ''}${pct}% monthly trend)`; monthTone = 'neutral'; }
  } else if (secondHalf > 0) {
    monthVerdict = `${secondHalf.toLocaleString()} kg logged - building monthly trend`;
    monthTone = 'good';
  }

  // Gather exercises that have logged weights
  const trackedExSet = new Set();
  (state.workoutHistory || []).forEach(h => {
    (h.exercises || []).forEach(e => {
      if (parseFloat(e.weight) > 0) trackedExSet.add(e.name);
    });
  });
  const trackedExercises = Array.from(trackedExSet);
  const selectedEx = $('#wkExDiagramSelect')?.value && trackedExercises.includes($('#wkExDiagramSelect').value)
    ? $('#wkExDiagramSelect').value
    : (trackedExercises[0] || 'Smith Incline Bench Press');

  wrap.innerHTML = `
    <div class="wk-diagram-card">
      <div class="wk-report-head">
        <div>
          <div class="wk-report-title">Monthly Volume Improvement</div>
          <div class="wk-report-sub">Last 4 weeks · Total lifted weight (kg)</div>
        </div>
        <button id="toggleDemoProgBtn" class="wk-rest-opt ${demoOn ? 'active' : ''}">${demoOn ? 'Clear Demo' : 'Demo Month'}</button>
      </div>
      <div class="wk-month-verdict tone-${monthTone}">${escapeHtml(monthVerdict)}</div>
      <div class="wk-chart-box"><canvas id="monthlyVolumeChart"></canvas></div>
    </div>

    <div class="wk-diagram-card">
      <div class="wk-report-head" style="align-items:center;">
        <div>
          <div class="wk-report-title">Exercise Strength Curve</div>
          <div class="wk-report-sub">Working Weight & Est. 1RM (kg)</div>
        </div>
      </div>
      <select id="wkExDiagramSelect" class="select-input" style="margin:6px 0 10px;">
        ${(trackedExercises.length ? trackedExercises : ['Smith Incline Bench Press', 'Wide-Grip Lat Pulldown', 'Chest-Supported T-Bar Row', 'Smith Machine Squat', 'Machine Hip Thrust (Leg Curl Pad)']).map(n => `
          <option value="${escapeHtml(n)}" ${n === selectedEx ? 'selected' : ''}>${escapeHtml(n)}</option>
        `).join('')}
      </select>
      <div class="wk-chart-box"><canvas id="exerciseStrengthChart"></canvas></div>
    </div>

    <div class="wk-diagram-card">
      <div class="wk-report-head">
        <div>
          <div class="wk-report-title">Monthly Muscle Group Balance</div>
          <div class="wk-report-sub">Completed sets per muscle (last 30 days)</div>
        </div>
      </div>
      <div class="wk-chart-box"><canvas id="muscleBalanceChart"></canvas></div>
    </div>
  `;

  $('#toggleDemoProgBtn')?.addEventListener('click', async () => {
    if (hasDemoWorkoutData()) {
      await clearWorkoutDemoData();
      showToast('Cleared sample 30-day demo data.');
    } else {
      await seedWorkoutDemoMonth();
      showToast('Loaded 30-day workout progression data.');
    }
    renderSessionDetail();
    renderWorkoutHistoryList();
    if (typeof render11MuscleHeatmapCard === 'function') render11MuscleHeatmapCard();
    renderMonthlyWorkoutDiagrams();
  });

  $('#wkExDiagramSelect')?.addEventListener('change', () => {
    _drawExerciseStrengthChart($('#wkExDiagramSelect').value);
  });

  if (typeof Chart === 'undefined') return;

  // Chart 1: Monthly Volume Bar + Trend Line
  _destroyWkChart('monthlyVol');
  const volCanvas = $('#monthlyVolumeChart');
  if (volCanvas) {
    _wkChartInstances.monthlyVol = new Chart(volCanvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: weeks.map(w => w.label),
        datasets: [
          {
            type: 'bar',
            label: 'Volume (kg)',
            data: weeks.map(w => w.volume),
            backgroundColor: 'rgba(212, 196, 168, 0.35)',
            borderColor: '#d4c4a8',
            borderWidth: 1.5,
            borderRadius: 7
          },
          {
            type: 'line',
            label: 'Trend',
            data: weeks.map(w => w.volume),
            borderColor: '#34a873',
            backgroundColor: '#34a873',
            borderWidth: 2.2,
            tension: 0.35,
            pointRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: '#94a3b8', font: { size: 11 } }, grid: { display: false } },
          y: { ticks: { color: '#64748b', font: { size: 10 } }, grid: { color: 'rgba(148,163,184,0.1)' } }
        }
      }
    });
  }

  // Chart 2: Per-Exercise Strength Progression
  _drawExerciseStrengthChart(selectedEx);

  // Chart 3: Monthly Muscle Balance
  _destroyWkChart('muscleBal');
  const cutDate = new Date();
  cutDate.setDate(cutDate.getDate() - 30);
  const cutKey = todayKey(cutDate);
  const muscleCounts = { Chest: 0, Back: 0, Legs: 0, Shoulders: 0, Arms: 0, Core: 0 };
  (state.workoutHistory || []).filter(h => h.date >= cutKey).forEach(h => {
    (h.exercises || []).forEach(ex => {
      const arr = Array.isArray(ex.setsDone) ? ex.setsDone : Array.from({ length: parseInt(ex.sets, 10) || 3 }, () => !!ex.done);
      const done = arr.filter(Boolean).length;
      const cat = _muscleCategory(ex.name);
      muscleCounts[cat] = (muscleCounts[cat] || 0) + done;
    });
  });

  const mCanvas = $('#muscleBalanceChart');
  if (mCanvas) {
    _wkChartInstances.muscleBal = new Chart(mCanvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: Object.keys(muscleCounts),
        datasets: [{
          label: 'Completed Sets',
          data: Object.values(muscleCounts),
          backgroundColor: ['#d4c4a8', '#34a873', '#c99a5b', '#a855f7', '#f43f5e', '#14b8a6'],
          borderRadius: 6
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: '#64748b', font: { size: 10 } }, grid: { color: 'rgba(148,163,184,0.1)' } },
          y: { ticks: { color: '#cbd5e1', font: { size: 11 } }, grid: { display: false } }
        }
      }
    });
  }
}

function _drawExerciseStrengthChart(exerciseName) {
  _destroyWkChart('exStrength');
  const canvas = $('#exerciseStrengthChart');
  if (!canvas || typeof Chart === 'undefined') return;

  const points = [];
  (state.workoutHistory || [])
    .slice()
    .sort((a, b) => (a.ts || 0) - (b.ts || 0))
    .forEach(h => {
      const ex = (h.exercises || []).find(e => e.name === exerciseName);
      if (!ex) return;
      const w = parseFloat(ex.weight);
      if (isNaN(w) || w <= 0) return;
      const rm = (typeof estimate1RM === 'function') ? (estimate1RM(w, ex.reps) || w) : w;
      points.push({ label: _formatShortDate(h.date), weight: w, rm });
    });

  _wkChartInstances.exStrength = new Chart(canvas.getContext('2d'), {
    type: 'line',
    data: {
      labels: points.length ? points.map(p => p.label) : ['No logs yet'],
      datasets: [
        {
          label: 'Working Weight (kg)',
          data: points.length ? points.map(p => p.weight) : [0],
          borderColor: '#d4c4a8',
          backgroundColor: 'rgba(212, 196, 168, 0.14)',
          fill: true,
          borderWidth: 2.2,
          tension: 0.3,
          pointRadius: 4
        },
        {
          label: 'Est. 1RM (kg)',
          data: points.length ? points.map(p => p.rm) : [0],
          borderColor: '#34a873',
          borderDash: [5, 4],
          borderWidth: 2,
          tension: 0.3,
          pointRadius: 3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#cbd5e1', font: { size: 11 }, boxWidth: 12 } }
      },
      scales: {
        x: { ticks: { color: '#94a3b8', font: { size: 10 } }, grid: { display: false } },
        y: { ticks: { color: '#64748b', font: { size: 10 } }, grid: { color: 'rgba(148,163,184,0.1)' } }
      }
    }
  });
}
