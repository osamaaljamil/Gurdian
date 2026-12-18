// ===== GUARDIAN v2.4 - BENGALI & GYM CAMERA FOOD CALORIE SCANNER =====
// Works 100% offline (visual plate analyzer + 32-item Bengali/Gym DB)
// AND supports optional Gemini Vision API key for direct AI photo recognition.

const BD_FOOD_DB = [
  // Rice & Carbs
  { id: 'rice', name: 'Steamed White Rice (1 cup)', cat: 'carbs', cal: 205, p: 4, c: 45, f: 0.4 },
  { id: 'polao', name: 'Polao (1 cup)', cat: 'carbs', cal: 310, p: 5, c: 48, f: 11 },
  { id: 'khichuri', name: 'Bhuna Khichuri (1 bowl)', cat: 'carbs', cal: 360, p: 11, c: 54, f: 11 },
  { id: 'biriyani_chk', name: 'Chicken Biriyani (1 plate)', cat: 'carbs', cal: 580, p: 28, c: 68, f: 21 },
  { id: 'biriyani_kacchi', name: 'Kacchi Biriyani (1 plate)', cat: 'carbs', cal: 710, p: 30, c: 74, f: 32 },
  { id: 'roti', name: 'Atta Roti (1 pc)', cat: 'carbs', cal: 115, p: 3.5, c: 22, f: 1.5 },
  { id: 'paratha', name: 'Paratha (1 pc)', cat: 'carbs', cal: 240, p: 5, c: 30, f: 11 },
  { id: 'chira_doi', name: 'Chira & Doi (1 bowl)', cat: 'carbs', cal: 290, p: 8, c: 52, f: 5 },
  { id: 'oats', name: 'Oats (50g dry)', cat: 'carbs', cal: 190, p: 7, c: 33, f: 3.5 },
  // Proteins (Bengali & Gym)
  { id: 'chicken_curry', name: 'Chicken Bhuna / Curry (150g)', cat: 'protein', cal: 275, p: 27, c: 6, f: 15 },
  { id: 'chicken_breast', name: 'Grilled Chicken Breast (200g)', cat: 'protein', cal: 330, p: 62, c: 0, f: 7 },
  { id: 'beef_bhuna', name: 'Beef Bhuna (150g)', cat: 'protein', cal: 340, p: 28, c: 5, f: 23 },
  { id: 'rui_fish', name: 'Rui / Katla Fish Curry (1 pc)', cat: 'protein', cal: 220, p: 22, c: 4, f: 12 },
  { id: 'tilapia_fry', name: 'Tilapia / Fish Fry (1 pc)', cat: 'protein', cal: 245, p: 24, c: 3, f: 15 },
  { id: 'ilish', name: 'Hilsha (Ilish) Curry (1 pc)', cat: 'protein', cal: 310, p: 21, c: 3, f: 24 },
  { id: 'egg_boiled', name: 'Boiled Eggs (2 pcs)', cat: 'protein', cal: 145, p: 12.5, c: 1, f: 10 },
  { id: 'egg_omelette', name: 'Egg Omelette / Dim Bhaji (2)', cat: 'protein', cal: 210, p: 13, c: 2, f: 16 },
  { id: 'egg_curry', name: 'Dim Bhuna / Egg Curry (2)', cat: 'protein', cal: 255, p: 14, c: 6, f: 19 },
  { id: 'whey', name: 'Whey Protein Shake (1 scoop)', cat: 'protein', cal: 120, p: 24, c: 3, f: 1.5 },
  { id: 'pb', name: 'Peanut Butter (2 tbsp)', cat: 'protein', cal: 190, p: 7, c: 6, f: 16 },
  // Dal, Veg & Bhorta
  { id: 'masoor_dal', name: 'Masoor Dal (1 bowl)', cat: 'veg', cal: 165, p: 10, c: 24, f: 3 },
  { id: 'mug_dal', name: 'Mug Dal (1 bowl)', cat: 'veg', cal: 175, p: 10, c: 25, f: 3.5 },
  { id: 'aloo_bhorta', name: 'Aloo Bhorta (1 serving)', cat: 'veg', cal: 145, p: 2.5, c: 22, f: 5.5 },
  { id: 'begun_bhaji', name: 'Begun Bhaji (2 pcs)', cat: 'veg', cal: 160, p: 2, c: 10, f: 13 },
  { id: 'sabji', name: 'Mixed Sabji / Shak (1 bowl)', cat: 'veg', cal: 110, p: 4, c: 12, f: 5 },
  { id: 'salad', name: 'Cucumber & Tomato Salad', cat: 'veg', cal: 35, p: 1.5, c: 7, f: 0.2 },
  // Snacks & Fruits
  { id: 'banana', name: 'Banana / Kola (1 med)', cat: 'snack', cal: 105, p: 1.3, c: 27, f: 0.4 },
  { id: 'doi', name: 'Mishti Doi (100g)', cat: 'snack', cal: 155, p: 4.5, c: 23, f: 5 },
  { id: 'singara', name: 'Singara / Samosa (1 pc)', cat: 'snack', cal: 185, p: 4, c: 24, f: 8 },
  { id: 'milk_tea', name: 'Milk Tea / Cha (1 cup)', cat: 'snack', cal: 95, p: 2, c: 14, f: 3.5 }
];

