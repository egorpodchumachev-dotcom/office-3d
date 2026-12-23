import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/* ============================================================
   Юниверсал Моторс — Build Mode / планировщик пространства
   ============================================================ */
const GRID = 20, HALF = 10, WALL_H = 2.5, WALL_T = 0.2;
const STORAGE_KEY = 'um_build_mode_v1';

const OBJECT_META = {
  table:    { name: 'Стол',        radius: 0.70, color: '#8b6a45' },
  chair:    { name: 'Стул',        radius: 0.36, color: '#b5a58f' },
  sofa:     { name: 'Диван',       radius: 0.92, color: '#6a7280' },
  bed:      { name: 'Кровать',     radius: 0.95, color: '#b8a78f' },
  wardrobe: { name: 'Шкаф',        radius: 0.55, color: '#8a7763' },
  shelf:    { name: 'Стеллаж',     radius: 0.52, color: '#7a604a' },
  rug:      { name: 'Ковёр',       radius: 0.30, color: '#8b4038' },
  tree:     { name: 'Дерево',      radius: 0.44, color: '#3f7a4b' },
  bush:     { name: 'Куст',        radius: 0.34, color: '#4f8a54' },
  vase:     { name: 'Ваза',        radius: 0.20, color: '#c1a789' },
  lamp:     { name: 'Лампа',       radius: 0.28, color: '#f0c36b' }
};

const CATALOG = [
  { id: 'wall_light',    cat: 'walls', kind: 'wall', name: 'Светлая стена',    color: '#e8e3d9' },
  { id: 'wall_white',    cat: 'walls', kind: 'wall', name: 'Белая стена',      color: '#ffffff' },
  { id: 'wall_graphite', cat: 'walls', kind: 'wall', name: 'Графитовая стена', color: '#4b4d56' },
  { id: 'wall_red',      cat: 'walls', kind: 'wall', name: 'Красный акцент',   color: '#E9001C' },
  { id: 'wall_sand',     cat: 'walls', kind: 'wall', name: 'Песочная стена',   color: '#cfc2ad' },

  { id: 'floor_oak',     cat: 'floors', kind: 'floor', name: 'Дуб светлый',  color: '#c49a6c', roughness: 0.62 },
  { id: 'floor_walnut',  cat: 'floors', kind: 'floor', name: 'Орех тёмный',  color: '#76523a', roughness: 0.6 },
  { id: 'floor_gray',    cat: 'floors', kind: 'floor', name: 'Серая плитка', color: '#8c9094', roughness: 0.5 },
  { id: 'floor_concrete',cat: 'floors', kind: 'floor', name: 'Бетон',        color: '#66696d', roughness: 0.9 },
  { id: 'floor_carpet',  cat: 'floors', kind: 'floor', name: 'Ковролин',     color: '#594d46', roughness: 1.0 },
  { id: 'floor_red',     cat: 'floors', kind: 'floor', name: 'Красный пол',  color: '#8f2530', roughness: 0.55 },

  { id: 'obj_table',    cat: 'furniture', kind: 'table',    name: 'Стол',     color: '#8b6a45' },
  { id: 'obj_chair',    cat: 'furniture', kind: 'chair',    name: 'Стул',     color: '#b5a58f' },
  { id: 'obj_sofa',     cat: 'furniture', kind: 'sofa',     name: 'Диван',    color: '#6a7280' },
  { id: 'obj_bed',      cat: 'furniture', kind: 'bed',      name: 'Кровать',  color: '#b8a78f' },
  { id: 'obj_wardrobe', cat: 'furniture', kind: 'wardrobe', name: 'Шкаф',     color: '#8a7763' },
  { id: 'obj_shelf',    cat: 'furniture', kind: 'shelf',    name: 'Стеллаж',  color: '#7a604a' },

  { id: 'obj_rug',      cat: 'decor', kind: 'rug',      name: 'Ковёр',      color: '#8b4038' },
  { id: 'obj_tree',     cat: 'decor', kind: 'tree',     name: 'Дерево',     color: '#3f7a4b' },
  { id: 'obj_bush',     cat: 'decor', kind: 'bush',     name: 'Куст',       color: '#4f8a54' },
  { id: 'obj_vase',     cat: 'decor', kind: 'vase',     name: 'Ваза',       color: '#c1a789' },

  { id: 'obj_lamp',     cat: 'light', kind: 'lamp',     name: 'Лампа напольная', color: '#f0c36b' }
];

const FLOOR_BY_ID = Object.fromEntries(CATALOG.filter(x => x.cat === 'floors').map(x => [x.id, x]));
const OBJECT_BY_KIND = Object.fromEntries(CATALOG.filter(x => x.cat !== 'walls' && x.cat !== 'floors').map(x => [x.kind, x]));

/* ---------- state ---------- */
let state = { walls: [], floors: {}, objects: [], nextId: 1 };
let tool = 'select';
let selectedId = null;
let currentWall = CATALOG.find(x => x.id === 'wall_light');
let currentFloor = CATALOG.find(x => x.id === 'floor_oak');
let currentObject = null; // { catalogId, kind, color }
let ghostRot = 0, ghostScale = 1;
let wallStart = null, wallHover = null;
let painting = false, paintBefore = null, paintChanged = false;
let dragging = null, pointerDown = null;
let history = [], histIndex = -1, restoring = false;
let dirty = false, autosaveTimer = null;
let currentCat = 'walls';
let searchQuery = '';
let inspectorSync = false;
let toastTimer = null;

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const gridToWorld = (g) => g - HALF;
const cellCenter = (c) => c - HALF + 0.5;
const cellKey = (x, z) => x + ',' + z;
const deg = (r) => r * Math.PI / 180;

/* ---------- renderer / scene ---------- */
const viewport = $('viewport');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
viewport.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#111114');

const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 160);
camera.position.set(window.innerWidth <= 900 ? 16.5 : 13.5, window.innerWidth <= 900 ? 18.5 : 14.5, window.innerWidth <= 900 ? 22 : 17.5);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.rotateSpeed = 0.55;
controls.zoomSpeed = 0.85;
controls.panSpeed = 0.8;
controls.screenSpacePanning = true;
controls.minDistance = 5;
controls.maxDistance = 44;
controls.maxPolarAngle = Math.PI * 0.492;
controls.minPolarAngle = 0.08;
controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.ROTATE, RIGHT: THREE.MOUSE.PAN };
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
controls.target.set(0, 0.55, 0);
controls.update();

// lights
scene.add(new THREE.HemisphereLight(0xf4f1ec, 0x26262b, 1.0));
const sun = new THREE.DirectionalLight(0xfff3e2, 2.05);
sun.position.set(14, 22, 12);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16;
sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 60;
sun.shadow.bias = -0.0008;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xdbe8f5, 0.45);
fill.position.set(-12, 8, -8);
scene.add(fill);

// ground + grid
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(GRID, GRID),
  new THREE.MeshStandardMaterial({ color: 0x18181d, roughness: 0.98, metalness: 0.02 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.01;
ground.receiveShadow = true;
scene.add(ground);

const grid = new THREE.GridHelper(GRID, GRID, 0x4a4a55, 0x2c2c35);
grid.position.y = 0.005;
grid.material.transparent = true;
grid.material.opacity = 0.9;
scene.add(grid);

// border of plot
{
  const pts = [
    new THREE.Vector3(-10, 0.02, -10), new THREE.Vector3(10, 0.02, -10),
    new THREE.Vector3(10, 0.02, 10), new THREE.Vector3(-10, 0.02, 10), new THREE.Vector3(-10, 0.02, -10)
  ];
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xE9001C, transparent: true, opacity: 0.55 }));
  scene.add(line);
}

const floorsGroup = new THREE.Group(); scene.add(floorsGroup);
const wallsGroup = new THREE.Group(); scene.add(wallsGroup);
const objectsGroup = new THREE.Group(); scene.add(objectsGroup);

let ghostGroup = null, wallGhost = null, wallStartMarker = null, wallHoverMarker = null, floorHover = null, selectionBox = null;
const wallMatCache = new Map(), floorMatCache = new Map();

