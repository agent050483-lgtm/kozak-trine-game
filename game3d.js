// ============================================================================
// KOZAK STRIKE 3D v3 (Three.js Edition)
// ============================================================================

const canvas = document.getElementById('scene3d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 190);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const hud = document.getElementById('hud');
const menuOverlay = document.getElementById('menu-overlay');
const endOverlay = document.getElementById('end-overlay');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const fullscreenBtn = document.getElementById('fullscreen-btn');
const menuFullscreenBtn = document.getElementById('menu-fullscreen-btn');
const eraNameEl = document.getElementById('era-name');
const diffBadgeEl = document.getElementById('diff-badge');
const enemiesLeftEl = document.getElementById('enemies-left');
const scoreValEl = document.getElementById('score-val');
const hpFillEl = document.getElementById('hp-fill');
const hpNumEl = document.getElementById('hp-num');
const dashFillEl = document.getElementById('dash-fill');
const dashStatusEl = document.getElementById('dash-status');
const weaponTitleEl = document.getElementById('weapon-title');
const ammoCurEl = document.getElementById('ammo-cur');
const ammoMaxEl = document.getElementById('ammo-max');
const hitmarkerEl = document.getElementById('hitmarker');
const interactPromptEl = document.getElementById('interact-prompt');
const bannerMsgEl = document.getElementById('banner-msg');
const bloodFlashEl = document.getElementById('blood-flash');
const damageFlashEl = document.getElementById('damage-flash');
const miniCanvas = document.getElementById('minimap');
const miniCtx = miniCanvas.getContext('2d');

function toggleFullscreen() {
  const wrapper = document.getElementById('game-wrapper');
  if (!document.fullscreenElement) {
    (wrapper.requestFullscreen || document.documentElement.requestFullscreen).call(wrapper).catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}

function updateFullscreenLabels() {
  const isFs = !!document.fullscreenElement;
  const txt = isFs ? '✕ ВИЙТИ З ПОВНОГО' : '⛶ НА ВЕСЬ ЕКРАН';
  if (fullscreenBtn) fullscreenBtn.textContent = txt;
  if (menuFullscreenBtn) menuFullscreenBtn.textContent = txt;
}

if (fullscreenBtn) fullscreenBtn.addEventListener('click', toggleFullscreen);
if (menuFullscreenBtn) menuFullscreenBtn.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', updateFullscreenLabels);

const DIFFICULTIES = {
  slabak: {
    id: 'slabak',
    label: '🥬 СЛАБАК',
    playerHp: 150,
    maxAmmo: 14,
    enemyHpMult: 0.7,
    enemySpeedMult: 0.78,
    enemyDmgMult: 0.55,
    playerDmgMult: 1.35
  },
  voin: {
    id: 'voin',
    label: '⚔️ ВОЇН',
    playerHp: 100,
    maxAmmo: 10,
    enemyHpMult: 1.0,
    enemySpeedMult: 1.0,
    enemyDmgMult: 1.0,
    playerDmgMult: 1.0
  },
  kharakternyk: {
    id: 'kharakternyk',
    label: '🔱 ХАРАКТЕРНИК',
    playerHp: 80,
    maxAmmo: 8,
    enemyHpMult: 1.4,
    enemySpeedMult: 1.24,
    enemyDmgMult: 1.45,
    playerDmgMult: 0.85
  }
};

let currentDiff = DIFFICULTIES.voin;

document.querySelectorAll('.diff-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const key = btn.getAttribute('data-diff');
    if (DIFFICULTIES[key]) currentDiff = DIFFICULTIES[key];
  });
});

function makePlasterTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#ede4d4';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    g.fillStyle = Math.random() > 0.5 ? 'rgba(180,155,120,0.14)' : 'rgba(255,250,240,0.18)';
    g.fillRect(x, y, 2 + Math.random() * 5, 2 + Math.random() * 5);
  }
  g.fillStyle = '#8b5a36';
  g.beginPath(); g.ellipse(48, 190, 22, 15, 0.2, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(210, 145, 16, 24, -0.3, 0, Math.PI * 2); g.fill();
  const grad = g.createLinearGradient(0, 200, 0, 256);
  grad.addColorStop(0, 'rgba(72,48,28,0)');
  grad.addColorStop(1, 'rgba(62,40,22,0.55)');
  g.fillStyle = grad;
  g.fillRect(0, 200, 256, 56);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeThatchTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#8c6932';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    g.strokeStyle = Math.random() > 0.45 ? '#b68e46' : '#5e431c';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (Math.random() - 0.5) * 4, y + 12 + Math.random() * 14);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeGroundTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#6b4d2b';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * 512, y = Math.random() * 512;
    const r = Math.random();
    if (r < 0.45) g.fillStyle = 'rgba(84, 59, 32, 0.35)';
    else if (r < 0.85) g.fillStyle = 'rgba(130, 98, 56, 0.25)';
    else g.fillStyle = 'rgba(196, 158, 78, 0.32)';
    g.fillRect(x, y, 2 + Math.random() * 6, 1 + Math.random() * 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 28);
  return tex;
}

function makeWoodTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#5c3a1e';
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#3b2310';
  g.lineWidth = 2;
  for (let y = 0; y < 128; y += 16) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeRushnykTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#f8fafc';
  g.fillRect(0, 0, 64, 128);
  g.fillStyle = '#b91c1c';
  for (let y = 8; y < 120; y += 16) {
    g.fillRect(8, y, 48, 6);
    g.fillStyle = '#18181b';
    g.fillRect(14, y + 6, 36, 3);
    g.fillStyle = '#b91c1c';
  }
  return new THREE.CanvasTexture(c);
}

function makeBulletHoleTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(32, 32, 2, 32, 32, 26);
  rad.addColorStop(0, 'rgba(10, 8, 6, 0.96)');
  rad.addColorStop(0.35, 'rgba(35, 25, 18, 0.82)');
  rad.addColorStop(0.65, 'rgba(92, 64, 42, 0.38)');
  rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, 64, 64);
  g.strokeStyle = 'rgba(20, 14, 10, 0.7)';
  g.lineWidth = 1.5;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
    g.beginPath();
    g.moveTo(32 + Math.cos(a) * 6, 32 + Math.sin(a) * 6);
    g.lineTo(32 + Math.cos(a) * (14 + Math.random() * 10), 32 + Math.sin(a) * (14 + Math.random() * 10));
    g.stroke();
  }
  return new THREE.CanvasTexture(c);
}

const texPlaster = makePlasterTexture();
const texThatch = makeThatchTexture();
const texGround = makeGroundTexture();
const texWood = makeWoodTexture();
const texRushnyk = makeRushnykTexture();
const texBulletHole = makeBulletHoleTexture();

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSfx(type) {
  try {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'shoot') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.18);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
      osc.start(now); osc.stop(now + 0.21);
    } else if (type === 'boom') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(24, now + 0.45);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.48);
      osc.start(now); osc.stop(now + 0.5);
    } else if (type === 'saber') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
      osc.start(now); osc.stop(now + 0.16);
    } else if (type === 'door') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.linearRampToValueAtTime(95, now + 0.22);
      gain.gain.setValueAtTime(0.26, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.24);
      osc.start(now); osc.stop(now + 0.25);
    } else if (type === 'hit') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.08);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);
      osc.start(now); osc.stop(now + 0.1);
    } else if (type === 'pickup' || type === 'heart') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(660, now + 0.08);
      osc.frequency.setValueAtTime(880, now + 0.16);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.24);
      osc.start(now); osc.stop(now + 0.25);
    } else if (type === 'boing') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.25);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.26);
      osc.start(now); osc.stop(now + 0.27);
    }
  } catch (e) {}
}

const ERAS = [
  {
    name: "I. ЗАПОРІЗЬКА СІЧ (1650)",
    skyColor: 0xd99b52,
    fogColor: 0xc98842,
    sunColor: 0xffd28a,
    pistolName: "КРЕМІННИЙ ПІСТОЛЬ",
    saberName: "КОЗАЦЬКА ШАБЛЯ"
  },
  {
    name: "II. УКРАЇНСЬКЕ СЕЛО (1918)",
    skyColor: 0xc87d4b,
    fogColor: 0xb56d3e,
    sunColor: 0xffc478,
    pistolName: "МАУЗЕР СІЧОВИКА",
    saberName: "ШАШКА УНР"
  },
  {
    name: "III. СУЧАСНИЙ ФРОНТ (2026)",
    skyColor: 0x5a6b7c,
    fogColor: 0x475569,
    sunColor: 0xfde68a,
    pistolName: "ФОРТ-21 ТАКТИЧНИЙ",
    saberName: "КЛИНОК ЗСУ"
  }
];

let currentEraIdx = 0;
let gameState = 'menu';
let score = 0;

const player = {
  x: 0,
  y: 1.72,
  z: 0,
  vy: 0,
  yaw: 0,
  pitch: 0,
  radius: 0.45,
  speed: 7.4,
  hp: 100,
  maxHp: 100,
  weapon: 'pistol',
  ammo: 10,
  maxAmmo: 10,
  reloading: false,
  reloadTimer: 0,
  attackCooldown: 0,
  recoil: 0,
  bobPhase: 0,
  onRoof: false,
  dashTimer: 0,
  dashCooldown: 0,
  invulnTimer: 0
};

let worldGroup = new THREE.Group();
scene.add(worldGroup);

let colliders = [];
let solidRayMeshes = [];
let bulletDecals = [];
let hutDoors = [];
let huts = [];
let enemies = [];
let pickups = [];
let barrels = [];
let trampolines = [];
let tiedAllies = [];
let bloodParticles = [];
let smokeParticles = [];
let deathMarkers = [];
let emberPoints = null;
let windmillBlades = null;

let slowMoTimer = 0;
let warCryCooldown = 0;

const texLoader = new THREE.TextureLoader();
const loadedTextures = {};
const ALL_SPRITE_FILES = [
  'sprite_enemy_future.png',
  'sprite_enemy_past.png',
  'sprite_enemy_present.png',
  'sprite_enemy_putin.png',
  'sprite_ghoul_run_0.png',
  'sprite_ghoul_run_1.png',
  'sprite_ghoul_run_2.png',
  'sprite_ghoul_run_3.png',
  'sprite_ghoul_run_4.png',
  'sprite_ghoul_run_5.png',
  'sprite_pig_run_0.png',
  'sprite_pig_run_1.png',
  'sprite_pig_run_2.png',
  'sprite_pig_run_3.png',
  'sprite_pig_run_4.png',
  'sprite_pig_run_5.png',
  'sprite_putin_run_0.png',
  'sprite_putin_run_1.png',
  'sprite_putin_run_2.png',
  'sprite_putin_run_3.png',
  'sprite_putin_run_4.png',
  'sprite_putin_run_5.png',
  'sprite_raider_gun_run_0.png',
  'sprite_raider_gun_run_1.png',
  'sprite_raider_gun_run_2.png',
  'sprite_raider_gun_run_3.png',
  'sprite_raider_gun_run_4.png',
  'sprite_raider_gun_run_5.png',
  'sprite_ally_tied.png',
  'sprite_ally_walk_0.png',
  'sprite_ally_walk_1.png',
  'sprite_ally_walk_2.png',
  'sprite_ally_walk_3.png',
  'sprite_ally_walk_4.png',
  'sprite_ally_walk_5.png',
  'sprite_ally_attack_0.png',
  'sprite_ally_attack_1.png',
  'sprite_ally_attack_2.png',
  'sprite_ally_attack_3.png',
  'sprite_ally_attack_4.png',
  'sprite_ally_attack_5.png',
  'sprite_hut_style_0.png',
  'sprite_hut_style_1.png',
  'sprite_hut_style_2.png',
  'sprite_hut_style_3.png',
  'sprite_mutant_mg.png',
  'sprite_mutant_rifle.png',
  'sprite_mutant_rpg.png',
  'sprite_mutant_shield.png',
  'sprite_mutant_sniper.png'
];

function makeFallbackEnemyTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = '#7f1d1d';
  g.fillRect(34, 44, 60, 86);
  g.fillStyle = '#fca5a5';
  g.beginPath(); g.arc(64, 28, 18, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#1f2937';
  g.fillRect(24, 68, 80, 14);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const fallbackEnemyTex = makeFallbackEnemyTexture();

function isTexReady(tex) {
  return Boolean(tex && tex.image && tex.image.width > 0 && tex.image.height > 0);
}

function getSpriteTex(filename) {
  if (!loadedTextures[filename]) {
    const t = texLoader.load(
      filename,
      (loaded) => { loaded.needsUpdate = true; },
      undefined,
      () => { loadedTextures[filename] = fallbackEnemyTex; }
    );
    t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    loadedTextures[filename] = t;
  }
  return loadedTextures[filename];
}

// Preload all enemy & death sprite textures immediately so frames never blink
for (const fname of ALL_SPRITE_FILES) {
  getSpriteTex(fname);
}

const viewmodelGroup = new THREE.Group();
camera.add(viewmodelGroup);
scene.add(camera);

const pistolGroup = new THREE.Group();
const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3317, roughness: 0.55, metalness: 0.1 });
const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.28, metalness: 0.85 });
const steelMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.35, metalness: 0.8 });
const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.85 });
const redTrimMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 });
const skinMat = new THREE.MeshStandardMaterial({ color: 0xd99b72, roughness: 0.65 });

const barrelMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.44, 12), steelMat);
barrelMesh.rotation.x = Math.PI / 2;
barrelMesh.position.set(0.18, -0.17, -0.45);
pistolGroup.add(barrelMesh);

const muzzleRing = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.035, 12), brassMat);
muzzleRing.rotation.x = Math.PI / 2;
muzzleRing.position.set(0.18, -0.17, -0.65);
pistolGroup.add(muzzleRing);

const stockMesh = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.075, 0.38), woodMat);
stockMesh.position.set(0.18, -0.20, -0.40);
pistolGroup.add(stockMesh);

const brassPlate = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.042, 0.16), brassMat);
brassPlate.position.set(0.18, -0.19, -0.36);
pistolGroup.add(brassPlate);

const flintHammer = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.055, 0.035), brassMat);
flintHammer.position.set(0.205, -0.145, -0.32);
flintHammer.rotation.x = -0.35;
pistolGroup.add(flintHammer);

const gripMesh = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.16, 0.075), woodMat);
gripMesh.position.set(0.18, -0.29, -0.24);
gripMesh.rotation.x = 0.45;
pistolGroup.add(gripMesh);

const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.36, 10), sleeveMat);
rightSleeve.rotation.x = Math.PI / 2.4;
rightSleeve.position.set(0.26, -0.38, -0.12);
pistolGroup.add(rightSleeve);

const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.072, 0.38, 10), sleeveMat);
leftSleeve.rotation.x = Math.PI / 2.6, 0, -0.45;
leftSleeve.position.set(-0.04, -0.36, -0.18);
pistolGroup.add(leftSleeve);

const leftCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 10), redTrimMat);
leftCuff.rotation.x = Math.PI / 2.6, 0, -0.45;
leftCuff.position.set(0.03, -0.30, -0.26);
pistolGroup.add(leftCuff);

const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), skinMat);
rightHand.position.set(0.19, -0.26, -0.24);
pistolGroup.add(rightHand);

const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), skinMat);
leftHand.position.set(0.13, -0.25, -0.34);
pistolGroup.add(leftHand);

const muzzleFlashMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.08, 8, 8),
  new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0 })
);
muzzleFlashMesh.position.set(0.18, -0.17, -0.72);
pistolGroup.add(muzzleFlashMesh);

viewmodelGroup.add(pistolGroup);

const saberGroup = new THREE.Group();
const bladeMesh = new THREE.Mesh(
  new THREE.BoxGeometry(0.014, 0.58, 0.042),
  new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 })
);
bladeMesh.position.set(0.26, -0.02, -0.42);
bladeMesh.rotation.set(-0.35, 0.2, -0.25);
saberGroup.add(bladeMesh);

const guardMesh = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 0.14), brassMat);
guardMesh.position.set(0.24, -0.26, -0.34);
guardMesh.rotation.set(-0.35, 0.2, -0.25);
saberGroup.add(guardMesh);

const hiltMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.14, 8), woodMat);
hiltMesh.position.set(0.23, -0.33, -0.31);
hiltMesh.rotation.set(-0.35, 0.2, -0.25);
saberGroup.add(hiltMesh);

saberGroup.visible = false;
viewmodelGroup.add(saberGroup);

function registerSolidTarget(mesh) {
  solidRayMeshes.push(mesh);
}

function spawnBulletDecal(hitPoint, faceNormal, hitObject) {
  if (!hitPoint || !faceNormal) return;
  const decalMat = new THREE.MeshBasicMaterial({
    map: texBulletHole,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2
  });
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), decalMat);
  const normalWorld = faceNormal.clone().transformDirection(hitObject.matrixWorld).normalize();
  decal.position.copy(hitPoint).addScaledVector(normalWorld, 0.012);
  decal.lookAt(decal.position.clone().add(normalWorld));
  decal.rotateZ(Math.random() * Math.PI * 2);

  worldGroup.add(decal);
  bulletDecals.push(decal);
  if (bulletDecals.length > 95) {
    const old = bulletDecals.shift();
    worldGroup.remove(old);
  }
}

