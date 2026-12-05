// KOZAK STRIKE: Крізь Епохи (v3 — з ворогами-мутантами з аркуша спрайтів)
// 3D Raycasting FPS (Counter-Strike style tactical shooter)

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const miniCanvas = document.getElementById('minimap');
const miniCtx = miniCanvas.getContext('2d');

// UI Elements
const hud = document.getElementById('hud');
const menuScreen = document.getElementById('menu-screen');
const statusScreen = document.getElementById('status-screen');
const eraDisplay = document.getElementById('era-display');
const enemiesDisplay = document.getElementById('enemies-display');
const scoreDisplay = document.getElementById('score-display');
const hpBar = document.getElementById('hp-bar');
const hpText = document.getElementById('hp-text');
const weaponNameEl = document.getElementById('weapon-name');
const ammoDisplayEl = document.getElementById('ammo-display');
const hitmarker = document.getElementById('hitmarker');
const damageFlash = document.getElementById('damage-flash');

const statusTitle = document.getElementById('status-title');
const statusDesc = document.getElementById('status-desc');
const statusScore = document.getElementById('status-score');
const nextBtn = document.getElementById('next-btn');
const startBtn = document.getElementById('start-btn');

// Sprite & Texture Loader (all files in root directory, no subfolders)
const SPRITE_FILES = [
  'sprite_mutant_rifle.png',
  'sprite_mutant_mg.png',
  'sprite_mutant_sniper.png',
  'sprite_mutant_shield.png',
  'sprite_mutant_rpg.png',
  'sprite_enemy_past.png',
  'sprite_enemy_present.png',
  'sprite_enemy_future.png',
  'sprite_enemy_putin.png',
  'sprite_putin_run_0.png',
  'sprite_putin_run_1.png',
  'sprite_putin_run_2.png',
  'sprite_putin_run_3.png',
  'sprite_putin_run_4.png',
  'sprite_putin_run_5.png',
  'sprite_pistol_past.png',
  'sprite_pistol_hand.png',
  'sprite_pistol_present.png',
  'sprite_pistol_future.png',
  'sprite_saber_past.png',
  'sprite_saber_present.png',
  'sprite_saber_future.png',
  'tex_wall_past.png',
  'tex_wall_present.png',
  'tex_wall_future.png',
  'tex_banner.png'
];

const assets = {};
for (const file of SPRITE_FILES) {
  const img = new Image();
  img.src = file;
  assets[file] = img;
}

// === Генеровані текстури та рука з вишиванкою (тільки для I епохи) ===
function createVillageWallTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');

  // Солом'яна стріха зверху
  g.fillStyle = '#ca8a04';
  g.fillRect(0, 0, 64, 18);
  g.fillStyle = '#a16207';
  for (let x = 0; x < 64; x += 4) {
    g.fillRect(x, 0, 2, 18);
  }
  g.fillStyle = '#713f12';
  g.fillRect(0, 17, 64, 2);

  // Білена глиняна стіна хати
  g.fillStyle = '#f8fafc';
  g.fillRect(0, 19, 64, 33);

  // Вікно з блакитними віконницями
  g.fillStyle = '#0284c7';
  g.fillRect(20, 25, 24, 18);
  g.fillStyle = '#bae6fd';
  g.fillRect(24, 28, 7, 12);
  g.fillRect(33, 28, 7, 12);

  // Призьба знизу
  g.fillStyle = '#9a3412';
  g.fillRect(0, 52, 64, 12);
  return c;
}

function createFenceWallTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');

  g.fillStyle = '#60a5fa';
  g.fillRect(0, 0, 64, 24);

  g.fillStyle = '#78350f';
  g.fillRect(0, 24, 64, 40);
  g.fillStyle = '#92400e';
  for (let y = 26; y < 64; y += 6) {
    g.fillRect(0, y, 64, 3);
  }
  for (let x = 4; x < 64; x += 12) {
    g.fillStyle = '#451a03';
    g.fillRect(x, 22, 3, 42);
  }
  g.fillStyle = '#facc15';
  g.beginPath();
  g.arc(32, 18, 7, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#422006';
  g.beginPath();
  g.arc(32, 18, 3.5, 0, Math.PI * 2);
  g.fill();
  return c;
}

function createVyshyvankaPistolSprite() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');

  // Рукав білої вишиванки
  g.fillStyle = '#f1f5f9';
  g.beginPath();
  g.moveTo(122, 256);
  g.lineTo(136, 178);
  g.lineTo(222, 178);
  g.lineTo(244, 256);
  g.closePath();
  g.fill();

  g.fillStyle = '#cbd5e1';
  g.fillRect(148, 198, 6, 58);
  g.fillRect(198, 198, 6, 58);

  // Манжет із червоно-чорною вишивкою
  g.fillStyle = '#ffffff';
  g.fillRect(134, 172, 90, 20);
  g.strokeStyle = '#94a3b8';
  g.strokeRect(134, 172, 90, 20);

  for (let x = 140; x <= 212; x += 14) {
    g.fillStyle = '#dc2626';
    g.beginPath();
    g.moveTo(x + 5, 175);
    g.lineTo(x + 10, 182);
    g.lineTo(x + 5, 189);
    g.lineTo(x, 182);
    g.closePath();
    g.fill();

    g.fillStyle = '#0f172a';
    g.fillRect(x + 4, 180, 2, 4);
    g.fillRect(x + 3, 181, 4, 2);
  }

  // Кисть руки козака
  g.fillStyle = '#d99b66';
  g.beginPath();
  g.roundRect(142, 134, 66, 40, 12);
  g.fill();
  g.strokeStyle = '#9a6338';
  g.lineWidth = 2;
  g.stroke();

  // Рукоять і ствол кремінного пістоля
  g.fillStyle = '#78350f';
  g.fillRect(156, 118, 34, 26);

  g.fillStyle = '#334155';
  g.fillRect(158, 38, 28, 84);
  g.fillStyle = '#64748b';
  g.fillRect(164, 38, 10, 84);

  g.fillStyle = '#eab308';
  g.fillRect(156, 44, 32, 6);
  g.fillRect(156, 86, 32, 6);
  g.fillRect(186, 96, 12, 16);

  return c;
}

const VILLAGE_HUT_TEX = createVillageWallTexture();
const VILLAGE_FENCE_TEX = createFenceWallTexture();
const VYSHYVANKA_PISTOL_CANVAS = createVyshyvankaPistolSprite();
let wallDecals = [];


// Audio Synthesizer (Web Audio API)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  if (type === 'pistol') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.16);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
    osc.start(now);
    osc.stop(now + 0.16);
  } else if (type === 'laser') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);
    osc.start(now);
    osc.stop(now + 0.14);
  } else if (type === 'saber') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.18);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
    osc.start(now);
    osc.stop(now + 0.18);
  } else if (type === 'hit') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(700, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.08);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    osc.start(now);
    osc.stop(now + 0.08);
  } else if (type === 'reload') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.setValueAtTime(480, now + 0.12);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
    osc.start(now);
    osc.stop(now + 0.25);
  } else if (type === 'hurt') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.linearRampToValueAtTime(70, now + 0.22);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
    osc.start(now);
    osc.stop(now + 0.22);
  }
}