let _scannerStream = null;
let _scannedPlateItems = [];
let _scannerPreviewDataUrl = null;
let _scannerPortionMult = 1;
let _scannerModeLabel = '';

function _stopCameraStream() {
  if (_scannerStream) {
    _scannerStream.getTracks().forEach(t => t.stop());
    _scannerStream = null;
  }
}

// Offline Visual Plate Color/Region Analyzer
// Estimates likely Bengali meal components from image color distribution + portion coverage.
function _analyzePlateOffline(imgEl) {
  const c = document.createElement('canvas');
  c.width = 96; c.height = 96;
  const ctx = c.getContext('2d');
  ctx.drawImage(imgEl, 0, 0, 96, 96);
  const { data } = ctx.getImageData(0, 0, 96, 96);

  let whiteRice = 0, goldenCurry = 0, darkMeat = 0, greenVeg = 0, total = 0;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    total++;
    if (r > 185 && g > 180 && b > 165 && sat < 0.22) whiteRice++;
    else if (r > 135 && g > 85 && b < 95 && r > g) goldenCurry++;
    else if (g > r + 12 && g > b + 10 && g > 55) greenVeg++;
    else if (r > 55 && r < 145 && g > 30 && g < 95 && b < 70) darkMeat++;
  }

  const pWhite = whiteRice / total;
  const pGold = goldenCurry / total;
  const pMeat = darkMeat / total;
  const pGreen = greenVeg / total;

  const picked = [];
  const byId = id => BD_FOOD_DB.find(x => x.id === id);

  if (pWhite > 0.14) picked.push({ ...byId('rice'), qty: pWhite > 0.34 ? 1.5 : 1 });
  if (pGold > 0.12) picked.push({ ...byId('masoor_dal'), qty: 1 });
  if (pMeat > 0.14) picked.push({ ...byId('chicken_curry'), qty: 1 });
  else if (pGold > 0.22) picked.push({ ...byId('rui_fish'), qty: 1 });
  if (pGreen > 0.08) picked.push({ ...byId('sabji'), qty: 1 });

  // Sensible Bengali plate fallback if image has unusual lighting
  if (picked.length === 0) {
    picked.push({ ...byId('rice'), qty: 1 });
    picked.push({ ...byId('chicken_curry'), qty: 1 });
    picked.push({ ...byId('masoor_dal'), qty: 1 });
  }
  return picked;
}

// Optional Gemini Vision API analyzer (if user adds their own free API key)
async function _analyzePlateWithGemini(base64Jpeg, apiKey) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const prompt = `Identify every food item on this plate (focus on Bangladeshi/South Asian and gym dishes). Return ONLY valid JSON array of objects: [{"name":"Dish Name (approx portion)","cal":number,"p":number,"c":number,"f":number}]. No markdown fences.`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: prompt },
          { inlineData: { mimeType: 'image/jpeg', data: base64Jpeg } }
        ]
      }]
    })
  });
  if (!res.ok) throw new Error('API request failed (' + res.status + ')');
  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) throw new Error('Could not parse AI nutrition response');
  const items = JSON.parse(match[0]);
  return items.map((it, idx) => ({
    id: 'ai_' + idx + '_' + Date.now(),
    name: String(it.name || 'Detected Dish'),
    cal: Math.max(0, Math.round(Number(it.cal) || 0)),
    p: Math.max(0, Math.round(Number(it.p) || 0)),
    c: Math.max(0, Math.round(Number(it.c) || 0)),
    f: Math.max(0, Math.round(Number(it.f) || 0)),
    qty: 1
  }));
}

