// ============================================================================
// KOZAK STRIKE 3D (Three.js Edition)
// Справжнє 3D українське село в променях золотого заходу сонця (по референсу)
// Збережено всі фірмові механіки та анімовані спрайти ворогів!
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
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 180);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// UI Elements
const hud = document.getElementById('hud');
const menuOverlay = document.getElementById('menu-overlay');
const endOverlay = document.getElementById('end-overlay');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const eraNameEl = document.getElementById('era-name');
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
const bannerMsgEl = document.getElementById('banner-msg');
const bloodFlashEl = document.getElementById('blood-flash');
const damageFlashEl = document.getElementById('damage-flash');
const miniCanvas = document.getElementById('minimap');
const miniCtx = miniCanvas.getContext('2d');

// === Procedural PBR-style Canvas Textures (Whitewash Plaster, Straw Thatch, Dirt Road, Wood) ===
function makePlasterTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#ece3d3';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    g.fillStyle = Math.random() > 0.5 ? 'rgba(180,155,120,0.14)' : 'rgba(255,250,240,0.18)';
    g.fillRect(x, y, 2 + Math.random() * 5, 2 + Math.random() * 5);
  }
  // Exposed clay/brick patches like the reference image
  g.fillStyle = '#8b5a36';
  g.beginPath(); g.ellipse(48, 190, 24, 16, 0.2, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(210, 145, 18, 28, -0.3, 0, Math.PI * 2); g.fill();
  // Darkened mud base along bottom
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
    const x = Math.random() * 256;
    const y = Math.random() * 256;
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
  // Subtle wheel ruts, stones, and dry straw bits (matching reference village road)
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * 512, y = Math.random() * 512;
    const r = Math.random();
    if (r < 0.45) g.fillStyle = 'rgba(84, 59, 32, 0.35)';
    else if (r < 0.85) g.fillStyle = 'rgba(130, 98, 56, 0.25)';
    else g.fillStyle = 'rgba(196, 158, 78, 0.32)'; // scattered straw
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

const texPlaster = makePlasterTexture();
const texThatch = makeThatchTexture();
const texGround = makeGroundTexture();
const texWood = makeWoodTexture();

// === WebAudio Sound Effects ===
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

// === Eras Configuration ===
const ERAS = [
  {
    name: "I. ЗАПОРІЗЬКА СІЧ (1650)",
    skyColor: 0xd99b52,
    fogColor: 0xc98842,
    sunColor: 0xffd28a,
    ambientColor: 0x6b4c30,
    pistolName: "КРЕМІННИЙ ПІСТОЛЬ",
    saberName: "КОЗАЦЬКА ШАБЛЯ"
  },
  {
    name: "II. УКРАЇНСЬКЕ СЕЛО (1918)",
    skyColor: 0xc87d4b,
    fogColor: 0xb56d3e,
    sunColor: 0xffc478,
    ambientColor: 0x5c422c,
    pistolName: "МАУЗЕР СІЧОВИКА",
    saberName: "ШАШКА УНР"
  },
  {
    name: "III. СУЧАСНИЙ ФРОНТ (2026)",
    skyColor: 0x5a6b7c,
    fogColor: 0x475569,
    sunColor: 0xfde68a,
    ambientColor: 0x334155,
    pistolName: "ФОРТ-21 ТАКТИЧНИЙ",
    saberName: "КЛИНОК ЗСУ"
  }
];

let currentEraIdx = 0;
let gameState = 'menu'; // 'menu' | 'playing' | 'victory' | 'gameover'
let score = 0;

// === Player State ===
const player = {
  x: 0,
  y: 1.72,
  z: 0,
  vy: 0,
  yaw: 0,
  pitch: 0,
  radius: 0.55,
  speed: 7.2,
  hp: 100,
  maxHp: 100,
  weapon: 'pistol', // 'pistol' | 'saber'
  ammo: 10,
  maxAmmo: 10,
  reloading: false,
  reloadTimer: 0,
  attackCooldown: 0,
  recoil: 0,
  bobPhase: 0,
  onRoof: false,
  roofY: 3.55,
  dashTimer: 0,
  dashCooldown: 0,
  invulnTimer: 0
};

// === World Collections ===
let worldGroup = new THREE.Group();
scene.add(worldGroup);

let colliders = [];     // { minX, maxX, minZ, maxZ, height, isHutRoof }
let huts = [];          // { cx, cz, w, d, wallH, roofH, ladderPos }
let enemies = [];       // { mesh, x, z, hp, maxHp, speed, damage, attackTimer, stunTimer, hitFlash, animFrames, animTimer }
let pickups = [];       // { mesh, type, x, z, collected, phase }
let barrels = [];       // { mesh, x, z, exploded, blastMesh, blastTimer }
let trampolines = [];   // { mesh, x, z, anim }
let tiedAllies = [];    // { group, postMesh, spriteMesh, x, z, freed, cooldown }
let bloodParticles = []; // { mesh, vx, vy, vz, life }
let smokeParticles = []; // { mesh, vx, vy, vz, life }
let deathMarkers = [];   // { group, eyeLeft, eyeRight, phase, isPoop }
let emberPoints = null;

let slowMoTimer = 0;
let warCryCooldown = 0;
let warCryRing = null;

// === Texture Loader Cache ===
const texLoader = new THREE.TextureLoader();
const loadedTextures = {};
function getSpriteTex(filename) {
  if (!loadedTextures[filename]) {
    const t = texLoader.load(filename);
    t.colorSpace = THREE.SRGBColorSpace;
    loadedTextures[filename] = t;
  }
  return loadedTextures[filename];
}

// === Build 3D First-Person Flintlock Pistol & Cossack Saber Viewmodel ===
const viewmodelGroup = new THREE.Group();
camera.add(viewmodelGroup);
scene.add(camera);

// Ornate wooden & brass flintlock pistol (inspired by the reference image!)
const pistolGroup = new THREE.Group();
const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3317, roughness: 0.55, metalness: 0.1 });
const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.28, metalness: 0.85 });
const steelMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.35, metalness: 0.8 });
const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.85 });
const redTrimMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 });
const skinMat = new THREE.MeshStandardMaterial({ color: 0xd99b72, roughness: 0.65 });