// 3 Eras of Ukraine Configuration with Mutant Soldiers
const ERAS = [{
    name: "I. МИНУЛЕ: ЗАПОРІЗЬКА СІЧ",
    subtitle: "Козак проти мутантів-окупантів на рубежах Січі",
    skyTop: "#1e3a5f",
    skyBottom: "#60a5fa",
    floorTop: "#3f2e21",
    floorBottom: "#261b12",
    wallTex: "tex_wall_past.png",
    useVyshyvankaHand: true,
    wallColors: {
      1: ["#8b5a2b", "#6e4720"],
      2: ["#a16207", "#784905"],
      3: ["#0057b7", "#ffd700"]
    },
    pistolTitle: "КРЕМІННИЙ ПІСТОЛЬ",
    saberTitle: "БУЛАТНА ШАБЛЯ",
    pistolSprite: "sprite_pistol_hand.png",
    saberSprite: "sprite_saber_past.png",
    map: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,2,0,0,0,0,0,0,0,3,1],
      [1,0,0,0,0,0,2,0,0,2,2,0,0,0,0,1],
      [1,0,0,2,0,0,0,0,0,0,0,0,2,0,0,1],
      [1,0,0,2,0,0,0,0,0,0,0,0,2,0,0,1],
      [1,0,0,0,0,1,3,1,0,0,2,0,0,0,0,1],
      [1,0,0,0,0,1,0,1,0,0,2,0,0,2,0,1],
      [1,2,2,0,0,0,0,0,0,0,0,0,0,2,0,1],
      [1,0,0,0,0,0,0,0,0,1,1,0,0,0,0,1],
      [1,0,0,2,2,0,0,0,0,1,0,0,0,2,0,1],
      [1,0,0,0,0,0,2,0,0,0,0,0,0,2,0,1],
      [1,0,0,0,0,0,2,0,0,0,0,2,0,0,0,1],
      [1,3,0,0,2,0,0,0,0,2,0,2,0,0,0,1],
      [1,0,0,0,2,0,0,0,0,2,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    playerStart: { x: 2.5, y: 2.5, dir: 0 },
    enemies: [
      { x: 8.5, y: 2.5, hp: 60, speed: 1.5, damage: 10, sprite: "sprite_mutant_rifle.png" },
      { x: 13.5, y: 3.5, hp: 70, speed: 1.4, damage: 12, sprite: "sprite_mutant_shield.png" },
      { x: 6.5, y: 6.5, hp: 65, speed: 1.6, damage: 12, sprite: "sprite_mutant_rifle.png" },
      { x: 12.5, y: 8.5, hp: 60, speed: 1.5, damage: 14, sprite: "sprite_mutant_sniper.png" },
      { x: 4.5, y: 11.5, hp: 75, speed: 1.4, damage: 12, sprite: "sprite_mutant_mg.png" },
      { x: 13.5, y: 13.5, hp: 90, speed: 1.5, damage: 16, sprite: "sprite_mutant_rpg.png" },
      { x: 7.5, y: 9.5, hp: 130, speed: 1.9, damage: 18, sprite: "sprite_enemy_putin.png", animFrames: ["sprite_putin_run_0.png", "sprite_putin_run_1.png", "sprite_putin_run_2.png", "sprite_putin_run_3.png", "sprite_putin_run_4.png", "sprite_putin_run_5.png"], animFps: 10 },
      { x: 10.5, y: 10.5, hp: 140, speed: 2.0, damage: 20, sprite: "sprite_enemy_putin.png", animFrames: ["sprite_putin_run_0.png", "sprite_putin_run_1.png", "sprite_putin_run_2.png", "sprite_putin_run_3.png", "sprite_putin_run_4.png", "sprite_putin_run_5.png"], animFps: 10 }
    ]
  },
  {
    name: "I-Б. КОЗАЦЬКЕ УКРАЇНСЬКЕ СЕЛО",
    subtitle: "Оборона рідного села, білених хат та тинів від загарбників",
    skyTop: "#0284c7",
    skyBottom: "#bae6fd",
    floorTop: "#4d7c0f",
    floorBottom: "#365314",
    wallTex: "village_hut",
    altWallTex: "village_fence",
    useVyshyvankaHand: false,
    wallColors: {
      1: ["#f8fafc", "#e2e8f0"],
      2: ["#92400e", "#78350f"],
      3: ["#0057b7", "#ffd700"]
    },
    pistolTitle: "КОЗАЦЬКИЙ САМОПАЛ",
    saberTitle: "ШАБЛЯ-КРИЛАТКА",
    pistolSprite: "sprite_pistol_present.png",
    saberSprite: "sprite_saber_past.png",
    map: [
      [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
      [2,0,0,0,0,0,0,0,0,0,0,0,0,0,3,2],
      [2,0,1,1,0,0,2,2,0,0,1,1,0,0,0,2],
      [2,0,1,1,0,0,0,0,0,0,1,1,0,0,0,2],
      [2,0,0,0,0,0,0,0,0,0,0,0,0,2,0,2],
      [2,0,0,2,0,0,1,3,1,0,0,0,0,2,0,2],
      [2,0,0,2,0,0,1,0,1,0,0,2,0,0,0,2],
      [2,0,0,0,0,0,0,0,0,0,0,2,0,0,0,2],
      [2,0,1,1,0,0,0,2,2,0,0,0,0,1,1,2],
      [2,0,1,1,0,0,0,0,0,0,0,0,0,1,1,2],
      [2,0,0,0,0,2,0,0,0,0,2,0,0,0,0,2],
      [2,0,0,0,0,2,0,0,1,1,2,0,0,0,0,2],
      [2,3,0,0,0,0,0,0,1,1,0,0,0,2,0,2],
      [2,0,0,2,2,0,0,0,0,0,0,0,0,2,0,2],
      [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
      [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2]
    ],
    playerStart: { x: 1.8, y: 1.8, dir: 0.3 },
    enemies: [
      { x: 8.5, y: 2.0, hp: 65, speed: 1.5, damage: 10, sprite: "sprite_mutant_rifle.png" },
      { x: 13.5, y: 4.5, hp: 75, speed: 1.5, damage: 12, sprite: "sprite_mutant_shield.png" },
      { x: 7.5, y: 6.5, hp: 70, speed: 1.6, damage: 12, sprite: "sprite_mutant_sniper.png" },
      { x: 4.5, y: 10.5, hp: 80, speed: 1.5, damage: 13, sprite: "sprite_mutant_mg.png" },
      { x: 12.5, y: 10.5, hp: 75, speed: 1.6, damage: 12, sprite: "sprite_mutant_rifle.png" },
      { x: 13.5, y: 13.5, hp: 95, speed: 1.6, damage: 16, sprite: "sprite_mutant_rpg.png" },
      { x: 9.5, y: 4.5, hp: 135, speed: 2.0, damage: 18, sprite: "sprite_enemy_putin.png", animFrames: ["sprite_putin_run_0.png", "sprite_putin_run_1.png", "sprite_putin_run_2.png", "sprite_putin_run_3.png", "sprite_putin_run_4.png", "sprite_putin_run_5.png"], animFps: 10 },
      { x: 7.5, y: 10.5, hp: 145, speed: 2.0, damage: 20, sprite: "sprite_enemy_putin.png", animFrames: ["sprite_putin_run_0.png", "sprite_putin_run_1.png", "sprite_putin_run_2.png", "sprite_putin_run_3.png", "sprite_putin_run_4.png", "sprite_putin_run_5.png"], animFps: 10 }
    ]
  },
  {
    name: "II. СЬОГОДЕННЯ: ФОРТЕЦЯ",
    subtitle: "Зачистка укріплень сучасної України від мутантів-штурмовиків",
    skyTop: "#1f2937",
    skyBottom: "#64748b",
    floorTop: "#334155",
    floorBottom: "#1e293b",
    wallTex: "tex_wall_present.png",
    wallColors: {
      1: ["#475569", "#334155"],
      2: ["#64748b", "#475569"],
      3: ["#0057b7", "#ffd700"]
    },
    pistolTitle: "ТАКТИЧНИЙ ПІСТОЛЬ ФОРТ",
    saberTitle: "ТАКТИЧНА ШАБЛЯ-КЛИНОК",
    pistolSprite: "sprite_pistol_present.png",
    saberSprite: "sprite_saber_present.png",
    map: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,2,0,0,0,0,0,2,0,0,0,0,1],
      [1,0,0,0,2,0,0,0,0,0,2,0,0,3,0,1],
      [1,0,0,0,0,0,1,1,0,0,0,0,0,0,0,1],
      [1,2,2,0,0,0,1,3,0,0,0,2,2,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,1,0,0,0,0,0,1,1,0,0,2,0,1],
      [1,0,0,1,0,0,2,2,0,1,0,0,0,2,0,1],
      [1,0,0,0,0,0,2,0,0,0,0,0,0,0,0,1],
      [1,0,2,0,0,0,0,0,0,0,2,2,0,0,0,1],
      [1,0,2,0,0,1,0,0,0,0,0,0,0,1,0,1],
      [1,0,0,0,0,1,0,0,2,0,0,0,0,1,0,1],
      [1,0,0,2,0,0,0,0,2,0,0,2,0,0,0,1],
      [1,0,0,2,0,0,0,0,0,0,0,2,0,0,3,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    playerStart: { x: 1.8, y: 1.8, dir: 0.4 },
    enemies: [
      { x: 7.5, y: 2.5, hp: 75, speed: 1.7, damage: 12, sprite: "sprite_mutant_rifle.png" },
      { x: 13.5, y: 2.5, hp: 85, speed: 1.6, damage: 14, sprite: "sprite_mutant_mg.png" },
      { x: 4.5, y: 6.5, hp: 95, speed: 1.5, damage: 13, sprite: "sprite_mutant_shield.png" },
      { x: 11.5, y: 7.5, hp: 75, speed: 1.8, damage: 15, sprite: "sprite_mutant_sniper.png" },
      { x: 3.5, y: 12.5, hp: 90, speed: 1.7, damage: 16, sprite: "sprite_mutant_rpg.png" },
      { x: 12.5, y: 11.5, hp: 100, speed: 1.6, damage: 14, sprite: "sprite_mutant_mg.png" },
      { x: 9.5, y: 4.5, hp: 140, speed: 2.1, damage: 20, sprite: "sprite_enemy_putin.png", animFrames: ["sprite_putin_run_0.png", "sprite_putin_run_1.png", "sprite_putin_run_2.png", "sprite_putin_run_3.png", "sprite_putin_run_4.png", "sprite_putin_run_5.png"], animFps: 10 },
      { x: 13.5, y: 13.5, hp: 160, speed: 2.0, damage: 22, sprite: "sprite_enemy_putin.png", animFrames: ["sprite_putin_run_0.png", "sprite_putin_run_1.png", "sprite_putin_run_2.png", "sprite_putin_run_3.png", "sprite_putin_run_4.png", "sprite_putin_run_5.png"], animFps: 10 }
    ]
  },
  {
    name: "III. МАЙБУТНЄ: КІБЕР-КИЇВ 2099",
    subtitle: "Оборона Кібер-Києва від мутантів-штурмовиків усіх класів",
    skyTop: "#090d16",
    skyBottom: "#1e1b4b",
    floorTop: "#0f172a",
    floorBottom: "#020617",
    wallTex: "tex_wall_future.png",
    wallColors: {
      1: ["#1d4ed8", "#1e3a8a"],
      2: ["#0284c7", "#0369a1"],
      3: ["#0057b7", "#ffd700"]
    },
    pistolTitle: "ПЛАЗМО-ПІСТОЛЬ «СІЧ-99»",
    saberTitle: "ЕНЕРГО-ШАБЛЯ «БЛИСКАВКА»",
    pistolSprite: "sprite_pistol_future.png",
    saberSprite: "sprite_saber_future.png",
    map: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,2,0,0,0,0,2,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,3,0,1],
      [1,0,2,2,0,0,0,1,1,0,0,0,2,2,0,1],
      [1,0,2,0,0,0,0,1,1,0,0,0,0,2,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,1,3,1,0,0,0,0,1,3,1,0,0,1],
      [1,0,0,1,0,1,0,0,0,0,1,0,1,0,0,1],
      [1,0,0,0,0,0,0,2,2,0,0,0,0,0,0,1],
      [1,0,2,0,0,0,0,2,2,0,0,0,0,2,0,1],
      [1,0,2,0,0,1,0,0,0,0,1,0,0,2,0,1],
      [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
      [1,0,0,2,0,0,0,0,0,0,0,0,2,0,0,1],
      [1,0,0,2,0,0,0,3,3,0,0,0,2,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    playerStart: { x: 2.0, y: 2.0, dir: 0.7 },
    enemies: [
      { x: 8.5, y: 2.0, hp: 90, speed: 1.9, damage: 14, sprite: "sprite_mutant_rifle.png" },
      { x: 13.5, y: 2.5, hp: 100, speed: 1.8, damage: 16, sprite: "sprite_mutant_sniper.png" },
      { x: 4.5, y: 7.5, hp: 115, speed: 1.7, damage: 15, sprite: "sprite_mutant_shield.png" },
      { x: 11.5, y: 7.5, hp: 105, speed: 1.8, damage: 16, sprite: "sprite_mutant_mg.png" },
      { x: 3.5, y: 13.0, hp: 110, speed: 1.9, damage: 18, sprite: "sprite_mutant_rpg.png" },
      { x: 12.5, y: 13.0, hp: 115, speed: 1.8, damage: 16, sprite: "sprite_mutant_shield.png" },
      { x: 8.0, y: 11.5, hp: 125, speed: 1.9, damage: 18, sprite: "sprite_mutant_mg.png" },
      { x: 14.0, y: 14.0, hp: 150, speed: 2.0, damage: 22, sprite: "sprite_mutant_rpg.png" },
      { x: 10.5, y: 4.5, hp: 160, speed: 2.2, damage: 22, sprite: "sprite_enemy_putin.png", animFrames: ["sprite_putin_run_0.png", "sprite_putin_run_1.png", "sprite_putin_run_2.png", "sprite_putin_run_3.png", "sprite_putin_run_4.png", "sprite_putin_run_5.png"], animFps: 10 },
      { x: 7.5, y: 6.5, hp: 180, speed: 2.3, damage: 24, sprite: "sprite_enemy_putin.png", animFrames: ["sprite_putin_run_0.png", "sprite_putin_run_1.png", "sprite_putin_run_2.png", "sprite_putin_run_3.png", "sprite_putin_run_4.png", "sprite_putin_run_5.png"], animFps: 10 }
    ]
  }
];

// Game State
let currentEraIdx = 0;
let gameState = 'menu';
let score = 0;
let lastTime = 0;

// Player State
const player = {
  x: 2.5,
  y: 2.5,
  dir: 0,
  fov: Math.PI / 3,
  hp: 100,
  maxHp: 100,
  moveSpeed: 3.6,
  rotSpeed: 2.4,
  weapon: 'pistol',
  ammo: 7,
  maxAmmo: 7,
  reloading: false,
  reloadTimer: 0,
  attackCooldown: 0,
  attackAnim: 0,
  bobTimer: 0
};

let currentMap = [];
let enemies = [];
const keys = {};

// Input Listeners
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (gameState !== 'playing') return;

  if (e.code === 'Digit1') switchWeapon('pistol');
  if (e.code === 'Digit2') switchWeapon('saber');
  if (e.code === 'KeyQ') switchWeapon(player.weapon === 'pistol' ? 'saber' : 'pistol');
  if (e.code === 'KeyR') reloadPistol();
  if (e.code === 'Space') triggerAttack();
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

canvas.addEventListener('click', () => {
  if (gameState === 'playing') {
    if (document.pointerLockElement !== canvas) {
      canvas.requestPointerLock();
    } else {
      triggerAttack();
    }
  }
});

window.addEventListener('mousemove', (e) => {
  if (gameState === 'playing' && document.pointerLockElement === canvas) {
    player.dir += e.movementX * 0.0028;
  }
});

startBtn.addEventListener('click', () => {
  score = 0;
  currentEraIdx = 0;
  loadEra(0);
  startPlaying();
});

nextBtn.addEventListener('click', () => {
  if (gameState === 'transition') {
    currentEraIdx++;
    loadEra(currentEraIdx);
    startPlaying();
  } else {
    score = 0;
    currentEraIdx = 0;
    loadEra(0);
    startPlaying();
  }
});

function startPlaying() {
  gameState = 'playing';
  menuScreen.classList.add('hidden');
  statusScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  canvas.requestPointerLock();
  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

function loadEra(idx) {
  const era = ERAS[idx];
  currentMap = era.map.map(row => [...row]);
  player.x = era.playerStart.x;
  player.y = era.playerStart.y;
  player.dir = era.playerStart.dir;
  player.hp = 100;
  player.ammo = player.maxAmmo;
  player.reloading = false;
  player.attackAnim = 0;
  wallDecals = [];
  enemies = era.enemies.map(e => ({
    ...e,
    maxHp: e.hp,
    alive: true,
    hitFlash: 0,
    attackTimer: Math.random() * 1.5
  }));
  updateHUD();
}

function switchWeapon(w) {
  if (player.weapon === w) return;
  player.weapon = w;
  player.attackAnim = 0;
  updateHUD();
}

function reloadPistol() {
  if (player.weapon !== 'pistol' || player.reloading || player.ammo === player.maxAmmo) return;
  player.reloading = true;
  player.reloadTimer = 1.1;
  playSound('reload');
  updateHUD();
}

function triggerAttack() {
  if (player.attackCooldown > 0 || player.reloading) return;

  if (player.weapon === 'pistol') {
    if (player.ammo <= 0) {
      reloadPistol();
      return;
    }
    player.ammo--;
    player.attackCooldown = 0.32;
    player.attackAnim = 1.0;
    playSound(currentEraIdx === 3 ? 'laser' : 'pistol');
    fireHitscan(14.0, 40, 0.08);
    if (player.ammo === 0) {
      setTimeout(() => { if (gameState === 'playing') reloadPistol(); }, 250);
    }
  } else {
    player.attackCooldown = 0.38;
    player.attackAnim = 1.0;
    playSound('saber');
    fireHitscan(2.4, 75, 0.35);
  }
  updateHUD();
}

function fireHitscan(maxRange, damage, angleTolerance) {
  let bestEnemy = null;
  let bestDist = maxRange;

  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    const dx = enemy.x - player.x;
    const dy = enemy.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > bestDist) continue;

    let angleToEnemy = Math.atan2(dy, dx) - player.dir;
    while (angleToEnemy > Math.PI) angleToEnemy -= 2 * Math.PI;
    while (angleToEnemy < -Math.PI) angleToEnemy += 2 * Math.PI;

    if (Math.abs(angleToEnemy) <= angleTolerance) {
      if (!hasWallBetween(player.x, player.y, enemy.x, enemy.y)) {
        bestDist = dist;
        bestEnemy = enemy;
      }
    }
  }

  if (bestEnemy) {
    bestEnemy.hp -= damage;
    bestEnemy.hitFlash = 0.18;
    playSound('hit');
    showHitmarker();
    score += 25;

    if (bestEnemy.hp <= 0) {
      bestEnemy.alive = false;
      score += 100;
      checkEraClear();
    }
    updateHUD();
  } else if (player.weapon === 'pistol') {
    spawnWallBulletHole();
  }
}

function spawnWallBulletHole() {
  const rayDirX = Math.cos(player.dir);
  const rayDirY = Math.sin(player.dir);
  let mapX = Math.floor(player.x);
  let mapY = Math.floor(player.y);
  const deltaDistX = Math.abs(1 / (rayDirX || 0.00001));
  const deltaDistY = Math.abs(1 / (rayDirY || 0.00001));

  let stepX, sideDistX, stepY, sideDistY;
  if (rayDirX < 0) { stepX = -1; sideDistX = (player.x - mapX) * deltaDistX; }
  else { stepX = 1; sideDistX = (mapX + 1.0 - player.x) * deltaDistX; }
  if (rayDirY < 0) { stepY = -1; sideDistY = (player.y - mapY) * deltaDistY; }
  else { stepY = 1; sideDistY = (mapY + 1.0 - player.y) * deltaDistY; }

  let hit = 0;
  let side = 0;
  let steps = 0;
  while (hit === 0 && steps < 40) {
    steps++;
    if (sideDistX < sideDistY) { sideDistX += deltaDistX; mapX += stepX; side = 0; }
    else { sideDistY += deltaDistY; mapY += stepY; side = 1; }
    if (currentMap[mapY] && currentMap[mapY][mapX] > 0) {
      hit = currentMap[mapY][mapX];
    }
  }

  if (hit > 0) {
    const perpWallDist = side === 0 ? (sideDistX - deltaDistX) : (sideDistY - deltaDistY);
    let wallX = side === 0 ? player.y + perpWallDist * rayDirY : player.x + perpWallDist * rayDirX;
    wallX -= Math.floor(wallX);

    wallDecals.push({
      mapX,
      mapY,
      side,
      wallX,
      offsetY: (Math.random() - 0.5) * 0.06,
      spark: 0.25
    });
    if (wallDecals.length > 60) wallDecals.shift();
  }
}

function showHitmarker() {
  hitmarker.classList.remove('hidden');
  clearTimeout(hitmarker._t);
  hitmarker._t = setTimeout(() => hitmarker.classList.add('hidden'), 120);
}

function hasWallBetween(x1, y1, x2, y2) {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const steps = Math.ceil(dist * 8);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const cx = Math.floor(x1 + (x2 - x1) * t);
    const cy = Math.floor(y1 + (y2 - y1) * t);
    if (currentMap[cy] && currentMap[cy][cx] > 0) return true;
  }
  return false;
}

function checkEraClear() {
  const aliveCount = enemies.filter(e => e.alive).length;
  if (aliveCount === 0) {
    document.exitPointerLock();
    hud.classList.add('hidden');
    statusScreen.classList.remove('hidden');

    if (currentEraIdx < ERAS.length - 1) {
      gameState = 'transition';
      statusTitle.textContent = `${ERAS[currentEraIdx].name} — ЗАЧИЩЕНО!`;
      statusDesc.textContent = `Наступна епоха: ${ERAS[currentEraIdx + 1].name}`;
      statusScore.textContent = `Поточний рахунок: ${score}`;
      nextBtn.textContent = "ПЕРЕЙТИ В НАСТУПНУ ЕПОХУ";
    } else {
      gameState = 'victory';
      statusTitle.textContent = "ПЕРЕМОГА УКРАЇНИ КРІЗЬ ВІКИ!";
      statusDesc.textContent = "Козак захистив минуле, сьогодення та майбутнє рідної землі!";
      statusScore.textContent = `Фінальний рахунок: ${score}`;
      nextBtn.textContent = "ЗІГРАТИ ЩЕ РАЗ";
    }
  }
}

function triggerGameOver() {
  gameState = 'gameover';
  document.exitPointerLock();
  hud.classList.add('hidden');
  statusScreen.classList.remove('hidden');
  statusTitle.textContent = "КОЗАК ПОЛІГ У БОЮ";
  statusDesc.textContent = `Епоха: ${ERAS[currentEraIdx].name}`;
  statusScore.textContent = `Набрано очок: ${score}`;
  nextBtn.textContent = "СПРОБУВАТИ ЗНОВУ";
}

function updateHUD() {
  const era = ERAS[currentEraIdx];
  eraDisplay.textContent = era.name;
  const alive = enemies.filter(e => e.alive).length;
  enemiesDisplay.textContent = `${alive} / ${enemies.length}`;
  scoreDisplay.textContent = score;

  const hpPct = Math.max(0, (player.hp / player.maxHp) * 100);
  hpBar.style.width = `${hpPct}%`;
  hpText.textContent = Math.max(0, Math.ceil(player.hp));

  if (player.weapon === 'pistol') {
    weaponNameEl.textContent = era.pistolTitle;
    ammoDisplayEl.textContent = player.reloading ? "ПЕРЕЗАРЯДКА..." : `${player.ammo} / ${player.maxAmmo}`;
  } else {
    weaponNameEl.textContent = era.saberTitle;
    ammoDisplayEl.textContent = "∞ БЛИЖНІЙ БІЙ";
  }
}

// Update Loop
function update(dt) {
  if (player.attackCooldown > 0) player.attackCooldown = Math.max(0, player.attackCooldown - dt);
  if (player.attackAnim > 0) player.attackAnim = Math.max(0, player.attackAnim - dt * 4.5);

  if (player.reloading) {
    player.reloadTimer -= dt;
    if (player.reloadTimer <= 0) {
      player.reloading = false;
      player.ammo = player.maxAmmo;
      updateHUD();
    }
  }

  if (keys['ArrowLeft']) player.dir -= player.rotSpeed * dt;
  if (keys['ArrowRight']) player.dir += player.rotSpeed * dt;

  let moveX = 0;
  let moveY = 0;
  const cos = Math.cos(player.dir);
  const sin = Math.sin(player.dir);

  if (keys['KeyW'] || keys['ArrowUp']) { moveX += cos; moveY += sin; }
  if (keys['KeyS'] || keys['ArrowDown']) { moveX -= cos; moveY -= sin; }
  if (keys['KeyA']) { moveX += sin; moveY -= cos; }
  if (keys['KeyD']) { moveX -= sin; moveY += cos; }

  const moveLen = Math.hypot(moveX, moveY);
  if (moveLen > 0) {
    moveX = (moveX / moveLen) * player.moveSpeed * dt;
    moveY = (moveY / moveLen) * player.moveSpeed * dt;
    player.bobTimer += dt * 10;

    const pad = 0.25;
    if (currentMap[Math.floor(player.y)][Math.floor(player.x + moveX + Math.sign(moveX) * pad)] === 0) {
      player.x += moveX;
    }
    if (currentMap[Math.floor(player.y + moveY + Math.sign(moveY) * pad)][Math.floor(player.x)] === 0) {
      player.y += moveY;
    }
  } else {
    player.bobTimer = 0;
  }

  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    if (enemy.hitFlash > 0) enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
    if (enemy.animFrames && enemy.animFrames.length > 0) {
      enemy.animTimer = (enemy.animTimer || 0) + dt * (enemy.animFps || 10);
      enemy.animFrameIdx = Math.floor(enemy.animTimer) % enemy.animFrames.length;
    }

    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const dist = Math.hypot(dx, dy);

    const canSee = dist < 11 && !hasWallBetween(enemy.x, enemy.y, player.x, player.y);

    if (canSee) {
      if (dist > 1.4) {
        const vx = (dx / dist) * enemy.speed * dt;
        const vy = (dy / dist) * enemy.speed * dt;
        const pad = 0.25;
        if (currentMap[Math.floor(enemy.y)][Math.floor(enemy.x + vx + Math.sign(vx) * pad)] === 0) {
          enemy.x += vx;
        }
        if (currentMap[Math.floor(enemy.y + vy + Math.sign(vy) * pad)][Math.floor(enemy.x)] === 0) {
          enemy.y += vy;
        }
      }

      enemy.attackTimer -= dt;
      if (enemy.attackTimer <= 0 && dist < 9.5) {
        enemy.attackTimer = 1.4 + Math.random() * 0.8;
        player.hp -= enemy.damage;
        playSound('hurt');
        damageFlash.style.opacity = '1';
        setTimeout(() => { damageFlash.style.opacity = '0'; }, 150);
        updateHUD();
        if (player.hp <= 0) {
          triggerGameOver();
          return;
        }
      }
    }
  }
}

