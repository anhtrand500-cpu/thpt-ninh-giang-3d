import * as THREE from 'three';
import { buildWorld } from './world.js';
import { createCharacter, lookFromProfile, nameTag, titleBadge, speechBubble } from './character.js';
import { setupProfileForm, loadProfile, DEFAULT_PROFILE, tagLines, isProfileComplete, profileClassCode, classCodeFromParts, saveProfile, honorific, schoolYears } from './profile.js';
import { Collision } from './physics.js';
import { drumSound, chimeSound, kengSound, clapSound, unlockAudio } from './sound.js';
import { createMultiplayer } from './multiplayer.js';
import { INTEGRAL_QUESTIONS, MATH_GAME_MAX_PLAYERS } from './mathGameData.js';
import { HISTORY_QUESTIONS, ENGLISH_QUESTIONS } from './quizGameData.js';
import { createVoice } from './voice.js';
import { toggleClassroomDoor } from './classroom.js';
import { mountBike, dismountBike, syncBikeVisual, detachBikeRider } from './bike.js';
import { createEnvironment } from './environment.js';
import { createFireworks } from './fireworks.js';
import { createHearts } from './hearts.js';
import { mountYardGames } from './yardGames.js';
import { mountCatGame, readCatCompanionState } from './catGame.js?v=20261130g';
import {
  tickSoccer, tickFlagCeremony, openGallery, closeGallery,
} from './yardPlay.js';

const params = new URLSearchParams(location.search);
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const coarsePointer = matchMedia('(pointer: coarse)').matches;

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({
  antialias: !coarsePointer,
  preserveDrawingBuffer: params.has('shot'),
  powerPreference: 'high-performance',
});
let pixelCap = coarsePointer ? Math.min(devicePixelRatio, 1.25) : Math.min(devicePixelRatio, 2);
renderer.setPixelRatio(pixelCap);
function tunePerfForCrowd(n) {
  const cap = coarsePointer
    ? (n > 22 ? 1 : n > 14 ? 1.1 : Math.min(devicePixelRatio, 1.25))
    : (n > 22 ? 1.35 : n > 14 ? 1.6 : Math.min(devicePixelRatio, 2));
  if (Math.abs(cap - pixelCap) > 0.05) {
    pixelCap = cap;
    renderer.setPixelRatio(pixelCap);
  }
}
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
$('app').appendChild(renderer.domElement);
const canvas = renderer.domElement;
canvas.tabIndex = 0;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xd6e7f3, 90, 320);
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1200);
const cloudMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xdde6ee, emissiveIntensity: 0.55, fog: false, flatShading: true });

const sky = new THREE.Mesh(
  new THREE.SphereGeometry(600, 32, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { top: { value: new THREE.Color(0x3b8be0) }, bottom: { value: new THREE.Color(0xe4eef5) } },
    vertexShader: 'varying vec3 vDir;\nvoid main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: [
      'uniform vec3 top; uniform vec3 bottom; varying vec3 vDir;',
      'void main(){',
      '  float h = clamp(vDir.y * 1.5 + 0.04, 0.0, 1.0);',
      '  gl_FragColor = vec4(mix(bottom, top, pow(h, 0.65)), 1.0);',
      '  #include <tonemapping_fragment>',
      '  #include <colorspace_fragment>',
      '}',
    ].join('\n'),
  }),
);
scene.add(sky);

const clouds = new THREE.Group();
{
  const geo = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + (i % 3) * 0.3, r = 220 + (i % 4) * 50;
    const c = new THREE.Group();
    for (let k = 0; k < 5; k++) {
      const m = new THREE.Mesh(geo, cloudMaterial);
      m.position.set((k - 2) * 9 + (k % 2) * 3, (k % 2) * 4, (k % 3) * 4);
      m.scale.set(12 + (k % 3) * 4, 6 + (k % 2) * 3, 9);
      c.add(m);
    }
    c.position.set(Math.cos(a) * r, 90 + (i % 5) * 14, Math.sin(a) * r);
    c.lookAt(0, c.position.y, 0);
    clouds.add(c);
  }
  scene.add(clouds);
}

const hemisphere = new THREE.HemisphereLight(0xdfefff, 0x7a6a4a, 1.15);
scene.add(hemisphere);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.7);
sun.castShadow = true;
sun.shadow.mapSize.set(coarsePointer ? 1024 : 2048, coarsePointer ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 220 });
sun.shadow.bias = -0.0008;
sun.shadow.normalBias = 0.05;
scene.add(sun, sun.target);

// ---------- world ----------
const world = buildWorld(scene);
const fireworks = createFireworks(scene);
const hearts = createHearts(scene);
const environment = createEnvironment({
  scene, camera, sky, clouds, cloudMaterial, hemisphere, sun, renderer, status: $('weatherStatus'),
  clockDisplay: $('gameClock'), clockIcon: $('clockIcon'), lamps: world.lamps,
});
let collected = 0;
const TOTAL = world.collectibles.length;
$('total').textContent = TOTAL;
function pushStats() {
  if (!started) return;
  mp.reportStats?.(collected);
}
const exteriorBounds = { minX: -158, maxX: 95, minZ: -110, maxZ: 52.6 };
const col = new Collision(world.colliders, exteriorBounds);

// ---------- player ----------
const player = {
  pos: new THREE.Vector3(0, 0, 48),
  vel: new THREE.Vector3(),
  feetY: 0, vy: 0, grounded: true, facing: Math.PI,
  char: null,
  pose: null, // 'sit' | 'lie' | 'dance'
  onBike: false,
  bike: null,
  passengerOf: null,
  passengerId: null,
};

function createMiuCompanion() {
  const root = new THREE.Group();
  const furByCoat = {
    silver: [0xaeb8c7, 0x788497],
    blue: [0x7e91a8, 0x53667f],
    cream: [0xe9c99d, 0xc39264],
    ginger: [0xe69358, 0xb8653f],
    tuxedo: [0x55515c, 0x393741],
    calico: [0xe7d2b7, 0x715b57],
  };
  const furMaterials = furByCoat.silver.map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.82 }));
  const cream = new THREE.MeshStandardMaterial({ color: 0xfff5df, roughness: 0.82 });
  const ear = new THREE.MeshStandardMaterial({ color: 0xe9a6a4, roughness: 0.82 });
  const eye = new THREE.MeshStandardMaterial({ color: 0x66847a, roughness: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x3e3540, roughness: 0.75 });

  function mesh(geometry, material, x, y, z, sx = 1, sy = 1, sz = 1) {
    const item = new THREE.Mesh(geometry, material);
    item.position.set(x, y, z);
    item.scale.set(sx, sy, sz);
    item.castShadow = true;
    item.receiveShadow = true;
    root.add(item);
    return item;
  }

  mesh(new THREE.SphereGeometry(0.34, 16, 12), furMaterials[0], 0, 0.33, 0, 1.18, 0.72, 1);
  mesh(new THREE.SphereGeometry(0.24, 16, 12), furMaterials[0], 0, 0.58, 0.28, 1, 0.92, 0.92);
  for (const side of [-1, 1]) {
    const earCone = mesh(new THREE.ConeGeometry(0.11, 0.22, 12), furMaterials[1], side * 0.16, 0.82, 0.23);
    earCone.rotation.z = side * -0.12;
    mesh(new THREE.SphereGeometry(0.025, 8, 6), eye, side * 0.09, 0.61, 0.49);
    mesh(new THREE.BoxGeometry(0.09, 0.18, 0.09), furMaterials[1], side * 0.18, 0.12, 0.23);
    mesh(new THREE.BoxGeometry(0.09, 0.18, 0.09), furMaterials[1], side * 0.18, 0.12, -0.22);
  }
  mesh(new THREE.SphereGeometry(0.055, 10, 8), ear, 0, 0.53, 0.51);
  mesh(new THREE.SphereGeometry(0.032, 8, 6), dark, 0, 0.48, 0.535);
  mesh(new THREE.SphereGeometry(0.12, 12, 8), cream, 0, 0.43, 0.43, 0.85, 0.55, 0.45);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.16, 0.38, -0.28),
    new THREE.Vector3(-0.32, 0.38, -0.58),
    new THREE.Vector3(-0.18, 0.62, -0.75),
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 16, 0.055, 8, false), furMaterials[1]);
  tail.castShadow = true;
  tail.name = 'miu-tail';
  root.add(tail);

  root.userData.furMaterials = furMaterials;
  root.userData.earMaterial = ear;
  root.userData.furByCoat = furByCoat;
  return root;
}

const miu = {
  root: createMiuCompanion(),
  pos: new THREE.Vector3(player.pos.x, 0, player.pos.z - 1),
  facing: player.facing,
  tailPhase: 0,
  stateLevel: 1,
  name: 'Miu',
  nameTag: null,
  lastReadAt: -Infinity,
};
miu.root.position.copy(miu.pos);
scene.add(miu.root);
miu.nameTag = nameTag([miu.name]);
scene.add(miu.nameTag);

function updateMiuCompanion(dt, t) {
  if (t - miu.lastReadAt > 0.5) {
    miu.lastReadAt = t;
    const state = readCatCompanionState(profile);
    miu.stateLevel = state.level;
    if (state.name !== miu.name) {
      scene.remove(miu.nameTag);
      miu.name = state.name;
      miu.nameTag = nameTag([miu.name]);
      scene.add(miu.nameTag);
    }
    const colors = miu.root.userData.furByCoat[state.coatId] || miu.root.userData.furByCoat.silver;
    miu.root.userData.furMaterials[0].color.setHex(colors[0]);
    miu.root.userData.furMaterials[1].color.setHex(colors[1]);
  }

  const levelScale = 0.38 + Math.min(Math.max(miu.stateLevel - 1, 0), 20) * 0.018;
  miu.root.scale.setScalar(levelScale);

  const forward = new THREE.Vector3(Math.sin(player.facing), 0, Math.cos(player.facing));
  const right = new THREE.Vector3(Math.cos(player.facing), 0, -Math.sin(player.facing));
  const target = player.pos.clone()
    .addScaledVector(forward, player.onBike ? -1.45 : -0.82)
    .addScaledVector(right, -0.22);
  const moving = player.vel.lengthSq() > 0.25;
  miu.pos.lerp(target, Math.min(1, dt * (moving ? 5.5 : 2.8)));
  col.resolve(miu.pos, player.feetY, 0.18);

  const ground = col.groundAt(miu.pos.x, miu.pos.z, player.feetY);
  const desiredY = player.feetY > 0.05 ? player.feetY : ground;
  miu.pos.y += (desiredY - miu.pos.y) * Math.min(1, dt * 10);
  miu.facing = angLerp(miu.facing, player.facing, Math.min(1, dt * 7));
  miu.root.position.set(miu.pos.x, miu.pos.y, miu.pos.z);
  miu.root.rotation.y = miu.facing;
  miu.nameTag.position.set(miu.pos.x, miu.pos.y + 0.82 * miu.root.scale.x + 0.12, miu.pos.z);
  miu.tailPhase += dt * (moving ? 4.5 : 1.8);
  const tail = miu.root.getObjectByName('miu-tail');
  if (tail) tail.rotation.y = Math.sin(miu.tailPhase) * (moving ? 0.34 : 0.12);
}

let pendingBikeDriverId = null;
let pendingBikeSeatTimer = 0;
const POSE_LABEL = { sit: 'Ngồi', lie: 'Nằm', dance: 'Nhảy múa' };
const POSE_CYCLE = ['sit', 'lie', 'dance'];
const POSE_VISUAL_DROP = { sit: 0.54, lie: 0.2 };
let playerClapT = 0;
let playerHeartT = 0;
let lastClapAt = 0;

function toggleBikeAtShed() {
  if (player.passengerOf != null) {
    toast('Bấm B để xuống xe trước khi lấy xe đạp.', 2400);
    return;
  }
  const shedX = 41, shedZ = 28.5, shedR = 5.5;
  const atShed = Math.hypot(player.pos.x - shedX, player.pos.z - shedZ) < shedR + 1;
  if (player.onBike) {
    if (!atShed) {
      toast('Về nhà xe (bên phải sân) để trả xe, hoặc bấm B để xuống xe tạm.', 3200);
      return;
    }
    mp.leaveBikeSeat();
    dismountBike(player, scene, player.char.root, player.feetY, player.facing);
    toast('Đã trả xe vào nhà xe.', 2400);
    return;
  }
  if (!atShed) {
    toast('Đến giữa nhà xe (hàng xe bên phải) rồi bấm E.', 2800);
    return;
  }
  if (player.pose) clearPlayerPose();
  const colors = [0x2d6cb5, 0xc23b3b, 0x2f8f5b, 0xe0a030];
  const c = colors[Math.floor(Math.random() * colors.length)];
  mountBike(player, scene, c, player.char.root);
  toast('Đã lấy xe — WASD đạp, Shift chạy nhanh. B = xuống xe.', 4200);
}

function dismountBikeAnywhere() {
  if (player.passengerOf != null) {
    leaveBikePassenger();
    return;
  }
  if (!player.onBike) return;
  mp.leaveBikeSeat();
  dismountBike(player, scene, player.char.root, player.feetY, player.facing);
  toast('Đã xuống xe.', 1800);
}

function leaveBikePassenger(notify = true) {
  if (player.passengerOf == null) return false;
  const driverId = player.passengerOf;
  if (notify) mp.leaveBikeSeat();
  if (player.char?.root.parent !== scene) {
    detachBikeRider(scene, player.char.root, new THREE.Vector3(player.pos.x, player.feetY, player.pos.z), player.facing);
  }
  player.passengerOf = null;
  player.vel.set(0, 0, 0);
  player.vy = 0;
  player.grounded = true;
  if (pendingBikeDriverId === driverId) pendingBikeDriverId = null;
  toast('Đã xuống ghế sau.', 1800);
  return true;
}

function triggerClap() {
  if (!started) return;
  const now = performance.now();
  if (now - lastClapAt < 280) return;
  lastClapAt = now;
  unlockAudio();
  clapSound(4);
  playerClapT = 2.4;
  mp?.act?.('clap');
}

function clearPlayerPose() {
  if (!player.pose) return;
  player.pose = null;
  toast('Đứng dậy', 1200);
}

function setPlayerPose(name) {
  if (!started || !player.grounded) return;
  if (dialogOpen || menuOpen || chatOpen || classOpen) return;
  if (player.pose === name) {
    clearPlayerPose();
    return;
  }
  player.pose = name;
  player.vel.set(0, 0, 0);
  toast(`${POSE_LABEL[name]} — bấm lại phím hoặc đi / nhảy để đứng`, 2400);
}

function cyclePlayerPose() {
  const i = player.pose ? POSE_CYCLE.indexOf(player.pose) : -1;
  const next = POSE_CYCLE[(i + 1) % POSE_CYCLE.length];
  if (player.pose === next) clearPlayerPose();
  else setPlayerPose(next);
}
let profile = loadProfile() || DEFAULT_PROFILE;
function applyProfile(p) {
  profile = p;
  if (player.char) scene.remove(player.char.root);
  player.char = createCharacter(lookFromProfile(p));
  player.char.root.add(nameTag(tagLines(p)));
  if (p.superIntellect) player.char.root.add(titleBadge('Siêu trí tuệ'));
  scene.add(player.char.root);
  const lines = tagLines(p);
  $('hudName').textContent = p.superIntellect ? (p.role === 'teacher' ? `${honorific(p)} ${p.name}` : p.name) : lines[0];
  $('hudInfo').textContent = p.superIntellect
    ? (p.role === 'teacher' ? `GV ${p.subject} · từ năm ${p.year} · 🏆 Siêu trí tuệ` : `Lớp ${p.className} · Niên khóa ${schoolYears(p)} · 🏆 Siêu trí tuệ`)
    : lines[1];
}

function awardSuperIntellect() {
  if (profile.superIntellect) return;
  profile = { ...profile, superIntellect: true };
  saveProfile(profile);
  applyProfile(profile);
  mp?.hello?.();
  toast('Danh hiệu mới: Siêu trí tuệ! Danh hiệu đã lưu trên nhân vật.', 5200);
  for (const n of npcs) n.greeted = false;
  mp?.hello();
  mp?.syncClassFromProfile?.({ auto: true });
}