// Pistol barrel
const barrelMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.44, 12), steelMat);
barrelMesh.rotation.x = Math.PI / 2;
barrelMesh.position.set(0.18, -0.17, -0.45);
pistolGroup.add(barrelMesh);

// Brass muzzle & ornate inlays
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

// Two-handed Cossack sleeves & hands holding the flintlock (matching reference!)
const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.36, 10), sleeveMat);
rightSleeve.rotation.x = Math.PI / 2.4;
rightSleeve.position.set(0.26, -0.38, -0.12);
pistolGroup.add(rightSleeve);

const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.072, 0.38, 10), sleeveMat);
leftSleeve.rotation.set(Math.PI / 2.6, 0, -0.45);
leftSleeve.position.set(-0.04, -0.36, -0.18);
pistolGroup.add(leftSleeve);

const leftCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 10), redTrimMat);
leftCuff.rotation.set(Math.PI / 2.6, 0, -0.45);
leftCuff.position.set(0.03, -0.30, -0.26);
pistolGroup.add(leftCuff);

const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), skinMat);
rightHand.position.set(0.19, -0.26, -0.24);
pistolGroup.add(rightHand);

const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), skinMat);
leftHand.position.set(0.13, -0.25, -0.34);
pistolGroup.add(leftHand);

// Muzzle flash light
const muzzleFlashMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.08, 8, 8),
  new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0 })
);
muzzleFlashMesh.position.set(0.18, -0.17, -0.72);
pistolGroup.add(muzzleFlashMesh);

viewmodelGroup.add(pistolGroup);

// 3D Cossack Saber Viewmodel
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