function makeFloralMuralTexture(hasBlueTrim = false) {
  const c = document.createElement('canvas');
  c.width = 160; c.height = 320;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 160, 320);
  g.strokeStyle = '#2d6a27';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(80, 305);
  g.quadraticCurveTo(72, 165, 80, 32);
  g.stroke();

  const leafCoords = [[80, 255, -1], [80, 225, 1], [80, 180, -1], [80, 150, 1], [80, 105, -1], [80, 75, 1]];
  g.fillStyle = '#3a8331';
  for (const [lx, ly, dir] of leafCoords) {
    g.beginPath();
    g.ellipse(lx + dir * 22, ly, 20, 9, dir * 0.48, 0, Math.PI * 2);
    g.fill();
  }

  for (const fy of [50, 130, 215]) {
    for (let a = 0; a < 7; a++) {
      const ang = (a / 7) * Math.PI * 2;
      g.fillStyle = hasBlueTrim ? '#dc2626' : '#e11d48';
      g.beginPath();
      g.arc(80 + Math.cos(ang) * 15, fy + Math.sin(ang) * 15, 9, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#facc15';
    g.beginPath();
    g.arc(80, fy, 7.5, 0, Math.PI * 2);
    g.fill();
  }
  return new THREE.CanvasTexture(c);
}

function makeThatchRoofTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#a37b38';
  g.fillRect(0, 0, 256, 256);
  // Layered thatch tiers & golden straw strokes
  for (let tier = 0; tier < 8; tier++) {
    const y0 = tier * 32;
    g.fillStyle = tier % 2 === 0 ? '#b68c43' : '#966f2f';
    g.fillRect(0, y0, 256, 30);
    g.fillStyle = '#6c4d1d';
    g.fillRect(0, y0 + 28, 256, 4);
    for (let s = 0; s < 95; s++) {
      const sx = (s * 29 + tier * 17) % 256;
      g.strokeStyle = s % 3 === 0 ? '#d8b263' : '#7b5822';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(sx, y0);
      g.lineTo(sx + ((s % 5) - 2), y0 + 30);
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function makeStonePlinthTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#5c554d';
  g.fillRect(0, 0, 256, 64);
  const tones = ['#7d7468', '#686055', '#8b8174', '#524b42'];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 8; col++) {
      g.fillStyle = tones[(row * 3 + col) % tones.length];
      const ox = col * 32 + (row % 2) * 14;
      g.beginPath();
      g.roundRect((ox % 256) + 2, row * 21 + 2, 28, 17, 5);
      g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  return tex;
}

function makeBrickChimneyTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#9ca3af';
  g.fillRect(0, 0, 64, 128);
  for (let r = 0; r < 10; r++) {
    for (let col = 0; col < 3; col++) {
      g.fillStyle = (r + col) % 2 === 0 ? '#b45309' : '#9a3412';
      const bx = (col * 22 + (r % 2) * 11) % 64;
      g.fillRect(bx + 1, r * 13 + 1, 19, 10);
    }
  }
  return new THREE.CanvasTexture(c);
}

const texFloralRed = makeFloralMuralTexture(false);
const texFloralBlue = makeFloralMuralTexture(true);
const texRichThatch = makeThatchRoofTexture();
const texStonePlinth = makeStonePlinthTexture();
const texBrickChimney = makeBrickChimneyTexture();


const gltfLoader = (typeof THREE.GLTFLoader !== 'undefined') ? new THREE.GLTFLoader() : null;
const glbModelCache = {};

const EMBEDDED_HUT_GLB_URIS = {
  "model_hut_full_0.glb": "data:model/gltf-binary;base64,Z2xURgIAAAAwSgEAmBkAAEpTT057ImFzc2V0Ijp7InZlcnNpb24iOiIyLjAiLCJnZW5lcmF0b3IiOiJLb3pha1N0cmlrZTNEIEZ1bGwgM0QgSHV0IEJ1aWxkZXIifSwic2NlbmUiOjAsInNjZW5lcyI6W3sibm9kZXMiOlswLDEsMiwzLDQsNV19XSwibm9kZXMiOlt7Im5hbWUiOiJTdG9uZUZvdW5kYXRpb24iLCJtZXNoIjowfSx7Im5hbWUiOiJQbGFzdGVyV2FsbHMiLCJtZXNoIjoxfSx7Im5hbWUiOiJUaW1iZXJBbmRQb3JjaCIsIm1lc2giOjJ9LHsibmFtZSI6IlRoYXRjaGVkUm9vZiIsIm1lc2giOjN9LHsibmFtZSI6IkJyaWNrQ2hpbW5leSIsIm1lc2giOjR9LHsibmFtZSI6IldpbmRvd3NBbmRTaHV0dGVycyIsIm1lc2giOjV9XSwibWVzaGVzIjpbeyJuYW1lIjoiU3RvbmVGb3VuZGF0aW9uIiwicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MCwiTk9STUFMIjoxLCJURVhDT09SRF8wIjoyfSwiaW5kaWNlcyI6MywibWF0ZXJpYWwiOjN9XX0seyJuYW1lIjoiUGxhc3RlcldhbGxzIiwicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6NCwiTk9STUFMIjo1LCJURVhDT09SRF8wIjo2fSwiaW5kaWNlcyI6NywibWF0ZXJpYWwiOjB9XX0seyJuYW1lIjoiVGltYmVyQW5kUG9yY2giLCJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjo4LCJOT1JNQUwiOjksIlRFWENPT1JEXzAiOjEwfSwiaW5kaWNlcyI6MTEsIm1hdGVyaWFsIjoyfV19LHsibmFtZSI6IlRoYXRjaGVkUm9vZiIsInByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjEyLCJOT1JNQUwiOjEzLCJURVhDT09SRF8wIjoxNH0sImluZGljZXMiOjE1LCJtYXRlcmlhbCI6MX1dfSx7Im5hbWUiOiJCcmlja0NoaW1uZXkiLCJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjoxNiwiTk9STUFMIjoxNywiVEVYQ09PUkRfMCI6MTh9LCJpbmRpY2VzIjoxOSwibWF0ZXJpYWwiOjR9XX0seyJuYW1lIjoiV2luZG93c0FuZFNodXR0ZXJzIiwicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MjAsIk5PUk1BTCI6MjEsIlRFWENPT1JEXzAiOjIyfSwiaW5kaWNlcyI6MjMsIm1hdGVyaWFsIjo1fV19XSwibWF0ZXJpYWxzIjpbeyJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlsxLjAsMS4wLDEuMCwxLjBdLCJyb3VnaG5lc3NGYWN0b3IiOjAuODgsIm1ldGFsbGljRmFjdG9yIjowLjAsImJhc2VDb2xvclRleHR1cmUiOnsiaW5kZXgiOjB9fSwiZG91YmxlU2lkZWQiOnRydWV9LHsicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMS4wLDEuMCwxLjAsMS4wXSwicm91Z2huZXNzRmFjdG9yIjowLjk0LCJtZXRhbGxpY0ZhY3RvciI6MC4wLCJiYXNlQ29sb3JUZXh0dXJlIjp7ImluZGV4IjoxfX0sImRvdWJsZVNpZGVkIjp0cnVlfSx7InBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzEuMCwxLjAsMS4wLDEuMF0sInJvdWdobmVzc0ZhY3RvciI6MC44MiwibWV0YWxsaWNGYWN0b3IiOjAuMCwiYmFzZUNvbG9yVGV4dHVyZSI6eyJpbmRleCI6Mn19LCJkb3VibGVTaWRlZCI6dHJ1ZX0seyJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlsxLjAsMS4wLDEuMCwxLjBdLCJyb3VnaG5lc3NGYWN0b3IiOjAuOTIsIm1ldGFsbGljRmFjdG9yIjowLjAsImJhc2VDb2xvclRleHR1cmUiOnsiaW5kZXgiOjN9fSwiZG91YmxlU2lkZWQiOnRydWV9LHsicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMS4wLDEuMCwxLjAsMS4wXSwicm91Z2huZXNzRmFjdG9yIjowLjg2LCJtZXRhbGxpY0ZhY3RvciI6MC4wLCJiYXNlQ29sb3JUZXh0dXJlIjp7ImluZGV4Ijo0fX0sImRvdWJsZVNpZGVkIjp0cnVlfSx7InBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzEuMCwxLjAsMS4wLDEuMF0sInJvdWdobmVzc0ZhY3RvciI6MC42NSwibWV0YWxsaWNGYWN0b3IiOjAuMCwiYmFzZUNvbG9yVGV4dHVyZSI6eyJpbmRleCI6NX19LCJkb3VibGVTaWRlZCI6dHJ1ZX1dLCJ0ZXh0dXJlcyI6W3sic291cmNlIjowfSx7InNvdXJjZSI6MX0seyJzb3VyY2UiOjJ9LHsic291cmNlIjozfSx7InNvdXJjZSI6NH0seyJzb3VyY2UiOjV9XSwiaW1hZ2VzIjpbeyJtaW1lVHlwZSI6ImltYWdlL3BuZyIsImJ1ZmZlclZpZXciOjB9LHsibWltZVR5cGUiOiJpbWFnZS9wbmciLCJidWZmZXJWaWV3IjoxfSx7Im1pbWVUeXBlIjoiaW1hZ2UvcG5nIiwiYnVmZmVyVmlldyI6Mn0seyJtaW1lVHlwZSI6ImltYWdlL3BuZyIsImJ1ZmZlclZpZXciOjN9LHsibWltZVR5cGUiOiJpbWFnZS9wbmciLCJidWZmZXJWaWV3Ijo0fSx7Im1pbWVUeXBlIjoiaW1hZ2UvcG5nIiwiYnVmZmVyVmlldyI6NX1dLCJhY2Nlc3NvcnMiOlt7ImJ1ZmZlclZpZXciOjYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy4zMTk5OTk5MzMyNDI3OTgsMC4wLC0yLjcyMDAwMDAyODYxMDIyOTVdLCJtYXgiOlszLjMxOTk5OTkzMzI0Mjc5OCwwLjM2MDAwMDAxNDMwNTExNDc1LDIuNzIwMDAwMDI4NjEwMjI5NV19LHsiYnVmZmVyVmlldyI6NywiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6OSwiY29tcG9uZW50VHlwZSI6NTEyNSwiY291bnQiOjM2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoxMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjE0NCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy4zMjk5OTk5MjM3MDYwNTQ3LDAuMCwtMi43MzAwMDAwMTkwNzM0ODYzXSwibWF4IjpbMy4zMjk5OTk5MjM3MDYwNTQ3LDMuMDQ5OTk5OTUyMzE2Mjg0LDIuNzMwMDAwMDE5MDczNDg2M119LHsiYnVmZmVyVmlldyI6MTEsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxNDQsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjE0NCwidHlwZSI6IlZFQzIifSx7ImJ1ZmZlclZpZXciOjEzLCJjb21wb25lbnRUeXBlIjo1MTI1LCJjb3VudCI6MjE2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoxNCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjUxMCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy4zMDk5OTk5NDI3Nzk1NDEsMC4wLC0yLjc1XSwibWF4IjpbMy4zMDk5OTk5NDI3Nzk1NDEsNS4zMjk5OTk5MjM3MDYwNTUsMy44ODAwMDAxMTQ0NDA5MThdfSx7ImJ1ZmZlclZpZXciOjE1LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NTEwLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo1MTAsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3IjoxNywiY29tcG9uZW50VHlwZSI6NTEyNSwiY291bnQiOjc2MiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MTgsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjozMiwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy42MTk5OTk4ODU1NTkwODIsMy4wLC0yLjk4MDAwMDAxOTA3MzQ4NjNdLCJtYXgiOlszLjYxOTk5OTg4NTU1OTA4Miw1LjMyOTk5OTkyMzcwNjA1NSwyLjk4MDAwMDAxOTA3MzQ4NjNdfSx7ImJ1ZmZlclZpZXciOjE5LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MzIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoyMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjMyLCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6MjEsImNvbXBvbmVudFR5cGUiOjUxMjUsImNvdW50Ijo0OCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MjIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo0OCwidHlwZSI6IlZFQzMiLCJtaW4iOlswLjQwOTk5OTk5NjQyMzcyMTMsNC43NzUwMDAwOTUzNjc0MzIsLTAuNjM5OTk5OTg1Njk0ODg1M10sIm1heCI6WzEuMDkwMDAwMDMzMzc4NjAxLDYuMjEwMDAwMDM4MTQ2OTczLDAuMDM5OTk5OTk5MTA1OTMwMzNdfSx7ImJ1ZmZlclZpZXciOjIzLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NDgsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoyNCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjQ4LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6MjUsImNvbXBvbmVudFR5cGUiOjUxMjUsImNvdW50Ijo3MiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MjYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo0MCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy4zNDk5OTk5MDQ2MzI1Njg0LDEuMTM5OTk5OTg1Njk0ODg1MywtMS44MjUwMDAwNDc2ODM3MTU4XSwibWF4IjpbMy4zNDk5OTk5MDQ2MzI1Njg0LDIuMDk5OTk5OTA0NjMyNTY4NCwyLjc4OTk5OTk2MTg1MzAyNzNdfSx7ImJ1ZmZlclZpZXciOjI3LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NDAsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoyOCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjQwLCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6MjksImNvbXBvbmVudFR5cGUiOjUxMjUsImNvdW50Ijo2MCwidHlwZSI6IlNDQUxBUiJ9XSwiYnVmZmVyVmlld3MiOlt7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6MCwiYnl0ZUxlbmd0aCI6MTExNDd9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0IjoxMTE0OCwiYnl0ZUxlbmd0aCI6MzM2MTh9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo0NDc2OCwiYnl0ZUxlbmd0aCI6NTQ1fSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NDUzMTYsImJ5dGVMZW5ndGgiOjEwNTZ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo0NjM3MiwiYnl0ZUxlbmd0aCI6NDU3fSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NDY4MzIsImJ5dGVMZW5ndGgiOjgwMX0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjQ3NjM2LCJieXRlTGVuZ3RoIjoyODgsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo0NzkyNCwiYnl0ZUxlbmd0aCI6Mjg4LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NDgyMTIsImJ5dGVMZW5ndGgiOjE5MiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjQ4NDA0LCJieXRlTGVuZ3RoIjoxNDQsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo0ODU0OCwiYnl0ZUxlbmd0aCI6MTcyOCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjUwMjc2LCJieXRlTGVuZ3RoIjoxNzI4LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NTIwMDQsImJ5dGVMZW5ndGgiOjExNTIsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo1MzE1NiwiYnl0ZUxlbmd0aCI6ODY0LCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NTQwMjAsImJ5dGVMZW5ndGgiOjYxMjAsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo2MDE0MCwiYnl0ZUxlbmd0aCI6NjEyMCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjY2MjYwLCJieXRlTGVuZ3RoIjo0MDgwLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NzAzNDAsImJ5dGVMZW5ndGgiOjMwNDgsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo3MzM4OCwiYnl0ZUxlbmd0aCI6Mzg0LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NzM3NzIsImJ5dGVMZW5ndGgiOjM4NCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjc0MTU2LCJieXRlTGVuZ3RoIjoyNTYsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo3NDQxMiwiYnl0ZUxlbmd0aCI6MTkyLCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NzQ2MDQsImJ5dGVMZW5ndGgiOjU3NiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjc1MTgwLCJieXRlTGVuZ3RoIjo1NzYsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo3NTc1NiwiYnl0ZUxlbmd0aCI6Mzg0LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NzYxNDAsImJ5dGVMZW5ndGgiOjI4OCwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVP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AAAAAAAAQEAAAEBAAAAAAAAAQEAAAAAAAAAAAAAAQEAAAAAAAABAQAAAQEAAAAAAAABAQAAAAAAAAAAAAABAQAAAAAAAAEBAAABAQAAAAAAAAEBAAAAAAAEAAAACAAAAAAAAAAIAAAADAAAABAAAAAUAAAAGAAAABAAAAAYAAAAHAAAACAAAAAkAAAAKAAAACAAAAAoAAAALAAAADAAAAA0AAAAOAAAADAAAAA4AAAAPAAAAEAAAABEAAAASAAAAEAAAABIAAAATAAAAFAAAABUAAAAWAAAAFAAAABYAAAAXAAAAzcxMwAAAAAB7FB7AzcxMQAAAAAB7FB7AzcxMQDMzQ0B7FB7AzcxMwDMzQ0B7FB7AzcxMQAAAAABSuC7AzcxMwAAAAABSuC7AzcxMwDMzQ0BSuC7AzcxMQDMzQ0BSuC7AzcxMQAAAAAB7FB7AzcxMQAAAAABSuC7AzcxMQDMzQ0BSuC7AzcxMQDMzQ0B7FB7AzcxMwAAAAABSuC7AzcxMwAAAAAB7FB7AzcxMwDMzQ0B7FB7AzcxMwDMzQ0BSuC7AzcxMwDMzQ0B7FB7AzcxMQDMzQ0B7FB7AzcxMQDMzQ0BSuC7AzcxMwDMzQ0BSuC7AzcxMwAAAAABSuC7AzcxMQAAAAABSuC7AzcxMQAAAAAB7FB7AzcxMwAAAAAB7FB7AzcxMwAAAAABSuC5ACtcjvwAAAABSuC5ACtcjvzMzQ0BSuC5AzcxMwDMzQ0BSuC5ACtcjvwAAAAB7FB5AzcxMwAAAAAB7FB5AzcxMwDMzQ0B7FB5ACtcjvzMzQ0B7FB5ACtcjvwAAAABSuC5ACtcjvwAAAAB7FB5ACtcjvzMzQ0B7FB5ACtcjvzMzQ0BSuC5AzcxMwAAAAAB7FB5AzcxMwAAAAABSuC5AzcxMwDMzQ0BSuC5AzcxMwDMzQ0B7FB5AzcxMwDMzQ0BSuC5ACtcjvzMzQ0BSuC5ACtcjvzMzQ0B7FB5AzcxMwDMzQ0B7FB5AzcxMwAAAAAB7FB5ACtcjvwAAAAB7FB5ACtcjvwAAAABSuC5AzcxMwAAAAABSuC5ACtcjPwAAAABSuC5AzcxMQAAAAABSuC5AzcxMQDMzQ0BSuC5ACtcjPzMzQ0BSuC5AzcxMQAAAAAB7FB5ACtcjPwAAAAB7FB5ACtcjPzMzQ0B7FB5AzcxMQDMzQ0B7FB5AzcxMQAAAAABSuC5AzcxMQAAAAAB7FB5AzcxMQDMzQ0B7FB5AzcxMQDMzQ0BSuC5ACtcjPwAAAAB7FB5ACtcjPwAAAABSuC5ACtcjPzMzQ0BSuC5ACtcjPzMzQ0B7FB5ACtcjPzMzQ0BSuC5AzcxMQDMzQ0BSuC5AzcxMQDMzQ0B7FB5ACtcjPzMzQ0B7FB5ACtcjPwAAAAB7FB5AzcxMQAAAAAB7FB5AzcxMQAAAAABSuC5ACtcjPwAAAABSuC5ACtcjvx+FC0BSuC5ACtcjPx+FC0BSuC5ACtcjPzMzQ0BSuC5ACtcjvzMzQ0BSuC5ACtcjPx+FC0B7FB5ACtcjvx+FC0B7FB5ACtcjvzMzQ0B7FB5ACtcjPzMzQ0B7FB5ACtcjPx+FC0BSuC5ACtcjPx+FC0B7FB5ACtcjPzMzQ0B7FB5ACtcjPzMzQ0BSuC5ACtcjvx+FC0B7FB5ACtcjvx+FC0BSuC5ACtcjvzMzQ0BSuC5ACtcjvzMzQ0B7FB5ACtcjvzMzQ0BSuC5ACtcjPzMzQ0BSuC5ACtcjPzMzQ0B7FB5ACtcjvzMzQ0B7FB5ACtcjvx+FC0B7FB5ACtcjPx+FC0B7FB5ACtcjPx+FC0BSuC5ACtcjvx+FC0BSuC5AuB5VwAAAAABmZiZA4XpEwAAAAABmZiZA4XpEwDMzQ0BmZiZAuB5VwDMzQ0BmZiZA4XpEwAAAAABmZibAuB5VwAAAAABmZibAuB5VwDMzQ0BmZibA4XpEwDMzQ0BmZibA4XpEwAAAAABmZiZA4XpEwAAAAABmZibA4XpEwDMzQ0BmZibA4XpEwDMzQ0BmZiZAuB5VwAAAAABmZibAuB5VwAAAAABmZiZAuB5VwDMzQ0BmZiZAuB5VwDMzQ0BmZibAuB5VwDMzQ0BmZiZA4XpEwDMzQ0BmZiZA4XpEwDMzQ0BmZibAuB5VwDMzQ0BmZibAuB5VwAAAAABmZibA4XpEwAAAAABmZibA4XpEwAAAAABmZiZAuB5VwAAAAABmZiZA4XpEQAAAAABmZiZAuB5VQAAAAABmZiZAuB5VQDMzQ0BmZiZA4XpEQDMzQ0BmZiZAuB5VQAAAAABmZibA4XpEQAAAAABmZibA4XpEQDMzQ0BmZibAuB5VQDMzQ0BmZibAuB5VQAAAAABmZiZAuB5VQAAAAABmZibAuB5VQDMzQ0BmZibAuB5VQDMzQ0BmZiZA4XpEQAAAAABmZibA4XpEQAAAAABmZiZA4XpEQDMzQ0BmZiZA4XpEQDMzQ0BmZibA4XpEQDMzQ0BmZiZAuB5VQDMzQ0BmZiZAuB5VQDMzQ0BmZibA4XpEQDMzQ0BmZibA4XpEQAAAAABmZibAuB5VQAAAAABmZibAuB5VQAAAAABmZiZA4XpEQAAAAABmZiZAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAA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MzNTQDMzQ0AAACDAZmZGQDMzQ0AAACDAMzNTQAAAAADNzCzAZmZGQAAAAADNzCzAZmZGQDMzQ0DNzCzAMzNTQDMzQ0DNzCzAMzNTQAAAAAAAACDAMzNTQAAAAADNzCzAMzNTQDMzQ0DNzCzAMzNTQDMzQ0AAACDAZmZGQAAAAADNzCzAZmZGQAAAAAAAACDAZmZGQDMzQ0AAACDAZmZGQDMzQ0DNzCzAZmZGQDMzQ0AAACDAMzNTQDMzQ0AAACDAMzNTQDMzQ0DNzCzAZmZGQDMzQ0DNzCzAZmZGQAAAAADNzCzAMzNTQAAAAADNzCzAMzNTQAAAAAAAACDAZmZGQAAAAAAAACDAZmZGQAAAAADNzCxAMzNTQAAAAADNzCxAMzNTQDMzQ0DNzCxAZmZGQDMzQ0DNzCxAMzNTQAAAAAAAACBAZmZGQAAAAAAAACBAZmZGQDMzQ0AAACBAMzNTQDMzQ0AAACBAMzNTQAAAAADNzCxAMzNTQAAAAAAAACBAMzNTQDMzQ0AAACBAMzNTQDMzQ0DNzCxAZmZGQAAAAAAAACBAZmZGQAAAAADNzCxAZmZGQDMzQ0DNzCxAZmZGQDMzQ0AAACBAZmZGQDMzQ0DNzCxAMzNTQDMzQ0DNzCxAMzNTQDMzQ0AAACBAZmZGQDMzQ0AAACBAZmZGQAAAAAAAACBAMzNTQAAAAAAAACBAMzNTQAAAAADNzCxAZmZGQAAAAADNzCxACtdTwD0KN0AAADBACtdTQD0KN0AAADBACtdTQFyPQkAAADBACtdTwFyPQkAAADBACtdTQD0KN0CF6yFACtdTwD0KN0CF6yFACtdTwFyPQkCF6yFACtdTQFyPQkCF6yFACtdTQD0KN0AAADBACtdTQD0KN0CF6yFACtdTQFyPQkCF6yFACtdTQFyPQkAAADBACtdTwD0KN0CF6yFACtdTwD0KN0AAADBACtdTwFyPQkAAADBACtdTwFyPQkCF6yFACtdTwFyPQkAAADBACtdTQFyPQkAAADBACtdTQFyPQkCF6yFACtdTwFyPQkCF6yFACtdTwD0KN0CF6yFACtdTQD0KN0CF6yFACtdTQD0KN0AAADBACtdTwD0KN0AAADBACtdTwD0KN0CF6yHACtdTQD0KN0CF6yHACtdTQFyPQkCF6yHACtdTwFyPQkCF6yHACtdTQD0KN0AAADDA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9iicvnsUmkBxPSJAAADAvgrXl0BxPSLAAADAvgrXl0BxPSJAAADAvnsUmkBxPSJAAADAvnsUmkBxPSLAAADAvnsUmkBxPSJA9iicvnsUmkBxPSJA9iicvnsUmkBxPSLAAADAvnsUmkBxPSLAAADAvgrXl0BxPSLA9iicvgrXl0BxPSLA9iicvgrXl0BxPSJAAADAvgrXl0BxPSJA9iicPgrXl0BxPSJAAADAPgrXl0BxPSJAAADAPnsUmkBxPSJA9iicPnsUmkBxPSJAAADAPgrXl0BxPSLA9iicPgrXl0BxPSLA9iicPnsUmkBxPSLAAADAPnsUmkBxPSLAAADAPgrXl0BxPSJAAADAPgrXl0BxPSLAAADAPnsUmkBxPSLAAADAPnsUmkBxPSJA9iicPgrXl0BxPSLA9iicPgrXl0BxPSJA9iicPnsUmkBxPSJA9iicPnsUmkBxPSLA9iicPnsUmkBxPSJAAADAPnsUmkBxPSJAAADAPnsUmkBxPSLA9iicPnsUmkBxPSLA9iicPgrXl0BxPSLAAADAPgrXl0BxPSLAAADAPgrXl0BxPSJA9iicPgrXl0BxPSJA9ih8PwrXl0BxPSJAPQqHPwrXl0BxPSJAPQqHP3sUmkBxPSJA9ih8P3sUmkBxPSJAPQqHPwrXl0BxPSLA9ih8PwrXl0BxPSLA9ih8P3sUmkBxPSLAPQqHP3sUmkBxPSLAPQqHPwrXl0BxPSJAPQqHPwrXl0BxPSLAPQqHP3sUmkBxPSLAPQqHP3sUmkBxPSJA9ih8PwrXl0BxPSLA9ih8PwrXl0BxPSJA9ih8P3sUmkBxPSJA9ih8P3sUmkBxPSLA9ih8P3sUmkBxPSJAPQqHP3sUmkBxPSJAPQqHP3sUmkBxPSLA9ih8P3sUmkBxPSLA9ih8PwrXl0BxPSLAPQqHPwrXl0BxPSLAPQqHPwrXl0BxPSJA9ih8PwrXl0BxPSJAuB7VPwrXl0BxPSJAexTePwrXl0BxPSJAexTeP3sUmkBxPSJAuB7VP3sUmkBxPSJAexTePwrXl0BxPSLAuB7VPwrXl0BxPSLAuB7VP3sUmkBxPSLAexTeP3sUmkBxPSLAexTePwrXl0BxPSJAexTePwrXl0BxPSLAexTeP3sUmkBxPSLAexTeP3sUmkBxPSJAuB7VPwrXl0BxPSLAuB7VPwrXl0BxPSJAuB7VP3sUmkBxPSJAuB7VP3sUmkBxPSLAuB7VP3sUmkBxPSJAexTeP3sUmkBxPSJAexTeP3sUmkBxPSLAuB7VP3sUmkBxPSLAuB7VPwrXl0BxPSLAexTePwrXl0BxPSLAexTePwrXl0BxPSJAuB7VPwrXl0BxPSJAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAMA/AAAAAAAAQD8AAMA/AAAAAAAAAAAAAMA/AAAAAAAAQD8AAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAEAAAACAAAAAAAAAAIAAAADAAAABAAAAAUAAAAGAAAABAAAAAYAAAAHAAAACAAAAAkAAAAKAAAACAAAAAoAAAALAAAADAAAAA0AAAAOAAAADAAAAA4AAAAPAAAAEAAAABEAAAASAAAAEAAAABIAAAATAAAAFAAAABUAAAAWAAAAFAAAABYAAAAXAAAAGAAAABkAAAAaAAAAGAAAABoAAAAbAAAAHAAAAB0AAAAeAAAAHAAAAB4AAAAfAAAAIAAAACEAAAAiAAAAIAAAACIAAAAjAAAAJAAAACUAAAAmAAAAJAAAACYAAAAnAAAAKAAAACkAAAAqAAAAKAAAACoAAAArAAAALAAAAC0AAAAuAAAALAAAAC4AAAAvAAAAMAAAADEAAAAyAAAAMAAAADIAAAAzAAAANAAAADUAAAA2AAAANAAAADYAAAA3AAAAOAAAADkAAAA6AAAAOAAAADoAAAA7AAAAPAAAAD0AAAA+AAAAPAAAAD4AAAA/AAAAQAAAAEEAAABCAAAAQAAAAEIAAABDAAAARAAAAEUAAABGAAAARAAAAEYAAABHAAAASAAAAEkAAABKAAAASAAAAEoAAABLAAAATAAAAE0AAABOAAAATAAAAE4AAABPAAAAUAAAAFEAAABSAAAAUAAAAFIAAABTAAAAVAAAAFUAAABWAAAAVAAAAFYAAABXAAAAWAAAAFkAAABaAAAAWAAAAFoAAABbAAAAXAAAAF0AAABeAAAAXAAAAF4AAABfAAAAYAAAAGEAAABiAAAAYAAAAGIAAABjAAAAZAAAAGUAAABmAAAAZAAAAGYAAABnAAAAaAAAAGkAAABqAAAAaAAAAGoAAABrAAAAbAAAAG0AAABuAAAAbAAAAG4AAABvAAAAcAAAAHEAAAByAAAAcAAAAHIAAABzAAAAdAAAAHUAAAB2AAAAdAAAAHYAAAB3AAAAeAAAAHkAAAB6AAAAeAAAAHoAAAB7AAAAfAAAAH0AAAB+AAAAfAAAAH4AAAB/AAAAgAAAAIEAAACCAAAAgAAAAIIAAACDAAAAhAAAAIUAAACGAAAAhAAAAIYAAACHAAAAiAAAAIkAAACKAAAAiAAAAIoAAACLAAAAjAAAAI0AAACOAAAAjAAAAI4AAACPAAAAkAAAAJEAAACSAAAAkwAAAJQAAACVAAAAlgAAAJcAAACYAAAAlgAAAJgAAACZAAAAmgAAAJsAAACcAAAAmgAAAJwAAACdAAAAngAAAJ8AAACgAAAAngAAAKAAAAChAAAAogAAAKMAAACkAAAAogAAAKQAAAClAAAApgAAAKcAAACoAAAApgAAAKgAAACpAAAAqgAAAKsAAACsAAAAqgAAAKwAAACtAAAArgAAAK8AAACwAAAArgAAALAAAACxAAAAsgAAALMAAAC0AAAAsgAAALQAAAC1AAAAtgAAALcAAAC4AAAAtgAAALgAAAC5AAAAugAAALsAAAC8AAAAugAAALwAAAC9AAAAvgAAAL8AAADAAAAAvgAAAMAAAADBAAAAwgAAAMMAAADEAAAAwgAAAMQAAADFAAAAxgAAAMcAAADIAAAAxgAAAMgAAADJAAAAygAAAMsAAADMAAAAygAAAMwAAADNAAAAzgAAAM8AAADQAAAAzgAAANAAAADRAAAA0gAAANMAAADUAAAA0gAAANQAAADVAAAA1gAAANcAAADYAAAA1gAAANgAAADZAAAA2gAAANsAAADcAAAA2gAAANwAAADdAAAA3gAAAN8AAADgAAAA3gAAAOAAAADhAAAA4gAAAOMAAADkAAAA4gAAAOQAAADlAAAA5gAAAOcAAADoAAAA5gAAAOgAAADpAAAA6gAAAOsAAADsAAAA6gAAAOwAAADtAAAA7gAAAO8AAADwAAAA7gAAAPAAAADxAAAA8gAAAPMAAAD0AAAA8gAAAPQAAAD1AAAA9gAAAPcAAAD4AAAA9gAAAPgAAAD5AAAA+gAAAPsAAAD8AAAA+gAAAPwAAAD9AAAA/gAAAP8AAAAAAQAA/gAAAAABAAABAQAAAgEAAAMBAAAEAQAAAgEAAAQBAAAFAQAABgEAAAcBAAAIAQAABgEAAAgBAAAJAQAACgEAAAsBAAAMAQAACgEAAAwBAAANAQAADgEAAA8BAAAQAQAADgEAABABAAARAQAAEgEAABMBAAAUAQAAEgEAABQBAAAVAQAAFgEAABcBAAAYAQAAFgEAABgBAAAZAQAAGgEAABsBAAAcAQAAGgEAABwBAAAdAQAAHgEAAB8BAAAgAQAAHgEAACABAAAhAQAAIgEAACMBAAAkAQAAIgEAACQBAAAlAQAAJgEAACcBAAAoAQAAJgEAACgBAAApAQAAKgEAACsBAAAsAQAAKgEAACwBAAAtAQAALgEAAC8BAAAwAQAALgEAADABAAAxAQAAMgEAADMBAAA0AQAAMgEAADQBAAA1AQAANgEAADcBAAA4AQAANgEAADgBAAA5AQAAOgEAADsBAAA8AQAAOgEAADwBAAA9AQAAPgEAAD8BAABAAQAAPgEAAEABAABBAQAAQgEAAEMBAABEAQAAQgEAAEQBAABFAQAARgEAAEcBAABIAQAARgEAAEgBAABJAQAASgEAAEsBAABMAQAASgEAAEwBAABNAQAATgEAAE8BAABQAQAATgEAAFABAABRAQAAUgEAAFMBAABUAQAAUgEAAFQBAABVAQAAVgEAAFcBAABYAQAAVgEAAFgBAABZAQAAWgEAAFsBAABcAQAAWgEAAFwBAABdAQAAXgEAAF8BAABgAQAAXgEAAGABAABhAQAAYgEAAGMBAABkAQAAYgEAAGQBAABlAQAAZgEAAGcBAABoAQAAZgEAAGgBAABpAQAAagEAAGsBAABsAQAAagEAAGwBAABtAQAAbgEAAG8BAABwAQAAbgEAAHABAABxAQAAcgEAAHMBAAB0AQAAcgEAAHQBAAB1AQAAdgEAAHcBAAB4AQAAdgEAAHgBAAB5AQAAegEAAHsBAAB8AQAAegEAAHwBAAB9AQAAfgEAAH8BAACAAQAAfgEAAIABAACBAQAAggEAAIMBAACEAQAAggEAAIQBAACFAQAAhgEAAIcBAACIAQAAhgEAAIgBAACJAQAAigEAAIsBAACMAQAAigEAAIwBAACNAQAAjgEAAI8BAACQAQAAjgEAAJABAACRAQAAkgEAAJMBAACUAQAAkgEAAJQBAACVAQAAlgEAAJcBAACYAQAAlgEAAJgBAACZAQAAmgEAAJsBAACcAQAAmgEAAJwBAACdAQAAngEAAJ8BAACgAQAAngEAAKABAAChAQAAogEAAKMBAACkAQAAogEAAKQBAAClAQAApgEAAKcBAACoAQAApgEAAKgBAACpAQAAqgEAAKsBAACsAQAAqgEAAKwBAACtAQAArgEAAK8BAACwAQAArgEAALABAACxAQAAsgEAALMBAAC0AQAAsgEAALQBAAC1AQAAtgEAALcBAAC4AQAAtgEAALgBAAC5AQAAugEAALsBAAC8AQAAugEAALwBAAC9AQAAvgEAAL8BAADAAQAAvgEAAMABAADBAQAAwgEAAMMBAADEAQAAwgEAAMQBAADFAQAAxgEAAMcBAADIAQAAxgEAAMgBAADJAQAAygEAAMsBAADMAQAAygEAAMwBAADNAQAAzgEAAM8BAADQAQAAzgEAANABAADRAQAA0gEAANMBAADUAQAA0gEAANQBAADVAQAA1gEAANcBAADYAQAA1gEAANgBAADZAQAA2gEAANsBAADcAQAA2gEAANwBAADdAQAA3gEAAN8BAADgAQAA3gEAAOABAADhAQAA4gEAAOMBAADkAQAA4gEAAOQBAADlAQAA5gEAAOcBAADoAQAA5gEAAOgBAADpAQAA6gEAAOsBAADsAQAA6gEAAOwBAADtAQAA7gEAAO8BAADwAQAA7gEAAPABAADxAQAA8gEAAPMBAAD0AQAA8gEAAPQBAAD1AQAA9gEAAPcBAAD4AQAA9gEAAPgBAAD5AQAA+gEAAPsBAAD8AQAA+gEAAPwBAAD9AQAAFK5nwAAAQEBSuD5AFK5nQAAAQEBSuD5APQoDQM3MhEBuNCBAPQoDwM3MhEBuNCBAFK5nQAAAQEBSuD7AFK5nwAAAQEBSuD7APQoDwM3MhEBuNCDAPQoDQM3MhEBuNCDAFK5nwAAAQEBSuD7AFK5nwAAAQEBSuD5APQoDwM3MhEBuNCBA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AAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAABAAAAAgAAAAAAAAACAAAAAwAAAAQAAAAFAAAABgAAAAQAAAAGAAAABwAAAAgAAAAJAAAACgAAAAgAAAAKAAAACwAAAAwAAAANAAAADgAAAAwAAAAOAAAADwAAABAAAAARAAAAEgAAABAAAAASAAAAEwAAABQAAAAVAAAAFgAAABQAAAAWAAAAFwAAABgAAAAZAAAAGgAAABgAAAAaAAAAGwAAABwAAAAdAAAAHgAAABwAAAAeAAAAHwAAACAAAAAhAAAAIgAAACAAAAAiAAAAIwAAACQAAAAlAAAAJgAAACQAAAAmAAAAJwAAACgAAAApAAAAKgAAACgAAAAqAAAAKwAAACwAAAAtAAAALgAAACwAAAAuAAAALwAAAAAAKMCF65E/XI8yQDMzo7+F65E/XI8yQDMzo79mZgZAXI8yQAAAKMBmZgZAXI8yQDMzo7+F65E/pHAtQAAAKMCF65E/pHAtQAAAKMBmZgZApHAtQDMzo79mZgZApHAtQDMzo7+F65E/XI8yQDMzo7+F65E/pHAtQDMzo79mZgZApHAtQDMzo79mZgZAXI8yQAAAKMCF65E/pHAtQAAAKMCF65E/XI8yQAAAKMBmZgZAXI8yQAAAKMBmZgZApHAtQAAAKMBmZgZAXI8yQDMzo79mZgZAXI8yQDMzo79mZgZApHAtQAAAKMBmZgZApHAtQAAAKMCF65E/pHAtQDMzo7+F65E/pHAtQDMzo7+F65E/XI8yQAAAKMCF65E/XI8yQGZmVsCF65E/mpnpv2ZmVsCF65E/MzPzvmZmVsBmZgZAMzPzvmZmVsBmZgZAmpnpv2ZmVsCF65E/MzPzPmZmVsCF65E/mpnpP2ZmVsBmZgZAmpnpP2ZmVsBmZgZAMzPzPmZmVkCF65E/MzPzvmZmVkCF65E/mpnpv2ZmVkBmZgZAmpnpv2ZmVkBmZgZAMzPzvmZmVkCF65E/mpnpP2ZmVkCF65E/MzPzPmZmVkBmZgZAMzPzPmZmVkBmZgZAmpnpPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAEAAAACAAAAAAAAAAIAAAADAAAABAAAAAUAAAAGAAAABAAAAAYAAAAHAAAACAAAAAkAAAAKAAAACAAAAAoAAAALAAAADAAAAA0AAAAOAAAADAAAAA4AAAAPAAAAEAAAABEAAAASAAAAEAAAABIAAAATAAAAFAAAABUAAAAWAAAAFAAAABYAAAAXAAAAGAAAABkAAAAaAAAAGAAAABoAAAAbAAAAHAAAAB0AAAAeAAAAHAAAAB4AAAAfAAAAIAAAACEAAAAiAAAAIAAAACIAAAAjAAAAJAAAACUAAAAmAAAAJAAAACYAAAAnAAAA",
  "model_hut_full_1.glb": "data:model/gltf-binary;base64,Z2xURgIAAAB8UwEAnBkAAEpTT057ImFzc2V0Ijp7InZlcnNpb24iOiIyLjAiLCJnZW5lcmF0b3IiOiJLb3pha1N0cmlrZTNEIEZ1bGwgM0QgSHV0IEJ1aWxkZXIifSwic2NlbmUiOjAsInNjZW5lcyI6W3sibm9kZXMiOlswLDEsMiwzLDQsNV19XSwibm9kZXMiOlt7Im5hbWUiOiJTdG9uZUZvdW5kYXRpb24iLCJtZXNoIjowfSx7Im5hbWUiOiJQbGFzdGVyV2FsbHMiLCJtZXNoIjoxfSx7Im5hbWUiOiJUaW1iZXJBbmRQb3JjaCIsIm1lc2giOjJ9LHsibmFtZSI6IlRoYXRjaGVkUm9vZiIsIm1lc2giOjN9LHsibmFtZSI6IkJyaWNrQ2hpbW5leSIsIm1lc2giOjR9LHsibmFtZSI6IldpbmRvd3NBbmRTaHV0dGVycyIsIm1lc2giOjV9XSwibWVzaGVzIjpbeyJuYW1lIjoiU3RvbmVGb3VuZGF0aW9uIiwicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MCwiTk9STUFMIjoxLCJURVhDT09SRF8wIjoyfSwiaW5kaWNlcyI6MywibWF0ZXJpYWwiOjN9XX0seyJuYW1lIjoiUGxhc3RlcldhbGxzIiwicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6NCwiTk9STUFMIjo1LCJURVhDT09SRF8wIjo2fSwiaW5kaWNlcyI6NywibWF0ZXJpYWwiOjB9XX0seyJuYW1lIjoiVGltYmVyQW5kUG9yY2giLCJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjo4LCJOT1JNQUwiOjksIlRFWENPT1JEXzAiOjEwfSwiaW5kaWNlcyI6MTEsIm1hdGVyaWFsIjoyfV19LHsibmFtZSI6IlRoYXRjaGVkUm9vZiIsInByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjEyLCJOT1JNQUwiOjEzLCJURVhDT09SRF8wIjoxNH0sImluZGljZXMiOjE1LCJtYXRlcmlhbCI6MX1dfSx7Im5hbWUiOiJCcmlja0NoaW1uZXkiLCJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjoxNiwiTk9STUFMIjoxNywiVEVYQ09PUkRfMCI6MTh9LCJpbmRpY2VzIjoxOSwibWF0ZXJpYWwiOjR9XX0seyJuYW1lIjoiV2luZG93c0FuZFNodXR0ZXJzIiwicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MjAsIk5PUk1BTCI6MjEsIlRFWENPT1JEXzAiOjIyfSwiaW5kaWNlcyI6MjMsIm1hdGVyaWFsIjo1fV19XSwibWF0ZXJpYWxzIjpbeyJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlsxLjAsMS4wLDEuMCwxLjBdLCJyb3VnaG5lc3NGYWN0b3IiOjAuODgsIm1ldGFsbGljRmFjdG9yIjowLjAsImJhc2VDb2xvclRleHR1cmUiOnsiaW5kZXgiOjB9fSwiZG91YmxlU2lkZWQiOnRydWV9LHsicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMS4wLDEuMCwxLjAsMS4wXSwicm91Z2huZXNzRmFjdG9yIjowLjk0LCJtZXRhbGxpY0ZhY3RvciI6MC4wLCJiYXNlQ29sb3JUZXh0dXJlIjp7ImluZGV4IjoxfX0sImRvdWJsZVNpZGVkIjp0cnVlfSx7InBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzEuMCwxLjAsMS4wLDEuMF0sInJvdWdobmVzc0ZhY3RvciI6MC44MiwibWV0YWxsaWNGYWN0b3IiOjAuMCwiYmFzZUNvbG9yVGV4dHVyZSI6eyJpbmRleCI6Mn19LCJkb3VibGVTaWRlZCI6dHJ1ZX0seyJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlsxLjAsMS4wLDEuMCwxLjBdLCJyb3VnaG5lc3NGYWN0b3IiOjAuOTIsIm1ldGFsbGljRmFjdG9yIjowLjAsImJhc2VDb2xvclRleHR1cmUiOnsiaW5kZXgiOjN9fSwiZG91YmxlU2lkZWQiOnRydWV9LHsicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMS4wLDEuMCwxLjAsMS4wXSwicm91Z2huZXNzRmFjdG9yIjowLjg2LCJtZXRhbGxpY0ZhY3RvciI6MC4wLCJiYXNlQ29sb3JUZXh0dXJlIjp7ImluZGV4Ijo0fX0sImRvdWJsZVNpZGVkIjp0cnVlfSx7InBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzEuMCwxLjAsMS4wLDEuMF0sInJvdWdobmVzc0ZhY3RvciI6MC42NSwibWV0YWxsaWNGYWN0b3IiOjAuMCwiYmFzZUNvbG9yVGV4dHVyZSI6eyJpbmRleCI6NX19LCJkb3VibGVTaWRlZCI6dHJ1ZX1dLCJ0ZXh0dXJlcyI6W3sic291cmNlIjowfSx7InNvdXJjZSI6MX0seyJzb3VyY2UiOjJ9LHsic291cmNlIjozfSx7InNvdXJjZSI6NH0seyJzb3VyY2UiOjV9XSwiaW1hZ2VzIjpbeyJtaW1lVHlwZSI6ImltYWdlL3BuZyIsImJ1ZmZlclZpZXciOjB9LHsibWltZVR5cGUiOiJpbWFnZS9wbmciLCJidWZmZXJWaWV3IjoxfSx7Im1pbWVUeXBlIjoiaW1hZ2UvcG5nIiwiYnVmZmVyVmlldyI6Mn0seyJtaW1lVHlwZSI6ImltYWdlL3BuZyIsImJ1ZmZlclZpZXciOjN9LHsibWltZVR5cGUiOiJpbWFnZS9wbmciLCJidWZmZXJWaWV3Ijo0fSx7Im1pbWVUeXBlIjoiaW1hZ2UvcG5nIiwiYnVmZmVyVmlldyI6NX1dLCJhY2Nlc3NvcnMiOlt7ImJ1ZmZlclZpZXciOjYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy4zMTk5OTk5MzMyNDI3OTgsMC4wLC0yLjcyMDAwMDAyODYxMDIyOTVdLCJtYXgiOlszLjMxOTk5OTkzMzI0Mjc5OCwwLjM2MDAwMDAxNDMwNTExNDc1LDIuNzIwMDAwMDI4NjEwMjI5NV19LHsiYnVmZmVyVmlldyI6NywiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6OSwiY29tcG9uZW50VHlwZSI6NTEyNSwiY291bnQiOjM2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoxMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjE0NCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy4zMjk5OTk5MjM3MDYwNTQ3LDAuMCwtMi43MzAwMDAwMTkwNzM0ODYzXSwibWF4IjpbMy4zMjk5OTk5MjM3MDYwNTQ3LDMuMDQ5OTk5OTUyMzE2Mjg0LDIuNzMwMDAwMDE5MDczNDg2M119LHsiYnVmZmVyVmlldyI6MTEsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxNDQsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjE0NCwidHlwZSI6IlZFQzIifSx7ImJ1ZmZlclZpZXciOjEzLCJjb21wb25lbnRUeXBlIjo1MTI1LCJjb3VudCI6MjE2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoxNCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjU1OCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy4zMTk5OTk5MzMyNDI3OTgsMC4wLC0yLjc1XSwibWF4IjpbMy4zMTk5OTk5MzMyNDI3OTgsNS4zMjk5OTk5MjM3MDYwNTUsMy44ODAwMDAxMTQ0NDA5MThdfSx7ImJ1ZmZlclZpZXciOjE1LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NTU4LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo1NTgsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3IjoxNywiY29tcG9uZW50VHlwZSI6NTEyNSwiY291bnQiOjgzNCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MTgsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjozMiwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy42MTk5OTk4ODU1NTkwODIsMy4wLC0yLjk4MDAwMDAxOTA3MzQ4NjNdLCJtYXgiOlszLjYxOTk5OTg4NTU1OTA4Miw1LjMyOTk5OTkyMzcwNjA1NSwyLjk4MDAwMDAxOTA3MzQ4NjNdfSx7ImJ1ZmZlclZpZXciOjE5LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MzIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoyMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjMyLCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6MjEsImNvbXBvbmVudFR5cGUiOjUxMjUsImNvdW50Ijo0OCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MjIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo0OCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMS4wOTAwMDAwMzMzNzg2MDEsNC43NzUwMDAwOTUzNjc0MzIsLTAuNjM5OTk5OTg1Njk0ODg1M10sIm1heCI6Wy0wLjQwOTk5OTk5NjQyMzcyMTMsNi4yMTAwMDAwMzgxNDY5NzMsMC4wMzk5OTk5OTkxMDU5MzAzM119LHsiYnVmZmVyVmlldyI6MjMsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo0OCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjI0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NDgsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3IjoyNSwiY29tcG9uZW50VHlwZSI6NTEyNSwiY291bnQiOjcyLCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoyNiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjQwLCJ0eXBlIjoiVkVDMyIsIm1pbiI6Wy0zLjM0OTk5OTkwNDYzMjU2ODQsMS4xMzk5OTk5ODU2OTQ4ODUzLC0xLjgyNTAwMDA0NzY4MzcxNThdLCJtYXgiOlszLjM0OTk5OTkwNDYzMjU2ODQsMi4wOTk5OTk5MDQ2MzI1Njg0LDIuNzg5OTk5OTYxODUzMDI3M119LHsiYnVmZmVyVmlldyI6MjcsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo0MCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjI4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NDAsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3IjoyOSwiY29tcG9uZW50VHlwZSI6NTEyNSwiY291bnQiOjYwLCJ0eXBlIjoiU0NBTEFSIn1dLCJidWZmZXJWaWV3cyI6W3siYnVmZmVyIjowLCJieXRlT2Zmc2V0IjowLCJieXRlTGVuZ3RoIjoxMTM0MX0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjExMzQ0LCJieXRlTGVuZ3RoIjozNDAxMH0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjQ1MzU2LCJieXRlTGVuZ3RoIjo1MjZ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo0NTg4NCwiYnl0ZUxlbmd0aCI6MTAyMn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjQ2OTA4LCJieXRlTGVuZ3RoIjo0NTd9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo0NzM2OCwiYnl0ZUxlbmd0aCI6ODE5fSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NDgxODgsImJ5dGVMZW5ndGgiOjI4OCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjQ4NDc2LCJieXRlTGVuZ3RoIjoyODgsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo0ODc2NCwiYnl0ZUxlbmd0aCI6MTkyLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NDg5NTYsImJ5dGVMZW5ndGgiOjE0NCwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjQ5MTAwLCJieXRlTGVuZ3RoIjoxNzI4LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NTA4MjgsImJ5dGVMZW5ndGgiOjE3MjgsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo1MjU1NiwiYnl0ZUxlbmd0aCI6MTE1MiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjUzNzA4LCJieXRlTGVuZ3RoIjo4NjQsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo1NDU3MiwiYnl0ZUxlbmd0aCI6NjY5NiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjYxMjY4LCJieXRlTGVuZ3RoIjo2Njk2LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6Njc5NjQsImJ5dGVMZW5ndGgiOjQ0NjQsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo3MjQyOCwiYnl0ZUxlbmd0aCI6MzMzNiwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjc1NzY0LCJieXRlTGVuZ3RoIjozODQsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo3NjE0OCwiYnl0ZUxlbmd0aCI6Mzg0LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NzY1MzIsImJ5dGVMZW5ndGgiOjI1NiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjc2Nzg4LCJieXRlTGVuZ3RoIjoxOTIsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo3Njk4MCwiYnl0ZUxlbmd0aCI6NTc2LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6Nzc1NTYsImJ5dGVMZW5ndGgiOjU3NiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjc4MTMyLCJieXRlTGVuZ3RoIjozODQsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo3ODUxNiwiYnl0ZUxlbmd0aCI6Mjg4LCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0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exQuwOF6VEDsUbg+exQuQOF6VMAAAAAAexQuwOF6VMAAAAAAexQuQOF6VMDsUbg+exQuQOF6VMDsUbg+exQuwOF6VMDsUbg+exQuQOF6VEDsUbg+exQuQOF6VEDsUbg+exQuwOF6VMDsUbg+exQuwOF6VMAAAAAAexQuwOF6VEAAAAAAexQuwOF6VEAAAAAAexQuQOF6VMAAAAAAexQuQAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAABAQAAAAAAAAEBAAABAQAAAAAAAAEBAAAAAAAAAAAAAAEBAAAAAAAAAQEAAAEBAAAAAAAAAQEAAAAAAAAAAAAAAQEAAAAAAAABAQAAAQEAAAAAAAABAQAAAAAAAAAAAAABAQAAAAAAAAEBAAABAQAAAAAAAAEBAAAAAAAAAAAAAAEBAAAAAAAAAQEAAAEBAAAAAAAAAQEAAAAAAAAAAAAAAQEAAAAAAAABAQAAAQEAAAAAAAABAQAAAAAABAAAAAgAAAAAAAAACAAAAAwAAAAQAAAAFAAAABgAAAAQAAAAGAAAABwAAAAgAAAAJAAAACgAAAAgAAAAKAAAACwAAAAwAAAANAAAADgAAAAwAAAAOAAAADwAAABAAAAARAAAAEgAAABAAAAASAAAAEwAAABQAAAAVAAAAFgAAABQAAAAWAAAAFwAAAM3MTMAAAAAAexQewM3MTEAAAAAAexQewM3MTEAzM0NAexQewM3MTMAzM0NAexQewM3MTEAAAAAAUrguwM3MTMAAAAAAUrguwM3MTMAzM0NAUrguwM3MTEAzM0NAUrguwM3MTEAAAAAAexQewM3MTEAAAAAAUrguwM3MTEAzM0NAUrguwM3MTEAzM0NAexQewM3MTMAAAAAAUrguwM3MTMAAAAAAexQewM3MTMAzM0NAexQewM3MTMAzM0NAUrguwM3MTMAzM0NAexQewM3MTEAzM0NAexQewM3MTEAzM0NAUrguwM3MTMAzM0NAUrguwM3MTMAAAAAAUrguwM3MTEAAAAAAUrguwM3MTEAAAAAAexQewM3MTMAAAAAAexQewM3MTMAAAAAAUrguQArXI78AAAAAUrguQArXI78zM0NAUrguQM3MTMAzM0NAUrguQArXI78AAAAAexQeQM3MTMAAAAAAexQeQM3MTMAzM0NAexQeQArXI78zM0NAexQeQArXI78AAAAAUrguQArXI78AAAAAexQeQArXI78zM0NAexQeQArXI78zM0NAUrguQM3MTMAAAAAAexQeQM3MTMAAAAAAUrguQM3MTMAzM0NAUrguQM3MTMAzM0NAexQeQM3MTMAzM0NAUrguQArXI78zM0NAUrguQArXI78zM0NAexQeQM3MTMAzM0NAexQeQM3MTMAAAAAAexQeQArXI78AAAAAexQeQArXI78AAAAAUrguQM3MTMAAAAAAUrguQArXIz8AAAAAUrguQM3MTEAAAAAAUrguQM3MTEAzM0NAUrguQArXIz8zM0NAUrguQM3MTEAAAAAAexQeQArXIz8AAAAAexQeQArXIz8zM0NAexQeQM3MTEAzM0NAexQeQM3MTEAAAAAAUrguQM3MTEAAAAAAexQeQM3MTEAzM0NAexQeQM3MTEAzM0NAUrguQArXIz8AAAAAexQeQArXIz8AAAAAUrguQArXIz8zM0NAUrguQArXIz8zM0NAexQeQArXIz8zM0NAUrguQM3MTEAzM0NAUrguQM3MTEAzM0NAexQeQArXIz8zM0NAexQeQArXIz8AAAAAexQeQM3MTEAAAAAAexQeQM3MTEAAAAAAUrguQArXIz8AAAAAUrguQArXI78fhQtAUrguQArXIz8fhQtAUrguQArXIz8zM0NAUrguQArXI78zM0NAUrguQArXIz8fhQtAexQeQArXI78fhQtAexQeQArXI78zM0NAexQeQArXIz8zM0NAexQeQArXIz8fhQtAUrguQArXIz8fhQtAexQeQArXIz8zM0NAexQeQArXIz8zM0NAUrguQArXI78fhQtAexQeQArXI78fhQtAUrguQArXI78zM0NAUrguQArXI78zM0NAexQeQArXI78zM0NAUrguQArXIz8zM0NAUrguQArXIz8zM0NAexQeQArXI78zM0NAexQeQArXI78fhQtAexQeQArXIz8fhQtAexQeQArXIz8fhQtAUrguQArXI78fhQtAUrguQLgeVcAAAAAAZmYmQOF6RMAAAAAAZmYmQOF6RMAzM0NAZmYmQLgeVcAzM0NAZmYmQOF6RMAAAAAAZmYmwLgeVcAAAAAAZmYmwLgeVcAzM0NAZmYmwOF6RMAzM0NAZmYmwOF6RMAAAAAAZmYmQOF6RMAAAAAAZmYmwOF6RMAzM0NAZmYmwOF6RMAzM0NAZmYmQLgeVcAAAAAAZmYmwLgeVcAAAAAAZmYmQLgeVcAzM0NAZmYmQLgeVcAzM0NAZmYmwLgeVcAzM0NAZmYmQOF6RMAzM0NAZmYmQOF6RMAzM0NAZmYmwLgeVcAzM0NAZmYmwLgeVcAAAAAAZmYmwOF6RMAAAAAAZmYmwOF6RMAAAAAAZmYmQLgeVcAAAAAAZmYmQOF6REAAAAAAZmYmQLgeVUAAAAAAZmYmQLgeVUAzM0NAZmYmQOF6REAzM0NAZmYmQLgeVUAAAAAAZmYmwOF6REAAAAAAZmYmwOF6REAzM0NAZmYmwLgeVUAzM0NAZmYmwLgeVUAAAAAAZmYmQLgeVUAAAAAAZmYmwLgeVUAzM0NAZmYmwLgeVUAzM0NAZmYmQOF6REAAAAAAZmYmwOF6REAAAAAAZmYmQOF6REAzM0NAZmYmQOF6REAzM0NAZmYmwOF6REAzM0NAZmYmQLgeVUAzM0NAZmYmQLgeVUAzM0NAZmYmwOF6REAzM0NAZmYmwOF6REAAAAAAZmYmwLgeVUAAAAAAZmYmwLgeVUAAAAAAZmYmQOF6REAAAAAAZmYmQAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAABAAAAAgAAAAAAAAACAAAAAwAAAAQAAAAFAAAABgAAAAQAAAAGAAAABwAAAAgAAAAJAAAACgAAAAgAAAAKAAAACwAAAAwAAAANAAAADgAAAAwAAAAOAAAADwAAABAAAAARAAAAEgAAABAAAAASAAAAEwAAABQAAAAVAAAAFgAAABQAAAAWAAAAFwAAABgAAAAZAAAAGgAAABgAAAAaAAAAGwAAABwAAAAdAAAAHgAAABwAAAAeAAAAHwAAACAAAAAhAAAAIgAAACAAAAAiAAAAIwAAACQAAAAlAAAAJgAAACQAAAAmAAAAJwAAACgAAAApAAAAKgAAACgAAAAqAAAAKwAAACwAAAAtAAAALgAAACwAAAAuAAAALwAAADAAAAAxAAAAMgAAADAAAAAyAAAAMwAAADQAAAA1AAAANgAAADQAAAA2AAAANwAAADgAAAA5AAAAOgAAADgAAAA6AAAAOwAAADwAAAA9AAAAPgAAADwAAAA+AAAAPwAAAEAAAABBAAAAQgAAAEAAAABCAAAAQwAAAEQAAABFAAAARgAAAEQAAABGAAAARwAAAEgAAABJAAAASgAAAEgAAABKAAAASwAAAEwAAABNAAAATgAAAEwAAABOAAAATwAAAFAAAABRAAAAUgAAAFAAAABSAAAAUwAAAFQAAABVAAAAVgAAAFQAAABWAAAAVwAAAFgAAABZAAAAWgAAAFgAAABaAAAAWwAAAFwAAABdAAAAXgAAAFwAAABeAAAAXwAAAGAAAABhAAAAYgAAAGAAAABiAAAAYwAAAGQAAABlAAAAZgAAAGQAAABmAAAAZwAAAGgAAABpAAAAagAAAGgAAABqAAAAawAAAGwAAABtAAAAbgAAAGwAAABuAAAAbwAAAHAAAABxAAAAcgAAAHAAAAByAAAAcwAAAHQAAAB1AAAAdgAAAHQAAAB2AAAAdwAAAHgAAAB5AAAAegAAAHgAAAB6AAAAewAAAHwAAAB9AAAAfgAAAHwAAAB+AAAAfwAAAIAAAACBAAAAggAAAIAAAACCAAAAgwAAAIQAAACFAAAAhgAAAIQAAACGAAAAhwAAAIgAAACJAAAAigAAAIgAAACKAAAAiwAAAIwAAACNAAAAjgAAAIwAAACOAAAAjwAAADMzU8AAAAAAAAAgwGZmRsAAAAAAAAAgwGZmRsAzM0NAAAAgwDMzU8AzM0NAAAAgwGZmRsAAAAAAzcwswDMzU8AAAAAAzcwswDMzU8AzM0NAzcwswGZmRsAzM0NAzcwswGZmRsAAAAAAAAAgwGZmRsAAAAAAzcwswGZmRsAzM0NAzcwswGZmRsAzM0NAAAAgwDMzU8AAAAAAzcwswDMzU8AAAAAAAAAgwDMzU8AzM0NAAAAgwDMzU8AzM0NAzcwswDMzU8AzM0NAAAAgwGZmRsAzM0NAAAAgwGZmRsAzM0NAzcwswDMzU8AzM0NAzcwswDMzU8AAAAAAzcwswGZmRsAAAAAAzcwswGZmRsAAAAAAAAAgwDMzU8AAAAAAAAAgwDMzU8AAAAAAzcwsQGZmRsAAAAAAzcwsQGZmRsAzM0NAzcwsQDMzU8AzM0NAzcwsQGZmRsAAAAAAAAAgQDMzU8AAAAAAAAAgQDMzU8AzM0NAAAAgQGZmRsAzM0NAAAAgQGZmRsAAAAAAzcwsQGZmRsAAAAAAAAAgQGZmRsAzM0NAAAAgQGZmRsAzM0NAzcwsQDMzU8AAAAAAAAAgQDMzU8AAAAAAzcwsQDMzU8AzM0NAzcwsQDMzU8AzM0NAAAAgQDMzU8AzM0NAzcwsQGZmRsAzM0NAzcwsQGZmRsAzM0NAAAAgQDMzU8AzM0NAAAAgQDMzU8AAAAAAAAAgQGZmRsAAAAAAAAAgQGZmRsAAAAAAzcwsQDMzU8AAAAAAzcwsQGZmRkAAAAAAAAAgwDMzU0AAAAAAAAAgwDMzU0AzM0NAAAAgwGZmRkAzM0NAAAAgwDMzU0AAAAAAzcwswGZmRkAAAAAAzcwswGZmRkAzM0NAzcwswDMzU0AzM0NAzcwswDMzU0AAAAAAAAAgwDMzU0AAAAAAzcwswDMzU0AzM0NAzcwswDMzU0AzM0NAAAAgwGZmRkAAAAAAzcwswGZmRkAAAAAAAAAgwGZmRkAzM0NAAAAgwGZmRkAzM0NAzcwswGZmRkAzM0NAAAAgwDMzU0AzM0NAAAAgwDMzU0AzM0NAzcwswGZmRkAzM0NAzcwswGZmRkAAAAAAzcwswDMzU0AAAAAAzcwswDMzU0AAAAAAAAAgwGZmRkAAAAAAAAAgwGZmRkAAAAAAzcwsQDMzU0AAAAAAzcwsQDMzU0AzM0NAzcwsQGZmRkAzM0NAzcwsQDMzU0AAAAAAAAAgQGZmRkAAAAAAAAAgQGZmRkAzM0NAAAAgQDMzU0AzM0NAAAAgQDMzU0AAAAAAzcwsQDMzU0AAAAAAAAAgQDMzU0AzM0NAAAAgQDMzU0AzM0NAzcwsQGZmRkAAAAAAAAAgQGZmRkAAAAAAzcwsQGZmRkAzM0NAzcwsQGZmRkAzM0NAAAAgQGZmRkAzM0NAzcwsQDMzU0AzM0NAzcwsQDMzU0AzM0NAAAAgQGZmRkAzM0NAAAAgQGZmRkAAAAAAAAAgQDMzU0AAAAAAAAAgQDMzU0AAAAAAzcwsQGZmRkAAAAAAzcwsQArXU8A9CjdAAAAwQArXU0A9CjdAAAAwQArXU0Bcj0JAAAAwQArXU8Bcj0JAAAAwQArXU0A9CjdAheshQArXU8A9CjdAheshQArXU8Bcj0JAheshQArXU0Bcj0JAheshQArXU0A9CjdAAAAwQArXU0A9CjdAheshQArXU0Bcj0JAheshQArXU0Bcj0JAAAAwQArXU8A9CjdAheshQArXU8A9CjdAAAAwQArXU8Bcj0JAAAAwQArXU8Bcj0JAheshQArXU8Bcj0JAAAAwQArXU0Bcj0JAAAAwQArXU0Bcj0JAheshQArXU8Bcj0JAheshQArXU8A9CjdAheshQArXU0A9CjdAheshQArXU0A9CjdAAAAwQArXU8A9CjdAAAAwQArXU8A9CjdAheshwArXU0A9CjdAheshwArXU0Bcj0JAheshwArXU8Bcj0JAheshwArXU0A9CjdAAAAwwArXU8A9CjdAAAAwwArXU8Bcj0JAAAAwwArXU0Bcj0JAAAAwwArXU0A9CjdAheshwArXU0A9CjdAAAAwwArXU0Bcj0JAAAAwwArXU0Bcj0JAheshwArXU8A9CjdAAAAwwArXU8A9CjdAheshwArXU8Bcj0JAheshwArXU8Bcj0JAAAAwwArXU8Bcj0JAheshwArXU0Bcj0JAheshwArXU0Bcj0JAAAAwwArXU8Bcj0JAAAAwwArXU8A9CjdAAAAwwArXU0A9CjdAAAAwwArXU0A9CjdAheshwArXU8A9CjdAheshwOF6VMAAAAAACtejPXE9SsAAAAAACtejPXE9SsAzM0NACtejPeF6VMAzM0NACtejPXE9SsAAAAAACtejveF6VMAAAAAACtejveF6VMAzM0NACtejvXE9SsAzM0NACtejvXE9SsAAAAAACtejPXE9SsAAAAAACtejvXE9SsAzM0NACtejvXE9SsAzM0NACtejPeF6VMAAAAAACtejveF6VMAAAAAACtejPeF6VMAzM0NACtejPeF6VMAzM0NACtejveF6VMAzM0NACtejPXE9SsAzM0NACtejPXE9SsAzM0NACtejveF6VMAzM0NACtejveF6VMAAAAAACtejvXE9SsAAAAAACtejvXE9SsAAAAAACtejPeF6VMAAAAAACtejPXE9SkAAAAAACtejPeF6VEAAAAAACtejPeF6VEAzM0NACtejPXE9SkAzM0NACtejPeF6VEAAAAAACtejvXE9SkAAAAAACtejvXE9SkAzM0NACtejveF6VEAzM0NACtejveF6VEAAAAAACtejPeF6VEAAAAAACtejveF6VEAzM0NACtejveF6VEAzM0NACtejPXE9SkAAAAAACtejvXE9SkAAAAAACtejPXE9SkAzM0NACtejPXE9SkAzM0NACtejvXE9SkAzM0NACtejPeF6VEAzM0NACtejPeF6VEAzM0NACtejvXE9SkAzM0NACtejvXE9SkAAAAAACtejveF6VEAAAAAACtejveF6VEAAAAAACtejPXE9SkAAAAAACtejPc3MTMAAAEBApHANwM3MTMAAAEBApHANQM3MTMBcj6pAAAAAAM3MTEAAAEBApHANQM3MTEAAAEBApHANwM3MTEBcj6pAAAAAAM3MbL8AAAAAAABwQM3MbD8AAAAAAABwQM3MbD8pXI8+AABwQM3MbL8pXI8+AABwQM3MbD8AAAAAZmYmQM3MbL8AAAAAZmYmQM3MbL8pXI8+ZmYmQM3MbD8pXI8+ZmYmQM3MbD8AAAAAAABwQM3MbD8AAAAAZmYmQM3MbD8pXI8+ZmYmQM3MbD8pXI8+AABwQM3MbL8AAAAAZmYmQM3MbL8AAAAAAABwQM3MbL8pXI8+AABwQM3MbL8pXI8+ZmYmQM3MbL8pXI8+AABwQM3MbD8pXI8+AABwQM3MbD8pXI8+ZmYmQM3MbL8pXI8+ZmYmQM3MbL8AAAAAZmYmQM3MbD8AAAAAZmYmQM3MbD8AAAAAAABwQM3MbL8AAAAAAABwQNNNYr9cj8I9exRuQMl2Pr9cj8I9exRuQMl2Pr97FBZAexRuQNNNYr97FBZAexRuQMl2Pr9cj8I9uB5lQNNNYr9cj8I9uB5lQNNNYr97FBZAuB5lQMl2Pr97FBZAuB5lQMl2Pr9cj8I9exRuQMl2Pr9cj8I9uB5lQMl2Pr97FBZAuB5lQMl2Pr97FBZAexRuQNNNYr9cj8I9uB5lQNNNYr9cj8I9exRuQNNNYr97FBZAexRuQNNNYr97FBZAuB5lQNNNYr97FBZAexRuQMl2Pr97FBZAexRuQMl2Pr97FBZAuB5lQNNNYr97FBZAuB5lQNNNYr9cj8I9uB5lQMl2Pr9cj8I9uB5lQMl2Pr9cj8I9exRuQNNNYr9cj8I9exRuQL6fWr8pXE8/9P1sQN0kRr8pXE8/9P1sQN0kRr8K12M/9P1sQL6fWr8K12M/9P1sQN0kRr8pXE8/HVosQL6fWr8pXE8/HVosQL6fWr8K12M/HVosQN0kRr8K12M/HVosQN0kRr8pXE8/9P1sQN0kRr8pXE8/HVosQN0kRr8K12M/HVosQN0kRr8K12M/9P1sQL6fWr8pXE8/HVosQL6fWr8pXE8/9P1sQL6fWr8K12M/9P1sQL6fWr8K12M/HVosQL6fWr8K12M/9P1sQN0kRr8K12M/9P1sQN0kRr8K12M/HVosQL6fWr8K12M/HVosQL6fWr8pXE8/HVosQN0kRr8pXE8/HVosQN0kRr8pXE8/9P1sQL6fWr8pXE8/9P1sQMl2Pj9cj8I9exRuQNNNYj9cj8I9exRuQNNNYj97FBZAexRuQMl2Pj97FBZAexRuQNNNYj9cj8I9uB5lQMl2Pj9cj8I9uB5lQMl2Pj97FBZAuB5lQNNNYj97FBZAuB5lQNNNYj9cj8I9exRuQNNNYj9cj8I9uB5lQNNNYj97FBZAuB5lQNNNYj97FBZAexRuQMl2Pj9cj8I9uB5lQMl2Pj9cj8I9exRuQMl2Pj97FBZAexRuQMl2Pj97FBZAuB5lQMl2Pj97FBZAexRuQNNNYj97FBZAexRuQNNNYj97FBZAuB5lQMl2Pj97FBZAuB5lQMl2Pj9cj8I9uB5lQNNNYj9cj8I9uB5lQNNNYj9cj8I9exRuQMl2Pj9cj8I9exRuQN0kRj8pXE8/9P1sQL6fWj8pXE8/9P1sQL6fWj8K12M/9P1sQN0kRj8K12M/9P1sQL6fWj8pXE8/HVosQN0kRj8pXE8/HVosQN0kRj8K12M/HVosQL6fWj8K12M/HVosQL6fWj8pXE8/9P1sQL6fWj8pXE8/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cT0iwD0Kh797FJpAcT0iQPYofL97FJpAcT0iQPYofL97FJpAcT0iwD0Kh797FJpAcT0iwD0Kh78K15dAcT0iwPYofL8K15dAcT0iwPYofL8K15dAcT0iQD0Kh78K15dAcT0iQAAAwL4K15dAcT0iQPYonL4K15dAcT0iQPYonL57FJpAcT0iQAAAwL57FJpAcT0iQPYonL4K15dAcT0iwAAAwL4K15dAcT0iwAAAwL57FJpAcT0iwPYonL57FJpAcT0iwPYonL4K15dAcT0iQPYonL4K15dAcT0iwPYonL57FJpAcT0iwPYonL57FJpAcT0iQAAAwL4K15dAcT0iwAAAwL4K15dAcT0iQAAAwL57FJpAcT0iQAAAwL57FJpAcT0iwAAAwL57FJpAcT0iQPYonL57FJpAcT0iQPYonL57FJpAcT0iwAAAwL57FJpAcT0iwAAAwL4K15dAcT0iwPYonL4K15dAcT0iwPYonL4K15dAcT0iQAAAwL4K15dAcT0iQPYonD4K15dAcT0iQAAAwD4K15dAcT0iQAAAwD57FJpAcT0iQPYonD57FJpAcT0iQAAAwD4K15dAcT0iwPYonD4K15dAcT0iwPYonD57FJpAcT0iwAAAwD57FJpAcT0iwAAAwD4K15dAcT0iQAAAwD4K15dAcT0iwAAAwD57FJpAcT0iwAAAwD57FJpAcT0iQPYonD4K15dAcT0iwPYonD4K15dAcT0iQPYonD57FJpAcT0iQPYonD57FJpAcT0iwPYonD57FJpAcT0iQAAAwD57FJpAcT0iQAAAwD57FJpAcT0iwPYonD57FJpAcT0iwPYonD4K15dAcT0iwAAAwD4K15dAcT0iwAAAwD4K15dAcT0iQPYonD4K15dAcT0iQPYofD8K15dAcT0iQD0Khz8K15dAcT0iQD0Khz97FJpAcT0iQPYofD97FJpAcT0iQD0Khz8K15dAcT0iwPYofD8K15dAcT0iwPYofD97FJpAcT0iwD0Khz97FJpAcT0iwD0Khz8K15dAcT0iQD0Khz8K15dAcT0iwD0Khz97FJpAcT0iwD0Khz97FJpAcT0iQPYofD8K15dAcT0iwPYofD8K15dAcT0iQPYofD97FJpAcT0iQPYofD97FJpAcT0iwPYofD97FJpAcT0iQD0Khz97FJpAcT0iQD0Khz97FJpAcT0iwPYofD97FJpAcT0iwPYofD8K15dAcT0iwD0Khz8K15dAcT0iwD0Khz8K15dAcT0iQPYofD8K15dAcT0iQLge1T8K15dAcT0iQHsU3j8K15dAcT0iQHsU3j97FJpAcT0iQLge1T97FJpAcT0iQHsU3j8K15dAcT0iwLge1T8K15dAcT0iwLge1T97FJpAcT0iwHsU3j97FJpAcT0iwHsU3j8K15dAcT0iQHsU3j8K15dAcT0iwHsU3j97FJpAcT0iwHsU3j97FJpAcT0iQLge1T8K15dAcT0iwLge1T8K15dAcT0iQLge1T97FJpAcT0iQLge1T97FJpAcT0iwLge1T97FJpAcT0iQHsU3j97FJpAcT0iQHsU3j97FJpAcT0iwLge1T97FJpAcT0iwLge1T8K15dAcT0iwHsU3j8K15dAcT0iwHsU3j8K15dAcT0iQLge1T8K15dAcT0iQAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAADAPwAAAAAAAEA/AADAPwAAAAAAAAAAAADAPwAAAAAAAEA/AADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAABAAAAAgAAAAAAAAACAAAAAwAAAAQAAAAFAAAABgAAAAQAAAAGAAAABwAAAAgAAAAJAAAACgAAAAgAAAAKAAAACwAAAAwAAAANAAAADgAAAAwAAAAOAAAADwAAABAAAAARAAAAEgAAABAAAAASAAAAEwAAABQAAAAVAAAAFgAAABQAAAAWAAAAFwAAABgAAAAZAAAAGgAAABgAAAAaAAAAGwAAABwAAAAdAAAAHgAAABwAAAAeAAAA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TQEAAE4BAABPAQAAUAEAAE4BAABQAQAAUQEAAFIBAABTAQAAVAEAAFIBAABUAQAAVQEAAFYBAABXAQAAWAEAAFYBAABYAQAAWQEAAFoBAABbAQAAXAEAAFoBAABcAQAAXQEAAF4BAABfAQAAYAEAAF4BAABgAQAAYQEAAGIBAABjAQAAZAEAAGIBAABkAQAAZQEAAGYBAABnAQAAaAEAAGYBAABoAQAAaQEAAGoBAABrAQAAbAEAAGoBAABsAQAAbQEAAG4BAABvAQAAcAEAAG4BAABwAQAAcQEAAHIBAABzAQAAdAEAAHIBAAB0AQAAdQEAAHYBAAB3AQAAeAEAAHYBAAB4AQAAeQEAAHoBAAB7AQAAfAEAAHoBAAB8AQAAfQEAAH4BAAB/AQAAgAEAAH4BAACAAQAAgQEAAIIBAACDAQAAhAEAAIIBAACEAQAAhQEAAIYBAACHAQAAiAEAAIYBAACIAQAAiQEAAIoBAACLAQAAjAEAAIoBAACMAQAAjQEAAI4BAACPAQAAkAEAAI4BAACQAQAAkQEAAJIBAACTAQAAlAEAAJIBAACUAQAAlQEAAJYBAACXAQAAmAEAAJYBAACYAQAAmQEAAJoBAACbAQAAnAEAAJoBAACcAQAAnQEAAJ4BAACfAQAAoAEAAJ4BAACgAQAAoQEAAKIBAACjAQAApAEAAKIBAACkAQAApQEAAKYBAACnAQAAqAEAAKYBAACoAQAAqQEAAKoBAACrAQAArAEAAKoBAACsAQAArQEAAK4BAACvAQAAsAEAAK4BAACwAQAAsQEAALIBAACzAQAAtAEAALIBAAC0AQAAtQEAALYBAAC3AQAAuAEAALYBAAC4AQAAuQEAALoBAAC7AQAAvAEAALoBAAC8AQAAvQEAAL4BAAC/AQAAwAEAAL4BAADAAQAAwQEAAMIBAADDAQAAxAEAAMIBAADEAQAAxQEAAMYBAADHAQAAyAEAAMYBAADIAQAAyQEAAMoBAADLAQAAzAEAAMoBAADMAQAAzQEAAM4BAADPAQAA0AEAAM4BAADQAQAA0QEAANIBAADTAQAA1AEAANIBAADUAQAA1QEAANYBAADXAQAA2AEAANYBAADYAQAA2QEAANoBAADbAQAA3AEAANoBAADcAQAA3QEAAN4BAADfAQAA4AEAAN4BAADgAQAA4QEAAOIBAADjAQAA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AADEQArXo7wK14O/zcyYQOF6FL8K14O/zcyYQArXo7wK14O/AADEQArXo7wK14O/AADEQOF6FL8K14O/AADEQArXo7zXo/C+AADEQArXo7zXo/C+AADEQOF6FL8K14O/AADEQOF6FL8K14O/zcyYQOF6FL/Xo/C+zcyYQOF6FL/Xo/C+zcyYQArXo7wK14O/zcyYQArXo7wfhYu/SOHCQArXIz2F69G+SOHCQArXIz2F69G+UrjGQArXIz0fhYu/UrjGQArXIz2F69G+SOHCQArXI78fhYu/SOHCQArXI78fhYu/UrjGQArXI7+F69G+UrjGQArXI7+F69G+SOHCQArXIz2F69G+SOHCQArXI7+F69G+UrjGQArXI7+F69G+UrjGQArXIz0fhYu/SOHCQArXI78fhYu/SOHCQArXIz0fhYu/UrjGQArXIz0fhYu/UrjGQArXI78fhYu/UrjGQArXIz2F69G+UrjGQArXIz2F69G+UrjGQArXI78fhYu/UrjGQArXI78fhYu/SOHCQArXI7+F69G+SOHCQArXI7+F69G+SOHCQArXIz0fhYu/SOHCQArXIz0AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAQAAAAIAAAAAAAAAAgAAAAMAAAAEAAAABQAAAAYAAAAEAAAABgAAAAcAAAAIAAAACQAAAAoAAAAIAAAACgAAAAsAAAAMAAAADQAAAA4AAAAMAAAADgAAAA8AAAAQAAAAEQAAABIAAAAQAAAAEgAAABMAAAAUAAAAFQAAABYAAAAUAAAAFgAAABcAAAAYAAAAGQAAABoAAAAYAAAAGgAAABsAAAAcAAAAHQAAAB4AAAAcAAAAHgAAAB8AAAAgAAAAIQAAACIAAAAgAAAAIgAAACMAAAAkAAAAJQAAACYAAAAkAAAAJgAAACcAAAAoAAAAKQAAACoAAAAoAAAAKgAAACsAAAAsAAAALQAAAC4AAAAsAAAALgAAAC8AAAAAACjAheuRP1yPMkAzM6O/heuRP1yPMkAzM6O/ZmYGQFyPMkAAACjAZmYGQFyPMkAzM6O/heuRP6RwLUAAACjAheuRP6RwLUAAACjAZmYGQKRwLUAzM6O/ZmYGQKRwLUAzM6O/heuRP1yPMkAzM6O/heuRP6RwLUAzM6O/ZmYGQKRwLUAzM6O/ZmYGQFyPMkAAACjAheuRP6RwLUAAACjAheuRP1yPMkAAACjAZmYGQFyPMkAAACjAZmYGQKRwLUAAACjAZmYGQFyPMkAzM6O/ZmYGQFyPMkAzM6O/ZmYGQKRwLUAAACjAZmYGQKRwLUAAACjAheuRP6RwLUAzM6O/heuRP6RwLUAzM6O/heuRP1yPMkAAACjAheuRP1yPMkBmZlbAheuRP5qZ6b9mZlbAheuRPzMz875mZlbAZmYGQDMz875mZlbAZmYGQJqZ6b9mZlbAheuRPzMz8z5mZlbAheuRP5qZ6T9mZlbAZmYGQJqZ6T9mZlbAZmYGQDMz8z5mZlZAheuRPzMz875mZlZAheuRP5qZ6b9mZlZAZmYGQJqZ6b9mZlZAZmYGQDMz875mZlZAheuRP5qZ6T9mZlZAheuRPzMz8z5mZlZAZmYGQDMz8z5mZlZAZmYGQJqZ6T8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAABAAAAAgAAAAAAAAACAAAAAwAAAAQAAAAFAAAABgAAAAQAAAAGAAAABwAAAAgAAAAJAAAACgAAAAgAAAAKAAAACwAAAAwAAAANAAAADgAAAAwAAAAOAAAADwAAABAAAAARAAAAEgAAABAAAAASAAAAEwAAABQAAAAVAAAAFgAAABQAAAAWAAAAFwAAABgAAAAZAAAAGgAAABgAAAAaAAAAGwAAABwAAAAdAAAAHgAAABwAAAAeAAAAHwAAACAAAAAhAAAAIgAAACAAAAAiAAAAIwAAACQAAAAlAAAAJgAAACQAAAAmAAAAJwAAAA==",
  "model_hut_full_2.glb": "data:model/gltf-binary;base64,Z2xURgIAAAAsUgEAmBkAAEpTT057ImFzc2V0Ijp7InZlcnNpb24iOiIyLjAiLCJnZW5lcmF0b3IiOiJLb3pha1N0cmlrZTNEIEZ1bGwgM0QgSHV0IEJ1aWxkZXIifSwic2NlbmUiOjAsInNjZW5lcyI6W3sibm9kZXMiOlswLDEsMiwzLDQsNV19XSwibm9kZXMiOlt7Im5hbWUiOiJTdG9uZUZvdW5kYXRpb24iLCJtZXNoIjowfSx7Im5hbWUiOiJQbGFzdGVyV2FsbHMiLCJtZXNoIjoxfSx7Im5hbWUiOiJUaW1iZXJBbmRQb3JjaCIsIm1lc2giOjJ9LHsibmFtZSI6IlRoYXRjaGVkUm9vZiIsIm1lc2giOjN9LHsibmFtZSI6IkJyaWNrQ2hpbW5leSIsIm1lc2giOjR9LHsibmFtZSI6IldpbmRvd3NBbmRTaHV0dGVycyIsIm1lc2giOjV9XSwibWVzaGVzIjpbeyJuYW1lIjoiU3RvbmVGb3VuZGF0aW9uIiwicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MCwiTk9STUFMIjoxLCJURVhDT09SRF8wIjoyfSwiaW5kaWNlcyI6MywibWF0ZXJpYWwiOjN9XX0seyJuYW1lIjoiUGxhc3RlcldhbGxzIiwicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6NCwiTk9STUFMIjo1LCJURVhDT09SRF8wIjo2fSwiaW5kaWNlcyI6NywibWF0ZXJpYWwiOjB9XX0seyJuYW1lIjoiVGltYmVyQW5kUG9yY2giLCJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjo4LCJOT1JNQUwiOjksIlRFWENPT1JEXzAiOjEwfSwiaW5kaWNlcyI6MTEsIm1hdGVyaWFsIjoyfV19LHsibmFtZSI6IlRoYXRjaGVkUm9vZiIsInByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjEyLCJOT1JNQUwiOjEzLCJURVhDT09SRF8wIjoxNH0sImluZGljZXMiOjE1LCJtYXRlcmlhbCI6MX1dfSx7Im5hbWUiOiJCcmlja0NoaW1uZXkiLCJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjoxNiwiTk9STUFMIjoxNywiVEVYQ09PUkRfMCI6MTh9LCJpbmRpY2VzIjoxOSwibWF0ZXJpYWwiOjR9XX0seyJuYW1lIjoiV2luZG93c0FuZFNodXR0ZXJzIiwicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MjAsIk5PUk1BTCI6MjEsIlRFWENPT1JEXzAiOjIyfSwiaW5kaWNlcyI6MjMsIm1hdGVyaWFsIjo1fV19XSwibWF0ZXJpYWxzIjpbeyJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlsxLjAsMS4wLDEuMCwxLjBdLCJyb3VnaG5lc3NGYWN0b3IiOjAuODgsIm1ldGFsbGljRmFjdG9yIjowLjAsImJhc2VDb2xvclRleHR1cmUiOnsiaW5kZXgiOjB9fSwiZG91YmxlU2lkZWQiOnRydWV9LHsicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMS4wLDEuMCwxLjAsMS4wXSwicm91Z2huZXNzRmFjdG9yIjowLjk0LCJtZXRhbGxpY0ZhY3RvciI6MC4wLCJiYXNlQ29sb3JUZXh0dXJlIjp7ImluZGV4IjoxfX0sImRvdWJsZVNpZGVkIjp0cnVlfSx7InBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzEuMCwxLjAsMS4wLDEuMF0sInJvdWdobmVzc0ZhY3RvciI6MC44MiwibWV0YWxsaWNGYWN0b3IiOjAuMCwiYmFzZUNvbG9yVGV4dHVyZSI6eyJpbmRleCI6Mn19LCJkb3VibGVTaWRlZCI6dHJ1ZX0seyJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlsxLjAsMS4wLDEuMCwxLjBdLCJyb3VnaG5lc3NGYWN0b3IiOjAuOTIsIm1ldGFsbGljRmFjdG9yIjowLjAsImJhc2VDb2xvclRleHR1cmUiOnsiaW5kZXgiOjN9fSwiZG91YmxlU2lkZWQiOnRydWV9LHsicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMS4wLDEuMCwxLjAsMS4wXSwicm91Z2huZXNzRmFjdG9yIjowLjg2LCJtZXRhbGxpY0ZhY3RvciI6MC4wLCJiYXNlQ29sb3JUZXh0dXJlIjp7ImluZGV4Ijo0fX0sImRvdWJsZVNpZGVkIjp0cnVlfSx7InBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzEuMCwxLjAsMS4wLDEuMF0sInJvdWdobmVzc0ZhY3RvciI6MC42NSwibWV0YWxsaWNGYWN0b3IiOjAuMCwiYmFzZUNvbG9yVGV4dHVyZSI6eyJpbmRleCI6NX19LCJkb3VibGVTaWRlZCI6dHJ1ZX1dLCJ0ZXh0dXJlcyI6W3sic291cmNlIjowfSx7InNvdXJjZSI6MX0seyJzb3VyY2UiOjJ9LHsic291cmNlIjozfSx7InNvdXJjZSI6NH0seyJzb3VyY2UiOjV9XSwiaW1hZ2VzIjpbeyJtaW1lVHlwZSI6ImltYWdlL3BuZyIsImJ1ZmZlclZpZXciOjB9LHsibWltZVR5cGUiOiJpbWFnZS9wbmciLCJidWZmZXJWaWV3IjoxfSx7Im1pbWVUeXBlIjoiaW1hZ2UvcG5nIiwiYnVmZmVyVmlldyI6Mn0seyJtaW1lVHlwZSI6ImltYWdlL3BuZyIsImJ1ZmZlclZpZXciOjN9LHsibWltZVR5cGUiOiJpbWFnZS9wbmciLCJidWZmZXJWaWV3Ijo0fSx7Im1pbWVUeXBlIjoiaW1hZ2UvcG5nIiwiYnVmZmVyVmlldyI6NX1dLCJhY2Nlc3NvcnMiOlt7ImJ1ZmZlclZpZXciOjYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy4zMTk5OTk5MzMyNDI3OTgsMC4wLC0yLjcyMDAwMDAyODYxMDIyOTVdLCJtYXgiOlszLjMxOTk5OTkzMzI0Mjc5OCwwLjM2MDAwMDAxNDMwNTExNDc1LDIuNzIwMDAwMDI4NjEwMjI5NV19LHsiYnVmZmVyVmlldyI6NywiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6OSwiY29tcG9uZW50VHlwZSI6NTEyNSwiY291bnQiOjM2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoxMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjE0NCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy4zMjk5OTk5MjM3MDYwNTQ3LDAuMCwtMi43MzAwMDAwMTkwNzM0ODYzXSwibWF4IjpbMy4zMjk5OTk5MjM3MDYwNTQ3LDMuMDQ5OTk5OTUyMzE2Mjg0LDIuNzMwMDAwMDE5MDczNDg2M119LHsiYnVmZmVyVmlldyI6MTEsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxNDQsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjE0NCwidHlwZSI6IlZFQzIifSx7ImJ1ZmZlclZpZXciOjEzLCJjb21wb25lbnRUeXBlIjo1MTI1LCJjb3VudCI6MjE2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoxNCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjU1OCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy4zMTk5OTk5MzMyNDI3OTgsMC4wLC0yLjc1XSwibWF4IjpbMy4zMTk5OTk5MzMyNDI3OTgsNS4zMjk5OTk5MjM3MDYwNTUsMy44ODAwMDAxMTQ0NDA5MThdfSx7ImJ1ZmZlclZpZXciOjE1LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NTU4LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo1NTgsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3IjoxNywiY29tcG9uZW50VHlwZSI6NTEyNSwiY291bnQiOjgzNCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MTgsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjozMiwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy42MTk5OTk4ODU1NTkwODIsMy4wLC0yLjk4MDAwMDAxOTA3MzQ4NjNdLCJtYXgiOlszLjYxOTk5OTg4NTU1OTA4Miw1LjMyOTk5OTkyMzcwNjA1NSwyLjk4MDAwMDAxOTA3MzQ4NjNdfSx7ImJ1ZmZlclZpZXciOjE5LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MzIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoyMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjMyLCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6MjEsImNvbXBvbmVudFR5cGUiOjUxMjUsImNvdW50Ijo0OCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MjIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo0OCwidHlwZSI6IlZFQzMiLCJtaW4iOlswLjQwOTk5OTk5NjQyMzcyMTMsNC43NzUwMDAwOTUzNjc0MzIsLTAuNjM5OTk5OTg1Njk0ODg1M10sIm1heCI6WzEuMDkwMDAwMDMzMzc4NjAxLDYuMjEwMDAwMDM4MTQ2OTczLDAuMDM5OTk5OTk5MTA1OTMwMzNdfSx7ImJ1ZmZlclZpZXciOjIzLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NDgsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoyNCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjQ4LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6MjUsImNvbXBvbmVudFR5cGUiOjUxMjUsImNvdW50Ijo3MiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MjYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo0MCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy4zNDk5OTk5MDQ2MzI1Njg0LDEuMTM5OTk5OTg1Njk0ODg1MywtMS44MjUwMDAwNDc2ODM3MTU4XSwibWF4IjpbMy4zNDk5OTk5MDQ2MzI1Njg0LDIuMDk5OTk5OTA0NjMyNTY4NCwyLjc4OTk5OTk2MTg1MzAyNzNdfSx7ImJ1ZmZlclZpZXciOjI3LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NDAsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoyOCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjQwLCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6MjksImNvbXBvbmVudFR5cGUiOjUxMjUsImNvdW50Ijo2MCwidHlwZSI6IlNDQUxBUiJ9XSwiYnVmZmVyVmlld3MiOlt7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6MCwiYnl0ZUxlbmd0aCI6MTE1MDl9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0IjoxMTUxMiwiYnl0ZUxlbmd0aCI6MzM1MjN9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo0NTAzNiwiYnl0ZUxlbmd0aCI6NTMzfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NDU1NzIsImJ5dGVMZW5ndGgiOjEwMTh9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo0NjU5MiwiYnl0ZUxlbmd0aCI6NDU3fSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NDcwNTIsImJ5dGVMZW5ndGgiOjgwMX0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjQ3ODU2LCJieXRlTGVuZ3RoIjoyODgsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo0ODE0NCwiYnl0ZUxlbmd0aCI6Mjg4LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NDg0MzIsImJ5dGVMZW5ndGgiOjE5MiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjQ4NjI0LCJieXRlTGVuZ3RoIjoxNDQsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo0ODc2OCwiYnl0ZUxlbmd0aCI6MTcyOCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjUwNDk2LCJieXRlTGVuZ3RoIjoxNzI4LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NTIyMjQsImJ5dGVMZW5ndGgiOjExNTIsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo1MzM3NiwiYnl0ZUxlbmd0aCI6ODY0LCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NTQyNDAsImJ5dGVMZW5ndGgiOjY2OTYsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo2MDkzNiwiYnl0ZUxlbmd0aCI6NjY5NiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjY3NjMyLCJieXRlTGVuZ3RoIjo0NDY0LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NzIwOTYsImJ5dGVMZW5ndGgiOjMzMzYsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo3NTQzMiwiYnl0ZUxlbmd0aCI6Mzg0LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NzU4MTYsImJ5dGVMZW5ndGgiOjM4NCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjc2MjAwLCJieXRlTGVuZ3RoIjoyNTYsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo3NjQ1NiwiYnl0ZUxlbmd0aCI6MTkyLCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NzY2NDgsImJ5dGVMZW5ndGgiOjU3NiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjc3MjI0LCJieXRlTGVuZ3RoIjo1NzYsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo3NzgwMCwiYnl0ZUxlbmd0aCI6Mzg0LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NzgxODQsImJ5dGVMZW5ndGgiOjI4OCwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVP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PXm0u/aZmNd57/wv/VX3VdkBQJgAQJgAQJgAQFj2JuDcXh4+HT3CJHv7B3/9bAnHwDR2ABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABAmABC2PXqApdjbPxg9wqUt4RiYxg4AwgQAwgQAwgQAwtwEnMnLw6ejR5jkrBt+SzgGprEDgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgDABgLDt0QMsxd7+wegRLm0Jx8A0dgAQJgAQJgAQJgAQJgAQJgAQttJjwOP3H9c9BwxTPr+9B7CiF6+PRo8As3MJAGFbnz+8Oxk9BDCGHQCECQCECQCECQCECQCECQCE/QR/v4I3P67gmQAAAABJRU5ErkJgggAAAOF6VMAAAAAAexQuQOF6VEAAAAAAexQuQOF6VEDsUbg+exQuQOF6VMDsUbg+exQuQOF6VEAAAAAAexQuwOF6VMAAAAAAexQuwOF6VMDsUbg+exQuwOF6VEDsUbg+exQuwOF6VEAAAAAAexQuQOF6VEAAAAAAexQuwOF6VEDsUbg+exQuwOF6VEDsUbg+exQuQOF6VMAAAAAAexQuwOF6VMAAAAAAexQuQOF6VMDsUbg+exQuQOF6VMDsUbg+exQuwOF6VMDsUbg+exQuQOF6VEDsUbg+exQuQOF6VEDsUbg+exQuwOF6VMDsUbg+exQuwOF6VMAAAAAAexQuwOF6VEAAAAAAexQuwOF6VEAAAAAAexQuQOF6VMAAAAAAexQuQAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAABAQAAAAAAAAEBAAABAQAAAAAAAAEBAAAAAAAAAAAAAAEBAAAAAAAAAQEAAAEBAAAAAAAAAQEAAAAAAAAAAAAAAQEAAAAAAAABAQAAAQEAAAAAAAABAQAAAAAAAAAAAAABAQAAAAAAAAEBAAABAQAAAAAAAAEBAAAAAAAAAAAAAAEBAAAAAAAAAQEAAAEBAAAAAAAAAQEAAAAAAAAAAAAAAQEAAAAAAAABAQAAAQEAAAAAAAABAQAAAAAABAAAAAgAAAAAAAAACAAAAAwAAAAQAAAAFAAAABgAAAAQAAAAGAAAABwAAAAgAAAAJAAAACgAAAAgAAAAKAAAACwAAAAwAAAANAAAADgAAAAwAAAAOAAAADwAAABAAAAARAAAAEgAAABAAAAASAAAAEwAAABQAAAAVAAAAFgAAABQAAAAWAAAAFwAAAM3MTMAAAAAAexQewM3MTEAAAAAAexQewM3MTEAzM0NAexQewM3MTMAzM0NAexQewM3MTEAAAAAAUrguwM3MTMAAAAAAUrguwM3MTMAzM0NAUrguwM3MTEAzM0NAUrguwM3MTEAAAAAAexQewM3MTEAAAAAAUrguwM3MTEAzM0NAUrguwM3MTEAzM0NAexQewM3MTMAAAAAAUrguwM3MTMAAAAAAexQewM3MTMAzM0NAexQewM3MTMAzM0NAUrguwM3MTMAzM0NAexQewM3MTEAzM0NAexQewM3MTEAzM0NAUrguwM3MTMAzM0NAUrguwM3MTMAAAAAAUrguwM3MTEAAAAAAUrguwM3MTEAAAAAAexQewM3MTMAAAAAAexQewM3MTMAAAAAAUrguQArXI78AAAAAUrguQArXI78zM0NAUrguQM3MTMAzM0NAUrguQArXI78AAAAAexQeQM3MTMAAAAAAexQeQM3MTMAzM0NAexQeQArXI78zM0NAexQeQArXI78AAAAAUrguQArXI78AAAAAexQeQArXI78zM0NAexQeQArXI78zM0NAUrguQM3MTMAAAAAAexQeQM3MTMAAAAAAUrguQM3MTMAzM0NAUrguQM3MTMAzM0NAexQeQM3MTMAzM0NAUrguQArXI78zM0NAUrguQArXI78zM0NAexQeQM3MTMAzM0NAexQeQM3MTMAAAAAAexQeQArXI78AAAAAexQeQArXI78AAAAAUrguQM3MTMAAAAAAUrguQArXIz8AAAAAUrguQM3MTEAAAAAAUrguQM3MTEAzM0NAUrguQArXIz8zM0NAUrguQM3MTEAAAAAAexQeQArXIz8AAAAAexQeQArXIz8zM0NAexQeQM3MTEAzM0NAexQeQM3MTEAAAAAAUrguQM3MTEAAAAAAexQeQM3MTEAzM0NAexQeQM3MTEAzM0NAUrguQArXIz8AAAAAexQeQArXIz8AAAAAUrguQArXIz8zM0NAUrguQArXIz8zM0NAexQeQArXIz8zM0NAUrguQM3MTEAzM0NAUrguQM3MTEAzM0NAexQeQArXIz8zM0NAexQeQArXIz8AAAAAexQeQM3MTEAAAAAAexQeQM3MTEAAAAAAUrguQArXIz8AAAAAUrguQArXI78fhQtAUrguQArXIz8fhQtAUrguQArXIz8zM0NAUrguQArXI78zM0NAUrguQArXIz8fhQtAexQeQArXI78fhQtAexQeQArXI78zM0NAexQeQArXIz8zM0NAexQeQArXIz8fhQtAUrguQArXIz8fhQtAexQeQArXIz8zM0NAexQeQArXIz8zM0NAUrguQArXI78fhQtAexQeQArXI78fhQtAUrguQArXI78zM0NAUrguQArXI78zM0NAexQeQArXI78zM0NAUrguQArXIz8zM0NAUrguQArXIz8zM0NAexQeQArXI78zM0NAexQeQArXI78fhQtAexQeQArXIz8fhQtAexQeQArXIz8fhQtAUrguQArXI78fhQtAUrguQLgeVcAAAAAAZmYmQOF6RMAAAAAAZmYmQOF6RMAzM0NAZmYmQLgeVcAzM0NAZmYmQOF6RMAAAAAAZmYmwLgeVcAAAAAAZmYmwLgeVcAzM0NAZmYmwOF6RMAzM0NAZmYmwOF6RMAAAAAAZmYmQOF6RMAAAAAAZmYmwOF6RMAzM0NAZmYmwOF6RMAzM0NAZmYmQLgeVcAAAAAAZmYmwLgeVcAAAAAAZmYmQLgeVcAzM0NAZmYmQLgeVcAzM0NAZmYmwLgeVcAzM0NAZmYmQOF6RMAzM0NAZmYmQOF6RMAzM0NAZmYmwLgeVcAzM0NAZmYmwLgeVcAAAAAAZmYmwOF6RMAAAAAAZmYmwOF6RMAAAAAAZmYmQLgeVcAAAAAAZmYmQOF6REAAAAAAZmYmQLgeVUAAAAAAZmYmQLgeVUAzM0NAZmYmQOF6REAzM0NAZmYmQLgeVUAAAAAAZmYmwOF6REAAAAAAZmYmwOF6REAzM0NAZmYmwLgeVUAzM0NAZmYmwLgeVUAAAAAAZmYmQLgeVUAAAAAAZmYmwLgeVUAzM0NAZmYmwLgeVUAzM0NAZmYmQOF6REAAAAAAZmYmwOF6REAAAAAAZmYmQOF6REAzM0NAZmYmQOF6REAzM0NAZmYmwOF6REAzM0NAZmYmQLgeVUAzM0NAZmYmQLgeVUAzM0NAZmYmwOF6REAzM0NAZmYmwOF6REAAAAAAZmYmwLgeVUAAAAAAZmYmwLgeVUAAAAAAZmYmQOF6REAAAAAAZmYmQAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAACAPwAAAAAAAIA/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AAAgQGZmRsAAAAAAzcwsQGZmRsAAAAAAAAAgQGZmRsAzM0NAAAAgQGZmRsAzM0NAzcwsQDMzU8AAAAAAAAAgQDMzU8AAAAAAzcwsQDMzU8AzM0NAzcwsQDMzU8AzM0NAAAAgQDMzU8AzM0NAzcwsQGZmRsAzM0NAzcwsQGZmRsAzM0NAAAAgQDMzU8AzM0NAAAAgQDMzU8AAAAAAAAAgQGZmRsAAAAAAAAAgQGZmRsAAAAAAzcwsQDMzU8AAAAAAzcwsQGZmRkAAAAAAAAAgwDMzU0AAAAAAAAAgwDMzU0AzM0NAAAAgwGZmRkAzM0NAAAAgwDMzU0AAAAAAzcwswGZmRkAAAAAAzcwswGZmRkAzM0NAzcwswDMzU0AzM0NAzcwswDMzU0AAAAAAAAAgwDMzU0AAAAAAzcwswDMzU0AzM0NAzcwswDMzU0AzM0NAAAAgwGZmRkAAAAAAzcwswGZmRkAAAAAAAAAgwGZmRkAzM0NAAAAgwGZmRkAzM0NAzcwswGZmRkAzM0NAAAAgwDMzU0AzM0NAAAAgwDMzU0AzM0NAzcwswGZmRkAzM0NAzcwswGZmRkAAAAAAzcwswDMzU0AAAAAAzcwswDMzU0AAAAAAAAAgwGZmRkAAAAAAAAAgwGZmRkAAAAAAzcwsQDMzU0AAAAAAzcwsQDMzU0AzM0NAzcwsQGZmRkAzM0NAzcwsQDMzU0AAAAAAAAAgQGZmRkAAAAAAAAAgQGZmRkAzM0NAAAAgQDMzU0AzM0NAAAAgQDMzU0AAAAAAzcwsQDMzU0AAAAAAAAAgQDMzU0AzM0NAAAAgQDMzU0AzM0NAzcwsQGZmRkAAAAAAAAAgQGZmRkAAAAAAzcwsQGZmRkAzM0NAzcwsQGZmRkAzM0NAAAAgQGZmRkAzM0NAzcwsQDMzU0AzM0NAzcwsQDMzU0AzM0NAAAAgQGZmRkAzM0NAAAAgQGZmRkAAAAAAAAAgQDMzU0AAAAAAAAAgQDMzU0AAAAAAzcwsQGZmRkAAAAAAzcwsQArXU8A9CjdAAAAwQArXU0A9CjdAAAAwQArXU0Bcj0JAAAAwQArXU8Bcj0JAAAAwQArXU0A9CjdAheshQArXU8A9CjdAheshQArXU8Bcj0JAheshQArXU0Bcj0JAheshQArXU0A9CjdAAAAwQArXU0A9CjdAheshQArXU0Bcj0JAheshQArXU0Bcj0JAAAAwQArXU8A9CjdAheshQArXU8A9CjdAAAAwQArXU8Bcj0JAAAAwQArXU8Bcj0JAheshQArXU8Bcj0JAAAAwQArXU0Bcj0JAAAAwQArXU0Bcj0JAheshQArXU8Bcj0JAheshQArXU8A9CjdAheshQArXU0A9CjdAheshQArXU0A9CjdAAAAwQArXU8A9CjdAAAAwQArXU8A9CjdAheshwArXU0A9CjdAheshwArXU0Bcj0JAheshwArXU8Bcj0JAheshwArXU0A9CjdAAAAwwArXU8A9CjdAAAAwwArXU8Bcj0JAAAAwwArXU0Bcj0JAAAAwwArXU0A9CjdAheshwArXU0A9CjdAAAAwwArXU0Bcj0JAAAAwwArXU0Bcj0JAheshwArXU8A9CjdAAAAwwArXU8A9CjdAheshwArXU8Bcj0JAheshwArXU8Bcj0JAAAAwwArXU8Bcj0JAheshwArXU0Bcj0JAheshwArXU0Bcj0JAAAAwwArXU8Bcj0JAAAAwwArXU8A9CjdAAAAwwArXU0A9CjdAAAAwwArXU0A9CjdAheshwArXU8A9CjdAheshwOF6VMAAAAAACtejPXE9SsAAAAAACtejPXE9SsAzM0NACtejPeF6VMAzM0NACtejPXE9SsAAAAAACtejveF6VMAAAAAACtejveF6VMAzM0NACtejvXE9SsAzM0NACtejvXE9SsAAAAAACtejPXE9SsAAAAAACtejvXE9SsAzM0NACtejvXE9SsAzM0NACtejPeF6VMAAAAAACtejveF6VMAAAAAACtejPeF6VMAzM0NACtejPeF6VMAzM0NACtejveF6VMAzM0NACtejPXE9SsAzM0NACtejPXE9SsAzM0NACtejveF6VMAzM0NACtejveF6VMAAAAAACtejvXE9SsAAAAAACtejvXE9SsAAAAAACtejPeF6VMAAAAAACtejPXE9SkAAAAAACtejPeF6VEAAAAAACtejPeF6VEAzM0NACtejPXE9SkAzM0NACtejPeF6VEAAAAAACtejvXE9SkAAAAAACtejvXE9SkAzM0NACtejveF6VEAzM0NACtejveF6VEAAAAAACtejPeF6VEAAAAAACtejveF6VEAzM0NACtejveF6VEAzM0NACtejPXE9SkAAAAAACtejvXE9SkAAAAAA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cT0iwAAAwL4K15dAcT0iwPYonL4K15dAcT0iwPYonL4K15dAcT0iQAAAwL4K15dAcT0iQPYonD4K15dAcT0iQAAAwD4K15dAcT0iQAAAwD57FJpAcT0iQPYonD57FJpAcT0iQAAAwD4K15dAcT0iwPYonD4K15dAcT0iwPYonD57FJpAcT0iwAAAwD57FJpAcT0iwAAAwD4K15dAcT0iQAAAwD4K15dAcT0iwAAAwD57FJpAcT0iwAAAwD57FJpAcT0iQPYonD4K15dAcT0iwPYonD4K15dAcT0iQPYonD57FJpAcT0iQPYonD57FJpAcT0iwPYonD57FJpAcT0iQAAAwD57FJpAcT0iQAAAwD57FJpAcT0iwPYonD57FJpAcT0iwPYonD4K15dAcT0iwAAAwD4K15dAcT0iwAAAwD4K15dAcT0iQPYonD4K15dAcT0iQPYofD8K15dAcT0iQD0Khz8K15dAcT0iQD0Khz97FJpAcT0iQPYofD97FJpAcT0iQD0Khz8K15dAcT0iwPYofD8K15dAcT0iwPYofD97FJpAcT0iwD0Khz97FJpAcT0iwD0Khz8K15dAcT0iQD0Khz8K15dAcT0iwD0Khz97FJpAcT0iwD0Khz97FJpAcT0iQPYofD8K15dAcT0iwPYofD8K15dAcT0iQPYofD97FJpAcT0iQPYofD97FJpAcT0iwPYofD97FJpAcT0iQD0Khz97FJpAcT0iQD0Khz97FJpAcT0iwPYofD97FJpAcT0iwPYofD8K15dAcT0iwD0Khz8K15dAcT0iwD0Khz8K15dAcT0iQPYofD8K15dAcT0iQLge1T8K15dAcT0iQHsU3j8K15dAcT0iQHsU3j97FJpAcT0iQLge1T97FJpAcT0iQHsU3j8K15dAcT0iwLge1T8K15dAcT0iwLge1T97FJpAcT0iwHsU3j97FJpAcT0iwHsU3j8K15dAcT0iQHsU3j8K15dAcT0iwHsU3j97FJpAcT0iwHsU3j97FJpAcT0iQLge1T8K15dAcT0iwLge1T8K15dAcT0iQLge1T97FJpAcT0iQLge1T97FJpAcT0iwLge1T97FJpAcT0iQHsU3j97FJpAcT0iQHsU3j97FJpAcT0iwLge1T97FJpAcT0iwLge1T8K15dAcT0iwHsU3j8K15dAcT0iwHsU3j8K15dAcT0iQLge1T8K15dAcT0iQAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAADAPwAAAAAAAEA/AADAPwAAAAAAAAAAAADAPwAAAAAAAEA/AADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAABAAAAAgAAAAAAAAACAAAAAwAAAAQAAAAFAAAABgAAAAQAAAAGAAAABwAAAAgAAAAJAAAACgAAAAgAAAAKAAAACwAAAAwAAAANAAAADgAAAAwAAAAOAAAADwAAABAAAAARAAAAEgAAABAAAAASAAAAEwAAABQAAAAVAAAAFgAAABQAAAAWAAAAFwAAABgAAAAZAAAAGgAAABgAAAAaAAAAGwAAABwAAAAdAAAAHgAAABwAAAAeAAAAHwAAACAAAAAhAAAAIgAAACAAAAAiAAAAIwAAACQAAAAlAAAAJgAAACQAAAAmAAAAJwAAACgAAAApAAAAKgAAACgAAAAqAAAAKwAAACwAAAAtAAAALgAAACwAAAAuAAAALwAAADAAAAAxAAAAMgAAADAAAAAyAAAAMwAAADQAAAA1AAAANgAAADQAAAA2AAAANwAAADgAAAA5AAAAOgAAADgAAAA6AAAAOwAAADwAAAA9AAAAPgAAADwAAAA+AAAAPwAAAEAAAABBAAAAQgAAAEAAAABCAAAAQwAAAEQAAABFAAAARgAAAEQAAABGAAAARwAAAEgAAABJAAAASgAAAEgAAABKAAAASwAAAEwAAABNAAAATgAAAEwAAABOAAAATwAAAFAAAABRAAAAUgAAAFAAAABSAAAAUwAAAFQAAABVAAAAVgAAAFQAAABWAAAAVwAAAFgAAABZAAAAWgAAAFgAAABaAAAAWwAAAFwAAABdAAAAXgAAAFwAAABeAAAAXwAAAGAAAABhAAAAYgAAAGAAAABiAAAAYwAAAGQAAABlAAAAZgAAAGQAAABmAAAAZwAAAGgAAABpAAAAagAAAGgAAABqAAAAawAAAGwAAABtAAAAbgAAAGwAAABuAAAAbwAAAHAAAABxAAAAcgAAAHAAAAByAAAAcwAAAHQAAAB1AAAAdgAAAHQAAAB2AAAAdwAAAHgAAAB5AAAAegAAAHgAAAB6AAAAewAAAHwAAAB9AAAAfgAAAHwAAAB+AAAAfwAAAIAAAACBAAAAggAAAIAAAACCAAAAgwAAAIQAAACFAAAAhgAAAIQAAACGAAAAhwAAAIgAAACJAAAAigAAAIgAAACKAAAAiwAAAIwAAACNAAAAjgAAAIwAAACOAAAAjwAAAJAAAACRAAAAkgAAAJAAAACSAAAAkwAAAJQAAACVAAAAlgAAAJQAAACWAAAAlwAAAJgAAACZAAAAmgAAAJgAAACaAAAAmwAAAJwAAACdAAAAngAAAJwAAACeAAAAnwAAAKAAAAChAAAAogAAAKAAAACiAAAAowAAAKQAAAClAAAApgAAAKQAAACmAAAApwAAAKgAAACpAAAAqgAAAKgAAACqAAAAqwAAAKwAAACtAAAArgAAAKwAAACuAAAArwAAALAAAACxAAAAsgAAALAAAACyAAAAswAAALQAAAC1AAAAtgAAALQAAAC2AAAAtwAAALgAAAC5AAAAugAAALgAAAC6AAAAuwAAALwAAAC9AAAAvgAAALwAAAC+AAAAvwAAAMAAAADBAAAAwgAAAMMAAADEAAAAxQAAAMYAAADHAAAAyAAAAMYAAADIAAAAyQAAAMoAAADLAAAAzAAAAMoAAADMAAAAzQAAAM4AAADPAAAA0AAAAM4AAADQAAAA0QAAANIAAADTAAAA1AAAANIAAADUAAAA1QAAANYAAADXAAAA2AAAANYAAADYAAAA2QAAANoAAADbAAAA3AAAANoAAADcAAAA3QAAAN4AAADfAAAA4AAAAN4AAADgAAAA4QAAAOIAAADjAAAA5AAAAOIAAADkAAAA5QAAAOYAAADnAAAA6AAAAOYAAADoAAAA6QAAAOoAAADrAAAA7AAAAOoAAADsAAAA7QAAAO4AAADvAAAA8AAAAO4AAADwAAAA8QAAAPIAAADzAAAA9AAAAPIAAAD0AAAA9QAAAPYAAAD3AAAA+AAAAPYAAAD4AAAA+QAAAPoAAAD7AAAA/AAAAPoAAAD8AAAA/QAAAP4AAAD/AAAAAAEAAP4AAAAAAQAAAQEAAAIBAAADAQAABAEAAAIBAAAEAQAABQEAAAYBAAAHAQAACAEAAAYBAAAIAQAACQEAAAoBAAALAQAADAEAAAoBAAAMAQAADQEAAA4BAAAPAQAAEAEAAA4BAAAQAQAAEQEAABIBAAATAQAAFAEAABIBAAAUAQAAFQEAABYBAAAXAQAAGAEAABYBAAAYAQAAGQEAABoBAAAbAQAAHAEAABoBAAAcAQAAHQEAAB4BAAAfAQAAIAEAAB4BAAAgAQAAIQEAACIBAAAjAQAAJAEAACIBAAAkAQAAJQEAACYBAAAnAQAAKAEAACYBAAAoAQAAKQEAACoBAAArAQAALAEAACoBAAAsAQAALQEAAC4BAAAvAQAAMAEAAC4BAAAwAQAAMQEAADIBAAAzAQAANAEAADIBAAA0AQAANQEAADYBAAA3AQAAOAEAADYBAAA4AQAAOQEAADoBAAA7AQAAPAEAADoBAAA8AQAAPQEAAD4BAAA/AQAAQAEAAD4BAABAAQAAQQEAAEIBAABDAQAARAEAAEIBAABEAQAARQEAAEYBAABHAQAASAEAAEYBAABIAQAASQEAAEoBAABLAQAATAEAAEoBAABMAQAATQEAAE4BAABPAQAAUAEAAE4BAABQAQAAUQEAAFIBAABTAQAAVAEAAFIBAABUAQAAVQEAAFYBAABXAQAAWAEAAFYBAABYAQAAWQEAAFoBAABbAQAAXAEAAFoBAABcAQAAXQEAAF4BAABfAQAAYAEAAF4BAABgAQAAYQEAAGIBAABjAQAAZAEAAGIBAABkAQAAZQEAAGYBAABnAQAAaAEAAGYBAABoAQAAaQEAAGoBAABrAQAAbAEAAGoBAABsAQAAbQEAAG4BAABvAQAAcAEAAG4BAABwAQAAcQEAAHIBAABzAQAAdAEAAHIBAAB0AQAAdQEAAHYBAAB3AQAAeAEAAHYBAAB4AQAAeQEAAHoBAAB7AQAAfAEAAHoBAAB8AQAAfQEAAH4BAAB/AQAAgAEAAH4BAACAAQAAgQEAAIIBAACDAQAAhAEAAIIBAACEAQAAhQEAAIYBAACHAQAAiAEAAIYBAACIAQAAiQEAAIoBAACLAQAAjAEAAIoBAACMAQAAjQEAAI4BAACPAQAAkAEAAI4BAACQAQAAkQEAAJIBAACTAQAAlAEAAJIBAACUAQAAlQEAAJYBAACXAQAAmAEAAJYBAACYAQAAmQEAAJoBAACbAQAAnAEAAJoBAACcAQAAnQEAAJ4BAACfAQAAoAEAAJ4BAACgAQAAoQEAAKIBAACjAQAApAEAAKIBAACkAQAApQEAAKYBAACnAQAAqAEAAKYBAACoAQAAqQEAAKoBAACrAQAArAEAAKoBAACsAQAArQEAAK4BAACvAQAAsAEAAK4BAACwAQAAsQEAALIBAACzAQAAtAEAALIBAAC0AQAAtQEAALYBAAC3AQAAuAEAALYBAAC4AQAAuQEAALoBAAC7AQAAvAEAALoBAAC8AQAAvQEAAL4BAAC/AQAAwAEAAL4BAADAAQAAwQEAAMIBAADDAQAAxAEAAMIBAADEAQAAxQEAAMYBAADHAQAAyAEAAMYBAADIAQAAyQEAAMoBAADLAQAAzAEAAMoBAADMAQAAzQEAAM4BAADPAQAA0AEAAM4BAADQAQAA0QEAANIBAADTAQAA1AEAANIBAADUAQAA1QEAANYBAADXAQAA2AEAANYBAADYAQAA2QEAANoBAADbAQAA3AEAANoBAADcAQAA3QEAAN4BAADfAQAA4AEAAN4BAADgAQAA4QEAAOIBAADjAQAA5AEAAOIBAADkAQAA5QEAAOYBAADnAQAA6AEAAOYBAADoAQAA6QEAAOoBAADrAQAA7AEAAOoBAADsAQAA7QEAAO4BAADvAQAA8AEAAO4BAADwAQAA8QEAAPIBAADzAQAA9AEAAPIBAAD0AQAA9QEAAPYBAAD3AQAA+AEAAPYBAAD4AQAA+QEAAPoBAAD7AQAA/AEAAPoBAAD8AQAA/QEAAP4BAAD/AQAAAAIAAP4BAAAAAgAAAQIAAAICAAADAgAABAIAAAICAAAEAgAABQIAAAYCAAAHAgAACAIAAAYCAAAIAgAACQIAAAoCAAALAgAADAIAAAoCAAAMAgAADQIAAA4CAAAPAgAAEAIAAA4CAAAQAgAAEQIAABICAAATAgAAFAIAABICAAAUAgAAFQIAABYCAAAXAgAAGAIAABYCAAAYAgAAGQIAABoCAAAbAgAAHAIAABoCAAAcAgAAHQIAAB4CAAAfAgAAIAIAAB4CAAAgAgAAIQIAACICAAAjAgAAJAIAACICAAAkAgAAJQIAACYCAAAnAgAAKAIAACYCAAAoAgAAKQIAACoCAAArAgAALAIAACoCAAAsAgAALQIAABSuZ8AAAEBAUrg+QBSuZ0AAAEBAUrg+QD0KA0DNzIRAbjQgQD0KA8DNzIRAbjQgQBSuZ0AAAEBAUrg+wBSuZ8AAAEBAUrg+wD0KA8DNzIRAbjQgwD0KA0DNzIRAbjQgwBSuZ8AAAEBAUrg+wBSuZ8AAAEBAUrg+QD0KA8DNzIRAbjQgQD0KA8DNzIRAbjQgwBSuZ0AAAEBAUrg+QBSuZ0AAAEBAUrg+wD0KA0DNzIRAbjQgwD0KA0DNzIRAbjQgQN/gS8Bcj4JA6gQkQN/gS0Bcj4JA6gQkQJqZ+T9cj6pAj8L1PZqZ+b9cj6pAj8L1Pd/gS0Bcj4JA6gQkwN/gS8Bcj4JA6gQkwJqZ+b9cj6pAj8L1vZqZ+T9cj6pAj8L1vd/gS8Bcj4JA6gQkwN/gS8Bcj4JA6gQkQJqZ+b9cj6pAj8L1PZqZ+b9cj6pAj8L1vd/gS0Bcj4JA6gQkQN/gS0Bcj4JA6gQkwJqZ+T9cj6pAj8L1vZqZ+T9cj6pAj8L1PQAAAIDpF8Q+6XpsPwAAAIDpF8Q+6XpsPwAAAIDpF8Q+6XpsPwAAAIDpF8Q+6XpsPwAAAADpF8Q+6XpsvwAAAADpF8Q+6XpsvwAAAADpF8Q+6XpsvwAAAADpF8Q+6Xpsv04eF79Qo04/AAAAAE4eF79Qo04/AAAAAE4eF79Qo04/AAAAAE4eF79Qo04/AAAAAE4eFz9Qo04/AAAAAE4eFz9Qo04/AAAAAE4eFz9Qo04/AAAAAE4eFz9Qo04/AAAAAAAAAIBq5WM/hTvpPgAAAIBq5WM/hTvpPgAAAIBq5WM/hTvpPgAAAIBq5WM/hTvpPgAAAABq5WM/hTvpvgAAAABq5WM/hTvpvgAAAABq5WM/hTvpvgAAAABq5WM/hTvpvqMQNr+29zM/AAAAAKMQNr+29zM/AAAAAKMQNr+29zM/AAAAAKMQNr+29zM/AAAAAKMQNj+29zM/AAAAAKMQNj+29zM/AAAAAKMQNj+29zM/AAAAAKMQNj+29zM/AAAAAAAAAAAAAAAAAAAgQAAAAAAAACBAAAAgQAAAAAAAACBAAAAAAAAAAAAAACBAAAAAAAAAIEAAACBAAAAAAAAAIEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAACBAAAAAAAAAIEAAACBAAAAAAAAAIEAAAAAAAAAAAAAAIEAAAAAAAAAgQAAAIEAAAAAAAAAgQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAQAAAAIAAAAAAAAAAgAAAAMAAAAEAAAABQAAAAYAAAAEAAAABgAAAAcAAAAIAAAACQAAAAoAAAAIAAAACgAAAAsAAAAMAAAADQAAAA4AAAAMAAAADgAAAA8AAAAQAAAAEQAAABIAAAAQAAAAEgAAABMAAAAUAAAAFQAAABYAAAAUAAAAFgAAABcAAAAYAAAAGQAAABoAAAAYAAAAGgAAABsAAAAcAAAAHQAAAB4AAAAcAAAAHgAAAB8AAADXo/A+zcyYQArXo7wK14M/zcyYQArXo7wK14M/AADEQArXo7zXo/A+AADEQArXo7wK14M/zcyYQOF6FL/Xo/A+zcyYQOF6FL/Xo/A+AADEQOF6FL8K14M/AADEQOF6FL8K14M/zcyYQArXo7wK14M/zcyYQOF6FL8K14M/AADEQOF6FL8K14M/AADEQArXo7zXo/A+zcyYQOF6FL/Xo/A+zcyYQArXo7zXo/A+AADEQArXo7zXo/A+AADEQOF6FL/Xo/A+AADEQArXo7wK14M/AADEQArXo7wK14M/AADEQOF6FL/Xo/A+AADEQOF6FL/Xo/A+zcyYQOF6FL8K14M/zcyYQOF6FL8K14M/zcyYQArXo7zXo/A+zcyYQArXo7yF69E+SOHCQArXIz0fhYs/SOHCQArXIz0fhYs/UrjGQArXIz2F69E+UrjGQArXIz0fhYs/SOHCQArXI7+F69E+SOHCQArXI7+F69E+UrjGQArXI78fhYs/UrjGQArXI78fhYs/SOHCQArXIz0fhYs/SOHCQArXI78fhYs/UrjGQArXI78fhYs/UrjGQArXIz2F69E+SOHCQArXI7+F69E+SOHCQArXIz2F69E+UrjGQArXIz2F69E+UrjGQArXI7+F69E+UrjGQArXIz0fhYs/UrjGQArXIz0fhYs/UrjGQArXI7+F69E+UrjGQArXI7+F69E+SOHCQArXI78fhYs/SOHCQArXI78fhYs/SOHCQArXIz2F69E+SOHCQArXIz0AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAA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",
  "model_hut_full_3.glb": "data:model/gltf-binary;base64,Z2xURgIAAAAARwEAnBkAAEpTT057ImFzc2V0Ijp7InZlcnNpb24iOiIyLjAiLCJnZW5lcmF0b3IiOiJLb3pha1N0cmlrZTNEIEZ1bGwgM0QgSHV0IEJ1aWxkZXIifSwic2NlbmUiOjAsInNjZW5lcyI6W3sibm9kZXMiOlswLDEsMiwzLDQsNV19XSwibm9kZXMiOlt7Im5hbWUiOiJTdG9uZUZvdW5kYXRpb24iLCJtZXNoIjowfSx7Im5hbWUiOiJQbGFzdGVyV2FsbHMiLCJtZXNoIjoxfSx7Im5hbWUiOiJUaW1iZXJBbmRQb3JjaCIsIm1lc2giOjJ9LHsibmFtZSI6IlRoYXRjaGVkUm9vZiIsIm1lc2giOjN9LHsibmFtZSI6IkJyaWNrQ2hpbW5leSIsIm1lc2giOjR9LHsibmFtZSI6IldpbmRvd3NBbmRTaHV0dGVycyIsIm1lc2giOjV9XSwibWVzaGVzIjpbeyJuYW1lIjoiU3RvbmVGb3VuZGF0aW9uIiwicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MCwiTk9STUFMIjoxLCJURVhDT09SRF8wIjoyfSwiaW5kaWNlcyI6MywibWF0ZXJpYWwiOjN9XX0seyJuYW1lIjoiUGxhc3RlcldhbGxzIiwicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6NCwiTk9STUFMIjo1LCJURVhDT09SRF8wIjo2fSwiaW5kaWNlcyI6NywibWF0ZXJpYWwiOjB9XX0seyJuYW1lIjoiVGltYmVyQW5kUG9yY2giLCJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjo4LCJOT1JNQUwiOjksIlRFWENPT1JEXzAiOjEwfSwiaW5kaWNlcyI6MTEsIm1hdGVyaWFsIjoyfV19LHsibmFtZSI6IlRoYXRjaGVkUm9vZiIsInByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjEyLCJOT1JNQUwiOjEzLCJURVhDT09SRF8wIjoxNH0sImluZGljZXMiOjE1LCJtYXRlcmlhbCI6MX1dfSx7Im5hbWUiOiJCcmlja0NoaW1uZXkiLCJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjoxNiwiTk9STUFMIjoxNywiVEVYQ09PUkRfMCI6MTh9LCJpbmRpY2VzIjoxOSwibWF0ZXJpYWwiOjR9XX0seyJuYW1lIjoiV2luZG93c0FuZFNodXR0ZXJzIiwicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MjAsIk5PUk1BTCI6MjEsIlRFWENPT1JEXzAiOjIyfSwiaW5kaWNlcyI6MjMsIm1hdGVyaWFsIjo1fV19XSwibWF0ZXJpYWxzIjpbeyJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlsxLjAsMS4wLDEuMCwxLjBdLCJyb3VnaG5lc3NGYWN0b3IiOjAuODgsIm1ldGFsbGljRmFjdG9yIjowLjAsImJhc2VDb2xvclRleHR1cmUiOnsiaW5kZXgiOjB9fSwiZG91YmxlU2lkZWQiOnRydWV9LHsicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMS4wLDEuMCwxLjAsMS4wXSwicm91Z2huZXNzRmFjdG9yIjowLjk0LCJtZXRhbGxpY0ZhY3RvciI6MC4wLCJiYXNlQ29sb3JUZXh0dXJlIjp7ImluZGV4IjoxfX0sImRvdWJsZVNpZGVkIjp0cnVlfSx7InBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzEuMCwxLjAsMS4wLDEuMF0sInJvdWdobmVzc0ZhY3RvciI6MC44MiwibWV0YWxsaWNGYWN0b3IiOjAuMCwiYmFzZUNvbG9yVGV4dHVyZSI6eyJpbmRleCI6Mn19LCJkb3VibGVTaWRlZCI6dHJ1ZX0seyJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlsxLjAsMS4wLDEuMCwxLjBdLCJyb3VnaG5lc3NGYWN0b3IiOjAuOTIsIm1ldGFsbGljRmFjdG9yIjowLjAsImJhc2VDb2xvclRleHR1cmUiOnsiaW5kZXgiOjN9fSwiZG91YmxlU2lkZWQiOnRydWV9LHsicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMS4wLDEuMCwxLjAsMS4wXSwicm91Z2huZXNzRmFjdG9yIjowLjg2LCJtZXRhbGxpY0ZhY3RvciI6MC4wLCJiYXNlQ29sb3JUZXh0dXJlIjp7ImluZGV4Ijo0fX0sImRvdWJsZVNpZGVkIjp0cnVlfSx7InBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzEuMCwxLjAsMS4wLDEuMF0sInJvdWdobmVzc0ZhY3RvciI6MC42NSwibWV0YWxsaWNGYWN0b3IiOjAuMCwiYmFzZUNvbG9yVGV4dHVyZSI6eyJpbmRleCI6NX19LCJkb3VibGVTaWRlZCI6dHJ1ZX1dLCJ0ZXh0dXJlcyI6W3sic291cmNlIjowfSx7InNvdXJjZSI6MX0seyJzb3VyY2UiOjJ9LHsic291cmNlIjozfSx7InNvdXJjZSI6NH0seyJzb3VyY2UiOjV9XSwiaW1hZ2VzIjpbeyJtaW1lVHlwZSI6ImltYWdlL3BuZyIsImJ1ZmZlclZpZXciOjB9LHsibWltZVR5cGUiOiJpbWFnZS9wbmciLCJidWZmZXJWaWV3IjoxfSx7Im1pbWVUeXBlIjoiaW1hZ2UvcG5nIiwiYnVmZmVyVmlldyI6Mn0seyJtaW1lVHlwZSI6ImltYWdlL3BuZyIsImJ1ZmZlclZpZXciOjN9LHsibWltZVR5cGUiOiJpbWFnZS9wbmciLCJidWZmZXJWaWV3Ijo0fSx7Im1pbWVUeXBlIjoiaW1hZ2UvcG5nIiwiYnVmZmVyVmlldyI6NX1dLCJhY2Nlc3NvcnMiOlt7ImJ1ZmZlclZpZXciOjYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy4zMTk5OTk5MzMyNDI3OTgsMC4wLC0yLjcyMDAwMDAyODYxMDIyOTVdLCJtYXgiOlszLjMxOTk5OTkzMzI0Mjc5OCwwLjM2MDAwMDAxNDMwNTExNDc1LDIuNzIwMDAwMDI4NjEwMjI5NV19LHsiYnVmZmVyVmlldyI6NywiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6OSwiY29tcG9uZW50VHlwZSI6NTEyNSwiY291bnQiOjM2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoxMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjE0NCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy4zMjk5OTk5MjM3MDYwNTQ3LDAuMCwtMi43MzAwMDAwMTkwNzM0ODYzXSwibWF4IjpbMy4zMjk5OTk5MjM3MDYwNTQ3LDMuMDQ5OTk5OTUyMzE2Mjg0LDIuNzMwMDAwMDE5MDczNDg2M119LHsiYnVmZmVyVmlldyI6MTEsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxNDQsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjE0NCwidHlwZSI6IlZFQzIifSx7ImJ1ZmZlclZpZXciOjEzLCJjb21wb25lbnRUeXBlIjo1MTI1LCJjb3VudCI6MjE2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoxNCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjUxMCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy4zMDk5OTk5NDI3Nzk1NDEsMC4wLC0yLjc1XSwibWF4IjpbMy4zMDk5OTk5NDI3Nzk1NDEsNS4zMjk5OTk5MjM3MDYwNTUsMy44ODAwMDAxMTQ0NDA5MThdfSx7ImJ1ZmZlclZpZXciOjE1LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NTEwLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo1MTAsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3IjoxNywiY29tcG9uZW50VHlwZSI6NTEyNSwiY291bnQiOjc2MiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MTgsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjozMiwidHlwZSI6IlZFQzMiLCJtaW4iOlstMy42MTk5OTk4ODU1NTkwODIsMy4wLC0yLjk4MDAwMDAxOTA3MzQ4NjNdLCJtYXgiOlszLjYxOTk5OTg4NTU1OTA4Miw1LjMyOTk5OTkyMzcwNjA1NSwyLjk4MDAwMDAxOTA3MzQ4NjNdfSx7ImJ1ZmZlclZpZXciOjE5LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MzIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoyMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjMyLCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6MjEsImNvbXBvbmVudFR5cGUiOjUxMjUsImNvdW50Ijo0OCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MjIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo0OCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMS4wOTAwMDAwMzMzNzg2MDEsNC43NzUwMDAwOTUzNjc0MzIsLTAuNjM5OTk5OTg1Njk0ODg1M10sIm1heCI6Wy0wLjQwOTk5OTk5NjQyMzcyMTMsNi4yMTAwMDAwMzgxNDY5NzMsMC4wMzk5OTk5OTkxMDU5MzAzM119LHsiYnVmZmVyVmlldyI6MjMsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo0OCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjI0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NDgsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3IjoyNSwiY29tcG9uZW50VHlwZSI6NTEyNSwiY291bnQiOjcyLCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoyNiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjQwLCJ0eXBlIjoiVkVDMyIsIm1pbiI6Wy0zLjM0OTk5OTkwNDYzMjU2ODQsMS4xMzk5OTk5ODU2OTQ4ODUzLC0xLjgyNTAwMDA0NzY4MzcxNThdLCJtYXgiOlszLjM0OTk5OTkwNDYzMjU2ODQsMi4wOTk5OTk5MDQ2MzI1Njg0LDIuNzg5OTk5OTYxODUzMDI3M119LHsiYnVmZmVyVmlldyI6MjcsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo0MCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjI4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NDAsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3IjoyOSwiY29tcG9uZW50VHlwZSI6NTEyNSwiY291bnQiOjYwLCJ0eXBlIjoiU0NBTEFSIn1dLCJidWZmZXJWaWV3cyI6W3siYnVmZmVyIjowLCJieXRlT2Zmc2V0IjowLCJieXRlTGVuZ3RoIjoxMTM3MH0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjExMzcyLCJieXRlTGVuZ3RoIjozMjU2OX0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjQzOTQ0LCJieXRlTGVuZ3RoIjo1MjR9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo0NDQ2OCwiYnl0ZUxlbmd0aCI6MTA4M30seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjQ1NTUyLCJieXRlTGVuZ3RoIjo0NTd9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo0NjAxMiwiYnl0ZUxlbmd0aCI6ODAxfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NDY4MTYsImJ5dGVMZW5ndGgiOjI4OCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjQ3MTA0LCJieXRlTGVuZ3RoIjoyODgsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo0NzM5MiwiYnl0ZUxlbmd0aCI6MTkyLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NDc1ODQsImJ5dGVMZW5ndGgiOjE0NCwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjQ3NzI4LCJieXRlTGVuZ3RoIjoxNzI4LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NDk0NTYsImJ5dGVMZW5ndGgiOjE3MjgsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo1MTE4NCwiYnl0ZUxlbmd0aCI6MTE1MiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjUyMzM2LCJieXRlTGVuZ3RoIjo4NjQsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo1MzIwMCwiYnl0ZUxlbmd0aCI6NjEyMCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjU5MzIwLCJieXRlTGVuZ3RoIjo2MTIwLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NjU0NDAsImJ5dGVMZW5ndGgiOjQwODAsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo2OTUyMCwiYnl0ZUxlbmd0aCI6MzA0OCwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjcyNTY4LCJieXRlTGVuZ3RoIjozODQsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo3Mjk1MiwiYnl0ZUxlbmd0aCI6Mzg0LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NzMzMzYsImJ5dGVMZW5ndGgiOjI1NiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjczNTkyLCJieXRlTGVuZ3RoIjoxOTIsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo3Mzc4NCwiYnl0ZUxlbmd0aCI6NTc2LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NzQzNjAsImJ5dGVMZW5ndGgiOjU3NiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjc0OTM2LCJieXRlTGVuZ3RoIjozODQsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo3NTMyMCwiYnl0ZUxlbmd0aCI6Mjg4LCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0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AAAAAAAAQEAAAAAAAAAAAAAAQEAAAAAAAABAQAAAQEAAAAAAAABAQAAAAAAAAAAAAABAQAAAAAAAAEBAAABAQAAAAAAAAEBAAAAAAAAAAAAAAEBAAAAAAAAAQEAAAEBAAAAAAAAAQEAAAAAAAAAAAAAAQEAAAAAAAABAQAAAQEAAAAAAAABAQAAAAAAAAAAAAABAQAAAAAAAAEBAAABAQAAAAAAAAEBAAAAAAAEAAAACAAAAAAAAAAIAAAADAAAABAAAAAUAAAAGAAAABAAAAAYAAAAHAAAACAAAAAkAAAAKAAAACAAAAAoAAAALAAAADAAAAA0AAAAOAAAADAAAAA4AAAAPAAAAEAAAABEAAAASAAAAEAAAABIAAAATAAAAFAAAABUAAAAWAAAAFAAAABYAAAAXAAAAzcxMwAAAAAB7FB7AzcxMQAAAAAB7FB7AzcxMQDMzQ0B7FB7AzcxMwDMzQ0B7FB7AzcxMQAAAAABSuC7AzcxMwAAAAABSuC7AzcxMwDMzQ0BSuC7AzcxMQDMzQ0BSuC7AzcxMQAAAAAB7FB7AzcxMQAAAAABSuC7AzcxMQDMzQ0BSuC7AzcxMQDMzQ0B7FB7AzcxMwAAAAABSuC7AzcxMwAAAAAB7FB7AzcxMwDMzQ0B7FB7AzcxMwDMzQ0BSuC7AzcxMwDMzQ0B7FB7AzcxMQDMzQ0B7FB7AzcxMQDMzQ0BSuC7AzcxMwDMzQ0BSuC7AzcxMwAAAAABSuC7AzcxMQAAAAABSuC7AzcxMQAAAAAB7FB7AzcxMwAAAAAB7FB7AzcxMwAAAAABSuC5ACtcjvwAAAABSuC5ACtcjvzMzQ0BSuC5AzcxMwDMzQ0BSuC5ACtcjvwAAAAB7FB5AzcxMwAAAAAB7FB5AzcxMwDMzQ0B7FB5ACtcjvzMzQ0B7FB5ACtcjvwAAAABSuC5ACtcjvwAAAAB7FB5ACtcjvzMzQ0B7FB5ACtcjvzMzQ0BSuC5AzcxMwAAAAAB7FB5AzcxMwAAAAABSuC5AzcxMwDMzQ0BSuC5AzcxMwDMzQ0B7FB5AzcxMwDMzQ0BSuC5ACtcjvzMzQ0BSuC5ACtcjvzMzQ0B7FB5AzcxMwDMzQ0B7FB5AzcxMwAAAAAB7FB5ACtcjvwAAAAB7FB5ACtcjvwAAAABSuC5AzcxMwAAAAABSuC5ACtcjPwAAAABSuC5AzcxMQAAAAABSuC5AzcxMQDMzQ0BSuC5ACtcjPzMzQ0BSuC5AzcxMQAAAAAB7FB5ACtcjPwAAAAB7FB5ACtcjPzMzQ0B7FB5AzcxMQDMzQ0B7FB5AzcxMQAAAAABSuC5AzcxMQAAAAAB7FB5AzcxMQDMzQ0B7FB5AzcxMQDMzQ0BSuC5ACtcjPwAAAAB7FB5ACtcjPwAAAABSuC5ACtcjPzMzQ0BSuC5ACtcjPzMzQ0B7FB5ACtcjPzMzQ0BSuC5AzcxMQDMzQ0BSuC5AzcxMQDMzQ0B7FB5ACtcjPzMzQ0B7FB5ACtcjPwAAAAB7FB5AzcxMQAAAAAB7FB5AzcxMQAAAAABSuC5ACtcjPwAAAABSuC5ACtcjvx+FC0BSuC5ACtcjPx+FC0BSuC5ACtcjPzMzQ0BSuC5ACtcjvzMzQ0BSuC5ACtcjPx+FC0B7FB5ACtcjvx+FC0B7FB5ACtcjvzMzQ0B7FB5ACtcjPzMzQ0B7FB5ACtcjPx+FC0BSuC5ACtcjPx+FC0B7FB5ACtcjPzMzQ0B7FB5ACtcjPzMzQ0BSuC5ACtcjvx+FC0B7FB5ACtcjvx+FC0BSuC5ACtcjvzMzQ0BSuC5ACtcjvzMzQ0B7FB5ACtcjvzMzQ0BSuC5ACtcjPzMzQ0BSuC5ACtcjPzMzQ0B7FB5ACtcjvzMzQ0B7FB5ACtcjvx+FC0B7FB5ACtcjPx+FC0B7FB5ACtcjPx+FC0BSuC5ACtcjvx+FC0BSuC5AuB5VwAAAAABmZiZA4XpEwAAAAABmZiZA4XpEwDMzQ0BmZiZAuB5VwDMzQ0BmZiZA4XpEwAAAAABmZibAuB5VwAAAAABmZibAuB5VwDMzQ0BmZibA4XpEwDMzQ0BmZibA4XpEwAAAAABmZiZA4XpEwAAAAABmZibA4XpEwDMzQ0BmZibA4XpEwDMzQ0BmZiZAuB5VwAAAAABmZibAuB5VwAAAAABmZiZAuB5VwDMzQ0BmZiZAuB5VwDMzQ0BmZibAuB5VwDMzQ0BmZiZA4XpEwDMzQ0BmZiZA4XpEwDMzQ0BmZibAuB5VwDMzQ0BmZibAuB5VwAAAAABmZibA4XpEwAAAAABmZibA4XpEwAAAAABmZiZAuB5VwAAAAABmZiZA4XpEQAAAAABmZiZAuB5VQAAAAABmZiZAuB5VQDMzQ0BmZiZA4XpEQDMzQ0BmZiZAuB5VQAAAAABmZibA4XpEQAAAAABmZibA4XpEQDMzQ0BmZibAuB5VQDMzQ0BmZibAuB5VQAAAAABmZiZAuB5VQAAAAABmZibAuB5VQDMzQ0BmZibAuB5VQDMzQ0BmZiZA4XpEQAAAAABmZibA4XpEQAAAAABmZiZA4XpEQDMzQ0BmZiZA4XpEQDMzQ0BmZibA4XpEQDMzQ0BmZiZAuB5VQDMzQ0BmZiZAuB5VQDMzQ0BmZibA4XpEQDMzQ0BmZibA4XpEQAAAAABmZibAuB5VQAAAAABmZibAuB5VQAAAAABmZiZA4XpEQAAAAABmZiZAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAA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MzNTwDMzQ0AAACBAMzNTwAAAAAAAACBAZmZGwAAAAAAAACBAZmZGwAAAAADNzCxAMzNTwAAAAADNzCxAZmZGQAAAAAAAACDAMzNTQAAAAAAAACDAMzNTQDMzQ0AAACDAZmZGQDMzQ0AAACDAMzNTQAAAAADNzCzAZmZGQAAAAADNzCzAZmZGQDMzQ0DNzCzAMzNTQDMzQ0DNzCzAMzNTQAAAAAAAACDAMzNTQAAAAADNzCzAMzNTQDMzQ0DNzCzAMzNTQDMzQ0AAACDAZmZGQAAAAADNzCzAZmZGQAAAAAAAACDAZmZGQDMzQ0AAACDAZmZGQDMzQ0DNzCzAZmZGQDMzQ0AAACDAMzNTQDMzQ0AAACDAMzNTQDMzQ0DNzCzAZmZGQDMzQ0DNzCzAZmZGQAAAAADNzCzAMzNTQAAAAADNzCzAMzNTQAAAAAAAACDAZmZGQAAAAAAAACDAZmZGQAAAAADNzCxAMzNTQAAAAADNzCxAMzNTQDMzQ0DNzCxAZmZGQDMzQ0DNzCxAMzNTQAAAAAAAACBAZmZGQAAAAAAAACBAZmZGQDMzQ0AAACBAMzNTQDMzQ0AAACBAMzNTQAAAAADNzCxAMzNTQAAAAAAAACBAMzNTQDMzQ0AAACBAMzNTQDMzQ0DNzCxAZmZGQAAAAAAAACBAZmZGQAAAAADNzCxAZmZGQDMzQ0DNzCxAZmZGQDMzQ0AAACBAZmZGQDMzQ0DNzCxAMzNTQDMzQ0DNzCxAMzNTQDMzQ0AAACBAZmZGQDMzQ0AAACBAZmZGQAAAAAAAACBAMzNTQAAAAAAAACBAMzNTQAAAAADNzCxAZmZGQAAAAADNzCxACtdTwD0KN0AAADBACtdTQD0KN0AAADBACtdTQFyPQkAAADBACtdTwFyPQkAAADBACtdTQD0KN0CF6yFACtdTwD0KN0CF6yFACtdTwFyPQkCF6yFACtdTQFyPQkCF6yFACtdTQD0KN0AAADBACtdTQD0KN0CF6yFACtdTQFyPQkCF6yFACtdTQFyPQkAAADBACtdTwD0KN0CF6yFACtdTwD0KN0AAADBACtdTwFyPQkAAADBACtdTwFyPQkCF6yFACtdTwFyPQkAAADBACtdTQFyPQkAAADBACtdTQFyPQkCF6yFACtdTwFyPQkCF6yFACtdTwD0KN0CF6yFACtdTQD0KN0CF6yFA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9iicvgrXl0BxPSLAAADAvgrXl0BxPSLAAADAvnsUmkBxPSLA9iicvnsUmkBxPSLA9iicvgrXl0BxPSJA9iicvgrXl0BxPSLA9iicvnsUmkBxPSLA9iicvnsUmkBxPSJAAADAvgrXl0BxPSLAAADAvgrXl0BxPSJAAADAvnsUmkBxPSJAAADAvnsUmkBxPSLAAADAvnsUmkBxPSJA9iicvnsUmkBxPSJA9iicvnsUmkBxPSLAAADAvnsUmkBxPSLAAADAvgrXl0BxPSLA9iicvgrXl0BxPSLA9iicvgrXl0BxPSJAAADAvgrXl0BxPSJA9iicPgrXl0BxPSJAAADAPgrXl0BxPSJAAADAPnsUmkBxPSJA9iicPnsUmkBxPSJAAADAPgrXl0BxPSLA9iicPgrXl0BxPSLA9iicPnsUmkBxPSLAAADAPnsUmkBxPSLAAADAPgrXl0BxPSJAAADAPgrXl0BxPSLAAADAPnsUmkBxPSLAAADAPnsUmkBxPSJA9iicPgrXl0BxPSLA9iicPgrXl0BxPSJA9iicPnsUmkBxPSJA9iicPnsUmkBxPSLA9iicPnsUmkBxPSJAAADAPnsUmkBxPSJAAADAPnsUmkBxPSLA9iicPnsUmkBxPSLA9iicPgrXl0BxPSLAAADAPgrXl0BxPSLAAADAPgrXl0BxPSJA9iicPgrXl0BxPSJA9ih8PwrXl0BxPSJAPQqHPwrXl0BxPSJAPQqHP3sUmkBxPSJA9ih8P3sUmkBxPSJAPQqHPwrXl0BxPSLA9ih8PwrXl0BxPSLA9ih8P3sUmkBxPSLAPQqHP3sUmkBxPSLAPQqHPwrXl0BxPSJAPQqHPwrXl0BxPSLAPQqHP3sUmkBxPSLAPQqHP3sUmkBxPSJA9ih8PwrXl0BxPSLA9ih8PwrXl0BxPSJA9ih8P3sUmkBxPSJA9ih8P3sUmkBxPSLA9ih8P3sUmkBxPSJAPQqHP3sUmkBxPSJAPQqHP3sUmkBxPSLA9ih8P3sUmkBxPSLA9ih8PwrXl0BxPSLAPQqHPwrXl0BxPSLAPQqHPwrXl0BxPSJA9ih8PwrXl0BxPSJAuB7VPwrXl0BxPSJAexTePwrXl0BxPSJAexTeP3sUmkBxPSJAuB7VP3sUmkBxPSJAexTePwrXl0BxPSLAuB7VPwrXl0BxPSLAuB7VP3sUmkBxPSLAexTeP3sUmkBxPSLAexTePwrXl0BxPSJAexTePwrXl0BxPSLAexTeP3sUmkBxPSLAexTeP3sUmkBxPSJAuB7VPwrXl0BxPSLAuB7VPwrXl0BxPSJAuB7VP3sUmkBxPSJAuB7VP3sUmkBxPSLAuB7VP3sUmkBxPSJAexTeP3sUmkBxPSJAexTeP3sUmkBxPSLAuB7VP3sUmkBxPSLAuB7VPwrXl0BxPSLAexTePwrXl0BxPSLAexTePwrXl0BxPSJAuB7VPwrXl0BxPSJAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAMA/AAAAAAAAQD8AAMA/AAAAAAAAAAAAAMA/AAAAAAAAQD8AAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAEAAAACAAAAAAAAAAIAAAADAAAABAAAAAUAAAAGAAAABAAAAAYAAAAHAAAACAAAAAkAAAAKAAAACAAAAAoAAAALAAAADAAAAA0AAAAOAAAADAAAAA4AAAAPAAAAEAAAABEAAAASAAAAEAAAABIAAAATAAAAFAAAABUAAAAWAAAAFAAAABYAAAAXAAAAGAAAABkAAAAaAAAAGAAAABoAAAAbAAAAHAAAAB0AAAAeAAAAHAAAAB4AAAAfAAAAIAAAACEAAAAiAAAAIAAAACIAAAAjAAAAJAAAACUAAAAmAAAAJAAAACYAAAAnAAAAKAAAACkAAAAqAAAAKAAAACoAAAArAAAALAAAAC0AAAAuAAAALAAAAC4AAAAvAAAAMAAAADEAAAAyAAAAMAAAADIAAAAzAAAANAAAADUAAAA2AAAANAAAADYAAAA3AAAAOAAAADkAAAA6AAAAOAAAADoAAAA7AAAAPAAAAD0AAAA+AAAAPAAAAD4AAAA/AAAAQAAAAEEAAABCAAAAQAAAAEIAAABDAAAARAAAAEUAAABGAAAARAAAAEYAAABHAAAASAAAAEkAAABKAAAASAAAAEoAAABLAAAATAAAAE0AAABOAAAATAAAAE4AAABPAAAAUAAAAFEAAABSAAAAUAAAAFIAAABTAAAAVAAAAFUAAABWAAAAVAAAAFYAAABXAAAAWAAAAFkAAABaAAAAWAAAAFoAAABbAAAAXAAAAF0AAABeAAAAXAAAAF4AAABfAAAAYAAAAGEAAABiAAAAYAAAAGIAAABjAAAAZAAAAGUAAABmAAAAZAAAAGYAAABnAAAAaAAAAGkAAABqAAAAaAAAAGoAAABrAAAAbAAAAG0AAABuAAAAbAAAAG4AAABvAAAAcAAAAHEAAAByAAAAcAAAAHIAAABzAAAAdAAAAHUAAAB2AAAAdAAAAHYAAAB3AAAAeAAAAHkAAAB6AAAAeAAAAHoAAAB7AAAAfAAAAH0AAAB+AAAAfAAAAH4AAAB/AAAAgAAAAIEAAACCAAAAgAAAAIIAAACDAAAAhAAAAIUAAACGAAAAhAAAAIYAAACHAAAAiAAAAIkAAACKAAAAiAAAAIoAAACLAAAAjAAAAI0AAACOAAAAjAAAAI4AAACPAAAAkAAAAJEAAACSAAAAkwAAAJQAAACVAAAAlgAAAJcAAACYAAAAlgAAAJgAAACZAAAAmgAAAJsAAACcAAAAmgAAAJwAAACdAAAAngAAAJ8AAACgAAAAngAAAKAAAAChAAAAogAAAKMAAACkAAAAogAAAKQAAAClAAAApgAAAKcAAACoAAAApgAAAKgAAACpAAAAqgAAAKsAAACsAAAAqgAAAKwAAACtAAAArgAAAK8AAACwAAAArgAAALAAAACxAAAAsgAAALMAAAC0AAAAsgAAALQAAAC1AAAAtgAAALcAAAC4AAAAtgAAALgAAAC5AAAAugAAALsAAAC8AAAAugAAALwAAAC9AAAAvgAAAL8AAADAAAAAvgAAAMAAAADBAAAAwgAAAMMAAADEAAAAwgAAAMQAAADFAAAAxgAAAMcAAADIAAAAxgAAAMgAAADJAAAAygAAAMsAAADMAAAAygAAAMwAAADNAAAAzgAAAM8AAADQAAAAzgAAANAAAADRAAAA0gAAANMAAADUAAAA0gAAANQAAADVAAAA1gAAANcAAADYAAAA1gAAANgAAADZAAAA2gAAANsAAADcAAAA2gAAANwAAADdAAAA3gAAAN8AAADgAAAA3gAAAOAAAADhAAAA4gAAAOMAAADkAAAA4gAAAOQAAADlAAAA5gAAAOcAAADoAAAA5gAAAOgAAADpAAAA6gAAAOsAAADsAAAA6gAAAOwAAADtAAAA7gAAAO8AAADwAAAA7gAAAPAAAADxAAAA8gAAAPMAAAD0AAAA8gAAAPQAAAD1AAAA9gAAAPcAAAD4AAAA9gAAAPgAAAD5AAAA+gAAAPsAAAD8AAAA+gAAAPwAAAD9AAAA/gAAAP8AAAAAAQAA/gAAAAABAAABAQAAAgEAAAMBAAAEAQAAAgEAAAQBAAAFAQAABgEAAAcBAAAIAQAABgEAAAgBAAAJAQAACgEAAAsBAAAMAQAACgEAAAwBAAANAQAADgEAAA8BAAAQAQAADgEAABABAAARAQAAEgEAABMBAAAUAQAAEgEAABQBAAAVAQAAFgEAABcBAAAYAQAAFgEAABgBAAAZAQAAGgEAABsBAAAcAQAAGgEAABwBAAAdAQAAHgEAAB8BAAAgAQAAHgEAACABAAAhAQAAIgEAACMBAAAkAQAAIgEAACQBAAAlAQAAJgEAACcBAAAoAQAAJgEAACgBAAApAQAAKgEAACsBAAAsAQAAKgEAACwBAAAtAQAALgEAAC8BAAAwAQAALgEAADABAAAxAQAAMgEAADMBAAA0AQAAMgEAADQBAAA1AQAANgEAADcBAAA4AQAANgEAADgBAAA5AQAAOgEAADsBAAA8AQAAOgEAADwBAAA9AQAAPgEAAD8BAABAAQAAPgEAAEABAABBAQAAQgEAAEMBAABEAQAAQgEAAEQBAABFAQAARgEAAEcBAABIAQAARgEAAEgBAABJAQAASgEAAEsBAABMAQAASgEAAEwBAABNAQAATgEAAE8BAABQAQAATgEAAFABAABRAQAAUgEAAFMBAABUAQAAUgEAAFQBAABVAQAAVgEAAFcBAABYAQAAVgEAAFgBAABZAQAAWgEAAFsBAABcAQAAWgEAAFwBAABdAQAAXgEAAF8BAABgAQAAXgEAAGABAABhAQAAYgEAAGMBAABkAQAAYgEAAGQBAABlAQAAZgEAAGcBAABoAQAAZgEAAGgBAABpAQAAagEAAGsBAABsAQAAagEAAGwBAABtAQAAbgEAAG8BAABwAQAAbgEAAHABAABxAQAAcgEAAHMBAAB0AQAAcgEAAHQBAAB1AQAAdgEAAHcBAAB4AQAAdgEAAHgBAAB5AQAAegEAAHsBAAB8AQAAegEAAHwBAAB9AQAAfgEAAH8BAACAAQAAfgEAAIABAACBAQAAggEAAIMBAACEAQAAggEAAIQBAACFAQAAhgEAAIcBAACIAQAAhgEAAIgBAACJAQAAigEAAIsBAACMAQAAigEAAIwBAACNAQAAjgEAAI8BAACQAQAAjgEAAJABAACRAQAAkgEAAJMBAACUAQAAkgEAAJQBAACVAQAAlgEAAJcBAACYAQAAlgEAAJgBAACZAQAAmgEAAJsBAACcAQAAmgEAAJwBAACdAQAAngEAAJ8BAACgAQAAngEAAKABAAChAQAAogEAAKMBAACkAQAAogEAAKQBAAClAQAApgEAAKcBAACoAQAApgEAAKgBAACpAQAAqgEAAKsBAACsAQAAqgEAAKwBAACtAQAArgEAAK8BAACwAQAArgEAALABAACxAQAAsgEAALMBAAC0AQAAsgEAALQBAAC1AQAAtgEAALcBAAC4AQAAtgEAALgBAAC5AQAAugEAALsBAAC8AQAAugEAALwBAAC9AQAAvgEAAL8BAADAAQAAvgEAAMABAADBAQAAwgEAAMMBAADEAQAAwgEAAMQBAADFAQAAxgEAAMcBAADIAQAAxgEAAMgBAADJAQAAygEAAMsBAADMAQAAygEAAMwBAADNAQAAzgEAAM8BAADQAQAAzgEAANABAADRAQAA0gEAANMBAADUAQAA0gEAANQBAADVAQAA1gEAANcBAADYAQAA1gEAANgBAADZAQAA2gEAANsBAADcAQAA2gEAANwBAADdAQAA3gEAAN8BAADgAQAA3gEAAOABAADhAQAA4gEAAOMBAADkAQAA4gEAAOQBAADlAQAA5gEAAOcBAADoAQAA5gEAAOgBAADpAQAA6gEAAOsBAADsAQAA6gEAAOwBAADtAQAA7gEAAO8BAADwAQAA7gEAAPABAADxAQAA8gEAAPMBAAD0AQAA8gEAAPQBAAD1AQAA9gEAAPcBAAD4AQAA9gEAAPgBAAD5AQAA+gEAAPsBAAD8AQAA+gEAAPwBAAD9AQAAFK5nwAAAQEBSuD5AFK5nQAAAQEBSuD5APQoDQM3MhEBuNCBAPQoDwM3MhEBuNCBAFK5nQAAAQEBSuD7AFK5nwAAAQEBSuD7APQoDwM3MhEBuNCDAPQoDQM3MhEBuNCDAFK5nwAAAQEBSuD7AFK5nwAAAQEBSuD5APQoDwM3MhEBuNCBAPQoDwM3MhEBuNCDAFK5nQAAAQEBSuD5AFK5nQAAAQEBSuD7APQoDQM3MhEBuNCDAPQoDQM3MhEBuNCBA3+BLwFyPgkDqBCRA3+BLQFyPgkDqBCRAmpn5P1yPqkCPwvU9mpn5v1yPqkCPwvU93+BLQFyPgkDqBCTA3+BLwFyPgkDqBCTAmpn5v1yPqkCPwvW9mpn5P1yPqkCPwvW93+BLwFyPgkDqBCTA3+BLwFyPgkDqBCRAmpn5v1yPqkCPwvU9mpn5v1yPqkCPwvW93+BLQFyPgkDqBCRA3+BLQFyPgkDqBCTAmpn5P1yPqkCPwvW9mpn5P1yPqkCPwvU9AAAAgOkXxD7pemw/AAAAgOkXxD7pemw/AAAAgOkXxD7pemw/AAAAgOkXxD7pemw/AAAAAOkXxD7pemy/AAAAAOkXxD7pemy/AAAAAOkXxD7pemy/AAAAAOkXxD7pemy/Th4Xv1CjTj8AAAAATh4Xv1CjTj8AAAAATh4Xv1CjTj8AAAAATh4Xv1CjTj8AAAAATh4XP1CjTj8AAAAATh4XP1CjTj8AAAAATh4XP1CjTj8AAAAATh4XP1CjTj8AAAAAAAAAgGrlYz+FO+k+AAAAgGrlYz+FO+k+AAAAgGrlYz+FO+k+AAAAgGrlYz+FO+k+AAAAAGrlYz+FO+m+AAAAAGrlYz+FO+m+AAAAAGrlYz+FO+m+AAAAAGrlYz+FO+m+oxA2v7b3Mz8AAAAAoxA2v7b3Mz8AAAAAoxA2v7b3Mz8AAAAAoxA2v7b3Mz8AAAAAoxA2P7b3Mz8AAAAAoxA2P7b3Mz8AAAAAoxA2P7b3Mz8AAAAAoxA2P7b3Mz8AAAAAAAAAAAAAAAAAACBAAAAAAAAAIEAAACBAAAAAAAAAIEAAAAAAAAAAAAAAIEAAAAAAAAAgQAAAIEAAAAAAAAAgQAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAQAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAIEAAAAAAAAAgQAAAIEAAAAAAAAAgQAAAAAAAAAAAAAAgQAAAAAAAACBAAAAgQAAAAAAAACBAAAAAAAAAAAAAAABAAAAAAAAAAEAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAABAAAAAgAAAAAAAAACAAAAAwAAAAQAAAAFAAAABgAAAAQAAAAGAAAABwAAAAgAAAAJAAAACgAAAAgAAAAKAAAACwAAAAwAAAANAAAADgAAAAwAAAAOAAAADwAAABAAAAARAAAAEgAAABAAAAASAAAAEwAAABQAAAAVAAAAFgAAABQAAAAWAAAAFwAAABgAAAAZAAAAGgAAABgAAAAaAAAAGwAAABwAAAAdAAAAHgAAABwAAAAeAAAAHwAAAArXg7/NzJhACtejvNej8L7NzJhACtejvNej8L4AAMRACtejvArXg78AAMRACtejvNej8L7NzJhA4XoUvwrXg7/NzJhA4XoUvwrXg78AAMRA4XoUv9ej8L4AAMRA4XoUv9ej8L7NzJhACtejvNej8L7NzJhA4XoUv9ej8L4AAMRA4XoUv9ej8L4AAMRACtejvArXg7/NzJhA4XoUvwrXg7/NzJhACtejvArXg78AAMRACtejvArXg78AAMRA4XoUvwrXg78AAMRACtejvNej8L4AAMRACtejvNej8L4AAMRA4XoUvwrXg78AAMRA4XoUvwrXg7/NzJhA4XoUv9ej8L7NzJhA4XoUv9ej8L7NzJhACtejvArXg7/NzJhACtejvB+Fi79I4cJACtcjPYXr0b5I4cJACtcjPYXr0b5SuMZACtcjPR+Fi79SuMZACtcjPYXr0b5I4cJACtcjvx+Fi79I4cJACtcjvx+Fi79SuMZACtcjv4Xr0b5SuMZACtcjv4Xr0b5I4cJACtcjPYXr0b5I4cJACtcjv4Xr0b5SuMZACtcjv4Xr0b5SuMZACtcjPR+Fi79I4cJACtcjvx+Fi79I4cJACtcjPR+Fi79SuMZACtcjPR+Fi79SuMZACtcjvx+Fi79SuMZACtcjPYXr0b5SuMZACtcjPYXr0b5SuMZACtcjvx+Fi79SuMZACtcjvx+Fi79I4cJACtcjv4Xr0b5I4cJACtcjv4Xr0b5I4cJACtcjPR+Fi79I4cJACtcjPQAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAADAPwAAAAAAAMA/AADAPwAAAAAAAMA/AAAAAAAAAAAAAMA/AAAAAAAAwD8AAMA/AAAAAAAAwD8AAAAAAAAAAAAAwD8AAAAAAADAPwAAwD8AAAAAAADAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAABAAAAAgAAAAAAAAACAAAAAwAAAAQAAAAFAAAABgAAAAQAAAAGAAAABwAAAAgAAAAJAAAACgAAAAgAAAAKAAAACwAAAAwAAAANAAAADgAAAAwAAAAOAAAADwAAABAAAAARAAAAEgAAABAAAAASAAAAEwAAABQAAAAVAAAAFgAAABQAAAAWAAAAFwAAABgAAAAZAAAAGgAAABgAAAAaAAAAGwAAABwAAAAdAAAAHgAAABwAAAAeAAAAHwAAACAAAAAhAAAAIgAAACAAAAAiAAAAIwAAACQAAAAlAAAAJgAAACQAAAAmAAAAJwAAACgAAAApAAAAKgAAACgAAAAqAAAAKwAAACwAAAAtAAAALgAAACwAAAAuAAAALwAAAAAAKMCF65E/XI8yQDMzo7+F65E/XI8yQDMzo79mZgZAXI8yQAAAKMBmZgZAXI8yQDMzo7+F65E/pHAtQAAAKMCF65E/pHAtQAAAKMBmZgZApHAtQDMzo79mZgZApHAtQDMzo7+F65E/XI8yQDMzo7+F65E/pHAtQDMzo79mZgZApHAtQDMzo79mZgZAXI8yQAAAKMCF65E/pHAtQAAAKMCF65E/XI8yQAAAKMBmZgZAXI8yQAAAKMBmZgZApHAtQAAAKMBmZgZAXI8yQDMzo79mZgZAXI8yQDMzo79mZgZApHAtQAAAKMBmZgZApHAtQAAAKMCF65E/pHAtQDMzo7+F65E/pHAtQDMzo7+F65E/XI8yQAAAKMCF65E/XI8yQGZmVsCF65E/mpnpv2ZmVsCF65E/MzPzvmZmVsBmZgZAMzPzvmZmVsBmZgZAmpnpv2ZmVsCF65E/MzPzPmZmVsCF65E/mpnpP2ZmVsBmZgZAmpnpP2ZmVsBmZgZAMzPzPmZmVkCF65E/MzPzvmZmVkCF65E/mpnpv2ZmVkBmZgZAmpnpv2ZmVkBmZgZAMzPzvmZmVkCF65E/mpnpP2ZmVkCF65E/MzPzPmZmVkBmZgZAMzPzPmZmVkBmZgZAmpnpPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAAAAAAAAAAACAvwAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgL8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAAAAAAAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAgD8AAIA/AAAAAAAAgD8AAAAAAAAAAAAAgD8AAAAAAACAPwAAgD8AAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAIA/AACAPwAAAAAAAIA/AAAAAAEAAAACAAAAAAAAAAIAAAADAAAABAAAAAUAAAAGAAAABAAAAAYAAAAHAAAACAAAAAkAAAAKAAAACAAAAAoAAAALAAAADAAAAA0AAAAOAAAADAAAAA4AAAAPAAAAEAAAABEAAAASAAAAEAAAABIAAAATAAAAFAAAABUAAAAWAAAAFAAAABYAAAAXAAAAGAAAABkAAAAaAAAAGAAAABoAAAAbAAAAHAAAAB0AAAAeAAAAHAAAAB4AAAAfAAAAIAAAACEAAAAiAAAAIAAAACIAAAAjAAAAJAAAACUAAAAmAAAAJAAAACYAAAAnAAAA"
};

function attachFull3dHutModel(targetGroup, styleIdx, cx, cz, w, d, rotY, onLoadedHideFallback) {
  const glbFile = 'model_hut_full_' + (styleIdx % 4) + '.glb';
  const applyScene = (srcScene) => {
    const inst = srcScene.clone(true);
    inst.position.set(cx, 0.0, cz);
    inst.rotation.y = rotY;
    inst.scale.set(w / 6.4, 1.0, d / 5.2);
    inst.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        registerSolidTarget(obj);
      }
    });
    targetGroup.add(inst);
    if (typeof onLoadedHideFallback === 'function') onLoadedHideFallback();
  };

  if (glbModelCache[glbFile]) {
    applyScene(glbModelCache[glbFile]);
    return;
  }

  if (gltfLoader) {
    gltfLoader.load(
      glbFile,
      (gltf) => {
        glbModelCache[glbFile] = gltf.scene;
        applyScene(gltf.scene);
      },
      undefined,
      () => {
        const fallbackUri = EMBEDDED_HUT_GLB_URIS[glbFile];
        if (fallbackUri) {
          gltfLoader.load(fallbackUri, (gltf2) => {
            glbModelCache[glbFile] = gltf2.scene;
            applyScene(gltf2.scene);
          }, undefined, () => {});
        }
      }
    );
  }
}

