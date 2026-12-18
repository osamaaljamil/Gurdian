// ===== VECTOR ICON & GEMSTONE ENGINE (Lucide-style 24x24 SVGs) =====
// Zero out-of-context Unicode symbols: every UI action, tab, and Spring 2026
// course has a domain-accurate, crisp SVG vector icon.

const ICON_PATHS = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  routine: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M12 14v3l2 1"/>',
  rank: '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
  weekly: '<path d="M3 3v18h18"/><rect x="7" y="10" width="3" height="7" rx="0.5"/><rect x="12.5" y="6" width="3" height="11" rx="0.5"/><rect x="18" y="13" width="3" height="4" rx="0.5"/>',
  facts: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  grades: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>',
  workout: '<path d="M6.5 6.5h11M6.5 17.5h11"/><rect x="2" y="9" width="3" height="6" rx="1"/><rect x="5" y="7" width="3" height="10" rx="1"/><rect x="16" y="7" width="3" height="10" rx="1"/><rect x="19" y="9" width="3" height="6" rx="1"/><path d="M8 12h8"/>',
  thesis: '<path d="M6 18h8M3 22h18M14 22a7 7 0 1 0 0-14h-1"/><path d="M9 14h2M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z"/><path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  tips: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  rotateCcw: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  timer: '<line x1="10" y1="2" x2="14" y2="2"/><line x1="12" y1="14" x2="15" y2="11"/><circle cx="12" cy="14" r="8"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  fileText: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  userCheck: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>',
  layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
  // Subject-specific domain logos
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  shieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  workflow: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M10 6.5h4a2 2 0 0 1 2 2V14"/><path d="M6.5 10v4a2 2 0 0 0 2 2H14"/>',
  presentation: '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
  clipboardList: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>'
};