// === Build Detailed 3D Ukrainian Village Hut (Whitewashed Walls, Windows, Door, Thatched Roof, Ladder) ===
function createUkrainianHut(cx, cz, w, d, addLadder = true) {
  const hutGroup = new THREE.Group();
  const wallH = 3.1;
  const roofH = 2.15;

  // Whitewashed plaster walls
  const wallMat = new THREE.MeshStandardMaterial({ map: texPlaster, roughness: 0.88 });
  const wallMesh = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), wallMat);
  wallMesh.position.set(cx, wallH / 2, cz);
  wallMesh.castShadow = true;
  wallMesh.receiveShadow = true;
  hutGroup.add(wallMesh);

  // Hip-style Straw Thatched Roof (4-sided pyramid overhanging the walls like reference!)
  const roofMat = new THREE.MeshStandardMaterial({ map: texThatch, roughness: 0.95 });
  const roofRadius = Math.max(w, d) * 0.78;
  const roofGeo = new THREE.ConeGeometry(roofRadius, roofH, 4);
  roofGeo.rotateY(Math.PI / 4);
  const roofMesh = new THREE.Mesh(roofGeo, roofMat);
  roofMesh.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  roofMesh.position.set(cx, wallH + roofH / 2 - 0.12, cz);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  hutGroup.add(roofMesh);

  // Brick/plaster chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 0.55), wallMat);
  chimney.position.set(cx + w * 0.22, wallH + roofH * 0.72, cz - d * 0.15);
  chimney.castShadow = true;
  hutGroup.add(chimney);

  // Wooden Windows with warm interior glow on front & back faces
  const frameMat = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.8 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0x92400e, emissiveIntensity: 0.45 });

  for (const side of [-1, 1]) {
    for (const wx of [-w * 0.24, w * 0.24]) {
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.14), frameMat);
      winFrame.position.set(cx + wx, 1.65, cz + side * (d / 2 + 0.02));
      hutGroup.add(winFrame);

      const winPane = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 0.16), glassMat);
      winPane.position.set(cx + wx, 1.65, cz + side * (d / 2 + 0.025));
      hutGroup.add(winPane);
    }
  }

  // Wooden Door on side face
  const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.05, 1.05), frameMat);
  doorMesh.position.set(cx + w / 2 + 0.02, 1.02, cz);
  hutGroup.add(doorMesh);

  // Wooden Wattle Fence ("тин") beside the hut
  const fencePosts = 6;
  for (let i = 0; i < fencePosts; i++) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.15, 6), frameMat);
    post.position.set(cx - w / 2 - 0.5 - i * 0.55, 0.57, cz + d / 2 - 0.2);
    post.castShadow = true;
    hutGroup.add(post);
  }
  const rail1 = new THREE.Mesh(new THREE.BoxGeometry(fencePosts * 0.55, 0.08, 0.06), frameMat);
  rail1.position.set(cx - w / 2 - 0.5 - (fencePosts * 0.55) / 2, 0.45, cz + d / 2 - 0.2);
  hutGroup.add(rail1);
  const rail2 = rail1.clone();
  rail2.position.y = 0.82;
  hutGroup.add(rail2);

  // Ladder attached cleanly to the hut wall so player can climb onto the thatch roof!
  let ladderPos = null;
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

  worldGroup.add(hutGroup);

  // Register solid wall collider (player can still climb on top when player.y >= wallH)
  colliders.push({
    minX: cx - w / 2 - 0.15,
    maxX: cx + w / 2 + 0.15,
    minZ: cz - d / 2 - 0.15,
    maxZ: cz + d / 2 + 0.15,
    height: wallH,
    isHut: true
  });

  huts.push({ cx, cz, w, d, wallH, roofH, ladderPos });
}

// === Village Props from Reference Image (Carts, Haystacks, Firewood, Clay Stove) ===
function addVillageProps() {
  const woodMatProp = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.85 });
  const hayMat = new THREE.MeshStandardMaterial({ map: texThatch, roughness: 0.95 });
  const clayMat = new THREE.MeshStandardMaterial({ map: texPlaster, roughness: 0.9 });

  // Haystacks ("копиці сіна")
  const haystackCoords = [
    [-11, -6], [13, 8], [-16, 15], [17, -14], [4, 19]
  ];
  for (const [hx, hz] of haystackCoords) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 1.3, 14), hayMat);
    base.position.set(hx, 0.65, hz);
    base.castShadow = true;
    worldGroup.add(base);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.48, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), hayMat);
    dome.position.set(hx, 1.25, hz);
    dome.castShadow = true;
    worldGroup.add(dome);
    colliders.push({ minX: hx - 1.35, maxX: hx + 1.35, minZ: hz - 1.35, maxZ: hz + 1.35, height: 2.2 });
  }

  // Wooden Carts ("вози")
  const cartCoords = [
    [6.5, -5.5], [-7.5, 9.5], [12.5, -16.5]
  ];
  for (const [cx, cz] of cartCoords) {
    const cart = new THREE.Group();
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.45, 1.25), woodMatProp);
    bed.position.set(0, 0.72, 0);
    bed.castShadow = true;
    cart.add(bed);

    const wheelGeo = new THREE.TorusGeometry(0.45, 0.06, 8, 16);
    for (const wx of [-0.75, 0.75]) {
      for (const wz of [-0.68, 0.68]) {
        const w = new THREE.Mesh(wheelGeo, woodMatProp);
        w.position.set(wx, 0.45, wz);
        cart.add(w);
      }
    }
    cart.position.set(cx, 0, cz);
    cart.rotation.y = 0.25;
    worldGroup.add(cart);
    colliders.push({ minX: cx - 1.2, maxX: cx + 1.2, minZ: cz - 0.8, maxZ: cz + 0.8, height: 1.1 });
  }

  // Outdoor Clay Stove ("піч біля хати" as on the left in reference image)
  const stove = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.65, 1.35), clayMat);
  body.position.set(0, 0.82, 0);
  body.castShadow = true;
  stove.add(body);
  const firebox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.5, 12, 1, false, 0, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0xf97316 })
  );
  firebox.rotation.z = Math.PI / 2;
  firebox.rotation.y = Math.PI / 2;
  firebox.position.set(0.65, 0.75, 0);
  stove.add(firebox);
  stove.position.set(-5.2, 0, -9.2);
  worldGroup.add(stove);
  colliders.push({ minX: -6.0, maxX: -4.4, minZ: -10.0, maxZ: -8.4, height: 1.7 });
}