// ---------- NPCs (nhân vật hư cấu) ----------
function createTrashCart() {
  const cart = new THREE.Group();
  const green = new THREE.MeshStandardMaterial({ color: 0x4c8b45, roughness: 0.9 });
  const darkGreen = new THREE.MeshStandardMaterial({ color: 0x315d32, roughness: 0.9 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x777d7c, metalness: 0.45, roughness: 0.55 });
  const bag = new THREE.MeshStandardMaterial({ color: 0x242526, roughness: 1 });

  function add(geometry, material, x, y, z, rz = 0, rx = 0) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, 0, rz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    cart.add(mesh);
    return mesh;
  }

  add(new THREE.BoxGeometry(0.84, 0.08, 0.86), metal, 0, 0.43, 0.95);
  add(new THREE.BoxGeometry(0.78, 0.66, 0.06), green, 0, 0.79, 1.35);
  add(new THREE.BoxGeometry(0.78, 0.66, 0.06), green, 0, 0.79, 0.55);
  for (const side of [-1, 1]) add(new THREE.BoxGeometry(0.06, 0.66, 0.8), green, side * 0.39, 0.79, 0.95);
  add(new THREE.BoxGeometry(0.7, 0.04, 0.72), darkGreen, 0, 1.14, 0.95);

  for (const side of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 14), metal, side * 0.47, 0.27, 0.95, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 12), darkGreen, side * 0.53, 0.27, 0.95, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.56, 10), metal, side * 0.3, 0.88, 0.27, 0, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 10), darkGreen, side * 0.3, 0.91, 0.04, Math.PI / 2);
  }

  const bagGeometry = new THREE.SphereGeometry(0.23, 12, 10);
  add(bagGeometry, bag, -0.16, 1.29, 0.88).scale.set(0.9, 0.75, 0.9);
  add(bagGeometry, bag, 0.17, 1.3, 1.07).scale.set(0.9, 0.78, 0.9);
  return cart;
}

const NPC_DEFS = [
  // 10 bạn múa xếp hàng trên sân khấu, mặc váy đỏ và áo trắng.
  { name: 'Nhảy múa 1', kind: 'girl', shirt: 0xfffaf0, skirt: 0xc62828, x: -6.8, z: -20.8, static: true, face: 0, stageDancer: true, feetY: 1.1, lines: ['Tiết mục múa chào mừng đang bắt đầu!'] },
  { name: 'Nhảy múa 2', kind: 'girl', shirt: 0xfffaf0, skirt: 0xd32f2f, x: -3.4, z: -20.8, static: true, face: 0, stageDancer: true, feetY: 1.1, lines: ['Tiết mục múa chào mừng đang bắt đầu!'] },
  { name: 'Nhảy múa 3', kind: 'girl', shirt: 0xfffaf0, skirt: 0xc62828, x: 0, z: -20.8, static: true, face: 0, stageDancer: true, feetY: 1.1, lines: ['Tiết mục múa chào mừng đang bắt đầu!'] },
  { name: 'Nhảy múa 4', kind: 'girl', shirt: 0xfffaf0, skirt: 0xd32f2f, x: 3.4, z: -20.8, static: true, face: 0, stageDancer: true, feetY: 1.1, lines: ['Tiết mục múa chào mừng đang bắt đầu!'] },
  { name: 'Nhảy múa 5', kind: 'girl', shirt: 0xfffaf0, skirt: 0xc62828, x: 6.8, z: -20.8, static: true, face: 0, stageDancer: true, feetY: 1.1, lines: ['Tiết mục múa chào mừng đang bắt đầu!'] },
  // Hàng sau so le với hàng trước để hai hàng xen kẽ nhau.
  { name: 'Nhảy múa 6', kind: 'girl', shirt: 0xfffaf0, skirt: 0xd32f2f, x: -5.1, z: -23.0, static: true, face: 0, stageDancer: true, feetY: 1.1, lines: ['Tiết mục múa chào mừng đang bắt đầu!'] },
  { name: 'Nhảy múa 7', kind: 'girl', shirt: 0xfffaf0, skirt: 0xc62828, x: -1.7, z: -23.0, static: true, face: 0, stageDancer: true, feetY: 1.1, lines: ['Tiết mục múa chào mừng đang bắt đầu!'] },
  { name: 'Nhảy múa 8', kind: 'girl', shirt: 0xfffaf0, skirt: 0xd32f2f, x: 1.7, z: -23.0, static: true, face: 0, stageDancer: true, feetY: 1.1, lines: ['Tiết mục múa chào mừng đang bắt đầu!'] },
  { name: 'Nhảy múa 9', kind: 'girl', shirt: 0xfffaf0, skirt: 0xc62828, x: 5.1, z: -23.0, static: true, face: 0, stageDancer: true, feetY: 1.1, lines: ['Tiết mục múa chào mừng đang bắt đầu!'] },
  { name: 'Nhảy múa 10', kind: 'girl', shirt: 0xfffaf0, skirt: 0xd32f2f, x: 8.5, z: -23.0, static: true, face: 0, stageDancer: true, feetY: 1.1, lines: ['Tiết mục múa chào mừng đang bắt đầu!'] },
  { name: 'Lan', kind: 'aodai', x: -8, z: 4, lines: ['Hôm nay thứ Hai nên tụi mình mặc áo dài đấy!', 'Cậu đã tìm thấy trang lưu bút nào chưa? Nghe nói có một trang ở chỗ nhà xe.'] },
  { name: 'Minh', kind: 'boy', x: 2, z: 21, bag: 0x333333, lines: ['Chiều nay lớp mình đá bóng với 12A2, cậu ra cổ vũ nhé!', 'Trống trên sân khấu là để vào lớp, còn kẻng treo ở gốc cây cổ thụ bên trái sân trong là báo ra chơi đấy.'] },
  { name: 'Hoa', kind: 'aodai', x: -20, z: 19, static: true, face: Math.PI / 2, lines: ['Mùa phượng nở là mùa thi… nhanh thật.', 'Tớ đang ôn thi học sinh giỏi Văn, run quá!'] },
  { name: 'Trang', kind: 'girl', x: -18.6, z: 19, static: true, face: -Math.PI / 2, lines: ['Hoa ơi, chép giùm tớ bài Lí hôm qua nhé.', 'Trường mình được gọi là “ngôi trường của những thủ khoa” đó cậu biết không?'] },
  { name: 'Tuấn', kind: 'boy', x: 14, z: 28, bag: 0x8a2d2d, lines: ['Sáng nào tớ cũng đạp xe hơn 5 cây số tới trường.', 'Cuối cổng có biển “Kỷ cương – Tình thương – Trách nhiệm”, cậu đọc chưa?'] },
  { name: 'Ngọc', kind: 'aodai', x: 20, z: -4, lines: ['Tuần sau trường mình tập văn nghệ trên sân khấu kia.', 'Băng rôn trên dãy nhà bên phải ghi “Hiền tài là nguyên khí quốc gia” — câu đó khắc trên bia Văn Miếu đấy.'] },
  { name: 'Dũng', kind: 'boy', x: -4, z: 26, bag: 0x2f6f3f, lines: ['Sáng thứ Hai cả trường xếp hàng chào cờ trước sân khấu ở sân trong.', 'Ra ngoài cổng mà xem hàng cau vua với cây phượng, đẹp lắm.'] },
  // trực cổng: thầy Dương và đội Sao Đỏ
  { name: 'Thầy Dương', kind: 'boy', shirt: 0xf4f6f8, pants: 0x2f3542, x: -4.3, z: 34.5, teacher: true, gateWatch: true, gatePatrol: true, homeX0: -16, homeX1: 10, homeZ0: 30.5, homeZ1: 41.5, face: 0.25,
    lines: ['Sơ vin vào em, tóc tai gọn gàng vào!', 'Đi học đúng giờ, mặc đúng đồng phục, đeo huy hiệu Đoàn đầy đủ nhé.', 'Xe đạp phải dắt bộ qua cổng, để đúng chỗ trong nhà xe.', 'Ngoài cổng đông quá — nhớ trật tự, đừng chen hàng quán ăn vặt.'],
    greet: 'Sơ vin vào em, tóc tai gọn gàng vào!' },
  { name: 'Bạn Sao Đỏ', kind: 'boy', armband: true, x: -2.9, z: 33.6, static: true, face: Math.PI / 2,
    lines: ['Đội Sao Đỏ trực cổng đây, đi muộn là bị ghi tên đấy nhé!', 'Nhớ đeo huy hiệu Đoàn trước ngực trái nha bạn.'],
    greet: 'Chào bạn! Sơ vin chưa? Huy hiệu đâu rồi?' },
  { name: 'Bạn Sao Đỏ', kind: 'aodai', armband: true, x: 2.9, z: 33.6, static: true, face: -Math.PI / 2,
    lines: ['Hôm nay lớp nào đi muộn nhiều nhất là bị trừ điểm thi đua đấy.', 'Dép lê là không được vào trường đâu nhé!'],
    greet: 'Vào nhanh lên bạn ơi, sắp đánh trống rồi!' },
  { name: 'Bác bảo vệ', kind: 'boy', shirt: 0xa9d4ef, pants: 0x2e3328, cap: 0x4f5c3e, x: 5.2, z: 35, staff: true, gatePatrol: true, homeX0: -14, homeX1: 16, homeZ0: 30, homeZ1: 42, face: -Math.PI / 2,
    lines: ['Xuống xe dắt bộ vào nhé, trong sân trường không được đi xe!', 'Xe để vào nhà xe bên phải, khoá cẩn thận vào các cháu.', 'Đi muộn là bác đóng cổng đấy nhé!', 'Quán ngoài cổng bán được, nhưng đừng ăn quá tại chỗ — rác vứt vào thùng nhé.'],
    greet: 'Xuống xe dắt bộ vào nhé, trong sân trường không được đi xe!' },
  { name: 'Cô Hằng', kind: 'girl', x: -15, z: 38.08, static: true, face: 0, vendor: true, supportQr: true,
    menu: ['• Bánh rán mặn: 2k/cái · 5 cái 10k', '• Trà tắc / sữa đậu: 8k', '• Xiên que: 10–15k'],
    lines: ['Bánh rán mặn nóng hổi nè, 5 cái 10k!', 'Trà tắc, sữa đậu — uống nhanh rồi vào trường kẻo trễ.', 'Hay mua xiên que về cho bọn lớp 10, cô chiết cho.'],
    greet: 'Bánh rán vừa rán xong đây! Có muốn thử không?' },
  { name: 'Chú Tư', kind: 'boy', shirt: 0xe8eaf0, pants: 0x424242, x: -8.5, z: 38.05, static: true, face: 0, vendor: true,
    menu: ['• Trà sữa trân châu: 15k · topping +3k', '• Bánh tráng nướng: 12k', '• Trứng cút lộn: 6k'],
    lines: ['Trà sữa trân châu 15k — trà vỉa hè ngon nhất dòng!', 'Có bánh tráng nướng, trứng cút lộn xanh.', 'Chiều vắng khách thì chú dọn sớm, đừng trông mãi nhé.'],
    greet: 'Trà sữa một ly không em? Thêm topping 3k.' },
  { name: 'Bà Năm', kind: 'aodai', x: 11, z: 38.06, static: true, face: 0, vendor: true, supportQr: true,
    menu: ['• Kem que / sữa chua hộp: 8–12k', '• Xiên que, nem chua: 10k', '• Kẹo kéo / bánh gạo: 5k'],
    lines: ['Kem que, kẹo kéo, sữa chua hộp — bọn học sinh hay mua nhất.', 'Bà có xiên que: thịt xiên, nem chua rán.', 'Trời lạnh bà bán khoai lang nướng luôn.'],
    greet: 'Ăn vặt gì không cháu? Kẹo que còn nhiều.' },
  { name: 'Cô Mận', kind: 'girl', shirt: 0x398044, pants: 0x354238, hairBun: true, x: 27, z: 24, trashCollector: true,
    lines: ['Sân trường sạch đẹp là nhờ mọi người cùng bỏ rác đúng chỗ.', 'Cô đang thu gom rác quanh sân, em nhớ giữ gìn vệ sinh nhé.'],
    greet: 'Chào em, cô Mận đang dọn sân trường đây!' },
  { name: 'Thầy chủ nhiệm', kind: 'boy', shirt: 0x9fc3e6, pants: 0x4a4a4a, x: -13, z: -19, static: true, teacher: true, face: 0.6, lines: ['Chào em! Nhớ học bài cũ trước khi vào lớp nhé.', 'Trường mình thành lập từ tháng 9 năm 1961 đấy, đã hơn 65 năm rồi.'] },
];
const fieldPlayers = Array.from({ length: 12 }, (_, i) => {
  const sx = i % 2 === 0 ? -1 : 1;
  const kind = i % 3 === 0 ? 'girl' : 'boy';
  const angle = (i / 12) * Math.PI * 2 + Math.random() * 0.35;
  const x = -125 + Math.cos(angle) * (12 + (i % 4) * 3.5);
  const z = -45 + Math.sin(angle) * (10 + (i % 3) * 4.5);
  return {
    name: `Bạn đá bóng ${i + 1}`,
    kind,
    x,
    z,
    bag: null,
    fieldPlayer: true,
    static: false,
    face: Math.random() * 6,
    lines: ['Mỗi ngày mình ra sân tập đá khoảng 20–30 phút.', 'Sân cỏ này rộng quá, thích hợp cho nhiều bạn cùng đá cùng lúc.'],
    greet: 'Nào, cùng đá một trận thôi!',
  };
});
const npcs = [...NPC_DEFS, ...fieldPlayers].map(d => {
  const char = createCharacter({ kind: d.kind, bag: d.bag ?? null, shirt: d.shirt, pants: d.pants, skirt: d.skirt, armband: d.armband, cap: d.cap, hairBun: d.hairBun, badge: d.teacher || d.staff ? false : undefined });
  if (d.trashCollector) {
    const trashCart = createTrashCart();
    trashCart.position.z = 0.95;
    char.root.add(trashCart);
  }
  scene.add(char.root);
  return {
    ...d,
    char,
    pos: new THREE.Vector3(d.x, 0, d.z),
    feetY: d.feetY ?? 0,
    facing: d.face ?? Math.random() * 6,
    target: null,
    trashRouteIndex: d.trashCollector ? 0 : -1,
    wait: Math.random() * 3,
    stuck: 0,
    talkT: 0,
    lineIdx: 0,
    bellT: 0,
  };
});

const onStage = v => v.x > -12 && v.x < 12 && v.z > -27 && v.z < -17.5;

function trashRouteIsClear(x, z) {
  const outsideBuilding = (world.colliders || []).every(c => {
    if (c.top == null || c.top < 0.8) return true;
    return x < c.minX - 1 || x > c.maxX + 1 || z < c.minZ - 1 || z > c.maxZ + 1;
  });
  return outsideBuilding &&
    x > exteriorBounds.minX + 1 && x < exteriorBounds.maxX - 1 &&
    z > exteriorBounds.minZ + 1 && z < exteriorBounds.maxZ - 1;
}

function pickTarget(n) {
  if (n.fieldPlayer) {
    const x = -125 + (Math.random() - 0.5) * 52;
    const z = -45 + (Math.random() - 0.5) * 34;
    return new THREE.Vector3(x, 0, z);
  }
  if (n.trashCollector) {
    const route = [
      [48, 28],
      [48, -35],
      [18, -35],
      [-18, -35],
      [-48, -35],
      [-48, 20],
      [-24, 28],
      [12, 28],
    ];
    n.trashRouteIndex = ((n.trashRouteIndex ?? 0) + 1) % route.length;
    const [x, z] = route[n.trashRouteIndex];
    for (let tries = 0; tries < 8; tries++) {
      const rx = x + (Math.random() - 0.5) * 1.2;
      const rz = z + (Math.random() - 0.5) * 1.2;
      if (trashRouteIsClear(rx, rz)) return new THREE.Vector3(rx, 0, rz);
    }
    n.trashRouteIndex = (n.trashRouteIndex + 1) % route.length;
    const [fallbackX, fallbackZ] = route[n.trashRouteIndex];
    return new THREE.Vector3(fallbackX, 0, fallbackZ);
  }
  if (n.gatePatrol) {
    const { homeX0, homeX1, homeZ0, homeZ1 } = n;
    return new THREE.Vector3(
      homeX0 + Math.random() * (homeX1 - homeX0),
      0,
      homeZ0 + Math.random() * (homeZ1 - homeZ0),
    );
  }
  // trống vào lớp: kéo về hành lang các dãy nhà
  if (n.bellT > 0 && n.mode === 'class') {
    const spots = [[-40 + Math.random() * 26, -32.2], [14 + Math.random() * 26, -32.2], [-51.7, -28 + Math.random() * 40], [51.7, -28 + Math.random() * 40]];
    const [x, z] = spots[Math.floor(Math.random() * spots.length)];
    return new THREE.Vector3(x, 0, z);
  }
  let v;
  // sân trước (giữa cổng và hai dãy nhà) hoặc sân trong (trước nhà chính)
  do v = new THREE.Vector3(-44 + Math.random() * 88, 0, -26 + Math.random() * 58);
  while (onStage(v) || (Math.abs(v.x) > 4.5 && Math.abs(v.x) < 30.5 && v.z > 6.5 && v.z < 17)); // tránh sân khấu và hai dãy nhà trước
  return v;
}