/* ---------- helpers ---------- */
function mat(color, roughness = 0.72, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness, metalness });
}
function addBox(g, w, h, d, material, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function addCyl(g, rt, rb, h, material, x, y, z, seg = 18) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function addSphere(g, r, material, x, y, z, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), material);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function disposeGroup(g) {
  while (g.children.length) {
    const c = g.children.pop();
    c.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material && !Array.isArray(o.material)) {
        // cached wall/floor materials are reused
        if (!o.material.userData || !o.material.userData.cached) o.material.dispose();
      }
    });
  }
}

/* ---------- object builders ---------- */
function buildObject(kind, color) {
  const g = new THREE.Group();
  const main = mat(color, 0.74);
  const darkWood = mat('#3a2f25', 0.78);
  const metal = mat('#a7abb0', 0.35, 0.75);
  const white = mat('#e7e4dd', 0.85);
  const dark = mat('#1f1f23', 0.55);

  switch (kind) {
    case 'table': {
      addBox(g, 1.25, 0.07, 0.72, main, 0, 0.76, 0);
      [[-0.54, -0.28], [0.54, -0.28], [-0.54, 0.28], [0.54, 0.28]].forEach(([x, z]) => addBox(g, 0.055, 0.72, 0.055, darkWood, x, 0.36, z));
      addBox(g, 1.08, 0.05, 0.05, darkWood, 0, 0.68, -0.25);
      addBox(g, 1.08, 0.05, 0.05, darkWood, 0, 0.68, 0.25);
      break;
    }
    case 'chair': {
      const legs = mat('#3a2f25', 0.78);
      [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].forEach(([x, z]) => addBox(g, 0.04, 0.45, 0.04, legs, x, 0.225, z));
      addBox(g, 0.46, 0.065, 0.43, main, 0, 0.47, 0);
      const back = addBox(g, 0.46, 0.42, 0.055, main, 0, 0.79, -0.2); back.rotation.x = -0.09;
      addBox(g, 0.42, 0.035, 0.035, legs, 0, 0.61, -0.19);
      break;
    }
    case 'sofa': {
      addBox(g, 1.65, 0.3, 0.8, main, 0, 0.27, 0);
      addBox(g, 1.65, 0.5, 0.18, main, 0, 0.65, -0.33);
      [-1, 1].forEach(s => addBox(g, 0.16, 0.46, 0.8, main, s * 0.83, 0.5, 0));
      [-0.39, 0.39].forEach(x => addBox(g, 0.72, 0.12, 0.58, mat(color, 0.82), x, 0.48, 0.03));
      [[-0.72, -0.3], [0.72, -0.3], [-0.72, 0.3], [0.72, 0.3]].forEach(([x, z]) => addBox(g, 0.05, 0.18, 0.05, darkWood, x, 0.09, z));
      break;
    }
    case 'bed': {
      addBox(g, 1.35, 0.24, 1.9, darkWood, 0, 0.18, 0);
      addBox(g, 1.28, 0.2, 1.82, white, 0, 0.39, 0);
      addBox(g, 1.26, 0.08, 1.16, main, 0, 0.52, 0.3);
      addBox(g, 0.58, 0.12, 0.36, white, -0.32, 0.54, -0.62);
      addBox(g, 0.58, 0.12, 0.36, white, 0.32, 0.54, -0.62);
      addBox(g, 1.4, 0.75, 0.1, main, 0, 0.58, -0.95);
      break;
    }
    case 'wardrobe': {
      addBox(g, 1.02, 2.08, 0.54, main, 0, 1.04, 0);
      addBox(g, 0.47, 1.92, 0.035, mat(color, 0.82), -0.245, 1.05, 0.285);
      addBox(g, 0.47, 1.92, 0.035, mat(color, 0.82), 0.245, 1.05, 0.285);
      addBox(g, 0.025, 0.22, 0.03, metal, -0.06, 1.05, 0.31);
      addBox(g, 0.025, 0.22, 0.03, metal, 0.06, 1.05, 0.31);
      addBox(g, 0.92, 0.08, 0.48, darkWood, 0, 0.04, 0);
      break;
    }
    case 'shelf': {
      const wm = darkWood;
      [-1, 1].forEach(s => addBox(g, 0.045, 1.82, 0.34, wm, s * 0.48, 0.91, 0));
      for (let i = 0; i < 5; i++) addBox(g, 1.0, 0.04, 0.34, wm, 0, 0.04 + i * 0.43, 0);
      addBox(g, 1.0, 1.82, 0.025, wm, 0, 0.91, -0.17);
      const cols = ['#7a2e25', '#2f4a5c', '#bfa16b', '#d8d0c1', '#4b5a43', '#8d5b3f'];
      for (let r = 0; r < 4; r++) {
        const yb = 0.065 + r * 0.43 + 0.04;
        let x = -0.42;
        for (let b = 0; b < 6; b++) {
          const bw = 0.045 + (b % 3) * 0.018, bh = 0.2 + ((b + r) % 3) * 0.05;
          addBox(g, bw, bh, 0.2, mat(cols[(b + r * 2) % cols.length], 0.86), x + bw / 2, yb + bh / 2, 0.01);
          x += bw + 0.018; if (x > 0.4) break;
        }
      }
      break;
    }
    case 'rug': {
      addBox(g, 1.16, 0.025, 1.16, main, 0, 0.015, 0);
      addBox(g, 0.98, 0.027, 0.98, mat(color, 0.95), 0, 0.018, 0);
      break;
    }
    case 'tree': {
      addCyl(g, 0.09, 0.13, 1.25, mat('#5b4330', 0.9), 0, 0.625, 0, 12);
      addSphere(g, 0.48, main, 0, 1.5, 0, 1.05, 0.9, 1.05);
      addSphere(g, 0.36, main, -0.25, 1.25, 0.1);
      addSphere(g, 0.32, mat(color, 0.8), 0.26, 1.32, -0.06);
      break;
    }
    case 'bush': {
      addSphere(g, 0.3, main, 0, 0.3, 0);
      addSphere(g, 0.23, main, -0.22, 0.24, 0.06);
      addSphere(g, 0.22, main, 0.2, 0.22, -0.05);
      addSphere(g, 0.18, mat(color, 0.82), 0.05, 0.42, 0.05);
      break;
    }
    case 'vase': {
      addCyl(g, 0.1, 0.13, 0.4, main, 0, 0.2, 0, 20);
      addCyl(g, 0.055, 0.095, 0.16, main, 0, 0.48, 0, 20);
      addSphere(g, 0.13, mat(color, 0.6), 0, 0.3, 0, 0.7, 1.2, 0.7);
      break;
    }
    case 'lamp': {
      addCyl(g, 0.18, 0.21, 0.05, dark, 0, 0.025, 0, 24);
      addCyl(g, 0.022, 0.025, 1.45, metal, 0, 0.75, 0, 12);
      const shade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.3, 0.32, 26, 1, true),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.9, side: THREE.DoubleSide, emissive: new THREE.Color(color), emissiveIntensity: 0.45 })
      );
      shade.position.y = 1.55; shade.castShadow = true; g.add(shade);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe2b0 }));
      bulb.position.y = 1.45; g.add(bulb);
      const pl = new THREE.PointLight(0xffc98a, 5.5, 4.5, 2); pl.position.set(0, 1.5, 0); g.add(pl);
      break;
    }
    default: {
      addBox(g, 0.8, 0.8, 0.8, main, 0, 0.4, 0);
    }
  }
  return g;
}

/* ---------- scene rebuild ---------- */
function rebuildWalls() {
  disposeGroup(wallsGroup);
  for (const w of state.walls) {
    const x1 = gridToWorld(w.x1), z1 = gridToWorld(w.z1), x2 = gridToWorld(w.x2), z2 = gridToWorld(w.z2);
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.01) continue;
    const matKey = w.color || '#e8e3d9';
    let material = wallMatCache.get(matKey);
    if (!material) {
      material = new THREE.MeshStandardMaterial({ color: new THREE.Color(matKey), roughness: 0.88 });
      material.userData.cached = true; wallMatCache.set(matKey, material);
    }
    const horiz = Math.abs(dx) >= Math.abs(dz);
    const geo = horiz ? new THREE.BoxGeometry(len + WALL_T, WALL_H, WALL_T) : new THREE.BoxGeometry(WALL_T, WALL_H, len + WALL_T);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set((x1 + x2) / 2, WALL_H / 2, (z1 + z2) / 2);
    mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.userData.wallId = w.id;
    wallsGroup.add(mesh);
  }
}