// === Build Complete 3D Level for Current Era ===
function buildLevel3D(eraIdx) {
  // Clear previous level objects
  while (worldGroup.children.length > 0) {
    worldGroup.remove(worldGroup.children[0]);
  }
  colliders = [];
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
  scene.fog = new THREE.FogExp2(era.fogColor, 0.0165);

  // Golden-hour warm directional sunlight + hemisphere sky/ground bounce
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

  // Glowing sunset disc in the sky
  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(5.5, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xffe49e, fog: false })
  );
  sunDisc.position.set(55, 24, -68);
  worldGroup.add(sunDisc);

  // Village Ground Plane
  const groundMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(96, 96),
    new THREE.MeshStandardMaterial({ map: texGround, roughness: 0.94 })
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  worldGroup.add(groundMesh);

  // Perimeter Palisade / Wooden Village Fence (keeps player inside 84x84 arena)
  const fenceMat = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.85 });
  const halfArena = 40;
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(82, 2.8, 0.8), fenceMat);
  northWall.position.set(0, 1.4, -halfArena);
  worldGroup.add(northWall);
  const southWall = northWall.clone(); southWall.position.z = halfArena; worldGroup.add(southWall);
  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.8, 82), fenceMat);
  westWall.position.set(-halfArena, 1.4, 0); worldGroup.add(westWall);
  const eastWall = westWall.clone(); eastWall.position.x = halfArena; worldGroup.add(eastWall);

  colliders.push(
    { minX: -41, maxX: 41, minZ: -41, maxZ: -39.5, height: 4 },
    { minX: -41, maxX: 41, minZ: 39.5, maxZ: 41, height: 4 },
    { minX: -41, maxX: -39.5, minZ: -41, maxZ: 41, height: 4 },
    { minX: 39.5, maxX: 41, minZ: -41, maxZ: 41, height: 4 }
  );

  // Place 8 Ukrainian Village Huts with thatched roofs, windows, and ladders!
  const hutLayouts = [
    [-9.5, -12.0, 6.2, 4.8, true],
    [10.0, -11.5, 6.4, 5.0, true],
    [-11.0, 4.5, 6.0, 4.8, true],
    [11.5, 5.0, 6.4, 5.0, true],
    [-23.0, -18.0, 6.6, 5.2, true],
    [23.0, -17.0, 6.6, 5.2, true],
    [-22.0, 19.0, 6.4, 5.0, true],
    [22.5, 19.5, 6.6, 5.2, true]
  ];
  for (const [hx, hz, hw, hd, hasLad] of hutLayouts) {
    createUkrainianHut(hx, hz, hw, hd, hasLad);
  }

  addVillageProps();

  // Random Safe Spawn along the open village road!
  const safeRoadSpawns = [
    { x: 0, z: 24, yaw: 0 },
    { x: 0, z: -26, yaw: Math.PI },
    { x: -24, z: 0, yaw: -Math.PI / 2 },
    { x: 24, z: 0, yaw: Math.PI / 2 },
    { x: 0, z: 0, yaw: 0 }
  ];
  const chosenSpawn = safeRoadSpawns[Math.floor(Math.random() * safeRoadSpawns.length)];
  player.x = chosenSpawn.x;
  player.y = 1.72;
  player.z = chosenSpawn.z;
  player.vy = 0;
  player.yaw = chosenSpawn.yaw;
  player.pitch = 0;
  player.onRoof = false;
  player.ammo = player.maxAmmo;
  player.reloading = false;

  // Spawn Animated 3D Billboard Enemies (using our extracted 6-frame walk sprite sheets!)
  const enemyConfigs = [
    { x: -3.5, z: -6.0, hp: 90, speed: 3.1, dmg: 7, frames: ['sprite_pig_run_0.png','sprite_pig_run_1.png','sprite_pig_run_2.png','sprite_pig_run_3.png','sprite_pig_run_4.png','sprite_pig_run_5.png'] },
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
    const mat = new THREE.MeshBasicMaterial({
      map: getSpriteTex(cfg.frames[0]),
      transparent: true,
      alphaTest: 0.35,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.25), mat);
    mesh.position.set(cfg.x, 1.12, cfg.z);
    worldGroup.add(mesh);

    enemies.push({
      mesh,
      x: cfg.x,
      z: cfg.z,
      hp: cfg.hp + eraIdx * 20,
      maxHp: cfg.hp + eraIdx * 20,
      speed: cfg.speed,
      damage: cfg.dmg,
      alive: true,
      attackTimer: 0.9 + Math.random(),
      stunTimer: 0,
      hitFlash: 0,
      animFrames: cfg.frames,
      animTimer: Math.random() * 6
    });
  }

  // Spawn Pickups: Hearts (+50% HP), Ammo Crates, and 6-second Time-Slow Clocks ("Часіки")
  const pickupList = [
    { type: 'heart', x: -3.0, z: 4.0 },
    { type: 'heart', x: 14.0, z: -2.0 },
    { type: 'heart', x: -15.0, z: -14.0 },
    { type: 'ammo', x: 3.5, z: 6.5 },
    { type: 'ammo', x: -12.0, z: -4.0 },
    { type: 'ammo', x: 15.0, z: 16.0 },
    { type: 'clock', x: 0.0, z: -9.5 },
    { type: 'clock', x: -18.5, z: 6.0 }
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

  // Spawn Explosive Powder Barrels ("бочки з порохом")
  const barrelCoords = [
    [-2.5, -10.5], [5.5, -2.5], [-6.5, 3.0], [11.0, 11.0], [-14.5, 11.0], [18.5, -9.0]
  ];
  const barrelMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.75 });
  const bandMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.3 });
  for (const [bx, bz] of barrelCoords) {
    const g = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.05, 14), barrelMat);
    cyl.position.y = 0.525;
    cyl.castShadow = true;
    g.add(cyl);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.435, 0.435, 0.22, 14), bandMat);
    band.position.y = 0.55;
    g.add(band);
    g.position.set(bx, 0, bz);
    worldGroup.add(g);
    barrels.push({ mesh: g, x: bx, z: bz, exploded: false, blastTimer: 0 });
  }

  // Spawn High-Bounce Trampolines (5x higher launch!)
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

  // Spawn Tied Cossack Ally at Wooden Post (hit post with saber [2] to free him!)
  const allyCoords = [
    [3.5, -13.5], [-13.5, 14.0]
  ];
  for (const [ax, az] of allyCoords) {
    const grp = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.3, 10), fenceMat);
    post.position.set(0, 1.15, -0.18);
    grp.add(post);

    const allyMat = new THREE.MeshBasicMaterial({
      map: getSpriteTex('sprite_enemy_past.png'),
      transparent: true,
      alphaTest: 0.35,
      side: THREE.DoubleSide
    });
    const spMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 2.05), allyMat);
    spMesh.position.set(0, 1.02, 0.05);
    grp.add(spMesh);

    grp.position.set(ax, 0, az);
    worldGroup.add(grp);
    tiedAllies.push({ group: grp, postMesh: post, spriteMesh: spMesh, x: ax, z: az, freed: false, cooldown: 0 });
  }

  // Ambient Floating Golden Sunset Embers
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
  showBanner(`${era.name} — 3D Село на заході сонця! Вилазь на стріхи [E], бий шаблею стовпи, стріляй у бочки!`, 3400);
}

