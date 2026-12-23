import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ============================================================
   Юниверсал Моторс — Build Mode / планировщик пространства
   ============================================================ */
const GRID = 50, HALF = 25, WALL_H = 2.5, WALL_T = 0.2;
const STORAGE_KEY = 'um_build_mode_v3';

const OBJECT_META = {};
const CATALOG = [
  /* ----- стены ----- */
  { id: 'wall_light',    cat: 'walls', kind: 'wall', group: 'Стены', name: 'Светлая стена',    color: '#eee9df' },
  { id: 'wall_white',    cat: 'walls', kind: 'wall', group: 'Стены', name: 'Белая стена',      color: '#ffffff' },
  { id: 'wall_ivory',    cat: 'walls', kind: 'wall', group: 'Стены', name: 'Слоновая кость',   color: '#e6dccb' },
  { id: 'wall_sand',     cat: 'walls', kind: 'wall', group: 'Стены', name: 'Песочная стена',   color: '#cfc2ad' },
  { id: 'wall_sage',     cat: 'walls', kind: 'wall', group: 'Стены', name: 'Шалфей',           color: '#a8b3a1' },
  { id: 'wall_bluegray', cat: 'walls', kind: 'wall', group: 'Стены', name: 'Серо-голубая',     color: '#8f9eab' },
  { id: 'wall_graphite', cat: 'walls', kind: 'wall', group: 'Стены', name: 'Графитовая стена', color: '#4b4d56' },
  { id: 'wall_red',      cat: 'walls', kind: 'wall', group: 'Стены', name: 'Красный акцент',   color: '#E9001C' },

  /* ----- полы ----- */
  { id: 'floor_oak',      cat: 'floors', kind: 'floor', group: 'Полы', name: 'Дуб светлый',   color: '#c49a6c', roughness: 0.62 },
  { id: 'floor_ash',      cat: 'floors', kind: 'floor', group: 'Полы', name: 'Ясень',         color: '#d2b48c', roughness: 0.66 },
  { id: 'floor_walnut',   cat: 'floors', kind: 'floor', group: 'Полы', name: 'Орех тёмный',   color: '#76523a', roughness: 0.6 },
  { id: 'floor_herring',  cat: 'floors', kind: 'floor', group: 'Полы', name: 'Ель',           color: '#b38b62', roughness: 0.72 },
  { id: 'floor_gray',     cat: 'floors', kind: 'floor', group: 'Полы', name: 'Серая плитка',  color: '#a3a6a8', roughness: 0.5 },
  { id: 'floor_slate',    cat: 'floors', kind: 'floor', group: 'Полы', name: 'Тёмный сланец', color: '#5c6167', roughness: 0.58 },
  { id: 'floor_concrete', cat: 'floors', kind: 'floor', group: 'Полы', name: 'Бетон',         color: '#8a8c8e', roughness: 0.9 },
  { id: 'floor_carpet',   cat: 'floors', kind: 'floor', group: 'Полы', name: 'Ковролин',      color: '#8a7a6e', roughness: 1.0 },
  { id: 'floor_terracotta',cat:'floors', kind: 'floor', group: 'Полы', name: 'Терракота',     color: '#b36a4f', roughness: 0.72 },
  { id: 'floor_red',      cat: 'floors', kind: 'floor', group: 'Полы', name: 'Красный пол',   color: '#8f2530', roughness: 0.55 },

  /* ----- столы: 10 форм ----- */
  { id: 'table_rect',       cat: 'tables', kind: 'table_rect',       group: 'Столы', name: 'Стол прямоугольный', color: '#8b6a45', radius: 0.72 },
  { id: 'table_square',     cat: 'tables', kind: 'table_square',     group: 'Столы', name: 'Стол квадратный',    color: '#9a7a54', radius: 0.55 },
  { id: 'table_round',      cat: 'tables', kind: 'table_round',      group: 'Столы', name: 'Стол круглый',       color: '#8b6a45', radius: 0.68 },
  { id: 'table_oval',       cat: 'tables', kind: 'table_oval',       group: 'Столы', name: 'Стол овальный',      color: '#a58a68', radius: 0.68 },
  { id: 'table_corner_l',   cat: 'tables', kind: 'table_corner_l',   group: 'Столы', name: 'Стол угловой левый', color: '#7f6244', radius: 0.95 },
  { id: 'table_corner_r',   cat: 'tables', kind: 'table_corner_r',   group: 'Столы', name: 'Стол угловой правый',color: '#7f6244', radius: 0.95 },
  { id: 'table_bar',        cat: 'tables', kind: 'table_bar',        group: 'Столы', name: 'Стол барный',        color: '#6d5640', radius: 0.52 },
  { id: 'table_coffee',     cat: 'tables', kind: 'table_coffee',     group: 'Столы', name: 'Стол журнальный',    color: '#9c7d59', radius: 0.58 },
  { id: 'table_conference', cat: 'tables', kind: 'table_conference', group: 'Столы', name: 'Стол конференц',     color: '#775b3e', radius: 1.05 },
  { id: 'table_semi',       cat: 'tables', kind: 'table_semi',       group: 'Столы', name: 'Стол-консоль',       color: '#a3835e', radius: 0.62 },

  /* ----- стулья и мягкая мебель ----- */
  { id: 'chair',       cat: 'chairs', kind: 'chair',       group: 'Стулья', name: 'Стул прямой',       color: '#b5a58f', radius: 0.36 },
  { id: 'stool_round', cat: 'chairs', kind: 'stool_round', group: 'Стулья', name: 'Стул круглый',      color: '#c2b39d', radius: 0.30 },
  { id: 'bar_stool',   cat: 'chairs', kind: 'bar_stool',   group: 'Стулья', name: 'Барный стул',       color: '#8f7a63', radius: 0.32 },
  { id: 'armchair',    cat: 'chairs', kind: 'armchair',    group: 'Кресла', name: 'Кресло мягкое',     color: '#7b7f86', radius: 0.56 },
  { id: 'lounge',      cat: 'chairs', kind: 'lounge',      group: 'Кресла', name: 'Кресло-лаунж',      color: '#a58f78', radius: 0.62 },
  { id: 'bench',       cat: 'chairs', kind: 'bench',       group: 'Стулья', name: 'Скамья',            color: '#b08d67', radius: 0.68 },
  { id: 'chair_soft',  cat: 'chairs', kind: 'chair_soft',  group: 'Стулья', name: 'Стул мягкий',       color: '#8d6f63', radius: 0.38 },
  { id: 'chair_arm',   cat: 'chairs', kind: 'chair_arm',   group: 'Стулья', name: 'Стул с подлокотниками', color: '#7c6b5a', radius: 0.44 },
  { id: 'stool_square',cat: 'chairs', kind: 'stool_square',group: 'Стулья', name: 'Табурет квадратный',color: '#a58c70', radius: 0.30 },
  { id: 'pouf',        cat: 'chairs', kind: 'pouf',        group: 'Пуфы',   name: 'Пуф',               color: '#8a6f5c', radius: 0.32 },

  { id: 'sofa2',  cat: 'soft', kind: 'sofa2',  group: 'Диваны', name: 'Диван 2-местный', color: '#7d838a', radius: 0.86 },
  { id: 'sofa3',  cat: 'soft', kind: 'sofa3',  group: 'Диваны', name: 'Диван 3-местный', color: '#6f7580', radius: 1.16 },
  { id: 'sofa_l',   cat: 'soft', kind: 'sofa_l',   group: 'Диваны', name: 'Диван угловой',   color: '#8b8175', radius: 1.12 },
  { id: 'sofa_bed', cat: 'soft', kind: 'sofa_bed', group: 'Диваны', name: 'Диван-кровать',   color: '#77706b', radius: 1.05 },

  { id: 'bed_single', cat: 'soft', kind: 'bed_single', group: 'Кровати', name: 'Кровать односпальная', color: '#c2b6a4', radius: 0.65 },
  { id: 'bed_double', cat: 'soft', kind: 'bed_double', group: 'Кровати', name: 'Кровать двуспальная',  color: '#b8a78f', radius: 0.96 },
  { id: 'bed_king',   cat: 'soft', kind: 'bed_king',   group: 'Кровати', name: 'Кровать king-size',    color: '#a99880', radius: 1.14 },
  { id: 'bed_round',  cat: 'soft', kind: 'bed_round',  group: 'Кровати', name: 'Кровать круглая',      color: '#b7a48e', radius: 1.0 },
  { id: 'bed_bunk',   cat: 'soft', kind: 'bed_bunk',   group: 'Кровати', name: 'Кровать двухъярусная', color: '#8d7a64', radius: 0.76 },
  { id: 'daybed',     cat: 'soft', kind: 'daybed',     group: 'Кровати', name: 'Кушетка',              color: '#90958f', radius: 0.76 },

  /* ----- хранение ----- */
  { id: 'wardrobe',      cat: 'storage', kind: 'wardrobe',      group: 'Хранение', name: 'Шкаф',              color: '#8a7763', radius: 0.56 },
  { id: 'wardrobe_wide', cat: 'storage', kind: 'wardrobe_wide', group: 'Хранение', name: 'Шкаф широкий',      color: '#9b8770', radius: 0.92 },
  { id: 'dresser',       cat: 'storage', kind: 'dresser',       group: 'Хранение', name: 'Комод',             color: '#9c8267', radius: 0.66 },
  { id: 'shelf',         cat: 'storage', kind: 'shelf',         group: 'Хранение', name: 'Стеллаж',           color: '#7a604a', radius: 0.52 },
  { id: 'bookshelf',     cat: 'storage', kind: 'bookshelf',     group: 'Хранение', name: 'Библиотека',        color: '#6f5945', radius: 0.78 },
  { id: 'cabinet',       cat: 'storage', kind: 'cabinet',       group: 'Хранение', name: 'Тумба с дверцами',  color: '#a08a70', radius: 0.60 },
  { id: 'sideboard',     cat: 'storage', kind: 'sideboard',     group: 'Хранение', name: 'Сервант',           color: '#84705a', radius: 0.84 },
  { id: 'tv_stand',      cat: 'storage', kind: 'tv_stand',      group: 'Хранение', name: 'ТВ-тумба',          color: '#5e554b', radius: 0.80 },
  { id: 'rack',          cat: 'storage', kind: 'rack',          group: 'Хранение', name: 'Вешалка',           color: '#6e5a46', radius: 0.26 },
  { id: 'chest',         cat: 'storage', kind: 'chest',         group: 'Хранение', name: 'Сундук',            color: '#7f6043', radius: 0.56 },

  /* ----- декор ----- */
  { id: 'rug_rect',    cat: 'decor', kind: 'rug_rect',    group: 'Декор', name: 'Ковёр прямоугольный', color: '#8b4038', radius: 0.30 },
  { id: 'rug_round',   cat: 'decor', kind: 'rug_round',   group: 'Декор', name: 'Ковёр круглый',       color: '#8a6d55', radius: 0.30 },
  { id: 'plant_fig',   cat: 'decor', kind: 'plant_fig',   group: 'Растения', name: 'Фикус',            color: '#3f7a4b', radius: 0.38 },
  { id: 'plant_slim',  cat: 'decor', kind: 'plant_slim',  group: 'Растения', name: 'Высокое растение', color: '#4f8557', radius: 0.30 },
  { id: 'tree',        cat: 'decor', kind: 'tree',        group: 'Растения', name: 'Дерево',           color: '#3f7a4b', radius: 0.44 },
  { id: 'bush',        cat: 'decor', kind: 'bush',        group: 'Растения', name: 'Куст',             color: '#4f8a54', radius: 0.34 },
  { id: 'vase',        cat: 'decor', kind: 'vase',        group: 'Декор', name: 'Ваза',                color: '#c1a789', radius: 0.20 },
  { id: 'vase_floor',  cat: 'decor', kind: 'vase_floor',  group: 'Декор', name: 'Напольная ваза',      color: '#b59b7e', radius: 0.26 },
  { id: 'mirror',      cat: 'decor', kind: 'mirror',      group: 'Декор', name: 'Зеркало',             color: '#b9a17f', radius: 0.30 },
  { id: 'sculpture',   cat: 'decor', kind: 'sculpture',   group: 'Декор', name: 'Скульптура',          color: '#c6b7a2', radius: 0.30 },
  { id: 'basket',      cat: 'decor', kind: 'basket',      group: 'Декор', name: 'Корзина',             color: '#b68c5e', radius: 0.30 },
  { id: 'floor_clock', cat: 'decor', kind: 'floor_clock', group: 'Декор', name: 'Часы напольные',      color: '#6d4d33', radius: 0.28 },

  /* ----- освещение ----- */
  { id: 'lamp',          cat: 'light', kind: 'lamp',          group: 'Свет', name: 'Лампа напольная',    color: '#f0c36b', radius: 0.28 },
  { id: 'lamp_arc',      cat: 'light', kind: 'lamp_arc',      group: 'Свет', name: 'Лампа-дуга',         color: '#e8c27b', radius: 0.58 },
  { id: 'lamp_tripod',   cat: 'light', kind: 'lamp_tripod',   group: 'Свет', name: 'Торшер на треноге',  color: '#e5d3b0', radius: 0.42 },
  { id: 'lamp_globe',    cat: 'light', kind: 'lamp_globe',    group: 'Свет', name: 'Лампа-шар',          color: '#f2dba7', radius: 0.26 },
  { id: 'lamp_cylinder', cat: 'light', kind: 'lamp_cylinder', group: 'Свет', name: 'Лампа-цилиндр',      color: '#e6d4b4', radius: 0.28 },
  { id: 'lamp_pleated',  cat: 'light', kind: 'lamp_pleated',  group: 'Свет', name: 'Лампа со складками', color: '#f0e2c4', radius: 0.30 },
  { id: 'lamp_red',      cat: 'light', kind: 'lamp_red',      group: 'Свет', name: 'Лампа красный абажур', color: '#E9001C', radius: 0.28 },
  { id: 'lamp_small',    cat: 'light', kind: 'lamp_small',    group: 'Свет', name: 'Лампа низкая',       color: '#f0c36b', radius: 0.22 },
  { id: 'lamp_twin',     cat: 'light', kind: 'lamp_twin',     group: 'Свет', name: 'Лампа с двумя плафонами', color: '#e6cf9e', radius: 0.36 },
  { id: 'lamp_lantern',  cat: 'light', kind: 'lamp_lantern',  group: 'Свет', name: 'Фонарь напольный',   color: '#e6c584', radius: 0.26 }
];