// Rendering (Textured 3D Raycaster + Mutant PNG Sprites + Cossack First-Person Weapons + Minimap)
function render() {
  const era = ERAS[currentEraIdx];
  const W = canvas.width;
  const H = canvas.height;

  // Sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H / 2);
  skyGrad.addColorStop(0, era.skyTop);
  skyGrad.addColorStop(1, era.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H / 2);

  // Floor
  const floorGrad = ctx.createLinearGradient(0, H / 2, 0, H);
  floorGrad.addColorStop(0, era.floorBottom);
  floorGrad.addColorStop(1, era.floorTop);
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, H / 2, W, H / 2);

  const zBuffer = new Array(W);
  const numRays = W / 2;
  const stripWidth = W / numRays;

  const mainWallImg = era.wallTex === 'village_hut' ? VILLAGE_HUT_TEX : assets[era.wallTex];
  const altWallImg = era.altWallTex === 'village_fence' ? VILLAGE_FENCE_TEX : mainWallImg;
  const bannerImg = assets['tex_banner.png'];

  for (let i = 0; i < numRays; i++) {
    const rayAngle = (player.dir - player.fov / 2) + (i / numRays) * player.fov;
    const rayDirX = Math.cos(rayAngle);
    const rayDirY = Math.sin(rayAngle);

    let mapX = Math.floor(player.x);
    let mapY = Math.floor(player.y);

    const deltaDistX = Math.abs(1 / (rayDirX || 0.00001));
    const deltaDistY = Math.abs(1 / (rayDirY || 0.00001));

    let stepX, sideDistX;
    let stepY, sideDistY;

    if (rayDirX < 0) {
      stepX = -1;
      sideDistX = (player.x - mapX) * deltaDistX;
    } else {
      stepX = 1;
      sideDistX = (mapX + 1.0 - player.x) * deltaDistX;
    }

    if (rayDirY < 0) {
      stepY = -1;
      sideDistY = (player.y - mapY) * deltaDistY;
    } else {
      stepY = 1;
      sideDistY = (mapY + 1.0 - player.y) * deltaDistY;
    }

    let hit = 0;
    let side = 0;

    while (hit === 0) {
      if (sideDistX < sideDistY) {
        sideDistX += deltaDistX;
        mapX += stepX;
        side = 0;
      } else {
        sideDistY += deltaDistY;
        mapY += stepY;
        side = 1;
      }
      if (currentMap[mapY] && currentMap[mapY][mapX] > 0) {
        hit = currentMap[mapY][mapX];
      }
    }

    const perpWallDist = side === 0
      ? (sideDistX - deltaDistX)
      : (sideDistY - deltaDistY);

    let wallX = side === 0
      ? player.y + perpWallDist * rayDirY
      : player.x + perpWallDist * rayDirX;
    wallX -= Math.floor(wallX);

    const correctedDist = perpWallDist * Math.cos(rayAngle - player.dir);
    zBuffer[i] = correctedDist;

    const lineHeight = Math.floor(H / (correctedDist || 0.01));
    const drawStart = Math.floor(-lineHeight / 2 + H / 2);

    const texImg = hit === 3 ? bannerImg : (hit === 2 && era.altWallTex ? altWallImg : mainWallImg);
    if (texImg && texImg.complete && texImg.naturalWidth > 0) {
      const texX = Math.floor(wallX * texImg.naturalWidth);
      ctx.drawImage(
        texImg,
        texX, 0, 1, texImg.naturalHeight,
        i * stripWidth, drawStart, stripWidth + 0.5, lineHeight
      );
    } else {
      const colors = era.wallColors[hit] || era.wallColors[1];
      ctx.fillStyle = side === 1 ? colors[1] : colors[0];
      ctx.fillRect(i * stripWidth, drawStart, stripWidth + 1, lineHeight);
    }

    const sideDark = side === 1 ? 0.18 : 0;
    const fog = Math.min(0.82, correctedDist / 16 + sideDark);
    ctx.fillStyle = `rgba(0, 0, 0, ${fog})`;
    ctx.fillRect(i * stripWidth, drawStart, stripWidth + 1, lineHeight);
  }

  // Рендер слідів від куль на стінах
  for (const decal of wallDecals) {
    if (decal.spark > 0) decal.spark = Math.max(0, decal.spark - 0.016);
    const wx = decal.side === 0
      ? (decal.mapX + (player.x > decal.mapX ? 1 : 0))
      : (decal.mapX + decal.wallX);
    const wy = decal.side === 1
      ? (decal.mapY + (player.y > decal.mapY ? 1 : 0))
      : (decal.mapY + decal.wallX);

    const dx = wx - player.x;
    const dy = wy - player.y;
    const dist = Math.hypot(dx, dy);
    let angle = Math.atan2(dy, dx) - player.dir;
    while (angle > Math.PI) angle -= 2 * Math.PI;
    while (angle < -Math.PI) angle += 2 * Math.PI;

    if (Math.abs(angle) < player.fov * 0.65) {
      const perpDist = dist * Math.cos(angle);
      if (perpDist > 0.2) {
        const screenX = (0.5 + angle / player.fov) * W;
        const stripIdx = Math.floor(screenX / stripWidth);
        if (stripIdx >= 0 && stripIdx < numRays && perpDist <= zBuffer[stripIdx] + 0.15) {
          const lineH = H / perpDist;
          const holeY = H / 2 + lineH * decal.offsetY;
          const radius = Math.max(2, Math.min(12, lineH * 0.022));

          ctx.save();
          ctx.fillStyle = 'rgba(30, 27, 24, 0.55)';
          ctx.beginPath();
          ctx.arc(screenX, holeY, radius * 1.6, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#09090b';
          ctx.beginPath();
          ctx.arc(screenX, holeY, radius, 0, Math.PI * 2);
          ctx.fill();

          if (decal.spark > 0) {
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(screenX, holeY, radius * 1.4, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
    }
  }

  // Render Mutant Enemies (Sorted far to near)
  const sortedEnemies = enemies
    .filter(e => e.alive)
    .map(e => ({
      enemy: e,
      dist: Math.hypot(e.x - player.x, e.y - player.y)
    }))
    .sort((a, b) => b.dist - a.dist);

  for (const item of sortedEnemies) {
    const e = item.enemy;
    const dx = e.x - player.x;
    const dy = e.y - player.y;

    let spriteAngle = Math.atan2(dy, dx) - player.dir;
    while (spriteAngle > Math.PI) spriteAngle -= 2 * Math.PI;
    while (spriteAngle < -Math.PI) spriteAngle += 2 * Math.PI;

    if (Math.abs(spriteAngle) < player.fov * 0.75) {
      const perpDist = item.dist * Math.cos(spriteAngle);
      if (perpDist < 0.3) continue;

      const screenX = (0.5 + spriteAngle / player.fov) * W;
      const spriteH = Math.min(H * 1.25, (H / perpDist) * 0.92);
      const spriteW = spriteH * 0.85;
      const spriteTop = (H - spriteH) / 2 + (H / perpDist) * 0.06;

      const centerStrip = Math.floor(screenX / stripWidth);
      if (centerStrip >= 0 && centerStrip < numRays && perpDist < zBuffer[centerStrip]) {
        drawEnemySprite(ctx, screenX, spriteTop, spriteW, spriteH, e);
      }
    }
  }

  // Render Cossack First-Person Weapon Sprite
  renderFirstPersonWeapon(ctx, W, H, era);

  // Render Minimap
  renderMinimap();
}

function drawEnemySprite(ctx, cx, top, w, h, enemy) {
  ctx.save();
  const frameName = (enemy.animFrames && enemy.animFrames.length > 0)
    ? enemy.animFrames[(enemy.animFrameIdx || 0) % enemy.animFrames.length]
    : enemy.sprite;
  const spriteImg = assets[frameName] || assets[enemy.sprite] || assets['sprite_mutant_rifle.png'];

  if (spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0) {
    if (enemy.hitFlash > 0) {
      ctx.filter = 'brightness(2.5) saturate(0.2)';
    }
    ctx.drawImage(spriteImg, cx - w / 2, top, w, h);
    ctx.filter = 'none';
  } else {
    ctx.fillStyle = enemy.hitFlash > 0 ? '#ffffff' : '#b91c1c';
    ctx.fillRect(cx - w * 0.3, top + h * 0.2, w * 0.6, h * 0.7);
  }

  // Enemy HP Bar
  const hpPct = Math.max(0, enemy.hp / enemy.maxHp);
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillRect(cx - w * 0.26, top - 10, w * 0.52, 6);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(cx - w * 0.26, top - 10, w * 0.52 * hpPct, 6);

  ctx.restore();
}

function renderFirstPersonWeapon(ctx, W, H, era) {
  const bobX = Math.cos(player.bobTimer) * 12;
  const bobY = Math.abs(Math.sin(player.bobTimer)) * 12;
  const recoil = player.attackAnim;

  ctx.save();

  if (player.weapon === 'pistol') {
    const isVyshyvanka = Boolean(era.useVyshyvankaHand);
    const spriteImg = isVyshyvanka ? VYSHYVANKA_PISTOL_CANVAS : assets[era.pistolSprite];
    const size = isVyshyvanka ? 380 : 340;
    const drawX = (isVyshyvanka ? W * 0.50 : W * 0.52) + bobX;
    const drawY = (isVyshyvanka ? H - size + 24 : H - size + 24) + bobY - recoil * 34;

    if (spriteImg && (spriteImg instanceof HTMLCanvasElement || (spriteImg.complete && spriteImg.naturalWidth > 0))) {
      ctx.drawImage(spriteImg, drawX, drawY, size, size);
    }

    if (recoil > 0.72) {
      const flashX = isVyshyvanka ? drawX + size * 0.67 : drawX + size * 0.65;
      const flashY = isVyshyvanka ? drawY + size * 0.14 : drawY + size * 0.14;
      ctx.fillStyle = currentEraIdx === 3 ? '#38bdf8' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(flashX, flashY, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(flashX, flashY, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const spriteImg = assets[era.saberSprite];
    const size = 360;
    const slashAngle = recoil > 0 ? -0.95 + recoil * 1.25 : 0;
    const pivotX = W * 0.76 + bobX - recoil * 130;
    const pivotY = H - 30 + bobY - recoil * 30;

    ctx.translate(pivotX, pivotY);
    ctx.rotate(slashAngle);

    if (spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0) {
      ctx.drawImage(spriteImg, -size * 0.72, -size + 40, size, size);
    }
  }

  ctx.restore();
}

function renderMinimap() {
  const size = miniCanvas.width;
  const rows = currentMap.length;
  const cols = currentMap[0].length;
  const cellW = size / cols;
  const cellH = size / rows;

  miniCtx.clearRect(0, 0, size, size);

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const val = currentMap[y][x];
      if (val > 0) {
        miniCtx.fillStyle = val === 3 ? '#ffd700' : '#475569';
        miniCtx.fillRect(x * cellW, y * cellH, cellW, cellH);
      }
    }
  }

  for (const e of enemies) {
    if (!e.alive) continue;
    miniCtx.fillStyle = '#ef4444';
    miniCtx.beginPath();
    miniCtx.arc(e.x * cellW, e.y * cellH, 3, 0, Math.PI * 2);
    miniCtx.fill();
  }

  miniCtx.fillStyle = '#38bdf8';
  miniCtx.beginPath();
  miniCtx.arc(player.x * cellW, player.y * cellH, 3.5, 0, Math.PI * 2);
  miniCtx.fill();

  miniCtx.strokeStyle = '#ffd700';
  miniCtx.lineWidth = 1.5;
  miniCtx.beginPath();
  miniCtx.moveTo(player.x * cellW, player.y * cellH);
  miniCtx.lineTo(
    (player.x + Math.cos(player.dir) * 1.5) * cellW,
    (player.y + Math.sin(player.dir) * 1.5) * cellH
  );
  miniCtx.stroke();
}

function gameLoop(timestamp) {
  if (gameState !== 'playing') return;
  const dt = Math.min(0.05, (timestamp - lastTime) / 1000);
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

// === v4: Level Selection in Menu, Android Touch Controls & Fullscreen Button ===
const eraCards = document.querySelectorAll('.era-card');
const fullscreenBtn = document.getElementById('fullscreen-btn');

let selectedStartEra = 0;
let touchTurnLeft = false;
let touchTurnRight = false;
let touchFiring = false;
let lastTouchX = null;

eraCards.forEach((card) => {
  card.addEventListener('click', () => {
    const idx = parseInt(card.getAttribute('data-era'), 10);
    if (!isNaN(idx) && ERAS[idx]) {
      selectedStartEra = idx;
      eraCards.forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
    }
  });
});

// Override startBtn click to launch selected era/level
startBtn.onclick = null;
startBtn.addEventListener('click', (e) => {
  e.stopImmediatePropagation();
  score = 0;
  currentEraIdx = selectedStartEra;
  loadEra(currentEraIdx);
  startPlaying();
});

// Fullscreen toggle helper
function toggleFullscreen() {
  const target = document.getElementById('game-container') || document.documentElement;
  const isFs = document.fullscreenElement || document.webkitFullscreenElement;
  if (!isFs) {
    if (target.requestFullscreen) {
      target.requestFullscreen().catch(() => {});
    } else if (target.webkitRequestFullscreen) {
      target.webkitRequestFullscreen();
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  }
}

if (fullscreenBtn) {
  fullscreenBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFullscreen();
  });
}

function bindHoldButton(btnId, onStateChange) {
  const el = document.getElementById(btnId);
  if (!el) return;

  const setActive = (active) => {
    if (active) el.classList.add('active');
    else el.classList.remove('active');
    onStateChange(active);
  };

  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    setActive(true);
  });

  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => {
    el.addEventListener(ev, (e) => {
      e.preventDefault();
      e.stopPropagation();
      setActive(false);
    });
  });
}

bindHoldButton('btn-up', (active) => { keys['KeyW'] = active; });
bindHoldButton('btn-down', (active) => { keys['KeyS'] = active; });
bindHoldButton('btn-left', (active) => { keys['KeyA'] = active; });
bindHoldButton('btn-right', (active) => { keys['KeyD'] = active; });
bindHoldButton('btn-turn-left', (active) => { touchTurnLeft = active; });
bindHoldButton('btn-turn-right', (active) => { touchTurnRight = active; });

const btnFire = document.getElementById('btn-fire');
if (btnFire) {
  btnFire.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    touchFiring = true;
    btnFire.classList.add('active');
    if (gameState === 'playing') triggerAttack();
  });

  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => {
    btnFire.addEventListener(ev, (e) => {
      e.preventDefault();
      e.stopPropagation();
      touchFiring = false;
      btnFire.classList.remove('active');
    });
  });
}