// === Line-of-Sight Check (so enemies behind walls cannot see or shoot through huts!) ===
function isBlockedByWall(x1, z1, x2, z2) {
  const steps = Math.ceil(Math.hypot(x2 - x1, z2 - z1) * 3);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const pz = z1 + (z2 - z1) * t;
    for (const c of colliders) {
      if (px >= c.minX && px <= c.maxX && pz >= c.minZ && pz <= c.maxZ && c.height > 2.0) {
        return true;
      }
    }
  }
  return false;
}

// === Blood Splashes & Gunsmoke Particles ===
function spawnBloodSplash3D(x, y, z, count = 12) {
  const bMat = new THREE.MeshBasicMaterial({ color: 0xb91c1c });
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.06 + Math.random() * 0.05, 6, 6), bMat);
    m.position.set(x, y, z);
    worldGroup.add(m);
    const ang = Math.random() * Math.PI * 2;
    const spd = 1.5 + Math.random() * 3.5;
    bloodParticles.push({
      mesh: m,
      vx: Math.cos(ang) * spd,
      vy: 2.0 + Math.random() * 3.2,
      vz: Math.sin(ang) * spd,
      life: 0.65 + Math.random() * 0.35
    });
  }
  bloodFlashEl.style.opacity = '0.85';
  clearTimeout(bloodFlashEl._t);
  bloodFlashEl._t = setTimeout(() => { bloodFlashEl.style.opacity = '0'; }, 140);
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

// === Blinking Poop / Gravestone Death Markers ===
function spawnDeathMarker3D(x, z) {
  const grp = new THREE.Group();
  const isPoop = Math.random() < 0.55;
  let eyeLeft = null, eyeRight = null;

  if (isPoop) {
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
  } else {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9 });
    const vBeam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.14), stoneMat);
    vBeam.position.y = 0.42; grp.add(vBeam);
    const hBeam = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.14), stoneMat);
    hBeam.position.y = 0.62; grp.add(hBeam);
  }

  grp.position.set(x, 0, z);
  worldGroup.add(grp);
  deathMarkers.push({ group: grp, eyeLeft, eyeRight, isPoop, phase: Math.random() * 3.5 });
}