function attachGlbInteriorModel(parentGroup, glbFile, posX, posY, posZ, rotY = 0, scaleVal = 1.0) {
  if (!gltfLoader) return;
  const applyClone = (rootGltfScene) => {
    const inst = rootGltfScene.clone(true);
    inst.position.set(posX, posY, posZ);
    inst.rotation.y = rotY;
    inst.scale.setScalar(scaleVal);
    inst.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        registerSolidTarget(obj);
      }
    });
    parentGroup.add(inst);
  };

  if (glbModelCache[glbFile]) {
    applyClone(glbModelCache[glbFile]);
    return;
  }

  gltfLoader.load(
    glbFile,
    (gltf) => {
      glbModelCache[glbFile] = gltf.scene;
      applyClone(gltf.scene);
    },
    undefined,
    () => {
      // Fallback silently if offline/file missing
    }
  );
}

function createEnterableHut(cx, cz, w, d, doorSide = 'front', addLadder = true, styleIdx = 0) {
  const hutGroup = new THREE.Group();
  const fallbackShellGroup = new THREE.Group();
  hutGroup.add(fallbackShellGroup);

  const wallH = 3.1;
  const roofH = 2.35;
  const wallThick = 0.28;
  const doorW = 1.28;
  const doorH = 2.18;

  const wallMat = new THREE.MeshStandardMaterial({ map: texPlaster, roughness: 0.88, side: THREE.DoubleSide });
  const roofMat = new THREE.MeshStandardMaterial({ map: texRichThatch, roughness: 0.94 });
  const frameMat = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.8 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0x92400e, emissiveIntensity: 0.35, transparent: true, opacity: 0.78 });

  const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.08, d - 0.1), frameMat);
  floorMesh.position.set(cx, 0.04, cz);
  floorMesh.receiveShadow = true;
  hutGroup.add(floorMesh);
  registerSolidTarget(floorMesh);

  function addWallSegment(wx, wy, wz, sw, sh, sd) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, sd), wallMat);
    m.position.set(wx, wy, wz);
    m.castShadow = true;
    m.receiveShadow = true;
    fallbackShellGroup.add(m);
    registerSolidTarget(m);
    colliders.push({
      minX: wx - sw / 2,
      maxX: wx + sw / 2,
      minZ: wz - sd / 2,
      maxZ: wz + sd / 2,
      height: wy + sh / 2
    });
  }

  const frontZ = cz + d / 2;
  const backZ = cz - d / 2;
  const sideW = (w - doorW) / 2;

  if (doorSide === 'front') {
    addWallSegment(cx, wallH / 2, backZ, w, wallH, wallThick);
    addWallSegment(cx - (doorW / 2 + sideW / 2), wallH / 2, frontZ, sideW, wallH, wallThick);
    addWallSegment(cx + (doorW / 2 + sideW / 2), wallH / 2, frontZ, sideW, wallH, wallThick);
    const lintelH = wallH - doorH;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW, lintelH, wallThick), wallMat);
    lintel.position.set(cx, doorH + lintelH / 2, frontZ);
    fallbackShellGroup.add(lintel);
    registerSolidTarget(lintel);
  } else {
    addWallSegment(cx, wallH / 2, frontZ, w, wallH, wallThick);
    addWallSegment(cx - (doorW / 2 + sideW / 2), wallH / 2, backZ, sideW, wallH, wallThick);
    addWallSegment(cx + (doorW / 2 + sideW / 2), wallH / 2, backZ, sideW, wallH, wallThick);
    const lintelH = wallH - doorH;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW, lintelH, wallThick), wallMat);
    lintel.position.set(cx, doorH + lintelH / 2, backZ);
    fallbackShellGroup.add(lintel);
    registerSolidTarget(lintel);
  }

  addWallSegment(cx - w / 2, wallH / 2, cz, wallThick, wallH, d);
  addWallSegment(cx + w / 2, wallH / 2, cz, wallThick, wallH, d);

  const doorZ = doorSide === 'front' ? frontZ : backZ;
  const doorPivot = new THREE.Group();
  doorPivot.position.set(cx - doorW / 2 + 0.04, 0, doorZ);

  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.06, doorH - 0.04, 0.11), frameMat);
  doorLeaf.position.set((doorW - 0.06) / 2, doorH / 2, 0);
  doorLeaf.castShadow = true;
  doorPivot.add(doorLeaf);
  registerSolidTarget(doorLeaf);

  const handle = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), brassMat);
  handle.position.set(doorW - 0.22, 1.05, doorSide === 'front' ? 0.08 : -0.08);
  doorPivot.add(handle);

  hutGroup.add(doorPivot);

  const doorCollider = {
    minX: cx - doorW / 2,
    maxX: cx + doorW / 2,
    minZ: doorZ - 0.22,
    maxZ: doorZ + 0.22,
    height: doorH
  };
  colliders.push(doorCollider);

  hutDoors.push({
    pivot: doorPivot,
    collider: doorCollider,
    open: false,
    angle: 0,
    targetAngle: 0,
    openDir: doorSide === 'front' ? -1.45 : 1.45,
    x: cx,
    z: doorZ
  });

  attachFull3dHutModel(
    hutGroup,
    styleIdx,
    cx,
    cz,
    w,
    d,
    doorSide === 'back' ? Math.PI : 0,
    () => { fallbackShellGroup.visible = false; }
  );

  // === AUTHENTIC UKRAINIAN HUT INTERIOR (ПІЧ, РУШНИКИ, СКРИНЯ, ЛАВИ, СТІЛ, ПРЯДКА, КИЛИМ) ===
  function makeRushnykTexture(variant = 0) {
    const c = document.createElement('canvas');
    c.width = 96; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#f5f0e6';
    g.fillRect(0, 0, 96, 256);
    // Fringe at bottom
    g.fillStyle = '#e7dfd0';
    for (let x = 2; x < 94; x += 4) {
      g.fillRect(x, 240, 2, 16);
    }
    // Red & black cross-stitch bands
    const drawBand = (y0, h) => {
      g.fillStyle = '#b91c1c';
      g.fillRect(10, y0, 76, 6);
      g.fillRect(10, y0 + h - 6, 76, 6);
      for (let ry = y0 + 10; ry < y0 + h - 10; ry += 10) {
        for (let rx = 16; rx < 80; rx += 12) {
          g.fillStyle = ((rx + ry) % 20 === 0) ? '#dc2626' : '#1f2937';
          g.fillRect(rx, ry, 7, 7);
          if (variant === 1) {
            g.fillStyle = '#facc15';
            g.fillRect(rx + 2, ry + 2, 3, 3);
          }
        }
      }
    };
    drawBand(22, 46);
    drawBand(184, 52);
    // Center floral motif
    g.fillStyle = '#dc2626';
    g.beginPath();
    g.arc(48, 126, 13, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#15803d';
    g.fillRect(46, 139, 4, 34);
    g.beginPath();
    g.ellipse(36, 154, 9, 4, -0.4, 0, Math.PI * 2);
    g.ellipse(60, 154, 9, 4, 0.4, 0, Math.PI * 2);
    g.fill();
    return new THREE.CanvasTexture(c);
  }

  function makeKilimRugTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    const stripes = ['#7c2d12', '#b45309', '#f5f0e6', '#1e293b', '#991b1b', '#d97706'];
    let x = 0, idx = 0;
    while (x < 256) {
      const sw = 10 + (idx % 3) * 6;
      g.fillStyle = stripes[idx % stripes.length];
      g.fillRect(x, 0, sw, 128);
      // Geometric diamonds on wider stripes
      if (sw >= 16) {
        g.fillStyle = idx % 2 === 0 ? '#facc15' : '#dc2626';
        for (let dy = 16; dy < 128; dy += 32) {
          g.beginPath();
          g.moveTo(x + sw / 2, dy - 7);
          g.lineTo(x + sw - 3, dy);
          g.lineTo(x + sw / 2, dy + 7);
          g.lineTo(x + 3, dy);
          g.closePath();
          g.fill();
        }
      }
      x += sw;
      idx++;
    }
    return new THREE.CanvasTexture(c);
  }

  const texRushnykA = makeRushnykTexture(0);
  const texRushnykB = makeRushnykTexture(1);
  const texKilim = makeKilimRugTexture();
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.85 });
  const clayMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.75 });
  const rushnykMatA = new THREE.MeshBasicMaterial({ map: texRushnykA, transparent: true, alphaTest: 0.15, side: THREE.DoubleSide });
  const rushnykMatB = new THREE.MeshBasicMaterial({ map: texRushnykB, transparent: true, alphaTest: 0.15, side: THREE.DoubleSide });

  // Interior floor & ceiling beam with embroidered rushnyky
  const innerFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 0.5, d - 0.5),
    new THREE.MeshStandardMaterial({ color: 0x8b6b43, roughness: 0.9 })
  );
  innerFloor.rotation.x = -Math.PI / 2;
  innerFloor.position.set(cx, 0.09, cz);
  hutGroup.add(innerFloor);

  const ceilingBeam = new THREE.Mesh(new THREE.BoxGeometry(w - 0.45, 0.2, 0.22), darkWoodMat);
  ceilingBeam.position.set(cx, wallH - 0.15, cz - d * 0.15);
  hutGroup.add(ceilingBeam);

  // Hanging rushnyky along the ceiling beam
  const rushnykOffsets = [-w * 0.24, -w * 0.08, w * 0.08, w * 0.24];
  rushnykOffsets.forEach((rOff, rIdx) => {
    const rMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.92), rIdx % 2 === 0 ? rushnykMatA : rushnykMatB);
    rMesh.position.set(cx + rOff, wallH - 0.68, cz - d * 0.15 + 0.12);
    hutGroup.add(rMesh);
  });

  // Whitewashed Ukrainian Stove (Піч) in back-right corner
  const stoveX = cx + w * 0.22;
  const stoveZ = cz - d * 0.22;
  const stoveGroup = new THREE.Group();

  const stoveBase = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.35, 1.35), wallMat);
  stoveBase.position.set(0, 0.675, 0);
  stoveBase.castShadow = true;
  stoveBase.receiveShadow = true;
  stoveGroup.add(stoveBase);

  const stoveUpper = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 1.2), wallMat);
  stoveUpper.position.set(0, 1.85, 0);
  stoveUpper.castShadow = true;
  stoveGroup.add(stoveUpper);

  const stoveHood = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.68, 0.75, 4), wallMat);
  stoveHood.rotation.y = Math.PI / 4;
  stoveHood.position.set(0, 2.75, 0);
  stoveGroup.add(stoveHood);

  // Dark oven mouth (челюсті) & warm ember glow
  const ovenMouth = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.46, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x1c1917, emissive: 0xd97706, emissiveIntensity: 0.45, roughness: 0.95 })
  );
  ovenMouth.position.set(-0.18, 0.92, 0.66);
  stoveGroup.add(ovenMouth);

  // Clay pots (глечики) on stove ledge
  for (const [px, pz, rad, hgt] of [[-0.35, 1.36, 0.11, 0.24], [0.28, 1.36, 0.13, 0.28]]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.65, rad, hgt, 10), clayMat);
    pot.position.set(px, 1.35 + hgt / 2, pz);
    stoveGroup.add(pot);
  }

  // Wooden bread paddle (хлібна лопата) leaning against the stove
  const paddleBlade = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.03), frameMat);
  paddleBlade.position.set(-0.82, 0.28, 0.56);
  paddleBlade.rotation.x = -0.18;
  paddleBlade.rotation.z = 0.12;
  stoveGroup.add(paddleBlade);
  const paddleHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 1.35, 7), frameMat);
  paddleHandle.position.set(-0.86, 0.98, 0.44);
  paddleHandle.rotation.x = -0.18;
  paddleHandle.rotation.z = 0.12;
  stoveGroup.add(paddleHandle);

  stoveGroup.position.set(stoveX, 0.08, stoveZ);
  hutGroup.add(stoveGroup);
  registerSolidTarget(stoveBase);
  registerSolidTarget(stoveUpper);
  colliders.push({
    minX: stoveX - 0.72,
    maxX: stoveX + 0.72,
    minZ: stoveZ - 0.68,
    maxZ: stoveZ + 0.68,
    height: 2.4
  });

  // Woven kilim rug (килим) on interior floor
  const kilimMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.15),
    new THREE.MeshBasicMaterial({ map: texKilim, side: THREE.DoubleSide })
  );
  kilimMesh.rotation.x = -Math.PI / 2;
  kilimMesh.position.set(cx - w * 0.14, 0.1, cz + d * 0.08);
  hutGroup.add(kilimMesh);

  // Carved wooden chest (скриня) along the left wall
  const chestX = cx - w * 0.31;
  const chestZ = cz - d * 0.14;
  const chestBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.58, 0.56), darkWoodMat);
  chestBody.position.set(chestX, 0.37, chestZ);
  chestBody.castShadow = true;
  hutGroup.add(chestBody);
  const chestLid = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.6), darkWoodMat);
  chestLid.position.set(chestX, 0.7, chestZ);
  hutGroup.add(chestLid);
  for (const bx of [-0.42, 0.42]) {
    const ironBand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.62), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.4 }));
    ironBand.position.set(chestX + bx, 0.4, chestZ);
    hutGroup.add(ironBand);
  }
  registerSolidTarget(chestBody);
  colliders.push({ minX: chestX - 0.58, maxX: chestX + 0.58, minZ: chestZ - 0.3, maxZ: chestZ + 0.3, height: 0.8 });

  // Wooden table & bench (лава) inside the hut
  const tableX = cx - w * 0.16;
  const tableZ = cz + d * 0.16;
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.08, 0.85), frameMat);
  tableTop.position.set(tableX, 0.8, tableZ);
  hutGroup.add(tableTop);
  for (const lx of [-0.55, 0.55]) {
    for (const lz of [-0.32, 0.32]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.72, 0.09), darkWoodMat);
      leg.position.set(tableX + lx, 0.44, tableZ + lz);
      hutGroup.add(leg);
    }
  }
  const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.24, 10), clayMat);
  jug.position.set(tableX + 0.25, 0.96, tableZ - 0.1);
  hutGroup.add(jug);

  const innerBench = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.07, 0.34), frameMat);
  innerBench.position.set(cx + w * 0.18, 0.48, cz + d * 0.26);
  hutGroup.add(innerBench);
  for (const blx of [-0.55, 0.55]) {
    const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.4, 0.3), darkWoodMat);
    bLeg.position.set(cx + w * 0.18 + blx, 0.28, cz + d * 0.26);
    hutGroup.add(bLeg);
  }

  if (addLadder) {
    const lx = cx - w / 2 - 0.22;
    const lz = cz;
    const ladH = wallH + 0.65;
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.08, ladH, 0.08), frameMat);
    railL.position.set(lx, ladH / 2, lz - 0.34);
    railL.rotation.z = -0.12;
    hutGroup.add(railL);

    const railR = railL.clone();
    railR.position.z = lz + 0.34;
    hutGroup.add(railR);

    for (let r = 0; r < 8; r++) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.72), frameMat);
      rung.position.set(lx - r * 0.03, 0.38 + r * 0.42, lz);
      hutGroup.add(rung);
    }
    ladderPos = { x: lx - 0.45, z: lz, roofY: wallH + 0.45, cx, cz, w, d };
  }


  // Attach real .glb 3D interior models (stove, chest, table + bench, embroidered rushnyky + kilim)
  attachGlbInteriorModel(hutGroup, 'model_stove.glb', stoveX, 0.08, stoveZ, 0, 1.0);
  attachGlbInteriorModel(hutGroup, 'model_chest.glb', chestX, 0.08, chestZ, Math.PI / 2, 1.0);
  attachGlbInteriorModel(hutGroup, 'model_table_set.glb', tableX, 0.08, tableZ, 0, 1.0);
  attachGlbInteriorModel(hutGroup, 'model_rushnyky_kilim.glb', cx, 0.08, cz - d * 0.15, 0, 1.0);


  worldGroup.add(hutGroup);
  huts.push({ cx, cz, w, d, wallH, roofH, ladderPos });
}