function svgIcon(name, size = 18, cls = '') {
  const paths = ICON_PATHS[name] || ICON_PATHS.dashboard;
  return `<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

function subjectBadgeHtml(subjectKey, size = 16) {
  const subj = (typeof SUBJECTS !== 'undefined' && SUBJECTS[subjectKey]) || { icon: 'dashboard', accent: '#94a3b8' };
  const color = subj.accent || '#94a3b8';
  return `<span class="subj-icon-badge" style="color:${color}; border-color:${color}44; background:${color}14;">${svgIcon(subj.icon || 'dashboard', size)}</span>`;
}

// Vibrant Multi-Color Animated Gemstone SVG Renderer (matched to each gemstone's real mineral palette)
const GEM_PALETTES = {
  'Onyx':         { hi: '#94a3b8', mid: '#3f3f46', lo: '#09090b', rim: '#71717a', sparkle: '#e4e4e7' },
  'Garnet':       { hi: '#fb7185', mid: '#be123c', lo: '#4c0519', rim: '#f43f5e', sparkle: '#ffe4e6' },
  'Smoky Quartz': { hi: '#d6b38c', mid: '#8c6239', lo: '#362211', rim: '#c49a6c', sparkle: '#fef3c7' },
  'Labradorite':  { hi: '#38bdf8', mid: '#0284c7', lo: '#0f172a', rim: '#22d3ee', sparkle: '#a5f3fc' },
  'Moonstone':    { hi: '#e0f2fe', mid: '#93c5fd', lo: '#1e3a5f', rim: '#bae6fd', sparkle: '#ffffff' },
  'Amethyst':     { hi: '#e879f9', mid: '#9333ea', lo: '#3b0764', rim: '#c084fc', sparkle: '#fae8ff' },
  'Sapphire':     { hi: '#60a5fa', mid: '#2563eb', lo: '#172554', rim: '#3b82f6', sparkle: '#dbeafe' },
  'Emerald':      { hi: '#34d399', mid: '#059669', lo: '#022c22', rim: '#10b981', sparkle: '#d1fae5' },
  'Ruby':         { hi: '#fb7185', mid: '#e11d48', lo: '#4c0519', rim: '#f43f5e', sparkle: '#ffe4e6' },
  'Citrine':      { hi: '#fde047', mid: '#eab308', lo: '#713f12', rim: '#facc15', sparkle: '#fef9c3' },
  'Tanzanite':    { hi: '#a5b4fc', mid: '#4f46e5', lo: '#1e1b4b', rim: '#818cf8', sparkle: '#e0e7ff' },
  'Aquamarine':   { hi: '#67e8f9', mid: '#06b6d4', lo: '#083344', rim: '#22d3ee', sparkle: '#ecfeff' },
  'Rutile':       { hi: '#fcd34d', mid: '#b45309', lo: '#451a03', rim: '#f59e0b', sparkle: '#fef3c7' },
  'Tiger Eye':    { hi: '#fdba74', mid: '#c2410c', lo: '#431407', rim: '#f97316', sparkle: '#ffedd5' },
  'Diamond':      { hi: '#ffffff', mid: '#bae6fd', lo: '#6366f1', rim: '#f8fafc', sparkle: '#ffffff' }
};

function gemstoneSvg(tier, size = 36, locked = false) {
  const c = tier.color || '#888888';
  const pal = GEM_PALETTES[tier.gem] || { hi: '#ffffff', mid: c, lo: '#09090b', rim: c, sparkle: '#ffffff' };
  const uid = 'gem_' + tier.name.replace(/[^a-zA-Z0-9]/g, '') + '_' + size + (locked ? '_L' : '');

  if (locked) {
    return `<svg class="gem-svg locked" width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <polygon points="20,4 33,13 33,27 20,36 7,27 7,13" stroke="${c}55" stroke-width="1.4" stroke-dasharray="3 2" fill="rgba(255,255,255,0.02)"/>
      <polygon points="20,10 27,16 27,24 20,30 13,24 13,16" stroke="${c}33" stroke-width="1"/>
    </svg>`;
  }

  let facets = '';
  let clipShape = '<polygon points="20,3 34,13 34,27 20,37 6,27 6,13"/>';
  switch (tier.rarity) {
    case 'Foundation':
      clipShape = '<polygon points="20,3 34,13 34,27 20,37 6,27 6,13"/>';
      facets = `
        <polygon points="20,3 34,13 34,27 20,37 6,27 6,13" fill="url(#${uid}_bg)" stroke="${pal.rim}" stroke-width="1.4"/>
        <polygon points="20,3 34,13 20,17 6,13" fill="${pal.hi}" fill-opacity="0.45"/>
        <polygon points="20,17 34,13 34,27 20,37" fill="${pal.lo}" fill-opacity="0.48"/>
        <polygon points="20,10 28,16 28,24 20,30 12,24 12,16" fill="url(#${uid}_core)" stroke="${pal.sparkle}" stroke-opacity="0.6" stroke-width="0.9"/>`;
      break;
    case 'Grounded':
      clipShape = '<polygon points="13,3 27,3 36,12 36,28 27,37 13,37 4,28 4,12"/>';
      facets = `
        <polygon points="13,3 27,3 36,12 36,28 27,37 13,37 4,28 4,12" fill="url(#${uid}_bg)" stroke="${pal.rim}" stroke-width="1.4"/>
        <polygon points="13,3 27,3 24,11 16,11" fill="${pal.hi}" fill-opacity="0.55"/>
        <polygon points="28,11 36,12 36,28 28,29" fill="${pal.lo}" fill-opacity="0.45"/>
        <rect x="11" y="11" width="18" height="18" rx="2" fill="url(#${uid}_core)" stroke="${pal.sparkle}" stroke-opacity="0.65" stroke-width="0.9"/>`;
      break;
    case 'Skilled':
      clipShape = '<polygon points="20,2 36,15 20,38 4,15"/>';
      facets = `
        <polygon points="20,2 36,15 20,38 4,15" fill="url(#${uid}_bg)" stroke="${pal.rim}" stroke-width="1.4"/>
        <polygon points="20,2 36,15 20,16" fill="${pal.hi}" fill-opacity="0.55"/>
        <polygon points="20,2 4,15 20,16" fill="${pal.sparkle}" fill-opacity="0.28"/>
        <polygon points="20,16 36,15 20,38" fill="${pal.lo}" fill-opacity="0.45"/>
        <polygon points="20,8 29,15 20,30 11,15" fill="url(#${uid}_core)" stroke="${pal.sparkle}" stroke-opacity="0.7" stroke-width="0.9"/>`;
      break;
    case 'Elite':
      clipShape = '<polygon points="20,2 35,11 31,30 20,38 9,30 5,11"/>';
      facets = `
        <polygon points="20,2 35,11 31,30 20,38 9,30 5,11" fill="url(#${uid}_bg)" stroke="${pal.rim}" stroke-width="1.5"/>
        <polygon points="20,2 35,11 20,14 5,11" fill="${pal.hi}" fill-opacity="0.58"/>
        <polygon points="20,14 35,11 31,30 20,38" fill="${pal.lo}" fill-opacity="0.42"/>
        <polygon points="20,7 28,14 25,27 20,33 15,27 12,14" fill="url(#${uid}_core)" stroke="${pal.sparkle}" stroke-opacity="0.75" stroke-width="0.95"/>`;
      break;
    case 'Rare':
      clipShape = '<polygon points="20,2 31,8 38,19 31,32 20,38 9,32 2,19 9,8"/>';
      facets = `
        <polygon points="20,2 31,8 38,19 31,32 20,38 9,32 2,19 9,8" fill="url(#${uid}_bg)" stroke="${pal.rim}" stroke-width="1.5"/>
        <polygon points="20,2 31,8 20,14 9,8" fill="${pal.hi}" fill-opacity="0.6"/>
        <polygon points="20,9 29,19 20,31 11,19" fill="url(#${uid}_core)" stroke="${pal.sparkle}" stroke-opacity="0.8" stroke-width="1"/>
        <line x1="20" y1="2" x2="20" y2="38" stroke="${pal.sparkle}" stroke-opacity="0.35" stroke-width="0.9"/>
        <line x1="2" y1="19" x2="38" y2="19" stroke="${pal.sparkle}" stroke-opacity="0.35" stroke-width="0.9"/>`;
      break;
    case 'Legendary':
      clipShape = '<polygon points="10,5 30,5 38,15 20,38 2,15"/>';
      facets = `
        <polygon points="10,5 30,5 38,15 20,38 2,15" fill="url(#${uid}_bg)" stroke="${pal.rim}" stroke-width="1.5"/>
        <polygon points="10,5 30,5 25,15 15,15" fill="${pal.hi}" fill-opacity="0.62"/>
        <polygon points="15,15 25,15 20,38" fill="url(#${uid}_core)" stroke="${pal.sparkle}" stroke-opacity="0.75" stroke-width="0.95"/>
        <polygon points="25,15 38,15 20,38" fill="${pal.lo}" fill-opacity="0.45"/>
        <line x1="10" y1="5" x2="15" y2="15" stroke="${pal.sparkle}" stroke-opacity="0.6" stroke-width="0.9"/>
        <line x1="30" y1="5" x2="25" y2="15" stroke="${pal.sparkle}" stroke-opacity="0.6" stroke-width="0.9"/>`;
      break;
    default:
      clipShape = '<polygon points="10,4 30,4 39,15 20,38 1,15"/>';
      facets = `
        <polygon points="10,4 30,4 39,15 20,38 1,15" fill="url(#${uid}_bg)" stroke="#ffffff" stroke-width="1.6"/>
        <polygon points="10,4 20,4 16,15 1,15" fill="#ffffff" fill-opacity="0.55"/>
        <polygon points="20,4 30,4 39,15 24,15" fill="#c7d2fe" fill-opacity="0.5"/>
        <polygon points="16,15 24,15 20,38" fill="url(#${uid}_core)" stroke="#ffffff" stroke-opacity="0.85" stroke-width="1"/>
        <polygon points="20,4 24,15 16,15" fill="#ffffff" fill-opacity="0.75"/>`;
      break;
  }

  const rClass = 'rarity-' + String(tier.rarity || 'Foundation').toLowerCase();
  return `<svg class="gem-svg gem-animated ${rClass}" style="--gem-glow:${pal.rim};" width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="${uid}_bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${pal.hi}"/>
        <stop offset="48%" stop-color="${pal.mid}"/>
        <stop offset="100%" stop-color="${pal.lo}"/>
      </linearGradient>
      <radialGradient id="${uid}_core" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="${pal.sparkle}" stop-opacity="0.88"/>
        <stop offset="55%" stop-color="${pal.hi}" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="${pal.mid}" stop-opacity="0.12"/>
      </radialGradient>
      <radialGradient id="${uid}_aura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${pal.rim}" stop-opacity="0.52"/>
        <stop offset="65%" stop-color="${pal.mid}" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="${pal.mid}" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="${uid}_clip">${clipShape}</clipPath>
    </defs>
    <circle class="gem-aura-pulse" cx="20" cy="20" r="18.5" fill="url(#${uid}_aura)"/>
    <circle class="gem-orbit-ring" cx="20" cy="20" r="18.2" stroke="${pal.rim}" stroke-width="0.95" stroke-opacity="0.65" stroke-dasharray="5 4 2 4"/>
    <g class="gem-body-holo">
      ${facets}
      <g clip-path="url(#${uid}_clip)">
        <rect class="gem-glint" x="-26" y="-8" width="9" height="56" fill="#ffffff" fill-opacity="0.62" transform="rotate(24 20 20)"/>
        <rect class="gem-glint-2" x="-14" y="-8" width="4" height="56" fill="${pal.sparkle}" fill-opacity="0.45" transform="rotate(24 20 20)"/>
      </g>
    </g>
    <path class="gem-sparkle-star gem-sp-1" d="M30 6 L31.3 9.2 L34.5 10.5 L31.3 11.8 L30 15 L28.7 11.8 L25.5 10.5 L28.7 9.2 Z" fill="${pal.sparkle}"/>
    <path class="gem-sparkle-star gem-sp-2" d="M9 26 L9.9 28.1 L12 29 L9.9 29.9 L9 32 L8.1 29.9 L6 29 L8.1 28.1 Z" fill="${pal.hi}"/>
    <circle class="gem-sparkle-dot gem-sp-3" cx="31" cy="30" r="1.4" fill="${pal.sparkle}"/>
  </svg>`;
}