for (const it of CATALOG) {
  if (it.cat !== 'walls' && it.cat !== 'floors') {
    OBJECT_META[it.kind] = { name: it.name, radius: it.radius || 0.5, color: it.color };
  }
}
const KIND_ALIAS = { table: 'table_rect', sofa: 'sofa2', rug: 'rug_rect' };
const FLOOR_BY_ID = Object.fromEntries(CATALOG.filter(x => x.cat === 'floors').map(x => [x.id, x]));
const OBJECT_BY_KIND = Object.fromEntries(CATALOG.filter(x => x.cat !== 'walls' && x.cat !== 'floors').map(x => [x.kind, x]));

/* ---------- state ---------- */
let state = { walls: [], floors: [], objects: [], nextId: 1 };
let tool = 'select';
let selectedId = null, selectedWallId = null, selectedFloorKey = null;
let currentWall = CATALOG.find(x => x.id === 'wall_light');
let currentFloor = CATALOG.find(x => x.id === 'floor_oak');
let currentObject = null; // { catalogId, kind, color }
let ghostRot = 0, ghostScale = 1;
let wallStart = null, wallHover = null, wallExact = null, wallLastPoint = null;
let floorDraw = null, floorPreview = null;
let painting = false, paintBefore = null, paintChanged = false;
let dragging = null, pointerDown = null;
let history = [], histIndex = -1, restoring = false;
let dirty = false, autosaveTimer = null;
let currentCat = 'walls';
let searchQuery = '';
let inspectorSync = false;
let toastTimer = null;
let hammering = false, hammerDeleted = 0, hammerChanged = false;

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const gridToWorld = (g) => g - HALF;
const cellCenter = (c) => c - HALF + 0.5;
const cellKey = (x, z) => x + ',' + z;
const snapFree = (v) => Math.round(v * 20) / 20;
const deg = (r) => r * Math.PI / 180;

/* ---------- renderer / scene ---------- */
const viewport = $('viewport');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
viewport.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#ece7df');
try {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  if ('environmentIntensity' in scene) scene.environmentIntensity = 0.55;
} catch (_) {}

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 220);
camera.position.set(window.innerWidth <= 900 ? 15 : 6.8, window.innerWidth <= 900 ? 17 : 8.2, window.innerWidth <= 900 ? 20 : 9.2);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.rotateSpeed = 0.55;
controls.zoomSpeed = 0.85;
controls.panSpeed = 0.8;
controls.screenSpacePanning = true;
controls.minDistance = 2.5;
controls.maxDistance = 110;
controls.maxPolarAngle = Math.PI * 0.492;
controls.minPolarAngle = 0.08;
controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.ROTATE, RIGHT: THREE.MOUSE.PAN };
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
controls.target.set(0.5, 0.55, 0.5);
controls.update();

// lights
scene.add(new THREE.HemisphereLight(0xfff9f0, 0x8f8576, 0.58));
const sun = new THREE.DirectionalLight(0xfff0d8, 3.8);
sun.position.set(12, 18, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -22; sun.shadow.camera.right = 22;
sun.shadow.camera.top = 22; sun.shadow.camera.bottom = -22;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 75;
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xdbe8f5, 0.38);
fill.position.set(-14, 9, -10);
scene.add(fill);
const rim = new THREE.DirectionalLight(0xffe6c4, 0.35);
rim.position.set(-4, 6, 14);
scene.add(rim);

// ground + grid (light studio)
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(GRID, GRID),
  new THREE.MeshStandardMaterial({ color: 0xe2dcd3, roughness: 0.96, metalness: 0.0 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.01;
ground.receiveShadow = true;
scene.add(ground);

const grid = new THREE.GridHelper(GRID, GRID, 0x938a7c, 0xb9b0a2);
grid.position.y = 0.005;
grid.material.transparent = true;
grid.material.opacity = 0.8;
grid.visible = false;
scene.add(grid);

{
  const H = HALF;
  const pts = [
    new THREE.Vector3(-H, 0.02, -H), new THREE.Vector3(H, 0.02, -H),
    new THREE.Vector3(H, 0.02, H), new THREE.Vector3(-H, 0.02, H), new THREE.Vector3(-H, 0.02, -H)
  ];
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xE9001C, transparent: true, opacity: 0.22 }));
  scene.add(line);
}

const floorsGroup = new THREE.Group(); scene.add(floorsGroup);
const wallsGroup = new THREE.Group(); scene.add(wallsGroup);
const objectsGroup = new THREE.Group(); scene.add(objectsGroup);

let ghostGroup = null, wallGhost = null, wallStartMarker = null, wallHoverMarker = null, floorHover = null, selectionBox = null;
const wallMatCache = new Map(), floorMatCache = new Map();

function disposeGroup(g) {
  while (g.children.length) {
    const c = g.children.pop();
    c.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (Array.isArray(o.material)) o.material.forEach(m => m.dispose());
        else o.material.dispose();
      }
    });
  }
}