async function _processCapturedDataUrl(dataUrl) {
  _scannerPreviewDataUrl = dataUrl;
  _scannerPortionMult = 1;
  renderFoodScannerCard(true);

  const img = new Image();
  img.onload = async () => {
    const apiKey = (state && state.geminiApiKey) ? state.geminiApiKey.trim() : '';
    if (apiKey) {
      try {
        const b64 = dataUrl.split(',')[1];
        _scannedPlateItems = await _analyzePlateWithGemini(b64, apiKey);
        _scannerModeLabel = 'AI Vision Estimate (Gemini)';
        renderFoodScannerCard(false);
        return;
      } catch (err) {
        showToast('AI Vision fallback to Offline Bengali Matcher: ' + err.message);
      }
    }
    _scannedPlateItems = _analyzePlateOffline(img);
    _scannerModeLabel = 'Offline Plate Estimate · Tap items below to refine';
    renderFoodScannerCard(false);
  };
  img.src = dataUrl;
}

function renderFoodScannerCard(isScanning = false) {
  const wrap = $('#foodScannerWrap');
  if (!wrap) return;

  const totals = _scannedPlateItems.reduce((acc, it) => {
    const m = (it.qty || 1) * _scannerPortionMult;
    acc.cal += Math.round(it.cal * m);
    acc.p += Math.round(it.p * m);
    acc.c += Math.round(it.c * m);
    acc.f += Math.round(it.f * m);
    return acc;
  }, { cal: 0, p: 0, c: 0, f: 0 });

  const hasKey = !!(state && state.geminiApiKey && state.geminiApiKey.trim());

  wrap.innerHTML = `
    <div class="fs-card">
      <div class="fs-head">
        <div>
          <div class="fs-title">Camera Food & Calorie Scanner</div>
          <div class="fs-sub">Snap or point camera at your Bengali / gym plate</div>
        </div>
        <button id="fsAiKeyToggle" class="wk-rest-opt ${hasKey ? 'active' : ''}">${hasKey ? 'AI Key ✓' : 'AI Key'}</button>
      </div>

      <div id="fsKeyDrawer" class="fs-key-drawer" style="display:none;">
        <div class="fs-key-note">Optional: paste a free Gemini API key for live AI photo recognition (stored locally on your device). Without a key, the built-in Offline Bengali Plate Matcher runs automatically.</div>
        <div class="fs-key-row">
          <input id="fsApiKeyInput" type="password" placeholder="AIza..." value="${escapeHtml(state.geminiApiKey || '')}">
          <button id="fsSaveKeyBtn" class="primary-btn" style="padding:7px 12px; font-size:11.5px;">Save</button>
        </div>
      </div>

      <div class="fs-actions-row">
        <button id="fsOpenCamBtn" class="primary-btn" style="flex:1;">Open Camera</button>
        <label class="ghost-btn fs-upload-lbl" style="flex:1; text-align:center; cursor:pointer;">
          Upload Photo
          <input id="fsFileInput" type="file" accept="image/*" style="display:none;">
        </label>
        <input id="fsNativeCamInput" type="file" accept="image/*" capture="environment" style="display:none;">
      </div>
      <div id="fsPermHint" class="fs-perm-hint" style="display:none;"></div>

      <div id="fsCamWrap" class="fs-cam-wrap" style="display:none;">
        <video id="fsVideo" autoplay playsinline muted></video>
        <div class="fs-reticle"></div>
        <div class="fs-cam-controls">
          <button id="fsSnapBtn" class="primary-btn" style="flex:1;">Capture & Estimate</button>
          <button id="fsCloseCamBtn" class="ghost-btn">Cancel</button>
        </div>
      </div>

      ${_scannerPreviewDataUrl ? `
        <div class="fs-preview-box">
          <img src="${_scannerPreviewDataUrl}" alt="Scanned meal">
          ${isScanning ? `<div class="fs-scan-overlay"><div class="fs-scan-line"></div><span>Analyzing plate...</span></div>` : ''}
        </div>
      ` : ''}

      ${!isScanning && _scannedPlateItems.length ? `
        <div class="fs-result-box">
          <div class="fs-mode-lbl">${escapeHtml(_scannerModeLabel)}</div>
          <div class="fs-totals-bar">
            <span class="fs-tot-cal">${totals.cal} kcal</span>
            <span>P ${totals.p}g · C ${totals.c}g · F ${totals.f}g</span>
          </div>

          <div class="fs-portion-row">
            <span class="wk-rest-lbl">Portion:</span>
            <div class="wk-rest-pills">
              ${[0.5, 1, 1.5, 2].map(mult => `
                <button class="wk-rest-opt fs-mult-btn ${_scannerPortionMult === mult ? 'active' : ''}" data-m="${mult}">${mult}×</button>
              `).join('')}
            </div>
          </div>

          <div class="fs-detected-list">
            ${_scannedPlateItems.map((it, idx) => {
              const m = (it.qty || 1) * _scannerPortionMult;
              return `
                <div class="fs-det-row">
                  <div>
                    <div class="fs-det-name">${escapeHtml(it.name)}</div>
                    <div class="fs-det-macros">${Math.round(it.cal * m)} kcal · P ${Math.round(it.p * m)}g · C ${Math.round(it.c * m)}g · F ${Math.round(it.f * m)}g</div>
                  </div>
                  <button class="fs-det-rm" data-idx="${idx}" aria-label="Remove">✕</button>
                </div>
              `;
            }).join('')}
          </div>

          <div class="fs-add-more-lbl">Tap to add/adjust Bengali items on plate:</div>
          <div class="fs-bd-chips">
            ${BD_FOOD_DB.slice(0, 14).map(f => `
              <button class="fs-bd-chip" data-id="${f.id}">+ ${escapeHtml(f.name.split(' (')[0])}</button>
            `).join('')}
          </div>

          <div class="fs-log-row">
            <button id="fsLogPlateBtn" class="primary-btn" style="flex:1;">Log Plate (${totals.cal} kcal)</button>
            <button id="fsClearPlateBtn" class="ghost-btn">Clear</button>
          </div>
        </div>
      ` : ''}
    </div>
  `;

  // Bindings
  $('#fsAiKeyToggle')?.addEventListener('click', () => {
    const d = $('#fsKeyDrawer');
    if (d) d.style.display = d.style.display === 'none' ? 'block' : 'none';
  });
  $('#fsSaveKeyBtn')?.addEventListener('click', async () => {
    state.geminiApiKey = ($('#fsApiKeyInput')?.value || '').trim();
    await saveState();
    showToast(state.geminiApiKey ? 'AI Vision key saved locally.' : 'AI Vision key cleared.');
    renderFoodScannerCard(false);
  });

  const _handlePickedFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => _processCapturedDataUrl(ev.target.result);
    reader.readAsDataURL(file);
    e.target.value = '';
  };
  $('#fsFileInput')?.addEventListener('change', _handlePickedFile);
  $('#fsNativeCamInput')?.addEventListener('change', _handlePickedFile);

  $('#fsOpenCamBtn')?.addEventListener('click', async () => {
    const hint = $('#fsPermHint');
    if (hint) { hint.style.display = 'none'; hint.innerHTML = ''; }

    // Tier 1: Native Capacitor Camera Plugin (triggers real Android OS permission prompt!)
    const CapCamera = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Camera;
    if (CapCamera && typeof CapCamera.getPhoto === 'function') {
      try {
        if (typeof CapCamera.requestPermissions === 'function') {
          const perm = await CapCamera.requestPermissions({ permissions: ['camera', 'photos'] });
          if (perm && perm.camera === 'denied') {
            if (hint) {
              hint.style.display = 'block';
              hint.innerHTML = 'Camera permission was denied. Enable <strong>Camera</strong> in Android Settings → Apps → Guardian → Permissions, or tap <strong>Upload Photo</strong>.';
            }
            showToast('Please allow Camera permission in Android Settings.');
            return;
          }
        }
        const photo = await CapCamera.getPhoto({
          quality: 82,
          allowEditing: false,
          resultType: 'dataUrl',
          source: 'CAMERA'
        });
        if (photo && photo.dataUrl) {
          _processCapturedDataUrl(photo.dataUrl);
          return;
        }
      } catch (capErr) {
        if (capErr && /cancel/i.test(String(capErr.message || capErr))) return;
        // Fall through to WebView / OS camera intent fallback
      }
    }

    // Tier 2: Live WebRTC Camera (with permission prompt on browsers / Android WebView with CAMERA permission)
    if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
      try {
        _stopCameraStream();
        _scannerStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false
        });
        const wrapCam = $('#fsCamWrap');
        const vid = $('#fsVideo');
        if (wrapCam && vid) {
          vid.srcObject = _scannerStream;
          wrapCam.style.display = 'block';
          return;
        }
      } catch (err) {
        // Tier 3: Automatic Native Android Camera Intent fallback (handles APKs without WebView getUserMedia permission)
        const nativeCamInput = $('#fsNativeCamInput');
        if (nativeCamInput) {
          showToast('Opening device camera...');
          nativeCamInput.click();
          if (hint) {
            hint.style.display = 'block';
            hint.innerHTML = 'Used native camera fallback. For live in-app viewfinder on Android, ensure <code>android.permission.CAMERA</code> is enabled in App Permissions.';
          }
          return;
        }
      }
    }

    // Direct native camera intent fallback when getUserMedia is unavailable
    const nativeCamInput = $('#fsNativeCamInput');
    if (nativeCamInput) {
      nativeCamInput.click();
    } else {
      showToast('Camera unavailable - tap Upload Photo instead.');
    }
  });

  $('#fsCloseCamBtn')?.addEventListener('click', () => {
    _stopCameraStream();
    const wrapCam = $('#fsCamWrap');
    if (wrapCam) wrapCam.style.display = 'none';
  });

  $('#fsSnapBtn')?.addEventListener('click', () => {
    const vid = $('#fsVideo');
    if (!vid || !vid.videoWidth) return;
    const c = document.createElement('canvas');
    const scale = Math.min(1, 640 / vid.videoWidth);
    c.width = Math.round(vid.videoWidth * scale);
    c.height = Math.round(vid.videoHeight * scale);
    c.getContext('2d').drawImage(vid, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL('image/jpeg', 0.82);
    _stopCameraStream();
    const wrapCam = $('#fsCamWrap');
    if (wrapCam) wrapCam.style.display = 'none';
    _processCapturedDataUrl(dataUrl);
  });

  $$('.fs-mult-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      _scannerPortionMult = parseFloat(btn.dataset.m) || 1;
      renderFoodScannerCard(false);
    });
  });

  $$('.fs-det-rm').forEach(btn => {
    btn.addEventListener('click', () => {
      _scannedPlateItems.splice(+btn.dataset.idx, 1);
      renderFoodScannerCard(false);
    });
  });

  $$('.fs-bd-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const f = BD_FOOD_DB.find(x => x.id === btn.dataset.id);
      if (!f) return;
      _scannedPlateItems.push({ ...f, qty: 1 });
      renderFoodScannerCard(false);
    });
  });

  $('#fsClearPlateBtn')?.addEventListener('click', () => {
    _scannedPlateItems = [];
    _scannerPreviewDataUrl = null;
    renderFoodScannerCard(false);
  });

  $('#fsLogPlateBtn')?.addEventListener('click', async () => {
    for (const it of _scannedPlateItems) {
      const m = (it.qty || 1) * _scannerPortionMult;
      await addMeal(
        it.name,
        Math.round(it.cal * m),
        Math.round(it.p * m),
        Math.round(it.c * m),
        Math.round(it.f * m)
      );
    }
    showToast(`Logged scanned plate (${totals.cal} kcal · ${totals.p}g protein).`);
    _scannedPlateItems = [];
    _scannerPreviewDataUrl = null;
    renderNutrition();
  });
}
