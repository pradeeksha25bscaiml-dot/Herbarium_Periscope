(() => {
  'use strict';

  const STORAGE_KEY = 'herbarium_periscope_catalog_v1';

  const canvas = document.getElementById('periscopeCanvas');
  const ctx = canvas.getContext('2d');

  // UI Elements
  const introOverlay = document.getElementById('introOverlay');
  const startBtn = document.getElementById('startBtn');
  const hudTop = document.getElementById('hudTop');
  const hudBottom = document.getElementById('hudBottom');
  const catalogCountEl = document.getElementById('catalogCount');
  const journalBadgeEl = document.getElementById('journalBadge');
  const targetStatusEl = document.getElementById('targetStatus');
  const targetNameEl = document.getElementById('targetName');
  const zoomSlider = document.getElementById('zoomSlider');
  const zoomValEl = document.getElementById('zoomVal');
  const focusSlider = document.getElementById('focusSlider');
  const focusValEl = document.getElementById('focusVal');
  const captureBtn = document.getElementById('captureBtn');
  const levelBtn = document.getElementById('levelBtn');
  const stabilityValEl = document.getElementById('stabilityVal');
  const sporeValEl = document.getElementById('sporeVal');
  const scoreValEl = document.getElementById('scoreVal');
  const pauseBtn = document.getElementById('pauseBtn');
  const stateOverlay = document.getElementById('stateOverlay');
  const stateEmblem = document.getElementById('stateEmblem');
  const stateTitle = document.getElementById('stateTitle');
  const stateMessage = document.getElementById('stateMessage');
  const resumeBtn = document.getElementById('resumeBtn');
  const nextLevelBtn = document.getElementById('nextLevelBtn');
  const restartLevelBtn = document.getElementById('restartLevelBtn');
  const lampBtn = document.getElementById('lampBtn');
  const audioBtn = document.getElementById('audioBtn');
  const journalBtn = document.getElementById('journalBtn');
  const journalDrawer = document.getElementById('journalDrawer');
  const closeJournalBtn = document.getElementById('closeJournalBtn');
  const specimenGrid = document.getElementById('specimenGrid');
  const journalProgressText = document.getElementById('journalProgressText');
  const journalProgressBar = document.getElementById('journalProgressBar');
  const resetBtn = document.getElementById('resetBtn');
  const toastEl = document.getElementById('toast');
  const toastTitleEl = document.getElementById('toastTitle');
  const toastSubEl = document.getElementById('toastSub');

  // World dimensions
  const WORLD_W = 2400;
  const WORLD_H = 1500;

  // Lighting modes
  const LAMPS = [
    { name: '☀ Sunlight', id: 'sun', overlay: 'rgba(255, 240, 195, 0.06)', bgTop: '#244032', bgBot: '#13241c' },
    { name: '🕯 Amber', id: 'amber', overlay: 'rgba(255, 180, 95, 0.14)', bgTop: '#2f291c', bgBot: '#16140f' },
    { name: '☾ Moonlit', id: 'moon', overlay: 'rgba(95, 145, 210, 0.18)', bgTop: '#162536', bgBot: '#0b131d' }
  ];

  // Botanical specimen database
  const SPECIMENS = [
    {
      id: 'ginkgo', common: 'Ginkgo Leaf', latin: 'Ginkgo biloba', family: 'Ginkgoaceae',
      rarity: 'Uncommon', x: 460, y: 460, depth: 24, scale: 1.15,
      note: 'A living fossil whose fan-shaped leaves turn luminous gold in autumn.'
    },
    {
      id: 'fern', common: 'Maidenhair Fern', latin: 'Adiantum capillus-veneris', family: 'Pteridaceae',
      rarity: 'Common', x: 860, y: 370, depth: 48, scale: 1.1,
      note: 'Delicate wedge-shaped pinnae borne on slender, glossy ebony stems.'
    },
    {
      id: 'lavender', common: 'English Lavender', latin: 'Lavandula angustifolia', family: 'Lamiaceae',
      rarity: 'Common', x: 1320, y: 420, depth: 72, scale: 1.1,
      note: 'Aromatic violet flower spikes favored by conservatory pollinators.'
    },
    {
      id: 'poppy', common: 'Field Poppy', latin: 'Papaver rhoeas', family: 'Papaveraceae',
      rarity: 'Uncommon', x: 1840, y: 480, depth: 36, scale: 1.1,
      note: 'Papery scarlet petals encircling a velvety dark seed capsule.'
    },
    {
      id: 'clover', common: 'Red Clover', latin: 'Trifolium pratense', family: 'Fabaceae',
      rarity: 'Common', x: 560, y: 920, depth: 62, scale: 1.05,
      note: 'Three-lobed leaves marked with pale chevrons beneath rosy blooms.'
    },
    {
      id: 'monstera', common: 'Monstera Leaf', latin: 'Monstera deliciosa', family: 'Araceae',
      rarity: 'Uncommon', x: 1120, y: 820, depth: 18, scale: 1.25,
      note: 'Tropical fenestrations allow dappled canopy light and wind to pass through.'
    },
    {
      id: 'dandelion', common: 'Dandelion Puff', latin: 'Taraxacum officinale', family: 'Asteraceae',
      rarity: 'Common', x: 1620, y: 860, depth: 82, scale: 1.1,
      note: 'Silvery parachute achenes engineered to drift on the gentlest draft.'
    },
    {
      id: 'rose', common: 'Dog Rose', latin: 'Rosa canina', family: 'Rosaceae',
      rarity: 'Rare', x: 2020, y: 940, depth: 56, scale: 1.15,
      note: 'Five-petaled wild rose prized for its luminous blush and vitamin-rich hips.'
    },
    {
      id: 'daisy', common: 'English Daisy', latin: 'Bellis perennis', family: 'Asteraceae',
      rarity: 'Common', x: 840, y: 1160, depth: 40, scale: 1.0,
      note: 'Classic composite bloom whose white rays close softly at dusk.'
    },
    {
      id: 'amanita', common: 'Fly Agaric', latin: 'Amanita muscaria', family: 'Amanitaceae',
      rarity: 'Rare', x: 1460, y: 1180, depth: 90, scale: 1.1,
      note: 'Rare mossy-floor fungus with crimson cap flecked in ivory warts.'
    }
  ];

  // Glasshouse safe corridors to identify through the periscope
  const CORRIDORS = [
    { id: 'east-path', label: 'East Conservatory Walk', x: 640, y: 740, safe: true, depth: 50 },
    { id: 'center-path', label: 'Central Archway', x: 1220, y: 720, safe: false, depth: 45 },
    { id: 'west-path', label: 'West Orchid Passage', x: 1780, y: 740, safe: true, depth: 55 }
  ];
  const identifiedCorridors = new Set();

  // Level 1: simple corridors, slow sentries, easy periscope controls
  const SENTRIES = [
    {
      name: 'Archway Warden',
      speed: 44,
      wpIndex: 0,
      x: 420,
      y: 620,
      angle: 0,
      waypoints: [
        { x: 420, y: 620 },
        { x: 1020, y: 620 },
        { x: 1020, y: 880 },
        { x: 420, y: 880 }
      ]
    },
    {
      name: 'Orchid Sentinel',
      speed: 48,
      wpIndex: 1,
      x: 1380,
      y: 590,
      angle: 0,
      waypoints: [
        { x: 1380, y: 590 },
        { x: 1980, y: 590 },
        { x: 1980, y: 920 },
        { x: 1380, y: 920 }
      ]
    },
    {
      name: 'Terrace Automaton',
      speed: 38,
      wpIndex: 0,
      x: 720,
      y: 1120,
      angle: 0,
      waypoints: [
        { x: 720, y: 1120 },
        { x: 1680, y: 1120 }
      ]
    }
  ];

  let currentLevel = 1;
  let level1Complete = false;
  let gameState = 'playing'; // 'playing' | 'paused' | 'won' | 'lost'
  let score = 0;
  function addScore(pts) {
    score += pts;
    if (scoreValEl) scoreValEl.textContent = String(score);
  }
  const MAX_HITS = 3;

  function showStateOverlay(mode, title, message, emblem) {
    gameState = mode;
    if (!stateOverlay) return;
    stateEmblem.textContent = emblem;
    stateTitle.textContent = title;
    stateMessage.textContent = message;
    resumeBtn.classList.toggle('hidden', mode !== 'paused');
    nextLevelBtn.classList.toggle('hidden', !(mode === 'won' && currentLevel === 1));
    stateOverlay.classList.remove('hidden');
  }

  function hideStateOverlay() {
    gameState = 'playing';
    if (stateOverlay) stateOverlay.classList.add('hidden');
  }

  const LEVEL_CONFIGS = {
    1: {
      label: 'LEVEL 1 ↻',
      corridors: [
        { id: 'east-path', label: 'East Conservatory Walk', x: 640, y: 740, safe: true, depth: 50 },
        { id: 'center-path', label: 'Central Archway', x: 1220, y: 720, safe: false, depth: 45 },
        { id: 'west-path', label: 'West Orchid Passage', x: 1780, y: 740, safe: true, depth: 55 }
      ],
      sentries: [
        { name: 'Archway Warden', speed: 44, wpIndex: 0, x: 420, y: 620, angle: 0, waypoints: [{ x: 420, y: 620 }, { x: 1020, y: 620 }, { x: 1020, y: 880 }, { x: 420, y: 880 }] },
        { name: 'Orchid Sentinel', speed: 48, wpIndex: 1, x: 1380, y: 590, angle: 0, waypoints: [{ x: 1380, y: 590 }, { x: 1980, y: 590 }, { x: 1980, y: 920 }, { x: 1380, y: 920 }] },
        { name: 'Terrace Automaton', speed: 38, wpIndex: 0, x: 720, y: 1120, angle: 0, waypoints: [{ x: 720, y: 1120 }, { x: 1680, y: 1120 }] }
      ]
    },
    2: {
      label: 'LEVEL 2 ↻',
      corridors: [
        { id: 'north-split', label: 'North Glass Split', x: 620, y: 460, safe: true, depth: 32 },
        { id: 'mid-hazard', label: 'Briar Divider', x: 1200, y: 680, safe: false, depth: 50 },
        { id: 'south-split', label: 'South Fern Split', x: 720, y: 1040, safe: true, depth: 66 },
        { id: 'east-vault', label: 'East Orchid Vault', x: 1840, y: 540, safe: true, depth: 42 }
      ],
      sentries: [
        { name: 'North Lancer', speed: 122, wpIndex: 0, x: 420, y: 460, angle: 0, waypoints: [{ x: 420, y: 460 }, { x: 1120, y: 460 }] },
        { name: 'Split Warden', speed: 132, wpIndex: 1, x: 1440, y: 440, angle: 0, waypoints: [{ x: 1440, y: 440 }, { x: 2020, y: 440 }, { x: 2020, y: 980 }, { x: 1440, y: 980 }] },
        { name: 'South Stalker', speed: 118, wpIndex: 0, x: 520, y: 1040, angle: 0, waypoints: [{ x: 520, y: 1040 }, { x: 1320, y: 1040 }] },
        { name: 'Cross Sentinel', speed: 112, wpIndex: 0, x: 1020, y: 360, angle: 0, waypoints: [{ x: 1020, y: 360 }, { x: 1020, y: 1160 }] }
      ]
    }
  };

  function applyLevel(lvl) {
    currentLevel = lvl;
    const cfg = LEVEL_CONFIGS[lvl];
    CORRIDORS.length = 0;
    cfg.corridors.forEach((c) => CORRIDORS.push({ ...c }));
    SENTRIES.length = 0;
    cfg.sentries.forEach((s) => SENTRIES.push({ ...s, waypoints: s.waypoints.map((p) => ({ ...p })) }));
    identifiedCorridors.clear();
    level1Complete = false;
    payload.hits = 0;
    payload.invuln = 0;
    payload.beamOffset = 0;
    payload.beamVel = 0;
    payload.beamTrim = 0;
    hideStateOverlay();
    if (levelBtn) levelBtn.textContent = cfg.label;
    showToast(`Level ${lvl} Loaded`, lvl === 2 ? 'Split lanes, 3 targets & faster sentries!' : 'Simple corridors & slow sentries');
  }

  // Conservatory puzzle elements: moving platforms, rotating mirrors & hidden switches
  const MOVING_PLATFORMS = [
    { x: 640, y: 690, baseX: 640, amp: 140, speed: 1.0, w: 120 },
    { x: 1580, y: 950, baseX: 1580, amp: 170, speed: 1.25, w: 130 }
  ];
  const MIRRORS = [
    { id: 'mirror-1', x: 960, y: 500, angle: Math.PI / 4 },
    { id: 'mirror-2', x: 1460, y: 740, angle: -Math.PI / 4 }
  ];
  const SWITCHES = [
    { id: 'sw-1', x: 480, y: 1120, active: false },
    { id: 'sw-2', x: 1880, y: 660, active: false }
  ];

  // Game state
  let started = false;
  let audioEnabled = true;
  let audioCtx = null;
  let lampIndex = 0;
  let catalog = loadCatalog();

  // Camera / periscope optical state
  const cam = {
    x: WORLD_W / 2,
    y: WORLD_H / 2,
    targetX: WORLD_W / 2,
    targetY: WORLD_H / 2,
    vx: 0,
    vy: 0,
    zoom: 1.2,
    targetZoom: 1.2,
    focus: 50,
    targetFocus: 50
  };

  let flashAlpha = 0;
  let dangerFlashAlpha = 0;
  let pressAnim = 0; // 0..1 pressed-flora glass plate clamp animation
  let lockProgress = 0;

  // Crystal payload & collision state
  const payload = {
    x: WORLD_W / 2,
    y: WORLD_H / 2,
    r: 14,
    hits: 0,
    invuln: 0,
    beamAngle: 0,
    beamTrim: 0,
    beamOffset: 0,
    beamVel: 0
  };
  let activeSpecimen = null;
  let activeSharpness = 0;
  let activeLocked = false;
  let toastTimer = null;
  let lastTime = performance.now();

  // Input tracking
  const keys = new Set();
  let isDragging = false;
  let dragLastX = 0;
  let dragLastY = 0;
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let mouseActive = false;

  // Ambient particles (pollen, dust, seeds)
  const motes = Array.from({ length: 75 }, () => ({
    x: Math.random() * WORLD_W,
    y: Math.random() * WORLD_H,
    r: 1 + Math.random() * 2.4,
    vx: 4 + Math.random() * 10,
    vy: -3 + Math.random() * 6,
    phase: Math.random() * Math.PI * 2,
    glow: Math.random() < 0.35
  }));

  // Burst particle effects (sparkles & petals on capture / delivery)
  const bursts = [];
  function spawnBurst(x, y, color = '#e6c677', count = 18) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const spd = 45 + Math.random() * 95;
      bursts.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 2.5 + Math.random() * 3.5,
        life: 0.75 + Math.random() * 0.45,
        maxLife: 1.1,
        color
      });
    }
  }

  // Drifting spore contamination clouds (periodically affect visibility & focus)
  let sporeIntensity = 0;
  const spores = Array.from({ length: 22 }, () => ({
    x: Math.random() * WORLD_W,
    y: Math.random() * WORLD_H,
    r: 45 + Math.random() * 75,
    vx: 16 + Math.random() * 18,
    vy: -6 + Math.random() * 12,
    phase: Math.random() * Math.PI * 2
  }));

  // Butterfly
  const butterfly = {
    x: 1100, y: 650, vx: 38, vy: 12, wing: 0, angle: 0, turnTimer: 0
  };

  // Background fern silhouettes for depth
  const bgFerns = Array.from({ length: 28 }, (_, i) => ({
    x: (i / 28) * WORLD_W + (Math.random() - 0.5) * 140,
    y: 260 + Math.random() * (WORLD_H - 360),
    scale: 0.7 + Math.random() * 1.1,
    rot: (Math.random() - 0.5) * 1.2,
    alpha: 0.16 + Math.random() * 0.14
  }));

  // Persistence
  function loadCatalog() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  }

  function saveCatalog() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...catalog]));
    } catch {
      // ignore storage errors
    }
  }

  // Audio feedback (Web Audio API)
  function ensureAudio() {
    if (!audioEnabled) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playShutterSound(isNew) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;

    // Mechanical brass click
    const clickOsc = ac.createOscillator();
    const clickGain = ac.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(520, now);
    clickOsc.frequency.exponentialRampToValueAtTime(140, now + 0.06);
    clickGain.gain.setValueAtTime(0.18, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    clickOsc.connect(clickGain).connect(ac.destination);
    clickOsc.start(now);
    clickOsc.stop(now + 0.08);

    // Gentle botanical chime
    if (isNew) {
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + 0.07 + i * 0.075);
        gain.gain.setValueAtTime(0.001, now + 0.07 + i * 0.075);
        gain.gain.linearRampToValueAtTime(0.09, now + 0.1 + i * 0.075);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55 + i * 0.075);
        osc.connect(gain).connect(ac.destination);
        osc.start(now + 0.07 + i * 0.075);
        osc.stop(now + 0.6 + i * 0.075);
      });
    }
  }

  // Procedural botanical illustration renderer (used both in-world and journal thumbnails)
  function drawSpecimenArt(c, id, time = 0) {
    c.save();
    const sway = Math.sin(time * 1.4) * 0.04;
    c.rotate(sway);

    switch (id) {
      case 'ginkgo': {
        // Stem
        c.strokeStyle = '#6c5a32';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(0, 44);
        c.quadraticCurveTo(4, 18, 0, 2);
        c.stroke();
        // Fan leaf
        const grad = c.createRadialGradient(0, -10, 4, 0, -16, 48);
        grad.addColorStop(0, '#c8d66b');
        grad.addColorStop(0.7, '#d9b94b');
        grad.addColorStop(1, '#b58d2e');
        c.fillStyle = grad;
        c.beginPath();
        c.moveTo(0, 6);
        c.lineTo(-42, -20);
        c.quadraticCurveTo(-24, -46, -2, -32);
        c.lineTo(0, -16);
        c.lineTo(2, -32);
        c.quadraticCurveTo(24, -46, 42, -20);
        c.closePath();
        c.fill();
        c.strokeStyle = 'rgba(110, 86, 26, 0.45)';
        c.lineWidth = 1;
        for (let a = -0.9; a <= 0.9; a += 0.18) {
          c.beginPath();
          c.moveTo(0, 4);
          c.lineTo(Math.sin(a) * 38, -Math.cos(a) * 32 - 2);
          c.stroke();
        }
        break;
      }
      case 'fern': {
        c.strokeStyle = '#2d241c';
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(0, 48);
        c.quadraticCurveTo(-6, 0, 6, -46);
        c.stroke();
        for (let i = -3; i <= 5; i++) {
          const y = -i * 8 + 16;
          const x = Math.sin(i * 0.4) * 4;
          const side = i % 2 === 0 ? 1 : -1;
          c.save();
          c.translate(x, y);
          c.rotate(side * 0.4);
          c.fillStyle = i % 2 === 0 ? '#5fa366' : '#4d8c55';
          c.beginPath();
          c.moveTo(0, 0);
          c.quadraticCurveTo(side * 16, -12, side * 26, -2);
          c.quadraticCurveTo(side * 14, 10, 0, 0);
          c.fill();
          c.restore();
        }
        break;
      }
      case 'lavender': {
        c.strokeStyle = '#4f6d4c';
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(0, 48);
        c.lineTo(0, -40);
        c.stroke();
        for (let i = 0; i < 8; i++) {
          const y = -38 + i * 7;
          const s = 6 + (i < 4 ? i * 1.4 : (7 - i) * 1.4);
          c.fillStyle = i % 2 === 0 ? '#8c6ad1' : '#7350ba';
          c.beginPath();
          c.ellipse(-s * 0.7, y, 5, 3.2, -0.5, 0, Math.PI * 2);
          c.ellipse(s * 0.7, y, 5, 3.2, 0.5, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = '#9d7fe0';
        c.beginPath();
        c.ellipse(0, -44, 4, 6, 0, 0, Math.PI * 2);
        c.fill();
        break;
      }
      case 'poppy': {
        c.strokeStyle = '#456b43';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(0, 48);
        c.lineTo(0, 6);
        c.stroke();
        for (let i = 0; i < 4; i++) {
          c.save();
          c.rotate((i * Math.PI) / 2 + Math.PI / 4);
          const g = c.createRadialGradient(0, -16, 4, 0, -18, 22);
          g.addColorStop(0, '#a61c1c');
          g.addColorStop(0.6, '#e03e2d');
          g.addColorStop(1, '#ed5f42');
          c.fillStyle = g;
          c.beginPath();
          c.arc(0, -18, 19, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
        c.fillStyle = '#231c18';
        c.beginPath();
        c.arc(0, 0, 9, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#738f51';
        c.beginPath();
        c.arc(0, 0, 4.5, 0, Math.PI * 2);
        c.fill();
        break;
      }
      case 'clover': {
        c.strokeStyle = '#3f6e3f';
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(0, 46);
        c.lineTo(0, 8);
        c.stroke();
        for (let i = 0; i < 3; i++) {
          c.save();
          c.rotate((i * 2 * Math.PI) / 3 - Math.PI / 2);
          c.fillStyle = '#4e9655';
          c.beginPath();
          c.ellipse(16, 0, 14, 11, 0, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = 'rgba(218, 237, 200, 0.65)';
          c.lineWidth = 2;
          c.beginPath();
          c.arc(14, 0, 6, -1.1, 1.1);
          c.stroke();
          c.restore();
        }
        // Small blossom
        c.fillStyle = '#d46a92';
        c.beginPath();
        c.arc(18, -22, 10, 0, Math.PI * 2);
        c.fill();
        break;
      }
      case 'monstera': {
        c.strokeStyle = '#2d5736';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(0, 48);
        c.lineTo(0, 8);
        c.stroke();
        c.fillStyle = '#2e7d4f';
        c.beginPath();
        c.moveTo(0, 26);
        c.bezierCurveTo(-48, 20, -44, -38, 0, -44);
        c.bezierCurveTo(44, -38, 48, 20, 0, 26);
        c.fill();
        // Cutouts
        c.fillStyle = '#182b22';
        [[-22, -14, -12, -10], [-24, 2, -12, 4], [22, -14, 12, -10], [24, 2, 12, 4]].forEach(([x1, y1, x2, y2]) => {
          c.beginPath();
          c.ellipse((x1 + x2) / 2, (y1 + y2) / 2, 10, 4, x1 < 0 ? 0.35 : -0.35, 0, Math.PI * 2);
          c.fill();
        });
        c.strokeStyle = '#68b581';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(0, 24);
        c.lineTo(0, -38);
        c.stroke();
        break;
      }
      case 'dandelion': {
        c.strokeStyle = '#5c7848';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(0, 48);
        c.lineTo(0, 2);
        c.stroke();
        c.strokeStyle = 'rgba(245, 242, 232, 0.85)';
        c.lineWidth = 1.2;
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 2;
          const len = 26 + (i % 2) * 5;
          c.beginPath();
          c.moveTo(0, -4);
          c.lineTo(Math.cos(a) * len, -4 + Math.sin(a) * len);
          c.stroke();
          c.fillStyle = '#faf6e8';
          c.beginPath();
          c.arc(Math.cos(a) * len, -4 + Math.sin(a) * len, 2.2, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = '#756642';
        c.beginPath();
        c.arc(0, -4, 7, 0, Math.PI * 2);
        c.fill();
        break;
      }
      case 'rose': {
        c.strokeStyle = '#3f633e';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(0, 48);
        c.lineTo(0, 6);
        c.stroke();
        for (let i = 0; i < 5; i++) {
          c.save();
          c.rotate((i * 2 * Math.PI) / 5);
          c.fillStyle = '#f2bfd0';
          c.beginPath();
          c.ellipse(0, -18, 12, 16, 0, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#e38fad';
          c.beginPath();
          c.ellipse(0, -12, 6, 9, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
        c.fillStyle = '#e6c04c';
        c.beginPath();
        c.arc(0, 0, 8, 0, Math.PI * 2);
        c.fill();
        break;
      }
      case 'daisy': {
        c.strokeStyle = '#4e7544';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(0, 48);
        c.lineTo(0, 4);
        c.stroke();
        c.fillStyle = '#faf8f0';
        for (let i = 0; i < 12; i++) {
          c.save();
          c.rotate((i * Math.PI) / 6);
          c.beginPath();
          c.ellipse(0, -20, 4.5, 13, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
        c.fillStyle = '#ebbd36';
        c.beginPath();
        c.arc(0, 0, 10, 0, Math.PI * 2);
        c.fill();
        break;
      }
      case 'amanita': {
        // Stem
        c.fillStyle = '#efe7d2';
        c.beginPath();
        c.roundRect(-10, 2, 20, 38, 6);
        c.fill();
        // Skirt
        c.fillStyle = '#e2d7bc';
        c.beginPath();
        c.ellipse(0, 16, 15, 5, 0, 0, Math.PI * 2);
        c.fill();
        // Red cap
        const g = c.createRadialGradient(-8, -16, 4, 0, -6, 36);
        g.addColorStop(0, '#eb4c3b');
        g.addColorStop(1, '#9e2119');
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 4, 34, Math.PI, 0, false);
        c.closePath();
        c.fill();
        // Ivory spots
        c.fillStyle = '#f8f2e4';
        [[-16, -8, 4.5], [0, -18, 5], [16, -9, 4], [-6, -2, 3.2], [9, -18, 2.8]].forEach(([sx, sy, sr]) => {
          c.beginPath();
          c.arc(sx, sy, sr, 0, Math.PI * 2);
          c.fill();
        });
        break;
      }
    }
    c.restore();
  }

  // Resize canvas cleanly
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  // Toast helper
  function showToast(title, sub) {
    toastTitleEl.textContent = title;
    toastSubEl.textContent = sub;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2600);
  }

  // Update HUD counters & Journal UI
  function updateCatalogUI() {
    const count = catalog.size;
    catalogCountEl.textContent = `${count} / ${SPECIMENS.length}`;
    journalBadgeEl.textContent = String(count);
    journalProgressText.textContent = `${count} of ${SPECIMENS.length} specimens cataloged`;
    journalProgressBar.style.width = `${(count / SPECIMENS.length) * 100}%`;

    specimenGrid.innerHTML = '';
    SPECIMENS.forEach((sp) => {
      const found = catalog.has(sp.id);
      const card = document.createElement('div');
      card.className = `specimen-card${found ? '' : ' locked'}`;

      const thumb = document.createElement('canvas');
      thumb.className = 'specimen-thumb';
      thumb.width = 124;
      thumb.height = 124;
      const tctx = thumb.getContext('2d');
      tctx.translate(62, 66);
      tctx.scale(0.95, 0.95);
      if (!found) tctx.filter = 'grayscale(100%) brightness(0.35)';
      drawSpecimenArt(tctx, sp.id, 0);
      card.appendChild(thumb);

      const info = document.createElement('div');
      info.className = 'specimen-info';
      info.innerHTML = `
        <div class="specimen-title-row">
          <span class="specimen-common">${found ? sp.common : 'Undiscovered Specimen'}</span>
          <span class="rarity-tag ${sp.rarity}">${sp.rarity}</span>
        </div>
        <div class="specimen-latin">${found ? sp.latin + ' · ' + sp.family : 'Depth plane: ~' + sp.depth + '%'}</div>
        <div class="specimen-note">${found ? sp.note : 'Sweep the conservatory and lock focus to press this specimen.'}</div>
      `;
      card.appendChild(info);
      specimenGrid.appendChild(card);
    });
  }

  function attemptCapture() {
    if (!started || !journalDrawer.classList.contains('hidden')) return;
    flashAlpha = 0.55;
    pressAnim = 1;

    if (activeSpecimen && activeLocked) {
      const isNew = !catalog.has(activeSpecimen.id);
      catalog.add(activeSpecimen.id);
      saveCatalog();
      updateCatalogUI();
      playShutterSound(isNew);
      spawnBurst(activeSpecimen.x, activeSpecimen.y, isNew ? '#7be3ac' : '#e6c677', isNew ? 22 : 12);
      if (isNew) {
        addScore(150);
        showToast(`Pressed: ${activeSpecimen.common}!`, `+150 pts · ${activeSpecimen.latin}`);
      } else {
        showToast(`Re-observed: ${activeSpecimen.common}`, 'Already preserved in your Field Journal');
      }
    } else if (activeSpecimen) {
      playShutterSound(false);
      showToast('Out of Focus', `Adjust Focus toward ${activeSpecimen.depth}% and Zoom in slightly`);
    } else {
      const hitCorridor = CORRIDORS.find((c) => c.safe && Math.hypot(c.x - cam.x, c.y - cam.y) < 110);
      const hitMirror = MIRRORS.find((m) => Math.hypot(m.x - cam.x, m.y - cam.y) < 75);
      const hitSwitch = SWITCHES.find((sw) => Math.hypot(sw.x - cam.x, sw.y - cam.y) < 75);
      if (hitMirror) {
        hitMirror.angle += Math.PI / 4;
        playShutterSound(false);
        spawnBurst(hitMirror.x, hitMirror.y, '#e6c677', 10);
        showToast('Mirror Rotated', 'Align golden sunbeams across the glasshouse');
      } else if (hitSwitch) {
        hitSwitch.active = !hitSwitch.active;
        playShutterSound(hitSwitch.active);
        spawnBurst(hitSwitch.x, hitSwitch.y, hitSwitch.active ? '#7be3ac' : '#c9a255', 14);
        showToast(hitSwitch.active ? 'Hidden Switch Activated!' : 'Switch Reset', 'Conservatory mechanism toggled');
      } else if (hitCorridor) {
        const isNewCor = !identifiedCorridors.has(hitCorridor.id);
        identifiedCorridors.add(hitCorridor.id);
        if (isNewCor) addScore(250);
        playShutterSound(isNewCor);
        if (!level1Complete && Math.abs(payload.beamOffset) < 42) {
          level1Complete = true;
          showToast('Level 1 Complete!', `Crystal delivered via ${hitCorridor.label}`);
        } else {
          showToast(
            isNewCor ? 'Safe Corridor Identified!' : 'Safe Corridor Verified',
            `${hitCorridor.label} (${identifiedCorridors.size} / ${CORRIDORS.filter((c) => c.safe).length})`
          );
        }
      } else {
        playShutterSound(false);
      }
    }
  }

  // Controls
  startBtn.addEventListener('click', () => {
    started = true;
    introOverlay.classList.add('hidden');
    hudTop.classList.remove('hidden');
    hudBottom.classList.remove('hidden');
    ensureAudio();
  });

  zoomSlider.addEventListener('input', () => {
    cam.targetZoom = parseFloat(zoomSlider.value);
  });

  focusSlider.addEventListener('input', () => {
    cam.targetFocus = parseFloat(focusSlider.value);
  });

  captureBtn.addEventListener('click', attemptCapture);

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      if (gameState === 'paused') hideStateOverlay();
      else if (gameState === 'playing') showStateOverlay('paused', 'Paused', 'Periscope optics standing by.', '⏸');
    });
  }
  if (resumeBtn) resumeBtn.addEventListener('click', hideStateOverlay);
  if (restartLevelBtn) restartLevelBtn.addEventListener('click', () => applyLevel(currentLevel));
  if (nextLevelBtn) nextLevelBtn.addEventListener('click', () => applyLevel(2));

  if (levelBtn) {
    levelBtn.addEventListener('click', () => {
      applyLevel(currentLevel === 1 ? 2 : 1);
    });
  }

  lampBtn.addEventListener('click', () => {
    lampIndex = (lampIndex + 1) % LAMPS.length;
    lampBtn.textContent = LAMPS[lampIndex].name;
  });

  audioBtn.addEventListener('click', () => {
    audioEnabled = !audioEnabled;
    audioBtn.textContent = audioEnabled ? '🔊 Sound' : '🔇 Muted';
  });

  journalBtn.addEventListener('click', () => {
    journalDrawer.classList.toggle('hidden');
  });

  closeJournalBtn.addEventListener('click', () => {
    journalDrawer.classList.add('hidden');
  });

  resetBtn.addEventListener('click', () => {
    catalog.clear();
    saveCatalog();
    updateCatalogUI();
    showToast('Expedition Reset', 'Your field journal pages are fresh again');
  });

  // Pointer & wheel interaction
  canvas.addEventListener('pointerdown', (e) => {
    if (!started || !journalDrawer.classList.contains('hidden')) return;
    isDragging = true;
    dragLastX = e.clientX;
    dragLastY = e.clientY;
    canvas._downX = e.clientX;
    canvas._downY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    mouseActive = true;
    if (!isDragging || !started) return;
    const dx = e.clientX - dragLastX;
    const dy = e.clientY - dragLastY;
    dragLastX = e.clientX;
    dragLastY = e.clientY;
    cam.targetX -= dx / cam.zoom;
    cam.targetY -= dy / cam.zoom;
  });

  window.addEventListener('pointerleave', () => {
    mouseActive = false;
  });

  window.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    const moved = Math.hypot(e.clientX - (canvas._downX || 0), e.clientY - (canvas._downY || 0));
    if (moved < 6 && started && journalDrawer.classList.contains('hidden')) {
      attemptCapture();
    }
  });

  canvas.addEventListener('wheel', (e) => {
    if (!started) return;
    e.preventDefault();
    cam.targetZoom = Math.max(1, Math.min(3, cam.targetZoom - e.deltaY * 0.0014));
    zoomSlider.value = cam.targetZoom.toFixed(2);
  }, { passive: false });

  // Keyboard controls
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (!started && (k === 'enter' || k === ' ')) {
      startBtn.click();
      return;
    }
    if (!started) return;
    if (k === 'p') {
      if (gameState === 'paused') hideStateOverlay();
      else if (gameState === 'playing') showStateOverlay('paused', 'Paused', 'Periscope optics standing by.', '⏸');
      return;
    }
    if (k === 'j') {
      journalDrawer.classList.toggle('hidden');
      return;
    }
    if (k === 'escape') {
      journalDrawer.classList.add('hidden');
      return;
    }
    if (k === 'l') {
      lampIndex = (lampIndex + 1) % LAMPS.length;
      lampBtn.textContent = LAMPS[lampIndex].name;
      return;
    }
    if (k === ' ' || k === 'enter') {
      e.preventDefault();
      attemptCapture();
      return;
    }
    keys.add(k);
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
  });

  // Render conservatory background
  function drawConservatory(w, h, time) {
    const lamp = LAMPS[lampIndex];
    const bgGrad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
    bgGrad.addColorStop(0, lamp.id === 'moon' ? '#1c334d' : lamp.id === 'amber' ? '#3d3320' : '#2f5443');
    bgGrad.addColorStop(0.5, lamp.bgTop);
    bgGrad.addColorStop(1, lamp.bgBot);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Transparent domed glass skylight panels with soft sky glow
    ctx.save();
    for (let x = 0; x < WORLD_W; x += 400) {
      const paneGrad = ctx.createLinearGradient(x, 0, x, 560);
      if (lamp.id === 'moon') {
        paneGrad.addColorStop(0, 'rgba(130, 185, 240, 0.22)');
        paneGrad.addColorStop(1, 'rgba(70, 120, 175, 0.04)');
      } else if (lamp.id === 'amber') {
        paneGrad.addColorStop(0, 'rgba(255, 215, 135, 0.2)');
        paneGrad.addColorStop(1, 'rgba(180, 130, 70, 0.04)');
      } else {
        paneGrad.addColorStop(0, 'rgba(218, 246, 232, 0.26)');
        paneGrad.addColorStop(1, 'rgba(140, 200, 175, 0.04)');
      }
      ctx.fillStyle = paneGrad;
      ctx.beginPath();
      ctx.moveTo(x + 12, 540);
      ctx.lineTo(x + 12, 300);
      ctx.arc(x + 200, 300, 188, Math.PI, 0, false);
      ctx.lineTo(x + 388, 540);
      ctx.closePath();
      ctx.fill();

      // Diagonal transparent glass sheen / reflection
      ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.beginPath();
      ctx.moveTo(x + 70, 160);
      ctx.lineTo(x + 115, 145);
      ctx.lineTo(x + 35, 520);
      ctx.lineTo(x + 12, 520);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Wrought-iron glasshouse arches & cross-mullions
    ctx.save();
    ctx.strokeStyle = 'rgba(212, 228, 210, 0.22)';
    ctx.lineWidth = 7;
    for (let x = 200; x < WORLD_W; x += 400) {
      ctx.beginPath();
      ctx.moveTo(x, WORLD_H);
      ctx.lineTo(x, 300);
      ctx.arc(x + 200, 300, 200, Math.PI, 0, false);
      ctx.stroke();

      // Subtle inner iron rib
      ctx.save();
      ctx.strokeStyle = 'rgba(30, 48, 40, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 12, WORLD_H);
      ctx.lineTo(x + 12, 300);
      ctx.arc(x + 200, 300, 188, Math.PI, 0, false);
      ctx.stroke();
      ctx.restore();
    }
    // Horizontal glazing bars
    ctx.strokeStyle = 'rgba(205, 224, 196, 0.14)';
    ctx.lineWidth = 2;
    for (let y = 160; y < WORLD_H; y += 190) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WORLD_W, y);
      ctx.stroke();
    }
    ctx.restore();

    // Diagonal sunbeams through glass roof
    ctx.save();
    const beamColor = lamp.id === 'moon' ? 'rgba(130, 175, 240, 0.055)' : lamp.id === 'amber' ? 'rgba(255, 200, 115, 0.075)' : 'rgba(255, 246, 204, 0.07)';
    ctx.fillStyle = beamColor;
    for (let i = 0; i < 6; i++) {
      const bx = 180 + i * 420 + Math.sin(time * 0.25 + i) * 30;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + 185, 0);
      ctx.lineTo(bx - 130, WORLD_H);
      ctx.lineTo(bx - 315, WORLD_H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Hanging glasshouse vine baskets suspended from arches
    for (let i = 0; i < 5; i++) {
      const hx = 400 + i * 400;
      const hy = 205 + Math.sin(time * 0.7 + i) * 3;
      ctx.save();
      ctx.strokeStyle = 'rgba(215, 205, 175, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(hx, 100);
      ctx.lineTo(hx, hy);
      ctx.stroke();

      // Basket bowl
      ctx.fillStyle = 'rgba(110, 74, 46, 0.55)';
      ctx.beginPath();
      ctx.arc(hx, hy, 22, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();

      // Trailing vines
      for (let v = -2; v <= 2; v++) {
        const sway = Math.sin(time * 1.1 + i + v) * 5;
        ctx.strokeStyle = 'rgba(84, 152, 98, 0.48)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(hx + v * 7, hy + 10);
        ctx.quadraticCurveTo(hx + v * 12 + sway, hy + 48, hx + v * 9 + sway * 1.4, hy + 82 + (Math.abs(v) % 2) * 20);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Detailed wooden potting platforms & mossy stone ledge with brass brackets
    [540, 990, 1280].forEach((sy, idx) => {
      const isStone = idx === 2;
      const platGrad = ctx.createLinearGradient(0, sy, 0, sy + 28);
      if (isStone) {
        platGrad.addColorStop(0, 'rgba(92, 110, 94, 0.72)');
        platGrad.addColorStop(1, 'rgba(42, 54, 44, 0.78)');
      } else {
        platGrad.addColorStop(0, 'rgba(112, 78, 46, 0.72)');
        platGrad.addColorStop(1, 'rgba(54, 36, 20, 0.78)');
      }
      ctx.fillStyle = platGrad;
      ctx.fillRect(0, sy, WORLD_W, 26);

      // Top highlight lip
      ctx.fillStyle = isStone ? 'rgba(170, 215, 160, 0.35)' : 'rgba(225, 185, 125, 0.32)';
      ctx.fillRect(0, sy, WORLD_W, 3);

      // Subtle brass support brackets every 340px
      for (let bx = 140; bx < WORLD_W - 100; bx += 340) {
        const px = bx + idx * 90;
        ctx.fillStyle = 'rgba(201, 162, 85, 0.32)';
        ctx.fillRect(px - 22, sy + 26, 6, 16);
        ctx.fillRect(px + 16, sy + 26, 6, 16);
      }

      // Decorative terracotta pots along the shelves
      for (let px = 140; px < WORLD_W - 100; px += 340) {
        ctx.save();
        ctx.translate(px + (idx * 90), sy);
        ctx.fillStyle = 'rgba(166, 92, 62, 0.52)';
        ctx.beginPath();
        ctx.moveTo(-18, -32);
        ctx.lineTo(18, -32);
        ctx.lineTo(13, 0);
        ctx.lineTo(-13, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(196, 116, 82, 0.58)';
        ctx.fillRect(-20, -37, 40, 6);

        // Soft decorative foliage & small blooms in pots
        const leafSway = Math.sin(time * 0.9 + px * 0.01) * 0.04;
        ctx.rotate(leafSway);
        ctx.fillStyle = 'rgba(74, 140, 88, 0.42)';
        for (let l = -2; l <= 2; l++) {
          ctx.beginPath();
          ctx.ellipse(l * 10, -54 + Math.abs(l) * 5, 9, 20, l * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = (px + idx) % 2 === 0 ? 'rgba(235, 165, 175, 0.45)' : 'rgba(238, 210, 120, 0.42)';
        ctx.beginPath();
        ctx.arc(-8, -68, 6, 0, Math.PI * 2);
        ctx.arc(8, -62, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });

    // Background fern silhouettes for depth
    bgFerns.forEach((f) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot + Math.sin(time * 0.8 + f.x * 0.01) * 0.03);
      ctx.scale(f.scale, f.scale);
      ctx.globalAlpha = f.alpha;
      drawSpecimenArt(ctx, 'fern', 0);
      ctx.restore();
    });

    // Safe & blocked glasshouse corridors (identifiable via periscope)
    CORRIDORS.forEach((cor) => {
      const depthDiff = Math.abs(cam.focus - cor.depth);
      const sharp = Math.max(0, 1 - depthDiff / 40);
      const isFound = identifiedCorridors.has(cor.id);
      ctx.save();
      ctx.translate(cor.x, cor.y);

      // Arched corridor walkway frame
      const tint = cor.safe
        ? `rgba(87, 196, 140, ${0.14 + sharp * 0.14 + (isFound ? 0.1 : 0)})`
        : `rgba(217, 107, 82, ${0.12 + sharp * 0.12})`;
      ctx.fillStyle = tint;
      ctx.beginPath();
      ctx.moveTo(-58, 170);
      ctx.lineTo(-58, -40);
      ctx.arc(0, -40, 58, Math.PI, 0, false);
      ctx.lineTo(58, 170);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = cor.safe ? 'rgba(87, 196, 140, 0.55)' : 'rgba(217, 107, 82, 0.5)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash(cor.safe ? [] : [8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Lantern / status beacon
      const pulse = 0.65 + 0.35 * Math.sin(time * 3 + cor.x);
      ctx.fillStyle = cor.safe
        ? `rgba(110, 232, 168, ${0.5 + 0.4 * pulse})`
        : `rgba(235, 130, 100, ${0.45 + 0.3 * pulse})`;
      ctx.beginPath();
      ctx.arc(0, -56, 7, 0, Math.PI * 2);
      ctx.fill();

      // Label visible when roughly focused
      if (sharp > 0.35) {
        ctx.globalAlpha = sharp;
        ctx.fillStyle = 'rgba(12, 22, 18, 0.8)';
        ctx.beginPath();
        ctx.roundRect(-70, -18, 140, 24, 12);
        ctx.fill();
        ctx.fillStyle = cor.safe ? '#7be3ac' : '#f29e88';
        ctx.font = 'bold 11px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(cor.safe ? (isFound ? '✓ Safe Corridor' : 'Safe Corridor?') : 'Blocked Passage', 0, -6);
      }

      ctx.restore();
    });
  }

  // Draw brass periscope bezel & reticle
  function drawPeriscopeBezel(w, h) {
    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.min(w, h) * 0.44;

    // Outer dark mask outside circular lens
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.arc(cx, cy, radius, 0, Math.PI * 2, true);
    ctx.fillStyle = 'rgba(7, 13, 10, 0.94)';
    ctx.fill();

    // Subtle lens edge vignette
    const vig = ctx.createRadialGradient(cx, cy, radius * 0.62, cx, cy, radius);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(5,10,8,0.58)');
    ctx.fillStyle = vig;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    // Brass ring bezel
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#8f6b2e';
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#e6c677';
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 1, 0, Math.PI * 2);
    ctx.stroke();

    // Degree tick marks
    ctx.strokeStyle = 'rgba(230, 198, 119, 0.48)';
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const inner = i % 3 === 0 ? radius - 14 : radius - 8;
      ctx.lineWidth = i % 3 === 0 ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * (radius - 2), cy + Math.sin(a) * (radius - 2));
      ctx.stroke();
    }

    // Pressed-flora glass plate clamp animation (slides together on press)
    if (pressAnim > 0.01) {
      const closeAmount = Math.sin(pressAnim * Math.PI);
      const halfGap = (1 - closeAmount * 0.88) * radius;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = `rgba(244, 238, 220, ${0.28 * closeAmount})`;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius - halfGap);
      ctx.fillRect(cx - radius, cy + halfGap, radius * 2, radius - halfGap);
      ctx.strokeStyle = `rgba(230, 198, 119, ${0.75 * closeAmount})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy - halfGap);
      ctx.lineTo(cx + radius, cy - halfGap);
      ctx.moveTo(cx - radius, cy + halfGap);
      ctx.lineTo(cx + radius, cy + halfGap);
      ctx.stroke();
      ctx.restore();
    }

    // Left Zoom Vernier Arc Gauge
    const zoomNorm = (cam.zoom - 1) / 2;
    ctx.strokeStyle = 'rgba(201, 162, 85, 0.28)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 16, Math.PI * 0.72, Math.PI * 1.28);
    ctx.stroke();
    ctx.strokeStyle = '#e6c677';
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 16, Math.PI * 1.28 - zoomNorm * (Math.PI * 0.56), Math.PI * 1.28);
    ctx.stroke();

    // Right Knurled Focus Ring Gauge
    const focusNorm = cam.focus / 100;
    ctx.strokeStyle = 'rgba(201, 162, 85, 0.28)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 16, -Math.PI * 0.28, Math.PI * 0.28);
    ctx.stroke();
    ctx.strokeStyle = activeLocked ? '#57c48c' : '#e6c677';
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 16, Math.PI * 0.28 - focusNorm * (Math.PI * 0.56), Math.PI * 0.28);
    ctx.stroke();

    // Top Azimuth / Pan Degree Readout Pill (clean 0°–359° wrap)
    const rawAzimuth = Math.round(((cam.x - 180) / (WORLD_W - 360)) * 360);
    const azimuth = ((rawAzimuth % 360) + 360) % 360;
    ctx.fillStyle = 'rgba(18, 30, 25, 0.85)';
    ctx.strokeStyle = 'rgba(201, 162, 85, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(cx - 28, cy - radius - 26, 56, 18, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e6c677';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${azimuth}°`, cx, cy - radius - 17);

    // Center reticle
    const retColor = activeLocked ? '#57c48c' : activeSpecimen ? '#e6c677' : 'rgba(230, 198, 119, 0.52)';
    ctx.strokeStyle = retColor;
    ctx.lineWidth = activeLocked ? 2 : 1.3;
    const rSize = 32;

    // Crosshair lines with center gap
    ctx.beginPath();
    ctx.moveTo(cx - rSize - 16, cy);
    ctx.lineTo(cx - 12, cy);
    ctx.moveTo(cx + 12, cy);
    ctx.lineTo(cx + rSize + 16, cy);
    ctx.moveTo(cx, cy - rSize - 16);
    ctx.lineTo(cx, cy - 12);
    ctx.moveTo(cx, cy + 12);
    ctx.lineTo(cx, cy + rSize + 16);
    ctx.stroke();

    // Outer focus ring
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 2);
    ctx.stroke();

    // Focus lock progress arc
    if (activeSpecimen && lockProgress > 0.01) {
      ctx.strokeStyle = activeLocked ? '#57c48c' : '#e6c677';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 49, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lockProgress);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Main simulation loop
  function tick(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const time = now * 0.001;

    // Keyboard panning / zoom / focus with smooth rotational inertia
    if (started && journalDrawer.classList.contains('hidden')) {
      const maxSpeed = 460 / cam.zoom;
      let inputX = 0;
      let inputY = 0;
      if (keys.has('w') || keys.has('arrowup')) inputY -= 1;
      if (keys.has('s') || keys.has('arrowdown')) inputY += 1;
      if (keys.has('a') || keys.has('arrowleft')) inputX -= 1;
      if (keys.has('d') || keys.has('arrowright')) inputX += 1;

      const accel = 1 - Math.exp(-9 * dt);
      cam.vx += (inputX * maxSpeed - cam.vx) * accel;
      cam.vy += (inputY * maxSpeed - cam.vy) * accel;
      if (Math.abs(cam.vx) > 0.5) cam.targetX += cam.vx * dt;
      if (Math.abs(cam.vy) > 0.5) cam.targetY += cam.vy * dt;
      if (keys.has('z')) {
        cam.targetZoom = Math.min(3, cam.targetZoom + 1.1 * dt);
        zoomSlider.value = cam.targetZoom.toFixed(2);
      }
      if (keys.has('x')) {
        cam.targetZoom = Math.max(1, cam.targetZoom - 1.1 * dt);
        zoomSlider.value = cam.targetZoom.toFixed(2);
      }
      if (keys.has('q')) {
        cam.targetFocus = Math.max(0, cam.targetFocus - 48 * dt);
        focusSlider.value = String(Math.round(cam.targetFocus));
      }
      if (keys.has('e')) {
        cam.targetFocus = Math.min(100, cam.targetFocus + 48 * dt);
        focusSlider.value = String(Math.round(cam.targetFocus));
      }

      // Smooth edge-of-lens mouse steering to rotate/adjust periscope direction
      if (mouseActive && !isDragging) {
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        const dx = mouseX - cx;
        const dy = mouseY - cy;
        const dist = Math.hypot(dx, dy);
        const radius = Math.min(window.innerWidth, window.innerHeight) * 0.44;
        const deadzone = radius * 0.38;
        if (dist > deadzone && dist < radius * 1.15) {
          const strength = Math.min(1, (dist - deadzone) / (radius * 0.62));
          const steerSpeed = (300 / cam.zoom) * strength;
          cam.targetX += (dx / dist) * steerSpeed * dt;
          cam.targetY += (dy / dist) * steerSpeed * dt;
        }
      }
    }

    // Clamp camera to world bounds
    cam.targetX = Math.max(180, Math.min(WORLD_W - 180, cam.targetX));
    cam.targetY = Math.max(160, Math.min(WORLD_H - 160, cam.targetY));

    // Smooth optical damping
    const damp = 1 - Math.exp(-10 * dt);
    cam.x += (cam.targetX - cam.x) * damp;
    cam.y += (cam.targetY - cam.y) * damp;
    cam.zoom += (cam.targetZoom - cam.zoom) * damp;
    cam.focus += (cam.targetFocus - cam.focus) * damp;

    zoomValEl.textContent = `${cam.zoom.toFixed(1)}×`;
    focusValEl.textContent = `${Math.round(cam.focus)}%`;

    // Live HUD telemetry: crystal stability & contamination status
    if (stabilityValEl) {
      const slipCap = currentLevel === 2 ? 48 : 54;
      const stability = Math.max(0, Math.round((1 - Math.abs(payload.beamOffset) / slipCap) * 100));
      stabilityValEl.textContent = `${stability}%`;
      stabilityValEl.style.color = stability > 65 ? '#7be3ac' : stability > 35 ? '#e6c677' : '#f08a73';
    }
    if (sporeValEl) {
      if (sporeIntensity > 0.65) {
        sporeValEl.textContent = 'Spore Alert';
        sporeValEl.style.color = '#f08a73';
      } else if (sporeIntensity > 0.35) {
        sporeValEl.textContent = 'Haze';
        sporeValEl.style.color = '#e6c677';
      } else {
        sporeValEl.textContent = 'Clear';
        sporeValEl.style.color = '#7be3ac';
      }
    }

    // Drifting spore contamination wave (faster & denser in Level 2)
    const sporeRate = currentLevel === 2 ? 0.62 : 0.28;
    const sporeBias = currentLevel === 2 ? 0.34 : 0.15;
    sporeIntensity = Math.max(0, Math.min(1, Math.sin(time * sporeRate - 0.8) * 0.85 + sporeBias));
    const sporeSpeedMul = currentLevel === 2 ? 1.75 : 1;
    spores.forEach((sp) => {
      sp.x += (sp.vx * sporeSpeedMul + Math.sin(time * 0.6 + sp.phase) * 10) * dt;
      sp.y += (sp.vy * sporeSpeedMul + Math.cos(time * 0.5 + sp.phase) * 8) * dt;
      if (sp.x > WORLD_W + sp.r) sp.x = -sp.r;
      if (sp.y < -sp.r) sp.y = WORLD_H + sp.r;
      if (sp.y > WORLD_H + sp.r) sp.y = -sp.r;
    });
    if (sporeIntensity > 0.65 && started && journalDrawer.classList.contains('hidden')) {
      cam.targetFocus = Math.max(0, Math.min(100, cam.targetFocus + Math.sin(time * 1.9) * 6 * dt));
      focusSlider.value = String(Math.round(cam.targetFocus));
    }

    // Ambient motes
    motes.forEach((m) => {
      m.x += (m.vx + Math.sin(time + m.phase) * 8) * dt;
      m.y += (m.vy + Math.cos(time * 0.8 + m.phase) * 5) * dt;
      if (m.x > WORLD_W) m.x -= WORLD_W;
      if (m.y < 0) m.y += WORLD_H;
      if (m.y > WORLD_H) m.y -= WORLD_H;
    });

    // Update burst sparkle & petal particles
    for (let i = bursts.length - 1; i >= 0; i--) {
      const p = bursts[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-2.8 * dt);
      p.vy *= Math.exp(-2.8 * dt);
      p.life -= dt;
      if (p.life <= 0) bursts.splice(i, 1);
    }

    // Update patrolling sentries along predefined waypoint paths (reactive tracking)
    SENTRIES.forEach((s) => {
      const target = s.waypoints[s.wpIndex];
      const dx = target.x - s.x;
      const dy = target.y - s.y;
      const dist = Math.hypot(dx, dy);
      const distToCrystal = Math.hypot(payload.x - s.x, payload.y - s.y);
      const alertRange = currentLevel === 2 ? 230 : 165;
      s.alert = distToCrystal < alertRange && started && gameState === 'playing';
      const moveSpeed = s.alert && currentLevel === 2 ? s.speed * 1.25 : s.speed;

      if (dist < 6) {
        s.wpIndex = (s.wpIndex + 1) % s.waypoints.length;
      } else {
        const vx = (dx / dist) * moveSpeed;
        const vy = (dy / dist) * moveSpeed;
        s.x += vx * dt;
        s.y += vy * dt;
        s.angle = s.alert
          ? Math.atan2(payload.y - s.y, payload.x - s.x)
          : Math.atan2(vy, vx);
      }
    });

    // Butterfly flight
    butterfly.wing += dt * 16;
    butterfly.turnTimer -= dt;
    if (butterfly.turnTimer <= 0) {
      butterfly.turnTimer = 1.8 + Math.random() * 2.2;
      const a = Math.random() * Math.PI * 2;
      butterfly.vx = Math.cos(a) * 46;
      butterfly.vy = Math.sin(a) * 32;
    }
    butterfly.x += butterfly.vx * dt;
    butterfly.y += butterfly.vy * dt;
    if (butterfly.x < 160 || butterfly.x > WORLD_W - 160) butterfly.vx *= -1;
    if (butterfly.y < 160 || butterfly.y > WORLD_H - 160) butterfly.vy *= -1;

    // Update crystal payload position (rides inside the periscope reticle)
    payload.x += (cam.x - payload.x) * Math.min(1, dt * 10);
    payload.y += (cam.y - payload.y) * Math.min(1, dt * 10);
    if (payload.invuln > 0) payload.invuln = Math.max(0, payload.invuln - dt);

    // Active beam rotation controls ([ / ] to counter-tilt and balance the crystal)
    const isL2 = currentLevel === 2;
    if (started && journalDrawer.classList.contains('hidden')) {
      const trimRate = isL2 ? 1.65 : 1.35;
      if (keys.has('[')) payload.beamTrim = Math.max(-0.52, payload.beamTrim - trimRate * dt);
      else if (keys.has(']')) payload.beamTrim = Math.min(0.52, payload.beamTrim + trimRate * dt);
      else payload.beamTrim *= Math.exp((isL2 ? -2.4 : -3.2) * dt);
    }

    // Tilting beam balance physics (tighter & more precise in Level 2)
    const maxInertia = isL2 ? 0.42 : 0.28;
    const inertiaTilt = Math.max(-maxInertia, Math.min(maxInertia, (cam.targetX - cam.x) * (isL2 ? 0.003 : 0.002)));
    const targetTilt = Math.max(-0.54, Math.min(0.54, inertiaTilt + payload.beamTrim));
    payload.beamAngle += (targetTilt - payload.beamAngle) * Math.min(1, dt * (isL2 ? 9.5 : 8));
    payload.beamVel += Math.sin(payload.beamAngle) * (isL2 ? 320 : 260) * dt;
    payload.beamVel *= Math.exp((isL2 ? -2.6 : -3.4) * dt);
    payload.beamOffset += payload.beamVel * dt;
    const slipLimit = isL2 ? 48 : 54;
    if (Math.abs(payload.beamOffset) > slipLimit && started && journalDrawer.classList.contains('hidden')) {
      payload.beamOffset = 0;
      payload.beamVel = 0;
      payload.beamTrim = 0;
      if (payload.invuln <= 0) {
        payload.hits += 1;
        payload.invuln = isL2 ? 1.0 : 1.4;
        dangerFlashAlpha = 0.35;
        playShutterSound(false);
        showToast('Crystal Slipped!', 'Use [ and ] to counter-tilt the beam');
      }
    }

    // Collision detection between crystal payload and dangerous obstacles
    if (started && journalDrawer.classList.contains('hidden') && payload.invuln <= 0) {
      let hazardName = null;

      // 1) Check blocked/dangerous corridors
      for (const cor of CORRIDORS) {
        if (cor.safe) continue;
        const inX = Math.abs(payload.x - cor.x) < 58 + payload.r * 0.5;
        const inY = payload.y > cor.y - 98 && payload.y < cor.y + 170;
        if (inX && inY) {
          hazardName = cor.label;
          break;
        }
      }

      // 2) Check patrolling sentries & their active scanning cones
      if (!hazardName) {
        for (const s of SENTRIES) {
          const dist = Math.hypot(payload.x - s.x, payload.y - s.y);
          if (dist < 16 + payload.r) {
            hazardName = s.name;
            break;
          }
          if (dist < 140) {
            const angToPayload = Math.atan2(payload.y - s.y, payload.x - s.x);
            let diff = Math.abs(angToPayload - s.angle);
            if (diff > Math.PI) diff = Math.PI * 2 - diff;
            if (diff < 0.34) {
              hazardName = `${s.name} Beam`;
              break;
            }
          }
        }
      }

      if (hazardName) {
        payload.hits += 1;
        payload.invuln = 1.6;
        dangerFlashAlpha = 0.42;
        playShutterSound(false);
        showToast('Crystal Collision!', `Avoided ${hazardName} · Hits: ${payload.hits}/${MAX_HITS}`);
        if (payload.hits >= MAX_HITS && gameState === 'playing') {
          showStateOverlay('lost', 'Crystal Shattered', `Hit by ${hazardName}. Try again to keep it intact!`, '✦');
        }
      }
    }

    // Automatic check: crystal transported into an identified safe corridor
    if (!level1Complete && started && gameState === 'playing' && Math.abs(payload.beamOffset) < 42) {
      const delivered = CORRIDORS.find(
        (c) => c.safe && identifiedCorridors.has(c.id) && Math.hypot(payload.x - c.x, payload.y - c.y) < 90
      );
      if (delivered) {
        level1Complete = true;
        playShutterSound(true);
        showStateOverlay(
          'won',
          `Level ${currentLevel} Complete!`,
          `Crystal delivered safely through ${delivered.label}.`,
          '✿'
        );
      }
    }

    // Detect closest specimen to reticle (zoom-aware precision)
    let closest = null;
    let closestDist = 96 / Math.max(0.85, cam.zoom * 0.72);
    SPECIMENS.forEach((sp) => {
      const d = Math.hypot(sp.x - cam.x, sp.y - cam.y);
      if (d < closestDist) {
        closestDist = d;
        closest = sp;
      }
    });

    activeSpecimen = closest;
    if (closest) {
      const depthDiff = Math.abs(cam.focus - closest.depth);
      activeSharpness = Math.max(0, 1 - depthDiff / 36);
      activeLocked = activeSharpness > 0.78 && cam.zoom >= 1.35;
      const targetLock = Math.min(1, activeSharpness * (cam.zoom >= 1.35 ? 1 : 0.65));
      lockProgress += (targetLock - lockProgress) * Math.min(1, dt * 8);

      targetStatusEl.className = `status-dot ${activeLocked ? 'locked' : 'detected'}`;
      targetNameEl.textContent = catalog.has(closest.id)
        ? `${closest.common} (${Math.round(activeSharpness * 100)}% sharp)`
        : activeLocked
          ? `FOCUS LOCKED · Press!`
          : `Specimen · Focus ~${closest.depth}%`;
      captureBtn.classList.toggle('ready', activeLocked);
    } else {
      activeSharpness = 0;
      activeLocked = false;
      lockProgress += (0 - lockProgress) * Math.min(1, dt * 8);
      const nearSafeCorridor = CORRIDORS.find((c) => c.safe && Math.hypot(c.x - cam.x, c.y - cam.y) < 110);
      if (nearSafeCorridor) {
        const isVerified = identifiedCorridors.has(nearSafeCorridor.id);
        targetStatusEl.className = `status-dot ${isVerified ? 'locked' : 'detected'}`;
        targetNameEl.textContent = isVerified
          ? `✓ ${nearSafeCorridor.label}`
          : `${nearSafeCorridor.label} · Verify (Space)`;
      } else {
        targetStatusEl.className = 'status-dot';
        targetNameEl.textContent = 'Scanning Conservatory…';
      }
      captureBtn.classList.remove('ready');
    }

    // Draw frame
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    drawConservatory(w, h, time);

    // Draw specimens with focus blur simulation
    SPECIMENS.forEach((sp) => {
      const depthDiff = Math.abs(cam.focus - sp.depth);
      const blurPx = Math.min(7, depthDiff * 0.14);
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.scale(sp.scale, sp.scale);
      if (blurPx > 0.6) {
        ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
      }
      drawSpecimenArt(ctx, sp.id, time + sp.x * 0.01);
      ctx.restore();

      // Subtle discovery shimmer for uncollected specimens when close
      if (!catalog.has(sp.id) && LAMPS[lampIndex].id === 'moon') {
        const pulse = 0.22 + 0.15 * Math.sin(time * 3 + sp.depth);
        ctx.fillStyle = `rgba(140, 225, 255, ${pulse})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y - 4, 24, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Draw moving glasshouse platforms
    MOVING_PLATFORMS.forEach((mp) => {
      mp.x = mp.baseX + Math.sin(time * mp.speed) * mp.amp;
      ctx.save();
      ctx.translate(mp.x, mp.y);
      ctx.fillStyle = 'rgba(112, 78, 46, 0.85)';
      ctx.strokeStyle = '#e6c677';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-mp.w / 2, -10, mp.w, 20, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Draw rotating optical mirrors & sunbeam reflections
    MIRRORS.forEach((m) => {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.angle);
      // Reflected golden sunbeam
      ctx.fillStyle = 'rgba(255, 232, 150, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, -140);
      ctx.lineTo(14, -140);
      ctx.lineTo(6, 0);
      ctx.lineTo(-6, 0);
      ctx.closePath();
      ctx.fill();
      // Mirror glass & brass frame
      ctx.fillStyle = 'rgba(205, 240, 255, 0.82)';
      ctx.strokeStyle = '#e6c677';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-24, -6, 48, 12, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Draw hidden brass switches
    SWITCHES.forEach((sw) => {
      ctx.save();
      ctx.translate(sw.x, sw.y);
      ctx.fillStyle = '#3b2e1e';
      ctx.strokeStyle = sw.active ? '#7be3ac' : '#c9a255';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = sw.active ? '#7be3ac' : '#a88440';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Draw patrolling sentries & their subtle waypoint paths
    SENTRIES.forEach((s) => {
      // Predefined patrol path
      ctx.save();
      ctx.strokeStyle = 'rgba(230, 198, 119, 0.14)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 10]);
      ctx.beginPath();
      s.waypoints.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      if (s.waypoints.length > 2) ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Sentry body & lantern vision cone
      ctx.save();
      ctx.translate(s.x, s.y + Math.sin(time * 4 + s.x * 0.02) * 3);

      // Scanning light cone
      ctx.save();
      ctx.rotate(s.angle);
      const coneGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, 140);
      coneGrad.addColorStop(0, 'rgba(255, 196, 102, 0.28)');
      coneGrad.addColorStop(1, 'rgba(255, 196, 102, 0)');
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 140, -0.34, 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Brass clockwork automaton chassis
      ctx.fillStyle = '#3b2e1e';
      ctx.strokeStyle = '#e6c677';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing optic eye facing travel direction (brighter coral when alert!)
      const eyeX = Math.cos(s.angle) * 7;
      const eyeY = Math.sin(s.angle) * 7;
      ctx.fillStyle = s.alert ? '#ff6a4d' : '#ffb85c';
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });

    // Draw fragile crystal payload balanced on a tilting brass beam
    ctx.save();
    ctx.translate(payload.x, payload.y + 34);
    ctx.rotate(payload.beamAngle);
    // Brass balance beam
    ctx.fillStyle = '#8f6b2e';
    ctx.strokeStyle = '#e6c677';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-62, -4, 124, 8, 4);
    ctx.fill();
    ctx.stroke();
    // Edge stoppers
    ctx.fillStyle = '#c9a255';
    ctx.fillRect(-62, -10, 4, 12);
    ctx.fillRect(58, -10, 4, 12);
    // Pivot fulcrum
    ctx.fillStyle = '#5c441c';
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(-8, 16);
    ctx.lineTo(8, 16);
    ctx.closePath();
    ctx.fill();

    // Sliding fragile crystal
    const nearEdge = Math.abs(payload.beamOffset) > 36;
    const shieldAlpha = payload.invuln > 0 ? 0.45 + 0.3 * Math.sin(time * 22) : 0.94;
    ctx.translate(payload.beamOffset, -16);
    ctx.globalAlpha = shieldAlpha;
    ctx.fillStyle = payload.invuln > 0 || nearEdge ? '#f08a73' : '#9ee8ff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -payload.r);
    ctx.lineTo(payload.r * 0.72, 0);
    ctx.lineTo(0, payload.r);
    ctx.lineTo(-payload.r * 0.72, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Draw butterfly
    ctx.save();
    ctx.translate(butterfly.x, butterfly.y);
    ctx.rotate(Math.atan2(butterfly.vy, butterfly.vx) + Math.PI / 2);
    const flap = Math.abs(Math.sin(butterfly.wing));
    ctx.fillStyle = 'rgba(248, 245, 232, 0.9)';
    ctx.beginPath();
    ctx.ellipse(-7 * flap, 0, 7 * flap + 2, 10, -0.3, 0, Math.PI * 2);
    ctx.ellipse(7 * flap, 0, 7 * flap + 2, 10, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Draw drifting spore contamination clouds
    if (sporeIntensity > 0.12) {
      spores.forEach((sp) => {
        const g = ctx.createRadialGradient(sp.x, sp.y, sp.r * 0.1, sp.x, sp.y, sp.r);
        g.addColorStop(0, `rgba(168, 178, 92, ${0.18 * sporeIntensity})`);
        g.addColorStop(1, 'rgba(168, 178, 92, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Draw burst sparkles & petals
    bursts.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Draw ambient pollen motes
    const isMoon = LAMPS[lampIndex].id === 'moon';
    motes.forEach((m) => {
      ctx.fillStyle = isMoon && m.glow ? 'rgba(170, 225, 255, 0.65)' : 'rgba(255, 242, 196, 0.35)';
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();

    // Lighting tint + periodic spore haze veil
    ctx.fillStyle = LAMPS[lampIndex].overlay;
    ctx.fillRect(0, 0, w, h);
    if (sporeIntensity > 0.35) {
      ctx.fillStyle = `rgba(116, 128, 68, ${(sporeIntensity - 0.35) * 0.24})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Brass periscope aperture & reticle
    drawPeriscopeBezel(w, h);

    // Shutter flash
    if (flashAlpha > 0.005) {
      ctx.fillStyle = `rgba(252, 248, 232, ${flashAlpha})`;
      ctx.fillRect(0, 0, w, h);
      flashAlpha *= Math.exp(-9 * dt);
    }

    // Danger collision flash
    if (dangerFlashAlpha > 0.005) {
      ctx.fillStyle = `rgba(217, 107, 82, ${dangerFlashAlpha})`;
      ctx.fillRect(0, 0, w, h);
      dangerFlashAlpha *= Math.exp(-6 * dt);
    }

    // Pressed-flora glass plate animation decay
    if (pressAnim > 0) {
      pressAnim = Math.max(0, pressAnim - dt * 2.1);
    }

    requestAnimationFrame(tick);
  }

  // Initialize
  updateCatalogUI();
  requestAnimationFrame(tick);
})();
