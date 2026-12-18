// ===== GUARDIAN v2.10 — HONOR AUDIO ENGINE (RDR2 HIGH / LOW HONOR + WEB AUDIO) =====
let _audioCtx = null;
function getAudioCtx() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!_audioCtx) _audioCtx = new Ctx();
  if (_audioCtx.state === 'suspended') _audioCtx.resume().catch(() => {});
  return _audioCtx;
}

function isSoundEnabled() {
  try {
    const v = localStorage.getItem('gr_sfx_enabled');
    return v === null ? true : v === '1';
  } catch (e) {
    return true;
  }
}

function setSoundEnabled(enabled) {
  try { localStorage.setItem('gr_sfx_enabled', enabled ? '1' : '0'); } catch (e) {}
}

function getHonorAudioSrc(kind) {
  const inlineAudio = (typeof window !== 'undefined' && window._INLINE_AUDIO) ? window._INLINE_AUDIO : null;
  if (inlineAudio && inlineAudio[kind]) return inlineAudio[kind];
  return `assets/audio/${kind}.mp3`;
}

const _honorPlayers = {};
function playHonorSound(kind, fallbackFn) {
  if (!isSoundEnabled()) return;
  try {
    const src = getHonorAudioSrc(kind);
    let el = _honorPlayers[kind];
    if (!el) {
      el = new Audio(src);
      el.preload = 'auto';
      _honorPlayers[kind] = el;
    }
    el.volume = 0.85;
    el.currentTime = 0;
    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => { if (fallbackFn) fallbackFn(); });
    }
  } catch (e) {
    if (fallbackFn) fallbackFn();
  }
}

function playTone(freq, startOffset, duration, volume = 0.12) {
  if (!isSoundEnabled()) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + startOffset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + startOffset);
    osc.stop(ctx.currentTime + startOffset + duration + 0.02);
  } catch (e) {}
}

function playHonorHigh() {
  playHonorSound('honor_high', () => {
    playTone(587.33, 0, 0.22, 0.12);
    playTone(880.00, 0.14, 0.35, 0.14);
  });
}

function playHonorLow() {
  playHonorSound('honor_low', () => {
    playTone(220.00, 0, 0.28, 0.14);
    playTone(164.81, 0.18, 0.42, 0.16);
  });
}

function playChimeComplete() {
  playHonorHigh();
}

function playChimeRestDone() {
  playTone(523.25, 0, 0.16, 0.11);     // C5
  playTone(659.25, 0.12, 0.16, 0.11);  // E5
  playTone(783.99, 0.24, 0.28, 0.13);  // G5
}

function playF1Radio() {
  playHonorSound('f1_radio', () => {
    playTone(1975.5, 0.00, 0.09, 0.13);
    playTone(2489.0, 0.11, 0.09, 0.14);
    playTone(2960.0, 0.22, 0.14, 0.13);
  });
}

function playSteamNotif() {
  playF1Radio();
}

// Unlock Web Audio & HTMLAudio on first user interaction (Android WebView autoplay policy)
(function initGuardianAudioUnlock() {
  let unlocked = false;
  function unlockNow() {
    if (unlocked) return;
    unlocked = true;
    try {
      const ctx = getAudioCtx();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      ['f1_radio', 'honor_high', 'honor_low'].forEach(k => {
        if (!_honorPlayers[k]) {
          const el = new Audio(getHonorAudioSrc(k));
          el.preload = 'auto';
          _honorPlayers[k] = el;
        }
      });
    } catch (e) {}
    document.removeEventListener('pointerdown', unlockNow, true);
    document.removeEventListener('touchstart', unlockNow, true);
    document.removeEventListener('keydown', unlockNow, true);
  }
  document.addEventListener('pointerdown', unlockNow, true);
  document.addEventListener('touchstart', unlockNow, true);
  document.addEventListener('keydown', unlockNow, true);
})();