// ---------- input ----------
const keys = new Set();
let jumpQueued = false;
let jumpQueuedUntil = 0;
const JUMP_BUFFER_MS = 200;
function queueJump() {
  jumpQueued = true;
  jumpQueuedUntil = performance.now() + JUMP_BUFFER_MS;
}
let yaw = 0, pitch = 0.3, dist = 7, camD = 7;
let overviewOn = false, overviewBlend = 0;
const defaultCameraFov = camera.fov;
const overviewPosition = new THREE.Vector3(52, 96, 98);
const overviewTarget = new THREE.Vector3(0, 0, -4);
const overviewRadius = Math.hypot(overviewPosition.x - overviewTarget.x, overviewPosition.z - overviewTarget.z);
let overviewAngle = Math.atan2(overviewPosition.x - overviewTarget.x, overviewPosition.z - overviewTarget.z);
const overviewCameraPosition = new THREE.Vector3();
const overviewRotationSpeed = 2 * Math.PI / 75;
const followCameraPosition = new THREE.Vector3();
const blendedCameraTarget = new THREE.Vector3();
let started = false, dialogOpen = false, menuOpen = false, mapOn = true, chatOpen = false, classOpen = false, qizzOpen = false, mathOpen = false, yardGameOpen = false, lanternWishOpen = false;
let catGameOpen = false;
let landscapeRequired = false;
let galleryOpen = false;
let mathState = null, mathRenderedKey = '', mathPendingChoice = null, mathCountdownTimer = null, mathJaxPromise = null, mathJaxReady = false;
let mathPerfectCount = 0;
let localQuiz = null;
let yardGamesUnmount = null;
let caroPanelOpen = false, caroPlayers = [], caroIncoming = null, caroIncomingTimer = null;
let caroGame = null;
const caroOutgoing = new Map();

function updateOrientationNotice() {
  const portraitPhone = coarsePointer && innerWidth <= 760 && innerHeight > innerWidth;
  landscapeRequired = started && portraitPhone;
  $('rotateNotice').hidden = !landscapeRequired;
  if (landscapeRequired) {
    keys.clear();
    jumpQueued = false;
    jumpQueuedUntil = 0;
  }
}

function uiBlocksGame() {
  return menuOpen || chatOpen || classOpen || qizzOpen || yardGameOpen || dialogOpen || lanternWishOpen || catGameOpen || galleryOpen
    || caroPanelOpen || !!caroIncoming || !!caroGame
    || landscapeRequired || (!$('intro').hidden && !started);
}
function formFocusBlocksKeys() {
  const ae = document.activeElement;
  if (!ae || ae === document.body || ae === canvas) return false;
  const tag = ae.tagName;
  if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') return false;
  return !ae.closest('[hidden]');
}
function releaseGameFocus() {
  const ae = document.activeElement;
  if (ae?.blur && ae !== document.body) ae.blur();
}

function toggleOverview() {
  if (!started || uiBlocksGame()) return;
  overviewOn = !overviewOn;
  const button = $('overviewBtn');
  button.setAttribute('aria-pressed', String(overviewOn));
  button.textContent = overviewOn ? '↩ Trở về' : '🛩 Toàn cảnh';
  button.title = overviewOn ? 'Trở về góc nhìn nhân vật (phím V)' : 'Xem toàn bộ khuôn viên (phím V)';
  toast(
    overviewOn
      ? 'Đang xem toàn cảnh từ trên cao — camera tự động xoay quanh trường; bấm V hoặc nút Trở về để quay lại.'
      : 'Đã trở về góc nhìn nhân vật.',
    3000,
  );
}
 $('overviewBtn').addEventListener('click', toggleOverview);