function floorMaterialFor(id) {
  const item = FLOOR_BY_ID[id] || FLOOR_BY_ID.floor_oak;
  let m = floorMatCache.get(item.id);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: new THREE.Color(item.color), roughness: item.roughness ?? 0.7, metalness: 0.02 });
    m.userData.cached = true; floorMatCache.set(item.id, m);
  }
  return m;
}
function rebuildFloors() {
  disposeGroup(floorsGroup);
  for (const key of Object.keys(state.floors)) {
    const [cx, cz] = key.split(',').map(Number);
    if (!isFinite(cx) || !isFinite(cz) || cx < 0 || cx >= GRID || cz < 0 || cz >= GRID) continue;
    const tile = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.045, 0.98), floorMaterialFor(state.floors[key]));
    tile.position.set(cellCenter(cx), 0.0225, cellCenter(cz));
    tile.receiveShadow = true; tile.castShadow = false;
    tile.userData.floorKey = key;
    floorsGroup.add(tile);
  }
}
function updateOneFloorTile(key) {
  const existing = floorsGroup.children.find(c => c.userData.floorKey === key);
  if (existing) { floorsGroup.remove(existing); existing.geometry.dispose(); }
  if (!state.floors[key]) return;
  const [cx, cz] = key.split(',').map(Number);
  const tile = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.045, 0.98), floorMaterialFor(state.floors[key]));
  tile.position.set(cellCenter(cx), 0.0225, cellCenter(cz)); tile.receiveShadow = true; tile.userData.floorKey = key;
  floorsGroup.add(tile);
}
function rebuildObjects() {
  disposeGroup(objectsGroup);
  for (const o of state.objects) {
    const g = buildObject(o.kind, o.color);
    g.position.set(cellCenter(o.cx), 0, cellCenter(o.cz));
    g.rotation.y = deg(o.rot || 0);
    g.scale.setScalar(o.scale ?? 1);
    g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    g.userData.itemId = o.id;
    objectsGroup.add(g);
  }
  updateSelectionVisual();
}
function rebuildAll() {
  rebuildWalls(); rebuildFloors(); rebuildObjects();
  updateInspector(); updateStats(); updateUndoUI();
}

/* ---------- selection / highlight ---------- */
function objectById(id) { return state.objects.find(o => o.id === id); }
function updateSelectionVisual() {
  if (selectionBox) { scene.remove(selectionBox); selectionBox.geometry.dispose(); selectionBox.material.dispose(); selectionBox = null; }
  const obj = objectById(selectedId);
  const group = objectsGroup.children.find(c => c.userData.itemId === selectedId);
  if (!obj || !group) { if (selectedId) { selectedId = null; updateInspector(); } return; }
  selectionBox = new THREE.BoxHelper(group, 0xE9001C);
  selectionBox.material.depthTest = false; selectionBox.material.transparent = true; selectionBox.material.opacity = 0.95;
  selectionBox.renderOrder = 50; scene.add(selectionBox);
}

/* ---------- catalog ---------- */
function iconSvg(item) {
  const c = item.color;
  if (item.cat === 'walls' || item.cat === 'floors') {
    const pat = item.cat === 'floors' ? `<path d="M0 32 H64 M0 48 H64 M18 24 V64 M42 24 V64" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>` : '';
    return `<svg viewBox="0 0 64 64" preserveAspectRatio="none"><rect width="64" height="64" fill="${c}"/>${pat}<rect x="1" y="1" width="62" height="62" fill="none" stroke="rgba(255,255,255,.22)"/></svg>`;
  }
  const k = item.kind;
  const stroke = 'rgba(255,255,255,.5)';
  let art = '';
  if (k === 'table') art = `<rect x="12" y="24" width="40" height="7" fill="${c}"/><path d="M17 31 V48 M47 31 V48" stroke="${c}" stroke-width="3"/>`;
  else if (k === 'chair') art = `<rect x="21" y="29" width="22" height="6" fill="${c}"/><path d="M21 26 V19 H43 V26 M24 35 V49 M40 35 V49" fill="none" stroke="${c}" stroke-width="3"/>`;
  else if (k === 'sofa') art = `<rect x="10" y="31" width="44" height="14" rx="3" fill="${c}"/><rect x="10" y="22" width="44" height="13" rx="4" fill="${c}" opacity=".85"/><rect x="8" y="28" width="6" height="18" rx="2" fill="${c}"/><rect x="50" y="28" width="6" height="18" rx="2" fill="${c}"/>`;
  else if (k === 'bed') art = `<rect x="14" y="27" width="36" height="23" rx="2" fill="${c}"/><rect x="14" y="18" width="36" height="10" rx="2" fill="${c}" opacity=".8"/><rect x="19" y="22" width="11" height="6" rx="2" fill="#f1efe9"/><rect x="35" y="22" width="11" height="6" rx="2" fill="#f1efe9"/>`;
  else if (k === 'wardrobe') art = `<rect x="20" y="12" width="24" height="40" rx="1" fill="${c}"/><path d="M32 14 V50" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/><circle cx="29" cy="33" r="1.5" fill="rgba(255,255,255,.8)"/><circle cx="35" cy="33" r="1.5" fill="rgba(255,255,255,.8)"/>`;
  else if (k === 'shelf') art = `<rect x="17" y="12" width="30" height="40" fill="none" stroke="${c}" stroke-width="3"/><path d="M17 24 H47 M17 36 H47 M17 47 H47" stroke="${c}" stroke-width="2.5"/><rect x="22" y="15" width="4" height="8" fill="#bfa16b"/><rect x="28" y="16" width="5" height="7" fill="#7a2e25"/><rect x="36" y="27" width="4" height="8" fill="#2f4a5c"/>`;
  else if (k === 'rug') art = `<rect x="14" y="18" width="36" height="28" rx="2" fill="${c}"/><rect x="19" y="23" width="26" height="18" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/>`;
  else if (k === 'tree') art = `<rect x="30" y="36" width="5" height="17" fill="#5b4330"/><circle cx="32" cy="27" r="14" fill="${c}"/><circle cx="23" cy="33" r="8" fill="${c}" opacity=".85"/><circle cx="41" cy="32" r="7" fill="${c}" opacity=".8"/>`;
  else if (k === 'bush') art = `<circle cx="26" cy="38" r="10" fill="${c}"/><circle cx="38" cy="38" r="10" fill="${c}"/><circle cx="32" cy="29" r="9" fill="${c}" opacity=".9"/>`;
  else if (k === 'vase') art = `<path d="M26 20 C30 24 30 30 26 35 C20 42 24 52 32 52 C40 52 44 42 38 35 C34 30 34 24 38 20 Z" fill="${c}"/>`;
  else if (k === 'lamp') art = `<path d="M22 23 H42 L47 36 H17 Z" fill="${c}"/><path d="M32 36 V52 M25 52 H39" stroke="${c}" stroke-width="3"/>`;
  else art = `<rect x="18" y="18" width="28" height="28" fill="${c}"/>`;
  return `<svg viewBox="0 0 64 64">${art}<rect x="1" y="1" width="62" height="62" fill="none" stroke="${stroke}" opacity=".35"/></svg>`;
}
function catalogMatches(item, q) {
  if (!q) return true;
  return item.name.toLowerCase().includes(q.toLowerCase());
}
function renderCatalog() {
  const gridEl = $('catalogGrid');
  const q = searchQuery.trim();
  const items = q ? CATALOG.filter(x => catalogMatches(x, q)) : CATALOG.filter(x => x.cat === currentCat);
  if (!items.length) { gridEl.innerHTML = '<div class="catalog-empty">Ничего не найдено. Измените запрос.</div>'; return; }
  gridEl.innerHTML = items.map(item => {
    const active = (item.cat === 'walls' && tool === 'wall' && currentWall && currentWall.id === item.id)
      || (item.cat === 'floors' && tool === 'floor' && currentFloor && currentFloor.id === item.id)
      || (item.cat !== 'walls' && item.cat !== 'floors' && tool === 'place' && currentObject && currentObject.catalogId === item.id);
    const sub = item.cat === 'walls' ? 'материал стены' : item.cat === 'floors' ? 'покрытие пола' : (item.cat === 'furniture' ? 'мебель' : item.cat === 'light' ? 'освещение' : 'декор');
    return `<button type="button" class="cat-card${active ? ' active' : ''}" data-id="${item.id}">
      <span class="thumb">${iconSvg(item)}</span>
      <span class="card-name">${item.name}</span>
      <span class="card-price">${sub}</span>
    </button>`;
  }).join('');
  gridEl.querySelectorAll('.cat-card').forEach(btn => btn.addEventListener('click', () => chooseCatalog(btn.dataset.id)));
}
function chooseCatalog(id) {
  const item = CATALOG.find(x => x.id === id); if (!item) return;
  if (selectedId) selectObject(null);
  if (item.cat === 'walls') {
    currentWall = item; setTool('wall'); showToast('Стена: ' + item.name + '. Кликните начало и конец стены.');
  } else if (item.cat === 'floors') {
    currentFloor = item; setTool('floor'); showToast('Пол: ' + item.name + '. Кликайте или ведите по клеткам.');
  } else {
    currentObject = { catalogId: item.id, kind: item.kind, color: item.color };
    ghostRot = 0; ghostScale = 1; setTool('place');
    showToast(item.name + ': коснитесь клетки, чтобы поставить');
  }
  renderCatalog();
  closeMobilePanels();
}
$('catalogSearch').addEventListener('input', (e) => { searchQuery = e.target.value; renderCatalog(); });
document.querySelectorAll('.cat-tab').forEach(tab => tab.addEventListener('click', () => {
  currentCat = tab.dataset.cat; searchQuery = ''; $('catalogSearch').value = '';
  document.querySelectorAll('.cat-tab').forEach(t => t.classList.toggle('active', t === tab));
  const hints = {
    walls: 'Выберите материал стены, затем кликните по сетке: первый клик — начало, второй — конец стены.',
    floors: 'Выберите покрытие пола и закрашивайте клетки кликом или протягиванием.',
    furniture: 'Выберите предмет, затем коснитесь клетки на участке. Повторный клик ставит ещё один.',
    decor: 'Декор и растения. Объекты можно двигать, поворачивать, менять цвет и масштаб.',
    light: 'Светильники добавляют тёплый свет. Их можно двигать и менять цвет абажура.'
  };
  $('catHint').textContent = hints[currentCat] || '';
  renderCatalog();
}));

