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
      const occludedByWall = hasWallBetween(player.x, player.y, e.x, e.y);
      if (!occludedByWall && centerStrip >= 0 && centerStrip < numRays && perpDist < zBuffer[centerStrip]) {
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


// ============================================================================
// KOZAK STRIKE v9 UPGRADE:
// 1. Target magnetism / soft aim-assist toward enemy center
// 2. Era-specific weapons & pickups scattered across every level
// 3. Health hearts (+50% max HP / +50 HP hearts) across every level
// 4. Gravestone or poop ("могилка або какашка") spawned where an enemy dies
// 5. Trampoline ("батут") launching player up for elevated aerial view & landing back
// 6. Upgraded level & game graphics (sky horizon glow, floor grid/tiles, gravestones,
//    poop sprites, glowing hearts, floating weapons, animated trampolines, aim lock indicator)
// ============================================================================

const crosshairEl = document.getElementById('crosshair');
const eraBannerEl = document.getElementById('era-banner');
const jumpIndicatorEl = document.getElementById('jump-indicator');

let bannerTimeout = null;
function showBanner(msg, durationMs = 2200) {
  if (!eraBannerEl) return;
  eraBannerEl.textContent = msg;
  eraBannerEl.classList.remove('hidden');
  clearTimeout(bannerTimeout);
  bannerTimeout = setTimeout(() => {
    eraBannerEl.classList.add('hidden');
  }, durationMs);
}

// Era-specific weapon arsenal (3 weapons per era: starter pistol, era heavy/special gun, era saber/blade)
const ERA_WEAPON_SETS = [
  {
    // Era 0: Запорізька Січ
    pistol: { name: "КРЕМІННИЙ ПІСТОЛЬ", ammo: 8, maxAmmo: 8, damage: 42, cooldown: 0.30, range: 14.5, reloadTime: 1.0, sound: 'pistol', kind: 'pistol' },
    special: { name: "ЗАПОРІЗЬКИЙ МУШКЕТ", ammo: 6, maxAmmo: 6, damage: 78, cooldown: 0.52, range: 17.0, reloadTime: 1.35, sound: 'cannon', kind: 'gun' },
    saber: { name: "БУЛАТНА ШАБЛЯ", ammo: Infinity, maxAmmo: Infinity, damage: 85, cooldown: 0.34, range: 2.6, reloadTime: 0, sound: 'saber', kind: 'melee' }
  },
  {
    // Era 1: Козацьке українське село
    pistol: { name: "КОЗАЦЬКИЙ САМОПАЛ", ammo: 8, maxAmmo: 8, damage: 45, cooldown: 0.29, range: 14.5, reloadTime: 1.0, sound: 'pistol', kind: 'pistol' },
    special: { name: "СІЧОВИЙ КАРБІН", ammo: 10, maxAmmo: 10, damage: 64, cooldown: 0.36, range: 16.5, reloadTime: 1.2, sound: 'gun', kind: 'gun' },
    saber: { name: "ШАБЛЯ-КРИЛАТКА", ammo: Infinity, maxAmmo: Infinity, damage: 90, cooldown: 0.33, range: 2.65, reloadTime: 0, sound: 'saber', kind: 'melee' }
  },
  {
    // Era 2: Сьогодення: Фортеця
    pistol: { name: "ТАКТИЧНИЙ ПІСТОЛЬ ФОРТ", ammo: 12, maxAmmo: 12, damage: 46, cooldown: 0.24, range: 15.5, reloadTime: 0.9, sound: 'pistol', kind: 'pistol' },
    special: { name: "ШТУРМОВИЙ АВТОМАТ «МАЛЮК»", ammo: 24, maxAmmo: 24, damage: 52, cooldown: 0.17, range: 17.5, reloadTime: 1.25, sound: 'gun', kind: 'gun' },
    saber: { name: "ТАКТИЧНА ШАБЛЯ-КЛИНОК", ammo: Infinity, maxAmmo: Infinity, damage: 95, cooldown: 0.32, range: 2.7, reloadTime: 0, sound: 'saber', kind: 'melee' }
  },
  {
    // Era 3: Майбутнє: Кібер-Київ 2099
    pistol: { name: "ПЛАЗМО-ПІСТОЛЬ «СІЧ-99»", ammo: 14, maxAmmo: 14, damage: 50, cooldown: 0.22, range: 16.5, reloadTime: 0.85, sound: 'laser', kind: 'pistol' },
    special: { name: "КІБЕР-ГВИНТІВКА «ХОРТИЦЯ»", ammo: 20, maxAmmo: 20, damage: 72, cooldown: 0.20, range: 19.0, reloadTime: 1.1, sound: 'laser', kind: 'gun' },
    saber: { name: "ЕНЕРГО-ШАБЛЯ «БЛИСКАВКА»", ammo: Infinity, maxAmmo: Infinity, damage: 105, cooldown: 0.28, range: 2.8, reloadTime: 0, sound: 'saber', kind: 'melee' }
  }
];

// Pickups (hearts +50% HP, era weapons, ammo) & trampolines per era
const ERA_LEVEL_EXTRAS = [
  {
    trampolines: [
      { x: 4.5, y: 4.5, bounceAnim: 0 },
      { x: 11.5, y: 12.5, bounceAnim: 0 }
    ],
    pickups: [
      { type: 'heart', x: 3.5, y: 2.5, healPct: 0.5, label: '+50% ЖИТТЯ (СЕРДЕЧКО)' },
      { type: 'heart', x: 8.5, y: 13.5, healPct: 0.5, label: '+50% ЖИТТЯ (СЕРДЕЧКО)' },
      { type: 'weapon', slot: 'special', x: 6.5, y: 3.5, label: 'ЗБРОЯ ЕПОХИ: ЗАПОРІЗЬКИЙ МУШКЕТ' },
      { type: 'weapon', slot: 'saber', x: 11.5, y: 6.5, label: 'ЗБРОЯ ЕПОХИ: БУЛАТНА ШАБЛЯ' },
      { type: 'ammo', x: 9.5, y: 7.5, amount: 12, label: '+12 НАБОЇВ' }
    ]
  },
  {
    trampolines: [
      { x: 5.0, y: 3.5, bounceAnim: 0 },
      { x: 10.5, y: 11.5, bounceAnim: 0 }
    ],
    pickups: [
      { type: 'heart', x: 4.0, y: 2.5, healPct: 0.5, label: '+50% ЖИТТЯ (СЕРДЕЧКО)' },
      { type: 'heart', x: 11.5, y: 14.0, healPct: 0.5, label: '+50% ЖИТТЯ (СЕРДЕЧКО)' },
      { type: 'weapon', slot: 'special', x: 7.5, y: 4.5, label: 'ЗБРОЯ ЕПОХИ: СІЧОВИЙ КАРБІН' },
      { type: 'weapon', slot: 'pistol', x: 3.0, y: 8.5, label: 'ЗБРОЯ ЕПОХИ: КОЗАЦЬКИЙ САМОПАЛ' },
      { type: 'ammo', x: 8.5, y: 8.5, amount: 14, label: '+14 НАБОЇВ' }
    ]
  },
  {
    trampolines: [
      { x: 5.5, y: 2.5, bounceAnim: 0 },
      { x: 10.5, y: 9.5, bounceAnim: 0 }
    ],
    pickups: [
      { type: 'heart', x: 3.5, y: 3.5, healPct: 0.5, label: '+50% ЖИТТЯ (СЕРДЕЧКО)' },
      { type: 'heart', x: 8.5, y: 12.5, healPct: 0.5, label: '+50% ЖИТТЯ (СЕРДЕЧКО)' },
      { type: 'weapon', slot: 'special', x: 6.5, y: 5.5, label: 'ЗБРОЯ ЕПОХИ: АВТОМАТ «МАЛЮК»' },
      { type: 'weapon', slot: 'pistol', x: 11.5, y: 4.5, label: 'ЗБРОЯ ЕПОХИ: ТАКТИЧНИЙ ПІСТОЛЬ ФОРТ' },
      { type: 'ammo', x: 7.5, y: 10.5, amount: 24, label: '+24 НАБОЇВ' }
    ]
  },
  {
    trampolines: [
      { x: 4.5, y: 4.5, bounceAnim: 0 },
      { x: 11.5, y: 10.5, bounceAnim: 0 }
    ],
    pickups: [
      { type: 'heart', x: 3.5, y: 2.5, healPct: 0.5, label: '+50% ЖИТТЯ (СЕРДЕЧКО)' },
      { type: 'heart', x: 9.5, y: 12.5, healPct: 0.5, label: '+50% ЖИТТЯ (СЕРДЕЧКО)' },
      { type: 'weapon', slot: 'special', x: 6.5, y: 3.5, label: 'ЗБРОЯ ЕПОХИ: КІБЕР-ГВИНТІВКА «ХОРТИЦЯ»' },
      { type: 'weapon', slot: 'pistol', x: 12.5, y: 5.5, label: 'ЗБРОЯ ЕПОХИ: ПЛАЗМО-ПІСТОЛЬ «СІЧ-99»' },
      { type: 'ammo', x: 8.5, y: 9.5, amount: 28, label: '+28 НАБОЇВ' }
    ]
  }
];

let levelPickups = [];
let levelTrampolines = [];
let deathMarkers = []; // gravestones ("могилка") or poop ("какашка") on enemy death
let unlockedWeapons = { pistol: true, special: false, saber: true };
let activeWeaponSlot = 'pistol'; // 'pistol' | 'special' | 'saber'
let weaponAmmoPool = { pistol: 8, special: 0, saber: Infinity };

// Player vertical jump/trampoline state
player.z = 0;
player.vz = 0;
player.trampolineCooldown = 0;
player.maxHp = 100;
player.hp = 100;

// Extra sound effects for trampoline, heart pickup, weapon pickup, poop/grave
const _origPlaySoundV9 = playSound;
playSound = function(type) {
  try {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    if (type === 'boing') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.24);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.26);
      osc.start(now);
      osc.stop(now + 0.26);
      return;
    }
    if (type === 'heart') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(587.33, now + 0.09);
      osc.frequency.setValueAtTime(783.99, now + 0.18);
      gain.gain.setValueAtTime(0.26, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.30);
      osc.start(now);
      osc.stop(now + 0.30);
      return;
    }
    if (type === 'pickup') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.setValueAtTime(540, now + 0.08);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.20);
      osc.start(now);
      osc.stop(now + 0.20);
      return;
    }
    if (type === 'gun' || type === 'cannon') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = type === 'cannon' ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(type === 'cannon' ? 190 : 340, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + (type === 'cannon' ? 0.24 : 0.14));
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + (type === 'cannon' ? 0.24 : 0.14));
      osc.start(now);
      osc.stop(now + (type === 'cannon' ? 0.24 : 0.14));
      return;
    }
  } catch (_) {}
  _origPlaySoundV9(type);
};

function getCurrentWeaponSpec() {
  const set = ERA_WEAPON_SETS[currentEraIdx] || ERA_WEAPON_SETS[0];
  if (activeWeaponSlot === 'saber') return set.saber;
  if (activeWeaponSlot === 'special' && unlockedWeapons.special) return set.special;
  return set.pistol;
}

// Override weapon switching to cycle/select across pistol, special (when picked up), and saber
const _origSwitchWeaponV9 = switchWeapon;
switchWeapon = function(w) {
  if (w === 'saber') {
    activeWeaponSlot = 'saber';
    player.weapon = 'saber';
  } else if (w === 'special') {
    if (unlockedWeapons.special) {
      activeWeaponSlot = 'special';
      player.weapon = 'pistol';
    }
  } else if (w === 'pistol') {
    activeWeaponSlot = 'pistol';
    player.weapon = 'pistol';
  }
  player.reloading = false;
  player.attackAnim = 0;
  updateHUD();
};

window.addEventListener('keydown', (e) => {
  if (gameState !== 'playing') return;
  if (e.code === 'Digit3' && unlockedWeapons.special) {
    switchWeapon('special');
  } else if (e.code === 'KeyQ') {
    if (activeWeaponSlot === 'pistol') {
      switchWeapon(unlockedWeapons.special ? 'special' : 'saber');
    } else if (activeWeaponSlot === 'special') {
      switchWeapon('saber');
    } else {
      switchWeapon('pistol');
    }
  }
}, true);

const btnSwapV9 = document.getElementById('btn-swap');
if (btnSwapV9) {
  btnSwapV9.addEventListener('pointerdown', (e) => {
    e.stopImmediatePropagation();
    e.preventDefault();
    if (gameState === 'playing') {
      if (activeWeaponSlot === 'pistol') switchWeapon(unlockedWeapons.special ? 'special' : 'saber');
      else if (activeWeaponSlot === 'special') switchWeapon('saber');
      else switchWeapon('pistol');
    }
  }, true);
}

// Override reloadPistol to use active weapon's ammo & reloadTime
reloadPistol = function() {
  const spec = getCurrentWeaponSpec();
  if (spec.kind === 'melee' || player.reloading) return;
  const curAmmo = weaponAmmoPool[activeWeaponSlot] ?? 0;
  if (curAmmo >= spec.maxAmmo) return;
  player.reloading = true;
  player.reloadTimer = spec.reloadTime || 1.0;
  playSound('reload');
  updateHUD();
};

// Target magnetism: gently pull player.dir toward enemy center when aiming near an enemy
function findMagneticTarget(maxRange = 16.0, coneRad = 0.24) {
  let best = null;
  let bestScore = Infinity;

  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    const dx = enemy.x - player.x;
    const dy = enemy.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.35 || dist > maxRange) continue;

    let diff = Math.atan2(dy, dx) - player.dir;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;

    if (Math.abs(diff) <= coneRad) {
      if (!hasWallBetween(player.x, player.y, enemy.x, enemy.y)) {
        // Prioritize angular alignment first, then proximity
        const score = Math.abs(diff) * 2.4 + dist * 0.03;
        if (score < bestScore) {
          bestScore = score;
          best = { enemy, dist, diff };
        }
      }
    }
  }
  return best;
}

function applyTargetMagnetism(dt, strength = 7.5, maxCone = 0.23) {
  if (gameState !== 'playing') return null;
  const target = findMagneticTarget(16.5, maxCone);
  if (target) {
    // Smoothly pull view direction toward exact center of the enemy
    const pull = Math.min(1, dt * strength);
    player.dir += target.diff * pull;
    if (crosshairEl) crosshairEl.classList.add('aim-locked');
    return target;
  }
  if (crosshairEl) crosshairEl.classList.remove('aim-locked');
  return null;
}

// Override triggerAttack & fireHitscan with magnetism snap + era weapon specs + grave/poop on kill
triggerAttack = function() {
  if (player.attackCooldown > 0 || player.reloading) return;
  const spec = getCurrentWeaponSpec();

  // Snap slightly toward center of nearby enemy on shot for easy hitting
  const aimSnap = findMagneticTarget(spec.range + 1.5, spec.kind === 'melee' ? 0.45 : 0.25);
  if (aimSnap) {
    player.dir += aimSnap.diff * 0.65;
  }

  if (spec.kind === 'melee') {
    player.attackCooldown = spec.cooldown;
    player.attackAnim = 1.0;
    playSound('saber');
    fireHitscan(spec.range, spec.damage, 0.42);
  } else {
    let curAmmo = weaponAmmoPool[activeWeaponSlot] ?? 0;
    if (curAmmo <= 0) {
      reloadPistol();
      return;
    }
    curAmmo--;
    weaponAmmoPool[activeWeaponSlot] = curAmmo;
    player.ammo = curAmmo;
    player.maxAmmo = spec.maxAmmo;
    player.attackCooldown = spec.cooldown;
    player.attackAnim = 1.0;
    playSound(spec.sound || (currentEraIdx === 3 ? 'laser' : 'pistol'));
    fireHitscan(spec.range, spec.damage, 0.16);
    if (curAmmo === 0) {
      setTimeout(() => { if (gameState === 'playing') reloadPistol(); }, 220);
    }
  }
  updateHUD();
};