/* ---------- builders ---------- */
let blobShadowTex = null;
function getBlobShadowTexture() {
  if (blobShadowTex) return blobShadowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(35,27,18,0.42)'); gr.addColorStop(0.55, 'rgba(35,27,18,0.18)'); gr.addColorStop(1, 'rgba(35,27,18,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  blobShadowTex = new THREE.CanvasTexture(c); return blobShadowTex;
}
function addBlobShadow(g, radius) {
  const r = Math.max(0.18, Math.min(radius || 0.3, 1.6));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.7, r * 2.7), new THREE.MeshBasicMaterial({ map: getBlobShadowTexture(), transparent: true, depthWrite: false, opacity: 0.78 }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.014; m.renderOrder = 1; m.userData.isBlob = true;
  m.raycast = () => {};
  g.add(m);
}
function mat(color, roughness = 0.68, metalness = 0) {
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness, metalness });
  m.envMapIntensity = 0.65; return m;
}
function addBox(g, w, h, d, material, x, y, z) {
  const r = Math.min(w, h, d) * 0.3;
  const geo = r > 0.006 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, Math.min(w, h, d) * 0.46)) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function addCyl(g, rt, rb, h, material, x, y, z, seg = 28) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function addSphere(g, r, material, x, y, z, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 22, 16), material);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function addLight(g, color = 0xffc98a, y = 1.5, intensity = 4.2) {
  const pl = new THREE.PointLight(color, intensity, 4.6, 2); pl.position.set(0, y, 0); g.add(pl); return pl;
}
function tableLegs(g, w, d, h, material, inset = 0.12) {
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => addBox(g, 0.055, h, 0.055, material, sx * (w / 2 - inset), h / 2, sz * (d / 2 - inset)));
}
function buildTable(g, kind, main, darkWood, metal, white, dark) {
  if (kind === 'table_rect') {
    addBox(g, 1.3, 0.07, 0.75, main, 0, 0.76, 0); tableLegs(g, 1.3, 0.75, 0.72, darkWood);
    addBox(g, 1.14, 0.05, 0.05, darkWood, 0, 0.68, -0.26); addBox(g, 1.14, 0.05, 0.05, darkWood, 0, 0.68, 0.26);
  } else if (kind === 'table_square') {
    addBox(g, 0.95, 0.07, 0.95, main, 0, 0.76, 0); tableLegs(g, 0.95, 0.95, 0.72, darkWood);
  } else if (kind === 'table_round') {
    addCyl(g, 0.68, 0.68, 0.06, main, 0, 0.76, 0, 40); addCyl(g, 0.055, 0.07, 0.7, metal, 0, 0.36, 0, 16); addCyl(g, 0.34, 0.38, 0.045, dark, 0, 0.025, 0, 28);
  } else if (kind === 'table_oval') {
    const top = addCyl(g, 0.72, 0.72, 0.06, main, 0, 0.76, 0, 40); top.scale.z = 0.64;
    addCyl(g, 0.055, 0.07, 0.7, metal, 0, 0.36, 0, 16); const base = addCyl(g, 0.36, 0.4, 0.045, dark, 0, 0.025, 0, 28); base.scale.z = 0.64;
  } else if (kind === 'table_corner_l' || kind === 'table_corner_r') {
    const s = kind === 'table_corner_r' ? 1 : -1;
    addBox(g, 1.7, 0.07, 0.75, main, 0, 0.76, -0.4);
    addBox(g, 0.75, 0.07, 1.3, main, s * 0.475, 0.76, 0.35);
    [[-0.82, -0.75], [0.82, -0.75], [-0.82, 0.13], [s * 0.82, 0.13], [0.12 * s, 0.95]].forEach(([x, z]) => addBox(g, 0.055, 0.72, 0.055, darkWood, x, 0.36, z));
    addBox(g, 1.5, 0.05, 0.05, darkWood, 0, 0.68, -0.75);
  } else if (kind === 'table_bar') {
    addBox(g, 0.95, 0.07, 0.5, main, 0, 1.04, 0);
    [[-0.39, -0.17], [0.39, -0.17], [-0.39, 0.17], [0.39, 0.17]].forEach(([x, z]) => addBox(g, 0.045, 1.0, 0.045, darkWood, x, 0.5, z));
    addBox(g, 0.8, 0.035, 0.035, metal, 0, 0.27, 0.16);
  } else if (kind === 'table_coffee') {
    addBox(g, 1.0, 0.05, 0.58, main, 0, 0.42, 0); tableLegs(g, 1.0, 0.58, 0.4, darkWood, 0.09);
    addBox(g, 0.88, 0.035, 0.48, darkWood, 0, 0.18, 0);
  } else if (kind === 'table_conference') {
    addBox(g, 2.0, 0.08, 0.9, main, 0, 0.76, 0);
    [[-0.92, -0.36], [0, -0.36], [0.92, -0.36], [-0.92, 0.36], [0, 0.36], [0.92, 0.36]].forEach(([x, z]) => addBox(g, 0.06, 0.72, 0.06, darkWood, x, 0.36, z));
    addBox(g, 1.9, 0.06, 0.07, darkWood, 0, 0.66, 0);
  } else if (kind === 'table_semi') {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.06, 28, 1, false, 0, Math.PI), main);
    top.position.set(0, 0.76, 0); top.rotation.y = Math.PI / 2; top.castShadow = true; top.receiveShadow = true; g.add(top);
    [[-0.55, -0.05], [0.55, -0.05], [0, -0.05]].forEach(([x, z]) => addBox(g, 0.05, 0.72, 0.05, darkWood, x, 0.36, z));
  }
}
function makeSofa(g, width, seats, main, darkWood, white) {
  addBox(g, width, 0.3, 0.8, main, 0, 0.27, 0);
  addBox(g, width, 0.5, 0.18, main, 0, 0.65, -0.33);
  [-1, 1].forEach(s => addBox(g, 0.16, 0.46, 0.8, main, s * (width / 2 - 0.05), 0.5, 0));
  const cw = (width - 0.36) / seats;
  for (let i = 0; i < seats; i++) addBox(g, cw - 0.035, 0.12, 0.58, mat(main.color.getStyle(), 0.84), -width / 2 + 0.18 + cw * (i + 0.5), 0.48, 0.03);
  [[-width / 2 + 0.12, -0.3], [width / 2 - 0.12, -0.3], [-width / 2 + 0.12, 0.3], [width / 2 - 0.12, 0.3]].forEach(([x, z]) => addBox(g, 0.05, 0.18, 0.05, darkWood, x, 0.09, z));
  const pil1 = addBox(g, 0.34, 0.32, 0.13, mat('#e9dfd0', 0.92), -width / 2 + 0.34, 0.6, -0.13); pil1.rotation.y = 0.35; pil1.rotation.z = -0.1;
  const pil2 = addBox(g, 0.32, 0.3, 0.13, mat('#b46457', 0.9), width / 2 - 0.34, 0.59, -0.13); pil2.rotation.y = -0.3; pil2.rotation.z = 0.08;
  for (let i = 0; i < seats; i++) { const bx = -width / 2 + 0.18 + (width - 0.36) / seats * (i + 0.5); [-0.14, 0.14].forEach(z => { const btn = addSphere(g, 0.028, mat(main.color.getStyle(), 0.85), bx + (z > 0 ? 0.14 : -0.14), 0.585, z + 0.06, 1, 0.45, 1); btn.castShadow = false; }); }
}
function buildSeat(g, kind, main, darkWood, metal, white, dark) {
  if (kind === 'chair' || kind === 'chair_soft') {
    [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].forEach(([x, z]) => addBox(g, 0.04, 0.45, 0.04, darkWood, x, 0.225, z));
    if (kind === 'chair_soft') {
      addBox(g, 0.46, 0.11, 0.43, mat(main.color.getStyle(), 0.88), 0, 0.49, 0);
      const back = addBox(g, 0.44, 0.44, 0.11, mat(main.color.getStyle(), 0.88), 0, 0.8, -0.19); back.rotation.x = -0.09;
      addBox(g, 0.42, 0.035, 0.035, darkWood, 0, 0.6, -0.19);
    } else {
      addBox(g, 0.46, 0.065, 0.43, main, 0, 0.47, 0);
      const back = addBox(g, 0.46, 0.42, 0.055, main, 0, 0.79, -0.2); back.rotation.x = -0.09;
      addBox(g, 0.42, 0.035, 0.035, darkWood, 0, 0.61, -0.19);
    }
  } else if (kind === 'stool_square') {
    addBox(g, 0.42, 0.065, 0.42, main, 0, 0.47, 0);
    [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]].forEach(([x, z]) => addBox(g, 0.045, 0.44, 0.045, darkWood, x, 0.22, z));
    addBox(g, 0.34, 0.035, 0.035, darkWood, 0, 0.2, 0.16);
  } else if (kind === 'stool_round') {
    addCyl(g, 0.24, 0.23, 0.07, main, 0, 0.47, 0, 26);
    [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]].forEach(([x, z]) => addBox(g, 0.035, 0.44, 0.035, darkWood, x, 0.22, z));
  } else if (kind === 'bar_stool') {
    addCyl(g, 0.23, 0.22, 0.07, main, 0, 0.79, 0, 24);
    [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]].forEach(([x, z]) => addBox(g, 0.035, 0.76, 0.035, darkWood, x, 0.38, z));
    addBox(g, 0.38, 0.025, 0.025, metal, 0, 0.28, 0.16);
  } else if (kind === 'armchair' || kind === 'lounge' || kind === 'chair_arm') {
    const low = kind === 'lounge';
    const w = kind === 'chair_arm' ? 0.66 : low ? 0.9 : 0.86, d = low ? 0.82 : 0.78;
    addBox(g, w, 0.26, d, main, 0, low ? 0.22 : 0.27, 0);
    addBox(g, w - 0.16, 0.13, d - 0.18, mat(main.color.getStyle(), 0.86), 0, low ? 0.43 : 0.46, 0.02);
    const back = addBox(g, w, low ? 0.52 : 0.58, 0.16, main, 0, low ? 0.55 : 0.72, -d / 2 + 0.1); back.rotation.x = low ? -0.18 : -0.08;
    [-1, 1].forEach(s => addBox(g, 0.15, low ? 0.32 : 0.4, d, main, s * (w / 2 - 0.03), low ? 0.38 : 0.48, 0));
    [[-w / 2 + 0.1, -d / 2 + 0.1], [w / 2 - 0.1, -d / 2 + 0.1], [-w / 2 + 0.1, d / 2 - 0.1], [w / 2 - 0.1, d / 2 - 0.1]].forEach(([x, z]) => addBox(g, 0.045, 0.16, 0.045, darkWood, x, 0.08, z));
    if (kind !== 'chair_arm') { const pil = addBox(g, 0.32, 0.3, 0.13, mat('#e4d8c7', 0.92), 0.02, low ? 0.56 : 0.6, -d / 2 + 0.23); pil.rotation.x = low ? -0.12 : -0.05; }
  } else if (kind === 'bench') {
    addBox(g, 1.4, 0.08, 0.42, main, 0, 0.46, 0);
    [[-0.62, -0.15], [0.62, -0.15], [-0.62, 0.15], [0.62, 0.15]].forEach(([x, z]) => addBox(g, 0.05, 0.44, 0.05, darkWood, x, 0.22, z));
    addBox(g, 1.26, 0.04, 0.04, darkWood, 0, 0.16, 0);
  } else if (kind === 'pouf') {
    addCyl(g, 0.32, 0.34, 0.4, main, 0, 0.2, 0, 28);
    addCyl(g, 0.31, 0.31, 0.06, mat(main.color.getStyle(), 0.86), 0, 0.43, 0, 28);
  } else if (kind === 'sofa2') {
    makeSofa(g, 1.45, 2, main, darkWood, white);
  } else if (kind === 'sofa3') {
    makeSofa(g, 2.05, 3, main, darkWood, white);
  } else if (kind === 'sofa_bed') {
    makeSofa(g, 1.8, 2, main, darkWood, white);
    addBox(g, 1.45, 0.08, 0.52, mat('#e7e1d6', 0.9), 0, 0.59, 0.05);
  } else if (kind === 'sofa_l') {
    addBox(g, 1.75, 0.3, 0.8, main, 0, 0.27, -0.35);
    addBox(g, 0.82, 0.3, 1.65, main, -0.47, 0.27, 0.42);
    addBox(g, 1.75, 0.5, 0.18, main, 0, 0.65, -0.68);
    addBox(g, 0.18, 0.5, 1.65, main, -0.9, 0.65, 0.42);
    [-0.15, 0.38].forEach(x => addBox(g, 0.68, 0.12, 0.56, mat(main.color.getStyle(), 0.84), x, 0.48, -0.3));
    addBox(g, 0.6, 0.12, 0.7, mat(main.color.getStyle(), 0.84), -0.47, 0.48, 0.4);
    [[-0.85, -0.7], [0.85, -0.7], [0.85, 0.05], [-0.85, 1.2], [0.0, 1.2]].forEach(([x, z]) => addBox(g, 0.05, 0.18, 0.05, darkWood, x, 0.09, z));
  }
}
function buildBed(g, kind, main, darkWood, metal, white, dark) {
  const make = (w, l, head = true) => {
    addBox(g, w, 0.24, l, darkWood, 0, 0.18, 0);
    addBox(g, w - 0.08, 0.2, l - 0.08, white, 0, 0.39, 0);
    addBox(g, w - 0.1, 0.08, l * 0.62, main, 0, 0.52, l * 0.16);
    if (head) addBox(g, w + 0.04, 0.72, 0.1, main, 0, 0.58, -l / 2 + 0.02);
    const pw = w > 1.4 ? 0.56 : 0.62;
    if (w > 1.4) { addBox(g, pw, 0.12, 0.34, white, -w * 0.22, 0.54, -l * 0.32); addBox(g, pw, 0.12, 0.34, white, w * 0.22, 0.54, -l * 0.32); }
    else addBox(g, pw, 0.12, 0.34, white, 0, 0.54, -l * 0.32);
    addBox(g, w - 0.2, 0.07, 0.3, mat('#b46457', 0.9), 0, 0.585, l * 0.32);
  };
  if (kind === 'bed_single') make(0.95, 1.95);
  else if (kind === 'bed_double') make(1.55, 2.0);
  else if (kind === 'bed_king') make(1.98, 2.1);
  else if (kind === 'bed_round') {
    addCyl(g, 0.98, 0.96, 0.24, darkWood, 0, 0.16, 0, 36);
    addCyl(g, 0.9, 0.9, 0.2, white, 0, 0.37, 0, 36);
    const blanket = addCyl(g, 0.88, 0.88, 0.09, main, 0, 0.49, 0.15, 36); blanket.scale.z = 0.7;
    addBox(g, 0.55, 0.12, 0.34, white, -0.24, 0.52, -0.32); addBox(g, 0.55, 0.12, 0.34, white, 0.24, 0.52, -0.32);
    addBox(g, 0.9, 0.32, 0.1, main, 0, 0.5, -0.9);
  } else if (kind === 'bed_bunk') {
    [[-0.46, -0.94], [0.46, -0.94], [-0.46, 0.94], [0.46, 0.94]].forEach(([x, z]) => addBox(g, 0.08, 1.95, 0.08, darkWood, x, 0.975, z));
    [0.3, 1.25].forEach(y => {
      addBox(g, 0.94, 0.12, 1.9, darkWood, 0, y, 0);
      addBox(g, 0.84, 0.16, 1.76, white, 0, y + 0.14, 0);
      addBox(g, 0.82, 0.07, 1.1, main, 0, y + 0.25, 0.28);
      addBox(g, 0.58, 0.1, 0.32, white, 0, y + 0.26, -0.64);
    });
    addBox(g, 0.05, 0.8, 0.05, darkWood, 0.46, 0.8, 0.65);
    [0.6, 0.8, 1.0].forEach(y => addBox(g, 0.3, 0.035, 0.035, darkWood, 0.46, y, 0.65));
  } else if (kind === 'daybed') {
    addBox(g, 1.0, 0.26, 1.9, darkWood, 0, 0.18, 0);
    addBox(g, 0.92, 0.18, 1.8, white, 0, 0.4, 0);
    addBox(g, 0.92, 0.1, 1.2, main, 0, 0.53, 0.25);
    addBox(g, 0.92, 0.42, 0.12, main, 0, 0.62, -0.9);
    addCyl(g, 0.13, 0.13, 0.8, mat(main.color.getStyle(), 0.86), 0, 0.54, -0.66, 14).rotation.z = Math.PI / 2;
  }
}
function buildStorage(g, kind, main, darkWood, metal, white, dark) {
  if (kind === 'wardrobe' || kind === 'wardrobe_wide') {
    const w = kind === 'wardrobe_wide' ? 1.75 : 1.02, h = 2.08, d = 0.54, doors = kind === 'wardrobe_wide' ? 3 : 2;
    addBox(g, w, h, d, main, 0, h / 2, 0);
    const dw = (w - 0.08) / doors;
    for (let i = 0; i < doors; i++) {
      addBox(g, dw - 0.015, h - 0.16, 0.035, mat(main.color.getStyle(), 0.82), -w / 2 + 0.04 + dw * (i + 0.5), h / 2 + 0.02, d / 2 + 0.015);
      addBox(g, 0.025, 0.22, 0.03, metal, -w / 2 + 0.04 + dw * i + (i < doors / 2 ? dw - 0.12 : 0.12), h / 2, d / 2 + 0.04);
    }
    addBox(g, w - 0.08, 0.08, d - 0.06, darkWood, 0, 0.04, 0);
  } else if (kind === 'dresser') {
    addBox(g, 1.2, 0.85, 0.5, main, 0, 0.44, 0);
    for (let r = 0; r < 3; r++) { addBox(g, 1.06, 0.21, 0.035, mat(main.color.getStyle(), 0.82), 0, 0.2 + r * 0.24, 0.265); addBox(g, 0.16, 0.02, 0.03, metal, 0, 0.2 + r * 0.24, 0.29); }
    addBox(g, 1.12, 0.06, 0.44, darkWood, 0, 0.03, 0);
  } else if (kind === 'shelf' || kind === 'bookshelf') {
    const w = kind === 'bookshelf' ? 1.45 : 1.0, h = 1.84, d = 0.34;
    [-1, 1].forEach(s => addBox(g, 0.045, h, d, darkWood, s * (w / 2 - 0.02), h / 2, 0));
    for (let i = 0; i < 5; i++) addBox(g, w, 0.04, d, darkWood, 0, 0.04 + i * (h - 0.08) / 4, 0);
    addBox(g, w, h, 0.025, darkWood, 0, h / 2, -d / 2);
    const cols = ['#7a2e25', '#2f4a5c', '#bfa16b', '#d8d0c1', '#4b5a43', '#8d5b3f'];
    for (let r = 0; r < 4; r++) {
      const yb = 0.08 + r * (h - 0.08) / 4;
      let x = -w / 2 + 0.09;
      for (let b = 0; b < 12; b++) {
        const bw = 0.04 + ((b + r) % 3) * 0.016, bh = 0.18 + ((b * 2 + r) % 3) * 0.045;
        if (x + bw > w / 2 - 0.08) break;
        addBox(g, bw, bh, 0.2, mat(cols[(b + r * 2) % cols.length], 0.86), x + bw / 2, yb + bh / 2, 0.02);
        x += bw + 0.016;
      }
    }
  } else if (kind === 'cabinet') {
    addBox(g, 1.1, 0.95, 0.45, main, 0, 0.5, 0);
    addBox(g, 0.51, 0.78, 0.035, mat(main.color.getStyle(), 0.82), -0.265, 0.5, 0.24);
    addBox(g, 0.51, 0.78, 0.035, mat(main.color.getStyle(), 0.82), 0.265, 0.5, 0.24);
    [-0.04, 0.04].forEach(x => addBox(g, 0.022, 0.16, 0.03, metal, x, 0.5, 0.27));
    [[-0.45, -0.16], [0.45, -0.16], [-0.45, 0.16], [0.45, 0.16]].forEach(([x, z]) => addBox(g, 0.04, 0.1, 0.04, darkWood, x, 0.05, z));
  } else if (kind === 'sideboard') {
    addBox(g, 1.6, 0.72, 0.45, main, 0, 0.48, 0);
    for (let i = 0; i < 3; i++) addBox(g, 0.48, 0.6, 0.035, mat(main.color.getStyle(), 0.82), -0.5 + i * 0.5, 0.48, 0.24);
    for (let i = 0; i < 3; i++) addBox(g, 0.12, 0.025, 0.03, metal, -0.5 + i * 0.5, 0.5, 0.27);
    [[-0.7, -0.15], [0.7, -0.15], [-0.7, 0.15], [0.7, 0.15]].forEach(([x, z]) => addBox(g, 0.045, 0.14, 0.045, darkWood, x, 0.07, z));
  } else if (kind === 'tv_stand') {
    addBox(g, 1.5, 0.46, 0.4, main, 0, 0.33, 0);
    addBox(g, 0.65, 0.3, 0.36, darkWood, -0.34, 0.33, 0.03);
    addBox(g, 0.65, 0.3, 0.36, darkWood, 0.34, 0.33, 0.03);
    [[-0.66, -0.13], [0.66, -0.13], [-0.66, 0.13], [0.66, 0.13]].forEach(([x, z]) => addBox(g, 0.045, 0.1, 0.045, metal, x, 0.05, z));
  } else if (kind === 'rack') {
    addCyl(g, 0.035, 0.045, 1.78, darkWood, 0, 0.89, 0, 12);
    addCyl(g, 0.25, 0.28, 0.05, darkWood, 0, 0.025, 0, 22);
    [1.62, 1.44, 1.25].forEach((y, i) => { [-1, 1].forEach(s => { const hook = addBox(g, 0.18, 0.035, 0.035, metal, s * 0.12, y, 0); hook.rotation.z = s * -0.3; }); });
  } else if (kind === 'chest') {
    addBox(g, 1.0, 0.42, 0.5, main, 0, 0.23, 0);
    const lid = addBox(g, 1.04, 0.12, 0.54, mat(main.color.getStyle(), 0.82), 0, 0.52, 0, 0);
    addBox(g, 0.12, 0.14, 0.03, metal, -0.32, 0.39, 0.26);
    addBox(g, 0.12, 0.14, 0.03, metal, 0.32, 0.39, 0.26);
    [[-0.4, -0.19], [0.4, -0.19], [-0.4, 0.19], [0.4, 0.19]].forEach(([x, z]) => addBox(g, 0.05, 0.05, 0.05, darkWood, x, 0.025, z));
  }
}
function buildDecor(g, kind, main, darkWood, metal, white, dark) {
  if (kind === 'rug_rect') {
    addBox(g, 1.3, 0.025, 1.3, main, 0, 0.015, 0);
    addBox(g, 1.08, 0.027, 1.08, mat(main.color.getStyle(), 0.95), 0, 0.018, 0);
  } else if (kind === 'rug_round') {
    addCyl(g, 0.68, 0.68, 0.025, main, 0, 0.015, 0, 36);
    addCyl(g, 0.54, 0.54, 0.027, mat(main.color.getStyle(), 0.95), 0, 0.019, 0, 36);
  } else if (kind === 'plant_fig') {
    addCyl(g, 0.22, 0.17, 0.38, mat('#3b3632', 0.8), 0, 0.19, 0, 26);
    addCyl(g, 0.235, 0.235, 0.045, mat('#4a433c', 0.78), 0, 0.385, 0, 26);
    addCyl(g, 0.035, 0.045, 1.25, mat('#5b4330', 0.9), 0, 0.95, 0, 12);
    for (let i = 0; i < 10; i++) {
      const a = i * 0.72, r = 0.18 + (i % 3) * 0.07;
      const leaf = addSphere(g, 0.19 + (i % 2) * 0.02, i % 3 === 0 ? mat(main.color.getStyle(), 0.7) : main, Math.sin(a) * r, 1.02 + (i % 4) * 0.16, Math.cos(a) * r, 0.58, 1.4, 0.26);
      leaf.rotation.y = a; leaf.rotation.z = Math.sin(a) * 0.55;
    }
  } else if (kind === 'plant_slim') {
    addCyl(g, 0.16, 0.13, 0.42, mat('#d7d1c6', 0.8), 0, 0.21, 0, 20);
    addCyl(g, 0.025, 0.035, 1.55, mat('#5b4330', 0.9), 0, 1.05, 0, 8);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.2, y = 0.9 + i * 0.11;
      const leaf = addSphere(g, 0.12, main, Math.sin(a) * 0.16, y, Math.cos(a) * 0.16, 0.45, 1.2, 0.22);
      leaf.rotation.z = a;
    }
  } else if (kind === 'tree') {
    addCyl(g, 0.09, 0.13, 1.25, mat('#5b4330', 0.9), 0, 0.625, 0, 12);
    addSphere(g, 0.48, main, 0, 1.5, 0, 1.05, 0.9, 1.05);
    addSphere(g, 0.36, main, -0.25, 1.25, 0.1);
    addSphere(g, 0.32, mat(main.color.getStyle(), 0.8), 0.26, 1.32, -0.06);
  } else if (kind === 'bush') {
    addSphere(g, 0.3, main, 0, 0.3, 0); addSphere(g, 0.23, main, -0.22, 0.24, 0.06);
    addSphere(g, 0.22, main, 0.2, 0.22, -0.05); addSphere(g, 0.18, mat(main.color.getStyle(), 0.82), 0.05, 0.42, 0.05);
  } else if (kind === 'vase') {
    addCyl(g, 0.1, 0.13, 0.4, main, 0, 0.2, 0, 20);
    addCyl(g, 0.055, 0.095, 0.16, main, 0, 0.48, 0, 20);
    addSphere(g, 0.13, mat(main.color.getStyle(), 0.6), 0, 0.3, 0, 0.7, 1.2, 0.7);
  } else if (kind === 'vase_floor') {
    addCyl(g, 0.14, 0.2, 0.72, main, 0, 0.36, 0, 24);
    addCyl(g, 0.08, 0.14, 0.3, mat(main.color.getStyle(), 0.65), 0, 0.87, 0, 24);
    addCyl(g, 0.12, 0.09, 0.06, mat(main.color.getStyle(), 0.65), 0, 1.05, 0, 24);
  } else if (kind === 'mirror') {
    addBox(g, 0.72, 1.9, 0.07, darkWood, 0, 0.98, 0);
    const glass = new THREE.MeshStandardMaterial({ color: 0xd9e4e8, roughness: 0.08, metalness: 0.92 });
    addBox(g, 0.56, 1.68, 0.02, glass, 0, 0.99, 0.05);
    addBox(g, 0.9, 0.07, 0.42, darkWood, 0, 0.035, 0);
  } else if (kind === 'sculpture') {
    addBox(g, 0.55, 0.7, 0.55, mat('#e4dfd5', 0.9), 0, 0.35, 0);
    const ring = new THREE.Mesh(new THREE.TorusKnotGeometry(0.24, 0.07, 64, 10), main);
    ring.position.set(0, 1.02, 0); ring.rotation.x = 0.4; ring.castShadow = true; g.add(ring);
  } else if (kind === 'basket') {
    addCyl(g, 0.3, 0.24, 0.42, main, 0, 0.21, 0, 24);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 10, 28), main); rim.rotation.x = Math.PI / 2; rim.position.y = 0.42; rim.castShadow = true; g.add(rim);
    addSphere(g, 0.22, mat('#e8dfd0', 0.95), 0, 0.5, 0);
  } else if (kind === 'floor_clock') {
    addBox(g, 0.52, 1.85, 0.3, main, 0, 0.93, 0);
    addCyl(g, 0.2, 0.2, 0.04, white, 0, 1.65, 0.17, 28).rotation.x = Math.PI / 2;
    addBox(g, 0.02, 0.13, 0.03, dark, 0, 1.69, 0.2); addBox(g, 0.1, 0.02, 0.03, dark, 0.04, 1.65, 0.2);
    addBox(g, 0.5, 0.45, 0.04, mat(main.color.getStyle(), 0.6), 0, 0.65, 0.16);
  }
}
function buildLamp(g, kind, main, darkWood, metal, white, dark) {
  const shadeMat = (emissive = 0.4) => new THREE.MeshStandardMaterial({ color: new THREE.Color(main.color.getStyle()), roughness: 0.9, side: THREE.DoubleSide, emissive: new THREE.Color(main.color.getStyle()), emissiveIntensity: emissive });
  addCyl(g, 0.18, 0.21, 0.05, dark, 0, 0.025, 0, 24);
  if (kind === 'lamp_small') {
    addCyl(g, 0.025, 0.03, 0.7, metal, 0, 0.38, 0, 12);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.26, 26, 1, true), shadeMat()); sh.position.y = 0.88; sh.castShadow = true; g.add(sh);
    addSphere(g, 0.06, new THREE.MeshBasicMaterial({ color: 0xffe2b0 }), 0, 0.82, 0);
    addLight(g, 0xffc98a, 0.86, 2.6);
  } else if (kind === 'lamp_arc') {
    addCyl(g, 0.2, 0.24, 0.06, dark, -0.35, 0.03, 0, 24);
    addCyl(g, 0.025, 0.03, 1.65, metal, -0.35, 0.84, 0, 12);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.025, 10, 28, Math.PI / 2), metal); arc.rotation.y = Math.PI / 2; arc.position.set(-0.35, 1.65, 0); arc.rotation.z = -Math.PI / 2; arc.castShadow = true; g.add(arc);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.25, 0.26, 24, 1, true), shadeMat()); sh.position.set(0.2, 1.85, 0); sh.castShadow = true; g.add(sh);
    addLight(g, 0xffc98a, 1.75, 4.2);
  } else if (kind === 'lamp_tripod') {
    [[-0.28, -0.1], [0.28, -0.1], [0, 0.28]].forEach(([x, z], i) => {
      const l = addCyl(g, 0.022, 0.028, 1.35, darkWood, x, 0.65, z, 10);
      l.rotation.z = x * -0.18; l.rotation.x = z * 0.18;
    });
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 0.34, 26, 1, true), shadeMat()); sh.position.y = 1.55; sh.castShadow = true; g.add(sh);
    addLight(g, 0xffc98a, 1.45, 4);
  } else if (kind === 'lamp_globe') {
    addCyl(g, 0.025, 0.03, 1.35, metal, 0, 0.7, 0, 12);
    const globe = addSphere(g, 0.32, shadeMat(0.75), 0, 1.6, 0);
    addLight(g, 0xffd6a0, 1.55, 4.5);
  } else if (kind === 'lamp_cylinder' || kind === 'lamp_pleated') {
    addCyl(g, 0.024, 0.03, 1.4, metal, 0, 0.72, 0, 12);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.3, kind === 'lamp_pleated' ? 0.5 : 0.58, kind === 'lamp_pleated' ? 14 : 28, 1, true), shadeMat()); sh.position.y = 1.55; sh.castShadow = true; g.add(sh);
    addLight(g, 0xffc98a, 1.45, 4);
  } else if (kind === 'lamp_twin') {
    addCyl(g, 0.025, 0.03, 1.4, metal, 0, 0.72, 0, 12);
    addBox(g, 0.6, 0.03, 0.03, metal, 0, 1.45, 0);
    [-0.28, 0.28].forEach(x => { const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.24, 22, 1, true), shadeMat()); sh.position.set(x, 1.34, 0); sh.castShadow = true; g.add(sh); });
    addLight(g, 0xffc98a, 1.3, 4.2);
  } else if (kind === 'lamp_lantern') {
    addBox(g, 0.36, 0.08, 0.36, dark, 0, 0.04, 0);
    addBox(g, 0.3, 0.05, 0.3, dark, 0, 1.25, 0);
    [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]].forEach(([x, z]) => addBox(g, 0.025, 1.2, 0.025, metal, x, 0.65, z));
    addBox(g, 0.24, 0.85, 0.24, new THREE.MeshStandardMaterial({ color: 0xffe3ae, roughness: 0.9, transparent: true, opacity: 0.55, emissive: 0xffb45c, emissiveIntensity: 0.8 }), 0, 0.68, 0);
    addLight(g, 0xffc27a, 0.72, 4.5);
  } else if (kind === 'lamp_red') {
    addCyl(g, 0.025, 0.03, 1.4, metal, 0, 0.72, 0, 12);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 0.34, 28, 1, true), shadeMat(0.32)); sh.position.y = 1.55; sh.castShadow = true; g.add(sh);
    addLight(g, 0xffb09a, 1.45, 4);
  } else {
    addCyl(g, 0.022, 0.025, 1.45, metal, 0, 0.75, 0, 12);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 0.32, 26, 1, true), shadeMat()); sh.position.y = 1.55; sh.castShadow = true; g.add(sh);
    addSphere(g, 0.065, new THREE.MeshBasicMaterial({ color: 0xffe2b0 }), 0, 1.45, 0);
    addLight(g, 0xffc98a, 1.5, 4.2);
  }
}
function buildObject(kindRaw, color) {
  const kind = KIND_ALIAS[kindRaw] || kindRaw;
  const g = new THREE.Group();
  const main = mat(color, 0.74);
  const darkWood = mat('#3a2f25', 0.78);
  const metal = mat('#a7abb0', 0.35, 0.75);
  const white = mat('#ebe7df', 0.85);
  const dark = mat('#1f1f23', 0.55);
  if (kind.startsWith('table_')) buildTable(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('bed_') || kind === 'daybed') buildBed(g, kind, main, darkWood, metal, white, dark);
  else if (['chair', 'chair_soft', 'chair_arm', 'stool_round', 'stool_square', 'bar_stool', 'armchair', 'lounge', 'bench', 'pouf', 'sofa2', 'sofa3', 'sofa_l', 'sofa_bed'].includes(kind)) buildSeat(g, kind, main, darkWood, metal, white, dark);
  else if (['wardrobe', 'wardrobe_wide', 'dresser', 'shelf', 'bookshelf', 'cabinet', 'sideboard', 'tv_stand', 'rack', 'chest'].includes(kind)) buildStorage(g, kind, main, darkWood, metal, white, dark);
  else if (['rug_rect', 'rug_round', 'plant_fig', 'plant_slim', 'tree', 'bush', 'vase', 'vase_floor', 'mirror', 'sculpture', 'basket', 'floor_clock'].includes(kind)) buildDecor(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('lamp')) buildLamp(g, kind, main, darkWood, metal, white, dark);
  else addBox(g, 0.8, 0.8, 0.8, main, 0, 0.4, 0);
  const meta = OBJECT_META[kindRaw] || OBJECT_META[kind];
  if (meta && !['rug_rect', 'rug_round'].includes(kind)) addBlobShadow(g, meta.radius || 0.4);
  return g;
}

