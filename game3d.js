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
  'sprite_new_hut_0.png',
  'sprite_new_hut_1.png',
  'sprite_new_hut_2.png',
  'sprite_new_hut_grid_0.png',
  'sprite_new_hut_grid_1.png',
  'sprite_new_hut_grid_2.png',
  'sprite_new_hut_grid_3.png'
];

function getSpriteTex(filename) {
  if (!loadedTextures[filename]) {
    const t = texLoader.load(filename, (loaded) => {
      loaded.needsUpdate = true;
    });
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
  const wallH = 3.1;
  const roofH = 2.35;
  const wallThick = 0.28;
  const doorW = 1.25;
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
    hutGroup.add(m);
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
    hutGroup.add(lintel);
    registerSolidTarget(lintel);
  } else {
    addWallSegment(cx, wallH / 2, frontZ, w, wallH, wallThick);
    addWallSegment(cx - (doorW / 2 + sideW / 2), wallH / 2, backZ, sideW, wallH, wallThick);
    addWallSegment(cx + (doorW / 2 + sideW / 2), wallH / 2, backZ, sideW, wallH, wallThick);
    const lintelH = wallH - doorH;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW, lintelH, wallThick), wallMat);
    lintel.position.set(cx, doorH + lintelH / 2, backZ);
    hutGroup.add(lintel);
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

  // Layered overhanging thatched roof (lower wide eaves + upper thick cap) matching the 4 reference huts
  const roofRadius = Math.max(w, d) * 0.86;
  const roofGeo = new THREE.ConeGeometry(roofRadius, roofH, 4);
  roofGeo.rotateY(Math.PI / 4);
  const roofMesh = new THREE.Mesh(roofGeo, roofMat);
  roofMesh.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  roofMesh.position.set(cx, wallH + roofH / 2 - 0.22, cz);
  roofMesh.castShadow = true;
  hutGroup.add(roofMesh);
  registerSolidTarget(roofMesh);

  const upperRoofGeo = new THREE.ConeGeometry(roofRadius * 0.62, roofH * 0.62, 4);
  upperRoofGeo.rotateY(Math.PI / 4);
  const upperRoofMesh = new THREE.Mesh(upperRoofGeo, roofMat);
  upperRoofMesh.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  upperRoofMesh.position.set(cx, wallH + roofH * 0.72, cz);
  hutGroup.add(upperRoofMesh);

  // Brick chimney
  const chimneyMat = new THREE.MeshStandardMaterial({ map: texBrickChimney, roughness: 0.88 });
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.25, 0.58), chimneyMat);
  chimney.position.set(cx + w * 0.2, wallH + roofH * 0.78, cz - d * 0.12);
  hutGroup.add(chimney);
  registerSolidTarget(chimney);
  const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.68), chimneyMat);
  chimneyCap.position.set(cx + w * 0.2, wallH + roofH * 0.78 + 0.64, cz - d * 0.12);
  hutGroup.add(chimneyCap);

  const isBlueTrim = (styleIdx === 1 || styleIdx === 3);
  const hasFloral = (styleIdx === 0 || styleIdx === 3);
  const hasWattleYard = (styleIdx === 2 || styleIdx === 3);
  const trimMat = isBlueTrim
    ? new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.72 })
    : frameMat;
  const stoneFoundationMat = new THREE.MeshStandardMaterial({ map: texStonePlinth, roughness: 0.92 });

  // Cobblestone foundation plinth around the hut
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, 0.36, d + 0.28), stoneFoundationMat);
  plinth.position.set(cx, 0.18, cz);
  plinth.receiveShadow = true;
  hutGroup.add(plinth);
  registerSolidTarget(plinth);

  // Wooden porch canopy, posts & steps in front of the door
  const porchZ = doorSide === 'front' ? (frontZ + 0.58) : (backZ - 0.58);
  const porchStep1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.16, 0.9), stoneFoundationMat);
  porchStep1.position.set(cx, 0.08, porchZ);
  hutGroup.add(porchStep1);
  const porchStep2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 0.58), frameMat);
  porchStep2.position.set(cx, 0.24, doorSide === 'front' ? (frontZ + 0.34) : (backZ - 0.34));
  hutGroup.add(porchStep2);

  for (const pxOff of [-0.74, 0.74]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.28, 0.15), frameMat);
    post.position.set(cx + pxOff, 1.15, doorSide === 'front' ? (frontZ + 0.75) : (backZ - 0.75));
    hutGroup.add(post);
    registerSolidTarget(post);
  }
  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.18, 1.12), roofMat);
  porchRoof.position.set(cx, 2.34, doorSide === 'front' ? (frontZ + 0.5) : (backZ - 0.5));
  porchRoof.rotation.x = doorSide === 'front' ? 0.24 : -0.24;
  hutGroup.add(porchRoof);
  registerSolidTarget(porchRoof);

  // Wooden bench beside the porch
  const frontBench = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.09, 0.4), frameMat);
  frontBench.position.set(cx + w * 0.28, 0.48, doorSide === 'front' ? (frontZ + 0.38) : (backZ - 0.38));
  hutGroup.add(frontBench);
  for (const blx of [-0.54, 0.54]) {
    const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.46, 0.34), frameMat);
    bLeg.position.set(cx + w * 0.28 + blx, 0.23, doorSide === 'front' ? (frontZ + 0.38) : (backZ - 0.38));
    hutGroup.add(bLeg);
  }

  // Oak barrel (діжка) beside the bench for styles 1 & 2
  if (styleIdx === 1 || styleIdx === 2) {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.68, 12), frameMat);
    barrel.position.set(cx - w * 0.42, 0.34, doorSide === 'front' ? (frontZ + 0.42) : (backZ - 0.42));
    hutGroup.add(barrel);
  }

  // Windows with cross muntins & shutters (oak wood or cobalt blue)
  for (const sideX of [-1, 1]) {
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.98, 1.08), trimMat);
    winFrame.position.set(cx + sideX * (w / 2), 1.65, cz);
    hutGroup.add(winFrame);
    const winPane = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.8, 0.88), glassMat);
    winPane.position.set(cx + sideX * (w / 2), 1.65, cz);
    hutGroup.add(winPane);
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.8, 0.05), trimMat);
    vBar.position.set(cx + sideX * (w / 2), 1.65, cz);
    hutGroup.add(vBar);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.88), trimMat);
    hBar.position.set(cx + sideX * (w / 2), 1.65, cz);
    hutGroup.add(hBar);

    for (const shZ of [-0.7, 0.7]) {
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.98, 0.34), trimMat);
      shutter.position.set(cx + sideX * (w / 2 + 0.14), 1.65, cz + shZ);
      hutGroup.add(shutter);
    }
  }

  // Front/Back wall window next to door
  const frontWinX = cx - w * 0.28;
  const frontWinZ = doorSide === 'front' ? frontZ : backZ;
  const fWinFrame = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.94, 0.32), trimMat);
  fWinFrame.position.set(frontWinX, 1.65, frontWinZ);
  hutGroup.add(fWinFrame);
  const fWinPane = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.78, 0.34), glassMat);
  fWinPane.position.set(frontWinX, 1.65, frontWinZ);
  hutGroup.add(fWinPane);
  const fvBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.78, 0.36), trimMat);
  fvBar.position.set(frontWinX, 1.65, frontWinZ);
  hutGroup.add(fvBar);
  const fhBar = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.36), trimMat);
  fhBar.position.set(frontWinX, 1.65, frontWinZ);
  hutGroup.add(fhBar);
  for (const shX of [-0.64, 0.64]) {
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.94, 0.08), trimMat);
    shutter.position.set(frontWinX + shX, 1.65, frontWinZ + (doorSide === 'front' ? 0.14 : -0.14));
    hutGroup.add(shutter);
  }

  // Petrykivka floral wall ornaments for styles 0 & 3
  if (hasFloral) {
    const floralMat = new THREE.MeshBasicMaterial({
      map: isBlueTrim ? texFloralBlue : texFloralRed,
      transparent: true,
      alphaTest: 0.2,
      side: THREE.DoubleSide
    });
    const outOff = doorSide === 'front' ? (frontZ + 0.16) : (backZ - 0.16);
    for (const fx of [cx - 1.05, cx + 1.05, cx + w * 0.42]) {
      const mural = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.45), floralMat);
      mural.position.set(fx, 1.55, outOff);
      hutGroup.add(mural);
    }
    for (const sideX of [-1, 1]) {
      for (const fz of [cz - 1.15, cz + 1.15]) {
        const sMural = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.45), floralMat);
        sMural.rotation.y = Math.PI / 2;
        sMural.position.set(cx + sideX * (w / 2 + 0.16), 1.55, fz);
        hutGroup.add(sMural);
      }
    }
  }

  // Wattle fence (тин), sunflowers & stacked firewood for styles 2 & 3
  if (hasWattleYard) {
    const wattleMat = new THREE.MeshStandardMaterial({ color: 0x78552b, roughness: 0.92 });
    const fz = doorSide === 'front' ? (frontZ + 1.15) : (backZ - 1.15);
    for (let r = 0; r < 4; r++) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.07, 0.07), wattleMat);
      rail.position.set(cx - w * 0.28, 0.25 + r * 0.22, fz);
      hutGroup.add(rail);
    }
    for (let p = 0; p < 5; p++) {
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.05, 6), wattleMat);
      stake.position.set(cx - w * 0.28 - 1.1 + p * 0.55, 0.52, fz);
      hutGroup.add(stake);
    }

    // Sunflowers behind the wattle fence
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x2f6f28, roughness: 0.85 });
    const petalMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 });
    const seedMat = new THREE.MeshStandardMaterial({ color: 0x422006, roughness: 0.9 });
    for (const sfOff of [-0.85, -0.55]) {
      const sfx = cx - w * 0.28 + sfOff;
      const sfz = fz + (doorSide === 'front' ? -0.18 : 0.18);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.55, 6), stemMat);
      stem.position.set(sfx, 0.78, sfz);
      hutGroup.add(stem);
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 12), petalMat);
      head.rotation.x = Math.PI / 2;
      head.position.set(sfx, 1.52, sfz);
      hutGroup.add(head);
      const center = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 10), seedMat);
      center.rotation.x = Math.PI / 2;
      center.position.set(sfx, 1.52, sfz + (doorSide === 'front' ? 0.01 : -0.01));
      hutGroup.add(center);
    }

    // Stacked firewood logs next to the porch
    for (let lr = 0; lr < 3; lr++) {
      for (let lc = 0; lc < 4 - lr; lc++) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.48, 7), frameMat);
        log.rotation.x = Math.PI / 2;
        log.position.set(cx + w * 0.32 + lc * 0.16 + lr * 0.08, 0.42 + lr * 0.14, doorSide === 'front' ? (frontZ + 0.3) : (backZ - 0.3));
        hutGroup.add(log);
      }
    }
  }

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


  // Attach newly added hut illustrations (input_file_10..13) as yard facade billboards alongside huts
  const newHutSpriteNames = [
    'sprite_new_hut_0.png',
    'sprite_new_hut_1.png',
    'sprite_new_hut_grid_0.png',
    'sprite_new_hut_grid_1.png',
    'sprite_new_hut_grid_2.png',
    'sprite_new_hut_grid_3.png',
    'sprite_new_hut_2.png'
  ];
  const chosenNewHutSprite = newHutSpriteNames[styleIdx % newHutSpriteNames.length];
  const newHutTex = getSpriteTex(chosenNewHutSprite);
  const newHutCard = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 4.5),
    new THREE.MeshBasicMaterial({
      map: newHutTex,
      transparent: true,
      alphaTest: 0.2,
      side: THREE.DoubleSide
    })
  );
  const cardSide = (styleIdx % 2 === 0) ? 1 : -1;
  newHutCard.position.set(cx + cardSide * (w * 0.5 + 3.4), 2.25, cz);
  newHutCard.frustumCulled = false;
  hutGroup.add(newHutCard);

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
    new THREE.PlaneGeometry(96, 96),
    new THREE.MeshStandardMaterial({ map: texGround, roughness: 0.94 })
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  worldGroup.add(groundMesh);
  registerSolidTarget(groundMesh);

  const fenceMat = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.85 });
  const halfArena = 40;
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(82, 2.8, 0.8), fenceMat);
  northWall.position.set(0, 1.4, -halfArena);
  worldGroup.add(northWall); registerSolidTarget(northWall);
  const southWall = northWall.clone(); southWall.position.z = halfArena; worldGroup.add(southWall); registerSolidTarget(southWall);
  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.8, 82), fenceMat);
  westWall.position.set(-halfArena, 1.4, 0); worldGroup.add(westWall); registerSolidTarget(westWall);
  const eastWall = westWall.clone(); eastWall.position.x = halfArena; worldGroup.add(eastWall); registerSolidTarget(eastWall);

  colliders.push(
    { minX: -41, maxX: 41, minZ: -41, maxZ: -39.5, height: 4 },
    { minX: -41, maxX: 41, minZ: 39.5, maxZ: 41, height: 4 },
    { minX: -41, maxX: -39.5, minZ: -41, maxZ: 41, height: 4 },
    { minX: 39.5, maxX: 41, minZ: -41, maxZ: 41, height: 4 }
  );

  const hutLayouts = [
    [-9.5, -12.5, 6.2, 5.0, 'front', true, 0],
    [10.0, -12.0, 6.4, 5.2, 'front', true, 1],
    [-11.0, 4.5, 6.0, 5.0, 'back', true, 2],
    [11.5, 5.0, 6.4, 5.2, 'back', true, 3],
    [-23.0, -18.0, 6.6, 5.4, 'front', true, 1],
    [23.0, -17.0, 6.6, 5.4, 'front', true, 0],
    [-22.0, 19.0, 6.4, 5.2, 'back', true, 3],
    [22.5, 19.5, 6.6, 5.4, 'back', true, 2]
  ];
  for (const [hx, hz, hw, hd, dSide, hasLad, stIdx] of hutLayouts) {
    createEnterableHut(hx, hz, hw, hd, dSide, hasLad, stIdx);
  }

  addUkrainianVillageDetails();

  const safeRoadSpawns = [
    { x: 0, z: 24, yaw: 0 },
    { x: 0, z: -26, yaw: Math.PI },
    { x: -24, z: 0, yaw: -Math.PI / 2 },
    { x: 24, z: 0, yaw: Math.PI / 2 },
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

  const enemyConfigs = [
    { x: -3.5, z: -6.5, hp: 90, speed: 3.1, dmg: 7, frames: ['sprite_pig_run_0.png','sprite_pig_run_1.png','sprite_pig_run_2.png','sprite_pig_run_3.png','sprite_pig_run_4.png','sprite_pig_run_5.png'] },
    { x: 4.5, z: -8.0, hp: 85, speed: 2.9, dmg: 7, frames: ['sprite_raider_gun_run_0.png','sprite_raider_gun_run_1.png','sprite_raider_gun_run_2.png','sprite_raider_gun_run_3.png','sprite_raider_gun_run_4.png','sprite_raider_gun_run_5.png'] },
    { x: -5.0, z: 12.0, hp: 80, speed: 3.3, dmg: 6, frames: ['sprite_ghoul_run_0.png','sprite_ghoul_run_1.png','sprite_ghoul_run_2.png','sprite_ghoul_run_3.png','sprite_ghoul_run_4.png','sprite_ghoul_run_5.png'] },
    { x: 16.0, z: -4.0, hp: 95, speed: 3.0, dmg: 8, frames: ['sprite_pig_run_0.png','sprite_pig_run_1.png','sprite_pig_run_2.png','sprite_pig_run_3.png','sprite_pig_run_4.png','sprite_pig_run_5.png'] },
    { x: -17.0, z: -6.0, hp: 90, speed: 2.9, dmg: 7, frames: ['sprite_raider_gun_run_0.png','sprite_raider_gun_run_1.png','sprite_raider_gun_run_2.png','sprite_raider_gun_run_3.png','sprite_raider_gun_run_4.png','sprite_raider_gun_run_5.png'] },
    { x: 16.5, z: 13.0, hp: 85, speed: 3.2, dmg: 7, frames: ['sprite_ghoul_run_0.png','sprite_ghoul_run_1.png','sprite_ghoul_run_2.png','sprite_ghoul_run_3.png','sprite_ghoul_run_4.png','sprite_ghoul_run_5.png'] },
    { x: -16.0, z: 12.5, hp: 95, speed: 3.1, dmg: 8, frames: ['sprite_pig_run_0.png','sprite_pig_run_1.png','sprite_pig_run_2.png','sprite_pig_run_3.png','sprite_pig_run_4.png','sprite_pig_run_5.png'] },
    { x: 0.0, z: -19.0, hp: 145, speed: 3.4, dmg: 9, frames: ['sprite_putin_run_0.png','sprite_putin_run_1.png','sprite_putin_run_2.png','sprite_putin_run_3.png','sprite_putin_run_4.png','sprite_putin_run_5.png'] },
    { x: 26.0, z: 10.0, hp: 90, speed: 3.0, dmg: 7, frames: ['sprite_raider_gun_run_0.png','sprite_raider_gun_run_1.png','sprite_raider_gun_run_2.png','sprite_raider_gun_run_3.png','sprite_raider_gun_run_4.png','sprite_raider_gun_run_5.png'] },
    { x: -26.0, z: -10.0, hp: 90, speed: 3.1, dmg: 7, frames: ['sprite_ghoul_run_0.png','sprite_ghoul_run_1.png','sprite_ghoul_run_2.png','sprite_ghoul_run_3.png','sprite_ghoul_run_4.png','sprite_ghoul_run_5.png'] }
  ];

  for (const cfg of enemyConfigs) {
    if (Math.hypot(cfg.x - player.x, cfg.z - player.z) < 6.5) continue;
    const frameTexs = cfg.frames.map(f => getSpriteTex(f));
    const mat = new THREE.MeshBasicMaterial({
      map: frameTexs[0],
      transparent: true,
      alphaTest: 0.25,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.25), mat);
    mesh.position.set(cfg.x, 1.12, cfg.z);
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
      animTimer: Math.random() * 6
    });
  }

  const pickupList = [
    { type: 'heart', x: -9.5, z: -12.5 },
    { type: 'ammo', x: 10.0, z: -12.0 },
    { type: 'clock', x: -11.0, z: 4.5 },
    { type: 'heart', x: 11.5, z: 5.0 },
    { type: 'heart', x: -3.0, z: 4.0 },
    { type: 'ammo', x: 3.5, z: 6.5 },
    { type: 'clock', x: 0.0, z: -9.5 },
    { type: 'ammo', x: 15.0, z: 16.0 }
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
    [-2.5, -10.5], [5.5, -2.5], [-6.5, 3.0], [11.0, 11.0], [-14.5, 11.0], [18.5, -9.0]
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
    [0.0, 12.0], [18.0, 0.0], [-18.0, 0.0]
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
    [3.5, -13.5], [-13.5, 14.0]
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
      alphaTest: 0.25,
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
      lastTex: allyTiedTex
    });
  }

  const emberCount = 180;
  const emberPos = new Float32Array(emberCount * 3);
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = (Math.random() - 0.5) * 76;
    emberPos[i * 3 + 1] = 0.4 + Math.random() * 9.5;
    emberPos[i * 3 + 2] = (Math.random() - 0.5) * 76;
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  emberPoints = new THREE.Points(
    emberGeo,
    new THREE.PointsMaterial({ color: 0xfbbf24, size: 0.16, transparent: true, opacity: 0.8 })
  );
  worldGroup.add(emberPoints);

  updateHUD();
  showBanner(`${era.name} (${currentDiff.label}) — Вороги стріляють зблизька. Використовуй [E] для дверей та драбин!`, 3400);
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