/* ---------- ghost previews ---------- */
function clearGhost() {
  if (ghostGroup) { scene.remove(ghostGroup); disposeGroup(ghostGroup); ghostGroup = null; }
}
function buildGhostForCurrent() {
  clearGhost();
  if (!currentObject) return;
  const g = buildObject(currentObject.kind, currentObject.color);
  const c = new THREE.Color(currentObject.color);
  g.traverse(o => {
    if (o.isLight) { o.visible = false; return; }
    if (o.isMesh) {
      o.material = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.5, depthWrite: false });
      o.castShadow = false; o.receiveShadow = false;
    }
  });
  g.scale.setScalar(ghostScale);
  g.rotation.y = deg(ghostRot);
  ghostGroup = g;
  scene.add(g);
}
function clearWallHelpers() {
  if (wallGhost) { scene.remove(wallGhost); wallGhost.geometry.dispose(); wallGhost.material.dispose(); wallGhost = null; }
  if (wallStartMarker) { scene.remove(wallStartMarker); wallStartMarker.geometry.dispose(); wallStartMarker.material.dispose(); wallStartMarker = null; }
  if (wallHoverMarker) { scene.remove(wallHoverMarker); wallHoverMarker.geometry.dispose(); wallHoverMarker.material.dispose(); wallHoverMarker = null; }
  if (floorHover) { scene.remove(floorHover); floorHover.geometry.dispose(); floorHover.material.dispose(); floorHover = null; }
}
function updateFloorHover(cell) {
  if (floorHover) { scene.remove(floorHover); floorHover.geometry.dispose(); floorHover.material.dispose(); floorHover = null; }
  if (tool !== 'floor' || !cell || !cell.inside) return;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.94), new THREE.MeshBasicMaterial({ color: 0xE9001C, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(cellCenter(cell.cx), 0.06, cellCenter(cell.cz));
  floorHover = m; scene.add(m);
}
function updateWallPreview(vertex) {
  if (wallHoverMarker) { scene.remove(wallHoverMarker); wallHoverMarker.geometry.dispose(); wallHoverMarker.material.dispose(); wallHoverMarker = null; }
  if (wallGhost) { scene.remove(wallGhost); wallGhost.geometry.dispose(); wallGhost.material.dispose(); wallGhost = null; }
  if (tool !== 'wall') return;
  if (!vertex || !vertex.inside) { if (wallStartMarker) { scene.remove(wallStartMarker); wallStartMarker.geometry.dispose(); wallStartMarker.material.dispose(); wallStartMarker = null; } return; }
  if (!wallStart) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 20), new THREE.MeshBasicMaterial({ color: 0xE9001C, transparent: true, opacity: 0.85 }));
    m.position.set(gridToWorld(vertex.x), 0.07, gridToWorld(vertex.z)); wallStartMarker = m; scene.add(m); return;
  }
  if (!wallStartMarker) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 20), new THREE.MeshBasicMaterial({ color: 0xE9001C, transparent: true, opacity: 0.85 }));
    m.position.set(gridToWorld(wallStart.x), 0.07, gridToWorld(wallStart.z)); wallStartMarker = m; scene.add(m);
  }
  const end = constrainWallEnd(wallStart, vertex);
  if (end.x === wallStart.x && end.z === wallStart.z) return;
  const x1 = gridToWorld(wallStart.x), z1 = gridToWorld(wallStart.z), x2 = gridToWorld(end.x), z2 = gridToWorld(end.z);
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
  const horiz = Math.abs(dx) >= Math.abs(dz);
  const geo = horiz ? new THREE.BoxGeometry(len, WALL_H, WALL_T + 0.04) : new THREE.BoxGeometry(WALL_T + 0.04, WALL_H, len);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xE9001C, transparent: true, opacity: 0.38, depthWrite: false }));
  mesh.position.set((x1 + x2) / 2, WALL_H / 2, (z1 + z2) / 2);
  wallGhost = mesh; scene.add(mesh);
}

/* ---------- raycast helpers ---------- */
const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const ndc = new THREE.Vector2();
const tmpPoint = new THREE.Vector3();

function updateNdc(e) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  raycaster.setFromCamera(ndc, camera);
}
function groundHit(e) {
  updateNdc(e);
  const p = new THREE.Vector3();
  if (!raycaster.ray.intersectPlane(groundPlane, p)) return null;
  const cx = Math.floor(p.x + HALF), cz = Math.floor(p.z + HALF);
  return { x: p.x, z: p.z, cx, cz, inside: cx >= 0 && cx < GRID && cz >= 0 && cz < GRID };
}
function vertexHit(e) {
  const g = groundHit(e); if (!g) return null;
  const x = clamp(Math.round(g.x + HALF), 0, GRID), z = clamp(Math.round(g.z + HALF), 0, GRID);
  return { x, z, inside: g.inside };
}
function pickObject(e) {
  updateNdc(e);
  const hits = raycaster.intersectObjects(objectsGroup.children, true);
  for (const h of hits) {
    let o = h.object;
    while (o) { if (o.userData && o.userData.itemId) return { id: o.userData.itemId, point: h.point }; o = o.parent; }
  }
  return null;
}
function pickAny(e) {
  updateNdc(e);
  const hits = raycaster.intersectObjects([objectsGroup, wallsGroup, floorsGroup], true);
  for (const h of hits) {
    let o = h.object;
    while (o) {
      if (o.userData && o.userData.itemId) return { type: 'object', id: o.userData.itemId };
      if (o.userData && o.userData.wallId) return { type: 'wall', id: o.userData.wallId };
      if (o.userData && o.userData.floorKey) return { type: 'floor', key: o.userData.floorKey };
      o = o.parent;
    }
  }
  return null;
}