fireHitscan = function(maxRange, damage, angleTolerance) {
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
    bestEnemy.hitFlash = 0.2;
    playSound('hit');
    showHitmarker();
    score += 25;

    if (bestEnemy.hp <= 0) {
      bestEnemy.alive = false;
      score += 100;
      const markerKind = Math.random() < 0.5 ? 'grave' : 'poop';
      deathMarkers.push({
        x: bestEnemy.x,
        y: bestEnemy.y,
        kind: markerKind,
        spawnTime: performance.now()
      });
      showBanner(
        markerKind === 'grave'
          ? '🪦 ВОРОГА ЗНЕШКОДЖЕНО — З’ЯВИЛАСЯ МОГИЛКА (+100)'
          : '💩 ВОРОГА ЗНЕШКОДЖЕНО — З’ЯВИЛАСЯ КАКАШКА (+100)',
        1500
      );
      checkEraClear();
    }
    updateHUD();
  } else if (getCurrentWeaponSpec().kind !== 'melee') {
    spawnWallBulletHole();
  }
};

// Override updateHUD to display active weapon slot & +50% HP bar scale accurately
const _origUpdateHUDV9 = updateHUD;
updateHUD = function() {
  _origUpdateHUDV9();
  const spec = getCurrentWeaponSpec();
  const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
  hpBar.style.width = `${hpPct}%`;
  hpText.textContent = `${Math.max(0, Math.ceil(player.hp))} / ${player.maxHp}`;

  weaponNameEl.textContent = spec.name;
  if (spec.kind === 'melee') {
    ammoDisplayEl.textContent = "∞ БЛИЖНІЙ БІЙ";
  } else {
    const curA = weaponAmmoPool[activeWeaponSlot] ?? 0;
    ammoDisplayEl.textContent = player.reloading ? "ПЕРЕЗАРЯДКА..." : `${curA} / ${spec.maxAmmo}`;
  }
};

// Override loadEra to initialize hearts, era weapons, trampolines, and clear death markers
const _origLoadEraV9 = loadEra;
loadEra = function(idx) {
  _origLoadEraV9(idx);
  const set = ERA_WEAPON_SETS[idx] || ERA_WEAPON_SETS[0];
  const extras = ERA_LEVEL_EXTRAS[idx] || ERA_LEVEL_EXTRAS[0];

  player.maxHp = 100;
  player.hp = 100;
  player.z = 0;
  player.vz = 0;
  player.trampolineCooldown = 0;

  activeWeaponSlot = 'pistol';
  player.weapon = 'pistol';
  unlockedWeapons = { pistol: true, special: false, saber: true };
  weaponAmmoPool = {
    pistol: set.pistol.maxAmmo,
    special: set.special.maxAmmo,
    saber: Infinity
  };
  player.ammo = set.pistol.maxAmmo;
  player.maxAmmo = set.pistol.maxAmmo;

  deathMarkers = [];
  levelTrampolines = extras.trampolines.map(t => ({ ...t, bounceAnim: 0 }));
  levelPickups = extras.pickups.map(p => ({ ...p, collected: false, bobPhase: Math.random() * Math.PI * 2 }));

  if (jumpIndicatorEl) jumpIndicatorEl.classList.add('hidden');
  showBanner(`${ERAS[idx].name} — Збирай сердечки (+50% HP), зброю та стрибай на батутах!`, 3200);
  updateHUD();
};

// Trampoline & pickup physics + target magnetism inside update loop
const _origUpdateV5 = update;
update = function(dt) {
  _origUpdateV5(dt);
  if (gameState !== 'playing') return;

  // Handle reload completion using active weapon slot
  if (player.reloading && player.reloadTimer <= 0) {
    const spec = getCurrentWeaponSpec();
    weaponAmmoPool[activeWeaponSlot] = spec.maxAmmo;
    player.ammo = spec.maxAmmo;
    updateHUD();
  }

  // Soft target magnetism when aiming
  applyTargetMagnetism(dt, 6.2, 0.22);

  // Trampoline cooldown & vertical flight physics (up then back down to ground)
  if (player.trampolineCooldown > 0) {
    player.trampolineCooldown = Math.max(0, player.trampolineCooldown - dt);
  }

  for (const tramp of levelTrampolines) {
    if (tramp.bounceAnim > 0) {
      tramp.bounceAnim = Math.max(0, tramp.bounceAnim - dt * 3.0);
    }
    const dTramp = Math.hypot(player.x - tramp.x, player.y - tramp.y);
    if (dTramp < 0.72 && player.z <= 0.05 && player.trampolineCooldown <= 0) {
      player.vz = 16.6; // ~5x higher launch upward!
      player.z = Math.max(player.z, 0.08);
      player.trampolineCooldown = 0.65;
      tramp.bounceAnim = 1.0;
      score += 15;
      playSound('boing');
      showBanner('🦘 БАТУТ! Підліт вгору — оглянь позиції ворогів!', 1600);
      updateHUD();
    }
  }

  if (player.z > 0 || player.vz !== 0) {
    player.z += player.vz * dt;
    player.vz -= 15.5 * dt; // gravity pulling back down
    if (player.z <= 0) {
      player.z = 0;
      player.vz = 0;
    }
  }

  if (jumpIndicatorEl) {
    if (player.z > 0.05) {
      jumpIndicatorEl.classList.remove('hidden');
      jumpIndicatorEl.textContent = `🦘 ВИСОТА: +${player.z.toFixed(1)}м`;
    } else {
      jumpIndicatorEl.classList.add('hidden');
    }
  }

  // Collect hearts (+50% max HP / +50 HP) & era weapons & ammo
  for (const p of levelPickups) {
    if (p.collected) continue;
    p.bobPhase += dt * 3.5;
    const dist = Math.hypot(player.x - p.x, player.y - p.y);
    if (dist < 0.78) {
      p.collected = true;
      if (p.type === 'heart') {
        const boost = Math.round(player.maxHp * (p.healPct || 0.5));
        player.maxHp += boost;
        player.hp = Math.min(player.maxHp, player.hp + boost);
        score += 50;
        playSound('heart');
        showBanner(`❤️ +${boost} ЖИТТЯ (+50%)! Макс. HP тепер ${player.maxHp}`, 2200);
      } else if (p.type === 'weapon') {
        const set = ERA_WEAPON_SETS[currentEraIdx] || ERA_WEAPON_SETS[0];
        if (p.slot === 'special') {
          unlockedWeapons.special = true;
          weaponAmmoPool.special = set.special.maxAmmo;
          switchWeapon('special');
        } else if (p.slot === 'pistol') {
          weaponAmmoPool.pistol = set.pistol.maxAmmo;
          switchWeapon('pistol');
        } else if (p.slot === 'saber') {
          switchWeapon('saber');
        }
        score += 75;
        playSound('pickup');
        showBanner(`⚔️ ${p.label}!`, 2200);
      } else if (p.type === 'ammo') {
        const set = ERA_WEAPON_SETS[currentEraIdx] || ERA_WEAPON_SETS[0];
        weaponAmmoPool.pistol = Math.min(set.pistol.maxAmmo * 3, (weaponAmmoPool.pistol || 0) + (p.amount || 12));
        if (unlockedWeapons.special) {
          weaponAmmoPool.special = Math.min(set.special.maxAmmo * 2, (weaponAmmoPool.special || 0) + (p.amount || 12));
        }
        score += 30;
        playSound('pickup');
        showBanner(`🔫 ${p.label}!`, 1800);
      }
      updateHUD();
    }
  }
};