function addUkrainianVillageDetails() {
  const woodMatProp = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.85 });
  const hayMat = new THREE.MeshStandardMaterial({ map: texThatch, roughness: 0.95 });

  const wellGrp = new THREE.Group();
  const wellBox = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.95, 1.45), woodMatProp);
  wellBox.position.y = 0.475;
  wellBox.castShadow = true;
  wellGrp.add(wellBox);
  registerSolidTarget(wellBox);

  const waterDisk = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.15),
    new THREE.MeshBasicMaterial({ color: 0x0369a1 })
  );
  waterDisk.rotation.x = -Math.PI / 2;
  waterDisk.position.y = 0.82;
  wellGrp.add(waterDisk);

  const forkPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.7, 8), woodMatProp);
  forkPost.position.set(-1.35, 1.35, 0);
  wellGrp.add(forkPost);
  registerSolidTarget(forkPost);

  const craneBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 4.4, 8), woodMatProp);
  craneBeam.position.set(-0.35, 2.75, 0);
  craneBeam.rotation.z = -0.28;
  wellGrp.add(craneBeam);

  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.28, 10), woodMatProp);
  bucket.position.set(0.35, 1.45, 0);
  wellGrp.add(bucket);

  wellGrp.position.set(0, 0, -2.5);
  worldGroup.add(wellGrp);
  colliders.push({ minX: -0.8, maxX: 0.8, minZ: -3.3, maxZ: -1.7, height: 1.0 });

  const millGrp = new THREE.Group();
  const millBody = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.3, 6.2, 8), woodMatProp);
  millBody.position.y = 3.1;
  millBody.castShadow = true;
  millGrp.add(millBody);
  registerSolidTarget(millBody);

  const millCap = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.8, 8), hayMat);
  millCap.position.y = 7.0;
  millGrp.add(millCap);

  windmillBlades = new THREE.Group();
  windmillBlades.position.set(0, 5.4, 1.85);
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85, side: THREE.DoubleSide });
  for (let b = 0; b < 4; b++) {
    const arm = new THREE.Group();
    arm.rotation.z = (b * Math.PI) / 2;
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.6, 0.12), woodMatProp);
    spar.position.y = 1.8;
    arm.add(spar);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 2.7), sailMat);
    sail.position.set(0.38, 2.1, 0.04);
    arm.add(sail);
    windmillBlades.add(arm);
  }
  millGrp.add(windmillBlades);
  millGrp.position.set(27, 0, -26);
  millGrp.rotation.y = -0.5;
  worldGroup.add(millGrp);
  colliders.push({ minX: 24.8, maxX: 29.2, minZ: -28.2, maxZ: -23.8, height: 6.5 });

  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.8 });
  const petalMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.25 });
  const seedMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.9 });
  const pumpkinMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.65 });

  const sunflowerSpots = [
    [-6.2, -9.2], [-6.8, -8.8], [6.5, -8.8], [7.1, -9.3],
    [-7.5, 7.2], [-8.1, 7.6], [7.8, 7.8], [8.4, 8.2],
    [-19.2, -15.2], [19.4, -14.2], [-18.5, 16.2], [18.8, 16.6]
  ];
  for (const [sx, sz] of sunflowerSpots) {
    const sf = new THREE.Group();
    const h = 1.65 + (Math.abs(sx * 7 + sz) % 5) * 0.14;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, h, 6), stemMat);
    stem.position.y = h / 2;
    sf.add(stem);

    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 12), petalMat);
    head.rotation.x = Math.PI / 2;
    head.position.set(0, h, 0.03);
    sf.add(head);

    const center = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.07, 12), seedMat);
    center.rotation.x = Math.PI / 2;
    center.position.set(0, h, 0.035);
    sf.add(center);

    sf.position.set(sx, 0, sz);
    sf.rotation.y = (sx + sz) * 0.5;
    worldGroup.add(sf);
  }

  const pumpkinSpots = [
    [-5.8, -8.6], [-6.3, -8.3], [6.8, -8.2], [-7.2, 6.7], [8.1, 7.3], [-18.8, -14.6], [19.1, 15.9]
  ];
  for (const [px, pz] of pumpkinSpots) {
    const pk = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), pumpkinMat);
    pk.scale.set(1.2, 0.82, 1.2);
    pk.position.set(px, 0.21, pz);
    pk.castShadow = true;
    worldGroup.add(pk);
    registerSolidTarget(pk);
  }

  const logSpots = [
    [-13.2, -12.0], [13.8, -11.5], [-14.5, 4.5], [15.2, 5.0]
  ];
  for (const [lx, lz] of logSpots) {
    const pile = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.95, 1.85), woodMatProp);
    pile.position.set(lx, 0.475, lz);
    pile.castShadow = true;
    worldGroup.add(pile);
    registerSolidTarget(pile);
    colliders.push({ minX: lx - 0.4, maxX: lx + 0.4, minZ: lz - 0.95, maxZ: lz + 0.95, height: 1.0 });
  }

  const haystackCoords = [
    [-11.5, -4.5], [13.5, 9.5], [-16.5, 14.5], [17.5, -13.5], [4.5, 19.5]
  ];
  for (const [hx, hz] of haystackCoords) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 1.3, 14), hayMat);
    base.position.set(hx, 0.65, hz);
    base.castShadow = true;
    worldGroup.add(base);
    registerSolidTarget(base);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.48, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), hayMat);
    dome.position.set(hx, 1.25, hz);
    worldGroup.add(dome);
    registerSolidTarget(dome);
    colliders.push({ minX: hx - 1.35, maxX: hx + 1.35, minZ: hz - 1.35, maxZ: hz + 1.35, height: 2.2 });
  }

  const cartCoords = [
    [6.5, -4.5], [-7.5, 10.5], [12.5, -16.5]
  ];
  for (const [cx, cz] of cartCoords) {
    const cart = new THREE.Group();
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.45, 1.25), woodMatProp);
    bed.position.set(0, 0.72, 0);
    bed.castShadow = true;
    cart.add(bed);
    registerSolidTarget(bed);

    const wheelGeo = new THREE.TorusGeometry(0.45, 0.06, 8, 16);
    for (const wx of [-0.75, 0.75]) {
      for (const wz of [-0.68, 0.68]) {
        const w = new THREE.Mesh(wheelGeo, woodMatProp);
        w.position.set(wx, 0.45, wz);
        cart.add(w);
        registerSolidTarget(w);
      }
    }
    cart.position.set(cx, 0, cz);
    cart.rotation.y = 0.25;
    worldGroup.add(cart);
    colliders.push({ minX: cx - 1.2, maxX: cx + 1.2, minZ: cz - 0.8, maxZ: cz + 0.8, height: 1.1 });
  }
}