/* ---------- walls ---------- */
function constrainWallEnd(start, vertex) {
  const dx = Math.abs(vertex.x - start.x), dz = Math.abs(vertex.z - start.z);
  if (dx >= dz) return { x: vertex.x, z: start.z };
  return { x: start.x, z: vertex.z };
}
function wallExists(x1, z1, x2, z2) {
  return state.walls.some(w => (w.x1 === x1 && w.z1 === z1 && w.x2 === x2 && w.z2 === z2) || (w.x1 === x2 && w.z1 === z2 && w.x2 === x1 && w.z2 === z1));
}
function addWallSegment(start, end) {
  if (start.x === end.x && start.z === end.z) return false;
  if (wallExists(start.x, start.z, end.x, end.z)) { showToast('Такая стена уже есть', 'warn'); return false; }
  state.walls.push({ id: state.nextId++, x1: start.x, z1: start.z, x2: end.x, z2: end.z, color: currentWall.color });
  return true;
}

/* ---------- floors ---------- */
function paintAtClient(e) {
  const g = groundHit(e); if (!g || !g.inside) return;
  const key = cellKey(g.cx, g.cz);
  const id = currentFloor.id;
  if (state.floors[key] === id) return;
  state.floors[key] = id; paintChanged = true;
  updateOneFloorTile(key); updateStats();
}

/* ---------- object placement / collision ---------- */
function pointSegDist(px, pz, x1, z1, x2, z2) {
  const dx = x2 - x1, dz = z2 - z1;
  const l2 = dx * dx + dz * dz;
  if (l2 === 0) return Math.hypot(px - x1, pz - z1);
  let t = ((px - x1) * dx + (pz - z1) * dz) / l2;
  t = clamp(t, 0, 1);
  return Math.hypot(px - (x1 + t * dx), pz - (z1 + t * dz));
}
function wallCollision(cx, cz, radius) {
  const px = cellCenter(cx), pz = cellCenter(cz);
  for (const w of state.walls) {
    const d = pointSegDist(px, pz, gridToWorld(w.x1), gridToWorld(w.z1), gridToWorld(w.x2), gridToWorld(w.z2));
    if (d < radius + WALL_T / 2 + 0.02) return true;
  }
  return false;
}
function overlapsAny(cx, cz, kind, scale, ignoreId = null) {
  const r = (OBJECT_META[kind]?.radius || 0.4) * scale;
  const px = cellCenter(cx), pz = cellCenter(cz);
  for (const o of state.objects) {
    if (o.id === ignoreId) continue;
    const or = (OBJECT_META[o.kind]?.radius || 0.4) * (o.scale ?? 1);
    if (Math.hypot(px - cellCenter(o.cx), pz - cellCenter(o.cz)) < r + or - 0.08) return true;
  }
  return false;
}
function placeObjectAt(cx, cz) {
  if (!currentObject) return;
  const scale = ghostScale;
  const r = (OBJECT_META[currentObject.kind]?.radius || 0.4) * scale;
  if (wallCollision(cx, cz, r)) { showToast('Нельзя ставить в стену — выберите другое место', 'error'); return false; }
  const overlap = overlapsAny(cx, cz, currentObject.kind, scale);
  const obj = { id: state.nextId++, kind: currentObject.kind, cx, cz, rot: ghostRot, scale, color: currentObject.color };
  state.objects.push(obj);
  rebuildObjects(); record(); updateStats();
  selectObject(obj.id);
  showToast((overlap ? 'Объекты пересекаются. ' : '') + (OBJECT_META[obj.kind]?.name || 'Объект') + ' установлен' + (overlap ? '' : ''), overlap ? 'warn' : 'ok');
  updateGhostPositionFromCell(cx, cz);
  return true;
}

/* ---------- ghost positioning ---------- */
let ghostCell = { cx: 9, cz: 9 };
function updateGhostPositionFromCell(cx, cz) {
  if (ghostGroup) {
    ghostGroup.position.set(cellCenter(cx), 0.03, cellCenter(cz));
    ghostGroup.rotation.y = deg(ghostRot);
    ghostGroup.scale.setScalar(ghostScale);
  }
}
function updateGhostFromEvent(e) {
  if (tool !== 'place' || !currentObject) return;
  const g = groundHit(e); if (!g) return;
  if (!g.inside) { if (ghostGroup) ghostGroup.visible = false; return; }
  if (ghostGroup) ghostGroup.visible = true;
  ghostCell = { cx: g.cx, cz: g.cz };
  updateGhostPositionFromCell(g.cx, g.cz);
}

/* ---------- tool management ---------- */
function syncToolButtons() {
  const map = { select: 'toolSelect', wall: 'toolWall', floor: 'toolFloor', place: 'toolObject', eyedropper: 'toolEyedropper', hammer: 'toolHammer' };
  document.querySelectorAll('.toolbar .tool[data-tool]').forEach(b => b.classList.toggle('active', b.id === map[tool]));
  const labels = {
    select: 'Выбор · кликните объект или пустое место',
    wall: 'Стена · кликните начало, затем конец' + (wallStart ? ' · выберите конец' : ''),
    floor: 'Пол · ' + currentFloor.name + ' · кликайте или ведите по клеткам',
    place: (currentObject ? (OBJECT_META[currentObject.kind]?.name || 'Объект') + ' · коснитесь клетки' : 'Объект · выберите в каталоге'),
    eyedropper: 'Пипетка · кликните объект, чтобы скопировать тип и цвет',
    hammer: 'Кувалда · кликните объект, стену или пол, чтобы удалить'
  };
  $('statusPill').innerHTML = labels[tool] || 'Выбор';
  syncInspectorButtons();
}
function setTool(next) {
  if (next === 'catalog') { openCatalog(); return; }
  if (!['select', 'wall', 'floor', 'place', 'eyedropper', 'hammer'].includes(next)) return;
  tool = next;
  wallStart = null; clearWallHelpers();
  if (floorHover) { scene.remove(floorHover); floorHover.geometry.dispose(); floorHover.material.dispose(); floorHover = null; }
  clearGhost();
  controls.enabled = (tool !== 'floor');
  if (tool === 'place' && currentObject) {
    buildGhostForCurrent();
    const c = ghostCell; ghostGroup.visible = true;
    updateGhostPositionFromCell(c.cx, c.cz);
    updateGhostPreviewValidity(c.cx, c.cz);
  }
  if (tool === 'select') updateSelectionVisual();
  syncToolButtons();
  if (window.innerWidth <= 900) closeMobilePanels(false);
}
function updateGhostPreviewValidity(cx, cz) {
  if (!ghostGroup || !currentObject) return;
  const blocked = wallCollision(cx, cz, (OBJECT_META[currentObject.kind]?.radius || 0.4) * ghostScale);
  ghostGroup.traverse(o => { if (o.isMesh && o.material) { o.material.color.set(blocked ? '#ff3b4e' : currentObject.color); } });
}