// === Explode Powder Barrel ===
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
      e.hp -= Math.round(125 * (1 - d / (radius + 1)));
      e.hitFlash = 0.25;
      spawnBloodSplash3D(e.x, 1.1, e.z, 14);
      hits++;
      if (e.hp <= 0) {
        e.alive = false;
        e.mesh.visible = false;
        score += 100;
        spawnDeathMarker3D(e.x, e.z);
      }
    }
  }
  showBanner(`💥 ВИБУХ ПОРОХОВОЇ БОЧКИ! Уражено ворогів: ${hits}`, 2000);
  checkLevelComplete();
  updateHUD();
}

// === Player Combat: Shoot Flintlock or Swing Cossack Saber ===
const raycaster = new THREE.Raycaster();

function performAttack() {
  if (gameState !== 'playing' || player.attackCooldown > 0 || player.reloading) return;

  if (player.weapon === 'saber') {
    player.attackCooldown = 0.36;
    player.recoil = 1.0;
    playSfx('saber');

    // Check tied Cossack posts within 3.2m
    for (const ally of tiedAllies) {
      if (ally.freed) continue;
      if (Math.hypot(ally.x - player.x, ally.z - player.z) <= 3.4) {
        ally.freed = true;
        ally.postMesh.visible = false;
        score += 120;
        playSfx('pickup');
        showBanner('⚔️ СТОВП ЗРУБАНО! Козак-союзник тепер б’ється на твоєму боці!', 2500);
        updateHUD();
        return;
      }
    }

    // Melee hit enemies in front cone
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    for (const e of enemies) {
      if (!e.alive) continue;
      const toE = new THREE.Vector3(e.x - player.x, 0, e.z - player.z);
      const dist = toE.length();
      if (dist <= 3.4) {
        toE.normalize();
        if (forward.dot(toE) > 0.55) {
          e.hp -= 65;
          e.hitFlash = 0.2;
          playSfx('hit');
          showHitmarker();
          spawnBloodSplash3D(e.x, 1.15, e.z, 12);
          if (e.hp <= 0) {
            e.alive = false;
            e.mesh.visible = false;
            score += 100;
            spawnDeathMarker3D(e.x, e.z);
            checkLevelComplete();
          }
          updateHUD();
        }
      }
    }
    return;
  }

  // Pistol Fire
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

  // 3D Raycast from camera center against barrels and enemies
  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);

  // Check powder barrels first
  for (const b of barrels) {
    if (b.exploded) continue;
    const hits = raycaster.intersectObject(b.mesh, true);
    if (hits.length > 0 && hits[0].distance < 55 && !isBlockedByWall(player.x, player.z, b.x, b.z)) {
      detonateBarrel3D(b);
      return;
    }
  }

  // Check enemies (with slight generous cone assist)
  let hitEnemy = null;
  let bestDist = 60;
  const rayOrigin = raycaster.ray.origin;
  const rayDir = raycaster.ray.direction;

  for (const e of enemies) {
    if (!e.alive) continue;
    const center = new THREE.Vector3(e.x, 1.15, e.z);
    const toCenter = center.clone().sub(rayOrigin);
    const proj = toCenter.dot(rayDir);
    if (proj < 0.3 || proj > bestDist) continue;
    const closestPt = rayOrigin.clone().addScaledVector(rayDir, proj);
    const perpOffset = closestPt.distanceTo(center);
    if (perpOffset <= 0.78 && !isBlockedByWall(player.x, player.z, e.x, e.z)) {
      bestDist = proj;
      hitEnemy = e;
    }
  }

  if (hitEnemy) {
    hitEnemy.hp -= 52;
    hitEnemy.hitFlash = 0.2;
    score += 25;
    playSfx('hit');
    showHitmarker();
    spawnBloodSplash3D(hitEnemy.x, 1.15, hitEnemy.z, 12);
    if (hitEnemy.hp <= 0) {
      hitEnemy.alive = false;
      hitEnemy.mesh.visible = false;
      score += 100;
      spawnDeathMarker3D(hitEnemy.x, hitEnemy.z);
      checkLevelComplete();
    }
    updateHUD();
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

// === Climb Ladder onto Hut Roof [E / F] ===
function toggleHutLadder() {
  if (gameState !== 'playing') return;
  if (player.onRoof) {
    player.onRoof = false;
    player.y = 1.72;
    playSfx('pickup');
    showBanner('🪜 Спустився зі стріхи хати на землю', 1400);
    return;
  }
  for (const h of huts) {
    if (!h.ladderPos) continue;
    const d = Math.hypot(player.x - h.ladderPos.x, player.z - h.ladderPos.z);
    if (d <= 1.85) {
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

// === Cossack Adrenaline Dash [G] & War Cry Shockwave [C] ===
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
        spawnDeathMarker3D(e.x, e.z);
      }
    }
  }
  showBanner(`🔱 КОЗАЦЬКИЙ БОЙОВИЙ КЛИЧ! Відкинуто й оглушено ворогів: ${count}`, 2000);
  checkLevelComplete();
  updateHUD();
}