let lastFireworksAt = -Infinity;
addEventListener('keydown', e => {
  if (lanternWishOpen && e.code === 'Escape') {
    closeLanternWish();
    e.preventDefault();
    return;
  }
  if (!started || menuOpen || catGameOpen || landscapeRequired || formFocusBlocksKeys()) return;
  if (caroIncoming || caroPanelOpen || caroGame) {
    if (e.code === 'Escape') {
      if (caroIncoming) answerCaroInvite(false);
      else if (caroGame) leaveCaroGame();
      else closeCaroInvitePanel();
    }
    return;
  }
  if ((qizzOpen || yardGameOpen) && e.code !== 'KeyE' && e.code !== 'Escape') return;
  if (e.code === 'KeyE' || e.code === 'Enter') { if (!e.repeat) use(); e.preventDefault(); return; }
  if (e.code === 'Escape') {
    if (qizzOpen) closeQizzGame();
    else if (yardGameOpen) closeYardGames();
    else if (lanternWishOpen) closeLanternWish();
    else closeDialog();
    return;
  }
  if (e.code === 'KeyM') { mapOn = !mapOn; $('minimap').hidden = !mapOn; return; }
  if (e.code === 'KeyT' && started && !menuOpen) { openChat(); e.preventDefault(); return; }
  if (e.code === 'KeyC' && started && !menuOpen) { openClass(); e.preventDefault(); return; }
  if (e.code === 'KeyV' && !e.repeat) { toggleOverview(); e.preventDefault(); return; }
  if (e.code === 'KeyP' && !e.repeat) {
    const now = performance.now();
    if (now - lastFireworksAt >= 5000) {
      lastFireworksAt = now;
      fireworks.launch();
      mp.act('fireworks');
      toast('Pháo hoa trên sân khấu!', 1800);
    }
    e.preventDefault();
    return;
  }
  if (e.code === 'Digit5' && !e.repeat) {
    playerHeartT = 1.1;
    const rightX = Math.cos(player.facing), rightZ = -Math.sin(player.facing);
    hearts.pop(player.pos.x + rightX * 0.48, player.feetY + 1.85, player.pos.z + rightZ * 0.48);
    mp.act('heart');
    e.preventDefault();
    return;
  }
  if (e.code === 'Space') { queueJump(); e.preventDefault(); return; }
  if (e.code === 'Digit1' && !e.repeat) { setPlayerPose('sit'); e.preventDefault(); return; }
  if (e.code === 'Digit2' && !e.repeat) { setPlayerPose('lie'); e.preventDefault(); return; }
  if (e.code === 'Digit3' && !e.repeat) { setPlayerPose('dance'); e.preventDefault(); return; }
  if (e.code === 'Digit4' && !e.repeat) { triggerClap(); e.preventDefault(); return; }
  if (e.code === 'KeyB' && !e.repeat) { dismountBikeAnywhere(); e.preventDefault(); return; }
  if (e.code === 'Digit0' && !e.repeat) { clearPlayerPose(); e.preventDefault(); return; }
  keys.add(e.code);
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

const joy = { id: null, x: 0, y: 0 };
const JOY_R = 52;
const look = { id: null, x: 0, y: 0 };
const joyEl = $('joy');

function joyCenter() {
  const r = joyEl.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
function setJoyFromPointer(cx, cy) {
  const c = joyCenter();
  let dx = cx - c.x;
  let dy = cy - c.y;
  const l = Math.hypot(dx, dy);
  const max = JOY_R - 4;
  if (l > max) { dx *= max / l; dy *= max / l; }
  joy.x = dx / max;
  joy.y = dy / max;
  $('knob').style.transform = `translate(${dx}px, ${dy}px)`;
}
function resetJoy() {
  joy.id = null;
  joy.x = 0;
  joy.y = 0;
  $('knob').style.transform = '';
}

function ptrOnUi(el) {
  return el?.closest?.('#hud, #classPanel, #talkInvite, #talkPanel, #chatBar, #dialog, #lanternWish, #galleryView, #intro, #minimap, #mobileBar, #touchBtns, #joy, button, input, textarea, select, a, label');
}

const pinchPts = new Map();
const pinch = { base: null, dist0: 7 };
function syncPinchBase() {
  if (pinchPts.size !== 2) { pinch.base = null; return; }
  const [a, b] = [...pinchPts.values()];
  pinch.base = Math.hypot(a.x - b.x, a.y - b.y);
  pinch.dist0 = dist;
}
function applyPinch() {
  if (pinchPts.size !== 2 || pinch.base == null || pinch.base < 1) return;
  const [a, b] = [...pinchPts.values()];
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  dist = clamp(pinch.dist0 * (d / pinch.base), 2.5, 18);
}
function trackPinch(e, down) {
  if (!started || e.pointerType !== 'touch') return;
  if (down && ptrOnUi(e.target)) return;
  if (down) pinchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  else pinchPts.delete(e.pointerId);
  syncPinchBase();
}

joyEl.addEventListener('pointerdown', e => {
  if (!started || uiBlocksGame() || !document.body.classList.contains('touch')) return;
  unlockAudio();
  e.preventDefault();
  e.stopPropagation();
  joy.id = e.pointerId;
  setJoyFromPointer(e.clientX, e.clientY);
  try { joyEl.setPointerCapture(e.pointerId); } catch { /* ignore */ }
});
canvas.addEventListener('pointerdown', e => {
  trackPinch(e, true);
  if (!started || uiBlocksGame() || ptrOnUi(e.target)) return;
  unlockAudio();
  if (e.pointerType === 'touch' && document.body.classList.contains('touch')) {
    if (e.clientX < innerWidth * 0.42) return;
  }
  if (look.id === null) {
    Object.assign(look, { id: e.pointerId, x: e.clientX, y: e.clientY });
  }
  try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
});
addEventListener('pointermove', e => {
  if (pinchPts.has(e.pointerId)) {
    pinchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    applyPinch();
  }
  if (e.pointerId === joy.id) setJoyFromPointer(e.clientX, e.clientY);
  else if (e.pointerId === look.id) {
    const k = e.pointerType === 'touch' ? 0.008 : 0.005;
    yaw -= (e.clientX - look.x) * k;
    pitch = clamp(pitch + (e.clientY - look.y) * k * 0.8, -0.15, 1.3);
    look.x = e.clientX;
    look.y = e.clientY;
  }
});
function endPointer(e) {
  trackPinch(e, false);
  if (e.pointerId === joy.id) resetJoy();
  if (e.pointerId === look.id) look.id = null;
}
addEventListener('pointerup', endPointer);
addEventListener('pointercancel', endPointer);
addEventListener('wheel', e => {
  if (!started || uiBlocksGame() || ptrOnUi(e.target)) return;
  dist = clamp(dist + e.deltaY * 0.01, 2.5, 18);
  e.preventDefault();
}, { passive: false });
$('btnUse').addEventListener('pointerdown', e => { e.preventDefault(); use(); });
$('btnJump').addEventListener('pointerdown', e => { e.preventDefault(); queueJump(); unlockAudio(); });
$('btnDismount').addEventListener('pointerdown', e => { e.preventDefault(); dismountBikeAnywhere(); });
const mbMap = $('mbMap');
if (mbMap) mbMap.addEventListener('click', () => { mapOn = !mapOn; $('minimap').hidden = !mapOn; });
const mbPose = $('mbPose');
if (mbPose) mbPose.addEventListener('click', () => { unlockAudio(); cyclePlayerPose(); });
const mbChat = $('mbChat');
if (mbChat) mbChat.addEventListener('click', () => openChat());
const mbClass = $('mbClass');
if (mbClass) mbClass.addEventListener('click', () => (classOpen ? closeClass() : openClass()));
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
mountCatGame({
  button: $('catGameBtn'),
  getProfile: () => profile,
  onOpen() { catGameOpen = true; keys.clear(); },
  onClose() { catGameOpen = false; releaseGameFocus(); },
});

// ---------- UI ----------
let toastTimer;
function toast(text, ms = 2600) {
  const t = $('toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), ms);
}

function setupBackgroundMusic() {
  const button = $('musicButton');
  const volume = $('musicVolume');
  const volumeLabel = $('musicVolumeLabel');
  const audio = new Audio();
  const volumeKey = 'ninhgiang-music-volume';
  const tracks = [
    { name: 'Xe Đạp (Thuỳ Chi Ft. M4U Piano Cover)', src: new URL('../audio/Xe Đạp (Thuỳ Chi Ft. M4U Piano Cover).mp3', import.meta.url).href },
    { name: 'Những em bé Mặt Trời', src: new URL('../audio/Những em bé Mặt Trời.mp3', import.meta.url).href },
    { name: 'Ngày Ấy Bạn Và Tôi (HITStory Live Version)', src: new URL('../audio/Ngày Ấy Bạn Và Tôi (HITStory Live Version).mp3', import.meta.url).href },
    { name: 'Cho Tôi Xin Một Vé Đi Tuổi Thơ (HITStory Live Version)', src: new URL('../audio/Cho Tôi Xin Một Vé Đi Tuổi Thơ (HITStory Live Version).mp3', import.meta.url).href },
    { name: 'Buồn Thì Cứ Khóc Đi', src: new URL('../audio/Buồn Thì Cứ Khóc Đi.mp3', import.meta.url).href },
  ];
  let trackIndex = -1;
  let shuffledOrder = [];
  let shuffledPosition = 0;
  audio.preload = 'none';

  function shuffleTrackOrder() {
    shuffledOrder = tracks.map((_, index) => index);
    for (let i = shuffledOrder.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledOrder[i], shuffledOrder[j]] = [shuffledOrder[j], shuffledOrder[i]];
    }
    if (trackIndex >= 0 && shuffledOrder[0] === trackIndex && shuffledOrder.length > 1) {
      [shuffledOrder[0], shuffledOrder[1]] = [shuffledOrder[1], shuffledOrder[0]];
    }
    shuffledPosition = 0;
  }

  function getRandomTrackIndex() {
    if (shuffledPosition >= shuffledOrder.length) shuffleTrackOrder();
    return shuffledOrder[shuffledPosition++];
  }

  shuffleTrackOrder();

  const savedVolume = localStorage.getItem(volumeKey);
  const parsedVolume = savedVolume === null ? NaN : Number(savedVolume);
  if (Number.isFinite(parsedVolume) && parsedVolume >= 0 && parsedVolume <= 100) {
    volume.value = String(parsedVolume);
  }
  const syncVolume = () => {
    const percent = Number(volume.value);
    audio.volume = percent / 100;
    volumeLabel.value = `${percent}%`;
    localStorage.setItem(volumeKey, String(percent));
  };
  syncVolume();

  function playTrack(index) {
    trackIndex = index % tracks.length;
    const track = tracks[trackIndex];
    audio.src = track.src;
    audio.volume = Number(volume.value) / 100;
    audio.play().catch(error => {
      console.error(`Background music playback failed for "${track.name}":`, error);
      button.title = 'Bấm để phát nhạc nền';
      toast('Không tự phát được nhạc. Bấm nút nốt nhạc để thử lại.', 4000);
    });
  }

  function startPlaylist() {
    if (!audio.paused) return;
    if (audio.src) {
      audio.play().catch(error => {
        console.error('Background music playback failed:', error);
        toast('Không phát được nhạc nền.', 4000);
      });
    } else {
      playTrack(getRandomTrackIndex());
    }
  }

  button.addEventListener('click', () => {
    if (audio.paused) startPlaylist();
    else audio.pause();
  });
  volume.addEventListener('input', syncVolume);
  audio.addEventListener('ended', () => {
    playTrack(getRandomTrackIndex());
  });
  audio.addEventListener('playing', () => {
    button.classList.add('is-playing');
    button.title = `Đang phát: ${tracks[trackIndex].name} · bấm để tạm dừng`;
  });
  audio.addEventListener('pause', () => {
    button.classList.remove('is-playing');
    button.title = `Đã tạm dừng: ${tracks[trackIndex].name} · bấm để phát tiếp`;
  });
  audio.addEventListener('error', () => {
    if (!audio.currentSrc) return;
    console.error(`Background music file could not be decoded: ${tracks[trackIndex].name}`, audio.error);
    toast(`Không đọc được bài "${tracks[trackIndex].name}".`, 4000);
  });

  return startPlaylist;
}
const startBackgroundMusic = setupBackgroundMusic();

function showDialog(title, text, kicker = '', showDonation = false) {
  $('dlgKicker').textContent = kicker;
  $('dlgTitle').textContent = title;
  $('dlgText').textContent = text;
  $('dlgDonation').hidden = !showDonation;
  $('dialog').hidden = false;
  dialogOpen = true;
}
function closeDialog() {
  $('dialog').hidden = true;
  dialogOpen = false;
}
$('dlgClose').addEventListener('click', closeDialog);

let selectedLanternWish = '';

function openLanternWish() {
  lanternWishOpen = true;
  selectedLanternWish = '';
  $('lanternCustom').value = '';
  $('lanternPresets').querySelectorAll('button').forEach(b => b.classList.remove('active'));
  $('lanternWish').hidden = false;
  setTimeout(() => $('lanternCustom').focus(), 50);
}

function closeLanternWish() {
  lanternWishOpen = false;
  $('lanternWish').hidden = true;
  releaseGameFocus();
}

$('lanternWishClose').addEventListener('click', closeLanternWish);
$('lanternDone').addEventListener('click', closeLanternWish);
$('lanternPresets').addEventListener('click', e => {
  const button = e.target.closest('button[data-wish]');
  if (!button) return;
  selectedLanternWish = button.dataset.wish;
  $('lanternCustom').value = '';
  $('lanternPresets').querySelectorAll('button').forEach(b => b.classList.toggle('active', b === button));
});
$('lanternApplyPreset').addEventListener('click', () => {
  selectedLanternWish = 'Chúc thi đỗ Đại học và tương lai tươi sáng';
  $('lanternCustom').value = '';
  $('lanternPresets').querySelectorAll('button').forEach(b => b.classList.remove('active'));
  toast('Đã chọn điều ước chúc thi đỗ và tương lai tươi sáng', 2200);
});
$('lanternCustom').addEventListener('input', () => {
  if ($('lanternCustom').value.trim()) {
    selectedLanternWish = '';
    $('lanternPresets').querySelectorAll('button').forEach(b => b.classList.remove('active'));
  }
});
$('lanternLaunch').addEventListener('click', () => {
  const wish = $('lanternCustom').value.trim() || selectedLanternWish;
  if (!wish) {
    toast('Hãy chọn hoặc viết một điều ước trước khi thả đèn.', 2600);
    return;
  }
  world.launchLantern(wish);
  unlockAudio();
  chimeSound();
  mp.act('lantern');
  closeLanternWish();
  toast(`Đèn trời mang ước mơ: "${wish}" bay lên bầu trời`, 4200);
});

function escapeHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
const NEAR_CHAT_MAX = 24;
function appendNearChat(who, text, me = false) {
  const log = $('nearChatLog');
  if (!log) return;
  const li = document.createElement('li');
  if (me) li.className = 'me';
  li.innerHTML = `<b>${escapeHtml(who)}</b>: ${escapeHtml(text)}`;
  log.appendChild(li);
  while (log.children.length > NEAR_CHAT_MAX) log.removeChild(log.firstChild);
  log.scrollTop = log.scrollHeight;
}
function openChat() {
  chatOpen = true;
  $('chatBar').hidden = false;
  $('chatInput').focus();
}
function closeChat() {
  chatOpen = false;
  $('chatBar').hidden = true;
  releaseGameFocus();
}
let netHintShown = false;
let lastOnlineN = 1;
const IDLE_DISCONNECT_MS = 3 * 60_000;
let netStatus = 'offline';
let idleTimer = null;
let idleDisconnected = false;

function resetIdleTimer() {
  clearTimeout(idleTimer);
  if (!started || netStatus === 'solo' || idleDisconnected) return;
  idleTimer = setTimeout(() => {
    if (!started || netStatus === 'solo') return;
    idleDisconnected = true;
    $('afkNotice').hidden = false;
    mp.disconnect();
  }, IDLE_DISCONNECT_MS);
}

function recordUserActivity(e) {
  if (!started || idleDisconnected) return;
  if (e.type === 'pointermove' && !e.buttons && e.pointerType !== 'touch') return;
  resetIdleTimer();
}

document.addEventListener('pointerdown', recordUserActivity);
document.addEventListener('pointermove', recordUserActivity);
document.addEventListener('keydown', recordUserActivity);
document.addEventListener('wheel', recordUserActivity);

function setNetStatus(s) {
  netStatus = s;
  const dot = $('netDot');
  dot.className = 'dot ' + (s === 'online' ? 'on' : s === 'connecting' ? 'wait' : s === 'solo' ? 'solo' : 'off');
  const box = dot.closest('.online');
  if (box) {
    if (s === 'online') box.title = 'Đã vào sân chung — đứng gần (sân, cổng, hành lang) để thấy nhân vật';
    else if (s === 'solo') box.title = 'Chơi một mình — dùng npm run dev (cổng 8787), không mở ?nosync';
    else if (s === 'connecting') box.title = 'Đang nối máy chủ…';
    else box.title = 'Mất kết nối — tự thử lại sau vài giây';
  }
  if (s === 'solo') $('onlineN').textContent = '1';
  else if (s === 'offline') $('onlineN').textContent = '!';
  if (idleDisconnected) {
    const button = $('afkReconnect');
    button.disabled = s === 'connecting';
    button.textContent = s === 'connecting' ? 'Đang kết nối…' : 'Kết nối lại ngay';
    if (s === 'online') {
      idleDisconnected = false;
      $('afkNotice').hidden = true;
      resetIdleTimer();
    }
  }
  if (s === 'online' && mathOpen && !mp.mathJoin()) {
    $('mathMessage').textContent = 'Đang nối lại phòng Math Game…';
  } else if (s === 'offline' && mathOpen) {
    $('mathMessage').textContent = 'Mất kết nối phòng chơi — đang thử kết nối lại.';
  }
}
function visibleRemotes() {
  let n = 0;
  for (const r of mp.remotes.values()) if (r.seeded && r.char?.root?.visible) n++;
  return n;
}
function setOnline(n) {
  lastOnlineN = n;
  $('onlineN').textContent = String(n);
  tunePerfForCrowd(n);
  if (!netHintShown && n > 1) {
    netHintShown = true;
    const v = visibleRemotes();
    toast(
      v > 0
        ? `Có ${n} người trên sân — đang thấy ${v} bạn gần đây.`
        : `Có ${n} người online — đi cổng/sân/hành lang chính để gặp (khoảng 70m).`,
      5200,
    );
  }
}

function remoteBell(kind) {
  if (kind === 'drum') {
    drumSound();
    toast('Ai đó vừa đánh trống — vào lớp!');
    for (const n of npcs) if (!n.static) { n.bellT = 14; n.mode = 'class'; n.target = pickTarget(n); n.wait = 0; }
  } else if (kind === 'keng') {
    kengSound();
    toast('Ai đó vừa đánh kẻng — ra chơi!');
    for (const n of npcs) if (!n.static) { n.bellT = 12; n.mode = 'play'; n.target = pickTarget(n); n.wait = 0; }
  }
}

const mp = createMultiplayer({
  scene,
  col,
  getProfile: () => profile,
  getPlayer: () => player,
  callbacks: {
    onStatus: setNetStatus,
    onOnline: setOnline,
    onMathGame: renderMathGame,
    onMathGameProgress(progress) {
      if (!mathState) return;
      mathState.answerCount = progress.answerCount;
      mathState.playerCount = progress.playerCount;
      if (mathOpen) {
        $('mathPlayerCount').textContent = `${progress.playerCount}/${mathState.capacity} người`;
        $('mathMessage').textContent = `Đã trả lời ${progress.answerCount}/${progress.playerCount} người chơi.`;
      }
    },
    onMathGameAnswer(choice) {
      if (!mathState) return;
      mathState.myChoice = choice;
      mathPendingChoice = null;
      updateMathChoiceControls(mathState);
      if (mathOpen) $('mathAnswerCount').textContent = 'Đã ghi nhận câu trả lời của bạn.';
    },
    onMathGameError(msg) {
      mathPendingChoice = null;
      if (mathOpen) {
        $('mathMessage').textContent = msg;
        if (mathState) updateMathChoiceControls(mathState);
      }
    },
    onCaroPlayers(players) {
      caroPlayers = players;
      if (caroPanelOpen) renderCaroPlayers();
    },
    onCaroCurrent(game) {
      if (game && !caroGame) showCaroGame(game);
    },
    onCaroInvite: showCaroInvite,
    onCaroInviteSent(m) {
      const previous = caroOutgoing.get(m.id);
      if (previous?.timer) clearTimeout(previous.timer);
      const timer = setTimeout(() => {
        caroOutgoing.delete(m.id);
        if (caroPanelOpen) renderCaroPlayers();
        toast('Lời mời đấu Caro đã hết hạn.', 2500);
      }, 30_000);
      caroOutgoing.set(m.id, { inviteId: m.inviteId, timer });
      if (caroPanelOpen) renderCaroPlayers();
      toast('Đã gửi lời mời đấu cờ Caro.', 2500);
    },
    onCaroDeclined(m) {
      clearCaroOutgoing(m.id);
      const remote = mp.remotes.get(m.id);
      toast(`${remoteName(remote)} đã từ chối lời mời Caro.`, 3000);
      if (caroPanelOpen) renderCaroPlayers();
    },
    onCaroState: showCaroGame,
    onCaroEnd(m) {
      if (m.inviteId) {
        clearCaroOutgoingByInvite(m.inviteId);
        if (caroIncoming?.inviteId === m.inviteId) clearCaroIncoming();
        const message = m.reason === 'expired' ? 'Lời mời đấu Caro đã hết hạn.' : 'Lời mời đấu Caro đã kết thúc.';
        toast(message, 2500);
      }
      if (m.gameId && caroGame?.id === m.gameId) {
        caroGame = null;
        $('caroOnlineGame').hidden = true;
        toast(m.reason === 'offline' ? 'Đối thủ đã rời sân. Ván Caro kết thúc.' : 'Ván Caro đã kết thúc.', 3000);
        releaseGameFocus();
      }
      if (caroPanelOpen) mp.caroList();
    },
    onCaroError(msg) {
      $('caroInviteStatus').textContent = msg;
      toast(msg, 3500);
      if (caroPanelOpen) mp.caroList();
    },
    onError: msg => toast(msg, 3500),
    onChat(m) {
      if (m.id === mp.myId) {
        sayOwn(m.text);
        return;
      }
      const r = mp.remotes.get(m.id);
      const who = r?.profile?.name || 'Bạn';
      const short = who.split(/\s+/).pop() || who;
      appendNearChat(short, m.text);
      if (!chatOpen) toast(`${short}: ${m.text}`, 3200);
    },
    onAct(m) {
      const r = mp.remotes.get(m.id);
      if (m.kind === 'fireworks') {
        fireworks.launch();
        return;
      }
      if (m.kind === 'heart' && r?.seeded) {
        r.heartT = 1.1;
        const rightX = Math.cos(r.facing), rightZ = -Math.sin(r.facing);
        hearts.pop(r.pos.x + rightX * 0.48, r.feetY + 1.85, r.pos.z + rightZ * 0.48);
        return;
      }
      if (m.kind === 'clap' && r) {
        r.clapT = 2.2;
        return;
      }
      remoteBell(m.kind);
    },
    onBikeSeat(m) {
      if (pendingBikeDriverId === m.driverId) {
        pendingBikeDriverId = null;
        clearTimeout(pendingBikeSeatTimer);
      }
      if (m.driverId === mp.myId) {
        player.passengerId = m.seated ? m.passengerId : null;
        toast(m.seated ? 'Có bạn đang ngồi ghế sau xe của bạn.' : 'Bạn ngồi sau đã xuống xe.', 2200);
      }
      if (m.passengerId === mp.myId) {
        if (m.seated) {
          player.passengerOf = m.driverId;
          player.pose = null;
          player.vel.set(0, 0, 0);
          player.vy = 0;
        } else if (player.passengerOf === m.driverId) {
          leaveBikePassenger(false);
        }
      }
    },
    onBikeSeatError(msg) {
      pendingBikeDriverId = null;
      clearTimeout(pendingBikeSeatTimer);
      toast(msg || 'Không thể ngồi ghế sau lúc này.', 3000);
    },
    onClassJoined(cls, history, members, meta = {}) {
      classUnread = 0;
      updateClassBadge();
      showClassRoom(cls, history, members);
      setClsJoinStatus(`Đã vào lớp ${cls.className} · ${cls.year}–${+cls.year + 3}`);
      const msg = meta.auto
        ? `Tự động vào lớp ${cls.className} · niên khóa ${cls.year}–${+cls.year + 3}`
        : `Đã vào lớp ${cls.className} · niên khóa ${cls.year}–${+cls.year + 3}`;
      if (!classOpen) toast(msg, meta.auto ? 3800 : 3000);
    },
    onClassMembers: renderClassMembers,
    onClassMsg(msg) {
      appendClassMsg(msg);
      if (msg.from !== mp.myId) sayOwnOnRemote(msg);
      if (!classOpen && msg.from !== mp.myId) {
        classUnread++;
        updateClassBadge();
        toast(`[Lớp ${mp.classInfo?.className}] ${msg.name.split(/\s+/).pop()}: ${msg.text}`, 3500);
      }
    },
    onClassErr(msg) {
      setClsJoinStatus(msg, true);
      toast(msg, 3800);
      if (!mp.classInfo) showClassSetup();
    },
    onTalkReq: showTalkInvite,
    onTalkStart: startTalk,
    onTalkDecline(m) {
      const r = mp.remotes.get(m.id);
      toast(m.why === 'busy' ? `${remoteName(r)} đang trò chuyện với người khác.` : `${remoteName(r)} chưa muốn trò chuyện lúc này.`, 3500);
    },
    onTalkMsg(m) {
      if (!talk || m.from !== talk.peer) return;
      const label = m.name?.split(/\s+/).pop() || talk.name;
      appendTalk(label, m.text);
    },
    onTalkEnd() {
      if (!talk) return;
      toast(`${talk.name} đã kết thúc trò chuyện.`, 3000);
      closeTalk();
    },
    onRtc: d => voice.onSignal(d),
    onJoin(m) {
      const who = m.profile?.name?.split(/\s+/).pop() || 'ai đó';
      toast(`${who} vừa vào sân trường`, 2200);
      if (caroPanelOpen) mp.caroList();
    },
    onLeave(m) {
      clearCaroOutgoing(m.id);
      if (caroPanelOpen) mp.caroList();
    },
  },
});

function openCaroInvitePanel() {
  if (!started || caroGame) return;
  if (caroPanelOpen) { closeCaroInvitePanel(); return; }
  freezeCaroControls();
  caroPanelOpen = true;
  $('caroInvitePanel').hidden = false;
  $('caroInviteStatus').textContent = 'Đang tải danh sách người chơi…';
  $('caroPlayerList').replaceChildren();
  if (!mp.caroList()) $('caroInviteStatus').textContent = 'Cần kết nối máy chủ để mời đấu online.';
  releaseGameFocus();
}

function closeCaroInvitePanel() {
  caroPanelOpen = false;
  $('caroInvitePanel').hidden = true;
  releaseGameFocus();
}

function clearCaroOutgoing(id) {
  const pending = caroOutgoing.get(id);
  if (!pending) return;
  clearTimeout(pending.timer);
  caroOutgoing.delete(id);
}

function freezeCaroControls() {
  keys.clear();
  jumpQueued = false;
  jumpQueuedUntil = 0;
}

function clearCaroOutgoingByInvite(inviteId) {
  for (const [id, pending] of caroOutgoing) {
    if (pending.inviteId === inviteId) clearCaroOutgoing(id);
  }
}

function renderCaroPlayers() {
  if (!caroPanelOpen) return;
  const list = $('caroPlayerList');
  list.replaceChildren();
  if (!caroPlayers.length) {
    $('caroInviteStatus').textContent = 'Hiện chưa có người chơi nào online.';
    return;
  }
  const available = caroPlayers.filter(person => !person.busy && !caroOutgoing.has(person.id)).length;
  $('caroInviteStatus').textContent = `${caroPlayers.length} người online · ${available} người có thể mời`;
  for (const person of caroPlayers) {
    const row = document.createElement('li');
    row.className = 'caro-player-row';
    const details = document.createElement('span');
    details.className = 'caro-player-details';
    const name = document.createElement('b');
    name.textContent = person.name;
    const info = document.createElement('small');
    info.textContent = person.info || '';
    details.append(name, info);
    const action = document.createElement('button');
    action.type = 'button';
    const pending = caroOutgoing.get(person.id);
    action.textContent = person.busy ? 'Đang chơi' : pending ? 'Đã gửi' : 'Thách đấu';
    action.disabled = person.busy || !!pending;
    action.addEventListener('click', () => {
      if (!mp.caroInvite(person.id)) {
        $('caroInviteStatus').textContent = 'Chưa kết nối máy chủ. Hãy thử lại khi online.';
        return;
      }
      action.disabled = true;
      action.textContent = 'Đang gửi…';
    });
    row.append(details, action);
    list.appendChild(row);
  }
}

function clearCaroIncoming() {
  if (caroIncomingTimer) clearTimeout(caroIncomingTimer);
  caroIncomingTimer = null;
  caroIncoming = null;
  $('caroIncoming').hidden = true;
}

function showCaroInvite(message) {
  if (!message?.inviteId) return;
  if (caroIncoming || caroGame) {
    mp.caroAnswer(message.inviteId, false);
    return;
  }
  freezeCaroControls();
  caroIncoming = message;
  $('caroIncomingText').textContent = `${message.name} (${message.info || 'đang online'}) mời bạn đấu cờ Caro.`;
  $('caroIncoming').hidden = false;
  chimeSound();
  if (caroIncomingTimer) clearTimeout(caroIncomingTimer);
  caroIncomingTimer = setTimeout(() => answerCaroInvite(false), 30_000);
}

function answerCaroInvite(accepted) {
  if (!caroIncoming) return;
  const inviteId = caroIncoming.inviteId;
  clearCaroIncoming();
  if (!mp.caroAnswer(inviteId, accepted)) {
    toast('Chưa kết nối máy chủ; không thể trả lời lời mời.', 3000);
    return;
  }
  if (!accepted) toast('Đã từ chối lời mời Caro.', 2200);
}

function showCaroGame(game) {
  if (!game?.id || !Array.isArray(game.cells) || game.cells.length !== 225) return;
  freezeCaroControls();
  clearCaroIncoming();
  const opponentId = game.xId === mp.myId ? game.oId : game.xId;
  clearCaroOutgoing(opponentId);
  caroGame = game;
  caroPanelOpen = false;
  $('caroInvitePanel').hidden = true;
  $('caroOnlineGame').hidden = false;
  $('caroGameTitle').textContent = `${game.xName} vs ${game.oName}`;
  const status = $('caroGameStatus');
  if (game.status === 'finished') {
    status.textContent = game.winner === 'draw'
      ? 'Ván cờ hòa.'
      : game.winner === game.yourMark ? 'Bạn thắng!' : 'Bạn thua.';
  } else {
    status.textContent = game.turn === game.yourMark
      ? `Đến lượt bạn (${game.yourMark}).`
      : `Đang chờ ${game.turn === 'X' ? game.xName : game.oName} đi…`;
  }
  const board = $('caroGameBoard');
  board.replaceChildren();
  for (let i = 0; i < game.cells.length; i++) {
    const mark = game.cells[i];
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = `caro-online-cell${mark ? ` mark-${mark}` : ''}`;
    cell.textContent = mark;
    cell.setAttribute('role', 'gridcell');
    cell.setAttribute('aria-label', `Hàng ${Math.floor(i / 15) + 1}, cột ${i % 15 + 1}${mark ? `: ${mark}` : ''}`);
    cell.disabled = game.status !== 'active' || game.turn !== game.yourMark || !!mark;
    cell.addEventListener('click', () => {
      if (!mp.caroMove(game.id, i)) toast('Mất kết nối máy chủ; chưa gửi được nước đi.', 2500);
    });
    board.appendChild(cell);
  }
  releaseGameFocus();
}

function leaveCaroGame() {
  if (!caroGame) return;
  const gameId = caroGame.id;
  caroGame = null;
  $('caroOnlineGame').hidden = true;
  mp.caroEnd(gameId);
  releaseGameFocus();
  if (caroPanelOpen) mp.caroList();
}

$('caroInviteBtn').addEventListener('click', openCaroInvitePanel);
$('mbCaro').addEventListener('click', openCaroInvitePanel);
$('caroInviteClose').addEventListener('click', closeCaroInvitePanel);
$('caroIncoming').addEventListener('click', e => {
  if (e.target === $('caroIncoming')) answerCaroInvite(false);
});
$('caroAccept').addEventListener('click', () => answerCaroInvite(true));
$('caroDecline').addEventListener('click', () => answerCaroInvite(false));
$('caroGameEnd').addEventListener('click', leaveCaroGame);

function ensureMathJax() {
  if (window.MathJax?.typesetPromise) {
    mathJaxReady = true;
    return Promise.resolve(window.MathJax);
  }
  if (!mathJaxPromise) {
    window.MathJax = {
      tex: { inlineMath: [['\\(', '\\)']] },
      startup: { typeset: false },
    };
    mathJaxPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-chtml.js';
      script.async = true;
      script.onload = () => {
        const mathJax = window.MathJax;
        Promise.resolve(mathJax.startup?.promise).then(() => {
          if (typeof mathJax.typesetPromise !== 'function') {
            reject(new Error('MathJax did not initialize'));
          } else {
            mathJaxReady = true;
            resolve(mathJax);
          }
        }, reject);
      };
      script.onerror = () => reject(new Error('MathJax could not be loaded'));
      document.head.appendChild(script);
    }).catch(error => {
      mathJaxPromise = null;
      throw error;
    });
  }
  return mathJaxPromise;
}

async function typesetMath() {
  const status = $('mathFormulaStatus');
  status.hidden = false;
  status.textContent = 'Đang tải công thức toán…';
  try {
    const mathJax = await ensureMathJax();
    const content = $('mathQuestionView');
    await mathJax.typesetPromise([content]);
    status.hidden = true;
  } catch (error) {
    console.error('Math Game formula rendering failed:', error);
    status.textContent = 'Không tải được bộ hiển thị công thức. Kiểm tra kết nối mạng rồi mở lại trò chơi.';
  }
}

function showMathQuestion(state) {
  const question = INTEGRAL_QUESTIONS[state.questionIndex];
  if (!question) return;
  window.MathJax?.typesetClear?.([$('mathQuestionView')]);
  $('mathLevel').textContent = question.level;
  $('mathPrompt').textContent = question.prompt;
  const choices = $('mathChoices');
  choices.replaceChildren();
  question.choices.forEach((text, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'math-choice';
    button.dataset.choice = String(index);
    const letter = document.createElement('span');
    letter.className = 'math-choice-letter';
    letter.textContent = String.fromCharCode(65 + index);
    const formula = document.createElement('span');
    formula.textContent = text;
    button.append(letter, formula);
    button.addEventListener('click', () => submitMathAnswer(index));
    choices.appendChild(button);
  });
  const revealed = state.status === 'reveal';
  const explanation = $('mathExplanation');
  explanation.hidden = !revealed;
  if (revealed) {
    explanation.textContent = `Đáp án: ${question.choices[state.correctIndex]}. ${question.explanation}`;
  }
  updateMathChoiceControls(state);
  typesetMath();
}

function updateMathChoiceControls(state) {
  const revealed = state.status === 'reveal';
  const expired = state.status === 'question' && Date.now() + (state.serverOffset || 0) >= state.deadline;
  for (const button of $('mathChoices').querySelectorAll('.math-choice')) {
    const index = Number(button.dataset.choice);
    const selected = state.myChoice === index || mathPendingChoice === index;
    button.disabled = revealed || state.myChoice != null || mathPendingChoice != null || expired;
    button.classList.toggle('selected', selected);
    button.classList.toggle('correct', revealed && index === state.correctIndex);
    button.classList.toggle('incorrect', revealed && selected && index !== state.correctIndex);
  }
}

function updateMathTimer() {
  if (!mathOpen || mathState?.status !== 'question') return;
  const remaining = Math.max(0, Math.ceil((mathState.deadline - Date.now() - (mathState.serverOffset || 0)) / 1000));
  const timer = $('mathTimer');
  timer.textContent = `${remaining} giây`;
  timer.classList.toggle('urgent', remaining <= 5);
  if (!remaining) {
    $('mathAnswerCount').textContent = 'Hết giờ — đang chờ mở đáp án…';
    updateMathChoiceControls(mathState);
  }
}

function renderMathGame(state) {
  const previous = mathState;
  mathState = state;
  if (state.status === 'lobby' && previous?.status !== 'lobby') mathPerfectCount = 0;
  if (state.status === 'reveal') {
    const revealKey = `${state.questionIndex}:${state.status}`;
    if (mathRenderedKey !== revealKey) {
      const own = state.players.find(player => player.id === state.myId);
      if (own?.correct) mathPerfectCount++;
      mathRenderedKey = revealKey;
    }
  }
  if (state.status === 'finished' && mathPerfectCount === state.questionCount) {
    awardSuperIntellect();
  }
  if (state.status !== 'question' || previous?.status !== 'question' || previous.questionIndex !== state.questionIndex) {
    mathPendingChoice = null;
  }
  if (state.myChoice != null) mathPendingChoice = null;
  if (!mathOpen) return;
  state.serverOffset = state.serverNow - Date.now();
  const question = INTEGRAL_QUESTIONS[state.questionIndex];
  $('mathPlayerCount').textContent = `${state.playerCount}/${state.capacity} người`;
  $('mathRoomStatus').textContent = state.status === 'lobby'
    ? 'Phòng chung · đang chờ bắt đầu'
    : state.status === 'question'
      ? `Câu ${state.questionIndex + 1}/${state.questionCount}`
      : state.status === 'reveal'
        ? `Đáp án câu ${state.questionIndex + 1}`
        : 'Ván chơi đã kết thúc';
  $('mathMessage').textContent = state.status === 'lobby'
    ? state.isParticipant
      ? 'Bạn đã vào phòng chung. Có thể bắt đầu chơi ngay khi sẵn sàng.'
      : 'Ván trước đã kết thúc. Bạn có thể xem bảng điểm.'
    : state.status === 'question'
      ? `Đã trả lời ${state.answerCount}/${state.playerCount} người chơi.`
      : state.status === 'reveal'
        ? 'Đáp án và lời giải đang được hiển thị.'
        : 'Cảm ơn các bạn đã tham gia!';
  $('mathLobby').hidden = state.status !== 'lobby';
  $('mathQuestionView').hidden = state.status !== 'question' && state.status !== 'reveal';
  $('mathFinished').hidden = state.status !== 'finished';
  $('mathRoomHint').textContent = `Phòng chung tối đa ${MATH_GAME_MAX_PLAYERS} người — bất kỳ ai trong phòng cũng có thể bắt đầu.`;
  $('mathProgress').style.width = state.status === 'finished'
    ? '100%'
    : question ? `${((state.questionIndex + 1) / state.questionCount) * 100}%` : '0%';
  $('mathStartAction').hidden = !state.isParticipant || (state.status !== 'lobby' && state.status !== 'finished');
  $('mathStartAction').disabled = !mathJaxReady;
  $('mathStartAction').textContent = state.status === 'finished' ? 'Chơi lại' : 'Bắt đầu ván';
  $('mathAnswerCount').textContent = state.status === 'question'
    ? state.myChoice != null ? 'Đã ghi nhận câu trả lời của bạn.' : 'Chọn một đáp án trước khi hết giờ.'
    : state.status === 'reveal' ? 'Điểm được cộng cho đáp án đúng và nhanh.' : '';
  const players = $('mathPlayers');
  players.replaceChildren();
  state.players.forEach((player, index) => {
    const item = document.createElement('li');
    item.classList.toggle('me', player.id === state.myId);
    item.classList.toggle('disconnected', !player.connected);
    const name = document.createElement('b');
    name.textContent = `${index + 1}. ${player.name}`;
    const score = document.createElement('span');
    score.textContent = ` — ${player.score} điểm${player.connected ? '' : ' · đã rời'}`;
    item.append(name, score);
    players.appendChild(item);
  });
  const key = `${state.status}:${state.questionIndex}`;
  if ((state.status === 'question' || state.status === 'reveal') && key !== mathRenderedKey) {
    mathRenderedKey = key;
    showMathQuestion(state);
  } else if (state.status === 'question' || state.status === 'reveal') {
    updateMathChoiceControls(state);
  }
  updateMathTimer();
}

function submitMathAnswer(choice) {
  if (!mathState || mathState.status !== 'question' || mathState.myChoice != null || mathPendingChoice != null) return;
  mathPendingChoice = choice;
  updateMathChoiceControls(mathState);
  if (!mp.mathAnswer(choice)) {
    mathPendingChoice = null;
    $('mathMessage').textContent = 'Mất kết nối phòng chơi — đang thử kết nối lại.';
    updateMathChoiceControls(mathState);
  }
}

const LOCAL_QUIZZES = {
  history: { title: 'History Game', questions: HISTORY_QUESTIONS },
  english: { title: 'English Game', questions: ENGLISH_QUESTIONS },
};

function shuffleQuizQuestions(questions) {
  const shuffled = [...questions];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function renderLocalQuiz() {
  if (!localQuiz) return;
  const { game, index, score, completed, questions } = localQuiz;
  $('qizzLocalProgress').textContent = completed
    ? `${LOCAL_QUIZZES[game].title} · ${score}/${questions.length} điểm`
    : `${LOCAL_QUIZZES[game].title} · Câu ${index + 1}/${questions.length} · ${score} điểm`;
  const choices = $('qizzLocalChoices');
  choices.replaceChildren();
  const next = $('qizzLocalNext');
  if (completed) {
    $('qizzLocalQuestion').textContent = `Hoàn thành ${LOCAL_QUIZZES[game].title}!`;
    $('qizzLocalFeedback').textContent = `Bạn trả lời đúng ${score}/${questions.length} câu.`;
    if (score === questions.length) awardSuperIntellect();
    next.textContent = 'Chơi lại';
    next.hidden = false;
    return;
  }
  const question = questions[index];
  $('qizzLocalQuestion').textContent = question.prompt;
  $('qizzLocalFeedback').textContent = '';
  next.hidden = true;
  question.choices.forEach((text, choiceIndex) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'math-choice';
    const letter = document.createElement('span');
    letter.className = 'math-choice-letter';
    letter.textContent = String.fromCharCode(65 + choiceIndex);
    const label = document.createElement('span');
    label.textContent = text;
    button.append(letter, label);
    button.addEventListener('click', () => {
      if (localQuiz?.answered) return;
      localQuiz.answered = true;
      const correct = choiceIndex === question.correctIndex;
      if (correct) localQuiz.score++;
      for (const option of choices.querySelectorAll('.math-choice')) {
        const selected = option === button;
        const isCorrect = Number(option.dataset.choice) === question.correctIndex;
        option.disabled = true;
        option.classList.toggle('correct', isCorrect);
        option.classList.toggle('incorrect', selected && !correct);
      }
      $('qizzLocalFeedback').textContent = correct ? 'Chính xác!' : 'Chưa đúng, hãy thử câu tiếp theo.';
      next.textContent = index === questions.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo';
      next.hidden = false;
    });
    button.dataset.choice = String(choiceIndex);
    choices.appendChild(button);
  });
}

function openQizzGame() {
  qizzOpen = true;
  mathOpen = false;
  localQuiz = null;
  $('mathTitle').textContent = 'Qizz Game';
  $('mathGame').hidden = false;
  $('qizzPicker').hidden = false;
  $('qizzLocal').hidden = true;
  $('mathSession').hidden = true;
  $('qizzBackFromMath').hidden = true;
  releaseGameFocus();
}

function backToQizzPicker() {
  mathOpen = false;
  localQuiz = null;
  $('mathTitle').textContent = 'Qizz Game';
  if (mathCountdownTimer) clearInterval(mathCountdownTimer);
  mathCountdownTimer = null;
  $('qizzPicker').hidden = false;
  $('qizzLocal').hidden = true;
  $('mathSession').hidden = true;
  $('qizzBackFromMath').hidden = true;
}

function openLocalQuiz(game) {
  if (!LOCAL_QUIZZES[game]) return;
  qizzOpen = true;
  mathOpen = false;
  localQuiz = {
    game,
    questions: shuffleQuizQuestions(LOCAL_QUIZZES[game].questions),
    index: 0,
    score: 0,
    answered: false,
    completed: false,
  };
  $('mathTitle').textContent = LOCAL_QUIZZES[game].title;
  $('qizzPicker').hidden = true;
  $('qizzLocal').hidden = false;
  $('mathSession').hidden = true;
  $('qizzBackFromMath').hidden = true;
  renderLocalQuiz();
  releaseGameFocus();
}

function advanceLocalQuiz() {
  if (!localQuiz) return;
  if (localQuiz.completed) {
    openLocalQuiz(localQuiz.game);
    return;
  }
  const questionCount = localQuiz.questions.length;
  if (localQuiz.index + 1 >= questionCount) localQuiz.completed = true;
  else {
    localQuiz.index++;
    localQuiz.answered = false;
  }
  renderLocalQuiz();
}

function openMathGame() {
  qizzOpen = true;
  mathOpen = true;
  localQuiz = null;
  $('mathTitle').textContent = 'Math Game';
  mathRenderedKey = '';
  $('mathGame').hidden = false;
  $('qizzPicker').hidden = true;
  $('qizzLocal').hidden = true;
  $('mathSession').hidden = false;
  $('qizzBackFromMath').hidden = false;
  if (mathCountdownTimer) clearInterval(mathCountdownTimer);
  mathCountdownTimer = setInterval(updateMathTimer, 250);
  $('mathMessage').textContent = netStatus === 'solo'
    ? 'Math Game cần kết nối máy chủ. Hãy mở lại khi đang online.'
    : 'Đang nối vào phòng Math Game chung…';
  if (mp.mathJoin()) {
    $('mathMessage').textContent = 'Đang tải phòng Math Game…';
  }
  if (mathState) renderMathGame(mathState);
  $('mathFormulaStatus').hidden = false;
  $('mathFormulaStatus').textContent = 'Đang tải bộ hiển thị công thức…';
  ensureMathJax().then(() => {
    if (!mathOpen) return;
    $('mathFormulaStatus').hidden = true;
    if (mathState) renderMathGame(mathState);
  }).catch(error => {
    console.error('Math Game formula rendering failed:', error);
    if (!mathOpen) return;
    $('mathFormulaStatus').hidden = false;
    $('mathFormulaStatus').textContent = 'Không tải được công thức LaTeX. Kiểm tra mạng rồi đóng và mở lại Math Game.';
    $('mathMessage').textContent = 'Cần tải bộ hiển thị công thức trước khi bắt đầu.';
    if (mathState) renderMathGame(mathState);
  });
}

function openYardGames(game) {
  yardGameOpen = true;
  $('yardGameView').hidden = false;
  keys.clear();
  yardGamesUnmount?.();
  yardGamesUnmount = mountYardGames($('yardGameContent'), $('yardGameTabs'), game);
  releaseGameFocus();
}

function closeYardGames() {
  if (!yardGameOpen) return;
  yardGameOpen = false;
  $('yardGameView').hidden = true;
  yardGamesUnmount?.();
  yardGamesUnmount = null;
  releaseGameFocus();
  canvas.focus?.();
}

function closeQizzGame() {
  qizzOpen = false;
  mathOpen = false;
  localQuiz = null;
  $('mathGame').hidden = true;
  if (mathCountdownTimer) clearInterval(mathCountdownTimer);
  mathCountdownTimer = null;
  mathRenderedKey = '';
}

function mathStartAction() {
  if (!mathState?.isParticipant) return;
  mathPerfectCount = 0;
  mathRenderedKey = '';
  const sent = mathState.status === 'finished' ? mp.mathRematch() : mp.mathStart();
  if (!sent) $('mathMessage').textContent = 'Chưa kết nối được với phòng chơi.';
}

$('mathClose').addEventListener('click', closeQizzGame);
$('qizzBackFromMath').addEventListener('click', backToQizzPicker);
$('qizzBackFromLocal').addEventListener('click', backToQizzPicker);
$('qizzLocalNext').addEventListener('click', advanceLocalQuiz);
for (const button of document.querySelectorAll('[data-qizz-game]')) {
  button.addEventListener('click', () => {
    if (button.dataset.qizzGame === 'math') openMathGame();
    else openLocalQuiz(button.dataset.qizzGame);
  });
}
$('mathStartAction').addEventListener('click', mathStartAction);
$('yardGameClose').addEventListener('click', closeYardGames);
$('afkReconnect').addEventListener('click', () => {
  if (netStatus !== 'connecting') mp.connect();
});
$('galClose')?.addEventListener('click', () => { galleryOpen = false; closeGallery(); releaseGameFocus(); });
$('galClose2')?.addEventListener('click', () => { galleryOpen = false; closeGallery(); releaseGameFocus(); });
$('chatForm').addEventListener('submit', e => {
  e.preventDefault();
  const text = $('chatInput').value.trim();
  if (!text) return;
  if (mp.chat(text)) {
    $('chatInput').value = '';
    const me = profile.name?.split(/\s+/).pop() || 'Bạn';
    appendNearChat(me, text, true);
    $('chatInput').focus();
  } else toast('Chưa kết nối máy chủ', 3000);
});
$('chatClose').addEventListener('click', closeChat);

// ---------- trò chuyện riêng 1-1 (mời → đồng ý) + gọi thoại ----------
let talk = null, invite = null, inviteTimer = 0, ownBubble = null, ownBubbleTimer = 0;
const remoteName = r => (r?.profile ? (r.profile.name || tagLines(r.profile)[0]) : 'Bạn ấy');
function sayOwn(text) {
  if (ownBubble) player.char.root.remove(ownBubble);
  ownBubble = speechBubble(text);
  ownBubble.position.y += 0.45;
  player.char.root.add(ownBubble);
  clearTimeout(ownBubbleTimer);
  ownBubbleTimer = setTimeout(() => { player.char.root.remove(ownBubble); ownBubble = null; }, 7000);
}
function sayOwnOnRemote(m) {
  const r = mp.remotes.get(m.from);
  if (r) r.chat = { text: m.text, until: performance.now() + 7_000 };
}
function showTalkInvite(m) {
  if (talk || invite) { mp.talkAnswer(m.from, false); return; }
  invite = m;
  $('tiText').textContent = `${m.name} (${m.info}) muốn trò chuyện với bạn.`;
  $('talkInvite').hidden = false;
  chimeSound();
  clearTimeout(inviteTimer);
  inviteTimer = setTimeout(() => answerInvite(false), 30000);
}
function answerInvite(ok) {
  if (!invite) return;
  mp.talkAnswer(invite.from, ok);
  invite = null;
  clearTimeout(inviteTimer);
  $('talkInvite').hidden = true;
  releaseGameFocus();
}
$('tiYes').addEventListener('click', () => answerInvite(true));
$('tiNo').addEventListener('click', () => answerInvite(false));
function appendTalk(name, text, cls = '') {
  const li = document.createElement('li');
  li.className = cls;
  if (name) {
    const b = document.createElement('b');
    b.textContent = name + ': ';
    li.append(b, text);
  } else li.textContent = text;
  $('tpLog').appendChild(li);
  $('tpLog').scrollTop = $('tpLog').scrollHeight;
}
function startTalk(m) {
  talk = { peer: m.peer, name: m.name };
  $('tpTitle').textContent = `Đang trò chuyện với ${m.name}`;
  $('tpLog').replaceChildren();
  appendTalk('', `${m.name} · ${m.info}. Tin nhắn chỉ hai bạn thấy.`, 'sys');
  $('talkPanel').hidden = false;
  toast(`Bắt đầu trò chuyện với ${m.name}`, 2500);
}
function closeTalk() {
  voice.reset();
  talk = null;
  $('talkPanel').hidden = true;
  $('tpRing').hidden = true;
  releaseGameFocus();
}
$('tpForm').addEventListener('submit', e => {
  e.preventDefault();
  const text = $('tpInput').value.trim();
  if (!text || !talk) return;
  if (mp.talkMsg(text)) {
    $('tpInput').value = '';
    appendTalk('Bạn', text, 'me');
  }
});
$('tpEnd').addEventListener('click', () => { mp.talkEnd(); closeTalk(); });
const voice = createVoice({
  signal: d => mp.rtc(d),
  onState(st) {
    const label = { idle: '', 'ringing-out': 'Đang gọi, chờ bạn ấy nghe…', 'ringing-in': '', connecting: 'Đang kết nối thoại…', live: '● Đang thoại', failed: 'Không kết nối được thoại' }[st];
    $('tpCallState').textContent = label;
    $('tpCall').textContent = st === 'idle' || st === 'failed' ? '📞 Gọi thoại' : '✖ Tắt thoại';
    $('tpMute').hidden = st !== 'live';
    $('tpRing').hidden = st !== 'ringing-in';
    if (st === 'ringing-in') { $('tpRingText').textContent = `${talk?.name || 'Bạn ấy'} đang gọi thoại`; chimeSound(); }
    if (st === 'failed') { toast('Không kết nối được thoại — mạng có thể đang chặn. Vẫn nhắn tin được nhé.', 4500); setTimeout(() => voice.hangup(), 1500); }
  },
});
$('tpCall').addEventListener('click', async () => {
  try {
    if (voice.state === 'idle' || voice.state === 'failed') await voice.call();
    else voice.hangup();
  } catch (e) { toast(e.message || 'Không bật được micro', 4000); }
});
$('tpAccept').addEventListener('click', async () => {
  try { await voice.accept(); } catch (e) { voice.decline(); toast(e.message || 'Không bật được micro', 4000); }
});
$('tpRefuse').addEventListener('click', () => voice.decline());
let muted = false;
$('tpMute').addEventListener('click', () => {
  muted = !muted;
  voice.setMuted(muted);
  $('tpMute').textContent = muted ? '🔇 Bật mic' : '🎤 Tắt mic';
});

// ---------- lớp học: tạo lớp, mời bạn, trò chuyện trong lớp ----------
let classUnread = 0;
const inviteLink = code => `${location.origin}${location.pathname}?lop=${encodeURIComponent(code)}`;
const fmtTime = ts => new Date(ts).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
function updateClassBadge() {
  $('classBadge').hidden = !classUnread;
  $('classBadge').textContent = classUnread > 9 ? '9+' : String(classUnread);
}
let clsJoinTimer = 0;
function setClsJoinStatus(text, err = false) {
  const el = $('clsJoinStatus');
  if (!el) return;
  if (!text) { el.hidden = true; el.textContent = ''; el.classList.remove('error'); return; }
  el.hidden = false;
  el.textContent = text;
  el.classList.toggle('error', err);
}
function tryAutoClassJoin() {
  clearTimeout(clsJoinTimer);
  clsJoinTimer = setTimeout(() => {
    if (!mp.myId) {
      setClsJoinStatus('Chưa kết nối máy chủ — đợi chấm xanh online rồi thử lại.', true);
      return;
    }
    const name = $('clsName').value.trim().toUpperCase();
    const year = $('clsYear').value;
    if (!name || !year) {
      setClsJoinStatus('');
      return;
    }
    const code = classCodeFromParts(name, year);
    if (!code) {
      setClsJoinStatus('Lớp hoặc niên khóa chưa đúng (VD 12A12, năm 2011).', true);
      return;
    }
    if (mp.classInfo?.code === code) {
      setClsJoinStatus('Đã ở trong phòng lớp này.');
      return;
    }
    setClsJoinStatus('Đang vào lớp…');
    if (!mp.classCreate(name, year)) setClsJoinStatus('Mất kết nối — thử lại sau.', true);
  }, 450);
}
function fillClassSetup() {
  const sel = $('clsYear');
  if (!sel.options.length) {
    for (let y = new Date().getFullYear(); y >= 1961; y--) sel.add(new Option(`${y} – ${y + 3}`, y));
  }
  if (profile.className) $('clsName').value = profile.className;
  if (profile.year) sel.value = profile.year;
  $('clsOffline').hidden = !!mp.myId;
}
function showClassSetup() {
  fillClassSetup();
  $('clsSetup').hidden = false;
  $('clsRoom').hidden = true;
  tryAutoClassJoin();
}
function showClassRoom(cls, history, members) {
  $('clsSetup').hidden = true;
  $('clsRoom').hidden = false;
  $('clsTitle').textContent = `Lớp ${cls.className} · Niên khóa ${cls.year}–${+cls.year + 3}`;
  $('clsLink').value = inviteLink(cls.code);
  $('clsShare').hidden = !navigator.share;
  $('clsLog').replaceChildren();
  setClsJoinStatus('');
  if (!history.length) appendClassSys(`Phòng lớp ${cls.code}: ai chọn cùng tên lớp và niên khóa khi online sẽ tự vào đây.`);
  history.forEach(appendClassMsg);
  renderClassMembers(members);
}
function renderClassMembers(members) {
  $('clsMembers').textContent = members.length ? members.map(m => m.name).join(', ') : 'chỉ mình bạn';
}
function appendClassSys(text) {
  const li = document.createElement('li');
  li.className = 'sys';
  li.textContent = text;
  $('clsLog').appendChild(li);
}
function appendClassMsg(msg) {
  const li = document.createElement('li');
  if (msg.from && msg.from === mp.myId) li.className = 'me';
  const b = document.createElement('b'), small = document.createElement('small');
  b.textContent = msg.name;
  small.textContent = `${msg.info || ''} · ${fmtTime(msg.ts)}`;
  li.append(b, ': ', msg.text, small);
  const log = $('clsLog');
  const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
  log.appendChild(li);
  if (atBottom || li.className === 'me') log.scrollTop = log.scrollHeight;
}
function openClass() {
  classOpen = true;
  keys.clear();
  classUnread = 0;
  updateClassBadge();
  if (mp.classInfo) {
    $('clsRoom').hidden = false;
    $('clsSetup').hidden = true;
  } else showClassSetup();
  $('classPanel').hidden = false;
  (mp.classInfo ? $('clsMsg') : $('clsName')).focus();
  $('clsLog').scrollTop = $('clsLog').scrollHeight;
}
function closeClass() {
  classOpen = false;
  $('classPanel').hidden = true;
  releaseGameFocus();
}
$('classBtn').addEventListener('click', () => (classOpen ? closeClass() : openClass()));
$('clsClose').addEventListener('click', closeClass);
$('clsCreateForm').addEventListener('submit', e => { e.preventDefault(); tryAutoClassJoin(); });
$('clsName')?.addEventListener('input', tryAutoClassJoin);
$('clsName')?.addEventListener('change', tryAutoClassJoin);
$('clsYear')?.addEventListener('change', tryAutoClassJoin);
$('clsJoinForm').addEventListener('submit', e => {
  e.preventDefault();
  const code = $('clsCode').value.trim();
  if (!code) { $('clsCode').focus(); return; }
  if (!mp.classJoin(code)) toast('Chưa kết nối máy chủ', 3000);
});
$('clsMsgForm').addEventListener('submit', e => {
  e.preventDefault();
  const text = $('clsMsg').value.trim();
  if (!text) return;
  if (mp.classMsg(text)) {
    $('clsMsg').value = '';
    $('clsMsg').focus();
  } else toast('Chưa kết nối máy chủ', 3000);
});
$('clsCopy').addEventListener('click', async () => {
  const link = $('clsLink').value;
  try {
    await navigator.clipboard.writeText(link);
  } catch {
    $('clsLink').select();
    document.execCommand('copy');
  }
  toast('Đã sao chép link mời — gửi cho bạn bè qua Zalo, Messenger…', 3000);
});
$('clsShare').addEventListener('click', () => {
  const c = mp.classInfo;
  navigator.share?.({ title: `Lớp ${c.className} (${c.year}–${+c.year + 3}) – THPT Ninh Giang`, text: `Vào lớp ${c.className} niên khóa ${c.year}–${+c.year + 3} trên sân trường THPT Ninh Giang 3D nhé!`, url: inviteLink(c.code) }).catch(() => {});
});
$('clsLeave').addEventListener('click', () => {
  mp.classLeave();
  showClassSetup();
  toast('Đã rời lớp');
});
// mở bằng link mời: hiện lời mời ở màn hình đầu
{
  const code = params.get('lop');
  if (code) {
    const note = $('inviteNote');
    note.hidden = false;
    note.textContent = `Bạn được mời vào lớp ${code.toUpperCase()}. Điền thông tin nhân vật rồi vào trường, game sẽ tự đưa bạn vào lớp.`;
    fetch(`/api/class?code=${encodeURIComponent(code.toUpperCase())}`).then(r => (r.ok ? r.json() : null)).then(c => {
      if (c?.className) note.textContent = `Bạn được mời vào lớp ${c.className} · niên khóa ${c.year}–${+c.year + 3} (lớp do ${c.createdBy} tạo, ${c.online} bạn đang online). Điền thông tin nhân vật rồi vào trường để vào lớp.`;
    }).catch(() => {});
  }
}

let current = null;
function nearest() {
  let best = null, bd = Infinity;
  for (const it of world.interact) {
    if (it.minY != null && player.feetY < it.minY) continue;
    if (it.maxY != null && player.feetY > it.maxY) continue;
    const d = Math.hypot(it.x - player.pos.x, it.z - player.pos.z);
    if (d < it.r && d < bd) {
      let label = it.label;
      if (it.action === 'bikeToggle') label = player.onBike ? 'Trả xe đạp (E)' : 'Lấy xe đạp (E)';
      best = { ...it, label };
      bd = d;
    }
  }
  for (const d of world.classroomDoors || []) {
    const expectY = (d.floor - 1) * 3.6 + 0.3;
    if (Math.abs(player.feetY - expectY) > 1.05) continue;
    const dist = Math.hypot(d.ix - player.pos.x, d.iz - player.pos.z);
    if (dist < 1.7 && dist - 0.6 < bd) {
      best = {
        label: d.open ? `Đóng cửa lớp ${d.className} (E)` : `Mở cửa lớp ${d.className} (E)`,
        action: 'classroom-door',
        doorId: d.id,
      };
      bd = dist - 0.6;
    }
  }
  for (const n of npcs) {
    const d = Math.hypot(n.pos.x - player.pos.x, n.pos.z - player.pos.z);
    const near = n.vendor ? 2.35 : 2.2;
    if (d < near && d - (n.vendor ? 0.75 : 1) < bd) {
      best = { label: n.vendor ? `Mua / trò chuyện — ${n.name}` : `Trò chuyện với ${n.name}`, npc: n };
      bd = d - (n.vendor ? 0.75 : 1);
    }
  }
  if (!talk && player.passengerOf == null && !player.onBike) for (const r of mp.remotes.values()) {
    const d = Math.hypot(r.pos.x - player.pos.x, r.pos.z - player.pos.z);
    if (!r.seeded || d >= 2.8) continue;
    const hasPassenger = r.passengerOf != null || [...mp.remotes.values()].some(other => other.passengerOf === r.id);
    if (r.pose === 'bike' && !hasPassenger && d - 1.2 < bd) {
      const pending = pendingBikeDriverId === r.id;
      best = { label: pending ? `Đang xin ngồi sau xe ${remoteName(r)}…` : `Ngồi sau xe ${remoteName(r)} (E)`, passengerDriver: r };
      bd = d - 1.2;
    } else if (r.pose !== 'bikePassenger' && d - 1.2 < bd) {
      best = { label: `Mời ${remoteName(r)} trò chuyện`, remote: r };
      bd = d - 1.2;
    }
  }
  return best;
}

// Lời chào chung cho mọi người chơi (không dùng thông tin cá nhân).
function greeting(n) {
  if (n.greet) return n.greet;
  return n.teacher
    ? 'Chào em! Về thăm trường đấy à? Nhớ ghé qua lớp cũ nhé.'
    : 'Chào bạn! Về thăm trường à? Lâu lắm mới gặp!';
}

function use() {
  unlockAudio();
  if (lanternWishOpen) { closeLanternWish(); return; }
  if (yardGameOpen) { closeYardGames(); return; }
  if (qizzOpen) { closeQizzGame(); return; }
  if (galleryOpen) { galleryOpen = false; closeGallery(); releaseGameFocus(); return; }
  if (dialogOpen) { closeDialog(); return; }
  if (!current) return;
  if (current.action === 'classroom-door') {
    const opened = toggleClassroomDoor(world, current.doorId);
    toast(opened ? 'Cửa đã mở — bước vào lớp!' : 'Đã đóng cửa lớp.', 2400);
    return;
  }
  if (current.passengerDriver) {
    if (pendingBikeDriverId === current.passengerDriver.id) {
      toast('Đang chờ người lái xác nhận ghế sau…', 2200);
    } else if (mp.requestBikeSeat(current.passengerDriver.id)) {
      const driverId = current.passengerDriver.id;
      pendingBikeDriverId = driverId;
      clearTimeout(pendingBikeSeatTimer);
      pendingBikeSeatTimer = setTimeout(() => {
        if (pendingBikeDriverId === driverId) pendingBikeDriverId = null;
      }, 3500);
      toast(`Đang lên ghế sau xe ${remoteName(current.passengerDriver)}…`, 2400);
    } else {
      toast('Chưa kết nối máy chủ', 3000);
    }
    return;
  }
  if (current.remote) {
    if (mp.talkRequest(current.remote.id)) toast(`Đã gửi lời mời tới ${remoteName(current.remote)}, chờ bạn ấy đồng ý…`, 3500);
    else toast('Chưa kết nối máy chủ', 3000);
    return;
  }
  if (current.action === 'bikeToggle') {
    toggleBikeAtShed();
    return;
  }
  if (current.action === 'campfire-sit') {
    if (player.pose === 'sit') {
      clearPlayerPose();
    } else {
      player.pos.set(current.x, 0, current.z + 1.6);
      player.vel.set(0, 0, 0);
      player.feetY = 0;
      player.facing = Math.PI;
      setPlayerPose('sit');
      mp.act('campfire-sit');
    }
    return;
  }
  if (current.action === 'drum') {
    drumSound();
    toast('Tùng! Tùng! Tùng! — Vào lớp thôi các bạn ơi!');
    for (const n of npcs) if (!n.static) { n.bellT = 14; n.mode = 'class'; n.target = pickTarget(n); n.wait = 0; }
    mp.act('drum');
    return;
  }
  if (current.action === 'keng') {
    kengSound();
    toast('Keng! Keng! Keng! — Ra chơi rồi!');
    for (const n of npcs) if (!n.static) { n.bellT = 12; n.mode = 'play'; n.target = pickTarget(n); n.wait = 0; }
    mp.act('keng');
    return;
  }
  if (current.action === 'gallery') {
    openGallery(current.image, current.title, current.text);
    galleryOpen = true;
    return;
  }
  if (current.action === 'qizz-game') {
    openQizzGame();
    return;
  }
  if (current.action === 'lantern-wish') {
    openLanternWish();
    return;
  }
  if (current.action === 'yard-game') {
    openYardGames(current.game);
    return;
  }
  if (current.npc) {
    const n = current.npc;
    n.talkT = 4;
    const line = n.greeted ? n.lines[n.lineIdx++ % n.lines.length] : greeting(n);
    n.greeted = true;
    const text = n.vendor && n.menu?.length
      ? `${line}\n\n— Bảng giá —\n${n.menu.join('\n')}\n\n(Ẩm thực ảo — chúc bạn ngon miệng khi về thăm trường!)`
      : line;
    npcSay(n, line);
    showDialog(n.name, text, n.vendor ? 'Quán vỉa hè · trước cổng' : 'Trò chuyện', n.supportQr);
    if (n.vendor) {
      unlockAudio();
      chimeSound();
      toast('Món ăn chỉ lưu ký ức trong game — không tính tiền thật nhé!', 3800);
    }
    return;
  }
  if (current.title) showDialog(current.title, current.text, 'Khám phá');
}

// ---------- minimap ----------
const mm = $('minimap'), mctx = mm.getContext('2d');
const MAP = { minX: -72, maxX: 72, minZ: -48, maxZ: 64 };
function mapXY(x, z) {
  const s = Math.min(mm.width / (MAP.maxX - MAP.minX), mm.height / (MAP.maxZ - MAP.minZ));
  return [(x - MAP.minX) * s + (mm.width - (MAP.maxX - MAP.minX) * s) / 2, (z - MAP.minZ) * s + (mm.height - (MAP.maxZ - MAP.minZ) * s) / 2, s];
}
function rect(r, color) {
  const [x0, y0] = mapXY(r.minX, r.minZ), [x1, y1] = mapXY(r.maxX, r.maxZ);
  mctx.fillStyle = color;
  mctx.fillRect(x0, y0, x1 - x0, y1 - y0);
}
function drawMap() {
  mctx.fillStyle = '#5f8f45';
  mctx.fillRect(0, 0, mm.width, mm.height);
  rect({ minX: -62, maxX: 62, minZ: -44, maxZ: 36 }, '#d4a293');
  rect({ minX: -100, maxX: 100, minZ: 40, maxZ: 48 }, '#55595f');
  rect({ minX: -100, maxX: 100, minZ: 36.3, maxZ: 40 }, '#a8584a');
  rect({ minX: -100, maxX: 100, minZ: 48, maxZ: 53 }, '#bdb9b0');
  const colors = { field: '#5aa944', stand: '#e0b546', building: '#f2d98c', stage: '#7a4a2a', shed: '#4b7eb3', gate: '#f3cf55', yardGame: '#d7d0c2' };
  for (const r of world.rects) rect(r, colors[r.kind] || '#ccc');
  mctx.strokeStyle = '#f3cf55';
  mctx.lineWidth = 1.5;
  const [a, b] = mapXY(-62, -44), [c, d] = mapXY(62, 36);
  mctx.strokeRect(a, b, c - a, d - b);
  for (const it of world.collectibles) {
    if (it.taken) continue;
    const [x, y] = mapXY(it.x, it.z);
    mctx.fillStyle = '#ffe14d';
    mctx.beginPath();
    mctx.arc(x, y, 3, 0, Math.PI * 2);
    mctx.fill();
  }
  const [px, py] = mapXY(player.pos.x, player.pos.z);
  mctx.save();
  mctx.translate(px, py);
  mctx.rotate(-player.facing + Math.PI);
  mctx.fillStyle = '#e53935';
  mctx.strokeStyle = '#fff';
  mctx.lineWidth = 1.5;
  mctx.beginPath();
  mctx.moveTo(0, -7);
  mctx.lineTo(5, 5);
  mctx.lineTo(-5, 5);
  mctx.closePath();
  mctx.fill();
  mctx.stroke();
  mctx.restore();
  for (const r of mp.remotes.values()) {
    if (!r.seeded) continue;
    const [rx, ry] = mapXY(r.pos.x, r.pos.z);
    mctx.fillStyle = '#1565c0';
    mctx.beginPath();
    mctx.arc(rx, ry, 3, 0, Math.PI * 2);
    mctx.fill();
  }
}

// ---------- loop ----------
const angLerp = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
const tmp = new THREE.Vector3();

// Thang sắt: đứng sát thang + W (hoặc S khi ở trên mái) để bám; khi bám thì W/S leo, thả phím vẫn bám,
// lên tới đỉnh tự bước ra mái, xuống tới chân tự đứng lên chiếu nghỉ, Nhảy (Space) để buông tay.
function climbLadder(dt, ox, oz) {
  const p = player.pos;
  const up = keys.has('KeyW') || keys.has('ArrowUp') || joy.y < -0.3;
  const dn = keys.has('KeyS') || keys.has('ArrowDown') || joy.y > 0.3;
  const blocked = dialogOpen || menuOpen || catGameOpen || chatOpen || classOpen || !started;
  if (!player.ladder && !blocked && performance.now() >= (player.ladderLockUntil || 0)) {
    for (const ld of world.ladders || []) {
      const dHang = Math.hypot(ox - ld.x, oz - ld.z);
      const dBot = ld.bottom ? Math.hypot(ox - ld.bottom.x, oz - ld.bottom.z) : dHang;
      const atBottom = Math.abs(player.feetY - ld.y0) < 0.55 && up && Math.min(dHang, dBot) < 0.95;
      // trên mái: bước tới sát lỗ chui là tự bám thang (không rơi tụt xuống)
      const atTop = player.feetY > ld.y1 - 1.2 && player.feetY < ld.y1 + 0.5 && dHang < 0.8;
      if (atBottom || atTop) {
        player.ladder = ld;
        player.feetY = atTop ? ld.y1 - 0.3 : ld.y0 + 0.05;
        if (player.pose) clearPlayerPose();
        break;
      }
    }
  }
  const ld = player.ladder;
  if (!ld) return false;
  player.vel.set(0, 0, 0);
  player.vy = 0;
  p.x += (ld.x - p.x) * Math.min(1, dt * 14);
  p.z += (ld.z - p.z) * Math.min(1, dt * 14);
  player.facing = ld.face;
  const dir = blocked ? 0 : (up ? 1 : 0) - (dn ? 1 : 0);
  player.feetY += dir * 2.8 * dt;
  const jump = jumpQueued || performance.now() < jumpQueuedUntil;
  jumpQueued = false;
  const dismount = (x, z, grounded) => {
    p.x = x;
    p.z = z;
    player.ladder = null;
    player.grounded = grounded;
    player.ladderLockUntil = performance.now() + 700; // không bám lại ngay sau khi vừa rời thang
  };
  if (player.feetY >= ld.y1) {
    // ra khỏi lỗ mái, đứng lên sàn mái
    player.feetY = ld.y1;
    dismount(ld.top.x, ld.top.z, true);
  } else if (player.feetY <= ld.y0) {
    player.feetY = ld.y0;
    dismount(ld.bottom.x, ld.bottom.z, true);
  } else if (jump) {
    jumpQueuedUntil = 0;
    dismount(ld.bottom.x, ld.bottom.z, false);
  }
  player.char.root.position.set(p.x, player.feetY, p.z);
  player.char.root.rotation.y = player.facing;
  player.char.update(dt, dir ? 2.2 : 0, false, 0, null);
  return !!player.ladder || player.grounded;
}

function updatePlayer(dt) {
  if (player.passengerOf != null) {
    const driver = mp.remotes.get(player.passengerOf);
    if (!driver?.seeded || driver.pose !== 'bike') {
      leaveBikePassenger();
      return;
    }
    player.pos.set(
      driver.pos.x + Math.sin(driver.facing) * 0.72,
      0,
      driver.pos.z + Math.cos(driver.facing) * 0.72,
    );
    player.feetY = driver.feetY;
    player.facing = driver.facing;
    player.vel.set(0, 0, 0);
    player.vy = 0;
    player.grounded = true;
    if (player.char.root.parent === scene) {
      player.char.root.position.set(player.pos.x, player.feetY, player.pos.z);
      player.char.root.rotation.y = player.facing;
    }
    player.char.update(dt, Math.max(driver.speed, 0.35), false, 0, 'bike');
    return;
  }
  let ix = 0, iz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iz += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) iz -= 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
  ix += joy.x;
  iz -= joy.y;
  const l = Math.hypot(ix, iz);
  if (l > 1) { ix /= l; iz /= l; }
  if (dialogOpen || menuOpen || catGameOpen || chatOpen || classOpen || qizzOpen || yardGameOpen || caroPanelOpen || caroIncoming || caroGame || landscapeRequired || !started || overviewOn) ix = iz = 0;
  const wantMove = Math.hypot(ix, iz) > 0.08;
  if (player.pose && wantMove) clearPlayerPose();
  if (player.pose === 'sit' || player.pose === 'lie') ix = iz = 0;
  if (player.onBike && player.pose) clearPlayerPose();
  const run = keys.has('ShiftLeft') || keys.has('ShiftRight') || Math.hypot(joy.x, joy.y) > 0.95;
  const sp = player.onBike ? (run ? 11 : 7.2) : (run ? 6.5 : 3.3);
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const wx = (rx * ix + fx * iz) * sp, wz = (rz * ix + fz * iz) * sp;
  const k = Math.min(1, dt * (player.grounded ? 10 : 3));
  player.vel.x += (wx - player.vel.x) * k;
  player.vel.z += (wz - player.vel.z) * k;

  const p = player.pos, ox = p.x, oz = p.z;
  p.x += player.vel.x * dt;
  p.z += player.vel.z * dt;
  col.resolve(p, player.feetY, 0.32);

  // ---- thang sắt: bám / leo / ra mái ----
  if (player.onBike && (keys.has('Space') || performance.now() < jumpQueuedUntil)) {
    jumpQueuedUntil = 0;
    jumpQueued = false;
  }
  if (climbLadder(dt, ox, oz)) {
    if (player.onBike) dismountBikeAnywhere();
    return;
  }
  const g = col.groundAt(p.x, p.z, player.feetY);
  const wantJump = !player.onBike && (jumpQueued || performance.now() < jumpQueuedUntil);
  if (wantJump && player.pose) clearPlayerPose();
  if (wantJump && player.grounded && !dialogOpen && !landscapeRequired && started && !player.pose) { player.vy = 6.2; player.grounded = false; jumpQueuedUntil = 0; }
  jumpQueued = false;
  player.vy -= 17.5 * dt;
  player.feetY += player.vy * dt;
  if (player.feetY <= g) { player.feetY = g; player.vy = 0; player.grounded = true; }
  else player.grounded = player.feetY - g < 0.05;
  const moved = Math.hypot(p.x - ox, p.z - oz) / Math.max(dt, 1e-4);
  if (moved > 0.3) player.facing = angLerp(player.facing, Math.atan2(player.vel.x, player.vel.z), Math.min(1, dt * 12));
  const visY = player.pose && POSE_VISUAL_DROP[player.pose]
    ? Math.max(g, player.feetY - POSE_VISUAL_DROP[player.pose])
    : player.feetY;
  if (player.onBike) {
    syncBikeVisual(player, g, dt, moved);
  } else {
    player.char.root.position.set(p.x, visY, p.z);
    player.char.root.rotation.y = player.facing;
  }
  const airborne = !player.onBike && !player.pose && player.feetY - g > 0.08;
  if (playerClapT > 0) playerClapT = Math.max(0, playerClapT - dt);
  if (playerHeartT > 0) playerHeartT = Math.max(0, playerHeartT - dt);
  const animPose = playerHeartT > 0 ? 'heart' : playerClapT > 0 ? 'clap' : (player.onBike ? 'bike' : player.pose);
  const animSpeed = animPose === 'dance' ? 2.2 : animPose === 'clap' ? 1.1 : animPose === 'bike' ? Math.max(moved, 0.35) : moved;
  player.char.update(dt, animSpeed, airborne && !animPose, player.vy, animPose);
}