/* ---------- selection / inspector ---------- */
function selectObject(id) {
  selectedId = id || null;
  updateSelectionVisual();
  updateInspector();
  syncInspectorButtons();
}
function updateInspector() {
  const obj = objectById(selectedId);
  inspectorSync = true;
  if (!obj) {
    $('inspectorEmpty').hidden = false; $('inspectorBody').hidden = true;
    $('inspectorTitle').textContent = 'Объект';
    inspectorSync = false; return;
  }
  $('inspectorEmpty').hidden = true; $('inspectorBody').hidden = false;
  const meta = OBJECT_META[obj.kind] || { name: 'Объект' };
  $('inspectorTitle').textContent = meta.name;
  $('insKind').textContent = meta.name;
  $('insX').value = obj.cx + 1; $('insZ').value = obj.cz + 1;
  $('insRot').value = String(((obj.rot % 360) + 360) % 360);
  $('insScale').value = obj.scale ?? 1;
  $('insScaleLabel').textContent = (obj.scale ?? 1).toFixed(1).replace('.', ',');
  $('insColor').value = obj.color; $('insColorText').textContent = obj.color.toUpperCase();
  inspectorSync = false;
}
function updateInspectorObject(mutator, rec = true) {
  const obj = objectById(selectedId); if (!obj) return false;
  mutator(obj);
  const g = objectsGroup.children.find(c => c.userData.itemId === obj.id);
  if (g) {
    g.position.set(cellCenter(obj.cx), 0, cellCenter(obj.cz));
    g.rotation.y = deg(obj.rot || 0);
    g.scale.setScalar(obj.scale ?? 1);
  }
  updateSelectionVisual(); updateStats();
  if (rec) record();
  return true;
}
$('insX').addEventListener('change', () => {
  if (inspectorSync) return;
  const obj = objectById(selectedId); if (!obj) return;
  const cx = clamp(Math.round(Number($('insX').value)) - 1, 0, GRID - 1);
  if (wallCollision(cx, obj.cz, (OBJECT_META[obj.kind]?.radius || 0.4) * (obj.scale ?? 1))) { showToast('Там стена — выберите другую клетку', 'error'); updateInspector(); return; }
  updateInspectorObject(o => { o.cx = cx; });
});
$('insZ').addEventListener('change', () => {
  if (inspectorSync) return;
  const obj = objectById(selectedId); if (!obj) return;
  const cz = clamp(Math.round(Number($('insZ').value)) - 1, 0, GRID - 1);
  if (wallCollision(obj.cx, cz, (OBJECT_META[obj.kind]?.radius || 0.4) * (obj.scale ?? 1))) { showToast('Там стена — выберите другую клетку', 'error'); updateInspector(); return; }
  updateInspectorObject(o => { o.cz = cz; });
});
$('insRot').addEventListener('change', () => { if (!inspectorSync) updateInspectorObject(o => { o.rot = Number($('insRot').value) || 0; }); });
$('insRotL').addEventListener('click', () => rotateSelected(-90));
$('insRotR').addEventListener('click', () => rotateSelected(90));
$('insScale').addEventListener('input', () => {
  if (inspectorSync) return;
  const obj = objectById(selectedId); if (!obj) return;
  const s = clamp(Number($('insScale').value) || 1, 0.5, 2);
  $('insScaleLabel').textContent = s.toFixed(1).replace('.', ',');
  updateInspectorObject(o => { o.scale = s; }, false);
});
$('insScale').addEventListener('change', () => { if (!inspectorSync) record(); });
$('insColor').addEventListener('input', () => {
  if (inspectorSync) return;
  const obj = objectById(selectedId); if (!obj) return;
  obj.color = $('insColor').value; $('insColorText').textContent = obj.color.toUpperCase();
  rebuildObjects();
});
$('insColor').addEventListener('change', () => { if (!inspectorSync) { record(); showToast('Цвет изменён'); } });
$('insDelete').addEventListener('click', deleteSelected);

function rotateSelected(delta) {
  const obj = objectById(selectedId);
  if (obj) {
    updateInspectorObject(o => { o.rot = ((o.rot || 0) + delta + 360) % 360; });
    updateInspector(); showToast('Поворот: ' + (objectById(selectedId)?.rot ?? 0) + '°');
    return;
  }
  if (tool === 'place' && currentObject) {
    ghostRot = (ghostRot + delta + 360) % 360;
    if (ghostGroup) ghostGroup.rotation.y = deg(ghostRot);
    showToast('Поворот: ' + ghostRot + '°');
    return;
  }
  showToast('Выберите объект для поворота', 'warn');
}
function deleteSelected() {
  const obj = objectById(selectedId); if (!obj) return;
  state.objects = state.objects.filter(o => o.id !== selectedId);
  selectedId = null;
  rebuildObjects(); record(); updateStats(); updateInspector();
  showToast('Объект удалён');
}
function syncInspectorButtons() {
  const has = !!objectById(selectedId);
  $('insDelete').disabled = !has;
  $('btnRotate').disabled = !has && !(tool === 'place' && currentObject);
  $('btnColor').disabled = !has && !(tool === 'place' && currentObject);
}

/* ---------- history ---------- */
function snapshot() {
  return JSON.stringify({ walls: state.walls, floors: state.floors, objects: state.objects, nextId: state.nextId });
}
function setStateFromData(data) {
  state.walls = Array.isArray(data.walls) ? data.walls : [];
  state.floors = data.floors && typeof data.floors === 'object' ? data.floors : {};
  state.objects = Array.isArray(data.objects) ? data.objects : [];
  state.nextId = data.nextId || computeNextId();
}
function computeNextId() {
  let max = 0;
  state.walls.forEach(w => max = Math.max(max, w.id || 0));
  state.objects.forEach(o => max = Math.max(max, o.id || 0));
  return max + 1;
}
function restoreSnapshot(snapStr) {
  restoring = true;
  try { setStateFromData(JSON.parse(snapStr)); } catch (e) { console.warn(e); }
  if (selectedId && !objectById(selectedId)) selectedId = null;
  rebuildAll(); updateInspector(); syncInspectorButtons(); syncToolButtons();
  if (ghostGroup) { buildGhostForCurrent(); updateGhostPositionFromCell(ghostCell.cx, ghostCell.cz); }
  restoring = false;
}
function initHistory() {
  history = [snapshot()]; histIndex = 0; updateUndoUI();
}
function record() {
  if (restoring) return;
  const s = snapshot();
  if (history[histIndex] === s) return;
  history = history.slice(0, histIndex + 1);
  history.push(s);
  if (history.length > 80) history.shift();
  histIndex = history.length - 1;
  updateUndoUI(); markDirty();
}
function undo() {
  if (histIndex <= 0) return;
  histIndex--; restoreSnapshot(history[histIndex]);
  showToast('Действие отменено');
}
function redo() {
  if (histIndex >= history.length - 1) return;
  histIndex++; restoreSnapshot(history[histIndex]);
  showToast('Действие повторено');
}
function updateUndoUI() {
  $('btnUndo').disabled = histIndex <= 0;
  $('btnRedo').disabled = histIndex >= history.length - 1;
}

/* ---------- save / load / export / import ---------- */
function markDirty() {
  dirty = true;
  const el = $('autosave');
  el.textContent = 'Есть изменения · сохранение через 10 с';
  el.classList.remove('ok');
}
function saveLocal(silent = false) {
  try {
    localStorage.setItem(STORAGE_KEY, snapshot());
    dirty = false;
    const d = new Date();
    const el = $('autosave');
    el.textContent = 'Сохранено ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    el.classList.add('ok');
    if (!silent) showToast('Проект сохранён в браузере', 'ok');
    else showToast('Автосохранение выполнено', 'ok');
  } catch (e) { showToast('Не удалось сохранить: ' + e.message, 'error'); }
}
function loadLocal(silent = false) {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) { if (!silent) showToast('Сохранённого проекта пока нет', 'warn'); return false; }
  try {
    const data = JSON.parse(raw);
    setStateFromData(data);
    selectedId = null;
    rebuildAll(); updateInspector(); initHistory();
    dirty = false;
    const el = $('autosave'); el.textContent = 'Загружено из браузера'; el.classList.add('ok');
    if (!silent) showToast('Проект загружен', 'ok');
    return true;
  } catch (e) { if (!silent) showToast('Файл сохранения повреждён', 'error'); return false; }
}
function exportJSON() {
  const data = { app: 'um-build-mode', version: 1, savedAt: new Date().toISOString(), state: JSON.parse(snapshot()) };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'um-build-plan-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('JSON экспортирован', 'ok');
}
function importJSONFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const data = parsed.state || parsed;
      if (!data || typeof data !== 'object' || (!Array.isArray(data.walls) && !Array.isArray(data.objects))) throw new Error('Неверный формат');
      setStateFromData(data); selectedId = null;
      rebuildAll(); updateInspector(); initHistory(); markDirty();
      showToast('Проект импортирован', 'ok');
    } catch (e) { showToast('Не удалось импортировать: ' + e.message, 'error'); }
  };
  reader.readAsText(file);
}
$('importFile').addEventListener('change', (e) => {
  const f = e.target.files[0]; if (f) importJSONFile(f);
  e.target.value = '';
});