/* ---------- scene rebuild ---------- */
function rebuildWalls() {
  disposeGroup(wallsGroup);
  for (const w of state.walls) {
    const x1 = w.x1, z1 = w.z1, x2 = w.x2, z2 = w.z2;
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.01) continue;
    const matKey = w.color || '#e8e3d9';
    let material = wallMatCache.get(matKey);
    if (!material) {
      material = new THREE.MeshStandardMaterial({ color: new THREE.Color(matKey), roughness: 0.88 });
      material.userData.cached = true; wallMatCache.set(matKey, material);
    }
    const rotY = Math.atan2(-dz, dx);
    const geo = new THREE.BoxGeometry(len + WALL_T, WALL_H, WALL_T);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set((x1 + x2) / 2, WALL_H / 2, (z1 + z2) / 2);
    mesh.rotation.y = rotY;
    mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.userData.wallId = w.id;
    wallsGroup.add(mesh);
    const trimMat = wallMatCache.get('__trim__') || (() => { const m = new THREE.MeshStandardMaterial({ color: 0xf8f5ef, roughness: 0.82 }); m.userData.cached = true; wallMatCache.set('__trim__', m); return m; })();
    const trim = new THREE.Mesh(new THREE.BoxGeometry(len + WALL_T + 0.02, 0.1, WALL_T + 0.035), trimMat);
    trim.position.set((x1 + x2) / 2, 0.05, (z1 + z2) / 2);
    trim.rotation.y = rotY;
    trim.castShadow = true; trim.receiveShadow = true; trim.userData.wallId = w.id;
    wallsGroup.add(trim);
  }
}