const btnReload = document.getElementById('btn-reload');
if (btnReload) {
  btnReload.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (gameState === 'playing') reloadPistol();
  });
}

const btnSwap = document.getElementById('btn-swap');
if (btnSwap) {
  btnSwap.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (gameState === 'playing') {
      switchWeapon(player.weapon === 'pistol' ? 'saber' : 'pistol');
    }
  });
}

// Touch drag look on canvas for Android screens
canvas.addEventListener('touchstart', (e) => {
  if (e.touches.length > 0) {
    lastTouchX = e.touches[0].clientX;
  }
}, { passive: true });

canvas.addEventListener('touchmove', (e) => {
  if (gameState === 'playing' && e.touches.length > 0 && lastTouchX !== null) {
    const curX = e.touches[0].clientX;
    const dx = curX - lastTouchX;
    player.dir += dx * 0.0085;
    lastTouchX = curX;
  }
}, { passive: true });

canvas.addEventListener('touchend', () => {
  lastTouchX = null;
}, { passive: true });

// Enhance update loop with touch turning & continuous fire when holding FIRE
const _origUpdateV3 = update;
update = function(dt) {
  if (touchTurnLeft) player.dir -= player.rotSpeed * 1.15 * dt;
  if (touchTurnRight) player.dir += player.rotSpeed * 1.15 * dt;
  if (touchFiring && gameState === 'playing' && player.attackCooldown <= 0 && !player.reloading) {
    triggerAttack();
  }
  _origUpdateV3(dt);
};