function clearPlot() {
  state.walls = []; state.floors = {}; state.objects = []; state.nextId = 1;
  selectedId = null; wallStart = null; clearWallHelpers();
  rebuildAll(); record(); updateInspector();
  showToast('Участок очищен');
}

/* ---------- stats / toast ---------- */
function updateStats() {
  const floorCount = Object.keys(state.floors).length;
  $('inspectorStats').textContent = `Участок 20×20 · ${state.walls.length} стен · ${floorCount} клеток пола · ${state.objects.length} объектов`;
}
function showToast(msg, type = '') {
  const el = $('toast');
  el.textContent = msg;
  el.className = 'toast show' + (type ? ' ' + type : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = 'toast' + (type ? ' ' + type : ''); }, 2400);
}

/* ---------- toolbar actions ---------- */
$('toolbar').addEventListener('click', (e) => {
  const btn = e.target.closest('button'); if (!btn) return;
  if (btn.dataset.tool) { setTool(btn.dataset.tool); return; }
  const action = btn.dataset.action;
  if (action === 'rotate') rotateSelected(90);
  else if (action === 'color') {
    const obj = objectById(selectedId);
    if (obj) { $('globalColor').value = obj.color; $('globalColor').click(); }
    else if (tool === 'place' && currentObject) { $('globalColor').value = currentObject.color; $('globalColor').click(); }
    else showToast('Сначала выберите объект', 'warn');
  }
  else if (action === 'undo') undo();
  else if (action === 'redo') redo();
  else if (action === 'save') saveLocal(false);
  else if (action === 'load') loadLocal(false);
  else if (action === 'export') exportJSON();
  else if (action === 'import') $('importFile').click();
  else if (action === 'camera') resetCamera();
  else if (action === 'top') topView();
  else if (action === 'clear') clearPlot();
});
$('globalColor').addEventListener('input', (e) => {
  const color = e.target.value;
  if (selectedId) {
    const obj = objectById(selectedId); if (!obj) return;
    obj.color = color; rebuildObjects(); updateInspector();
  } else if (tool === 'place' && currentObject) {
    currentObject.color = color; buildGhostForCurrent(); updateGhostPositionFromCell(ghostCell.cx, ghostCell.cz);
  }
});
$('globalColor').addEventListener('change', () => { if (selectedId || (tool === 'place' && currentObject)) record(); });

/* ---------- camera ---------- */
function resetCamera() {
  const mobile = window.innerWidth <= 900;
  camera.position.set(mobile ? 16.5 : 13.5, mobile ? 18.5 : 14.5, mobile ? 22 : 17.5);
  controls.target.set(0, 0.55, 0);
  controls.update();
}
function topView() {
  camera.position.set(0, 29, 0.01);
  controls.target.set(0, 0, 0);
  controls.update();
}

/* ---------- pointer interaction ---------- */
function isUiTarget(target) {
  return !!(target && target.closest && target.closest('.panel, .topbar, .bottombar, .mobile-tabs, .toast, input, button, select'));
}
function onPointerDown(e) {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (isUiTarget(e.target)) return;
  pointerDown = { x: e.clientX, y: e.clientY, moved: false, pointerType: e.pointerType };
  if (tool === 'floor') {
    controls.enabled = false;
    painting = true; paintBefore = snapshot(); paintChanged = false;
    paintAtClient(e);
    e.preventDefault();
    return;
  }
  if (tool === 'select') {
    const hit = pickObject(e);
    if (hit) {
      selectObject(hit.id);
      const g = groundHit(e);
      const obj = objectById(hit.id);
      dragging = { id: hit.id, startCx: obj.cx, startCz: obj.cz, startX: g ? g.x : 0, startZ: g ? g.z : 0, moved: false };
      controls.enabled = false;
    }
  }
  if (tool === 'place') { updateGhostFromEvent(e); }
  if (tool === 'wall') { updateWallPreview(vertexHit(e)); }
}
function onPointerMove(e) {
  if (pointerDown) {
    if (Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y) > 7) pointerDown.moved = true;
  }
  if (painting) { paintAtClient(e); return; }
  if (dragging) {
    if (!pointerDown || !pointerDown.moved) return;
    dragging.moved = true;
    const g = groundHit(e); if (!g) return;
    const obj = objectById(dragging.id); if (!obj) return;
    const dx = Math.round(g.x - dragging.startX), dz = Math.round(g.z - dragging.startZ);
    const cx = clamp(dragging.startCx + dx, 0, GRID - 1), cz = clamp(dragging.startCz + dz, 0, GRID - 1);
    if (cx === obj.cx && cz === obj.cz) return;
    const r = (OBJECT_META[obj.kind]?.radius || 0.4) * (obj.scale ?? 1);
    if (wallCollision(cx, cz, r)) return;
    obj.cx = cx; obj.cz = cz;
    const grp = objectsGroup.children.find(c => c.userData.itemId === obj.id);
    if (grp) grp.position.set(cellCenter(cx), 0, cellCenter(cz));
    updateSelectionVisual(); updateInspector();
    return;
  }
  if (e.pointerType === 'mouse') {
    if (tool === 'place') updateGhostFromEvent(e);
    else if (tool === 'floor') updateFloorHover(groundHit(e));
    else if (tool === 'wall') updateWallPreview(vertexHit(e));
  }
}
function onPointerUp(e) {
  if (painting) {
    painting = false; controls.enabled = (tool !== 'floor');
    if (paintChanged) { record(); paintChanged = false; }
    else { paintBefore = null; }
    pointerDown = null;
    return;
  }
  if (dragging) {
    const d = dragging; dragging = null; controls.enabled = (tool !== 'floor');
    if (d.moved) {
      record();
      const obj = objectById(d.id);
      if (obj) {
        if (overlapsAny(obj.cx, obj.cz, obj.kind, obj.scale ?? 1, obj.id)) showToast('Объекты пересекаются', 'warn');
        else showToast((OBJECT_META[obj.kind]?.name || 'Объект') + ' перемещён');
      }
    } else if (!objectById(d.id)) { /* deleted */ }
    pointerDown = null;
    return;
  }
  const wasDown = pointerDown; pointerDown = null;
  if (!wasDown || wasDown.moved) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  handleTap(e);
}
function handleTap(e) {
  if (isUiTarget(e.target)) return;
  if (tool === 'wall') {
    const v = vertexHit(e);
    if (!v || !v.inside) return;
    if (!wallStart) {
      wallStart = { x: v.x, z: v.z };
      showToast('Начало стены: выберите конец');
      updateWallPreview(v);
      return;
    }
    const end = constrainWallEnd(wallStart, v);
    if (end.x === wallStart.x && end.z === wallStart.z) {
      showToast('Выберите другую точку для конца стены', 'warn');
      return;
    }
    const ok = addWallSegment(wallStart, end);
    if (ok) {
      wallStart = end;
      rebuildWalls(); record(); updateStats();
      showToast('Стена добавлена. Кликните следующую точку или Esc');
    }
    updateWallPreview(v);
    return;
  }
  if (tool === 'place') {
    const g = groundHit(e);
    if (!g || !g.inside) { showToast('Кликните по клетке внутри участка', 'warn'); return; }
    placeObjectAt(g.cx, g.cz);
    return;
  }
  if (tool === 'eyedropper') {
    const hit = pickObject(e);
    if (hit) {
      const obj = objectById(hit.id); if (!obj) return;
      const meta = OBJECT_BY_KIND[obj.kind];
      currentObject = { catalogId: meta ? meta.id : null, kind: obj.kind, color: obj.color };
      ghostRot = obj.rot || 0; ghostScale = obj.scale ?? 1;
      selectedId = null; updateInspector();
      setTool('place');
      showToast('Скопировано: ' + (OBJECT_META[obj.kind]?.name || 'объект') + ', цвет ' + obj.color.toUpperCase());
      return;
    }
    const h = pickAny(e);
    if (h && h.type === 'floor') {
      const fid = state.floors[h.key];
      if (fid && FLOOR_BY_ID[fid]) { currentFloor = FLOOR_BY_ID[fid]; setTool('floor'); showToast('Скопирован пол: ' + currentFloor.name); return; }
    }
    if (h && h.type === 'wall') {
      const w = state.walls.find(x => x.id === h.id);
      const wc = CATALOG.find(x => x.cat === 'walls' && x.color === w?.color);
      if (wc) { currentWall = wc; setTool('wall'); showToast('Скопирована стена: ' + wc.name); return; }
    }
    showToast('Кликните по объекту, полу или стене', 'warn');
    return;
  }
  if (tool === 'hammer') {
    const hit = pickAny(e);
    if (!hit) { showToast('Кликните по объекту, стене или полу', 'warn'); return; }
    if (hit.type === 'object') {
      state.objects = state.objects.filter(o => o.id !== hit.id);
      if (selectedId === hit.id) selectedId = null;
      rebuildObjects(); record(); updateStats(); updateInspector(); showToast('Объект удалён');
    } else if (hit.type === 'wall') {
      state.walls = state.walls.filter(w => w.id !== hit.id);
      rebuildWalls(); record(); updateStats(); showToast('Стена удалена');
    } else if (hit.type === 'floor') {
      delete state.floors[hit.key]; updateOneFloorTile(hit.key); record(); updateStats(); showToast('Пол удалён');
    }
    return;
  }
  if (tool === 'select') {
    const hit = pickObject(e);
    if (hit) selectObject(hit.id);
    else selectObject(null);
  }
}