function makeFloorTexture(item) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = item.color; x.fillRect(0, 0, 256, 256);
  const tile = /floor_(gray|slate|concrete|terracotta)/.test(item.id);
  if (tile) {
    x.strokeStyle = 'rgba(0,0,0,0.14)'; x.lineWidth = 2;
    for (let i = 0; i <= 256; i += 128) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); }
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},0.025)`; x.fillRect((i * 37) % 256, (i * 67) % 256, 10, 3); }
  } else {
    for (let y = 0; y <= 256; y += 32) {
      x.strokeStyle = 'rgba(50,30,12,0.13)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke();
      x.strokeStyle = 'rgba(255,240,210,0.08)'; x.beginPath(); x.moveTo(0, y + 2); x.lineTo(256, y + 2); x.stroke();
      for (let k = 0; k < 5; k++) { x.strokeStyle = 'rgba(40,24,10,0.06)'; x.beginPath(); const yy = y + 5 + k * 5; x.moveTo(0, yy); x.bezierCurveTo(70, yy + ((k % 2) ? 2 : -2), 170, yy + ((k % 2) ? -2 : 2), 256, yy); x.stroke(); }
      const seam = ((y / 32) % 2) * 96 + 32; x.strokeStyle = 'rgba(40,25,10,0.12)'; x.beginPath(); x.moveTo(seam, y); x.lineTo(seam, y + 32); x.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);
  return tex;
}
function floorMaterialFor(id, w = 1, d = 1) {
  const item = FLOOR_BY_ID[id] || FLOOR_BY_ID.floor_oak;
  const key = item.id + '|' + w.toFixed(2) + '|' + d.toFixed(2);
  let m = floorMatCache.get(key);
  if (!m) {
    const tex = makeFloorTexture(item);
    tex.repeat.set(Math.max(1, w), Math.max(1, d));
    m = new THREE.MeshStandardMaterial({ map: tex, roughness: item.roughness ?? 0.7, metalness: 0.02 });
    m.envMapIntensity = 0.45;
    m.userData.cached = true; floorMatCache.set(key, m);
  }
  return m;
}
function rebuildFloors() {
  disposeGroup(floorsGroup);
  for (const f of state.floors) {
    const x1 = Math.min(f.x1, f.x2), x2 = Math.max(f.x1, f.x2);
    const z1 = Math.min(f.z1, f.z2), z2 = Math.max(f.z1, f.z2);
    const w = x2 - x1, d = z2 - z1;
    if (w < 0.05 || d < 0.05) continue;
    const tile = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), floorMaterialFor(f.mat, w, d));
    tile.position.set((x1 + x2) / 2, 0.02, (z1 + z2) / 2);
    tile.receiveShadow = true; tile.castShadow = false;
    tile.userData.floorId = f.id;
    floorsGroup.add(tile);
  }
}
function updateOneFloorTile() { rebuildFloors(); }
function rebuildObjects() {
  disposeGroup(objectsGroup);
  for (const o of state.objects) {
    const g = buildObject(o.kind, o.color);
    g.position.set(o.x, 0, o.z);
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
  let target = null;
  if (selectedId) {
    target = objectsGroup.children.find(c => c.userData.itemId === selectedId) || null;
    if (!target) { selectedId = null; }
  } else if (selectedWallId) {
    target = wallsGroup.children.find(c => c.userData.wallId === selectedWallId) || null;
    if (!target) { selectedWallId = null; }
  } else if (selectedFloorKey) {
    target = floorsGroup.children.find(c => c.userData.floorId === selectedFloorKey) || null;
    if (!target) { selectedFloorKey = null; }
  }
  if (!target) { const w = $('rotWheel'); if (w) w.hidden = true; return; }
  selectionBox = new THREE.BoxHelper(target, 0xE9001C);
  selectionBox.material.depthTest = false; selectionBox.material.transparent = true; selectionBox.material.opacity = 0.98;
  selectionBox.renderOrder = 50; scene.add(selectionBox);
  positionRotationWheel();
}

/* ---------- catalog ---------- */
function iconSvg(item) {
  const c = item.color;
  if (item.cat === 'walls' || item.cat === 'floors') {
    const pat = item.cat === 'floors' ? `<path d="M0 32 H64 M0 48 H64 M18 24 V64 M42 24 V64" stroke="rgba(0,0,0,.16)" stroke-width="1.5"/>` : '';
    return `<svg viewBox="0 0 64 64" preserveAspectRatio="none"><rect width="64" height="64" fill="${c}"/>${pat}<rect x="1" y="1" width="62" height="62" fill="none" stroke="rgba(0,0,0,.12)"/></svg>`;
  }
  const k = KIND_ALIAS[item.kind] || item.kind;
  const stroke = 'rgba(0,0,0,.18)';
  let art = '';
  if (k.startsWith('table_')) {
    if (k === 'table_round' || k === 'table_semi') art = `<ellipse cx="32" cy="27" rx="18" ry="8" fill="${c}"/><path d="M32 35 V50 M24 52 H40" stroke="${c}" stroke-width="3"/>`;
    else if (k === 'table_oval') art = `<ellipse cx="32" cy="27" rx="22" ry="7" fill="${c}"/><path d="M32 34 V50 M24 52 H40" stroke="${c}" stroke-width="3"/>`;
    else if (k.startsWith('table_corner')) art = `<path d="M12 22 H44 V29 H19 V46 H12 Z" fill="${c}"/><path d="M15 29 V46 M41 29 V46" stroke="${c}" stroke-width="3"/>`;
    else art = `<rect x="11" y="23" width="42" height="7" fill="${c}"/><path d="M17 30 V48 M47 30 V48" stroke="${c}" stroke-width="3"/>`;
  } else if (k.startsWith('sofa') || ['armchair', 'lounge', 'pouf'].includes(k)) {
    art = `<rect x="10" y="31" width="44" height="14" rx="3" fill="${c}"/><rect x="10" y="22" width="44" height="13" rx="4" fill="${c}" opacity=".82"/><rect x="8" y="28" width="6" height="18" rx="2" fill="${c}"/><rect x="50" y="28" width="6" height="18" rx="2" fill="${c}"/>`;
  } else if (k.startsWith('bed') || k === 'daybed') {
    if (k === 'bed_round') art = `<ellipse cx="32" cy="38" rx="22" ry="14" fill="${c}"/><rect x="17" y="20" width="30" height="10" rx="3" fill="${c}" opacity=".8"/><circle cx="25" cy="26" r="5" fill="#f1efe9"/><circle cx="39" cy="26" r="5" fill="#f1efe9"/>`;
    else art = `<rect x="14" y="27" width="36" height="23" rx="2" fill="${c}"/><rect x="14" y="18" width="36" height="10" rx="2" fill="${c}" opacity=".8"/><rect x="19" y="22" width="11" height="6" rx="2" fill="#f1efe9"/><rect x="35" y="22" width="11" height="6" rx="2" fill="#f1efe9"/>`;
  } else if (['chair', 'chair_soft', 'chair_arm', 'stool_round', 'stool_square', 'bar_stool', 'bench'].includes(k)) {
    if (k === 'stool_round' || k === 'stool_square' || k === 'bar_stool') art = `<ellipse cx="32" cy="27" rx="12" ry="5" fill="${c}"/><path d="M22 29 L18 51 M42 29 L46 51 M32 32 V51" stroke="${c}" stroke-width="3"/>`;
    else art = `<rect x="21" y="29" width="22" height="6" fill="${c}"/><path d="M21 26 V19 H43 V26 M24 35 V49 M40 35 V49" fill="none" stroke="${c}" stroke-width="3"/>`;
  } else if (['wardrobe', 'wardrobe_wide', 'dresser', 'shelf', 'bookshelf', 'cabinet', 'sideboard', 'tv_stand', 'rack', 'chest'].includes(k)) {
    if (k === 'rack') art = `<path d="M32 18 V53 M23 53 H41 M24 24 L22 32 M40 24 L42 32 M22 38 L20 44 M42 38 L44 44" stroke="${c}" stroke-width="3" fill="none"/>`;
    else if (k === 'dresser' || k === 'chest') art = `<rect x="14" y="22" width="36" height="28" rx="2" fill="${c}"/><path d="M14 31 H50 M14 40 H50" stroke="rgba(0,0,0,.22)" stroke-width="1.5"/><circle cx="29" cy="27" r="1.3" fill="rgba(255,255,255,.8)"/><circle cx="35" cy="27" r="1.3" fill="rgba(255,255,255,.8)"/>`;
    else art = `<rect x="20" y="12" width="24" height="40" rx="1" fill="${c}"/><path d="M32 14 V50 M20 35 H44" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/><circle cx="29" cy="33" r="1.5" fill="rgba(255,255,255,.8)"/><circle cx="35" cy="33" r="1.5" fill="rgba(255,255,255,.8)"/>`;
  } else if (k === 'rug_rect' || k === 'rug_round') {
    art = k === 'rug_round' ? `<ellipse cx="32" cy="32" rx="20" ry="16" fill="${c}"/><ellipse cx="32" cy="32" rx="12" ry="9" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2"/>` : `<rect x="13" y="20" width="38" height="26" rx="2" fill="${c}"/><rect x="19" y="25" width="26" height="16" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2"/>`;
  } else if (['plant_fig', 'plant_slim', 'tree', 'bush'].includes(k)) {
    if (k === 'bush') art = `<circle cx="25" cy="39" r="10" fill="${c}"/><circle cx="39" cy="39" r="10" fill="${c}"/><circle cx="32" cy="29" r="9" fill="${c}" opacity=".9"/>`;
    else if (k === 'plant_slim') art = `<path d="M32 52 V20 M32 28 C24 26 20 20 21 14 C28 15 32 21 32 28 M32 35 C40 33 44 27 43 21 C36 22 32 28 32 35 M32 42 C24 40 20 35 21 29 C28 30 32 35 32 42" stroke="${c}" fill="none" stroke-width="3"/><path d="M24 52 H40" stroke="#8a7a66" stroke-width="5"/>`;
    else art = `<rect x="30" y="36" width="5" height="17" fill="#5b4330"/><circle cx="32" cy="27" r="14" fill="${c}"/><circle cx="23" cy="33" r="8" fill="${c}" opacity=".85"/><circle cx="41" cy="32" r="7" fill="${c}" opacity=".8"/>`;
  } else if (k === 'vase' || k === 'vase_floor') {
    art = `<path d="M26 20 C30 24 30 30 26 35 C20 42 24 52 32 52 C40 52 44 42 38 35 C34 30 34 24 38 20 Z" fill="${c}"/>`;
  } else if (k === 'mirror') art = `<ellipse cx="32" cy="32" rx="13" ry="20" fill="#dbe6ea" stroke="${c}" stroke-width="4"/><path d="M26 25 L38 39" stroke="#fff" stroke-width="2" opacity=".8"/>`;
  else if (k === 'sculpture') art = `<rect x="22" y="42" width="20" height="10" fill="#cfc8bc"/><circle cx="32" cy="28" r="11" fill="none" stroke="${c}" stroke-width="6"/><circle cx="39" cy="20" r="5" fill="${c}"/>`;
  else if (k === 'basket') art = `<path d="M18 26 H46 L42 50 H22 Z" fill="${c}"/><ellipse cx="32" cy="26" rx="14" ry="4" fill="none" stroke="${c}" stroke-width="3"/>`;
  else if (k === 'floor_clock') art = `<rect x="22" y="12" width="20" height="42" rx="2" fill="${c}"/><circle cx="32" cy="24" r="7" fill="#f4f0e7"/><path d="M32 19 V24 L36 26" stroke="#222" stroke-width="1.5" fill="none"/>`;
  else if (k.startsWith('lamp')) {
    art = `<path d="M22 23 H42 L47 36 H17 Z" fill="${c}"/><path d="M32 36 V52 M25 52 H39" stroke="${c}" stroke-width="3"/>`;
    if (k === 'lamp_arc') art = `<path d="M18 52 V36 C18 22 30 16 42 20" stroke="${c}" fill="none" stroke-width="3"/><path d="M38 22 H50 L47 34 H41 Z" fill="${c}"/>`;
    else if (k === 'lamp_globe') art = `<circle cx="32" cy="26" r="12" fill="${c}"/><path d="M32 38 V52 M26 52 H38" stroke="${c}" stroke-width="3"/>`;
    else if (k === 'lamp_lantern') art = `<rect x="22" y="18" width="20" height="26" rx="2" fill="${c}"/><path d="M22 14 H42 M22 48 H42 M26 52 H38" stroke="${c}" stroke-width="2"/>`;
  } else art = `<rect x="18" y="18" width="28" height="28" fill="${c}"/>`;
  return `<svg viewBox="0 0 64 64">${art}<rect x="1" y="1" width="62" height="62" fill="none" stroke="${stroke}"/></svg>`;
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
    const sub = item.group || (item.cat === 'walls' ? 'Стены' : item.cat === 'floors' ? 'Полы' : 'Предмет');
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
  if (selectedId || selectedWallId || selectedFloorKey) clearSelection();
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
    walls: 'Выберите материал стены, кликните начало и конец на плане — или введите точную длину в метрах и сантиметрах.',
    floors: 'Выберите покрытие пола и протяните мышь по диагонали — пол ляжет свободным прямоугольником без привязки к клеткам.',
    tables: '10 форм столов: прямоугольные, круглые, овальные, угловые, барные, журнальные и консоль.',
    chairs: 'Стулья, барные стулья, кресла, скамья и пуф. Кликните по клетке, чтобы поставить.',
    soft: 'Диваны, кресла-кровати и кровати разных размеров и форм.',
    storage: 'Шкафы, комоды, стеллажи, серванты, вешалка и сундук.',
    decor: 'Ковры, растения, вазы, зеркало, скульптура, корзина и часы.',
    light: '10 светильников: торшеры, лампы-дуги, шары, цилиндры и фонарь.'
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
    if (o.isLight || o.userData.isBlob) { o.visible = false; return; }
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
function hideWallPanel() { const p = $('wallPanel'); if (p) p.hidden = true; }
function setWallPanelValues(len, angle) {
  $('buildWallM').value = Math.floor(len + 1e-6);
  $('buildWallCm').value = Math.min(99, Math.max(0, Math.round((len - Math.floor(len + 1e-6)) * 100)));
  $('buildWallAngle').value = Math.round(((angle % 360) + 360) % 360);
}
function drawWallGhost(end) {
  if (wallGhost) { scene.remove(wallGhost); wallGhost.geometry.dispose(); wallGhost.material.dispose(); wallGhost = null; }
  if (!wallStart || !end) return;
  const dx = end.x - wallStart.x, dz = end.z - wallStart.z;
  const len = Math.hypot(dx, dz);
  if (len < 0.03) return;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, WALL_H, WALL_T), new THREE.MeshBasicMaterial({ color: 0xE9001C, transparent: true, opacity: 0.3, depthWrite: false }));
  mesh.position.set((wallStart.x + end.x) / 2, WALL_H / 2, (wallStart.z + end.z) / 2);
  mesh.rotation.y = Math.atan2(-dz, dx);
  wallGhost = mesh; scene.add(mesh);
}
function updateWallPreview(vertex) {
  if (tool !== 'wall') { clearWallHelpers(); hideWallPanel(); return; }
  if (!wallStart) { drawWallGhost(null); return; }
  const end = wallExact ? wallEndFromExact(wallStart) : constrainWallEnd(wallStart, vertex || wallStart);
  drawWallGhost(end);
  if (!wallExact) {
    const len = Math.hypot(end.x - wallStart.x, end.z - wallStart.z);
    let angle = Math.atan2(end.z - wallStart.z, end.x - wallStart.x) * 180 / Math.PI;
    setWallPanelValues(len, angle);
  }
}
function readBuildWallExact() {
  const m = Number(String($('buildWallM').value).replace(',', '.')) || 0;
  const cm = Number(String($('buildWallCm').value).replace(',', '.')) || 0;
  const ang = Number(String($('buildWallAngle').value).replace(',', '.')) || 0;
  return { len: Math.max(0.05, m + cm / 100), angleDeg: ((ang % 360) + 360) % 360 };
}
function finishWall(end) {
  if (!wallStart) return false;
  const start = wallStart;
  const len = Math.hypot(end.x - start.x, end.z - start.z);
  if (len < 0.05) { showToast('Слишком короткая стена', 'warn'); return false; }
  const ok = addWallSegment(start, end);
  wallStart = null; wallExact = null; wallLastPoint = null;
  clearWallHelpers(); hideWallPanel();
  if (ok) {
    rebuildWalls(); record(); updateStats(); updateInspector(); syncToolButtons();
    showToast('Стена добавлена: ' + len.toFixed(2).replace('.', ',') + ' м', 'ok');
  } else syncToolButtons();
  return ok;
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
  const inside = p.x >= -HALF && p.x <= HALF && p.z >= -HALF && p.z <= HALF;
  return { x: p.x, z: p.z, cx: Math.floor(p.x + HALF), cz: Math.floor(p.z + HALF), inside };
}
function vertexHit(e) {
  const g = groundHit(e); if (!g) return null;
  const x = clamp(snapFree(g.x), -HALF, HALF), z = clamp(snapFree(g.z), -HALF, HALF);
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
      if (o.userData && o.userData.floorId) return { type: 'floor', id: o.userData.floorId };
      o = o.parent;
    }
  }
  return null;
}

/* ---------- walls ---------- */
function constrainWallEnd(start, vertex) {
  return { x: clamp(snapFree(vertex.x), -HALF, HALF), z: clamp(snapFree(vertex.z), -HALF, HALF) };
}
function wallExists(x1, z1, x2, z2) {
  return state.walls.some(w => (Math.hypot(w.x1 - x1, w.z1 - z1) < 0.02 && Math.hypot(w.x2 - x2, w.z2 - z2) < 0.02)
    || (Math.hypot(w.x1 - x2, w.z1 - z2) < 0.02 && Math.hypot(w.x2 - x1, w.z2 - z1) < 0.02));
}
function addWallSegment(start, end) {
  const len = Math.hypot(end.x - start.x, end.z - start.z);
  if (len < 0.05) return false;
  if (wallExists(start.x, start.z, end.x, end.z)) { showToast('Такая стена уже есть', 'warn'); return false; }
  state.walls.push({ id: state.nextId++, x1: start.x, z1: start.z, x2: end.x, z2: end.z, color: currentWall.color });
  return true;
}
function wallLengthAngle(w) {
  const len = Math.hypot(w.x2 - w.x1, w.z2 - w.z1);
  let angle = Math.atan2(w.z2 - w.z1, w.x2 - w.x1) * 180 / Math.PI;
  angle = ((angle % 360) + 360) % 360;
  return { len, angle };
}
function wallEndFromExact(start) {
  const len = Math.max(0.05, wallExact?.len || 0.05);
  const a = deg(wallExact?.angleDeg || 0);
  return { x: clamp(start.x + Math.cos(a) * len, -HALF, HALF), z: clamp(start.z + Math.sin(a) * len, -HALF, HALF) };
}

/* ---------- floors (свободные прямоугольные зоны) ---------- */
function clearFloorPreview() {
  if (floorPreview) { scene.remove(floorPreview); floorPreview.geometry.dispose(); floorPreview.material.dispose(); floorPreview = null; }
}
function updateFloorPreview() {
  clearFloorPreview();
  if (!floorDraw) return;
  const x1 = Math.min(floorDraw.x1, floorDraw.x2), x2 = Math.max(floorDraw.x1, floorDraw.x2);
  const z1 = Math.min(floorDraw.z1, floorDraw.z2), z2 = Math.max(floorDraw.z1, floorDraw.z2);
  const w = Math.max(0.02, x2 - x1), d = Math.max(0.02, z2 - z1);
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(currentFloor.color), transparent: true, opacity: 0.55, depthWrite: false }));
  m.scale.set(w, 1, d); m.position.set((x1 + x2) / 2, 0.065, (z1 + z2) / 2);
  floorPreview = m; scene.add(m);
  $('statusPill').innerHTML = `Пол · ${w.toFixed(2).replace('.', ',')} × ${d.toFixed(2).replace('.', ',')} м`;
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
function wallCollision(x, z, radius) {
  for (const w of state.walls) {
    const d = pointSegDist(x, z, w.x1, w.z1, w.x2, w.z2);
    if (d < radius + WALL_T / 2 + 0.02) return true;
  }
  return false;
}
function overlapsAny(x, z, kind, scale, ignoreId = null) {
  const r = (OBJECT_META[kind]?.radius || 0.4) * scale;
  for (const o of state.objects) {
    if (o.id === ignoreId) continue;
    const or = (OBJECT_META[o.kind]?.radius || 0.4) * (o.scale ?? 1);
    if (Math.hypot(x - o.x, z - o.z) < (r + or) * 0.72) return true;
  }
  return false;
}
const boundObj = (v) => clamp(v, -HALF + 0.25, HALF - 0.25);
function placeObjectAt(x, z) {
  if (!currentObject) return false;
  const scale = ghostScale;
  x = boundObj(x); z = boundObj(z);
  const overlap = overlapsAny(x, z, currentObject.kind, scale);
  const obj = { id: state.nextId++, kind: currentObject.kind, x, z, rot: ghostRot, scale, color: currentObject.color };
  state.objects.push(obj);
  rebuildObjects(); record(); updateStats();
  selectObject(obj.id);
  showToast((overlap ? 'Объекты пересекаются. ' : '') + (OBJECT_META[obj.kind]?.name || 'Объект') + ' установлен', overlap ? 'warn' : 'ok');
  updateGhostPositionFromCell(x, z);
  return true;
}

/* ---------- ghost positioning ---------- */
let ghostCell = { x: 0.5, z: 0.5 };
function updateGhostPositionFromCell(x, z) {
  if (ghostGroup) {
    ghostGroup.position.set(x, 0.03, z);
    ghostGroup.rotation.y = deg(ghostRot);
    ghostGroup.scale.setScalar(ghostScale);
  }
}
function updateGhostFromEvent(e) {
  if (tool !== 'place' || !currentObject) return;
  const g = groundHit(e); if (!g) return;
  if (!g.inside) { if (ghostGroup) ghostGroup.visible = false; return; }
  if (ghostGroup) ghostGroup.visible = true;
  ghostCell = { x: g.x, z: g.z };
  updateGhostPositionFromCell(g.x, g.z);
}

/* ---------- tool management ---------- */
function syncToolButtons() {
  const map = { select: 'toolSelect', wall: 'toolWall', floor: 'toolFloor', place: 'toolObject', eyedropper: 'toolEyedropper', hammer: 'toolHammer' };
  document.querySelectorAll('.toolbar .tool[data-tool]').forEach(b => b.classList.toggle('active', b.id === map[tool]));
  const labels = {
    select: 'Выбор · кликните объект или пустое место',
    wall: wallStart ? 'Стена · задайте длину или кликните конец' : 'Стена · кликните начало стены',
    floor: 'Пол · ' + currentFloor.name + ' · протяните мышь по площади пола',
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
  wallStart = null; wallExact = null; clearWallHelpers(); hideWallPanel();
  floorDraw = null; clearFloorPreview();
  if (floorHover) { scene.remove(floorHover); floorHover.geometry.dispose(); floorHover.material.dispose(); floorHover = null; }
  clearGhost();
  controls.enabled = (tool !== 'floor');
  if (tool === 'place' && currentObject) {
    buildGhostForCurrent();
    const c = ghostCell; if (ghostGroup) ghostGroup.visible = true;
    updateGhostPositionFromCell(c.x, c.z);
    updateGhostPreviewValidity(c.x, c.z);
  }
  if (tool === 'select') updateSelectionVisual();
  syncToolButtons();
  if (window.innerWidth <= 900) closeMobilePanels(false);
}
function updateGhostPreviewValidity(x, z) {
  if (!ghostGroup || !currentObject) return;
  ghostGroup.traverse(o => { if (o.isMesh && !o.userData.isBlob && o.material) o.material.color.set(currentObject.color); });
}

/* ---------- selection / inspector ---------- */
function clearSelection() {
  selectedId = null; selectedWallId = null; selectedFloorKey = null;
  updateSelectionVisual(); updateInspector(); syncInspectorButtons();
}
function selectObject(id) {
  selectedId = id || null; selectedWallId = null; selectedFloorKey = null;
  updateSelectionVisual(); updateInspector(); syncInspectorButtons();
}
function selectWall(id) {
  selectedId = null; selectedWallId = id || null; selectedFloorKey = null;
  updateSelectionVisual(); updateInspector(); syncInspectorButtons();
}
function selectFloor(key) {
  selectedId = null; selectedWallId = null; selectedFloorKey = key || null;
  updateSelectionVisual(); updateInspector(); syncInspectorButtons();
}
function updateInspector() {
  const obj = objectById(selectedId);
  const wall = state.walls.find(w => w.id === selectedWallId);
  const floor = selectedFloorKey ? state.floors.find(f => f.id === selectedFloorKey) : null;
  const floorItem = floor ? FLOOR_BY_ID[floor.mat] : null;
  inspectorSync = true;
  const show = (id, v) => { const el = $(id); if (el) el.hidden = !v; };
  if (!obj && !wall && !floor) {
    $('inspectorEmpty').hidden = false; $('inspectorBody').hidden = true;
    $('inspectorTitle').textContent = 'Объект';
    $('insDelete').textContent = 'Удалить объект'; show('insWallBlock', false);
    inspectorSync = false; return;
  }
  $('inspectorEmpty').hidden = true; $('inspectorBody').hidden = false;
  if (obj) {
    const meta = OBJECT_META[obj.kind] || { name: 'Объект' };
    $('inspectorTitle').textContent = meta.name;
    $('insKind').textContent = meta.name;
    $('insX').value = obj.x.toFixed(2); $('insZ').value = obj.z.toFixed(2);
    $('insRot').value = String(Math.round(((obj.rot % 360) + 360) % 360));
    $('insScale').value = obj.scale ?? 1;
    $('insScaleLabel').textContent = (obj.scale ?? 1).toFixed(1).replace('.', ',');
    $('insColor').value = obj.color; $('insColorText').textContent = String(obj.color).toUpperCase();
    show('insPosFields', true); show('insRotBlock', true); show('insScaleBlock', true); show('insColorBlock', true); show('insWallBlock', false);
    $('insDelete').textContent = 'Удалить объект';
    $('insNote').textContent = 'Перетаскивайте объект мышью или пальцем свободно. Колесо под предметом — поворот на любой угол, R — на 90°.';
  } else if (wall) {
    const wItem = CATALOG.find(x => x.cat === 'walls' && x.color === wall.color);
    const { len, angle } = wallLengthAngle(wall);
    $('inspectorTitle').textContent = 'Стена';
    $('insKind').textContent = 'Стена' + (wItem ? ' · ' + wItem.name : '');
    $('insColor').value = wall.color || '#eee9df'; $('insColorText').textContent = String(wall.color || '#eee9df').toUpperCase();
    $('insWallM').value = Math.floor(len + 1e-6);
    $('insWallCm').value = Math.min(99, Math.max(0, Math.round((len - Math.floor(len + 1e-6)) * 100)));
    $('insWallAngle').value = Math.round(angle);
    show('insPosFields', false); show('insRotBlock', false); show('insScaleBlock', false); show('insColorBlock', true); show('insWallBlock', true);
    $('insDelete').textContent = 'Удалить стену';
    $('insNote').textContent = 'Длина и угол стены задаются точно в метрах и сантиметрах — можно проверить масштаб 1:1.';
  } else {
    const w = Math.abs(floor.x2 - floor.x1), d = Math.abs(floor.z2 - floor.z1);
    $('inspectorTitle').textContent = 'Пол';
    $('insKind').textContent = floorItem ? `Пол · ${floorItem.name} · ${w.toFixed(2).replace('.', ',')}×${d.toFixed(2).replace('.', ',')} м` : 'Пол';
    show('insPosFields', false); show('insRotBlock', false); show('insScaleBlock', false); show('insColorBlock', false); show('insWallBlock', false);
    $('insDelete').textContent = 'Удалить пол';
    $('insNote').textContent = 'Пол — свободная прямоугольная зона без привязки к клеткам. Размер и материал указаны в типе.';
  }
  inspectorSync = false;
}
function updateInspectorObject(mutator, rec = true) {
  const obj = objectById(selectedId); if (!obj) return false;
  mutator(obj);
  const g = objectsGroup.children.find(c => c.userData.itemId === obj.id);
  if (g) {
    g.position.set(obj.x, 0, obj.z);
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
  let v = Number(String($('insX').value).replace(',', '.'));
  if (!isFinite(v)) { updateInspector(); return; }
  v = clamp(v, -HALF + 0.25, HALF - 0.25);
  updateInspectorObject(o => { o.x = v; }); updateInspector();
});
$('insZ').addEventListener('change', () => {
  if (inspectorSync) return;
  const obj = objectById(selectedId); if (!obj) return;
  let v = Number(String($('insZ').value).replace(',', '.'));
  if (!isFinite(v)) { updateInspector(); return; }
  v = clamp(v, -HALF + 0.25, HALF - 0.25);
  updateInspectorObject(o => { o.z = v; }); updateInspector();
});
$('insRot').addEventListener('change', () => { if (!inspectorSync) updateInspectorObject(o => { o.rot = ((Number(String($('insRot').value).replace(',', '.')) || 0) % 360 + 360) % 360; }); updateInspector(); });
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
function applyInspectorWallDims() {
  if (inspectorSync) return;
  const wall = state.walls.find(w => w.id === selectedWallId); if (!wall) return;
  const m = Number(String($('insWallM').value).replace(',', '.')) || 0;
  const cm = Number(String($('insWallCm').value).replace(',', '.')) || 0;
  const ang = Number(String($('insWallAngle').value).replace(',', '.')) || 0;
  const len = m + cm / 100;
  if (!(len > 0.05)) { updateInspector(); return; }
  const a = deg(ang);
  const nx = clamp(wall.x1 + Math.cos(a) * len, -HALF, HALF);
  const nz = clamp(wall.z1 + Math.sin(a) * len, -HALF, HALF);
  if (Math.hypot(nx - wall.x1, nz - wall.z1) < 0.05) { updateInspector(); return; }
  wall.x2 = nx; wall.z2 = nz;
  rebuildWalls(); updateSelectionVisual(); updateStats(); updateInspector(); record();
  showToast('Размер стены изменён');
}
['insWallM', 'insWallCm', 'insWallAngle'].forEach(id => $(id).addEventListener('change', applyInspectorWallDims));
$('insColor').addEventListener('input', () => {
  if (inspectorSync) return;
  const color = $('insColor').value;
  const obj = objectById(selectedId);
  if (obj) { obj.color = color; $('insColorText').textContent = color.toUpperCase(); rebuildObjects(); }
  else if (selectedWallId) {
    const wall = state.walls.find(w => w.id === selectedWallId);
    if (wall) { wall.color = color; $('insColorText').textContent = color.toUpperCase(); rebuildWalls(); updateSelectionVisual(); }
  }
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
  if (selectedId) {
    const obj = objectById(selectedId); if (!obj) return;
    state.objects = state.objects.filter(o => o.id !== selectedId);
    selectedId = null;
    rebuildObjects(); updateInspector();
  } else if (selectedWallId) {
    state.walls = state.walls.filter(w => w.id !== selectedWallId);
    selectedWallId = null;
    rebuildWalls(); updateInspector();
  } else if (selectedFloorKey) {
    state.floors = state.floors.filter(f => f.id !== selectedFloorKey); selectedFloorKey = null;
    rebuildFloors(); updateSelectionVisual(); updateInspector();
  } else return;
  record(); updateStats(); syncInspectorButtons(); showToast('Удалено');
}
function syncInspectorButtons() {
  const hasObj = !!objectById(selectedId);
  const hasWall = !!state.walls.find(w => w.id === selectedWallId);
  const hasFloor = !!(selectedFloorKey && state.floors.some(f => f.id === selectedFloorKey));
  $('insDelete').disabled = !(hasObj || hasWall || hasFloor);
  $('btnRotate').disabled = !hasObj && !(tool === 'place' && currentObject);
  $('btnColor').disabled = !hasObj && !hasWall && !(tool === 'place' && currentObject);
}

/* ---------- history ---------- */
function snapshot() {
  return JSON.stringify({ walls: state.walls, floors: state.floors, objects: state.objects, nextId: state.nextId });
}
function setStateFromData(data) {
  state.walls = Array.isArray(data.walls) ? data.walls : [];
  state.floors = Array.isArray(data.floors) ? data.floors : [];
  state.objects = (Array.isArray(data.objects) ? data.objects : []).map(o => {
    if (typeof o.x === 'number' && typeof o.z === 'number') return o;
    return { ...o, x: cellCenter(o.cx ?? 25), z: cellCenter(o.cz ?? 25) };
  });
  state.nextId = data.nextId || computeNextId();
}
function computeNextId() {
  let max = 0;
  state.walls.forEach(w => max = Math.max(max, w.id || 0));
  state.floors.forEach(f => max = Math.max(max, f.id || 0));
  state.objects.forEach(o => max = Math.max(max, o.id || 0));
  return max + 1;
}
function restoreSnapshot(snapStr) {
  restoring = true;
  try { setStateFromData(JSON.parse(snapStr)); } catch (e) { console.warn(e); }
  if (selectedId && !objectById(selectedId)) selectedId = null;
  if (selectedWallId && !state.walls.find(w => w.id === selectedWallId)) selectedWallId = null;
  if (selectedFloorKey && !state.floors.some(f => f.id === selectedFloorKey)) selectedFloorKey = null;
  rebuildAll(); updateInspector(); syncInspectorButtons(); syncToolButtons();
  if (ghostGroup) { buildGhostForCurrent(); updateGhostPositionFromCell(ghostCell.x, ghostCell.z); }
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
    selectedId = null; selectedWallId = null; selectedFloorKey = null;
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
      setStateFromData(data); selectedId = null; selectedWallId = null; selectedFloorKey = null;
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
  state.walls = []; state.floors = []; state.objects = []; state.nextId = 1;
  selectedId = null; selectedWallId = null; selectedFloorKey = null; wallStart = null; clearWallHelpers();
  rebuildAll(); record(); updateInspector();
  showToast('Участок очищен');
}

/* ---------- stats / toast ---------- */
function updateStats() {
  const floorArea = state.floors.reduce((s, f) => s + Math.max(0, Math.abs((f.x2 - f.x1) * (f.z2 - f.z1))), 0);
  const pl = (n, a, b, c) => { const m = Math.abs(n) % 100, k = m % 10; return n + ' ' + (m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c); };
  $('inspectorStats').textContent = `Участок ${GRID}×${GRID} · ${pl(state.walls.length, 'стена', 'стены', 'стен')} · пол ${floorArea.toFixed(1).replace('.', ',')} м² · ${pl(state.objects.length, 'объект', 'объекта', 'объектов')}`;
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
    const wall = state.walls.find(w => w.id === selectedWallId);
    if (obj) { $('globalColor').value = obj.color; $('globalColor').click(); }
    else if (wall) { $('globalColor').value = wall.color; $('globalColor').click(); }
    else if (tool === 'place' && currentObject) { $('globalColor').value = currentObject.color; $('globalColor').click(); }
    else showToast('Сначала выберите объект или стену', 'warn');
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
  } else if (selectedWallId) {
    const wall = state.walls.find(w => w.id === selectedWallId); if (!wall) return;
    wall.color = color; rebuildWalls(); updateSelectionVisual(); updateInspector();
  } else if (tool === 'place' && currentObject) {
    currentObject.color = color; buildGhostForCurrent(); updateGhostPositionFromCell(ghostCell.x, ghostCell.z);
  }
});
$('globalColor').addEventListener('change', () => { if (selectedId || selectedWallId || (tool === 'place' && currentObject)) record(); });

/* ---------- camera ---------- */
function resetCamera() {
  const mobile = window.innerWidth <= 900;
  camera.position.set(mobile ? 15 : 6.8, mobile ? 17 : 8.2, mobile ? 20 : 9.2);
  controls.target.set(0.5, 0.55, 0.5);
  controls.update();
}
function topView() {
  camera.position.set(0, 52, 0.01);
  controls.target.set(0, 0, 0);
  controls.update();
}

/* ---------- interactive rotation wheel ---------- */
let wheelDrag = null;
function projectToClient(x, y, z) {
  const v = new THREE.Vector3(x, y, z).project(camera);
  const r = renderer.domElement.getBoundingClientRect();
  return { x: r.left + (v.x * 0.5 + 0.5) * r.width, y: r.top + (-v.y * 0.5 + 0.5) * r.height };
}
function positionRotationWheel() {
  const el = $('rotWheel'); if (!el) return;
  const obj = objectById(selectedId);
  if (!obj) { el.hidden = true; return; }
  const ws = $('workspace').getBoundingClientRect();
  const p = projectToClient(obj.x, 0.02, obj.z);
  let left = p.x - ws.left;
  let top = p.y - ws.top + 24;
  left = clamp(left, 44, Math.max(44, ws.width - 44));
  top = clamp(top, 44, Math.max(44, ws.height - 104));
  el.style.left = left + 'px';
  el.style.top = top + 'px';
  el.hidden = false;
}
function applyObjectRotation(obj) {
  const g = objectsGroup.children.find(c => c.userData.itemId === obj.id);
  if (g) g.rotation.y = deg(obj.rot || 0);
  updateSelectionVisual(); updateInspector(); positionRotationWheel();
}
(function initRotWheel() {
  const el = $('rotWheel'); if (!el) return;
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    const obj = objectById(selectedId); if (!obj) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
    wheelDrag = { cx, cy, lastAngle: angle, changed: false };
    controls.enabled = false;
    try { el.setPointerCapture(e.pointerId); } catch (_) {}
  });
  el.addEventListener('pointermove', (e) => {
    if (!wheelDrag) return;
    e.preventDefault(); e.stopPropagation();
    const obj = objectById(selectedId); if (!obj) return;
    const angle = Math.atan2(e.clientY - wheelDrag.cy, e.clientX - wheelDrag.cx);
    let delta = (angle - wheelDrag.lastAngle) * 180 / Math.PI;
    while (delta > 180) delta -= 360; while (delta < -180) delta += 360;
    wheelDrag.lastAngle = angle;
    if (Math.abs(delta) < 0.001) return;
    wheelDrag.changed = true;
    obj.rot = ((obj.rot || 0) + delta + 360) % 360;
    applyObjectRotation(obj);
  });
  const finish = (e) => {
    if (!wheelDrag) return;
    const changed = wheelDrag.changed; wheelDrag = null; controls.enabled = (tool !== 'floor');
    try { el.releasePointerCapture(e.pointerId); } catch (_) {}
    if (changed) { record(); const o = objectById(selectedId); showToast('Поворот: ' + Math.round(o ? (o.rot || 0) : 0) + '°'); }
    positionRotationWheel();
  };
  el.addEventListener('pointerup', finish);
  el.addEventListener('pointercancel', finish);
})();

function deleteAtClient(e, allowStructure = true) {
  const hit = pickAny(e); if (!hit) return false;
  if (hit.type === 'object') {
    const idx = state.objects.findIndex(o => o.id === hit.id); if (idx < 0) return false;
    state.objects.splice(idx, 1);
    const grp = objectsGroup.children.find(c => c.userData.itemId === hit.id);
    if (grp) { objectsGroup.remove(grp); disposeGroup(grp); }
    if (selectedId === hit.id) { selectedId = null; updateInspector(); }
    hammerDeleted++; hammerChanged = true; updateSelectionVisual(); updateStats(); return true;
  }
  if (!allowStructure) return false;
  if (hit.type === 'wall') {
    const idx = state.walls.findIndex(w => w.id === hit.id); if (idx < 0) return false;
    state.walls.splice(idx, 1);
    if (selectedWallId === hit.id) { selectedWallId = null; updateInspector(); }
    rebuildWalls(); hammerDeleted++; hammerChanged = true; updateSelectionVisual(); updateStats(); return true;
  }
  if (hit.type === 'floor') {
    const idx = state.floors.findIndex(f => f.id === hit.id); if (idx < 0) return false;
    state.floors.splice(idx, 1);
    if (selectedFloorKey === hit.id) { selectedFloorKey = null; updateInspector(); }
    rebuildFloors(); hammerDeleted++; hammerChanged = true; updateSelectionVisual(); updateStats(); return true;
  }
  return false;
}

/* ---------- pointer interaction ---------- */
function isUiTarget(target) {
  return !!(target && target.closest && target.closest('.panel, .topbar, .bottombar, .mobile-tabs, .toast, .wall-panel, .rot-wheel, input, button, select'));
}
function onPointerDown(e) {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (isUiTarget(e.target)) return;
  pointerDown = { x: e.clientX, y: e.clientY, moved: false, pointerType: e.pointerType };
  if (tool === 'hammer') {
    controls.enabled = false; hammering = true; hammerDeleted = 0; hammerChanged = false;
    deleteAtClient(e, true);
    if (hammerDeleted) $('statusPill').innerHTML = 'Кувалда · удалено: ' + hammerDeleted;
    e.preventDefault();
    return;
  }
  if (tool === 'floor') {
    controls.enabled = false;
    const g = groundHit(e);
    if (g && g.inside) {
      const x = snapFree(g.x), z = snapFree(g.z);
      floorDraw = { x1: x, z1: z, x2: x, z2: z };
      updateFloorPreview();
    }
    e.preventDefault();
    return;
  }
  if (tool === 'select') {
    const hit = pickObject(e);
    if (hit) {
      selectObject(hit.id);
      const g = groundHit(e);
      const obj = objectById(hit.id);
      dragging = { id: hit.id, startX: obj.x, startZ: obj.z, grabX: g ? g.x : obj.x, grabZ: g ? g.z : obj.z, moved: false };
      controls.enabled = false;
    }
  }
  if (tool === 'place') { updateGhostFromEvent(e); }
  if (tool === 'wall') { if (wallStart) updateWallPreview(vertexHit(e)); }
}
function onPointerMove(e) {
  if (hammering) {
    if (deleteAtClient(e, false)) {
      if (pointerDown) pointerDown.moved = true;
      $('statusPill').innerHTML = 'Кувалда · удалено: ' + hammerDeleted;
    }
    return;
  }
  if (pointerDown) {
    if (Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y) > 7) pointerDown.moved = true;
  }
  if (floorDraw) {
    const g = groundHit(e); if (!g) return;
    floorDraw.x2 = clamp(snapFree(g.x), -HALF, HALF);
    floorDraw.z2 = clamp(snapFree(g.z), -HALF, HALF);
    if (pointerDown) pointerDown.moved = true;
    updateFloorPreview();
    return;
  }
  if (dragging) {
    if (!pointerDown || !pointerDown.moved) return;
    dragging.moved = true;
    const g = groundHit(e); if (!g) return;
    const obj = objectById(dragging.id); if (!obj) return;
    const x = boundObj(dragging.startX + (g.x - dragging.grabX));
    const z = boundObj(dragging.startZ + (g.z - dragging.grabZ));
    if (x === obj.x && z === obj.z) return;
    obj.x = x; obj.z = z;
    const grp = objectsGroup.children.find(c => c.userData.itemId === obj.id);
    if (grp) grp.position.set(x, 0, z);
    updateSelectionVisual(); updateInspector(); positionRotationWheel();
    return;
  }
  if (e.pointerType === 'mouse') {
    if (tool === 'place') updateGhostFromEvent(e);
    else if (tool === 'wall' && wallStart) {
      const v = vertexHit(e); wallLastPoint = v;
      if (!wallExact) updateWallPreview(v);
    }
  }
}
function onPointerUp(e) {
  if (hammering) {
    hammering = false; controls.enabled = (tool !== 'floor'); pointerDown = null;
    if (hammerChanged) { record(); updateStats(); syncInspectorButtons(); showToast('Удалено: ' + hammerDeleted); }
    syncToolButtons();
    return;
  }
  if (floorDraw) {
    const d = floorDraw; floorDraw = null; clearFloorPreview();
    controls.enabled = (tool !== 'floor'); pointerDown = null;
    const x1 = Math.min(d.x1, d.x2), x2 = Math.max(d.x1, d.x2);
    const z1 = Math.min(d.z1, d.z2), z2 = Math.max(d.z1, d.z2);
    const w = x2 - x1, dep = z2 - z1;
    if (w >= 0.1 && dep >= 0.1) {
      state.floors.push({ id: state.nextId++, x1, z1, x2, z2, mat: currentFloor.id });
      rebuildFloors(); record(); updateStats();
      showToast(`Пол добавлен: ${w.toFixed(2).replace('.', ',')} × ${dep.toFixed(2).replace('.', ',')} м`, 'ok');
    } else showToast('Протяните мышь, чтобы задать площадь пола', 'warn');
    syncToolButtons();
    return;
  }
  if (dragging) {
    const d = dragging; dragging = null; controls.enabled = (tool !== 'floor');
    if (d.moved) {
      record();
      const obj = objectById(d.id);
      if (obj) {
        if (overlapsAny(obj.x, obj.z, obj.kind, obj.scale ?? 1, obj.id)) showToast('Объекты пересекаются', 'warn');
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
      wallStart = { x: v.x, z: v.z }; wallExact = null; wallLastPoint = v;
      $('wallPanel').hidden = false; setWallPanelValues(0, 0);
      updateWallPreview(v); syncToolButtons();
      showToast('Начало стены: кликните конец или введите длину в панели');
      return;
    }
    const end = wallExact ? wallEndFromExact(wallStart) : constrainWallEnd(wallStart, v);
    finishWall(end);
    return;
  }
  if (tool === 'place') {
    const g = groundHit(e);
    if (!g || !g.inside) { showToast('Кликните внутри участка', 'warn'); return; }
    placeObjectAt(g.x, g.z);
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
      const f = state.floors.find(x => x.id === h.id);
      const fid = f ? f.mat : null;
      if (fid && FLOOR_BY_ID[fid]) { currentFloor = FLOOR_BY_ID[fid]; clearSelection(); setTool('floor'); showToast('Скопирован пол: ' + currentFloor.name); return; }
    }
    if (h && h.type === 'wall') {
      const w = state.walls.find(x => x.id === h.id);
      const wc = CATALOG.find(x => x.cat === 'walls' && x.color === w?.color);
      if (wc) { currentWall = wc; clearSelection(); setTool('wall'); showToast('Скопирована стена: ' + wc.name); return; }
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
      rebuildObjects(); updateSelectionVisual(); record(); updateStats(); updateInspector(); showToast('Объект удалён');
    } else if (hit.type === 'wall') {
      state.walls = state.walls.filter(w => w.id !== hit.id);
      if (selectedWallId === hit.id) selectedWallId = null;
      rebuildWalls(); updateSelectionVisual(); record(); updateStats(); updateInspector(); showToast('Стена удалена');
    } else if (hit.type === 'floor') {
      state.floors = state.floors.filter(f => f.id !== hit.id); if (selectedFloorKey === hit.id) selectedFloorKey = null;
      rebuildFloors(); updateSelectionVisual(); record(); updateStats(); updateInspector(); showToast('Пол удалён');
    }
    return;
  }
  if (tool === 'select') {
    const hit = pickAny(e);
    if (!hit) clearSelection();
    else if (hit.type === 'object') selectObject(hit.id);
    else if (hit.type === 'wall') selectWall(hit.id);
    else if (hit.type === 'floor') selectFloor(hit.id);
  }
}

renderer.domElement.addEventListener('pointerdown', onPointerDown, true);
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('pointerup', onPointerUp);
window.addEventListener('pointercancel', () => { pointerDown = null; dragging = null; floorDraw = null; clearFloorPreview(); hammering = false; controls.enabled = (tool !== 'floor'); });
renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

['buildWallM', 'buildWallCm', 'buildWallAngle'].forEach(id => {
  $(id).addEventListener('input', () => {
    if (!wallStart) return;
    wallExact = readBuildWallExact();
    drawWallGhost(wallEndFromExact(wallStart));
  });
  $(id).addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && wallStart) { e.preventDefault(); wallExact = readBuildWallExact(); finishWall(wallEndFromExact(wallStart)); }
  });
});
$('buildWallBtn').addEventListener('click', () => {
  if (!wallStart) return;
  wallExact = readBuildWallExact(); finishWall(wallEndFromExact(wallStart));
});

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
    if (wallStart) { wallStart = null; wallExact = null; clearWallHelpers(); hideWallPanel(); syncToolButtons(); showToast('Построение стены отменено'); return; }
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
  const walls = [], floors = [], objects = [];
  let id = 1;
  const wallColor = '#eee9df';
  const rect = [[-3, -3, 4, -3], [4, -3, 4, 4], [4, 4, -3, 4], [-3, 4, -3, -3]];
  rect.forEach(([x1, z1, x2, z2]) => walls.push({ id: id++, x1, z1, x2, z2, color: wallColor }));
  floors.push({ id: id++, x1: -3, z1: -3, x2: 4, z2: 4, mat: 'floor_oak' });
  const add = (kind, cx, cz, rot = 0, color = null, scale = 1) => objects.push({ id: id++, kind, x: cellCenter(cx), z: cellCenter(cz), rot, scale, color: color || OBJECT_META[kind].color });
  add('table_rect', 25, 24);
  add('chair', 25, 25, 180);
  add('chair_soft', 24, 23, 0);
  add('sofa2', 26, 27, 0);
  add('shelf', 23, 24, 0);
  add('lamp', 27, 23);
  add('rug_rect', 26, 25);
  add('vase', 24, 25);
  add('plant_fig', 27, 26);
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
  selectedId = null; selectedWallId = null; selectedFloorKey = null;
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
  positionRotationWheel();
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
  pickObject, pickAny, groundHit, vertexHit, renderCatalog, demoState, setStateFromData, buildObject,
  selectWall, selectFloor, clearSelection, updateInspector, syncInspectorButtons,
  get OBJECT_META() { return OBJECT_META; },
  get CATALOG() { return CATALOG; },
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