function buildLevel3D(eraIdx) {
  while (worldGroup.children.length > 0) {
    worldGroup.remove(worldGroup.children[0]);
  }
  colliders = [];
  solidRayMeshes = [];
  bulletDecals = [];
  hutDoors = [];
  huts = [];
  enemies = [];
  pickups = [];
  barrels = [];
  trampolines = [];
  tiedAllies = [];
  bloodParticles = [];
  smokeParticles = [];
  deathMarkers = [];
  slowMoTimer = 0;
  warCryCooldown = 0;

  const era = ERAS[eraIdx] || ERAS[0];
  scene.background = new THREE.Color(era.skyColor);
  scene.fog = new THREE.FogExp2(era.fogColor, 0.0155);

  const hemiLight = new THREE.HemisphereLight(era.sunColor, 0x3b2816, 0.95);
  worldGroup.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(era.sunColor, 2.1);
  sunLight.position.set(34, 26, -38);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 130;
  const d = 44;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  worldGroup.add(sunLight);

  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(5.5, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xffe49e, fog: false })
  );
  sunDisc.position.set(55, 24, -68);
  worldGroup.add(sunDisc);

  const groundMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(148, 148),
    new THREE.MeshStandardMaterial({ map: texGround, roughness: 0.94 })
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  worldGroup.add(groundMesh);
  registerSolidTarget(groundMesh);

  const fenceMat = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.85 });
  const halfArena = 66;
  const wallSpan = halfArena * 2 + 2;
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(wallSpan, 2.8, 0.8), fenceMat);
  northWall.position.set(0, 1.4, -halfArena);
  worldGroup.add(northWall); registerSolidTarget(northWall);
  const southWall = northWall.clone(); southWall.position.z = halfArena; worldGroup.add(southWall); registerSolidTarget(southWall);
  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.8, wallSpan), fenceMat);
  westWall.position.set(-halfArena, 1.4, 0); worldGroup.add(westWall); registerSolidTarget(westWall);
  const eastWall = westWall.clone(); eastWall.position.x = halfArena; worldGroup.add(eastWall); registerSolidTarget(eastWall);

  colliders.push(
    { minX: -halfArena - 1, maxX: halfArena + 1, minZ: -halfArena - 1, maxZ: -halfArena + 0.5, height: 4 },
    { minX: -halfArena - 1, maxX: halfArena + 1, minZ: halfArena - 0.5, maxZ: halfArena + 1, height: 4 },
    { minX: -halfArena - 1, maxX: -halfArena + 0.5, minZ: -halfArena - 1, maxZ: halfArena + 1, height: 4 },
    { minX: halfArena - 0.5, maxX: halfArena + 1, minZ: -halfArena - 1, maxZ: halfArena + 1, height: 4 }
  );

  // Expanded Ukrainian village (14 enterable 3D huts along two wide streets & outer homesteads)
  const hutLayouts = [
    [-10.5, -13.5, 6.4, 5.2, 'front', true, 0],
    [10.5, -13.5, 6.4, 5.2, 'front', true, 1],
    [-10.5, 7.5, 6.4, 5.2, 'back', true, 2],
    [10.5, 7.5, 6.4, 5.2, 'back', true, 3],
    [-26.5, -13.5, 6.4, 5.2, 'front', true, 1],
    [26.5, -13.5, 6.4, 5.2, 'front', true, 0],
    [-26.5, 7.5, 6.4, 5.2, 'back', true, 3],
    [26.5, 7.5, 6.4, 5.2, 'back', true, 2],
    [-44.0, -16.0, 6.4, 5.2, 'front', true, 2],
    [44.0, -16.0, 6.4, 5.2, 'front', true, 3],
    [-44.0, 14.0, 6.4, 5.2, 'back', true, 0],
    [44.0, 14.0, 6.4, 5.2, 'back', true, 1],
    [-18.0, -40.0, 6.4, 5.2, 'front', true, 3],
    [18.0, 40.0, 6.4, 5.2, 'back', true, 1]
  ];
  for (const [hx, hz, hw, hd, dSide, hasLad, stIdx] of hutLayouts) {
    createEnterableHut(hx, hz, hw, hd, dSide, hasLad, stIdx);
  }

  addUkrainianVillageDetails();

  const safeRoadSpawns = [
    { x: 0, z: 30, yaw: 0 },
    { x: 0, z: -32, yaw: Math.PI },
    { x: -34, z: 0, yaw: -Math.PI / 2 },
    { x: 34, z: 0, yaw: Math.PI / 2 },
    { x: 0, z: 4.5, yaw: 0 }
  ];
  const chosenSpawn = safeRoadSpawns[Math.floor(Math.random() * safeRoadSpawns.length)];
  player.x = chosenSpawn.x;
  player.y = 1.72;
  player.z = chosenSpawn.z;
  player.vy = 0;
  player.yaw = chosenSpawn.yaw;
  player.pitch = 0;
  player.onRoof = false;
  player.maxAmmo = currentDiff.maxAmmo;
  player.ammo = player.maxAmmo;
  player.reloading = false;

  const pigFrames = ['sprite_pig_run_0.png','sprite_pig_run_1.png','sprite_pig_run_2.png','sprite_pig_run_3.png','sprite_pig_run_4.png','sprite_pig_run_5.png'];
  const raiderFrames = ['sprite_raider_gun_run_0.png','sprite_raider_gun_run_1.png','sprite_raider_gun_run_2.png','sprite_raider_gun_run_3.png','sprite_raider_gun_run_4.png','sprite_raider_gun_run_5.png'];
  const ghoulFrames = ['sprite_ghoul_run_0.png','sprite_ghoul_run_1.png','sprite_ghoul_run_2.png','sprite_ghoul_run_3.png','sprite_ghoul_run_4.png','sprite_ghoul_run_5.png'];
  const putinFrames = ['sprite_putin_run_0.png','sprite_putin_run_1.png','sprite_putin_run_2.png','sprite_putin_run_3.png','sprite_putin_run_4.png','sprite_putin_run_5.png'];

  const enemyConfigs = [
    { x: -3.5, z: -7.5, hp: 90, speed: 3.1, dmg: 7, frames: pigFrames },
    { x: 4.5, z: -8.5, hp: 85, speed: 2.9, dmg: 7, frames: raiderFrames },
    { x: -5.5, z: 14.0, hp: 80, speed: 3.3, dmg: 6, frames: ghoulFrames },
    { x: 17.5, z: -4.0, hp: 95, speed: 3.0, dmg: 8, frames: pigFrames },
    { x: -18.5, z: -6.0, hp: 90, speed: 2.9, dmg: 7, frames: raiderFrames },
    { x: 18.5, z: 15.0, hp: 85, speed: 3.2, dmg: 7, frames: ghoulFrames },
    { x: -18.0, z: 14.5, hp: 95, speed: 3.1, dmg: 8, frames: pigFrames },
    { x: 0.0, z: -22.0, hp: 150, speed: 3.4, dmg: 9, frames: putinFrames },
    { x: 34.0, z: 11.0, hp: 95, speed: 3.0, dmg: 7, frames: ['sprite_mutant_mg.png'] },
    { x: -34.0, z: -11.0, hp: 95, speed: 3.1, dmg: 7, frames: ['sprite_mutant_rifle.png'] },
    { x: 36.0, z: -24.0, hp: 110, speed: 2.8, dmg: 9, frames: ['sprite_mutant_rpg.png'] },
    { x: -36.0, z: 24.0, hp: 125, speed: 2.6, dmg: 7, frames: ['sprite_mutant_shield.png'] },
    { x: 48.0, z: 0.0, hp: 95, speed: 3.2, dmg: 8, frames: ['sprite_mutant_sniper.png'] },
    { x: -48.0, z: 0.0, hp: 95, speed: 3.2, dmg: 8, frames: pigFrames },
    { x: 0.0, z: -48.0, hp: 165, speed: 3.5, dmg: 10, frames: putinFrames },
    { x: 0.0, z: 48.0, hp: 110, speed: 3.2, dmg: 8, frames: raiderFrames },
    { x: 45.0, z: 32.0, hp: 100, speed: 3.1, dmg: 8, frames: ghoulFrames },
    { x: -45.0, z: -32.0, hp: 100, speed: 3.1, dmg: 8, frames: pigFrames }
  ];

  for (const cfg of enemyConfigs) {
    if (Math.hypot(cfg.x - player.x, cfg.z - player.z) < 6.5) continue;
    const frameTexs = cfg.frames.map(f => getSpriteTex(f));
    const initialTex = isTexReady(frameTexs[0]) ? frameTexs[0] : fallbackEnemyTex;
    const mat = new THREE.MeshBasicMaterial({
      map: initialTex,
      color: 0xffffff,
      transparent: true,
      alphaTest: 0.15,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 2.35), mat);
    mesh.position.set(cfg.x, 1.16, cfg.z);
    mesh.frustumCulled = false;
    worldGroup.add(mesh);

    const scaledHp = Math.round((cfg.hp + eraIdx * 20) * currentDiff.enemyHpMult);
    enemies.push({
      mesh,
      x: cfg.x,
      z: cfg.z,
      hp: scaledHp,
      maxHp: scaledHp,
      speed: cfg.speed * currentDiff.enemySpeedMult,
      damage: Math.max(2, Math.round(cfg.dmg * currentDiff.enemyDmgMult)),
      alive: true,
      attackTimer: 0.9 + Math.random(),
      stunTimer: 0,
      hitFlash: 0,
      frameTexs,
      currentFrameIdx: 0,
      animTimer: Math.random() * 6,
      avoidDir: Math.random() < 0.5 ? 1 : -1,
      stuckTimer: 0
    });
  }

  const pickupList = [
    { type: 'heart', x: -10.5, z: -13.5 },
    { type: 'ammo', x: 10.5, z: -13.5 },
    { type: 'clock', x: -10.5, z: 7.5 },
    { type: 'heart', x: 10.5, z: 7.5 },
    { type: 'heart', x: -3.0, z: 4.0 },
    { type: 'ammo', x: 3.5, z: 6.5 },
    { type: 'clock', x: 0.0, z: -9.5 },
    { type: 'ammo', x: 26.5, z: -13.5 },
    { type: 'heart', x: -26.5, z: 7.5 },
    { type: 'ammo', x: 44.0, z: 14.0 },
    { type: 'heart', x: -44.0, z: -16.0 },
    { type: 'clock', x: 0.0, z: -40.0 }
  ];
  for (const p of pickupList) {
    let mesh;
    if (p.type === 'heart') {
      mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xbe123c, emissiveIntensity: 0.55 })
      );
    } else if (p.type === 'ammo') {
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.38, 0.42),
        new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0x78350f, emissiveIntensity: 0.35 })
      );
    } else {
      mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 0.14, 18),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.6, metalness: 0.7 })
      );
      mesh.rotation.x = Math.PI / 2;
    }
    mesh.position.set(p.x, 0.65, p.z);
    worldGroup.add(mesh);
    pickups.push({ mesh, type: p.type, x: p.x, z: p.z, collected: false, phase: Math.random() * 6 });
  }

  const barrelCoords = [
    [-2.5, -10.5], [5.5, -2.5], [-6.5, 3.0], [11.0, 12.0], [-14.5, 12.0],
    [19.5, -9.0], [-32.0, -5.0], [32.0, 6.0], [0.0, -35.0], [0.0, 36.0]
  ];
  const barrelMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.75 });
  const bandMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.3 });
  for (const [bx, bz] of barrelCoords) {
    const g = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.05, 14), barrelMat);
    cyl.position.y = 0.525; cyl.castShadow = true;
    g.add(cyl); registerSolidTarget(cyl);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.435, 0.435, 0.22, 14), bandMat);
    band.position.y = 0.55;
    g.add(band); registerSolidTarget(band);
    g.position.set(bx, 0, bz);
    worldGroup.add(g);
    barrels.push({ mesh: g, x: bx, z: bz, exploded: false, blastTimer: 0 });
  }

  const trampCoords = [
    [0.0, 13.0], [20.0, 0.0], [-20.0, 0.0], [0.0, -28.0], [38.0, 0.0], [-38.0, 0.0]
  ];
  for (const [tx, tz] of trampCoords) {
    const tMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.05, 0.22, 18),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.5 })
    );
    tMesh.position.set(tx, 0.11, tz);
    worldGroup.add(tMesh);
    trampolines.push({ mesh: tMesh, x: tx, z: tz });
  }

  const allyWalkTexs = [
    getSpriteTex('sprite_ally_walk_0.png'),
    getSpriteTex('sprite_ally_walk_1.png'),
    getSpriteTex('sprite_ally_walk_2.png'),
    getSpriteTex('sprite_ally_walk_3.png'),
    getSpriteTex('sprite_ally_walk_4.png'),
    getSpriteTex('sprite_ally_walk_5.png')
  ];
  const allyAttackTexs = [
    getSpriteTex('sprite_ally_attack_0.png'),
    getSpriteTex('sprite_ally_attack_1.png'),
    getSpriteTex('sprite_ally_attack_2.png'),
    getSpriteTex('sprite_ally_attack_3.png'),
    getSpriteTex('sprite_ally_attack_4.png'),
    getSpriteTex('sprite_ally_attack_5.png')
  ];
  const allyTiedTex = getSpriteTex('sprite_ally_tied.png');

  const allyCoords = [
    [3.5, -14.5], [-14.5, 15.0], [32.0, -14.5], [-32.0, 15.0]
  ];
  for (const [ax, az] of allyCoords) {
    const grp = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.3, 10), fenceMat);
    post.position.set(0, 1.15, -0.18);
    post.visible = false;
    grp.add(post);

    const allyMat = new THREE.MeshBasicMaterial({
      map: allyTiedTex,
      transparent: true,
      alphaTest: 0.15,
      side: THREE.DoubleSide
    });
    const spMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.35), allyMat);
    spMesh.position.set(0, 1.16, 0.05);
    spMesh.frustumCulled = false;
    grp.add(spMesh);

    grp.position.set(ax, 0, az);
    worldGroup.add(grp);
    tiedAllies.push({
      group: grp,
      postMesh: post,
      spriteMesh: spMesh,
      x: ax,
      z: az,
      freed: false,
      cooldown: 0,
      walkTexs: allyWalkTexs,
      attackTexs: allyAttackTexs,
      animTimer: 0,
      attackAnimTimer: 0,
      lastTex: allyTiedTex,
      avoidDir: Math.random() < 0.5 ? 1 : -1,
      stuckTimer: 0,
      rallyTimer: 0
    });
  }

  const emberCount = 260;
  const emberPos = new Float32Array(emberCount * 3);
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = (Math.random() - 0.5) * 126;
    emberPos[i * 3 + 1] = 0.4 + Math.random() * 10.5;
    emberPos[i * 3 + 2] = (Math.random() - 0.5) * 126;
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  emberPoints = new THREE.Points(
    emberGeo,
    new THREE.PointsMaterial({ color: 0xfbbf24, size: 0.16, transparent: true, opacity: 0.8 })
  );
  worldGroup.add(emberPoints);

  updateHUD();
  showBanner(`${era.name} (${currentDiff.label}) — Велике село! Звільняй козаків і клич їх у бій кнопкою [📯 КЛИЧ / C]!`, 3600);
}