// Abundant arterial & wound blood splash on hit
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
  warCryCooldown = 5.0;
  playSfx('boom');

  let count = 0;
  for (const e of enemies) {
    if (!e.alive) continue;
    const dx = e.x - player.x;
    const dz = e.z - player.z;
    const d = Math.hypot(dx, dz);
    if (d <= 7.5 && d > 0.1) {
      count++;
      e.stunTimer = 2.6;
      e.hp -= 22;
      e.hitFlash = 0.25;
      e.x += (dx / d) * 2.2;
      e.z += (dz / d) * 2.2;
      e.mesh.position.set(e.x, 1.12, e.z);
      if (e.hp <= 0) {
        e.alive = false;
        e.mesh.visible = false;
        score += 100;
        spawnDeathMarker3D(e.x, e.z, e.frameTexs[0]);
      }
    }
  }
  showBanner(`🔱 КОЗАЦЬКИЙ БОЙОВИЙ КЛИЧ! Відкинуто й оглушено ворогів: ${count}`, 2000);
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

function canStandAt(nx, nz, footY) {
  const r = player.radius;
  for (const c of colliders) {
    if (footY < c.height - 0.15) {
      if (nx + r > c.minX && nx - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) {
        return false;
      }
    }
  }
  return true;
}

function renderMinimap3D() {
  const W = miniCanvas.width, H = miniCanvas.height;
  miniCtx.clearRect(0, 0, W, H);
  miniCtx.fillStyle = 'rgba(20, 14, 9, 0.85)';
  miniCtx.fillRect(0, 0, W, H);

  const toMapX = (wx) => ((wx + 42) / 84) * W;
  const toMapY = (wz) => ((wz + 42) / 84) * H;

  miniCtx.fillStyle = '#d6c7b2';
  for (const h of huts) {
    miniCtx.fillRect(toMapX(h.cx - h.w / 2), toMapY(h.cz - h.d / 2), (h.w / 84) * W, (h.d / 84) * H);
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

  for (const child of worldGroup.children) {
    if (child && child.children) {
      for (const sub of child.children) {
        if (sub.geometry && sub.geometry.type === 'PlaneGeometry' && sub.geometry.parameters && sub.geometry.parameters.width === 5.6) {
          sub.lookAt(camera.position.x, sub.position.y, camera.position.z);
        }
      }
    }
  }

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
          const nx = e.x + (dx / dist) * step;
          const nz = e.z + (dz / dist) * step;
          let blocked = false;
          for (const c of colliders) {
            if (c.height > 0.5 && nx + 0.45 > c.minX && nx - 0.45 < c.maxX && nz + 0.45 > c.minZ && nz - 0.45 < c.maxZ) {
              blocked = true; break;
            }
          }
          if (!blocked) {
            e.x = nx;
            e.z = nz;
            e.mesh.position.set(e.x, 1.12, e.z);
          }

          e.animTimer += dt * 10 * timeScale;
          const fIdx = Math.floor(e.animTimer) % e.frameTexs.length;
          if (fIdx !== e.currentFrameIdx) {
            e.currentFrameIdx = fIdx;
            e.mesh.material.map = e.frameTexs[fIdx];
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

    for (const ally of tiedAllies) {
      ally.spriteMesh.lookAt(camera.position.x, ally.spriteMesh.position.y, camera.position.z);
      if (!ally.freed) continue;
      if (ally.cooldown > 0) ally.cooldown = Math.max(0, ally.cooldown - dt);
      if (ally.attackAnimTimer > 0) ally.attackAnimTimer = Math.max(0, ally.attackAnimTimer - dt);
      if (ally.facingDir === undefined) ally.facingDir = 1;

      let nearest = null, bestD = Infinity;
      for (const e of enemies) {
        if (!e.alive) continue;
        const d = Math.hypot(e.x - ally.x, e.z - ally.z);
        if (d < bestD) { bestD = d; nearest = e; }
      }

      let desiredTex = ally.walkTexs[0];
      if (nearest) {
        const dx = nearest.x - ally.x;
        const dz = nearest.z - ally.z;
        const sideDot = dx * camRightVec.x + dz * camRightVec.z;
        if (Math.abs(sideDot) > 0.08) {
          ally.facingDir = sideDot >= 0 ? 1 : -1;
        }

        if (bestD > 2.2) {
          const stepX = (dx / bestD) * 4.8 * dt;
          const stepZ = (dz / bestD) * 4.8 * dt;
          const nextX = ally.x + stepX;
          const nextZ = ally.z + stepZ;
          if (canStandAt(nextX, ally.z, 0)) ally.x = nextX;
          if (canStandAt(ally.x, nextZ, 0)) ally.z = nextZ;
          ally.group.position.set(ally.x, 0, ally.z);
          ally.animTimer += dt * 11;
          const wIdx = Math.floor(ally.animTimer) % ally.walkTexs.length;
          desiredTex = ally.walkTexs[wIdx];
        }
        if (bestD <= 2.8 && ally.cooldown <= 0) {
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
        if (pos[i] > 38) pos[i] = -38;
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