// === v5: 360-Degree Circular Stick on D-Pad & Updated Hand-with-Pistol Sprite ===
const stickZone = document.getElementById('dpad-stick-zone');
const stickKnob = document.getElementById('stick-knob');

let stickPointerId = null;
let stickVecX = 0; // -1..1 (left..right)
let stickVecY = 0; // -1..1 (forward/up .. backward/down)
const STICK_MAX_RADIUS = 38;

function setStickKnobVisual(nx, ny) {
  if (!stickKnob) return;
  stickKnob.style.transform = `translate(${(nx * STICK_MAX_RADIUS).toFixed(1)}px, ${(ny * STICK_MAX_RADIUS).toFixed(1)}px)`;
}

function updateStickFromClientPos(clientX, clientY) {
  if (!stickZone) return;
  const rect = stickZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > STICK_MAX_RADIUS) {
    dx = (dx / dist) * STICK_MAX_RADIUS;
    dy = (dy / dist) * STICK_MAX_RADIUS;
  }
  const nx = dx / STICK_MAX_RADIUS;
  const ny = dy / STICK_MAX_RADIUS;
  const mag = Math.hypot(nx, ny);
  if (mag < 0.12) {
    stickVecX = 0;
    stickVecY = 0;
    setStickKnobVisual(0, 0);
  } else {
    stickVecX = nx;
    stickVecY = ny;
    setStickKnobVisual(nx, ny);
  }
}