// bong bóng lời nói trên đầu NPC
function npcSay(n, text, ms = 5500) {
  if (n.bubble) n.char.root.remove(n.bubble);
  n.bubble = speechBubble(text);
  n.char.root.add(n.bubble);
  n.bubbleUntil = performance.now() + ms;
  n.talkT = Math.max(n.talkT, 3);
}
// thầy Dương nhắc học sinh khi đi qua cổng
let gateSaidAt = -1e9;
function gateWatch() {
  const t = npcs.find(n => n.gateWatch), guard = npcs.find(n => n.staff);
  if (!t || !started) return;
  const now = performance.now();
  if (Math.hypot(player.pos.x, player.pos.z - 34) < 4.5 && now - gateSaidAt > 25000) {
    gateSaidAt = now;
    npcSay(t, t.lines[0]);
    toast(`Thầy Dương: ${t.lines[0]}`, 3000);
    if (guard) setTimeout(() => {
      npcSay(guard, guard.lines[0]);
      toast(`Bác bảo vệ: ${guard.lines[0]}`, 3500);
    }, 3000);
  }
}

function updateNPCs(dt) {
  for (const n of npcs) {
    let speed = 0;
    const toP = Math.atan2(player.pos.x - n.pos.x, player.pos.z - n.pos.z);
    if (n.bellT > 0) n.bellT -= dt;
    if (n.talkT > 0) {
      n.talkT -= dt;
      n.facing = angLerp(n.facing, toP, Math.min(1, dt * 8));
    } else if (n.static) {
      n.facing = angLerp(n.facing, n.face, Math.min(1, dt * 3));
    } else if (n.wait > 0) {
      n.wait -= dt;
    } else if (n.mode === 'ceremony' && n.target) {
      tmp.subVectors(n.target, n.pos).setY(0);
      const d = tmp.length();
      if (d > 0.55) {
        const v = 2.3;
        const ox = n.pos.x, oz = n.pos.z;
        n.pos.addScaledVector(tmp.normalize(), v * dt);
        col.resolve(n.pos, n.feetY, 0.3);
        const pd = Math.hypot(n.pos.x - player.pos.x, n.pos.z - player.pos.z);
        if (pd < 0.65) { n.pos.x = ox; n.pos.z = oz; }
        speed = Math.hypot(n.pos.x - ox, n.pos.z - oz) / dt;
        n.facing = angLerp(n.facing, Math.atan2(tmp.x, tmp.z), Math.min(1, dt * 8));
      } else {
        n.facing = angLerp(n.facing, toP, Math.min(1, dt * 4));
      }
    } else {
      n.target ??= pickTarget(n);
      tmp.subVectors(n.target, n.pos).setY(0);
      const d = tmp.length();
      if (d < 0.5) {
        n.target = null;
        n.wait = n.bellT > 0 && n.mode === 'class' ? 6 : n.bellT > 0 ? 0.3 : 2 + Math.random() * 5;
      } else {
        const v = n.trashCollector ? 0.65 : n.gatePatrol ? 1.05 : n.bellT > 0 ? 2.6 : 1.3;
        const ox = n.pos.x, oz = n.pos.z;
        const move = tmp.normalize();
        const nx = n.pos.x + move.x * v * dt;
        const nz = n.pos.z + move.z * v * dt;
        if (!n.trashCollector || trashRouteIsClear(nx, nz)) {
          n.pos.addScaledVector(move, v * dt);
          col.resolve(n.pos, n.feetY, n.trashCollector ? 1.0 : 0.3);
        } else {
          n.target = null;
          n.wait = 1 + Math.random();
          n.stuck = 0;
        }
        const pd = Math.hypot(n.pos.x - player.pos.x, n.pos.z - player.pos.z);
        if (pd < 0.65) { n.pos.x = ox; n.pos.z = oz; }
        speed = Math.hypot(n.pos.x - ox, n.pos.z - oz) / dt;
        if (speed < v * 0.3) n.stuck += dt; else n.stuck = 0;
        if (n.stuck > 1.2) { n.target = null; n.stuck = 0; n.wait = 0.5; }
        n.facing = angLerp(n.facing, Math.atan2(tmp.x, tmp.z), Math.min(1, dt * 8));
      }
    }
    if (n.clapT > 0) n.clapT = Math.max(0, n.clapT - dt);
    n.feetY = col.groundAt(n.pos.x, n.pos.z, n.feetY);
    n.char.root.position.set(n.pos.x, n.feetY, n.pos.z);
    n.char.root.rotation.y = n.facing;
    const nPose = n.clapT > 0 ? 'clap' : n.stageDancer ? 'dance' : null;
    n.char.update(dt, nPose ? 1.1 : speed, false, 0, nPose);
    if (n.bubble && performance.now() > n.bubbleUntil) { n.char.root.remove(n.bubble); n.bubble = null; }
  }
}