// Drawing helpers for hearts, era weapons, trampolines, gravestones ("могилка") & poop ("какашка")
function drawHeartPickup(ctx, cx, bottomY, size) {
  ctx.save();
  const r = size * 0.28;
  const topY = bottomY - size * 0.62;
  // Soft golden-red aura
  ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
  ctx.beginPath();
  ctx.arc(cx, topY + r * 0.5, size * 0.46, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = Math.max(1.5, size * 0.04);
  ctx.beginPath();
  ctx.moveTo(cx, topY + r * 2.1);
  ctx.bezierCurveTo(cx - r * 2.2, topY + r * 0.6, cx - r * 1.8, topY - r * 0.9, cx, topY + r * 0.25);
  ctx.bezierCurveTo(cx + r * 1.8, topY - r * 0.9, cx + r * 2.2, topY + r * 0.6, cx, topY + r * 2.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shine highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.arc(cx - r * 0.55, topY + r * 0.25, r * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWeaponPickup(ctx, cx, bottomY, size, slot) {
  ctx.save();
  ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
  ctx.beginPath();
  ctx.arc(cx, bottomY - size * 0.35, size * 0.42, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(cx, bottomY - size * 0.35);
  ctx.rotate(-0.35);

  if (slot === 'saber') {
    // Curved Cossack saber blade + hilt
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = Math.max(2.5, size * 0.07);
    ctx.beginPath();
    ctx.moveTo(-size * 0.32, size * 0.14);
    ctx.quadraticCurveTo(0, -size * 0.05, size * 0.36, -size * 0.26);
    ctx.stroke();
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = Math.max(2, size * 0.06);
    ctx.beginPath();
    ctx.moveTo(-size * 0.24, size * 0.05);
    ctx.lineTo(-size * 0.38, size * 0.24);
    ctx.stroke();
  } else {
    // Gun / rifle barrel & stock
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-size * 0.34, -size * 0.04, size * 0.26, size * 0.12);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-size * 0.10, -size * 0.07, size * 0.46, size * 0.10);
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(size * 0.18, -size * 0.08, size * 0.07, size * 0.12);
  }
  ctx.restore();
}

function drawAmmoPickup(ctx, cx, bottomY, size) {
  ctx.save();
  const w = size * 0.55;
  const h = size * 0.36;
  const y = bottomY - h - size * 0.12;
  ctx.fillStyle = '#15803d';
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = Math.max(1.5, size * 0.035);
  ctx.fillRect(cx - w / 2, y, w, h);
  ctx.strokeRect(cx - w / 2, y, w, h);

  ctx.fillStyle = '#facc15';
  for (let i = -1; i <= 1; i++) {
    ctx.fillRect(cx + i * (w * 0.22) - w * 0.05, y + h * 0.18, w * 0.10, h * 0.62);
  }
  ctx.restore();
}

function drawTrampolineWorld(ctx, cx, bottomY, size, bounceAnim) {
  ctx.save();
  const squash = Math.sin(bounceAnim * Math.PI) * 0.25;
  const w = size * (0.85 + squash * 0.35);
  const h = size * (0.28 - squash * 0.35);
  const y = bottomY - h;

  // Frame legs
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = Math.max(2, size * 0.04);
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.42, y + h * 0.4);
  ctx.lineTo(cx - w * 0.46, bottomY);
  ctx.moveTo(cx + w * 0.42, y + h * 0.4);
  ctx.lineTo(cx + w * 0.46, bottomY);
  ctx.stroke();

  // Bouncy blue-gold mat
  ctx.fillStyle = '#0284c7';
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = Math.max(2, size * 0.045);
  ctx.beginPath();
  ctx.ellipse(cx, y + h * 0.35, w * 0.48, h * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Upward chevron arrows on mat
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = Math.max(1.5, size * 0.035);
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.12, y + h * 0.45);
  ctx.lineTo(cx, y + h * 0.15);
  ctx.lineTo(cx + w * 0.12, y + h * 0.45);
  ctx.stroke();
  ctx.restore();
}

function drawDeathMarkerWorld(ctx, cx, bottomY, size, kind) {
  ctx.save();
  if (kind === 'grave') {
    // Могилка: earthen mound + wooden/stone cross + RIP sign
    const moundW = size * 0.72;
    const moundH = size * 0.24;
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.ellipse(cx, bottomY - moundH * 0.3, moundW * 0.5, moundH * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    const crossW = Math.max(4, size * 0.10);
    const crossH = size * 0.56;
    const crossTop = bottomY - moundH * 0.4 - crossH;
    ctx.fillStyle = '#a8a29e';
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 1.5;
    // Vertical beam
    ctx.fillRect(cx - crossW / 2, crossTop, crossW, crossH);
    ctx.strokeRect(cx - crossW / 2, crossTop, crossW, crossH);
    // Horizontal beam
    ctx.fillRect(cx - crossW * 1.5, crossTop + crossH * 0.24, crossW * 3, crossW);
    ctx.strokeRect(cx - crossW * 1.5, crossTop + crossH * 0.24, crossW * 3, crossW);
  } else {
    // Какашка: classic coiled brown swirl with cute eyes
    const baseW = size * 0.58;
    const h = size * 0.44;
    const layers = [
      { yOff: -h * 0.18, rx: baseW * 0.48, ry: h * 0.22 },
      { yOff: -h * 0.44, rx: baseW * 0.36, ry: h * 0.19 },
      { yOff: -h * 0.68, rx: baseW * 0.22, ry: h * 0.16 }
    ];
    for (const l of layers) {
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = Math.max(1.5, size * 0.03);
      ctx.beginPath();
      ctx.ellipse(cx, bottomY + l.yOff, l.rx, l.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Eyes on middle tier
    const eyeY = bottomY - h * 0.44;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx - baseW * 0.12, eyeY, Math.max(2, size * 0.055), 0, Math.PI * 2);
    ctx.arc(cx + baseW * 0.12, eyeY, Math.max(2, size * 0.055), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(cx - baseW * 0.12, eyeY, Math.max(1, size * 0.025), 0, Math.PI * 2);
    ctx.arc(cx + baseW * 0.12, eyeY, Math.max(1, size * 0.025), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Enhance rendering: elevation offset from trampoline jump (player.z), horizon glow, floor depth lines,
// and rendering of trampolines, pickups, death markers (могилка / какашка), and enemies
const _origRenderV5 = render;
render = function() {
  const era = ERAS[currentEraIdx];
  const W = canvas.width;
  const H = canvas.height;
  // When jumping on a trampoline, horizon moves UP on screen so player looks down slightly over the arena
  const elevOffset = Math.min(H * 0.44, (player.z || 0) * 28);
  const horizonY = Math.max(H * 0.22, Math.min(H * 0.78, H / 2 - elevOffset));

  // Sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0, era.skyTop);
  skyGrad.addColorStop(1, era.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, horizonY);

  // Subtle horizon sun/moon glow
  const glowGrad = ctx.createRadialGradient(W * 0.5, horizonY, 8, W * 0.5, horizonY, W * 0.45);
  glowGrad.addColorStop(0, 'rgba(255, 215, 0, 0.20)');
  glowGrad.addColorStop(1, 'rgba(255, 215, 0, 0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, Math.max(0, horizonY - 120), W, 120);

  // Floor gradient
  const floorGrad = ctx.createLinearGradient(0, horizonY, 0, H);
  floorGrad.addColorStop(0, era.floorBottom);
  floorGrad.addColorStop(1, era.floorTop);
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, horizonY, W, H - horizonY);

  // Perspective floor scanlines for better depth readability
  ctx.strokeStyle = 'rgba(255, 215, 0, 0.05)';
  ctx.lineWidth = 1;
  for (let row = 1; row <= 10; row++) {
    const t = Math.pow(row / 10, 1.7);
    const ly = horizonY + t * (H - horizonY);
    ctx.beginPath();
    ctx.moveTo(0, ly);
    ctx.lineTo(W, ly);
    ctx.stroke();
  }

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

    let stepX, sideDistX, stepY, sideDistY;
    if (rayDirX < 0) { stepX = -1; sideDistX = (player.x - mapX) * deltaDistX; }
    else { stepX = 1; sideDistX = (mapX + 1.0 - player.x) * deltaDistX; }
    if (rayDirY < 0) { stepY = -1; sideDistY = (player.y - mapY) * deltaDistY; }
    else { stepY = 1; sideDistY = (mapY + 1.0 - player.y) * deltaDistY; }

    let hit = 0;
    let side = 0;

    while (hit === 0) {
      if (sideDistX < sideDistY) { sideDistX += deltaDistX; mapX += stepX; side = 0; }
      else { sideDistY += deltaDistY; mapY += stepY; side = 1; }
      if (currentMap[mapY] && currentMap[mapY][mapX] > 0) hit = currentMap[mapY][mapX];
    }

    const perpWallDist = side === 0 ? (sideDistX - deltaDistX) : (sideDistY - deltaDistY);
    let wallX = side === 0 ? player.y + perpWallDist * rayDirY : player.x + perpWallDist * rayDirX;
    wallX -= Math.floor(wallX);

    const correctedDist = perpWallDist * Math.cos(rayAngle - player.dir);
    zBuffer[i] = correctedDist;

    const lineHeight = Math.floor(H / (correctedDist || 0.01));
    const drawStart = Math.floor(-lineHeight / 2 + horizonY);

    const texImg = hit === 3 ? bannerImg : (hit === 2 && era.altWallTex ? altWallImg : mainWallImg);
    if (texImg && texImg.complete && texImg.naturalWidth > 0) {
      const texX = Math.floor(wallX * texImg.naturalWidth);
      ctx.drawImage(texImg, texX, 0, 1, texImg.naturalHeight, i * stripWidth, drawStart, stripWidth + 0.5, lineHeight);
    } else {
      const colors = era.wallColors[hit] || era.wallColors[1];
      ctx.fillStyle = side === 1 ? colors[1] : colors[0];
      ctx.fillRect(i * stripWidth, drawStart, stripWidth + 1, lineHeight);
    }

    const sideDark = side === 1 ? 0.16 : 0;
    const fog = Math.min(0.78, correctedDist / 17 + sideDark);
    ctx.fillStyle = `rgba(0, 0, 0, ${fog})`;
    ctx.fillRect(i * stripWidth, drawStart, stripWidth + 1, lineHeight);
  }

  // Wall bullet decals
  for (const decal of wallDecals) {
    if (decal.spark > 0) decal.spark = Math.max(0, decal.spark - 0.016);
    const wx = decal.side === 0 ? (decal.mapX + (player.x > decal.mapX ? 1 : 0)) : (decal.mapX + decal.wallX);
    const wy = decal.side === 1 ? (decal.mapY + (player.y > decal.mapY ? 1 : 0)) : (decal.mapY + decal.wallX);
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
          const holeY = horizonY + lineH * decal.offsetY;
          const radius = Math.max(2, Math.min(11, lineH * 0.02));
          ctx.fillStyle = '#09090b';
          ctx.beginPath();
          ctx.arc(screenX, holeY, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // Collect world objects (trampolines, pickups, death markers, alive enemies) and sort far-to-near
  const worldObjects = [];

  for (const t of levelTrampolines) {
    worldObjects.push({ kind: 'trampoline', obj: t, dist: Math.hypot(t.x - player.x, t.y - player.y) });
  }
  for (const p of levelPickups) {
    if (!p.collected) {
      worldObjects.push({ kind: 'pickup', obj: p, dist: Math.hypot(p.x - player.x, p.y - player.y) });
    }
  }
  for (const m of deathMarkers) {
    worldObjects.push({ kind: 'marker', obj: m, dist: Math.hypot(m.x - player.x, m.y - player.y) });
  }
  for (const e of enemies) {
    if (e.alive) {
      worldObjects.push({ kind: 'enemy', obj: e, dist: Math.hypot(e.x - player.x, e.y - player.y) });
    }
  }

  worldObjects.sort((a, b) => b.dist - a.dist);

  for (const item of worldObjects) {
    const obj = item.obj;
    const dx = obj.x - player.x;
    const dy = obj.y - player.y;
    let spriteAngle = Math.atan2(dy, dx) - player.dir;
    while (spriteAngle > Math.PI) spriteAngle -= 2 * Math.PI;
    while (spriteAngle < -Math.PI) spriteAngle += 2 * Math.PI;

    if (Math.abs(spriteAngle) < player.fov * 0.78) {
      const perpDist = item.dist * Math.cos(spriteAngle);
      if (perpDist < 0.25) continue;
      const screenX = (0.5 + spriteAngle / player.fov) * W;
      const centerStrip = Math.floor(screenX / stripWidth);
      if (centerStrip < 0 || centerStrip >= numRays || perpDist >= zBuffer[centerStrip]) continue;
      if (hasWallBetween(player.x, player.y, obj.x, obj.y)) continue;

      if (item.kind === 'trampoline') {
        const sz = Math.min(H * 0.75, (H / perpDist) * 0.58);
        const floorY = horizonY + (H / perpDist) * 0.5;
        drawTrampolineWorld(ctx, screenX, floorY, sz, obj.bounceAnim || 0);
      } else if (item.kind === 'pickup') {
        const bob = Math.sin(obj.bobPhase || 0) * (H / perpDist) * 0.04;
        const sz = Math.min(H * 0.65, (H / perpDist) * 0.45);
        const floorY = horizonY + (H / perpDist) * 0.46 + bob;
        if (obj.type === 'heart') drawHeartPickup(ctx, screenX, floorY, sz);
        else if (obj.type === 'weapon') drawWeaponPickup(ctx, screenX, floorY, sz * 1.15, obj.slot);
        else drawAmmoPickup(ctx, screenX, floorY, sz);
      } else if (item.kind === 'marker') {
        const sz = Math.min(H * 0.75, (H / perpDist) * 0.52);
        const floorY = horizonY + (H / perpDist) * 0.5;
        drawDeathMarkerWorld(ctx, screenX, floorY, sz, obj.kind);
      } else if (item.kind === 'enemy') {
        const spriteH = Math.min(H * 1.25, (H / perpDist) * 0.92);
        const spriteW = spriteH * 0.85;
        const spriteTop = horizonY - spriteH / 2 + (H / perpDist) * 0.06;
        drawEnemySprite(ctx, screenX, spriteTop, spriteW, spriteH, obj);
      }
    }
  }

  // First-person weapon
  renderFirstPersonWeapon(ctx, W, H, era);

  // Minimap with trampolines, hearts, weapons, and death markers
  renderMinimap();
  const size = miniCanvas.width;
  const cellW = size / currentMap[0].length;
  const cellH = size / currentMap.length;

  for (const t of levelTrampolines) {
    miniCtx.fillStyle = '#38bdf8';
    miniCtx.fillRect(t.x * cellW - 3, t.y * cellH - 3, 6, 6);
  }
  for (const p of levelPickups) {
    if (p.collected) continue;
    miniCtx.fillStyle = p.type === 'heart' ? '#ff4d6d' : '#ffd700';
    miniCtx.beginPath();
    miniCtx.arc(p.x * cellW, p.y * cellH, 2.5, 0, Math.PI * 2);
    miniCtx.fill();
  }
  for (const m of deathMarkers) {
    miniCtx.fillStyle = m.kind === 'grave' ? '#a8a29e' : '#b45309';
    miniCtx.fillRect(m.x * cellW - 2, m.y * cellH - 2, 4, 4);
  }
};


// ============================================================================
// KOZAK STRIKE v10 UPGRADE:
// - Era 0 ("I. МИНУЛЕ: ЗАПОРІЗЬКА СІЧ") redesigned as a grid of Ukrainian huts
//   ("хати на квадраті") with straw roofs ("солом'яні стріхи"), wooden-framed
//   windows ("дерев'яні рами вікнами") that you can see through, first shot
//   shatters the glass ("перший постріл розбиває скло") and lets bullets pass
//   through cleanly, and openable doors ("двері відкриваються — можна зайти в хату")
//   leading inside huts where hearts (+50% HP) and weapons are placed!
// - Patriotic Ukrainian menu & door interaction support (E/F/click/touch button).
// ============================================================================

// Legend for Era 0 hut-labyrinth map (21x21 grid with 4 distinct Ukrainian huts arranged in a square):
// 0 = open ground / yard / inside hut floor
// 1 = whitewashed hut wall with straw roof ("білена хата з солом'яною стріхою")
// 2 = wooden-framed glass window ("вікно в дерев'яній рамі — видно крізь скло, 1-й постріл б'є скло")
// 3 = Cossack gate / banner post ("січовий стовп / прапор")
// 4 = closed hut door ("двері хати — відкриваються при підході / натисканні E або F")
// 5 = opened hut door ("відчинені двері хати — можна зайти всередину")

const ERA0_HUT_MAP = [
  [1,1,1,1,1,1,1,1,1,1,3,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,2,1,1,0,0,0,0,0,0,0,1,1,2,1,1,0,1],
  [1,0,1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,1,0,1],
  [1,0,2,0,0,0,4,0,0,0,0,0,0,0,4,0,0,0,2,0,1],
  [1,0,1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,1,0,1],
  [1,0,1,1,1,1,1,0,0,0,0,0,0,0,1,1,1,1,1,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,1,2,1,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,1,4,1,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,1,1,1,0,0,0,0,0,0,0,1,1,1,1,1,0,1],
  [1,0,1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,1,0,1],
  [1,0,4,0,0,0,2,0,0,0,0,0,0,0,2,0,0,0,4,0,1],
  [1,0,1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,1,0,1],
  [1,0,1,1,2,1,1,0,0,0,0,0,0,0,1,1,2,1,1,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,3,1,3,1,1,1,1,1,1,1,1,1]
];

// Track shattered glass windows per level: key "x,y" => true
let shatteredWindows = new Set();

function isPassableTile(tileVal) {
  return tileVal === 0 || tileVal === 5;
}

function isBlockingWallTile(tileVal) {
  // Tile 2 (glass window) is see-through and does NOT block vision or bullets once glass is shattered;
  // while glass is intact, bullets hit the glass first and shatter it!
  return tileVal === 1 || tileVal === 3 || tileVal === 4;
}

// Upgrade Era 0 in ERAS
if (ERAS && ERAS[0]) {
  ERAS[0].name = "I. МИНУЛЕ: ХАТИ-ЛАБІРИНТ";
  ERAS[0].subtitle = "Квартал українських хат зі стріхами, вікнами та дверима всередину";
  ERAS[0].skyTop = "#0f4c81";
  ERAS[0].skyBottom = "#93c5fd";
  ERAS[0].floorTop = "#4d7c0f";
  ERAS[0].floorBottom = "#2d4a11";
  ERAS[0].wallTex = "village_hut";
  ERAS[0].useVyshyvankaHand = true;
  ERAS[0].map = ERA0_HUT_MAP.map(r => [...r]);
  ERAS[0].playerStart = { x: 8.5, y: 2.5, dir: Math.PI * 0.5 };
  ERAS[0].enemies = [
    { x: 4.5, y: 3.5, hp: 60, speed: 1.4, damage: 10, sprite: "sprite_mutant_rifle.png" },
    { x: 16.5, y: 3.5, hp: 70, speed: 1.4, damage: 12, sprite: "sprite_mutant_shield.png" },
    { x: 8.5, y: 7.5, hp: 65, speed: 1.5, damage: 12, sprite: "sprite_mutant_rifle.png" },
    { x: 12.5, y: 8.5, hp: 65, speed: 1.5, damage: 13, sprite: "sprite_mutant_sniper.png" },
    { x: 4.5, y: 15.5, hp: 75, speed: 1.4, damage: 12, sprite: "sprite_mutant_mg.png" },
    { x: 16.5, y: 15.5, hp: 90, speed: 1.5, damage: 15, sprite: "sprite_mutant_rpg.png" },
    { x: 10.5, y: 10.5, hp: 130, speed: 1.8, damage: 18, sprite: "sprite_enemy_putin.png", animFrames: ["sprite_putin_run_0.png", "sprite_putin_run_1.png", "sprite_putin_run_2.png", "sprite_putin_run_3.png", "sprite_putin_run_4.png", "sprite_putin_run_5.png"], animFps: 10 },
    { x: 10.5, y: 13.5, hp: 140, speed: 1.9, damage: 20, sprite: "sprite_enemy_putin.png", animFrames: ["sprite_putin_run_0.png", "sprite_putin_run_1.png", "sprite_putin_run_2.png", "sprite_putin_run_3.png", "sprite_putin_run_4.png", "sprite_putin_run_5.png"], animFps: 10 }
  ];
}

// Place hearts (+50% HP) and weapons right inside the Ukrainian huts on Era 0 + trampolines in the courtyard
if (ERA_LEVEL_EXTRAS && ERA_LEVEL_EXTRAS[0]) {
  ERA_LEVEL_EXTRAS[0].trampolines = [
    { x: 7.5, y: 4.5, bounceAnim: 0 },
    { x: 13.5, y: 13.5, bounceAnim: 0 }
  ];
  ERA_LEVEL_EXTRAS[0].pickups = [
    // Inside Top-Left Hut (x: 3..5, y: 3..5)
    { type: 'heart', x: 3.5, y: 3.5, healPct: 0.5, label: '+50% ЖИТТЯ В ХАТІ (СЕРДЕЧКО)' },
    { type: 'weapon', slot: 'special', x: 5.0, y: 4.5, label: 'ЗНАЙДЕНО В ХАТІ: ЗАПОРІЗЬКИЙ МУШКЕТ' },
    // Inside Top-Right Hut (x: 15..17, y: 3..5)
    { type: 'heart', x: 16.5, y: 3.5, healPct: 0.5, label: '+50% ЖИТТЯ В ХАТІ (СЕРДЕЧКО)' },
    { type: 'weapon', slot: 'saber', x: 15.5, y: 4.5, label: 'ЗНАЙДЕНО В ХАТІ: БУЛАТНА ШАБЛЯ' },
    // Inside Central Hut (x: 10, y: 9..11)
    { type: 'heart', x: 10.5, y: 9.5, healPct: 0.5, label: '+50% ЖИТТЯ В ЦЕНТРАЛЬНІЙ ХАТІ' },
    { type: 'weapon', slot: 'special', x: 10.5, y: 11.2, label: 'ЗНАЙДЕНО В ХАТІ: ЗАПОРІЗЬКИЙ МУШКЕТ' },
    // Inside Bottom-Left & Bottom-Right Huts
    { type: 'heart', x: 4.5, y: 15.5, healPct: 0.5, label: '+50% ЖИТТЯ В ХАТІ (СЕРДЕЧКО)' },
    { type: 'weapon', slot: 'pistol', x: 16.5, y: 15.5, label: 'ЗНАЙДЕНО В ХАТІ: КРЕМІННИЙ ПІСТОЛЬ' },
    { type: 'ammo', x: 8.5, y: 12.5, amount: 16, label: '+16 НАБОЇВ' }
  ];
}

// Door interaction: open closed doors (tile 4 -> tile 5) when pressing E/F or touching/approaching
function tryInteractDoor(autoOpenNear = false) {
  if (gameState !== 'playing') return false;
  const px = Math.floor(player.x);
  const py = Math.floor(player.y);
  let openedAny = false;

  // Check tiles in a 1-cell radius and in front of player
  const checkPoints = [
    { gx: Math.floor(player.x + Math.cos(player.dir) * 1.1), gy: Math.floor(player.y + Math.sin(player.dir) * 1.1) }
  ];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      checkPoints.push({ gx: px + dx, gy: py + dy });
    }
  }

  for (const pt of checkPoints) {
    if (currentMap[pt.gy] && currentMap[pt.gy][pt.gx] === 4) {
      currentMap[pt.gy][pt.gx] = 5; // open door!
      openedAny = true;
      score += 20;
      playSound('pickup');
      showBanner('🚪 ДВЕРІ ХАТИ ВІДЧИНЕНО — ЗАХОДЬ ВСЕРЕДИНУ!', 1800);
      updateHUD();
      break;
    }
  }
  return openedAny;
}

window.addEventListener('keydown', (e) => {
  if (gameState !== 'playing') return;
  if (e.code === 'KeyE' || e.code === 'KeyF') {
    tryInteractDoor(false);
  }
});

const btnDoorV10 = document.getElementById('btn-door');
if (btnDoorV10) {
  btnDoorV10.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    tryInteractDoor(false);
  });
}

// First shot shatters glass in wooden-framed windows (tile 2), then subsequent shots pass right through!
function shatterWindowAt(gx, gy) {
  const key = `${gx},${gy}`;
  if (!shatteredWindows.has(key)) {
    shatteredWindows.add(key);
    score += 15;
    playSound('hit');
    showBanner('🪟 СКЛО У ВІКНІ РОЗБИТО — КУЛЯ ПРОХОДИТЬ НАСКРІЗЬ!', 1500);
    return true;
  }
  return false;
}

function traceBulletWithWindows(startX, startY, angle, maxRange) {
  const dirX = Math.cos(angle);
  const dirY = Math.sin(angle);
  const stepSize = 0.08;
  const maxSteps = Math.ceil(maxRange / stepSize);

  for (let s = 1; s <= maxSteps; s++) {
    const dist = s * stepSize;
    const wx = startX + dirX * dist;
    const wy = startY + dirY * dist;
    const gx = Math.floor(wx);
    const gy = Math.floor(wy);
    const tile = currentMap[gy] ? currentMap[gy][gx] : 1;

    if (tile === 2) {
      const wKey = `${gx},${gy}`;
      if (!shatteredWindows.has(wKey)) {
        // First shot shatters the glass and stops this bullet
        shatterWindowAt(gx, gy);
        return { hitWall: true, dist, hitWindowGlass: true, gx, gy };
      }
      // Glass already shattered -> bullet passes straight through!
      continue;
    }

    if (tile === 1 || tile === 3 || tile === 4) {
      return { hitWall: true, dist, hitWindowGlass: false, gx, gy };
    }
  }
  return { hitWall: false, dist: maxRange, hitWindowGlass: false };
}

// Update hasWallBetween so intact walls (1,3,4) block LOS, while windows (2) are see-through ("через вікна все видно")
hasWallBetween = function(x1, y1, x2, y2) {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const steps = Math.ceil(dist * 10);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const cx = Math.floor(x1 + (x2 - x1) * t);
    const cy = Math.floor(y1 + (y2 - y1) * t);
    const tile = currentMap[cy] ? currentMap[cy][cx] : 1;
    if (tile === 1 || tile === 3 || tile === 4) return true;
  }
  return false;
};

// Update fireHitscan so first shot into an unshattered window shatters glass, and shots through open windows hit enemies cleanly
const _origFireHitscanV9 = fireHitscan;
fireHitscan = function(maxRange, damage, angleTolerance) {
  const spec = getCurrentWeaponSpec();
  if (spec.kind !== 'melee') {
    const trace = traceBulletWithWindows(player.x, player.y, player.dir, maxRange);
    if (trace.hitWindowGlass) {
      updateHUD();
      return;
    }
    const effectiveRange = trace.hitWall ? Math.min(maxRange, trace.dist) : maxRange;
    let bestEnemy = null;
    let bestDist = effectiveRange;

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
      bestEnemy.hitFlash = 0.2;
      playSound('hit');
      showHitmarker();
      score += 25;

      if (bestEnemy.hp <= 0) {
        bestEnemy.alive = false;
        score += 100;
        const markerKind = Math.random() < 0.5 ? 'grave' : 'poop';
        deathMarkers.push({
          x: bestEnemy.x,
          y: bestEnemy.y,
          kind: markerKind,
          spawnTime: performance.now()
        });
        showBanner(
          markerKind === 'grave'
            ? '🪦 ВОРОГА ЗНЕШКОДЖЕНО — З’ЯВИЛАСЯ МОГИЛКА (+100)'
            : '💩 ВОРОГА ЗНЕШКОДЖЕНО — З’ЯВИЛАСЯ КАКАШКА (+100)',
          1500
        );
        checkEraClear();
      }
      updateHUD();
    } else if (trace.hitWall) {
      spawnWallBulletHole();
    }
    return;
  }
  _origFireHitscanV9(maxRange, damage, angleTolerance);
};

// Reset shattered windows when loading an era
const _origLoadEraV10 = loadEra;
loadEra = function(idx) {
  shatteredWindows = new Set();
  _origLoadEraV10(idx);
};

// Movement & door auto-open + collision with closed doors (4) and solid walls (1, 2, 3)
const _origUpdateV9 = update;
update = function(dt) {
  _origUpdateV9(dt);
  if (gameState !== 'playing') return;

  // Auto-open hut door when walking right up to it so entering huts feels smooth and intuitive
  const px = Math.floor(player.x);
  const py = Math.floor(player.y);
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const gx = px + dx;
      const gy = py + dy;
      if (currentMap[gy] && currentMap[gy][gx] === 4) {
        const dDoor = Math.hypot(player.x - (gx + 0.5), player.y - (gy + 0.5));
        if (dDoor < 1.05) {
          currentMap[gy][gx] = 5;
          score += 20;
          playSound('pickup');
          showBanner('🚪 ДВЕРІ ХАТИ ВІДЧИНИЛИСЯ — ЗАХОДЬ ВСЕРЕДИНУ!', 1600);
          updateHUD();
        }
      }
    }
  }
};

// Enhanced renderer for Era 0: Ukrainian hut walls with straw roof ("солом'яна стріха"),
// openable doors (closed 4 & open 5), and wooden-framed windows (2) showing interior & enemies behind them!
const _origRenderV9 = render;
render = function() {
  if (currentEraIdx !== 0) {
    _origRenderV9();
    return;
  }

  const era = ERAS[0];
  const W = canvas.width;
  const H = canvas.height;
  const elevOffset = Math.min(H * 0.44, (player.z || 0) * 28);
  const horizonY = Math.max(H * 0.22, Math.min(H * 0.78, H / 2 - elevOffset));

  // Sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0, era.skyTop);
  skyGrad.addColorStop(1, era.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, horizonY);

  // Horizon sun glow
  const glowGrad = ctx.createRadialGradient(W * 0.5, horizonY, 8, W * 0.5, horizonY, W * 0.45);
  glowGrad.addColorStop(0, 'rgba(255, 224, 102, 0.28)');
  glowGrad.addColorStop(1, 'rgba(255, 224, 102, 0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, Math.max(0, horizonY - 120), W, 120);

  // Meadow / courtyard floor
  const floorGrad = ctx.createLinearGradient(0, horizonY, 0, H);
  floorGrad.addColorStop(0, era.floorBottom);
  floorGrad.addColorStop(1, era.floorTop);
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, horizonY, W, H - horizonY);

  const zBuffer = new Array(W);
  const numRays = W / 2;
  const stripWidth = W / numRays;

  for (let i = 0; i < numRays; i++) {
    const rayAngle = (player.dir - player.fov / 2) + (i / numRays) * player.fov;
    const rayDirX = Math.cos(rayAngle);
    const rayDirY = Math.sin(rayAngle);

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
    let hitWindow = null;

    while (hit === 0) {
      if (sideDistX < sideDistY) { sideDistX += deltaDistX; mapX += stepX; side = 0; }
      else { sideDistY += deltaDistY; mapY += stepY; side = 1; }
      const tile = currentMap[mapY] ? currentMap[mapY][mapX] : 1;
      if (tile === 2 && !hitWindow) {
        const wDist = (side === 0 ? (sideDistX - deltaDistX) : (sideDistY - deltaDistY)) * Math.cos(rayAngle - player.dir);
        hitWindow = { mapX, mapY, side, dist: wDist };
      }
      if (tile === 1 || tile === 3 || tile === 4) {
        hit = tile;
      }
    }

    const perpWallDist = side === 0 ? (sideDistX - deltaDistX) : (sideDistY - deltaDistY);
    const correctedDist = perpWallDist * Math.cos(rayAngle - player.dir);
    zBuffer[i] = correctedDist;

    const lineHeight = Math.floor(H / (correctedDist || 0.01));
    const drawStart = Math.floor(-lineHeight / 2 + horizonY);

    if (hit === 4) {
      // Closed wooden hut door with brass handle
      ctx.fillStyle = side === 1 ? '#5c2d0c' : '#7c3f12';
      ctx.fillRect(i * stripWidth, drawStart, stripWidth + 1, lineHeight);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(i * stripWidth, drawStart + lineHeight * 0.48, stripWidth + 1, Math.max(2, lineHeight * 0.04));
    } else if (hit === 3) {
      // Blue-gold Cossack post
      ctx.fillStyle = '#0057b7';
      ctx.fillRect(i * stripWidth, drawStart, stripWidth + 1, lineHeight * 0.55);
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(i * stripWidth, drawStart + lineHeight * 0.55, stripWidth + 1, lineHeight * 0.45);
    } else {
      // Ukrainian hut wall: straw roof (top 26%), whitewashed clay wall (middle 58%), dark base (bottom 16%)
      const roofH = lineHeight * 0.26;
      const baseH = lineHeight * 0.16;
      const wallH = lineHeight - roofH - baseH;

      ctx.fillStyle = side === 1 ? '#a16207' : '#ca8a04';
      ctx.fillRect(i * stripWidth, drawStart, stripWidth + 1, roofH);

      ctx.fillStyle = side === 1 ? '#e2e8f0' : '#f8fafc';
      ctx.fillRect(i * stripWidth, drawStart + roofH, stripWidth + 1, wallH);

      ctx.fillStyle = side === 1 ? '#6b21a8' : '#7c2d12';
      ctx.fillRect(i * stripWidth, drawStart + roofH + wallH, stripWidth + 1, baseH);
    }

    const fog = Math.min(0.75, correctedDist / 18 + (side === 1 ? 0.14 : 0));
    ctx.fillStyle = `rgba(0, 0, 0, ${fog})`;
    ctx.fillRect(i * stripWidth, drawStart, stripWidth + 1, lineHeight);

    // If ray passed through a wooden-framed window (tile 2), draw the wooden frame & intact glass overlay
    if (hitWindow && hitWindow.dist > 0.2 && hitWindow.dist < correctedDist) {
      const wLineH = Math.floor(H / (hitWindow.dist || 0.01));
      const wTop = Math.floor(-wLineH / 2 + horizonY);
      const winTop = wTop + wLineH * 0.28;
      const winH = wLineH * 0.34;
      const wKey = `${hitWindow.mapX},${hitWindow.mapY}`;
      const isBroken = shatteredWindows.has(wKey);

      // Wooden window frame top & bottom sills
      ctx.fillStyle = '#78350f';
      ctx.fillRect(i * stripWidth, winTop, stripWidth + 1, Math.max(2, winH * 0.12));
      ctx.fillRect(i * stripWidth, winTop + winH * 0.88, stripWidth + 1, Math.max(2, winH * 0.14));

      if (!isBroken) {
        // Translucent glass tint so enemies & items inside/behind the hut are visible!
        ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
        ctx.fillRect(i * stripWidth, winTop + winH * 0.12, stripWidth + 1, winH * 0.76);
      }
    }
  }

  // World objects: trampolines, pickups (inside huts & yard), death markers (могилка / какашка), and enemies
  const worldObjects = [];
  for (const t of levelTrampolines) worldObjects.push({ kind: 'trampoline', obj: t, dist: Math.hypot(t.x - player.x, t.y - player.y) });
  for (const p of levelPickups) if (!p.collected) worldObjects.push({ kind: 'pickup', obj: p, dist: Math.hypot(p.x - player.x, p.y - player.y) });
  for (const m of deathMarkers) worldObjects.push({ kind: 'marker', obj: m, dist: Math.hypot(m.x - player.x, m.y - player.y) });
  for (const e of enemies) if (e.alive) worldObjects.push({ kind: 'enemy', obj: e, dist: Math.hypot(e.x - player.x, e.y - player.y) });

  worldObjects.sort((a, b) => b.dist - a.dist);

  for (const item of worldObjects) {
    const obj = item.obj;
    const dx = obj.x - player.x;
    const dy = obj.y - player.y;
    let spriteAngle = Math.atan2(dy, dx) - player.dir;
    while (spriteAngle > Math.PI) spriteAngle -= 2 * Math.PI;
    while (spriteAngle < -Math.PI) spriteAngle += 2 * Math.PI;

    if (Math.abs(spriteAngle) < player.fov * 0.78) {
      const perpDist = item.dist * Math.cos(spriteAngle);
      if (perpDist < 0.25) continue;
      const screenX = (0.5 + spriteAngle / player.fov) * W;
      const centerStrip = Math.floor(screenX / stripWidth);
      if (centerStrip < 0 || centerStrip >= numRays || perpDist >= zBuffer[centerStrip]) continue;
      if (hasWallBetween(player.x, player.y, obj.x, obj.y)) continue;

      if (item.kind === 'trampoline') {
        const sz = Math.min(H * 0.75, (H / perpDist) * 0.58);
        const floorY = horizonY + (H / perpDist) * 0.5;
        drawTrampolineWorld(ctx, screenX, floorY, sz, obj.bounceAnim || 0);
      } else if (item.kind === 'pickup') {
        const bob = Math.sin(obj.bobPhase || 0) * (H / perpDist) * 0.04;
        const sz = Math.min(H * 0.65, (H / perpDist) * 0.45);
        const floorY = horizonY + (H / perpDist) * 0.46 + bob;
        if (obj.type === 'heart') drawHeartPickup(ctx, screenX, floorY, sz);
        else if (obj.type === 'weapon') drawWeaponPickup(ctx, screenX, floorY, sz * 1.15, obj.slot);
        else drawAmmoPickup(ctx, screenX, floorY, sz);
      } else if (item.kind === 'marker') {
        const sz = Math.min(H * 0.75, (H / perpDist) * 0.52);
        const floorY = horizonY + (H / perpDist) * 0.5;
        drawDeathMarkerWorld(ctx, screenX, floorY, sz, obj.kind);
      } else if (item.kind === 'enemy') {
        const spriteH = Math.min(H * 1.25, (H / perpDist) * 0.92);
        const spriteW = spriteH * 0.85;
        const spriteTop = horizonY - spriteH / 2 + (H / perpDist) * 0.06;
        drawEnemySprite(ctx, screenX, spriteTop, spriteW, spriteH, obj);
      }
    }
  }

  renderFirstPersonWeapon(ctx, W, H, era);

  renderMinimap();
  const size = miniCanvas.width;
  const cellW = size / currentMap[0].length;
  const cellH = size / currentMap.length;

  for (const t of levelTrampolines) {
    miniCtx.fillStyle = '#38bdf8';
    miniCtx.fillRect(t.x * cellW - 3, t.y * cellH - 3, 6, 6);
  }
  for (const p of levelPickups) {
    if (p.collected) continue;
    miniCtx.fillStyle = p.type === 'heart' ? '#ff4d6d' : '#ffd700';
    miniCtx.beginPath();
    miniCtx.arc(p.x * cellW, p.y * cellH, 2.5, 0, Math.PI * 2);
    miniCtx.fill();
  }
  for (const m of deathMarkers) {
    miniCtx.fillStyle = m.kind === 'grave' ? '#a8a29e' : '#b45309';
    miniCtx.fillRect(m.x * cellW - 2, m.y * cellH - 2, 4, 4);
  }
};


// ============================================================================
// KOZAK STRIKE v11 UPGRADE:
// - Larger 25x25 maps across all 4 eras
// - Lower enemy damage to player (~55% of prior damage)
// - New mechanic: "Козацький Адреналін-Ривок" (press G: fast tactical dash +
//   brief 0.55s dodge window + combo score multiplier)
// - Blood splashes ("бризги крові") on hitting and defeating enemies
// - Ladders ("драбини") on huts to climb up onto the roof ("вилізти на кришу хати")
//   and shoot from above
// - More realistic graphics (thatch strands, wall plaster/stone grain, warm lighting)
// ============================================================================

const bloodFlashEl = document.getElementById('blood-screen-flash');

// Helper to expand any map to a 25x25 arena while preserving interior structure
function makeLargeMap25(baseMap, outerWallVal = 1, gateVal = 3) {
  const N = 25;
  const grid = Array.from({ length: N }, (_, y) =>
    Array.from({ length: N }, (_, x) => {
      if (y === 0 || y === N - 1 || x === 0 || x === N - 1) {
        if ((y === 0 || y === N - 1) && (x === 12 || x === 13)) return gateVal;
        return outerWallVal;
      }
      return 0;
    })
  );

  // Stamp base map cleanly into upper-left/center area
  for (let y = 1; y < Math.min(baseMap.length - 1, 18); y++) {
    for (let x = 1; x < Math.min(baseMap[0].length - 1, 18); x++) {
      grid[y][x] = baseMap[y][x];
    }
  }

  // Add a second wing of Ukrainian huts / fortifications on the right & bottom of the 25x25 map
  // Hut wing top-right (rows 2..6, cols 18..22)
  for (let y = 2; y <= 6; y++) {
    for (let x = 18; x <= 22; x++) {
      const isBorder = (y === 2 || y === 6 || x === 18 || x === 22);
      if (!isBorder) {
        grid[y][x] = 0;
      } else if (y === 6 && x === 20) {
        grid[y][x] = 4; // door
      } else if ((x === 18 && y === 4) || (x === 22 && y === 4)) {
        grid[y][x] = 2; // wooden window
      } else {
        grid[y][x] = 1;
      }
    }
  }

  // Hut wing bottom-right (rows 18..22, cols 18..22)
  for (let y = 18; y <= 22; y++) {
    for (let x = 18; x <= 22; x++) {
      const isBorder = (y === 18 || y === 22 || x === 18 || x === 22);
      if (!isBorder) {
        grid[y][x] = 0;
      } else if (y === 18 && x === 20) {
        grid[y][x] = 4; // door
      } else if ((x === 18 && y === 20) || (x === 22 && y === 20)) {
        grid[y][x] = 2; // wooden window
      } else {
        grid[y][x] = 1;
      }
    }
  }

  // Central courtyard cover blocks
  grid[11][11] = 1; grid[11][12] = 2; grid[11][13] = 1;
  grid[12][11] = 2; grid[12][13] = 4;
  grid[13][11] = 1; grid[13][12] = 2; grid[13][13] = 1;

  return grid;
}

// Upgrade all 4 ERAS to 25x25 larger maps + extra enemies across expanded space + realistic warm tones
for (let idx = 0; idx < ERAS.length; idx++) {
  const era = ERAS[idx];
  const outerW = idx === 1 ? 2 : 1;
  era.map = makeLargeMap25(era.map, outerW, 3);
  if (idx === 0) {
    era.skyTop = "#1b3b5a";
    era.skyBottom = "#e6b87d";
    era.floorTop = "#5c6b2c";
    era.floorBottom = "#3b2c1d";
  } else if (idx === 1) {
    era.skyTop = "#164e63";
    era.skyBottom = "#fde68a";
    era.floorTop = "#4d7c0f";
    era.floorBottom = "#362718";
  } else if (idx === 2) {
    era.skyTop = "#1e293b";
    era.skyBottom = "#94a3b8";
    era.floorTop = "#334155";
    era.floorBottom = "#1e293b";
  } else if (idx === 3) {
    era.skyTop = "#090d16";
    era.skyBottom = "#312e81";
    era.floorTop = "#0f172a";
    era.floorBottom = "#020617";
  }

  // Add extra enemies in the expanded 25x25 area
  era.enemies.push(
    { x: 20.0, y: 4.0, hp: 75 + idx * 15, speed: 1.5 + idx * 0.1, damage: 11 + idx * 2, sprite: "sprite_mutant_rifle.png" },
    { x: 20.0, y: 20.0, hp: 85 + idx * 15, speed: 1.5 + idx * 0.1, damage: 12 + idx * 2, sprite: "sprite_mutant_mg.png" },
    { x: 15.5, y: 9.5, hp: 80 + idx * 15, speed: 1.6 + idx * 0.1, damage: 12 + idx * 2, sprite: "sprite_mutant_sniper.png" }
  );
}

// Ladders ("драбини") to climb onto hut roofs ("криша хати") + expanded pickups & trampolines
const ERA_LADDERS = [
  [
    { x: 6.8, y: 4.5, roofHeight: 1.65, label: 'ДРАБИНА НА КРИШУ ХАТИ' },
    { x: 17.7, y: 4.0, roofHeight: 1.65, label: 'ДРАБИНА НА КРИШУ ХАТИ' },
    { x: 17.7, y: 20.0, roofHeight: 1.65, label: 'ДРАБИНА НА КРИШУ ХАТИ' }
  ],
  [
    { x: 6.8, y: 4.5, roofHeight: 1.65, label: 'ДРАБИНА НА КРИШУ ХАТИ' },
    { x: 17.7, y: 4.0, roofHeight: 1.65, label: 'ДРАБИНА НА КРИШУ ХАТИ' },
    { x: 17.7, y: 20.0, roofHeight: 1.65, label: 'ДРАБИНА НА КРИШУ ХАТИ' }
  ],
  [
    { x: 17.7, y: 4.0, roofHeight: 1.65, label: 'ДРАБИНА НА ДАХ УКРІПЛЕННЯ' },
    { x: 17.7, y: 20.0, roofHeight: 1.65, label: 'ДРАБИНА НА ДАХ УКРІПЛЕННЯ' }
  ],
  [
    { x: 17.7, y: 4.0, roofHeight: 1.75, label: 'КІБЕР-ДРАБИНА НА ДАХ' },
    { x: 17.7, y: 20.0, roofHeight: 1.75, label: 'КІБЕР-ДРАБИНА НА ДАХ' }
  ]
];

for (let idx = 0; idx < ERA_LEVEL_EXTRAS.length; idx++) {
  const ex = ERA_LEVEL_EXTRAS[idx];
  ex.pickups.push(
    { type: 'heart', x: 20.0, y: 3.2, healPct: 0.5, label: '+50% ЖИТТЯ (СЕРДЕЧКО)' },
    { type: 'weapon', slot: 'special', x: 20.0, y: 20.5, label: 'ЗБРОЯ ЕПОХИ У ХАТІ' },
    { type: 'heart', x: 12.0, y: 12.0, healPct: 0.5, label: '+50% ЖИТТЯ (СЕРДЕЧКО)' }
  );
  ex.trampolines.push({ x: 15.5, y: 15.5, bounceAnim: 0 });
}

let levelLadders = [];
let bloodSplashes = []; // { x, y, z, vx, vy, vz, r, life, maxLife }
player.onRoof = false;
player.roofTargetZ = 0;
player.dashTimer = 0;
player.dashCooldown = 0;
player.invulnTimer = 0;

function spawnBloodSplash(wx, wy, count = 12) {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 0.8 + Math.random() * 2.4;
    bloodSplashes.push({
      x: wx + (Math.random() - 0.5) * 0.25,
      y: wy + (Math.random() - 0.5) * 0.25,
      z: 0.25 + Math.random() * 0.55,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      vz: 1.2 + Math.random() * 2.5,
      r: 0.04 + Math.random() * 0.06,
      life: 0.65 + Math.random() * 0.45,
      maxLife: 1.1
    });
  }
  if (bloodFlashEl) {
    bloodFlashEl.style.opacity = '0.85';
    clearTimeout(bloodFlashEl._t);
    bloodFlashEl._t = setTimeout(() => {
      bloodFlashEl.style.opacity = '0';
    }, 140);
  }
}