function resetStick() {
  stickPointerId = null;
  stickVecX = 0;
  stickVecY = 0;
  setStickKnobVisual(0, 0);
}

if (stickZone) {
  stickZone.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    stickPointerId = e.pointerId;
    if (stickZone.setPointerCapture) {
      try { stickZone.setPointerCapture(e.pointerId); } catch (_) {}
    }
    updateStickFromClientPos(e.clientX, e.clientY);
  });

  stickZone.addEventListener('pointermove', (e) => {
    if (stickPointerId !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    updateStickFromClientPos(e.clientX, e.clientY);
  });

  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => {
    stickZone.addEventListener(ev, (e) => {
      if (stickPointerId !== null && e.pointerId !== undefined && e.pointerId !== stickPointerId) return;
      e.preventDefault();
      e.stopPropagation();
      resetStick();
    });
  });
}

const _origUpdateV4 = update;
update = function(dt) {
  const stickMag = Math.hypot(stickVecX, stickVecY);
  if (stickMag > 0.05 && gameState === 'playing') {
    const forwardAmt = -stickVecY; // up on stick => forward
    const strafeAmt = stickVecX;   // right on stick => strafe right
    const cos = Math.cos(player.dir);
    const sin = Math.sin(player.dir);

    let moveX = cos * forwardAmt - sin * strafeAmt;
    let moveY = sin * forwardAmt + cos * strafeAmt;
    const len = Math.hypot(moveX, moveY);
    if (len > 0) {
      const clampedScale = Math.min(1, stickMag);
      moveX = (moveX / len) * player.moveSpeed * clampedScale * dt;
      moveY = (moveY / len) * player.moveSpeed * clampedScale * dt;
      player.bobTimer += dt * 10 * clampedScale;

      const pad = 0.25;
      if (currentMap[Math.floor(player.y)][Math.floor(player.x + moveX + Math.sign(moveX) * pad)] === 0) {
        player.x += moveX;
      }
      if (currentMap[Math.floor(player.y + moveY + Math.sign(moveY) * pad)][Math.floor(player.x)] === 0) {
        player.y += moveY;
      }
    }
  }
  _origUpdateV4(dt);
};