function updateCollectibles(t, dt) {
  world.collectibles.forEach((c, i) => {
    if (c.taken) return;
    c.group.rotation.y += dt * 1.6;
    c.group.position.y = c.baseY + Math.sin(t * 2.2 + i) * 0.12;
    const d = Math.hypot(c.x - player.pos.x, c.z - player.pos.z);
    if (d < 1.1 && Math.abs(player.feetY - (c.baseY - 0.9)) < 1.3) {
      c.taken = true;
      c.group.visible = false;
      collected++;
      $('count').textContent = collected;
      chimeSound();
      const done = collected === TOTAL
        ? `\n\n🎉 Bạn đã tìm đủ ${TOTAL} trang lưu bút! Cảm ơn bạn đã về thăm mái trường THPT Ninh Giang.`
        : '';
      showDialog(c.title, c.text + done, `Trang lưu bút ${collected}/${TOTAL}`);
      pushStats();
    }
  });
}

function updateCamera(dt) {
  const target = tmp.set(player.pos.x, player.feetY + 1.45, player.pos.z);
  const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  const hit = Math.max(0.8, col.rayDist(target, dir, dist) - 0.3);
  camD += (hit - camD) * Math.min(1, dt * (hit < camD ? 25 : 4));
  followCameraPosition.copy(target).addScaledVector(dir, camD);
  followCameraPosition.y = Math.max(0.35, followCameraPosition.y);
  if (overviewOn) {
    overviewAngle = (overviewAngle + dt * overviewRotationSpeed) % (2 * Math.PI);
  }
  overviewCameraPosition.set(
    overviewTarget.x + Math.sin(overviewAngle) * overviewRadius,
    overviewPosition.y,
    overviewTarget.z + Math.cos(overviewAngle) * overviewRadius,
  );
  overviewBlend += ((overviewOn ? 1 : 0) - overviewBlend) * Math.min(1, dt * 2.5);
  camera.position.copy(followCameraPosition).lerp(overviewCameraPosition, overviewBlend);
  blendedCameraTarget.copy(target).lerp(overviewTarget, overviewBlend);
  const fov = defaultCameraFov - 15 * overviewBlend;
  if (Math.abs(camera.fov - fov) > 0.1) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(blendedCameraTarget);
}