function isBlockedByWall(x1, z1, x2, z2) {
  const steps = Math.ceil(Math.hypot(x2 - x1, z2 - z1) * 3);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const pz = z1 + (z2 - z1) * t;
    for (const c of colliders) {
      if (c.height <= 1.2) continue;
      if (px >= c.minX && px <= c.maxX && pz >= c.minZ && pz <= c.maxZ) {
        return true;
      }
    }
  }
  return false;
}

function spawnBloodSplash3D(x, y, z, count = 28) {
  const darkBlood = new THREE.MeshBasicMaterial({ color: 0x991b1b });
  const brightBlood = new THREE.MeshBasicMaterial({ color: 0xdc2626 });

  for (let i = 0; i < count; i++) {
    const mat = (i % 2 === 0) ? brightBlood : darkBlood;
    const radius = 0.065 + Math.random() * 0.085;
    const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 7, 7), mat);
    m.position.set(
      x + (Math.random() - 0.5) * 0.45,
      y + (Math.random() - 0.5) * 0.55,
      z + (Math.random() - 0.5) * 0.45
    );
    worldGroup.add(m);
    const ang = Math.random() * Math.PI * 2;
    const spd = 1.8 + Math.random() * 4.8;
    bloodParticles.push({
      mesh: m,
      vx: Math.cos(ang) * spd,
      vy: 2.2 + Math.random() * 4.2,
      vz: Math.sin(ang) * spd,
      life: 0.75 + Math.random() * 0.45
    });
  }

  // Ground blood pool decal under wound
  const poolCanvas = document.createElement('canvas');
  poolCanvas.width = 64; poolCanvas.height = 64;
  const pg = poolCanvas.getContext('2d');
  const grad = pg.createRadialGradient(32, 32, 3, 32, 32, 28);
  grad.addColorStop(0, 'rgba(153, 27, 27, 0.92)');
  grad.addColorStop(0.6, 'rgba(127, 29, 29, 0.65)');
  grad.addColorStop(1, 'rgba(127, 29, 29, 0)');
  pg.fillStyle = grad;
  pg.fillRect(0, 0, 64, 64);
  const poolTex = new THREE.CanvasTexture(poolCanvas);
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(x + (Math.random() - 0.5) * 0.35, 0.02, z + (Math.random() - 0.5) * 0.35);
  worldGroup.add(pool);
  bulletDecals.push(pool);

  bloodFlashEl.style.opacity = '0.92';
  clearTimeout(bloodFlashEl._t);
  bloodFlashEl._t = setTimeout(() => { bloodFlashEl.style.opacity = '0'; }, 160);
}