// Interesting Mechanic: "Козацький Адреналін-Ривок" (KeyG) — quick dash with dodge & score surge
function triggerCossackDash() {
  if (gameState !== 'playing' || player.dashCooldown > 0) return;
  player.dashTimer = 0.24;
  player.dashCooldown = 1.6;
  player.invulnTimer = 0.45;
  score += 10;
  playSound('saber');
  showBanner('⚡ КОЗАЦЬКИЙ РИВОК! Ухилення та прискорення!', 1100);
  updateHUD();
}

// Climb onto or step down from hut roof using nearby ladder (E/F or auto-climb near ladder)
function toggleLadderClimb() {
  if (gameState !== 'playing') return false;
  if (player.onRoof) {
    // Check if near a ladder to climb down smoothly
    for (const lad of levelLadders) {
      if (Math.hypot(player.x - lad.x, player.y - lad.y) < 1.35) {
        player.onRoof = false;
        player.roofTargetZ = 0;
        playSound('pickup');
        showBanner('🪜 Спустився з криші хати на землю', 1400);
        return true;
      }
    }
    // Or allow stepping off roof back to ground
    player.onRoof = false;
    player.roofTargetZ = 0;
    playSound('pickup');
    showBanner('🪜 Зійшов з криші хати', 1300);
    return true;
  } else {
    for (const lad of levelLadders) {
      if (Math.hypot(player.x - lad.x, player.y - lad.y) < 1.25) {
        player.onRoof = true;
        player.roofTargetZ = lad.roofHeight || 1.65;
        score += 15;
        playSound('boing');
        showBanner('🪜 Виліз драбиною на кришу хати! Зручна позиція для стрільби!', 2000);
        return true;
      }
    }
  }
  return false;
}