renderer.domElement.addEventListener('pointerdown', onPointerDown, true);
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('pointerup', onPointerUp);
window.addEventListener('pointercancel', () => { pointerDown = null; dragging = null; painting = false; controls.enabled = (tool !== 'floor'); });
renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

/* ---------- keyboard ---------- */
window.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') {
    if (e.key === 'Escape') e.target.blur();
    return;
  }
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
  if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); redo(); return; }
  if (k === 'escape') {
    if (wallStart) { wallStart = null; clearWallHelpers(); syncToolButtons(); showToast('Построение стены отменено'); return; }
    if (document.querySelector('.panel.open')) { closeMobilePanels(); return; }
    if (tool !== 'select') { setTool('select'); return; }
    selectObject(null); return;
  }
  if (k === 'h' || k === 'р') { setTool('select'); return; }
  if (k === 'b' || k === 'и') { setTool('wall'); return; }
  if (k === 'f' || k === 'а') { setTool('floor'); return; }
  if (k === 'e' || k === 'у') { setTool('eyedropper'); return; }
  if (k === 'k' || k === 'л') { setTool('hammer'); return; }
  if (k === 'r' || k === 'к') { e.preventDefault(); if (e.shiftKey && tool === 'place' && currentObject) { const keep = selectedId; selectedId = null; rotateSelected(-90); selectedId = keep; updateSelectionVisual(); updateInspector(); } else rotateSelected(e.shiftKey ? -90 : 90); return; }
  if (k === 'delete' || k === 'backspace') { e.preventDefault(); if (tool === 'hammer') return; deleteSelected(); return; }
});

/* ---------- mobile panels ---------- */
function openCatalog() { $('catalogPanel').classList.add('open'); $('inspectorPanel').classList.remove('open'); }
function openInspector() { $('inspectorPanel').classList.add('open'); $('catalogPanel').classList.remove('open'); }
function closeMobilePanels(hideInspector = true) {
  $('catalogPanel').classList.remove('open');
  if (hideInspector) $('inspectorPanel').classList.remove('open');
}
$('catalogClose').addEventListener('click', () => $('catalogPanel').classList.remove('open'));
$('inspectorClose').addEventListener('click', () => $('inspectorPanel').classList.remove('open'));
$('mobCatalog').addEventListener('click', () => { if ($('catalogPanel').classList.contains('open')) $('catalogPanel').classList.remove('open'); else openCatalog(); });
$('mobInspector').addEventListener('click', () => { if ($('inspectorPanel').classList.contains('open')) $('inspectorPanel').classList.remove('open'); else openInspector(); });

/* ---------- demo / init ---------- */
function demoState() {
  const walls = [], floors = {}, objects = [];
  let id = 1;
  const wallColor = '#e8e3d9';
  const rect = [[6, 6, 13, 6], [13, 6, 13, 13], [13, 13, 6, 13], [6, 13, 6, 6]];
  rect.forEach(([x1, z1, x2, z2]) => walls.push({ id: id++, x1, z1, x2, z2, color: wallColor }));
  for (let x = 6; x <= 12; x++) for (let z = 6; z <= 12; z++) floors[cellKey(x, z)] = 'floor_oak';
  const add = (kind, cx, cz, rot = 0, color = null, scale = 1) => objects.push({ id: id++, kind, cx, cz, rot, scale, color: color || OBJECT_META[kind].color });
  add('table', 9, 8);
  add('chair', 9, 9, 180);
  add('sofa', 10, 11, 0);
  add('shelf', 7, 7, 0);
  add('lamp', 11, 7);
  add('rug', 10, 9);
  add('vase', 8, 7);
  add('tree', 4, 5);
  add('bush', 5, 8);
  return { walls, floors, objects, nextId: id };
}

function initState() {
  let loaded = false;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const data = JSON.parse(raw);
      if (data && (Array.isArray(data.walls) || Array.isArray(data.objects) || data.floors)) {
        setStateFromData(data); loaded = true;
      }
    } catch (_) { loaded = false; }
  }
  if (!loaded) {
    setStateFromData(demoState());
    dirty = false;
  } else {
    dirty = false;
  }
  selectedId = null;
  rebuildAll(); updateInspector(); initHistory();
  if (window.innerWidth > 900) {
    $('catalogPanel').classList.remove('open'); $('inspectorPanel').classList.remove('open');
  }
  setTool('select');
  renderCatalog();
}

/* ---------- resize / render ---------- */
let lastMobileLayout = window.innerWidth <= 900;
function resize() {
  const w = viewport.clientWidth || 1, h = viewport.clientHeight || 1;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  const nowMobile = window.innerWidth <= 900;
  if (nowMobile !== lastMobileLayout) { lastMobileLayout = nowMobile; resetCamera(); }
}
window.addEventListener('resize', resize);
if (window.ResizeObserver) new ResizeObserver(resize).observe(viewport);
resize();

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  controls.update();
  if (ghostGroup && tool === 'place') {
    ghostGroup.rotation.y = deg(ghostRot);
    ghostGroup.scale.setScalar(ghostScale);
  }
  renderer.render(scene, camera);
}

/* ---------- autosave ---------- */
autosaveTimer = setInterval(() => {
  if (dirty) {
    try {
      localStorage.setItem(STORAGE_KEY, snapshot());
      dirty = false;
      const d = new Date();
      const el = $('autosave');
      el.textContent = 'Автосохранено ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      el.classList.add('ok');
    } catch (_) {}
  }
}, 10000);
window.addEventListener('beforeunload', () => {
  if (dirty) { try { localStorage.setItem(STORAGE_KEY, snapshot()); } catch (_) {} }
});

/* ---------- start ---------- */
initState();
animate();

// debugging / test hook
window.__build = {
  get state() { return state; },
  get tool() { return tool; },
  setTool, selectObject, chooseCatalog, placeObjectAt, addWallSegment, setTool,
  undo, redo, saveLocal, loadLocal, exportJSON, clearPlot, rotateSelected,
  pickObject, groundHit, vertexHit, renderCatalog, demoState, setStateFromData,
  rebuildAll, record, initHistory, resetCamera, topView,
  get currentFloor() { return currentFloor; },
  set currentFloor(v) { currentFloor = v; },
  get currentObject() { return currentObject; },
  set currentObject(v) { currentObject = v; },
  get selectedId() { return selectedId; },
  project(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(camera);
    const r = renderer.domElement.getBoundingClientRect();
    return { x: r.left + (v.x * 0.5 + 0.5) * r.width, y: r.top + (-v.y * 0.5 + 0.5) * r.height };
  }
};