const SHOTS = {
  gate: [[0, 3.2, 52], [0, 4, 30]],
  yard: [[-24, 9, 30], [6, 4, -12]],
  aerial: [[70, 70, 95], [0, 0, 5]],
  building: [[14, 4.5, -2], [0, 6, -20]],
  stage: [[6, 4.5, 12], [0, 3, -10]],
  keng: [[-20, 3.2, 20], [-26, 2, 12]],
  gateclose: [[-3, 3, 47], [0, 5.5, 36]],
  gatein: [[3, 2.5, 24], [0, 4.5, 36]],
  front: [[-12, 4, 33], [0, 4, 10]],
  inner: [[18, 6, 5], [-6, 3, -12]],
  garden: [[-14, 4, 4], [-28, 3, -3]],
};

// ?cam=x,y,z,tx,ty,tz — camera cố định để chụp màn hình kiểm tra
const CAM = (() => { const c = params.get('cam')?.split(',').map(Number); return c?.length === 6 ? [c.slice(0, 3), c.slice(3)] : null; })();
const clock = new THREE.Clock();
let mapTick = 0;
let lastMobileFrame = 0;
function frame(timestamp = performance.now()) {
  if (document.hidden) {
    requestAnimationFrame(frame);
    return;
  }
  if (coarsePointer && timestamp - lastMobileFrame < 1000 / 30) {
    requestAnimationFrame(frame);
    return;
  }
  lastMobileFrame = timestamp;
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  updatePlayer(dt);
  updateMiuCompanion(dt, t);
  updateNPCs(dt);
  gateWatch();
  updateCollectibles(t, dt);
  tickSoccer(world, col, player, dt);
  if (started) {
    tickFlagCeremony({ player, npcs, toast, drumSound, mp }, dt);
    try { mp.tick(dt); } catch (e) { console.error(e); }
  }
  const localHour = environment.getLocalHour();
  for (const u of world.updaters) u(t, localHour);
  fireworks.update(t);
  hearts.update(dt);
  const shot = SHOTS[params.get('shot')] || CAM;
  if (shot) {
    camera.position.set(...shot[0]);
    camera.lookAt(...shot[1]);
  } else updateCamera(dt);

  const sx = shot ? 0 : Math.round(player.pos.x / 4) * 4;
  const sz = shot ? 5 : Math.round(player.pos.z / 4) * 4;
  environment.update(dt, t, sx, sz);

  if (!$('intro').hidden) profileForm.tick(dt);
  if (started) {
    current = nearest();
    if (current) $('promptText').textContent = current.label;
    $('prompt').hidden = !current || dialogOpen || catGameOpen || galleryOpen || yardGameOpen;
    if ((mapTick += dt) > 0.1 && mapOn) { mapTick = 0; drawMap(); }
  }

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(pixelCap);
  updateOrientationNotice();
});
addEventListener('orientationchange', updateOrientationNotice);