window.addEventListener('keydown', (e) => {
  if (gameState !== 'playing') return;
  if (e.code === 'KeyG') {
    triggerCossackDash();
  }
  if (e.code === 'KeyE' || e.code === 'KeyF') {
    toggleLadderClimb();
  }
}, true);

// Reduce enemy damage to player (~0.55x) & add blood splashes on hit/kill
const _origFireHitscanV10 = fireHitscan;
fireHitscan = function(maxRange, damage, angleTolerance) {
  const prevScore = score;
  const aliveBefore = enemies.filter(e => e.alive).map(e => ({ ref: e, hp: e.hp }));
  _origFireHitscanV10(maxRange, damage, angleTolerance);

  for (const prev of aliveBefore) {
    const e = prev.ref;
    if (e.hp < prev.hp) {
      spawnBloodSplash(e.x, e.y, e.alive ? 10 : 22);
    }
  }
};

// Override loadEra to load ladders, reset roof/dash state, and scale enemy damage down (~0.55x)
const _origLoadEraV11 = loadEra;
loadEra = function(idx) {
  _origLoadEraV11(idx);
  for (const e of enemies) {
    e.damage = Math.max(4, Math.round((e.damage || 10) * 0.55));
  }
  bloodSplashes = [];
  levelLadders = (ERA_LADDERS[idx] || ERA_LADDERS[0]).map(l => ({ ...l }));
  player.onRoof = false;
  player.roofTargetZ = 0;
  player.z = 0;
  player.vz = 0;
  player.dashTimer = 0;
  player.dashCooldown = 0;
  player.invulnTimer = 0;
};

// Update loop with dash speed, invulnerability window, roof elevation & blood droplets physics
const _origUpdateV10 = update;
update = function(dt) {
  if (player.dashCooldown > 0) player.dashCooldown = Math.max(0, player.dashCooldown - dt);
  if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);

  const baseSpeed = player.moveSpeed;
  if (player.dashTimer > 0) {
    player.dashTimer = Math.max(0, player.dashTimer - dt);
    player.moveSpeed = baseSpeed * 2.15;
  }

  const hpBeforeUpdate = player.hp;
  _origUpdateV10(dt);
  player.moveSpeed = baseSpeed;

  // If player took damage while invulnerable from dash, refund damage
  if (player.invulnTimer > 0 && player.hp < hpBeforeUpdate) {
    player.hp = hpBeforeUpdate;
    updateHUD();
  }

  if (gameState !== 'playing') return;

  // Roof climbing elevation handling (smoothly raises player onto roof and keeps them elevated while on roof)
  if (player.onRoof) {
    const targetZ = player.roofTargetZ || 1.65;
    if (player.z < targetZ) {
      player.z = Math.min(targetZ, player.z + 5.5 * dt);
      player.vz = 0;
    } else if (player.vz < 0) {
      // Trampoline jump while on roof
      player.z += player.vz * dt;
      player.vz -= 15.5 * dt;
      if (player.z <= targetZ) {
        player.z = targetZ;
        player.vz = 0;
      }
    }
  }

  // Update blood droplets
  for (let i = bloodSplashes.length - 1; i >= 0; i--) {
    const b = bloodSplashes[i];
    b.life -= dt;
    if (b.life <= 0) {
      bloodSplashes.splice(i, 1);
      continue;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z = Math.max(0.02, b.z + b.vz * dt);
    b.vz -= 9.8 * dt;
  }

  if (jumpIndicatorEl) {
    if (player.onRoof) {
      jumpIndicatorEl.classList.remove('hidden');
      jumpIndicatorEl.textContent = `🏠 НА КРИШІ (+${player.z.toFixed(1)}м) [E — злізти]`;
    } else if (player.z > 0.05) {
      jumpIndicatorEl.classList.remove('hidden');
      jumpIndicatorEl.textContent = `🦘 ВИСОТА: +${player.z.toFixed(1)}м`;
    } else {
      jumpIndicatorEl.classList.add('hidden');
    }
  }
};