function spawnGunSmoke3D() {
  const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  const startPos = camera.position.clone().addScaledVector(forward, 0.95);
  startPos.y -= 0.14;
  const sMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.45 });
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.12 + Math.random() * 0.1, 7, 7), sMat.clone());
    m.position.copy(startPos);
    worldGroup.add(m);
    smokeParticles.push({
      mesh: m,
      vx: forward.x * 1.4 + (Math.random() - 0.5) * 0.8,
      vy: 0.7 + Math.random() * 0.8,
      vz: forward.z * 1.4 + (Math.random() - 0.5) * 0.8,
      life: 0.55
    });
  }
}

// Death outcomes: 0 = poop with blinking eyes, 1 = used condom, 2 = grave with cross, 3 = bloody corpse on ground
function spawnDeathMarker3D(x, z, deathTex) {
  const grp = new THREE.Group();
  const variant = Math.floor(Math.random() * 4);
  let eyeLeft = null, eyeRight = null;

  if (variant === 0) {
    // 1. Poop with blinking eyes
    const brownMat = new THREE.MeshStandardMaterial({ color: 0x6b3410, roughness: 0.7 });
    const t1 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), brownMat);
    t1.scale.set(1.15, 0.55, 1.15); t1.position.y = 0.16; grp.add(t1);
    const t2 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), brownMat);
    t2.scale.set(1.1, 0.55, 1.1); t2.position.y = 0.36; grp.add(t2);
    const t3 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 10), brownMat);
    t3.position.y = 0.54; grp.add(t3);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    eyeLeft = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), eyeMat);
    eyeLeft.position.set(-0.08, 0.38, 0.22);
    grp.add(eyeLeft);
    eyeRight = eyeLeft.clone();
    eyeRight.position.x = 0.08;
    grp.add(eyeRight);
  } else if (variant === 1) {
    // 2. Used condom on ground
    const latexMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.22,
      transparent: true,
      opacity: 0.88
    });
    const tipMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 8, 16), latexMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-0.14, 0.04, 0);
    grp.add(ring);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.12, 0.36, 12), latexMat);
    shaft.rotation.z = Math.PI / 2 - 0.15;
    shaft.position.set(0.04, 0.08, 0.02);
    grp.add(shaft);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), tipMat);
    tip.position.set(0.22, 0.10, 0.05);
    grp.add(tip);
  } else if (variant === 2) {
    // 3. Grave mound with cross
    const mound = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.95 })
    );
    mound.scale.set(1.25, 0.42, 0.75);
    mound.position.y = 0.02;
    grp.add(mound);

    const crossMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 });
    const vBeam = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 0.11), crossMat);
    vBeam.position.set(0, 0.46, -0.22);
    grp.add(vBeam);
    const hBeam = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.11), crossMat);
    hBeam.position.set(0, 0.68, -0.22);
    grp.add(hBeam);
  } else {
    // 4. Corpse lying on ground in blood
    const bloodPool = new THREE.Mesh(
      new THREE.CircleGeometry(0.82, 16),
      new THREE.MeshBasicMaterial({ color: 0x991b1b, side: THREE.DoubleSide })
    );
    bloodPool.rotation.x = -Math.PI / 2;
    bloodPool.position.y = 0.025;
    grp.add(bloodPool);

    const bodyPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.55, 1.85),
      new THREE.MeshBasicMaterial({
        map: deathTex || getSpriteTex('sprite_pig_run_0.png'),
        color: 0xdca5a5,
        transparent: true,
        alphaTest: 0.25,
        side: THREE.DoubleSide
      })
    );
    bodyPlane.rotation.x = -Math.PI / 2;
    bodyPlane.rotation.z = (Math.random() - 0.5) * 1.4;
    bodyPlane.position.y = 0.05;
    grp.add(bodyPlane);
  }

  grp.position.set(x, 0, z);
  worldGroup.add(grp);
  deathMarkers.push({ group: grp, eyeLeft, eyeRight, variant, phase: Math.random() * 3.5 });
}

function detonateBarrel3D(barrel) {
  if (barrel.exploded) return;
  barrel.exploded = true;
  barrel.blastTimer = 0.5;
  playSfx('boom');
  score += 75;

  barrel.mesh.children.forEach(c => {
    c.material = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 });
    c.scale.set(4.5, 2.5, 4.5);
  });

  const radius = 6.5;
  let hits = 0;
  for (const e of enemies) {
    if (!e.alive) continue;
    const d = Math.hypot(e.x - barrel.x, e.z - barrel.z);
    if (d <= radius) {
      e.hp -= Math.round(130 * (1 - d / (radius + 1)));
      e.hitFlash = 0.25;
      spawnBloodSplash3D(e.x, 1.1, e.z, 26);
      hits++;
      if (e.hp <= 0) {
        e.alive = false;
        e.mesh.visible = false;
        score += 100;
        spawnDeathMarker3D(e.x, e.z, e.frameTexs[0]);
      }
    }
  }
  showBanner(`💥 ВИБУХ ПОРОХОВОЇ БОЧКИ! Уражено ворогів: ${hits}`, 2000);
  checkLevelComplete();
  updateHUD();
}

const raycaster = new THREE.Raycaster();

// Gentle aim magnetism toward enemies near crosshair
function applyGentleAimMagnetism(rayOrigin, rayDir) {
  let bestTarget = null;
  let bestAngle = 0.095; // ~5.4 degrees subtle magnetism cone

  for (const e of enemies) {
    if (!e.alive) continue;
    const targetPt = new THREE.Vector3(e.x, 1.15, e.z);
    const toTarget = targetPt.clone().sub(rayOrigin);
    const dist = toTarget.length();
    if (dist < 0.5 || dist > 48) continue;
    if (isBlockedByWall(rayOrigin.x, rayOrigin.z, e.x, e.z)) continue;
    toTarget.normalize();
    const angle = rayDir.angleTo(toTarget);
    if (angle < bestAngle) {
      bestAngle = angle;
      bestTarget = toTarget;
    }
  }

  if (bestTarget) {
    // Blend 35% toward enemy center for gentle aim assist
    return rayDir.clone().lerp(bestTarget, 0.35).normalize();
  }
  return rayDir;
}