document.addEventListener('visibilitychange', () => {
  if (document.hidden) clock.stop();
  else clock.start();
});

function start() {
  started = true;
  updateOrientationNotice();
  startBackgroundMusic();
  $('intro').hidden = true;
  document.body.classList.add('playing');
  chatOpen = false;
  classOpen = false;
  menuOpen = false;
  $('classPanel').hidden = true;
  $('chatBar').hidden = true;
  releaseGameFocus();
  toast(`Chào mừng bạn về trường! Tìm ${TOTAL} kỷ vật, sút bóng và ghé Kỳ Đài Học Trò ở sân sau để chơi cờ nhé.`, 5200);
  resetIdleTimer();
  pushStats();
  if (document.body.classList.contains('touch')) {
    setTimeout(() => toast('Joystick góc trái để đi; kéo vùng phải xoay camera; hai ngón zoom.', 5200), 1200);
  }
  mp.connect();
  canvas.focus?.();
}

const profileForm = setupProfileForm({
  onSubmit(p) {
    unlockAudio();
    const saved = { ...p, superIntellect: !!profile.superIntellect };
    saveProfile(saved);
    applyProfile(saved);
    if (!started) start();
    else {
      menuOpen = false;
      $('intro').hidden = true;
      $('intro').classList.remove('ingame');
      toast('Đã cập nhật nhân vật.');
    }
  },
});
const showStep = step => {
  $('stepWelcome').hidden = step !== 1;
  $('stepProfile').hidden = step !== 2;
};
function refreshResumeWelcome() {
  const saved = loadProfile();
  const show = isProfileComplete(saved) && !params.has('new');
  const block = $('resumeBlock');
  if (!block) return;
  if (show) {
    const name = saved.role === 'teacher' ? `${honorific(saved)} ${saved.name}` : saved.name;
    const classLine = saved.role === 'teacher'
      ? `GV ${saved.subject} · từ năm ${saved.year}`
      : `Lớp ${saved.className} · Niên khóa ${schoolYears(saved)}`;
    $('resumeHello').textContent = `Chơi tiếp với nhân vật đã lưu: ${name} · ${classLine}${saved.superIntellect ? ' · 🏆 Siêu trí tuệ' : ''}`;
    block.hidden = false;
  } else {
    block.hidden = true;
  }
}
$('resumeBtn')?.addEventListener('click', () => {
  unlockAudio();
  const saved = loadProfile();
  if (!isProfileComplete(saved)) { showStep(2); return; }
  applyProfile(saved);
  start();
});
$('newCharBtn')?.addEventListener('click', () => {
  unlockAudio();
  $('resumeBlock').hidden = true;
  showStep(2);
  profileForm.open();
  $('pfName').focus();
});
$('nextBtn').addEventListener('click', () => { unlockAudio(); showStep(2); $('pfName').focus(); });
$('backBtn').addEventListener('click', () => { showStep(1); refreshResumeWelcome(); });
refreshResumeWelcome();
$('profileBtn').addEventListener('click', () => {
  menuOpen = true;
  keys.clear();
  profileForm.open();
  $('pfEyebrow').textContent = 'Đổi nhân vật';
  $('startBtn').textContent = 'Lưu & tiếp tục';
  $('intro').classList.add('ingame');
  showStep(2);
  $('intro').hidden = false;
});
addEventListener('keydown', e => {
  if (e.code !== 'Escape') return;
  if (chatOpen) { closeChat(); return; }
  if (classOpen) { closeClass(); return; }
  if (galleryOpen) { galleryOpen = false; closeGallery(); releaseGameFocus(); return; }
  if (menuOpen) { menuOpen = false; $('intro').hidden = true; $('intro').classList.remove('ingame'); }
});

applyProfile(profile);
window.game = { player, npcs, world, keys, mp, get profile() { return profile; } };
if (params.has('start') || params.has('shot')) start();
frame();