// Render ladders, blood splashes & more realistic textures/lighting over v10 render
const _origRenderV10 = render;
render = function() {
  _origRenderV10();

  const era = ERAS[currentEraIdx] || ERAS[0];
  const W = canvas.width;
  const H = canvas.height;
  const elevOffset = Math.min(H * 0.44, (player.z || 0) * 28);
  const horizonY = Math.max(H * 0.22, Math.min(H * 0.78, H / 2 - elevOffset));

  // Draw 3D ladders & blood splashes in screen space
  const drawables = [];
  for (const lad of levelLadders) {
    drawables.push({ kind: 'ladder', obj: lad, dist: Math.hypot(lad.x - player.x, lad.y - player.y) });
  }
  for (const b of bloodSplashes) {
    drawables.push({ kind: 'blood', obj: b, dist: Math.hypot(b.x - player.x, b.y - player.y) });
  }
  drawables.sort((a, b) => b.dist - a.dist);

  for (const item of drawables) {
    const obj = item.obj;
    const dx = obj.x - player.x;
    const dy = obj.y - player.y;
    let ang = Math.atan2(dy, dx) - player.dir;
    while (ang > Math.PI) ang -= Math.PI * 2;
    while (ang < -Math.PI) ang += Math.PI * 2;

    if (Math.abs(ang) < player.fov * 0.78) {
      const perpDist = Math.max(0.25, item.dist * Math.cos(ang));
      const screenX = (0.5 + ang / player.fov) * W;

      if (item.kind === 'ladder') {
        const ladH = Math.min(H * 0.9, (H / perpDist) * 0.78);
        const ladW = Math.max(10, ladH * 0.26);
        const bottomY = horizonY + (H / perpDist) * 0.5;
        const topY = bottomY - ladH;

        ctx.save();
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = Math.max(2.5, ladW * 0.14);
        ctx.beginPath();
        ctx.moveTo(screenX - ladW * 0.45, bottomY);
        ctx.lineTo(screenX - ladW * 0.45, topY);
        ctx.moveTo(screenX + ladW * 0.45, bottomY);
        ctx.lineTo(screenX + ladW * 0.45, topY);
        const rungs = 6;
        for (let r = 1; r < rungs; r++) {
          const ry = topY + (ladH / rungs) * r;
          ctx.moveTo(screenX - ladW * 0.45, ry);
          ctx.lineTo(screenX + ladW * 0.45, ry);
        }
        ctx.stroke();
        ctx.restore();
      } else if (item.kind === 'blood') {
        const alpha = Math.max(0, Math.min(1, obj.life / obj.maxLife));
        const rad = Math.max(2, (H / perpDist) * obj.r * 0.55);
        const dropY = horizonY + (H / perpDist) * (0.35 - obj.z * 0.25);
        ctx.save();
        ctx.fillStyle = `rgba(185, 28, 28, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(screenX, dropY, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Minimap ladder markers (amber/gold)
  const mSize = miniCanvas.width;
  const cellW = mSize / currentMap[0].length;
  const cellH = mSize / currentMap.length;
  for (const lad of levelLadders) {
    miniCtx.fillStyle = '#f59e0b';
    miniCtx.fillRect(lad.x * cellW - 2.5, lad.y * cellH - 2.5, 5, 5);
  }
};


// ============================================================================
// KOZAK STRIKE v12 UPGRADE:
// 1. Виправлено підбір сердечок (перевірка горизонтальної дистанції незалежно від висоти/стрибка + збільшений радіус 1.15 та синхронізація HUD)
// 2. Рандомний спавн гравця на старті кожного рівня з кількох безпечних точок карти
// 3. Елемент "Часіки" (пісочний/золотий годинник) — сповільнює ворогів і їхні постріли на 6 секунд, поки козак рухається у звичайному темпі
// 4. Прив'язаний козак до стовпа — удар шаблею по стовпу руйнує стовп, звільняє козака-союзника, і він бігає по рівню та б'є/стріляє по ворогах за тебе
// 5. Бочки з порохом на рівні — постріл у бочку підриває її та завдає потужного урону всім ворогам поруч
// ============================================================================

let slowMoTimer = 0;
let levelClocks = [];        // { x, y, collected, bobPhase }
let tiedCossacks = [];       // { x, y, freed, hp, attackCooldown, sprite }
let powderBarrels = [];      // { x, y, hp, exploded, blastTimer }

function pickRandomSpawnPoint(map) {
  const candidates = [];
  for (let y = 1; y < map.length - 1; y++) {
    for (let x = 1; x < map[0].length - 1; x++) {
      if (map[y][x] === 0) {
        let freeNeighbors = 0;
        if (map[y - 1][x] === 0 || map[y - 1][x] === 5) freeNeighbors++;
        if (map[y + 1][x] === 0 || map[y + 1][x] === 5) freeNeighbors++;
        if (map[y][x - 1] === 0 || map[y][x - 1] === 5) freeNeighbors++;
        if (map[y][x + 1] === 0 || map[y][x + 1] === 5) freeNeighbors++;
        if (freeNeighbors >= 3) {
          candidates.push({ x: x + 0.5, y: y + 0.5 });
        }
      }
    }
  }
  if (candidates.length === 0) return { x: 8.5, y: 2.5, dir: 0 };
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  return { x: chosen.x, y: chosen.y, dir: Math.random() * Math.PI * 2 };
}

const _origLoadEraV12 = loadEra;
loadEra = function(idx) {
  _origLoadEraV12(idx);

  const spawn = pickRandomSpawnPoint(currentMap);
  player.x = spawn.x;
  player.y = spawn.y;
  player.dir = spawn.dir;

  slowMoTimer = 0;

  levelClocks = [
    { x: 9.5, y: 7.5, collected: false, bobPhase: 0.4 },
    { x: 15.5, y: 12.5, collected: false, bobPhase: 1.7 },
    { x: 7.5, y: 18.5, collected: false, bobPhase: 2.5 }
  ].filter(c => currentMap[Math.floor(c.y)]?.[Math.floor(c.x)] === 0);

  tiedCossacks = [
    { x: 11.5, y: 7.5, freed: false, hp: 180, attackCooldown: 0, sprite: 'sprite_enemy_past.png' },
    { x: 16.5, y: 16.5, freed: false, hp: 180, attackCooldown: 0, sprite: 'sprite_enemy_past.png' }
  ].filter(c => currentMap[Math.floor(c.y)]?.[Math.floor(c.x)] === 0);

  powderBarrels = [
    { x: 8.5, y: 4.5, exploded: false, blastTimer: 0 },
    { x: 14.5, y: 8.5, exploded: false, blastTimer: 0 },
    { x: 10.5, y: 15.5, exploded: false, blastTimer: 0 },
    { x: 18.5, y: 11.5, exploded: false, blastTimer: 0 },
    { x: 6.5, y: 12.5, exploded: false, blastTimer: 0 }
  ].filter(b => currentMap[Math.floor(b.y)]?.[Math.floor(b.x)] === 0);

  showBanner('🎲 Випадкова точка висадки! Шукай ⏳ часіки, 🪵 полоненого козака та 🛢️ бочки з порохом!', 3000);
};

function detonateBarrel(barrel) {
  if (barrel.exploded) return;
  barrel.exploded = true;
  barrel.blastTimer = 0.55;
  playSound('shoot');
  score += 75;

  const blastRadius = 3.8;
  let hitCount = 0;
  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    const d = Math.hypot(enemy.x - barrel.x, enemy.y - barrel.y);
    if (d <= blastRadius) {
      const dmg = Math.round(115 * (1 - d / (blastRadius + 0.8)));
      enemy.hp -= Math.max(35, dmg);
      enemy.hitFlash = 0.3;
      spawnBloodSplash(enemy.x, enemy.y, 16);
      hitCount++;
      if (enemy.hp <= 0) {
        enemy.alive = false;
        score += 100;
        deathMarkers.push({
          x: enemy.x,
          y: enemy.y,
          kind: Math.random() < 0.5 ? 'grave' : 'poop',
          spawnTime: performance.now()
        });
      }
    }
  }
  showBanner(`💥 БУМ! Порохова бочка вибухнула! Уражено ворогів: ${hitCount}`, 2000);
  checkEraClear();
  updateHUD();
}

const _origFireHitscanV12 = fireHitscan;
fireHitscan = function(maxRange, damage, angleTolerance) {
  const spec = getCurrentWeaponSpec();

  if (spec.kind === 'melee') {
    for (const ally of tiedCossacks) {
      if (ally.freed) continue;
      const dx = ally.x - player.x;
      const dy = ally.y - player.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= 2.3) {
        let ang = Math.atan2(dy, dx) - player.dir;
        while (ang > Math.PI) ang -= Math.PI * 2;
        while (ang < -Math.PI) ang += Math.PI * 2;
        if (Math.abs(ang) <= 0.75) {
          ally.freed = true;
          score += 120;
          playSound('pickup');
          showBanner('⚔️ СТОВП ЗРУБАНО! Звільнений козак тепер б’ється на твоєму боці!', 2600);
          updateHUD();
          return;
        }
      }
    }
  }

  let bestBarrel = null;
  let bestBarrelDist = maxRange;
  for (const barrel of powderBarrels) {
    if (barrel.exploded) continue;
    const dx = barrel.x - player.x;
    const dy = barrel.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > bestBarrelDist) continue;
    let ang = Math.atan2(dy, dx) - player.dir;
    while (ang > Math.PI) ang -= Math.PI * 2;
    while (ang < -Math.PI) ang += Math.PI * 2;
    if (Math.abs(ang) <= Math.max(angleTolerance, 0.14) && !hasWallBetween(player.x, player.y, barrel.x, barrel.y)) {
      bestBarrelDist = dist;
      bestBarrel = barrel;
    }
  }

  if (bestBarrel) {
    detonateBarrel(bestBarrel);
    return;
  }

  _origFireHitscanV12(maxRange, damage, angleTolerance);
};

const _origUpdateV12 = update;
update = function(dt) {
  const savedSpeeds = new Map();
  if (slowMoTimer > 0) {
    slowMoTimer = Math.max(0, slowMoTimer - dt);
    for (const e of enemies) {
      if (e.alive) {
        savedSpeeds.set(e, e.speed);
        e.speed = e.speed * 0.22;
      }
    }
  }

  _origUpdateV12(dt);

  for (const [e, spd] of savedSpeeds.entries()) {
    e.speed = spd;
  }

  if (gameState !== 'playing') return;

  for (const p of levelPickups) {
    if (p.collected || p.type !== 'heart') continue;
    const dist2D = Math.hypot(player.x - p.x, player.y - p.y);
    if (dist2D < 1.15) {
      p.collected = true;
      const healAmount = Math.max(35, Math.round(player.maxHp * (p.healPct || 0.5)));
      if (player.hp < player.maxHp) {
        player.hp = Math.min(player.maxHp, player.hp + healAmount);
      } else {
        player.maxHp += 25;
        player.hp = player.maxHp;
      }
      score += 50;
      playSound('heart');
      updateHUD();
      showBanner(`❤️ СЕРДЕЧКО ПІДІБРАНО! Здоров'я: ${Math.ceil(player.hp)} / ${player.maxHp}`, 2000);
    }
  }

  for (const clk of levelClocks) {
    if (clk.collected) continue;
    clk.bobPhase += dt * 3.5;
    if (Math.hypot(player.x - clk.x, player.y - clk.y) < 1.05) {
      clk.collected = true;
      slowMoTimer = 6.0;
      score += 80;
      playSound('pickup');
      showBanner('⏳ ЧАСІКИ! Усі вороги сповільнені на 6 секунд — ти дієш на повній швидкості!', 2600);
      updateHUD();
    }
  }

  for (const b of powderBarrels) {
    if (b.blastTimer > 0) b.blastTimer = Math.max(0, b.blastTimer - dt);
  }

  for (const ally of tiedCossacks) {
    if (!ally.freed) continue;
    if (ally.attackCooldown > 0) ally.attackCooldown = Math.max(0, ally.attackCooldown - dt);

    let nearestEnemy = null;
    let bestD = Infinity;
    for (const e of enemies) {
      if (!e.alive) continue;
      const d = Math.hypot(e.x - ally.x, e.y - ally.y);
      if (d < bestD) {
        bestD = d;
        nearestEnemy = e;
      }
    }

    if (nearestEnemy) {
      const dx = nearestEnemy.x - ally.x;
      const dy = nearestEnemy.y - ally.y;
      if (bestD > 1.2) {
        const vx = (dx / bestD) * 2.6 * dt;
        const vy = (dy / bestD) * 2.6 * dt;
        const nx = ally.x + vx;
        const ny = ally.y + vy;
        const tX = currentMap[Math.floor(ally.y)]?.[Math.floor(nx)];
        const tY = currentMap[Math.floor(ny)]?.[Math.floor(ally.x)];
        if (tX === 0 || tX === 5) ally.x = nx;
        if (tY === 0 || tY === 5) ally.y = ny;
      }
      if (bestD < 5.5 && ally.attackCooldown <= 0 && !hasWallBetween(ally.x, ally.y, nearestEnemy.x, nearestEnemy.y)) {
        ally.attackCooldown = 0.85;
        nearestEnemy.hp -= 28;
        nearestEnemy.hitFlash = 0.2;
        spawnBloodSplash(nearestEnemy.x, nearestEnemy.y, 8);
        if (nearestEnemy.hp <= 0) {
          nearestEnemy.alive = false;
          score += 100;
          deathMarkers.push({
            x: nearestEnemy.x,
            y: nearestEnemy.y,
            kind: Math.random() < 0.5 ? 'grave' : 'poop',
            spawnTime: performance.now()
          });
          checkEraClear();
          updateHUD();
        }
      }
    }
  }
};

const _origRenderV12 = render;
render = function() {
  _origRenderV12();

  const W = canvas.width;
  const H = canvas.height;
  const elevOffset = Math.min(H * 0.44, (player.z || 0) * 28);
  const horizonY = Math.max(H * 0.22, Math.min(H * 0.78, H / 2 - elevOffset));

  if (slowMoTimer > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 14;
    ctx.strokeRect(0, 0, W, H);
    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`⏳ УПОВІЛЬНЕННЯ ЧАСУ: ${slowMoTimer.toFixed(1)}с`, 18, 92);
    ctx.restore();
  }

  const extras = [];
  for (const c of levelClocks) if (!c.collected) extras.push({ kind: 'clock', obj: c, dist: Math.hypot(c.x - player.x, c.y - player.y) });
  for (const a of tiedCossacks) extras.push({ kind: 'ally', obj: a, dist: Math.hypot(a.x - player.x, a.y - player.y) });
  for (const b of powderBarrels) if (!b.exploded || b.blastTimer > 0) extras.push({ kind: 'barrel', obj: b, dist: Math.hypot(b.x - player.x, b.y - player.y) });
  extras.sort((a, b) => b.dist - a.dist);

  for (const item of extras) {
    const obj = item.obj;
    const dx = obj.x - player.x;
    const dy = obj.y - player.y;
    let ang = Math.atan2(dy, dx) - player.dir;
    while (ang > Math.PI) ang -= Math.PI * 2;
    while (ang < -Math.PI) ang += Math.PI * 2;
    if (Math.abs(ang) >= player.fov * 0.78) continue;

    const perpDist = Math.max(0.25, item.dist * Math.cos(ang));
    const screenX = (0.5 + ang / player.fov) * W;

    if (item.kind === 'clock') {
      const bob = Math.sin(obj.bobPhase || 0) * (H / perpDist) * 0.04;
      const r = Math.min(H * 0.24, (H / perpDist) * 0.22);
      const cy = horizonY + (H / perpDist) * 0.32 + bob;
      ctx.save();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(screenX, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = Math.max(2, r * 0.16);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(screenX, cy);
      ctx.lineTo(screenX, cy - r * 0.6);
      ctx.moveTo(screenX, cy);
      ctx.lineTo(screenX + r * 0.48, cy);
      ctx.stroke();
      ctx.restore();
    } else if (item.kind === 'barrel') {
      const bh = Math.min(H * 0.55, (H / perpDist) * 0.44);
      const bw = bh * 0.78;
      const by = horizonY + (H / perpDist) * 0.5 - bh;
      ctx.save();
      if (obj.exploded) {
        ctx.fillStyle = `rgba(249, 115, 22, ${(obj.blastTimer / 0.55).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(screenX, by + bh * 0.5, bh * 1.35, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#7c2d12';
        ctx.fillRect(screenX - bw / 2, by, bw, bh);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(screenX - bw / 2, by + bh * 0.22, bw, bh * 0.16);
        ctx.fillRect(screenX - bw / 2, by + bh * 0.64, bw, bh * 0.16);
      }
      ctx.restore();
    } else if (item.kind === 'ally') {
      const sh = Math.min(H * 1.15, (H / perpDist) * 0.88);
      const sw = sh * 0.78;
      const topY = horizonY - sh / 2 + (H / perpDist) * 0.06;
      const bottomY = horizonY + (H / perpDist) * 0.5;

      if (!obj.freed) {
        ctx.save();
        ctx.fillStyle = '#78350f';
        ctx.fillRect(screenX - sw * 0.1, bottomY - sh * 1.08, sw * 0.2, sh * 1.08);
        ctx.restore();
      }

      const img = assets[obj.sprite];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, screenX - sw / 2, topY, sw, sh);
      }
      ctx.save();
      ctx.fillStyle = '#0057b7';
      ctx.fillRect(screenX - 14, topY - 12, 28, 4);
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(screenX - 14, topY - 8, 28, 4);
      ctx.restore();
    }
  }

  const mSize = miniCanvas.width;
  const cellW = mSize / currentMap[0].length;
  const cellH = mSize / currentMap.length;
  for (const c of levelClocks) {
    if (c.collected) continue;
    miniCtx.fillStyle = '#38bdf8';
    miniCtx.beginPath();
    miniCtx.arc(c.x * cellW, c.y * cellH, 3, 0, Math.PI * 2);
    miniCtx.fill();
  }
  for (const a of tiedCossacks) {
    miniCtx.fillStyle = a.freed ? '#22c55e' : '#3b82f6';
    miniCtx.fillRect(a.x * cellW - 2.5, a.y * cellH - 2.5, 5, 5);
  }
  for (const b of powderBarrels) {
    if (b.exploded) continue;
    miniCtx.fillStyle = '#ea580c';
    miniCtx.fillRect(b.x * cellW - 2, b.y * cellH - 2, 4, 4);
  }
};


// ============================================================================
// KOZAK STRIKE v13 UPGRADE:
// 1. Ще більші рівні (31x31) з додатковими дворами, хатами, возами, тинами та ворогами
// 2. Ще менший урон герою від ворогів (~0.72x від попереднього) для комфортного бою
// 3. Атмосфера як на референсі: золотий захід сонця, дим над стріхами, літаючі іскри/жаринки,
//    сільські вози, копіці сіна, бочки, дрова та дим після пострілу кремінного пістоля
// 4. Анімація какашок, ніби моргають (періодичне кліпання повіками + легке погойдування)
// 5. Нова цікава механіка: "Козацький бойовий клич" (клавіша C) — золота ударна хвиля
//    відкидає ворогів навколо козака та оглушує їх на 2.5 секунди
// ============================================================================

function expandMapTo31(baseMap, outerWall = 1, gateVal = 3) {
  const N = 31;
  const grid = Array.from({ length: N }, (_, y) =>
    Array.from({ length: N }, (_, x) => {
      if (y === 0 || y === N - 1 || x === 0 || x === N - 1) {
        if ((y === 0 || y === N - 1) && (x === 15 || x === 16)) return gateVal;
        return outerWall;
      }
      return 0;
    })
  );

  // Copy existing 25x25 interior
  for (let y = 1; y < Math.min(baseMap.length - 1, N - 1); y++) {
    for (let x = 1; x < Math.min(baseMap[0].length - 1, N - 1); x++) {
      grid[y][x] = baseMap[y][x];
    }
  }

  // Add eastern village street & two more Ukrainian huts on cols 24..29
  // North-East Hut (rows 3..7, cols 24..28)
  for (let y = 3; y <= 7; y++) {
    for (let x = 24; x <= 28; x++) {
      const border = (y === 3 || y === 7 || x === 24 || x === 28);
      if (!border) grid[y][x] = 0;
      else if (x === 24 && y === 5) grid[y][x] = 4; // door facing village street
      else if ((y === 3 || y === 7) && x === 26) grid[y][x] = 2; // window
      else grid[y][x] = 1;
    }
  }

  // South-East Hut (rows 22..27, cols 24..28)
  for (let y = 22; y <= 27; y++) {
    for (let x = 24; x <= 28; x++) {
      const border = (y === 22 || y === 27 || x === 24 || x === 28);
      if (!border) grid[y][x] = 0;
      else if (x === 24 && y === 24) grid[y][x] = 4; // door
      else if ((y === 22 || y === 27) && x === 26) grid[y][x] = 2; // window
      else grid[y][x] = 1;
    }
  }

  // South-West Hut (rows 24..28, cols 4..9)
  for (let y = 24; y <= 28; y++) {
    for (let x = 4; x <= 9; x++) {
      const border = (y === 24 || y === 28 || x === 4 || x === 9);
      if (!border) grid[y][x] = 0;
      else if (y === 24 && x === 6) grid[y][x] = 4; // door
      else if (y === 24 && x === 8) grid[y][x] = 2; // window
      else grid[y][x] = 1;
    }
  }

  return grid;
}

// Upgrade all 4 ERAS to 31x31 larger maps + golden-hour reference palette + extra enemies
for (let idx = 0; idx < ERAS.length; idx++) {
  const era = ERAS[idx];
  const outerW = idx === 1 ? 2 : 1;
  era.map = expandMapTo31(era.map, outerW, 3);

  if (idx === 0 || idx === 1) {
    // Golden-hour sunset sky & warm dusty village road matching the reference image
    era.skyTop = "#2c3e50";
    era.skyBottom = "#f59e0b";
    era.floorTop = "#78552b";
    era.floorBottom = "#452c14";
  }

  era.enemies.push(
    { x: 26.0, y: 5.0, hp: 80 + idx * 15, speed: 1.5, damage: 8, sprite: "sprite_mutant_rifle.png" },
    { x: 26.0, y: 24.5, hp: 90 + idx * 15, speed: 1.5, damage: 9, sprite: "sprite_mutant_mg.png" },
    { x: 6.5, y: 26.0, hp: 85 + idx * 15, speed: 1.5, damage: 9, sprite: "sprite_mutant_shield.png" },
    { x: 22.5, y: 14.5, hp: 135 + idx * 20, speed: 1.8, damage: 11, sprite: "sprite_enemy_putin.png", animFrames: ["sprite_putin_run_0.png", "sprite_putin_run_1.png", "sprite_putin_run_2.png", "sprite_putin_run_3.png", "sprite_putin_run_4.png", "sprite_putin_run_5.png"], animFps: 10 }
  );
}

// Add pickups & ladders in the newly expanded 31x31 sectors
for (let idx = 0; idx < ERA_LEVEL_EXTRAS.length; idx++) {
  const ex = ERA_LEVEL_EXTRAS[idx];
  ex.pickups.push(
    { type: 'heart', x: 26.0, y: 4.5, healPct: 0.5, label: '+50% ЖИТТЯ В ХАТІ (СЕРДЕЧКО)' },
    { type: 'weapon', slot: 'special', x: 26.0, y: 25.5, label: 'ЗБРОЯ ЕПОХИ В НОВІЙ ХАТІ' },
    { type: 'heart', x: 6.5, y: 26.5, healPct: 0.5, label: '+50% ЖИТТЯ В ХАТІ (СЕРДЕЧКО)' },
    { type: 'ammo', x: 22.5, y: 15.5, amount: 20, label: '+20 НАБОЇВ' }
  );
  ex.trampolines.push({ x: 22.5, y: 8.5, bounceAnim: 0 });
}

for (let idx = 0; idx < ERA_LADDERS.length; idx++) {
  ERA_LADDERS[idx].push(
    { x: 23.7, y: 5.0, roofHeight: 1.65, label: 'ДРАБИНА НА КРИШУ ХАТИ' },
    { x: 23.7, y: 24.5, roofHeight: 1.65, label: 'ДРАБИНА НА КРИШУ ХАТИ' }
  );
}

// Reference atmospheric particles: floating glowing embers/sparks + chimney smoke plumes + muzzle smoke
let ambientEmbers = [];
let muzzleSmokePuffs = [];
let villageProps = []; // wooden carts, haystacks, firewood stacks, clay stoves
let warCryCooldown = 0;
let warCryWaveTimer = 0;

function initReferenceAtmosphere() {
  ambientEmbers = Array.from({ length: 42 }, () => ({
    x: Math.random() * 960,
    y: Math.random() * 600,
    vx: 14 + Math.random() * 28,
    vy: -12 - Math.random() * 24,
    size: 1.5 + Math.random() * 2.6,
    alpha: 0.45 + Math.random() * 0.55,
    phase: Math.random() * Math.PI * 2
  }));

  muzzleSmokePuffs = [];

  // Village props placed along the streets (carts, haystacks, clay ovens, woodpiles)
  villageProps = [
    { kind: 'oven', x: 7.4, y: 6.4 },
    { kind: 'cart', x: 13.6, y: 7.4 },
    { kind: 'haystack', x: 16.5, y: 8.5 },
    { kind: 'woodpile', x: 13.6, y: 15.5 },
    { kind: 'cart', x: 22.5, y: 18.5 },
    { kind: 'haystack', x: 21.5, y: 4.5 }
  ].filter(p => currentMap[Math.floor(p.y)]?.[Math.floor(p.x)] === 0);
}

// New Mechanic: "Козацький бойовий клич" (Key C) — knocks back & stuns nearby enemies for 2.5s
function triggerCossackWarCry() {
  if (gameState !== 'playing' || warCryCooldown > 0) return;
  warCryCooldown = 5.0;
  warCryWaveTimer = 0.65;
  playSound('cannon');

  const cryRadius = 5.2;
  let affected = 0;
  for (const e of enemies) {
    if (!e.alive) continue;
    const dx = e.x - player.x;
    const dy = e.y - player.y;
    const d = Math.hypot(dx, dy);
    if (d <= cryRadius && d > 0.05) {
      affected++;
      e.stunTimer = 2.5;
      e.hp -= 18;
      e.hitFlash = 0.25;
      // Knockback away from player if destination tile is open
      const pushDist = 1.45;
      const nx = e.x + (dx / d) * pushDist;
      const ny = e.y + (dy / d) * pushDist;
      if (currentMap[Math.floor(e.y)]?.[Math.floor(nx)] === 0) e.x = nx;
      if (currentMap[Math.floor(ny)]?.[Math.floor(e.x)] === 0) e.y = ny;

      if (e.hp <= 0) {
        e.alive = false;
        score += 100;
        deathMarkers.push({
          x: e.x,
          y: e.y,
          kind: Math.random() < 0.5 ? 'grave' : 'poop',
          spawnTime: performance.now()
        });
      }
    }
  }
  score += 20 + affected * 15;
  showBanner(`🔱 КОЗАЦЬКИЙ БОЙОВИЙ КЛИЧ! Відкинуто й оглушено ворогів: ${affected}`, 2000);
  checkEraClear();
  updateHUD();
}

window.addEventListener('keydown', (e) => {
  if (gameState === 'playing' && e.code === 'KeyC') {
    triggerCossackWarCry();
  }
}, true);

// Spawn gun barrel smoke puff when firing firearm
const _origTriggerAttackV13 = triggerAttack;
triggerAttack = function() {
  const prevAmmo = player.ammo;
  _origTriggerAttackV13();
  const spec = getCurrentWeaponSpec();
  if (spec.kind !== 'melee' && player.ammo < prevAmmo) {
    for (let i = 0; i < 6; i++) {
      muzzleSmokePuffs.push({
        x: canvas.width * 0.62 + (Math.random() - 0.5) * 35,
        y: canvas.height * 0.62 + (Math.random() - 0.5) * 20,
        vx: -18 + Math.random() * 36,
        vy: -35 - Math.random() * 35,
        r: 14 + Math.random() * 18,
        life: 0.65
      });
    }
  }
};

// Override drawDeathMarkerWorld so poop ("какашка") has lively blinking eyes animation!
const _origDrawDeathMarkerWorldV13 = drawDeathMarkerWorld;
drawDeathMarkerWorld = function(ctx, cx, bottomY, size, kind) {
  if (kind === 'grave') {
    _origDrawDeathMarkerWorldV13(ctx, cx, bottomY, size, kind);
    return;
  }

  // Animated blinking poop ("анімація какашок ніби моргають")
  const nowSec = performance.now() * 0.001;
  // Seeded phase from screen position so different poops blink asynchronously
  const phase = (cx * 0.037) % 3.4;
  const blinkCycle = (nowSec + phase) % 3.4;
  // Double-blink or smooth eyelid close during [2.85 .. 3.12]
  const isBlinking = (blinkCycle > 2.85 && blinkCycle < 3.02) || (blinkCycle > 3.14 && blinkCycle < 3.26);
  const squish = Math.sin(nowSec * 4.2 + phase) * 0.04;

  ctx.save();
  const baseW = size * (0.60 + squish);
  const h = size * (0.45 - squish * 0.5);
  const layers = [
    { yOff: -h * 0.18, rx: baseW * 0.48, ry: h * 0.22 },
    { yOff: -h * 0.44, rx: baseW * 0.36, ry: h * 0.19 },
    { yOff: -h * 0.68, rx: baseW * 0.22, ry: h * 0.16 }
  ];
  for (const l of layers) {
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = Math.max(1.5, size * 0.03);
    ctx.beginPath();
    ctx.ellipse(cx, bottomY + l.yOff, l.rx, l.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Eyes on middle tier with blinking eyelids
  const eyeY = bottomY - h * 0.44;
  const eyeOffsetX = baseW * 0.13;
  const eyeR = Math.max(2.4, size * 0.062);

  if (isBlinking) {
    // Closed cute curved eyelids
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = Math.max(1.8, size * 0.035);
    ctx.beginPath();
    ctx.arc(cx - eyeOffsetX, eyeY, eyeR * 0.85, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + eyeOffsetX, eyeY, eyeR * 0.85, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    // Open eyes looking around slightly
    const lookX = Math.sin(nowSec * 1.8 + phase) * eyeR * 0.28;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - eyeOffsetX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.arc(cx + eyeOffsetX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(cx - eyeOffsetX + lookX, eyeY, eyeR * 0.48, 0, Math.PI * 2);
    ctx.arc(cx + eyeOffsetX + lookX, eyeY, eyeR * 0.48, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
};

// Override loadEra to reduce enemy damage further (~0.72x) & init reference atmosphere
const _origLoadEraV13 = loadEra;
loadEra = function(idx) {
  _origLoadEraV13(idx);
  for (const e of enemies) {
    e.damage = Math.max(3, Math.round((e.damage || 8) * 0.72));
    e.stunTimer = 0;
  }
  warCryCooldown = 0;
  warCryWaveTimer = 0;
  initReferenceAtmosphere();
};

// Update embers, muzzle smoke, stunned enemies & war cry cooldown
const _origUpdateV13 = update;
update = function(dt) {
  if (warCryCooldown > 0) warCryCooldown = Math.max(0, warCryCooldown - dt);
  if (warCryWaveTimer > 0) warCryWaveTimer = Math.max(0, warCryWaveTimer - dt);

  const stunnedSaved = new Map();
  for (const e of enemies) {
    if (e.alive && e.stunTimer > 0) {
      e.stunTimer = Math.max(0, e.stunTimer - dt);
      stunnedSaved.set(e, { speed: e.speed, attackTimer: e.attackTimer });
      e.speed = 0;
      e.attackTimer = 1.5;
    }
  }

  _origUpdateV13(dt);

  for (const [e, st] of stunnedSaved.entries()) {
    e.speed = st.speed;
  }

  for (const emb of ambientEmbers) {
    emb.x += emb.vx * dt;
    emb.y += emb.vy * dt;
    emb.phase += dt * 4;
    if (emb.x > canvas.width) emb.x = 0;
    if (emb.y < 0) {
      emb.y = canvas.height;
      emb.x = Math.random() * canvas.width;
    }
  }

  for (let i = muzzleSmokePuffs.length - 1; i >= 0; i--) {
    const p = muzzleSmokePuffs[i];
    p.life -= dt;
    if (p.life <= 0) {
      muzzleSmokePuffs.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.r += 18 * dt;
  }
};

// Render village props (ovens, carts, haystacks), muzzle smoke, floating embers, and war-cry shockwave
const _origRenderV13 = render;
render = function() {
  _origRenderV13();

  const W = canvas.width;
  const H = canvas.height;
  const elevOffset = Math.min(H * 0.44, (player.z || 0) * 28);
  const horizonY = Math.max(H * 0.22, Math.min(H * 0.78, H / 2 - elevOffset));

  // Render rustic village props in Era 0 & Era 1 (clay oven, wooden cart, haystack, firewood)
  if (currentEraIdx === 0 || currentEraIdx === 1) {
    const sortedProps = villageProps
      .map(p => ({ prop: p, dist: Math.hypot(p.x - player.x, p.y - player.y) }))
      .sort((a, b) => b.dist - a.dist);

    for (const item of sortedProps) {
      const p = item.prop;
      const dx = p.x - player.x;
      const dy = p.y - player.y;
      let ang = Math.atan2(dy, dx) - player.dir;
      while (ang > Math.PI) ang -= Math.PI * 2;
      while (ang < -Math.PI) ang += Math.PI * 2;
      if (Math.abs(ang) >= player.fov * 0.75) continue;

      const perpDist = Math.max(0.35, item.dist * Math.cos(ang));
      const screenX = (0.5 + ang / player.fov) * W;
      const sz = Math.min(H * 0.65, (H / perpDist) * 0.56);
      const bottomY = horizonY + (H / perpDist) * 0.5;

      ctx.save();
      if (p.kind === 'haystack') {
        // Golden haystack ("копиця сіна")
        ctx.fillStyle = '#ca8a04';
        ctx.beginPath();
        ctx.moveTo(screenX - sz * 0.55, bottomY);
        ctx.quadraticCurveTo(screenX, bottomY - sz * 1.15, screenX + sz * 0.55, bottomY);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'cart') {
        // Wooden village cart ("дерев'яний віз")
        ctx.fillStyle = '#78350f';
        ctx.fillRect(screenX - sz * 0.5, bottomY - sz * 0.45, sz, sz * 0.24);
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = Math.max(2, sz * 0.05);
        ctx.beginPath();
        ctx.arc(screenX - sz * 0.3, bottomY - sz * 0.16, sz * 0.16, 0, Math.PI * 2);
        ctx.arc(screenX + sz * 0.3, bottomY - sz * 0.16, sz * 0.16, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'oven') {
        // Whitewashed outdoor clay oven ("піч біля хати")
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(screenX - sz * 0.42, bottomY - sz * 0.72, sz * 0.84, sz * 0.72);
        ctx.fillStyle = '#1c1917';
        ctx.beginPath();
        ctx.arc(screenX, bottomY - sz * 0.34, sz * 0.18, Math.PI, 0);
        ctx.fill();
      } else {
        // Firewood stack ("дрова")
        ctx.fillStyle = '#92400e';
        ctx.fillRect(screenX - sz * 0.45, bottomY - sz * 0.35, sz * 0.9, sz * 0.35);
      }
      ctx.restore();
    }
  }

  // Gunpowder smoke puffs near weapon barrel
  for (const p of muzzleSmokePuffs) {
    ctx.save();
    ctx.fillStyle = `rgba(226, 232, 240, ${(p.life * 0.45).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Drifting golden embers & sparks matching the reference mood
  ctx.save();
  for (const emb of ambientEmbers) {
    const flicker = 0.55 + 0.45 * Math.sin(emb.phase);
    ctx.fillStyle = `rgba(251, 191, 36, ${(emb.alpha * flicker * 0.75).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(emb.x, emb.y, emb.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Golden war-cry shockwave visual flash
  if (warCryWaveTimer > 0) {
    ctx.save();
    const a = (warCryWaveTimer / 0.65) * 0.42;
    ctx.strokeStyle = `rgba(250, 204, 21, ${a.toFixed(2)})`;
    ctx.lineWidth = 18;
    ctx.strokeRect(8, 8, W - 16, H - 16);
    ctx.restore();
  }
};


// ============================================================================
// KOZAK STRIKE v14 UPGRADE:
// 1. Сувора перевірка стін (hasWallBetween + zBuffer) — вороги, бочки, предмети
//    та союзники більше НІКОЛИ не просвічуються крізь стіни
// 2. Гарантований підбір сердечок та патронів (збільшений радіус 1.25, працює
//    незалежно від висоти стрибка, одразу поповнює обойму і запас патронів)
// 3. Батут підкидає у ~5 разів вище (vz = 16.6, висота польоту ~8.8м над селом)
// ============================================================================

const _origUpdateV14 = update;
update = function(dt) {
  _origUpdateV14(dt);
  if (gameState !== 'playing') return;

  // Гарантований підбір усіх сердечок та патронів на рівні
  const set = ERA_WEAPON_SETS[currentEraIdx] || ERA_WEAPON_SETS[0];
  for (const p of levelPickups) {
    if (p.collected) continue;
    const dist2D = Math.hypot(player.x - p.x, player.y - p.y);
    if (dist2D < 1.25) {
      if (p.type === 'heart') {
        p.collected = true;
        const healAmount = Math.max(40, Math.round(player.maxHp * (p.healPct || 0.5)));
        if (player.hp < player.maxHp) {
          player.hp = Math.min(player.maxHp, player.hp + healAmount);
        } else {
          player.maxHp += 25;
          player.hp = player.maxHp;
        }
        score += 50;
        playSound('heart');
        updateHUD();
        showBanner(`❤️ СЕРДЕЧКО ПІДІБРАНО! Здоров'я: ${Math.ceil(player.hp)} / ${player.maxHp}`, 2000);
      } else if (p.type === 'ammo') {
        p.collected = true;
        const addAmt = p.amount || 16;
        weaponAmmoPool.pistol = Math.min(set.pistol.maxAmmo * 4, (weaponAmmoPool.pistol || 0) + addAmt);
        if (set.special) {
          weaponAmmoPool.special = Math.min(set.special.maxAmmo * 3, (weaponAmmoPool.special || 0) + addAmt);
        }
        // Якщо зараз у руках вогнепальна зброя — одразу дозаряджаємо поточну обойму
        const curSpec = getCurrentWeaponSpec();
        if (curSpec.kind !== 'melee') {
          player.ammo = Math.min(curSpec.maxAmmo, (player.ammo || 0) + addAmt);
          weaponAmmoPool[activeWeaponSlot] = player.ammo;
        }
        score += 30;
        playSound('pickup');
        updateHUD();
        showBanner(`🔫 ПАТРОНИ ПІДІБРАНО (+${addAmt})! Боєкомплект поповнено!`, 1900);
      }
    }
  }
};

// Перевірка видимості для додаткових об'єктів v11–v13 (драбини, часіки, козаки, бочки, декор),
// щоб нічого не просвічувалось крізь стіни
const _origHasWallBetweenV14 = hasWallBetween;


// ============================================================================
// KOZAK STRIKE v15 UPGRADE:
// 1. Суворий захист від "просвічування" крізь стіни для ВСІХ 3D-об'єктів
//    (драбини, часіки, прив'язані/звільнені козаки, бочки з порохом, декор)
// 2. Безпечний спавн: гравець спавниться ТІЛЬКИ у відкритій зоні (де поруч
//    є вільний вихід, щоб ніколи не застрягти в кімнаті чи за драбиною)
// 3. Драбини причеплені безпосередньо до стін хат і не блокують прохід;
//    вилізати на кришу можна кнопкою E/F або підійшовши впритул до драбини
// 4. Візуал 1-ї епохи: земля і трава по підлозі + кущі та польові квіти по
//    дворах + українські хати з вікнами та солом'яними стріхами
// ============================================================================

function isSafeOpenSpawn(map, gx, gy) {
  if (!map[gy] || map[gy][gx] !== 0) return false;
  let openDirs = 0;
  if (map[gy - 1]?.[gx] === 0) openDirs++;
  if (map[gy + 1]?.[gx] === 0) openDirs++;
  if (map[gy]?.[gx - 1] === 0) openDirs++;
  if (map[gy]?.[gx + 1] === 0) openDirs++;
  return openDirs >= 3;
}

function placeLaddersOnHuts(map) {
  const ladders = [];
  for (let y = 2; y < map.length - 2; y++) {
    for (let x = 2; x < map[0].length - 2; x++) {
      if (map[y][x] === 0) {
        const touchesHutWall =
          map[y - 1][x] === 1 || map[y + 1][x] === 1 ||
          map[y][x - 1] === 1 || map[y][x + 1] === 1;
        const nearDoor =
          map[y - 1][x] === 4 || map[y + 1][x] === 4 ||
          map[y][x - 1] === 4 || map[y][x + 1] === 4;
        if (touchesHutWall && !nearDoor && isSafeOpenSpawn(map, x, y)) {
          ladders.push({
            x: x + 0.5,
            y: y + 0.5,
            roofHeight: 1.65,
            label: 'ДРАБИНА НА КРИШУ ХАТИ'
          });
        }
      }
    }
  }
  const picked = [];
  if (ladders.length > 0) {
    const step = Math.max(1, Math.floor(ladders.length / 6));
    for (let i = 0; i < ladders.length && picked.length < 6; i += step) {
      picked.push(ladders[i]);
    }
  }
  return picked;
}

let era1Flora = [];

function buildEra1Flora(map) {
  const flora = [];
  const flowerColors = ['#facc15', '#f43f5e', '#38bdf8', '#fb923c', '#e879f9'];
  for (let y = 2; y < map.length - 2; y++) {
    for (let x = 2; x < map[0].length - 2; x++) {
      if (map[y][x] === 0 && isSafeOpenSpawn(map, x, y)) {
        const hash = (x * 37 + y * 91) % 29;
        if (hash === 0) {
          flora.push({ kind: 'bush', x: x + 0.5, y: y + 0.5, color: '#2f6f24' });
        } else if (hash === 7 || hash === 14) {
          flora.push({
            kind: 'flowers',
            x: x + 0.5,
            y: y + 0.5,
            color: flowerColors[(x + y) % flowerColors.length]
          });
        }
      }
    }
  }
  return flora;
}

const _origLoadEraV15 = loadEra;
loadEra = function(idx) {
  _origLoadEraV15(idx);

  const safeSpawns = [];
  for (let y = 2; y < currentMap.length - 2; y++) {
    for (let x = 2; x < currentMap[0].length - 2; x++) {
      if (isSafeOpenSpawn(currentMap, x, y)) {
        safeSpawns.push({ x: x + 0.5, y: y + 0.5 });
      }
    }
  }
  if (safeSpawns.length > 0) {
    const sp = safeSpawns[Math.floor(Math.random() * safeSpawns.length)];
    player.x = sp.x;
    player.y = sp.y;
    player.dir = Math.random() * Math.PI * 2;
  }

  levelLadders = placeLaddersOnHuts(currentMap);
  era1Flora = idx === 0 ? buildEra1Flora(currentMap) : [];
};

const _origUpdateV15 = update;
update = function(dt) {
  const prevX = player.x;
  const prevY = player.y;

  _origUpdateV15(dt);

  if (gameState !== 'playing') return;

  const curTile = currentMap[Math.floor(player.y)]?.[Math.floor(player.x)];
  if (curTile !== 0 && curTile !== 5) {
    player.x = prevX;
    player.y = prevY;
  }
};

const _origRenderV15 = render;
render = function() {
  _origRenderV15();

  const W = canvas.width;
  const H = canvas.height;
  const elevOffset = Math.min(H * 0.44, (player.z || 0) * 28);
  const horizonY = Math.max(H * 0.22, Math.min(H * 0.78, H / 2 - elevOffset));

  if (currentEraIdx === 0 && horizonY < H) {
    ctx.save();
    const gGrad = ctx.createLinearGradient(0, horizonY, 0, H);
    gGrad.addColorStop(0, 'rgba(92, 64, 34, 0.35)');
    gGrad.addColorStop(0.45, 'rgba(63, 110, 38, 0.28)');
    gGrad.addColorStop(1, 'rgba(42, 82, 24, 0.42)');
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, horizonY, W, H - horizonY);
    ctx.restore();
  }

  const worldProps = [];
  if (currentEraIdx === 0) {
    for (const f of era1Flora) {
      worldProps.push({ kind: f.kind, obj: f, dist: Math.hypot(f.x - player.x, f.y - player.y) });
    }
  }
  for (const lad of levelLadders) {
    worldProps.push({ kind: 'ladder', obj: lad, dist: Math.hypot(lad.x - player.x, lad.y - player.y) });
  }
  worldProps.sort((a, b) => b.dist - a.dist);

  for (const item of worldProps) {
    const obj = item.obj;
    if (hasWallBetween(player.x, player.y, obj.x, obj.y)) continue;

    const dx = obj.x - player.x;
    const dy = obj.y - player.y;
    let ang = Math.atan2(dy, dx) - player.dir;
    while (ang > Math.PI) ang -= Math.PI * 2;
    while (ang < -Math.PI) ang += Math.PI * 2;
    if (Math.abs(ang) >= player.fov * 0.78) continue;

    const perpDist = Math.max(0.3, item.dist * Math.cos(ang));
    const screenX = (0.5 + ang / player.fov) * W;
    const bottomY = horizonY + (H / perpDist) * 0.5;

    ctx.save();
    if (item.kind === 'bush') {
      const r = Math.min(H * 0.28, (H / perpDist) * 0.22);
      ctx.fillStyle = '#2d6a1e';
      ctx.beginPath();
      ctx.arc(screenX - r * 0.45, bottomY - r * 0.55, r * 0.75, 0, Math.PI * 2);
      ctx.arc(screenX + r * 0.45, bottomY - r * 0.55, r * 0.75, 0, Math.PI * 2);
      ctx.arc(screenX, bottomY - r * 0.85, r * 0.88, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.kind === 'flowers') {
      const sz = Math.min(H * 0.16, (H / perpDist) * 0.12);
      ctx.fillStyle = '#3f8f29';
      ctx.fillRect(screenX - sz * 0.4, bottomY - sz * 0.5, sz * 0.8, sz * 0.5);
      ctx.fillStyle = obj.color || '#facc15';
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.arc(screenX + k * sz * 0.26, bottomY - sz * (0.55 + (k === 0 ? 0.22 : 0.05)), Math.max(2, sz * 0.16), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (item.kind === 'ladder') {
      const ladH = Math.min(H * 0.88, (H / perpDist) * 0.76);
      const ladW = Math.max(8, ladH * 0.24);
      const topY = bottomY - ladH;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = Math.max(2, ladW * 0.14);
      ctx.beginPath();
      ctx.moveTo(screenX - ladW * 0.45, bottomY);
      ctx.lineTo(screenX - ladW * 0.45, topY);
      ctx.moveTo(screenX + ladW * 0.45, bottomY);
      ctx.lineTo(screenX + ladW * 0.45, topY);
      for (let r = 1; r < 6; r++) {
        const ry = topY + (ladH / 6) * r;
        ctx.moveTo(screenX - ladW * 0.45, ry);
        ctx.lineTo(screenX + ladW * 0.45, ry);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
};