// === Controls (Keyboard, Mouse PointerLock & Touch) ===
const keys = {};
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (gameState !== 'playing') return;
  if (e.code === 'Space') { e.preventDefault(); performAttack(); }
  if (e.code === 'KeyR') reloadWeapon();
  if (e.code === 'Digit1') switchWeapon('pistol');
  if (e.code === 'Digit2') switchWeapon('saber');
  if (e.code === 'KeyQ') switchWeapon(player.weapon === 'pistol' ? 'saber' : 'pistol');
  if (e.code === 'KeyE' || e.code === 'KeyF') toggleHutLadder();
  if (e.code === 'KeyG') triggerDash();
  if (e.code === 'KeyC') triggerWarCry();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

canvas.addEventListener('mousedown', (e) => {
  if (gameState !== 'playing') return;
  if (document.pointerLockElement !== canvas) {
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

// Mobile buttons
document.querySelectorAll('.m-btn[data-key]').forEach(btn => {
  const code = btn.getAttribute('data-key');
  btn.addEventListener('touchstart', (e) => { e.preventDefault(); keys[code] = true; });
  btn.addEventListener('touchend', (e) => { e.preventDefault(); keys[code] = false; });
});
document.getElementById('m-fire').addEventListener('touchstart', (e) => { e.preventDefault(); performAttack(); });
document.getElementById('m-action').addEventListener('touchstart', (e) => { e.preventDefault(); toggleHutLadder(); });
document.getElementById('m-look-left').addEventListener('touchstart', (e) => { e.preventDefault(); keys['ArrowLeft'] = true; });
document.getElementById('m-look-left').addEventListener('touchend', (e) => { e.preventDefault(); keys['ArrowLeft'] = false; });
document.getElementById('m-look-right').addEventListener('touchstart', (e) => { e.preventDefault(); keys['ArrowRight'] = true; });
document.getElementById('m-look-right').addEventListener('touchend', (e) => { e.preventDefault(); keys['ArrowRight'] = false; });

// === UI & Game State Helpers ===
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
    document.getElementById('end-score').textContent = `Рахунок: ${score}`;
    restartBtn.textContent = isLast ? 'ГРАТИ ЗНОВУ' : 'НАСТУПНА ЕПОХА';
  }
}

function triggerGameOver() {
  gameState = 'gameover';
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  hud.classList.add('hidden');
  endOverlay.classList.remove('hidden');
  document.getElementById('end-title').textContent = 'КОЗАК ПОЛІГ У БОЮ';
  document.getElementById('end-desc').textContent = 'Спробуй ще раз — використовуй укриття, ривок [G] та бочки з порохом!';
  document.getElementById('end-score').textContent = `Рахунок: ${score}`;
  restartBtn.textContent = 'СПРОБУВАТИ ЗНОВУ';
}

startBtn.addEventListener('click', () => {
  score = 0;
  currentEraIdx = 0;
  player.hp = 100;
  player.maxHp = 100;
  buildLevel3D(0);
  menuOverlay.classList.add('hidden');
  endOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  gameState = 'playing';
  canvas.requestPointerLock();
});

restartBtn.addEventListener('click', () => {
  if (gameState === 'victory' && currentEraIdx < ERAS.length - 1) {
    currentEraIdx++;
  } else {
    score = 0;
    currentEraIdx = 0;
    player.hp = 100;
    player.maxHp = 100;
  }
  buildLevel3D(currentEraIdx);
  endOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  gameState = 'playing';
  canvas.requestPointerLock();
});

// === Collision Check for 3D Movement ===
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

// === Render Top-Down Minimap ===
function renderMinimap3D() {
  const W = miniCanvas.width, H = miniCanvas.height;
  miniCtx.clearRect(0, 0, W, H);
  miniCtx.fillStyle = 'rgba(20, 14, 9, 0.85)';
  miniCtx.fillRect(0, 0, W, H);

  const toMapX = (wx) => ((wx + 42) / 84) * W;
  const toMapY = (wz) => ((wz + 42) / 84) * H;

  // Huts
  miniCtx.fillStyle = '#d6c7b2';
  for (const h of huts) {
    miniCtx.fillRect(toMapX(h.cx - h.w / 2), toMapY(h.cz - h.d / 2), (h.w / 84) * W, (h.d / 84) * H);
  }

  // Pickups & Barrels
  for (const p of pickups) {
    if (p.collected) continue;
    miniCtx.fillStyle = p.type === 'heart' ? '#f43f5e' : (p.type === 'clock' ? '#38bdf8' : '#facc15');
    miniCtx.beginPath();
    miniCtx.arc(toMapX(p.x), toMapY(p.z), 2.5, 0, Math.PI * 2);
    miniCtx.fill();
  }

  // Enemies
  miniCtx.fillStyle = '#ef4444';
  for (const e of enemies) {
    if (!e.alive) continue;
    miniCtx.beginPath();
    miniCtx.arc(toMapX(e.x), toMapY(e.z), 3, 0, Math.PI * 2);
    miniCtx.fill();
  }

  // Player & look direction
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

// === Main 3D Simulation & Render Loop ===
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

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

    // Keyboard turning
    if (keys['ArrowLeft']) player.yaw += 2.2 * dt;
    if (keys['ArrowRight']) player.yaw -= 2.2 * dt;

    // Movement vector
    let forward = 0, strafe = 0;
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

    if (len > 0) {
      forward /= len;
      strafe /= len;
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

    // Trampoline high-bounce physics (5x higher!)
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

    // Update Camera Transform & First-Person Weapon Bob/Recoil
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

    // Collect Pickups (Hearts, Ammo, Clocks)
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

    // Update Enemies (Billboard facing camera, 6-frame walking animation, line-of-sight AI)
    const timeScale = slowMoTimer > 0 ? 0.22 : 1.0;
    for (const e of enemies) {
      if (!e.alive) continue;
      // Face camera horizontally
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
      const canSee = dist < 24 && !isBlockedByWall(e.x, e.z, player.x, player.z);

      if (canSee) {
        if (dist > 2.2) {
          const step = e.speed * timeScale * dt;
          const nx = e.x + (dx / dist) * step;
          const nz = e.z + (dz / dist) * step;
          // Simple hut avoidance
          let blocked = false;
          for (const c of colliders) {
            if (nx + 0.5 > c.minX && nx - 0.5 < c.maxX && nz + 0.5 > c.minZ && nz - 0.5 < c.maxZ) {
              blocked = true; break;
            }
          }
          if (!blocked) {
            e.x = nx;
            e.z = nz;
            e.mesh.position.set(e.x, 1.12, e.z);
          }

          // Advance 6-frame walking animation
          e.animTimer += dt * 10 * timeScale;
          const fIdx = Math.floor(e.animTimer) % e.animFrames.length;
          e.mesh.material.map = getSpriteTex(e.animFrames[fIdx]);
        }

        e.attackTimer -= dt * timeScale;
        if (e.attackTimer <= 0 && dist < 16) {
          e.attackTimer = 1.35 + Math.random() * 0.5;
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

    // Freed Cossack Allies AI
    for (const ally of tiedAllies) {
      ally.spriteMesh.lookAt(camera.position.x, ally.spriteMesh.position.y, camera.position.z);
      if (!ally.freed) continue;
      if (ally.cooldown > 0) ally.cooldown = Math.max(0, ally.cooldown - dt);

      let nearest = null, bestD = Infinity;
      for (const e of enemies) {
        if (!e.alive) continue;
        const d = Math.hypot(e.x - ally.x, e.z - ally.z);
        if (d < bestD) { bestD = d; nearest = e; }
      }
      if (nearest) {
        if (bestD > 2.0) {
          ally.x += ((nearest.x - ally.x) / bestD) * 4.2 * dt;
          ally.z += ((nearest.z - ally.z) / bestD) * 4.2 * dt;
          ally.group.position.set(ally.x, 0, ally.z);
        }
        if (bestD < 10 && ally.cooldown <= 0 && !isBlockedByWall(ally.x, ally.z, nearest.x, nearest.z)) {
          ally.cooldown = 0.85;
          nearest.hp -= 30;
          nearest.hitFlash = 0.2;
          spawnBloodSplash3D(nearest.x, 1.15, nearest.z, 8);
          if (nearest.hp <= 0) {
            nearest.alive = false;
            nearest.mesh.visible = false;
            score += 100;
            spawnDeathMarker3D(nearest.x, nearest.z);
            checkLevelComplete();
            updateHUD();
          }
        }
      }
    }

    // Update Blood, Gunsmoke, and Blinking Poop Eyes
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
      if (dm.isPoop && dm.eyeLeft && dm.eyeRight) {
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

// Initial background preview scene on start menu
buildLevel3D(0);
camera.position.set(0, 2.2, 16);
camera.lookAt(0, 1.8, -8);
requestAnimationFrame(animate);