function performAttack() {
  if (gameState !== 'playing' || player.attackCooldown > 0 || player.reloading) return;

  if (player.weapon === 'saber') {
    player.attackCooldown = 0.36;
    player.recoil = 1.0;
    playSfx('saber');

    for (const ally of tiedAllies) {
      if (ally.freed) continue;
      if (Math.hypot(ally.x - player.x, ally.z - player.z) <= 3.6) {
        ally.freed = true;
        ally.postMesh.visible = false;
        ally.spriteMesh.material.map = ally.walkTexs[0];
        ally.spriteMesh.material.needsUpdate = true;
        ally.lastTex = ally.walkTexs[0];
        score += 120;
        playSfx('pickup');
        showBanner('⚔️ МОТУЗКИ РОЗРУБАНО! Звільнений козак іде в бій із шаблею!', 2600);
        updateHUD();
        return;
      }
    }

    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const dmg = Math.round(68 * currentDiff.playerDmgMult);
    for (const e of enemies) {
      if (!e.alive) continue;
      const toE = new THREE.Vector3(e.x - player.x, 0, e.z - player.z);
      const dist = toE.length();
      if (dist <= 3.4) {
        toE.normalize();
        if (forward.dot(toE) > 0.55) {
          e.hp -= dmg;
          e.hitFlash = 0.2;
          playSfx('hit');
          showHitmarker();
          spawnBloodSplash3D(e.x, 1.15, e.z, 26);
          if (e.hp <= 0) {
            e.alive = false;
            e.mesh.visible = false;
            score += 100;
            spawnDeathMarker3D(e.x, e.z, e.frameTexs[0]);
            checkLevelComplete();
          }
          updateHUD();
        }
      }
    }
    return;
  }

  if (player.ammo <= 0) {
    reloadWeapon();
    return;
  }

  player.ammo--;
  player.attackCooldown = 0.34;
  player.recoil = 1.0;
  muzzleFlashMesh.material.opacity = 0.95;
  setTimeout(() => { muzzleFlashMesh.material.opacity = 0; }, 65);
  playSfx('shoot');
  spawnGunSmoke3D();
  updateHUD();

  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  const rayOrigin = raycaster.ray.origin.clone();
  const rayDir = applyGentleAimMagnetism(rayOrigin, raycaster.ray.direction.clone());
  raycaster.set(rayOrigin, rayDir);

  const worldHits = raycaster.intersectObjects(solidRayMeshes, false);
  const closestSolidDist = worldHits.length > 0 ? worldHits[0].distance : 75;

  for (const b of barrels) {
    if (b.exploded) continue;
    const hits = raycaster.intersectObject(b.mesh, true);
    if (hits.length > 0 && hits[0].distance <= closestSolidDist + 0.15) {
      detonateBarrel3D(b);
      return;
    }
  }

  let hitEnemy = null;
  let bestEnemyDist = closestSolidDist;
  for (const e of enemies) {
    if (!e.alive) continue;
    const center = new THREE.Vector3(e.x, 1.15, e.z);
    const toCenter = center.clone().sub(rayOrigin);
    const proj = toCenter.dot(rayDir);
    if (proj < 0.3 || proj > bestEnemyDist) continue;
    const closestPt = rayOrigin.clone().addScaledVector(rayDir, proj);
    if (closestPt.distanceTo(center) <= 0.85) {
      bestEnemyDist = proj;
      hitEnemy = e;
    }
  }

  if (hitEnemy) {
    hitEnemy.hp -= Math.round(54 * currentDiff.playerDmgMult);
    hitEnemy.hitFlash = 0.2;
    score += 25;
    playSfx('hit');
    showHitmarker();
    spawnBloodSplash3D(hitEnemy.x, 1.15, hitEnemy.z, 28);
    if (hitEnemy.hp <= 0) {
      hitEnemy.alive = false;
      hitEnemy.mesh.visible = false;
      score += 100;
      spawnDeathMarker3D(hitEnemy.x, hitEnemy.z, hitEnemy.frameTexs[0]);
      checkLevelComplete();
    }
    updateHUD();
  } else if (worldHits.length > 0 && worldHits[0].distance < 65) {
    const h = worldHits[0];
    if (h.face) {
      spawnBulletDecal(h.point, h.face.normal, h.object);
    }
  }
}

function reloadWeapon() {
  if (player.weapon !== 'pistol' || player.reloading || player.ammo >= player.maxAmmo) return;
  player.reloading = true;
  player.reloadTimer = 1.05;
  playSfx('pickup');
  updateHUD();
}

function switchWeapon(w) {
  player.weapon = w;
  pistolGroup.visible = (w === 'pistol');
  saberGroup.visible = (w === 'saber');
  updateHUD();
}

function interactWorld() {
  if (gameState !== 'playing') return;

  for (const ally of tiedAllies) {
    if (!ally.freed && Math.hypot(ally.x - player.x, ally.z - player.z) <= 3.0) {
      ally.freed = true;
      ally.postMesh.visible = false;
      ally.spriteMesh.material.map = ally.walkTexs[0];
      ally.spriteMesh.material.needsUpdate = true;
      ally.lastTex = ally.walkTexs[0];
      score += 120;
      playSfx('pickup');
      showBanner('⚔️ КОЗАКА ЗВІЛЬНЕНО! Побратим іде рубати ворогів!', 2600);
      updateHUD();
      return;
    }
  }

  for (const d of hutDoors) {
    if (Math.hypot(player.x - d.x, player.z - d.z) <= 2.55) {
      d.open = !d.open;
      d.targetAngle = d.open ? d.openDir : 0;
      d.collider.height = d.open ? 0 : 2.18;
      playSfx('door');
      showBanner(d.open ? '🚪 Двері хати відчинено — заходь у світлицю!' : '🚪 Двері хати зачинено', 1500);
      return;
    }
  }

  if (player.onRoof) {
    player.onRoof = false;
    player.y = 1.72;
    playSfx('pickup');
    showBanner('🪜 Спустився зі стріхи хати на землю', 1400);
    return;
  }

  for (const h of huts) {
    if (!h.ladderPos) continue;
    const dist = Math.hypot(player.x - h.ladderPos.x, player.z - h.ladderPos.z);
    if (dist <= 2.0) {
      player.onRoof = true;
      player.x = h.cx;
      player.z = h.cz;
      player.y = h.wallH + 1.75;
      player.vy = 0;
      score += 15;
      playSfx('boing');
      showBanner('🪜 Виліз драбиною на кришу хати! Натисни [E] щоб злізти.', 2200);
      return;
    }
  }
}

function triggerDash() {
  if (gameState !== 'playing' || player.dashCooldown > 0) return;
  player.dashTimer = 0.25;
  player.dashCooldown = 1.6;
  player.invulnTimer = 0.48;
  playSfx('saber');
  showBanner('⚡ КОЗАЦЬКИЙ АДРЕНАЛІН-РИВОК!', 1100);
}

function triggerWarCry() {
  if (gameState !== 'playing' || warCryCooldown > 0) return;
  warCryCooldown = 4.0;
  playSfx('boom');

  let ralliedCount = 0;
  for (const ally of tiedAllies) {
    if (!ally.freed) continue;
    ally.rallyTimer = 7.5;
    ally.stuckTimer = 0;
    ralliedCount++;
  }

  let count = 0;
  for (const e of enemies) {
    if (!e.alive) continue;
    const dx = e.x - player.x;
    const dz = e.z - player.z;
    const d = Math.hypot(dx, dz);
    if (d <= 8.5 && d > 0.1) {
      count++;
      e.stunTimer = 2.6;
      e.hp -= 24;
      e.hitFlash = 0.25;
      const pushX = e.x + (dx / d) * 2.2;
      const pushZ = e.z + (dz / d) * 2.2;
      if (canMoveEntity(pushX, pushZ, 0.45)) {
        e.x = pushX;
        e.z = pushZ;
        e.mesh.position.set(e.x, 1.16, e.z);
      }
      if (e.hp <= 0) {
        e.alive = false;
        e.mesh.visible = false;
        score += 100;
        spawnDeathMarker3D(e.x, e.z, e.frameTexs[0]);
      }
    }
  }
  const allyMsg = ralliedCount > 0
    ? `Звільнені козаки (${ralliedCount}) біжать до тебе!`
    : 'Звільни козаків шаблею, щоб скликати їх!';
  showBanner(`📯 КОЗАЦЬКИЙ КЛИЧ! ${allyMsg} (Відкинуто ворогів: ${count})`, 2400);
  checkLevelComplete();
  updateHUD();
}

const keys = {};
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (gameState !== 'playing') return;
  if (e.code === 'Space') { e.preventDefault(); performAttack(); }
  if (e.code === 'KeyR') reloadWeapon();
  if (e.code === 'Digit1') switchWeapon('pistol');
  if (e.code === 'Digit2') switchWeapon('saber');
  if (e.code === 'KeyQ') switchWeapon(player.weapon === 'pistol' ? 'saber' : 'pistol');
  if (e.code === 'KeyE' || e.code === 'KeyF') interactWorld();
  if (e.code === 'KeyG') triggerDash();
  if (e.code === 'KeyC') triggerWarCry();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

canvas.addEventListener('mousedown', (e) => {
  if (gameState !== 'playing') return;
  if (document.pointerLockElement !== canvas && !('ontouchstart' in window)) {
    canvas.requestPointerLock();
  }
  if (e.button === 0) performAttack();
});

window.addEventListener('mousemove', (e) => {
  if (gameState === 'playing' && document.pointerLockElement === canvas) {
    player.yaw -= e.movementX * 0.0024;
    player.pitch = Math.max(-0.85, Math.min(0.85, player.pitch - e.movementY * 0.002));
  }
});

let lookTouchId = null;
let lastLookX = 0, lastLookY = 0;
canvas.addEventListener('touchstart', (e) => {
  if (gameState !== 'playing') return;
  for (const t of e.changedTouches) {
    if (lookTouchId === null) {
      lookTouchId = t.identifier;
      lastLookX = t.clientX;
      lastLookY = t.clientY;
    }
  }
}, { passive: true });

canvas.addEventListener('touchmove', (e) => {
  if (gameState !== 'playing') return;
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) {
      const dx = t.clientX - lastLookX;
      const dy = t.clientY - lastLookY;
      lastLookX = t.clientX;
      lastLookY = t.clientY;
      player.yaw -= dx * 0.0055;
      player.pitch = Math.max(-0.85, Math.min(0.85, player.pitch - dy * 0.0045));
    }
  }
}, { passive: true });

canvas.addEventListener('touchend', (e) => {
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) lookTouchId = null;
  }
}, { passive: true });

const dpadPad = document.getElementById('dpad-joystick-pad');
const stickKnob = document.getElementById('joystick-stick');
let joyVecX = 0;
let joyVecY = 0;
let joyTouchId = null;

function updateJoystickFromClient(clientX, clientY) {
  const rect = dpadPad.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const maxR = rect.width * 0.34;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  stickKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  joyVecX = dx / maxR;
  joyVecY = -dy / maxR;
}

function resetJoystick() {
  joyTouchId = null;
  joyVecX = 0;
  joyVecY = 0;
  stickKnob.style.transform = 'translate(-50%, -50%)';
}

if (dpadPad) {
  dpadPad.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const t = e.changedTouches[0];
    joyTouchId = t.identifier;
    updateJoystickFromClient(t.clientX, t.clientY);
  }, { passive: false });

  dpadPad.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        updateJoystickFromClient(t.clientX, t.clientY);
      }
    }
  }, { passive: false });

  dpadPad.addEventListener('touchend', (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) resetJoystick();
    }
  });
  dpadPad.addEventListener('touchcancel', resetJoystick);
}

const warcryHudBtn = document.getElementById('warcry-hud-btn');
if (warcryHudBtn) {
  warcryHudBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); triggerWarCry(); });
  warcryHudBtn.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); triggerWarCry(); });
}
const mWarcryBtn = document.getElementById('m-warcry');
if (mWarcryBtn) {
  mWarcryBtn.addEventListener('touchstart', (e) => { e.preventDefault(); triggerWarCry(); });
}
document.getElementById('m-fire').addEventListener('touchstart', (e) => { e.preventDefault(); performAttack(); });
document.getElementById('m-action').addEventListener('touchstart', (e) => { e.preventDefault(); interactWorld(); });
document.getElementById('m-reload').addEventListener('touchstart', (e) => { e.preventDefault(); reloadWeapon(); });
document.getElementById('m-weapon').addEventListener('touchstart', (e) => { e.preventDefault(); switchWeapon(player.weapon === 'pistol' ? 'saber' : 'pistol'); });
document.getElementById('m-look-left').addEventListener('touchstart', (e) => { e.preventDefault(); keys['ArrowLeft'] = true; });
document.getElementById('m-look-left').addEventListener('touchend', (e) => { e.preventDefault(); keys['ArrowLeft'] = false; });
document.getElementById('m-look-right').addEventListener('touchstart', (e) => { e.preventDefault(); keys['ArrowRight'] = true; });
document.getElementById('m-look-right').addEventListener('touchend', (e) => { e.preventDefault(); keys['ArrowRight'] = false; });

function showHitmarker() {
  hitmarkerEl.classList.remove('hidden');
  clearTimeout(hitmarkerEl._t);
  hitmarkerEl._t = setTimeout(() => hitmarkerEl.classList.add('hidden'), 130);
}

function showBanner(msg, ms = 2200) {
  bannerMsgEl.textContent = msg;
  bannerMsgEl.classList.remove('hidden');
  clearTimeout(bannerMsgEl._t);
  bannerMsgEl._t = setTimeout(() => bannerMsgEl.classList.add('hidden'), ms);
}

function updateHUD() {
  const era = ERAS[currentEraIdx] || ERAS[0];
  eraNameEl.textContent = era.name;
  diffBadgeEl.textContent = currentDiff.label;
  const alive = enemies.filter(e => e.alive).length;
  enemiesLeftEl.textContent = `${alive} / ${enemies.length}`;
  scoreValEl.textContent = score;

  hpFillEl.style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
  hpNumEl.textContent = Math.max(0, Math.ceil(player.hp));

  const dashReady = Math.max(0, 1 - player.dashCooldown / 1.6);
  dashFillEl.style.width = `${dashReady * 100}%`;
  dashStatusEl.textContent = player.dashCooldown <= 0 ? 'ГОТОВО' : `${player.dashCooldown.toFixed(1)}с`;

  if (player.weapon === 'pistol') {
    weaponTitleEl.textContent = era.pistolName;
    ammoCurEl.textContent = player.reloading ? '...' : player.ammo;
    ammoMaxEl.textContent = player.maxAmmo;
  } else {
    weaponTitleEl.textContent = era.saberName;
    ammoCurEl.textContent = '∞';
    ammoMaxEl.textContent = '∞';
  }
}

function checkLevelComplete() {
  if (enemies.every(e => !e.alive)) {
    gameState = 'victory';
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    hud.classList.add('hidden');
    endOverlay.classList.remove('hidden');
    const isLast = currentEraIdx >= ERAS.length - 1;
    document.getElementById('end-title').textContent = isLast ? 'ПЕРЕМОГА УКРАЇНИ КРІЗЬ ВІКИ!' : `${ERAS[currentEraIdx].name} — ЗАЧИЩЕНО!`;
    document.getElementById('end-desc').textContent = isLast ? 'Усі ворожі загони розбито!' : 'Готовий перейти до наступної епохи?';
    document.getElementById('end-score').textContent = `Рахунок: ${score} (${currentDiff.label})`;
    restartBtn.textContent = isLast ? 'ГРАТИ ЗНОВУ' : 'НАСТУПНА ЕПОХА';
  }
}

function triggerGameOver() {
  gameState = 'gameover';
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  hud.classList.add('hidden');
  endOverlay.classList.remove('hidden');
  document.getElementById('end-title').textContent = 'КОЗАК ПОЛІГ У БОЮ';
  document.getElementById('end-desc').textContent = 'Спробуй ще раз — заходь у хати, використовуй ривок [G] та бочки!';
  document.getElementById('end-score').textContent = `Рахунок: ${score}`;
  restartBtn.textContent = 'СПРОБУВАТИ ЗНОВУ';
}

startBtn.addEventListener('click', () => {
  score = 0;
  currentEraIdx = 0;
  player.hp = currentDiff.playerHp;
  player.maxHp = currentDiff.playerHp;
  buildLevel3D(0);
  menuOverlay.classList.add('hidden');
  endOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  gameState = 'playing';
  if (!('ontouchstart' in window)) {
    canvas.requestPointerLock();
  }
});

restartBtn.addEventListener('click', () => {
  if (gameState === 'victory' && currentEraIdx < ERAS.length - 1) {
    currentEraIdx++;
  } else {
    score = 0;
    currentEraIdx = 0;
    player.hp = currentDiff.playerHp;
    player.maxHp = currentDiff.playerHp;
  }
  buildLevel3D(currentEraIdx);
  endOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  gameState = 'playing';
  if (!('ontouchstart' in window)) {
    canvas.requestPointerLock();
  }
});

function canMoveEntity(nx, nz, radius = 0.45, footY = 0) {
  if (nx < -64.5 || nx > 64.5 || nz < -64.5 || nz > 64.5) return false;
  for (const c of colliders) {
    if (footY < c.height - 0.15) {
      if (nx + radius > c.minX && nx - radius < c.maxX && nz + radius > c.minZ && nz - radius < c.maxZ) {
        return false;
      }
    }
  }
  return true;
}

function canStandAt(nx, nz, footY) {
  return canMoveEntity(nx, nz, player.radius, footY);
}

// Smart obstacle-avoidance movement: if blocked straight ahead, sweeps side angles & flips detour direction
function moveWithObstacleAvoidance(entity, dirX, dirZ, stepDist, radius = 0.45) {
  const baseAng = Math.atan2(dirZ, dirX);
  const s = entity.avoidDir || 1;
  const candidateOffsets = [
    0,
    s * 0.45, -s * 0.45,
    s * 0.9,  -s * 0.9,
    s * 1.35, -s * 1.35,
    s * 1.8,  -s * 1.8,
    s * 2.35, -s * 2.35,
    Math.PI
  ];

  for (let i = 0; i < candidateOffsets.length; i++) {
    const ang = baseAng + candidateOffsets[i];
    const nx = entity.x + Math.cos(ang) * stepDist;
    const nz = entity.z + Math.sin(ang) * stepDist;
    if (canMoveEntity(nx, nz, radius, 0)) {
      entity.x = nx;
      entity.z = nz;
      if (i > 0) {
        entity.stuckTimer = (entity.stuckTimer || 0) + 0.03;
        if (entity.stuckTimer > 0.7) {
          entity.avoidDir = -s;
          entity.stuckTimer = 0;
        }
      } else {
        entity.stuckTimer = Math.max(0, (entity.stuckTimer || 0) - 0.02);
      }
      return true;
    }
  }
  entity.avoidDir = -s;
  return false;
}

function renderMinimap3D() {
  const W = miniCanvas.width, H = miniCanvas.height;
  miniCtx.clearRect(0, 0, W, H);
  miniCtx.fillStyle = 'rgba(20, 14, 9, 0.85)';
  miniCtx.fillRect(0, 0, W, H);

  const toMapX = (wx) => ((wx + 67) / 134) * W;
  const toMapY = (wz) => ((wz + 67) / 134) * H;

  miniCtx.fillStyle = '#d6c7b2';
  for (const h of huts) {
    miniCtx.fillRect(toMapX(h.cx - h.w / 2), toMapY(h.cz - h.d / 2), (h.w / 134) * W, (h.d / 134) * H);
  }

  for (const p of pickups) {
    if (p.collected) continue;
    miniCtx.fillStyle = p.type === 'heart' ? '#f43f5e' : (p.type === 'clock' ? '#38bdf8' : '#facc15');
    miniCtx.beginPath();
    miniCtx.arc(toMapX(p.x), toMapY(p.z), 2.5, 0, Math.PI * 2);
    miniCtx.fill();
  }

  miniCtx.fillStyle = '#ef4444';
  for (const e of enemies) {
    if (!e.alive) continue;
    miniCtx.beginPath();
    miniCtx.arc(toMapX(e.x), toMapY(e.z), 3, 0, Math.PI * 2);
    miniCtx.fill();
  }

  const px = toMapX(player.x);
  const py = toMapY(player.z);
  miniCtx.fillStyle = '#22c55e';
  miniCtx.beginPath();
  miniCtx.arc(px, py, 3.8, 0, Math.PI * 2);
  miniCtx.fill();

  miniCtx.strokeStyle = '#fde047';
  miniCtx.lineWidth = 2;
  miniCtx.beginPath();
  miniCtx.moveTo(px, py);
  miniCtx.lineTo(px - Math.sin(player.yaw) * 11, py - Math.cos(player.yaw) * 11);
  miniCtx.stroke();
}

let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;


  if (windmillBlades) {
    windmillBlades.rotation.z += dt * 0.45;
  }

  for (const d of hutDoors) {
    d.angle += (d.targetAngle - d.angle) * Math.min(1, dt * 8);
    d.pivot.rotation.y = d.angle;
  }

  if (gameState === 'playing') {
    if (player.attackCooldown > 0) player.attackCooldown = Math.max(0, player.attackCooldown - dt);
    if (player.dashCooldown > 0) player.dashCooldown = Math.max(0, player.dashCooldown - dt);
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (warCryCooldown > 0) warCryCooldown = Math.max(0, warCryCooldown - dt);
    if (slowMoTimer > 0) slowMoTimer = Math.max(0, slowMoTimer - dt);

    if (player.reloading) {
      player.reloadTimer -= dt;
      if (player.reloadTimer <= 0) {
        player.reloading = false;
        player.ammo = player.maxAmmo;
        updateHUD();
      }
    }

    if (keys['ArrowLeft']) player.yaw += 2.2 * dt;
    if (keys['ArrowRight']) player.yaw -= 2.2 * dt;

    let forward = joyVecY;
    let strafe = joyVecX;
    if (keys['KeyW'] || keys['ArrowUp']) forward += 1;
    if (keys['KeyS'] || keys['ArrowDown']) forward -= 1;
    if (keys['KeyA']) strafe -= 1;
    if (keys['KeyD']) strafe += 1;

    const len = Math.hypot(forward, strafe);
    let spd = player.speed;
    if (player.dashTimer > 0) {
      player.dashTimer = Math.max(0, player.dashTimer - dt);
      spd *= 2.2;
    }

    if (len > 0.05) {
      if (len > 1) { forward /= len; strafe /= len; }
      const sinY = Math.sin(player.yaw);
      const cosY = Math.cos(player.yaw);
      const vx = (-sinY * forward + cosY * strafe) * spd * dt;
      const vz = (-cosY * forward - sinY * strafe) * spd * dt;
      const footY = player.y - 1.72;

      if (canStandAt(player.x + vx, player.z, footY)) player.x += vx;
      if (canStandAt(player.x, player.z + vz, footY)) player.z += vz;
      player.bobPhase += dt * 10;
    } else {
      player.bobPhase = 0;
    }

    let promptText = '';
    for (const ally of tiedAllies) {
      if (!ally.freed && Math.hypot(player.x - ally.x, player.z - ally.z) <= 3.0) {
        promptText = '[E] або [Шабля] Звільнити прив’язаного козака';
        break;
      }
    }
    if (!promptText) for (const d of hutDoors) {
      if (Math.hypot(player.x - d.x, player.z - d.z) <= 2.55) {
        promptText = d.open ? '[E] Зачинити двері хати' : '[E] Відчинити двері хати';
        break;
      }
    }
    if (!promptText && !player.onRoof) {
      for (const h of huts) {
        if (h.ladderPos && Math.hypot(player.x - h.ladderPos.x, player.z - h.ladderPos.z) <= 2.0) {
          promptText = '[E] Вилізти драбиною на стріху хати';
          break;
        }
      }
    }
    if (promptText) {
      interactPromptEl.textContent = promptText;
      interactPromptEl.classList.remove('hidden');
    } else {
      interactPromptEl.classList.add('hidden');
    }

    for (const tr of trampolines) {
      if (Math.hypot(player.x - tr.x, player.z - tr.z) < 1.15 && player.y <= 1.8 && player.vy <= 0) {
        player.vy = 18.5;
        player.onRoof = false;
        playSfx('boing');
        showBanner('🦘 БАТУТ! Високий 3D-політ над селом!', 1500);
      }
    }

    const groundEyeY = player.onRoof ? (3.1 + 1.75) : 1.72;
    if (player.y > groundEyeY || player.vy > 0) {
      player.y += player.vy * dt;
      player.vy -= 22.0 * dt;
      if (player.y <= groundEyeY) {
        player.y = groundEyeY;
        player.vy = 0;
      }
    }

    camera.position.set(player.x, player.y + Math.sin(player.bobPhase) * 0.045, player.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;

    player.recoil = Math.max(0, player.recoil - dt * 5.5);
    viewmodelGroup.position.set(
      Math.cos(player.bobPhase * 0.5) * 0.012,
      Math.abs(Math.sin(player.bobPhase * 0.5)) * -0.015 + player.recoil * 0.03,
      player.recoil * 0.07
    );
    viewmodelGroup.rotation.x = player.recoil * 0.24;

    for (const p of pickups) {
      if (p.collected) continue;
      p.phase += dt * 3;
      p.mesh.rotation.y += dt * 2.2;
      p.mesh.position.y = 0.65 + Math.sin(p.phase) * 0.14;

      if (Math.hypot(player.x - p.x, player.z - p.z) < 1.35) {
        p.collected = true;
        p.mesh.visible = false;
        if (p.type === 'heart') {
          const boost = Math.round(player.maxHp * 0.5);
          if (player.hp < player.maxHp) player.hp = Math.min(player.maxHp, player.hp + boost);
          else { player.maxHp += 25; player.hp = player.maxHp; }
          score += 50;
          playSfx('heart');
          showBanner(`❤️ СЕРДЕЧКО! Здоров'я: ${Math.ceil(player.hp)} / ${player.maxHp}`, 1800);
        } else if (p.type === 'ammo') {
          player.ammo = player.maxAmmo;
          player.reloading = false;
          score += 30;
          playSfx('pickup');
          showBanner('🔫 ПАТРОНИ! Повний боєкомплект!', 1600);
        } else if (p.type === 'clock') {
          slowMoTimer = 6.0;
          score += 80;
          playSfx('pickup');
          showBanner('⏳ ЧАСІКИ! Вороги сповільнені на 6 секунд!', 2200);
        }
        updateHUD();
      }
    }

    const timeScale = slowMoTimer > 0 ? 0.22 : 1.0;
    const shootRange = 8.5; // Enemies only shoot when close

    for (const e of enemies) {
      if (!e.alive) continue;
      e.mesh.lookAt(camera.position.x, e.mesh.position.y, camera.position.z);

      if (e.hitFlash > 0) {
        e.hitFlash = Math.max(0, e.hitFlash - dt);
        e.mesh.material.color.setHex(0xff6b6b);
      } else if (e.stunTimer > 0) {
        e.stunTimer = Math.max(0, e.stunTimer - dt);
        e.mesh.material.color.setHex(0xfde047);
      } else {
        e.mesh.material.color.setHex(0xffffff);
      }

      if (e.stunTimer > 0) continue;

      const dx = player.x - e.x;
      const dz = player.z - e.z;
      const dist = Math.hypot(dx, dz);
      const canSee = dist < 26 && !isBlockedByWall(e.x, e.z, player.x, player.z);

      if (canSee) {
        if (dist > 2.2) {
          const step = e.speed * timeScale * dt;
          if (moveWithObstacleAvoidance(e, dx / dist, dz / dist, step, 0.45)) {
            e.mesh.position.set(e.x, 1.16, e.z);
          }

          e.animTimer += dt * 10 * timeScale;
          const fIdx = Math.floor(e.animTimer) % e.frameTexs.length;
          const nextTex = e.frameTexs[fIdx];
          if (fIdx !== e.currentFrameIdx && isTexReady(nextTex)) {
            e.currentFrameIdx = fIdx;
            e.mesh.material.map = nextTex;
            e.mesh.material.needsUpdate = true;
          } else if (!isTexReady(e.mesh.material.map)) {
            e.mesh.material.map = fallbackEnemyTex;
            e.mesh.material.needsUpdate = true;
          }
        }

        // Enemies do NOT shoot from far away; they start shooting only when close
        e.attackTimer -= dt * timeScale;
        if (e.attackTimer <= 0 && dist <= shootRange) {
          e.attackTimer = 1.25 + Math.random() * 0.45;
          if (player.invulnTimer <= 0) {
            player.hp -= e.damage;
            damageFlashEl.style.opacity = '0.8';
            setTimeout(() => { damageFlashEl.style.opacity = '0'; }, 130);
            updateHUD();
            if (player.hp <= 0) triggerGameOver();
          }
        }
      }
    }

    const camRightVec = new THREE.Vector3();
    camera.getWorldDirection(camRightVec);
    camRightVec.y = 0;
    if (camRightVec.lengthSq() > 0.0001) {
      camRightVec.normalize();
      camRightVec.set(-camRightVec.z, 0, camRightVec.x); // screen-right in XZ plane
    } else {
      camRightVec.set(1, 0, 0);
    }

    for (let aIdx = 0; aIdx < tiedAllies.length; aIdx++) {
      const ally = tiedAllies[aIdx];
      ally.spriteMesh.lookAt(camera.position.x, ally.spriteMesh.position.y, camera.position.z);
      if (!ally.freed) continue;
      if (ally.cooldown > 0) ally.cooldown = Math.max(0, ally.cooldown - dt);
      if (ally.attackAnimTimer > 0) ally.attackAnimTimer = Math.max(0, ally.attackAnimTimer - dt);
      if (ally.rallyTimer > 0) ally.rallyTimer = Math.max(0, ally.rallyTimer - dt);
      if (ally.facingDir === undefined) ally.facingDir = 1;

      let nearest = null, bestD = Infinity;
      for (const e of enemies) {
        if (!e.alive) continue;
        const d = Math.hypot(e.x - ally.x, e.z - ally.z);
        if (d < bestD) { bestD = d; nearest = e; }
      }

      const distToPlayer = Math.hypot(player.x - ally.x, player.z - ally.z);
      let desiredTex = ally.walkTexs[0];

      // Priority 1: If Kozak War Cry was called or no enemies nearby, rally directly to the player (avoiding obstacles!)
      if ((ally.rallyTimer > 0 && distToPlayer > 2.6) || (!nearest && distToPlayer > 2.8)) {
        const angleOff = (aIdx - 1.5) * 0.65;
        const targetX = player.x + Math.cos(player.yaw + angleOff) * 2.2;
        const targetZ = player.z + Math.sin(player.yaw + angleOff) * 2.2;
        const rdx = targetX - ally.x;
        const rdz = targetZ - ally.z;
        const rDist = Math.hypot(rdx, rdz);
        if (rDist > 0.4) {
          const sideDot = rdx * camRightVec.x + rdz * camRightVec.z;
          if (Math.abs(sideDot) > 0.08) ally.facingDir = sideDot >= 0 ? 1 : -1;
          const speedMult = ally.rallyTimer > 0 ? 6.2 : 4.8;
          if (moveWithObstacleAvoidance(ally, rdx / rDist, rdz / rDist, speedMult * dt, 0.42)) {
            ally.group.position.set(ally.x, 0, ally.z);
            ally.animTimer += dt * 13;
            const wIdx = Math.floor(ally.animTimer) % ally.walkTexs.length;
            desiredTex = ally.walkTexs[wIdx];
          }
        }
      } else if (nearest) {
        const dx = nearest.x - ally.x;
        const dz = nearest.z - ally.z;
        const sideDot = dx * camRightVec.x + dz * camRightVec.z;
        if (Math.abs(sideDot) > 0.08) {
          ally.facingDir = sideDot >= 0 ? 1 : -1;
        }

        if (bestD > 2.2) {
          if (moveWithObstacleAvoidance(ally, dx / bestD, dz / bestD, 5.0 * dt, 0.42)) {
            ally.group.position.set(ally.x, 0, ally.z);
            ally.animTimer += dt * 11;
            const wIdx = Math.floor(ally.animTimer) % ally.walkTexs.length;
            desiredTex = ally.walkTexs[wIdx];
          }
        }
        if (bestD <= 2.9 && ally.cooldown <= 0) {
          ally.cooldown = 0.78;
          ally.attackAnimTimer = 0.54;
          nearest.hp -= 38;
          nearest.hitFlash = 0.22;
          playSfx('saber');
          spawnBloodSplash3D(nearest.x, 1.15, nearest.z, 26);
          if (nearest.hp <= 0) {
            nearest.alive = false;
            nearest.mesh.visible = false;
            score += 100;
            spawnDeathMarker3D(nearest.x, nearest.z, nearest.frameTexs[0]);
            checkLevelComplete();
            updateHUD();
          }
        }
      }

      if (ally.attackAnimTimer > 0) {
        const progress = 1 - (ally.attackAnimTimer / 0.54);
        const aIdx = Math.min(ally.attackTexs.length - 1, Math.floor(progress * ally.attackTexs.length));
        desiredTex = ally.attackTexs[aIdx];
        ally.spriteMesh.scale.set(1.18 * ally.facingDir, 1.0, 1.0);
      } else {
        ally.spriteMesh.scale.set(1.0 * ally.facingDir, 1.0, 1.0);
      }

      if (desiredTex !== ally.lastTex) {
        ally.lastTex = desiredTex;
        ally.spriteMesh.material.map = desiredTex;
        ally.spriteMesh.material.needsUpdate = true;
      }
    }

    for (let i = bloodParticles.length - 1; i >= 0; i--) {
      const b = bloodParticles[i];
      b.life -= dt;
      if (b.life <= 0) { worldGroup.remove(b.mesh); bloodParticles.splice(i, 1); continue; }
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.y = Math.max(0.05, b.mesh.position.y + b.vy * dt);
      b.mesh.position.z += b.vz * dt;
      b.vy -= 12 * dt;
    }

    for (let i = smokeParticles.length - 1; i >= 0; i--) {
      const s = smokeParticles[i];
      s.life -= dt;
      if (s.life <= 0) { worldGroup.remove(s.mesh); smokeParticles.splice(i, 1); continue; }
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      s.mesh.position.z += s.vz * dt;
      s.mesh.scale.addScalar(dt * 1.8);
      s.mesh.material.opacity = s.life * 0.7;
    }

    for (const b of barrels) {
      if (b.exploded && b.blastTimer > 0) {
        b.blastTimer -= dt;
        if (b.blastTimer <= 0) b.mesh.visible = false;
      }
    }

    const tSec = now * 0.001;
    for (const dm of deathMarkers) {
      if (dm.variant === 0 && dm.eyeLeft && dm.eyeRight) {
        const cyc = (tSec + dm.phase) % 3.2;
        const blink = (cyc > 2.75 && cyc < 2.92) || (cyc > 3.02 && cyc < 3.15);
        dm.eyeLeft.scale.y = blink ? 0.12 : 1.0;
        dm.eyeRight.scale.y = blink ? 0.12 : 1.0;
      }
    }

    if (emberPoints) {
      const pos = emberPoints.geometry.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += 0.6 * dt;
        pos[i + 1] += 0.45 * dt;
        if (pos[i] > 62) pos[i] = -62;
        if (pos[i + 1] > 10) pos[i + 1] = 0.4;
      }
      emberPoints.geometry.attributes.position.needsUpdate = true;
    }

    renderMinimap3D();
    updateHUD();
  }

  renderer.render(scene, camera);
}

buildLevel3D(0);
camera.position.set(0, 2.2, 16);
camera.lookAt(0, 1.8, -8);
requestAnimationFrame(animate);
