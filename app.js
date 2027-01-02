import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ============================================================
   ПЛАНЕР 3Д — Build Mode / планировщик пространства
   ============================================================ */
const GRID = 50, HALF = 25, WALL_H = 2.5, WALL_T = 0.2;
const SLAB_T = 0.2, LEVEL_ELEV = WALL_H + SLAB_T, MAX_LEVEL = 1;
const STORAGE_KEY = 'um_build_mode_v6';

const OBJECT_META = {};
const CATALOG = [
  /* ----- готовые комнаты ----- */
  { id: 'house_48',  cat: 'rooms', kind: 'house_48',  roomKey: 'house_48',  group: 'Готовые дома', name: 'Дом 6×8 м · 48 м² · 1 этаж', color: '#cbb89d', radius: 4 },
  { id: 'house_72',  cat: 'rooms', kind: 'house_72',  roomKey: 'house_72',  group: 'Готовые дома', name: 'Дом 8×9 м · 72 м² · 1 этаж', color: '#cbb89d', radius: 4.5 },
  { id: 'house_117', cat: 'rooms', kind: 'house_117', roomKey: 'house_117', group: 'Готовые дома', name: 'Дом 9,5×12,3 м · 2 этажа · 234 м²', color: '#cbb89d', radius: 6 },
  { id: 'house_240', cat: 'rooms', kind: 'house_240', roomKey: 'house_240', group: 'Готовые дома', name: 'Дом 10×12 м · 2 этажа · 240 м²', color: '#cbb89d', radius: 6 },
  { id: 'house_336', cat: 'rooms', kind: 'house_336', roomKey: 'house_336', group: 'Готовые дома', name: 'Дом 12×14 м · 2 этажа · 336 м²', color: '#cbb89d', radius: 7 },

  /* ----- стены ----- */
  { id: 'wall_light',    cat: 'walls', kind: 'wall', group: 'Стены', name: 'Светлая стена',    color: '#eee9df' },
  { id: 'wall_white',    cat: 'walls', kind: 'wall', group: 'Стены', name: 'Белая стена',      color: '#ffffff' },
  { id: 'wall_ivory',    cat: 'walls', kind: 'wall', group: 'Стены', name: 'Слоновая кость',   color: '#e6dccb' },
  { id: 'wall_sand',     cat: 'walls', kind: 'wall', group: 'Стены', name: 'Песочная стена',   color: '#cfc2ad' },
  { id: 'wall_sage',     cat: 'walls', kind: 'wall', group: 'Стены', name: 'Шалфей',           color: '#a8b3a1' },
  { id: 'wall_bluegray', cat: 'walls', kind: 'wall', group: 'Стены', name: 'Серо-голубая',     color: '#8f9eab' },
  { id: 'wall_graphite', cat: 'walls', kind: 'wall', group: 'Стены', name: 'Графитовая стена', color: '#4b4d56' },
  { id: 'wall_red',      cat: 'walls', kind: 'wall', group: 'Стены', name: 'Красный акцент',   color: '#B08D4F' },
  { id: 'foundation_tape', cat: 'foundation', kind: 'foundation', group: 'Фундамент', name: 'Фундамент · плита по контуру', color: '#9aa0a6' },
  { id: 'terrace_wood_front',  cat: 'terrace', kind: 'terrace', group: 'Терраса · дерево', name: 'Терраса · доска · ступени спереди', color: '#b0895f', tmat: 'wood', tstairs: 'front', tw: 4, td: 2.4 },
  { id: 'terrace_wood_side',   cat: 'terrace', kind: 'terrace', group: 'Терраса · дерево', name: 'Терраса · доска · ступени сбоку', color: '#b0895f', tmat: 'wood', tstairs: 'side', tw: 4, td: 2.4 },
  { id: 'terrace_wood_both',   cat: 'terrace', kind: 'terrace', group: 'Терраса · дерево', name: 'Терраса · доска · ступени с двух сторон', color: '#b0895f', tmat: 'wood', tstairs: 'both', tw: 4, td: 2.4 },
  { id: 'terrace_tile_front',  cat: 'terrace', kind: 'terrace', group: 'Терраса · плитка', name: 'Терраса · плитка · ступени спереди', color: '#b9b2a6', tmat: 'tile', tstairs: 'front', tw: 4, td: 2.4 },
  { id: 'terrace_tile_side',   cat: 'terrace', kind: 'terrace', group: 'Терраса · плитка', name: 'Терраса · плитка · ступени сбоку', color: '#b9b2a6', tmat: 'tile', tstairs: 'side', tw: 4, td: 2.4 },
  { id: 'terrace_tile_both',   cat: 'terrace', kind: 'terrace', group: 'Терраса · плитка', name: 'Терраса · плитка · ступени с двух сторон', color: '#b9b2a6', tmat: 'tile', tstairs: 'both', tw: 4, td: 2.4 },
  { id: 'terrace_conc_front',  cat: 'terrace', kind: 'terrace', group: 'Терраса · бетон', name: 'Терраса · бетон · ступени спереди', color: '#a7abad', tmat: 'concrete', tstairs: 'front', tw: 4, td: 2.4 },
  { id: 'terrace_conc_side',   cat: 'terrace', kind: 'terrace', group: 'Терраса · бетон', name: 'Терраса · бетон · ступени сбоку', color: '#a7abad', tmat: 'concrete', tstairs: 'side', tw: 4, td: 2.4 },
  { id: 'terrace_conc_both',   cat: 'terrace', kind: 'terrace', group: 'Терраса · бетон', name: 'Терраса · бетон · ступени с двух сторон', color: '#a7abad', tmat: 'concrete', tstairs: 'both', tw: 4, td: 2.4 },

  /* ----- обои и плитка на стены ----- */
  { id: 'wall_wp_stripe', cat: 'walls', kind: 'wall', group: 'Обои', name: 'Обои · вертикальная полоса', color: '#d9cfc0', finish: 'wp_stripe' },
  { id: 'wall_wp_damask', cat: 'walls', kind: 'wall', group: 'Обои', name: 'Обои · дамасский узор', color: '#cbb89d', finish: 'wp_damask' },
  { id: 'wall_wp_geo',    cat: 'walls', kind: 'wall', group: 'Обои', name: 'Обои · геометрия', color: '#b7c0ba', finish: 'wp_geo' },
  { id: 'wall_wp_loft',   cat: 'walls', kind: 'wall', group: 'Обои', name: 'Обои · лофт-штукатурка', color: '#bdb5a8', finish: 'wp_loft' },
  { id: 'wall_wp_linen',  cat: 'walls', kind: 'wall', group: 'Обои', name: 'Обои · льняная ткань', color: '#d7cbbb', finish: 'wp_linen' },
  { id: 'wall_wp_floral', cat: 'walls', kind: 'wall', group: 'Обои', name: 'Обои · растительный орнамент', color: '#d2c6b2', finish: 'wp_floral' },
  { id: 'wall_tile_subway',  cat: 'walls', kind: 'wall', group: 'Плитка', name: 'Плитка · кабанчик белый', color: '#f1efe9', finish: 'tile_subway' },
  { id: 'wall_tile_kitchen', cat: 'walls', kind: 'wall', group: 'Плитка', name: 'Плитка · квадратная серая', color: '#d7dcdb', finish: 'tile_square' },
  { id: 'wall_tile_marble',  cat: 'walls', kind: 'wall', group: 'Плитка', name: 'Плитка · мрамор', color: '#e7e5df', finish: 'tile_marble' },
  { id: 'wall_tile_mosaic',  cat: 'walls', kind: 'wall', group: 'Плитка', name: 'Плитка · мозаика', color: '#aebfc2', finish: 'tile_mosaic' },
  { id: 'wall_tile_wood',    cat: 'walls', kind: 'wall', group: 'Плитка', name: 'Плитка · под дерево', color: '#a98460', finish: 'tile_wood' },
  { id: 'wall_tile_brick',   cat: 'walls', kind: 'wall', group: 'Плитка', name: 'Клинкерная плитка под кирпич', color: '#b86a52', finish: 'tile_brick' },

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

  /* ----- новые полы: ламинат, плитка, мрамор, паркет, ковролин ----- */
  { id: 'floor_tile_white',   cat: 'floors', kind: 'floor', group: 'Полы · плитка', name: 'Плитка белая матовая', color: '#eae7e0', roughness: 0.48, pattern: 'tile' },
  { id: 'floor_tile_beige',   cat: 'floors', kind: 'floor', group: 'Полы · плитка', name: 'Плитка бежевая', color: '#d8cdbb', roughness: 0.5, pattern: 'tile' },
  { id: 'floor_tile_charcoal',cat: 'floors', kind: 'floor', group: 'Полы · плитка', name: 'Плитка графит', color: '#4b4f54', roughness: 0.44, pattern: 'tile' },
  { id: 'floor_checker',      cat: 'floors', kind: 'floor', group: 'Полы · плитка', name: 'Шахматная плитка', color: '#d8d3c7', roughness: 0.46, pattern: 'checker' },
  { id: 'floor_marble',       cat: 'floors', kind: 'floor', group: 'Полы · камень', name: 'Мрамор светлый', color: '#e9e6df', roughness: 0.28, pattern: 'marble' },
  { id: 'floor_marble_dark',  cat: 'floors', kind: 'floor', group: 'Полы · камень', name: 'Мрамор тёмный', color: '#3f4448', roughness: 0.26, pattern: 'marble' },
  { id: 'floor_terrazzo',     cat: 'floors', kind: 'floor', group: 'Полы · камень', name: 'Терраццо', color: '#d6cfc2', roughness: 0.52, pattern: 'terrazzo' },
  { id: 'floor_stone_tile',   cat: 'floors', kind: 'floor', group: 'Полы · камень', name: 'Каменная плитка', color: '#8f8c85', roughness: 0.7, pattern: 'stone' },
  { id: 'floor_lam_light',    cat: 'floors', kind: 'floor', group: 'Полы · ламинат', name: 'Ламинат светлый дуб', color: '#d8c19c', roughness: 0.56, pattern: 'planks' },
  { id: 'floor_lam_gray',     cat: 'floors', kind: 'floor', group: 'Полы · ламинат', name: 'Ламинат серый', color: '#a8a39a', roughness: 0.58, pattern: 'planks' },
  { id: 'floor_lam_white',    cat: 'floors', kind: 'floor', group: 'Полы · ламинат', name: 'Ламинат белый', color: '#e5e0d5', roughness: 0.55, pattern: 'planks' },
  { id: 'floor_herring_oak',  cat: 'floors', kind: 'floor', group: 'Полы · паркет', name: 'Паркет ёлочка дуб', color: '#c39a6b', roughness: 0.52, pattern: 'herringbone' },
  { id: 'floor_herring_dark', cat: 'floors', kind: 'floor', group: 'Полы · паркет', name: 'Паркет ёлочка орех', color: '#755238', roughness: 0.5, pattern: 'herringbone' },
  { id: 'floor_vinyl_gray',   cat: 'floors', kind: 'floor', group: 'Полы · винил', name: 'Винил серый бетон', color: '#929496', roughness: 0.62, pattern: 'stone' },
  { id: 'floor_carpet_gray',  cat: 'floors', kind: 'floor', group: 'Полы · ковролин', name: 'Ковролин серый', color: '#8e9296', roughness: 1.0, pattern: 'carpet' },
  { id: 'floor_carpet_blue',  cat: 'floors', kind: 'floor', group: 'Полы · ковролин', name: 'Ковролин синий', color: '#566b83', roughness: 1.0, pattern: 'carpet' },
  { id: 'floor_carpet_beige', cat: 'floors', kind: 'floor', group: 'Полы · ковролин', name: 'Ковролин бежевый', color: '#b3a28c', roughness: 1.0, pattern: 'carpet' },

  /* ----- двери ----- */
  { id: 'door_office',  cat: 'doors', kind: 'door', group: 'Двери', name: 'Дверь офисная стеклянная', style: 'office_glass', color: '#2b2d31', width: 0.9, height: 2.1, sill: 0, radius: 0.4 },
  { id: 'door_glass',   cat: 'doors', kind: 'door', group: 'Двери', name: 'Дверь полностью стеклянная', style: 'glass', color: '#aeb7bd', width: 0.9, height: 2.2, sill: 0, radius: 0.4 },
  { id: 'door_solid',   cat: 'doors', kind: 'door', group: 'Двери', name: 'Дверь цельная', style: 'solid', color: '#8a6a47', width: 0.9, height: 2.1, sill: 0, radius: 0.4 },
  { id: 'door_full',    cat: 'doors', kind: 'door', group: 'Двери', name: 'Дверь от пола до потолка', style: 'full_glass', color: '#2b2d31', width: 1.0, height: 2.5, sill: 0, radius: 0.4 },
  { id: 'door_double',  cat: 'doors', kind: 'door', group: 'Двери', name: 'Дверь двустворчатая', style: 'double', color: '#9b7a55', width: 1.6, height: 2.2, sill: 0, radius: 0.5 },
  { id: 'door_sliding', cat: 'doors', kind: 'door', group: 'Двери', name: 'Дверь раздвижная', style: 'sliding', color: '#5b6066', width: 1.4, height: 2.2, sill: 0, radius: 0.5 },
  { id: 'door_loft',    cat: 'doors', kind: 'door', group: 'Двери', name: 'Дверь лофт', style: 'loft', color: '#6b4f36', width: 1.0, height: 2.2, sill: 0, radius: 0.4 },
  { id: 'door_metal',   cat: 'doors', kind: 'door', group: 'Двери', name: 'Дверь металл + стекло', style: 'metal_glass', color: '#3c4045', width: 1.0, height: 2.2, sill: 0, radius: 0.4 },

  /* ----- окна ----- */
  { id: 'window_office',    cat: 'windows', kind: 'window', group: 'Окна', name: 'Окно офисное', style: 'office', color: '#f2f0ea', width: 1.4, height: 1.3, sill: 0.9, radius: 0.4 },
  { id: 'window_panoramic', cat: 'windows', kind: 'window', group: 'Окна', name: 'Окно панорамное', style: 'panoramic', color: '#34383d', width: 2.4, height: 1.5, sill: 0.85, radius: 0.4 },
  { id: 'window_full',      cat: 'windows', kind: 'window', group: 'Окна', name: 'Окно от пола до потолка', style: 'full', color: '#34383d', width: 1.2, height: 2.5, sill: 0, radius: 0.4 },
  { id: 'window_wide',      cat: 'windows', kind: 'window', group: 'Окна', name: 'Окно широкое', style: 'wide', color: '#f2f0ea', width: 2.0, height: 1.5, sill: 0.8, radius: 0.4 },
  { id: 'window_strip',     cat: 'windows', kind: 'window', group: 'Окна', name: 'Окно ленточное', style: 'strip', color: '#f2f0ea', width: 3.0, height: 0.8, sill: 1.2, radius: 0.4 },
  { id: 'window_narrow',    cat: 'windows', kind: 'window', group: 'Окна', name: 'Окно узкое', style: 'narrow', color: '#f2f0ea', width: 0.6, height: 1.4, sill: 0.9, radius: 0.4 },
  { id: 'window_round',     cat: 'windows', kind: 'window', group: 'Окна', name: 'Окно круглое', style: 'round', color: '#34383d', width: 1.1, height: 1.1, sill: 1.0, radius: 0.4 },
  { id: 'window_sliding',   cat: 'windows', kind: 'window', group: 'Окна', name: 'Окно раздвижное', style: 'sliding', color: '#34383d', width: 1.8, height: 1.4, sill: 0.9, radius: 0.4 },
  { id: 'window_vitrage',   cat: 'windows', kind: 'window', group: 'Окна', name: 'Окно-витраж', style: 'vitrage', color: '#2b2d31', width: 2.6, height: 2.0, sill: 0.4, radius: 0.4 },

  /* ----- столы: 10 форм ----- */
  { id: 'table_rect',       cat: 'tables', kind: 'table_rect',       group: 'Столы', name: 'Стол прямоугольный', color: '#8b6a45', baseW: 1.3, baseL: 0.75, radius: 0.72 },
  { id: 'table_square',     cat: 'tables', kind: 'table_square',     group: 'Столы', name: 'Стол квадратный',    color: '#9a7a54', baseW: 0.95, baseL: 0.95, radius: 0.55 },
  { id: 'table_round',      cat: 'tables', kind: 'table_round',      group: 'Столы', name: 'Стол круглый',       color: '#8b6a45', baseW: 1.36, baseL: 1.36, radius: 0.68 },
  { id: 'table_oval',       cat: 'tables', kind: 'table_oval',       group: 'Столы', name: 'Стол овальный',      color: '#a58a68', baseW: 1.44, baseL: 0.92, radius: 0.68 },
  { id: 'table_corner_l',   cat: 'tables', kind: 'table_corner_l',   group: 'Столы', name: 'Стол угловой левый', color: '#7f6244', baseW: 1.7, baseL: 1.78, radius: 0.95 },
  { id: 'table_corner_r',   cat: 'tables', kind: 'table_corner_r',   group: 'Столы', name: 'Стол угловой правый',color: '#7f6244', baseW: 1.7, baseL: 1.78, radius: 0.95 },
  { id: 'table_bar',        cat: 'tables', kind: 'table_bar',        group: 'Столы', name: 'Стол барный',        color: '#6d5640', baseW: 0.95, baseL: 0.5, radius: 0.52 },
  { id: 'table_coffee',     cat: 'tables', kind: 'table_coffee',     group: 'Столы', name: 'Стол журнальный',    color: '#9c7d59', baseW: 1.0, baseL: 0.58, radius: 0.58 },
  { id: 'table_conference', cat: 'tables', kind: 'table_conference', group: 'Столы', name: 'Стол конференц',     color: '#775b3e', baseW: 2.0, baseL: 0.9, radius: 1.05 },
  { id: 'table_semi',       cat: 'tables', kind: 'table_semi',       group: 'Столы', name: 'Стол-консоль',       color: '#a3835e', baseW: 1.44, baseL: 0.72, radius: 0.62 },
  { id: 'table_director_long', cat: 'tables', kind: 'table_director_long', group: 'Столы', name: 'Стол руководителя длинный', color: '#6d5038', baseW: 2.4, baseL: 1.0, radius: 1.35 },
  { id: 'table_staff',         cat: 'tables', kind: 'table_staff',         group: 'Столы', name: 'Стол сотрудника прямоугольный', color: '#8a6a47', baseW: 1.4, baseL: 0.7, radius: 0.82 },
  { id: 'table_regular',       cat: 'tables', kind: 'table_regular',       group: 'Столы', name: 'Стол прямоугольный обычный', color: '#9a7a54', baseW: 1.2, baseL: 0.7, radius: 0.72 },
  { id: 'table_semi_office',   cat: 'tables', kind: 'table_semi_office',   group: 'Столы', name: 'Стол полукруглый офисный', color: '#8b6a45', baseW: 1.7, baseL: 0.85, radius: 0.98 },

  /* ----- стулья и мягкая мебель ----- */
  { id: 'chair',       cat: 'chairs', kind: 'chair',       group: 'Стулья', name: 'Стул прямой',       color: '#b5a58f', radius: 0.36 },
  { id: 'stool_round', cat: 'chairs', kind: 'stool_round', group: 'Стулья', name: 'Стул круглый',      color: '#c2b39d', radius: 0.30 },
  { id: 'bar_stool',   cat: 'chairs', kind: 'bar_stool',   group: 'Стулья', name: 'Барный стул',       color: '#8f7a63', radius: 0.32 },
  { id: 'armchair',    cat: 'chairs', kind: 'armchair',    group: 'Кресла', name: 'Кресло мягкое',     color: '#7b7f86', radius: 0.56, footW: 0.86, footL: 0.78 },
  { id: 'lounge',      cat: 'chairs', kind: 'lounge',      group: 'Кресла', name: 'Кресло-лаунж',      color: '#a58f78', radius: 0.62, footW: 0.9, footL: 0.82 },
  { id: 'bench',       cat: 'chairs', kind: 'bench',       group: 'Стулья', name: 'Скамья',            color: '#b08d67', radius: 0.68, footW: 1.4, footL: 0.42 },
  { id: 'chair_soft',  cat: 'chairs', kind: 'chair_soft',  group: 'Стулья', name: 'Стул мягкий',       color: '#8d6f63', radius: 0.38 },
  { id: 'chair_arm',   cat: 'chairs', kind: 'chair_arm',   group: 'Стулья', name: 'Стул с подлокотниками', color: '#7c6b5a', radius: 0.44, footW: 0.66, footL: 0.78 },
  { id: 'stool_square',cat: 'chairs', kind: 'stool_square',group: 'Стулья', name: 'Табурет квадратный',color: '#a58c70', radius: 0.30 },
  { id: 'chair_director', cat: 'chairs', kind: 'chair_director', group: 'Офисные кресла', name: 'Кресло руководителя', color: '#3d2f28', radius: 0.55 },
  { id: 'chair_office',   cat: 'chairs', kind: 'chair_office',   group: 'Офисные кресла', name: 'Кресло сотрудника', color: '#484b50', radius: 0.50 },
  { id: 'chair_ergo',     cat: 'chairs', kind: 'chair_ergo',     group: 'Офисные кресла', name: 'Кресло эргономичное', color: '#35383d', radius: 0.52 },
  { id: 'chair_operator', cat: 'chairs', kind: 'chair_operator', group: 'Офисные кресла', name: 'Кресло оператора', color: '#585d63', radius: 0.50 },
  { id: 'chair_visitor',  cat: 'chairs', kind: 'chair_visitor',  group: 'Офисные кресла', name: 'Кресло посетителя', color: '#7c6a58', radius: 0.46 },
  { id: 'pouf',        cat: 'chairs', kind: 'pouf',        group: 'Пуфы',   name: 'Пуф',               color: '#8a6f5c', radius: 0.32 },

  { id: 'sofa2',  cat: 'soft', kind: 'sofa2',  group: 'Диваны', name: 'Диван 2-местный', color: '#7d838a', radius: 0.86, footW: 1.45, footL: 0.82 },
  { id: 'sofa3',  cat: 'soft', kind: 'sofa3',  group: 'Диваны', name: 'Диван 3-местный', color: '#6f7580', radius: 1.16, footW: 2.05, footL: 0.82 },
  { id: 'sofa_l',   cat: 'soft', kind: 'sofa_l',   group: 'Диваны', name: 'Диван угловой',   color: '#8b8175', radius: 1.12, footW: 1.75, footL: 2.02 },
  { id: 'sofa_bed', cat: 'soft', kind: 'sofa_bed', group: 'Диваны', name: 'Диван-кровать',   color: '#77706b', radius: 1.05, footW: 1.8, footL: 0.82 },

  { id: 'bed_single', cat: 'soft', kind: 'bed_single', group: 'Кровати', name: 'Кровать односпальная', color: '#c2b6a4', radius: 0.65 },
  { id: 'bed_double', cat: 'soft', kind: 'bed_double', group: 'Кровати', name: 'Кровать двуспальная',  color: '#b8a78f', radius: 0.96 },
  { id: 'bed_king',   cat: 'soft', kind: 'bed_king',   group: 'Кровати', name: 'Кровать king-size',    color: '#a99880', radius: 1.14 },
  { id: 'bed_round',  cat: 'soft', kind: 'bed_round',  group: 'Кровати', name: 'Кровать круглая',      color: '#b7a48e', radius: 1.0 },
  { id: 'bed_bunk',   cat: 'soft', kind: 'bed_bunk',   group: 'Кровати', name: 'Кровать двухъярусная', color: '#8d7a64', radius: 0.76 },
  { id: 'daybed',     cat: 'soft', kind: 'daybed',     group: 'Кровати', name: 'Кушетка',              color: '#90958f', radius: 0.76 },
  { id: 'bed_double_soft', cat: 'soft', kind: 'bed_double_soft', group: 'Кровати', name: 'Кровать двуспальная мягкая', color: '#9d8f83', baseW: 1.62, baseL: 2.08, radius: 0.96 },
  { id: 'bed_double_wood', cat: 'soft', kind: 'bed_double_wood', group: 'Кровати', name: 'Кровать двуспальная деревянная', color: '#9a7a55', baseW: 1.62, baseL: 2.08, radius: 0.96 },
  { id: 'bed_double_drawers', cat: 'soft', kind: 'bed_double_drawers', group: 'Кровати', name: 'Кровать с ящиками', color: '#8b8178', baseW: 1.62, baseL: 2.1, baseH: 0.92, radius: 0.96 },
  { id: 'bed_canopy', cat: 'soft', kind: 'bed_canopy', group: 'Кровати', name: 'Кровать с балдахином', color: '#b8aa96', baseW: 1.6, baseL: 2.08, radius: 0.96 },
  { id: 'bed_single_teen', cat: 'soft', kind: 'bed_single_teen', group: 'Кровати', name: 'Кровать односпальная с изголовьем', color: '#7f8c9a', baseW: 1.0, baseL: 2.0, radius: 0.64 },

  /* ----- хранение ----- */
  { id: 'wardrobe',      cat: 'storage', kind: 'wardrobe',      group: 'Хранение', name: 'Шкаф',              color: '#8a7763', radius: 0.56, baseW: 1.02, baseL: 0.54, baseH: 2.08 },
  { id: 'wardrobe_wide', cat: 'storage', kind: 'wardrobe_wide', group: 'Хранение', name: 'Шкаф широкий',      color: '#9b8770', radius: 0.92, baseW: 1.75, baseL: 0.54, baseH: 2.08 },
  { id: 'dresser',       cat: 'storage', kind: 'dresser',       group: 'Хранение', name: 'Комод',             color: '#9c8267', radius: 0.66, baseW: 1.2, baseL: 0.5, baseH: 0.85 },
  { id: 'shelf',         cat: 'storage', kind: 'shelf',         group: 'Хранение', name: 'Стеллаж',           color: '#7a604a', radius: 0.52, baseW: 1.0, baseL: 0.34, baseH: 1.84 },
  { id: 'bookshelf',     cat: 'storage', kind: 'bookshelf',     group: 'Хранение', name: 'Библиотека',        color: '#6f5945', radius: 0.78, baseW: 1.45, baseL: 0.34, baseH: 1.84 },
  { id: 'cabinet',       cat: 'storage', kind: 'cabinet',       group: 'Хранение', name: 'Тумба с дверцами',  color: '#a08a70', radius: 0.60, baseW: 1.1, baseL: 0.45, baseH: 0.95 },
  { id: 'sideboard',     cat: 'storage', kind: 'sideboard',     group: 'Хранение', name: 'Сервант',           color: '#84705a', radius: 0.84, baseW: 1.6, baseL: 0.45, baseH: 0.72 },
  { id: 'tv_stand',      cat: 'storage', kind: 'tv_stand',      group: 'Хранение', name: 'ТВ-тумба',          color: '#5e554b', radius: 0.80, baseW: 1.5, baseL: 0.4, baseH: 0.46 },
  { id: 'rack',          cat: 'storage', kind: 'rack',          group: 'Хранение', name: 'Вешалка',           color: '#6e5a46', radius: 0.26, baseW: 0.5, baseL: 0.56, baseH: 1.78 },
  { id: 'chest',         cat: 'storage', kind: 'chest',         group: 'Хранение', name: 'Сундук',            color: '#7f6043', radius: 0.56, baseW: 1.04, baseL: 0.54, baseH: 0.58 },

  /* ----- витрины и стеллажи ----- */
  { id: 'vitrine_tall',    cat: 'storage', kind: 'vitrine_tall',    group: 'Витрины', name: 'Витрина высокая',    color: '#7a6a56', radius: 0.58, baseW: 0.92, baseL: 0.52, baseH: 2.06 },
  { id: 'vitrine_wide',    cat: 'storage', kind: 'vitrine_wide',    group: 'Витрины', name: 'Витрина широкая',    color: '#8d7b64', radius: 0.95, baseW: 1.72, baseL: 0.52, baseH: 2.06 },
  { id: 'vitrine_counter', cat: 'storage', kind: 'vitrine_counter', group: 'Витрины', name: 'Витрина-прилавок',   color: '#6d5d4a', radius: 0.78, baseW: 1.51, baseL: 0.73, baseH: 1.56 },
  { id: 'vitrine_round',   cat: 'storage', kind: 'vitrine_round',   group: 'Витрины', name: 'Витрина круглая',    color: '#8a7660', radius: 0.55, baseW: 0.94, baseL: 0.94, baseH: 1.9 },
  { id: 'vitrine_corner',  cat: 'storage', kind: 'vitrine_corner',  group: 'Витрины', name: 'Витрина угловая',    color: '#77654f', radius: 0.72, baseW: 1.25, baseL: 0.52, baseH: 2.06 },
  { id: 'shelf_tall',      cat: 'storage', kind: 'shelf_tall',      group: 'Стеллажи', name: 'Стеллаж высокий',   color: '#7a604a', radius: 0.52, baseW: 0.9, baseL: 0.38, baseH: 2.18 },
  { id: 'shelf_low',       cat: 'storage', kind: 'shelf_low',       group: 'Стеллажи', name: 'Стеллаж низкий',    color: '#9b8268', radius: 0.55, baseW: 0.9, baseL: 0.38, baseH: 0.85 },
  { id: 'shelf_open',      cat: 'storage', kind: 'shelf_open',      group: 'Стеллажи', name: 'Стеллаж открытый',  color: '#6f5945', radius: 0.86, baseW: 1.75, baseL: 0.38, baseH: 1.88 },
  { id: 'shelf_glass',     cat: 'storage', kind: 'shelf_glass',     group: 'Стеллажи', name: 'Стеллаж со стеклом',color: '#5f646a', radius: 0.8, baseW: 1.2, baseL: 0.38, baseH: 1.88 },
  { id: 'shelf_corner',    cat: 'storage', kind: 'shelf_corner',    group: 'Стеллажи', name: 'Стеллаж угловой',   color: '#846b51', radius: 0.85, baseW: 1.45, baseL: 1.45, baseH: 1.88 },

  /* ----- транспорт ----- */
  { id: 'moto_classic',      cat: 'transport', kind: 'moto_classic',      group: 'Мотоциклы',    name: 'Мотоцикл классик',      color: '#7a2f2a', baseW: 0.82, baseL: 2.15, radius: 1.05 },
  { id: 'moto_sport',        cat: 'transport', kind: 'moto_sport',        group: 'Мотоциклы',    name: 'Мотоцикл спорт',        color: '#2c5d8f', baseW: 0.78, baseL: 2.05, radius: 1.0 },
  { id: 'moto_cruiser',      cat: 'transport', kind: 'moto_cruiser',      group: 'Мотоциклы',    name: 'Мотоцикл круизер',      color: '#2d2f33', baseW: 0.88, baseL: 2.45, radius: 1.2 },
  { id: 'atv',               cat: 'transport', kind: 'atv',               group: 'Квадроциклы',  name: 'Квадроцикл',            color: '#3f6b46', baseW: 1.22, baseL: 2.05, radius: 1.05 },
  { id: 'atv_sport',         cat: 'transport', kind: 'atv_sport',         group: 'Квадроциклы',  name: 'Квадроцикл спортивный', color: '#b6552a', baseW: 1.32, baseL: 1.95, radius: 1.0 },
  { id: 'snowmobile',        cat: 'transport', kind: 'snowmobile',        group: 'Снегоходы',    name: 'Снегоход',              color: '#b32d2d', baseW: 1.24, baseL: 2.95, radius: 1.45 },
  { id: 'snowmobile_touring',cat: 'transport', kind: 'snowmobile_touring',group: 'Снегоходы',    name: 'Снегоход туристический',color: '#3f5f86', baseW: 1.3,  baseL: 3.1,  radius: 1.5 },
  { id: 'buggy',             cat: 'transport', kind: 'buggy',             group: 'Багги',        name: 'Багги',                 color: '#d18a2a', baseW: 1.62, baseL: 2.85, radius: 1.45 },
  { id: 'buggy_sport',       cat: 'transport', kind: 'buggy_sport',       group: 'Багги',        name: 'Багги спортивный',      color: '#3a3d42', baseW: 1.72, baseL: 3.0,  radius: 1.5 },

  /* ----- оргтехника ----- */
  { id: 'printer_office', cat: 'equipment', kind: 'printer_office', group: 'Оргтехника', name: 'МФУ офисный принтер', color: '#d9d6cf', radius: 0.42, elev: true },
  { id: 'system_unit',    cat: 'equipment', kind: 'system_unit',    group: 'Оргтехника', name: 'Системный блок ПК', color: '#25272b', radius: 0.32, elev: true },
  { id: 'monitor_22',     cat: 'equipment', kind: 'monitor_22',     group: 'Мониторы', name: 'Монитор 22" офисный',        color: '#25272b', radius: 0.30, elev: true },
  { id: 'monitor_24',     cat: 'equipment', kind: 'monitor_24',     group: 'Мониторы', name: 'Монитор 24" офисный',        color: '#25272b', radius: 0.32, elev: true },
  { id: 'monitor_24_vertical', cat: 'equipment', kind: 'monitor_24_vertical', group: 'Мониторы', name: 'Монитор 24" вертикальный', color: '#25272b', radius: 0.30, elev: true },
  { id: 'monitor_27',     cat: 'equipment', kind: 'monitor_27',     group: 'Мониторы', name: 'Монитор 27" офисный',        color: '#25272b', radius: 0.35, elev: true },
  { id: 'monitor_27_curve', cat: 'equipment', kind: 'monitor_27_curve', group: 'Мониторы', name: 'Монитор 27" изогнутый',   color: '#25272b', radius: 0.36, elev: true },
  { id: 'monitor_29_uw',  cat: 'equipment', kind: 'monitor_29_uw',  group: 'Мониторы', name: 'Монитор 29" ультраширокий', color: '#25272b', radius: 0.40, elev: true },
  { id: 'monitor_32',     cat: 'equipment', kind: 'monitor_32',     group: 'Мониторы', name: 'Монитор 32" 4K',             color: '#25272b', radius: 0.39, elev: true },
  { id: 'monitor_34_uw',  cat: 'equipment', kind: 'monitor_34_uw',  group: 'Мониторы', name: 'Монитор 34" ультраширокий изогнутый', color: '#25272b', radius: 0.45, elev: true },
  { id: 'monitor_38_curve', cat: 'equipment', kind: 'monitor_38_curve', group: 'Мониторы', name: 'Монитор 38" изогнутый', color: '#25272b', radius: 0.48, elev: true },
  { id: 'monitor_49_curve', cat: 'equipment', kind: 'monitor_49_curve', group: 'Мониторы', name: 'Монитор 49" полукруглый изогнутый', color: '#25272b', radius: 0.62, elev: true },

  /* ----- декор ----- */
  { id: 'rug_rect',    cat: 'decor', kind: 'rug_rect',    group: 'Декор', name: 'Ковёр прямоугольный', color: '#8b4038', radius: 0.30 },
  { id: 'rug_round',   cat: 'decor', kind: 'rug_round',   group: 'Декор', name: 'Ковёр круглый',       color: '#8a6d55', radius: 0.30 },
  { id: 'plant_fig',   cat: 'decor', kind: 'plant_fig',   group: 'Растения', name: 'Фикус',            color: '#3f7a4b', radius: 0.38 },
  { id: 'plant_slim',  cat: 'decor', kind: 'plant_slim',  group: 'Растения', name: 'Высокое растение', color: '#4f8557', radius: 0.30 },
  { id: 'tree',        cat: 'decor', kind: 'tree',        group: 'Растения', name: 'Дерево',           color: '#3f7a4b', radius: 0.44 },
  { id: 'bush',        cat: 'decor', kind: 'bush',        group: 'Растения', name: 'Куст',             color: '#4f8a54', radius: 0.34 },
  { id: 'plant_cactus',cat: 'decor', kind: 'plant_cactus',group: 'Растения', name: 'Кактус в горшке',  color: '#4f8f58', radius: 0.30 },
  { id: 'plant_orchid',cat: 'decor', kind: 'plant_orchid',group: 'Растения', name: 'Орхидея',          color: '#d8a6c4', radius: 0.32 },
  { id: 'decor_books', cat: 'decor', kind: 'decor_books', group: 'Декор', name: 'Стопка книг',         color: '#7a3d35', radius: 0.28 },
  { id: 'flower_roses',     cat: 'decor', kind: 'flower_roses',     group: 'Цветы', name: 'Горшок с розами',        color: '#c9555d', radius: 0.34 },
  { id: 'flower_daisies',   cat: 'decor', kind: 'flower_daisies',   group: 'Цветы', name: 'Ромашки в горшке',       color: '#f0ede4', radius: 0.32 },
  { id: 'flower_sunflowers',cat: 'decor', kind: 'flower_sunflowers',group: 'Цветы', name: 'Подсолнухи',             color: '#e6b83c', radius: 0.34 },
  { id: 'flower_lavender',  cat: 'decor', kind: 'flower_lavender',  group: 'Цветы', name: 'Лаванда в горшке',       color: '#8e7bb8', radius: 0.30 },
  { id: 'flower_tbl_roses',     cat: 'decor', kind: 'flower_tbl_roses',     group: 'Настольные цветы', name: 'Розы в настольном горшке', color: '#c9555d', radius: 0.17, elev: true },
  { id: 'flower_tbl_tulips',    cat: 'decor', kind: 'flower_tbl_tulips',    group: 'Настольные цветы', name: 'Тюльпаны в горшке',        color: '#e0707c', radius: 0.16, elev: true },
  { id: 'flower_tbl_daisies',   cat: 'decor', kind: 'flower_tbl_daisies',   group: 'Настольные цветы', name: 'Ромашки настольные',       color: '#f0ede4', radius: 0.16, elev: true },
  { id: 'flower_tbl_sunflowers',cat: 'decor', kind: 'flower_tbl_sunflowers',group: 'Настольные цветы', name: 'Мини-подсолнухи',          color: '#e6b83c', radius: 0.17, elev: true },
  { id: 'flower_tbl_lavender',  cat: 'decor', kind: 'flower_tbl_lavender',  group: 'Настольные цветы', name: 'Лаванда настольная',       color: '#8e7bb8', radius: 0.15, elev: true },
  { id: 'flower_tbl_cactus',    cat: 'decor', kind: 'flower_tbl_cactus',    group: 'Настольные цветы', name: 'Кактус настольный',        color: '#4f8f58', radius: 0.15, elev: true },
  { id: 'flower_tbl_succulent', cat: 'decor', kind: 'flower_tbl_succulent', group: 'Настольные цветы', name: 'Суккулент в горшке',       color: '#6fa36c', radius: 0.15, elev: true },
  { id: 'flower_tbl_orchid',    cat: 'decor', kind: 'flower_tbl_orchid',    group: 'Настольные цветы', name: 'Мини-орхидея',             color: '#d8a6c4', radius: 0.18, elev: true },
  { id: 'flower_tbl_gerbera',   cat: 'decor', kind: 'flower_tbl_gerbera',   group: 'Настольные цветы', name: 'Гербера в горшке',         color: '#e58a3a', radius: 0.16, elev: true },
  { id: 'flower_tbl_peony',     cat: 'decor', kind: 'flower_tbl_peony',     group: 'Настольные цветы', name: 'Пионы в настольном горшке', color: '#e9c4cf', radius: 0.17, elev: true },
  { id: 'flower_tbl_hyacinth',  cat: 'decor', kind: 'flower_tbl_hyacinth',  group: 'Настольные цветы', name: 'Гиацинт в горшке',         color: '#9a7fc4', radius: 0.15, elev: true },
  { id: 'flower_tbl_herbs',     cat: 'decor', kind: 'flower_tbl_herbs',     group: 'Настольные цветы', name: 'Пряные травы в горшке',    color: '#5c8d52', radius: 0.16, elev: true },
  { id: 'wall_flowers_box',   cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Настенные цветы', name: 'Настенный ящик с цветами', style: 'wf_box', color: '#6d4c35', width: 0.85, height: 0.5, sill: 1.35, radius: 0.3 },
  { id: 'wall_flowers_pots',  cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Настенные цветы', name: 'Настенные горшочки с цветами', style: 'wf_pots', color: '#b89d7a', width: 0.9, height: 0.5, sill: 1.35, radius: 0.3 },
  { id: 'wall_flowers_basket',cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Настенные цветы', name: 'Подвесное кашпо с цветами', style: 'wf_basket', color: '#9e7d56', width: 0.55, height: 0.8, sill: 1.25, radius: 0.3 },
  { id: 'wall_flowers_shelf', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Настенные цветы', name: 'Полка с цветами и вазой', style: 'wf_shelf', color: '#e6e0d5', width: 0.85, height: 0.75, sill: 1.2, radius: 0.3 },
  { id: 'wb_magnet', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Настенные доски', name: 'Магнитная доска', style: 'wb_magnet', color: '#aeb3b8', width: 1.5, height: 0.9, sill: 1.2, radius: 0.4 },
  { id: 'wb_wood',   cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Настенные доски', name: 'Магнитная доска в деревянной раме', style: 'wb_wood', color: '#8b6a47', width: 1.5, height: 0.9, sill: 1.2, radius: 0.4 },
  { id: 'wb_glass',  cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Настенные доски', name: 'Стеклянная магнитная доска', style: 'wb_glass', color: '#3a4046', width: 1.4, height: 0.9, sill: 1.2, radius: 0.4 },
  { id: 'wb_flip',   cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Настенные доски', name: 'Лидборд настенный (флипчарт)', style: 'wb_flip', color: '#9a9da1', width: 0.8, height: 1.15, sill: 1.0, radius: 0.35 },
  { id: 'wb_cork',   cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Настенные доски', name: 'Пробковая доска', style: 'wb_cork', color: '#8b6a47', width: 1.2, height: 0.9, sill: 1.3, radius: 0.38 },
  { id: 'wb_kanban', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Настенные доски', name: 'Канбан-доска', style: 'wb_kanban', color: '#3f444b', width: 1.6, height: 0.9, sill: 1.2, radius: 0.42 },
  { id: 'wb_led',    cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Настенные доски', name: 'LED-доска (лидборд)', style: 'wb_led', color: '#1f2125', width: 1.3, height: 0.75, sill: 1.3, radius: 0.38 },
  { id: 'wb_info',   cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Настенные доски', name: 'Информационный стенд', style: 'wb_info', color: '#8b8e92', width: 1.4, height: 1.05, sill: 1.1, radius: 0.42 },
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
  { id: 'lamp_red',      cat: 'light', kind: 'lamp_red',      group: 'Свет', name: 'Лампа красный абажур', color: '#B08D4F', radius: 0.28 },
  { id: 'lamp_small',    cat: 'light', kind: 'lamp_small',    group: 'Свет', name: 'Лампа низкая',       color: '#f0c36b', radius: 0.22 },
  { id: 'lamp_twin',     cat: 'light', kind: 'lamp_twin',     group: 'Свет', name: 'Лампа с двумя плафонами', color: '#e6cf9e', radius: 0.36 },
  { id: 'lamp_lantern',  cat: 'light', kind: 'lamp_lantern',  group: 'Свет', name: 'Фонарь напольный',   color: '#e6c584', radius: 0.26 },
  { id: 'ceil_panel',   cat: 'light', kind: 'ceil_panel',   group: 'Потолочный свет', name: 'Офисная потолочная панель 60×60', color: '#f7f4ec', radius: 0.45, ceil: true },
  { id: 'ceil_linear',  cat: 'light', kind: 'ceil_linear',  group: 'Потолочный свет', name: 'Потолочный светильник линейный', color: '#f2efe8', radius: 0.80, ceil: true },
  { id: 'ceil_ring',    cat: 'light', kind: 'ceil_ring',    group: 'Потолочный свет', name: 'Кольцевой потолочный светильник', color: '#f5f0e4', radius: 0.55, ceil: true },
  { id: 'ceil_disc',    cat: 'light', kind: 'ceil_disc',    group: 'Потолочный свет', name: 'Потолочный светильник-диск', color: '#f3eee5', radius: 0.45, ceil: true },
  { id: 'ceil_pendant', cat: 'light', kind: 'ceil_pendant', group: 'Потолочный свет', name: 'Офисный подвесной светильник', color: '#e9e2d3', radius: 0.48, ceil: true },

  /* ----- переговорная и приёмная ----- */
  { id: 'table_conf_oval', cat: 'tables', kind: 'table_conf_oval', group: 'Переговорные столы', name: 'Стол переговорный овальный', color: '#7a5b3d', baseW: 2.6, baseL: 1.2, radius: 1.35 },
  { id: 'table_conf_long', cat: 'tables', kind: 'table_conf_long', group: 'Переговорные столы', name: 'Стол переговорный большой', color: '#775b3e', baseW: 3.0, baseL: 1.1, radius: 1.55 },
  { id: 'table_coffee_glass', cat: 'tables', kind: 'table_coffee_glass', group: 'Столы', name: 'Столик журнальный стеклянный', color: '#8f9a9e', baseW: 0.95, baseL: 0.55, radius: 0.52 },
  { id: 'chair_conf', cat: 'chairs', kind: 'chair_conf', group: 'Переговорные стулья', name: 'Стул для переговорной', color: '#5c6166', radius: 0.42, footW: 0.5, footL: 0.52 },
  { id: 'reception_desk', cat: 'storage', kind: 'reception_desk', group: 'Приёмная', name: 'Стойка ресепшн', color: '#6f5540', radius: 1.05, baseW: 1.8, baseL: 0.72, baseH: 1.05 },
  { id: 'tribune', cat: 'storage', kind: 'tribune', group: 'Переговорная', name: 'Трибуна', color: '#6f5540', radius: 0.5, baseW: 0.58, baseL: 0.5, baseH: 1.12 },
  { id: 'screen_office', cat: 'storage', kind: 'screen_office', group: 'Переговорная', name: 'Офисная ширма', color: '#7e858c', radius: 0.7, baseW: 1.2, baseL: 0.08, baseH: 1.75 },
  { id: 'proj_office', cat: 'equipment', kind: 'proj_office', group: 'Переговорная техника', name: 'Проектор', color: '#e8e8e6', radius: 0.22, elev: true },
  { id: 'speaker_conf', cat: 'equipment', kind: 'speaker_conf', group: 'Переговорная техника', name: 'Спикерфон', color: '#2e3136', radius: 0.18, elev: true },
  { id: 'screen_proj', cat: 'equipment', kind: 'walldecor', mount: 'wall', group: 'Переговорная техника', name: 'Проекционный экран', style: 'scr_screen', color: '#f2f0ea', width: 2.0, height: 1.25, sill: 0.95, radius: 0.5 },
  { id: 'display_interactive', cat: 'equipment', kind: 'walldecor', mount: 'wall', group: 'Переговорная техника', name: 'Интерактивная панель', style: 'scr_panel', color: '#2a2d32', width: 1.6, height: 0.95, sill: 1.1, radius: 0.5 },

  /* ----- быт, техника, безопасность ----- */
  { id: 'water_cooler', cat: 'equipment', kind: 'water_cooler', group: 'Бытовая техника', name: 'Кулер для воды', color: '#e9ebed', radius: 0.32, footW: 0.34, footL: 0.34 },
  { id: 'coffee_machine', cat: 'equipment', kind: 'coffee_machine', group: 'Бытовая техника', name: 'Кофемашина', color: '#4b4f55', radius: 0.24, elev: true },
  { id: 'kettle', cat: 'equipment', kind: 'kettle', group: 'Бытовая техника', name: 'Чайник электрический', color: '#d9dce0', radius: 0.16, elev: true },
  { id: 'microwave', cat: 'equipment', kind: 'microwave', group: 'Бытовая техника', name: 'Микроволновка', color: '#3d4046', radius: 0.30, elev: true },
  { id: 'fridge_mini', cat: 'equipment', kind: 'fridge_mini', group: 'Бытовая техника', name: 'Мини-холодильник', color: '#d9dcdf', radius: 0.32, footW: 0.48, footL: 0.46 },
  { id: 'laptop', cat: 'equipment', kind: 'laptop', group: 'Гаджеты и связь', name: 'Ноутбук', color: '#8f959c', radius: 0.19, elev: true },
  { id: 'scanner', cat: 'equipment', kind: 'scanner', group: 'Гаджеты и связь', name: 'Сканер документов', color: '#d3d5d6', radius: 0.24, elev: true },
  { id: 'phone_office', cat: 'equipment', kind: 'phone_office', group: 'Гаджеты и связь', name: 'Телефон офисный', color: '#2f3236', radius: 0.12, elev: true },
  { id: 'speaker_bt', cat: 'equipment', kind: 'speaker_bt', group: 'Гаджеты и связь', name: 'Колонка Bluetooth', color: '#2c2e33', radius: 0.12, elev: true },
  { id: 'air_conditioner', cat: 'equipment', kind: 'walldecor', mount: 'wall', group: 'Бытовая техника', name: 'Кондиционер', style: 'ac_split', color: '#f0f1f0', width: 0.95, height: 0.30, sill: 2.05, radius: 0.35 },
  { id: 'trash_bin', cat: 'equipment', kind: 'trash_bin', group: 'Безопасность и уборка', name: 'Урна для мусора', color: '#5a5f63', radius: 0.22, footW: 0.32, footL: 0.32 },
  { id: 'fire_extinguisher', cat: 'equipment', kind: 'fire_extinguisher', group: 'Безопасность и уборка', name: 'Огнетушитель', color: '#c62828', radius: 0.16, footW: 0.2, footL: 0.2 },
  { id: 'first_aid', cat: 'equipment', kind: 'walldecor', mount: 'wall', group: 'Безопасность и уборка', name: 'Аптечка', style: 'med_box', color: '#f2f2ee', width: 0.38, height: 0.42, sill: 1.35, radius: 0.2 },
  { id: 'safe', cat: 'storage', kind: 'safe', group: 'Безопасность и уборка', name: 'Сейф', color: '#474b50', radius: 0.35, baseW: 0.45, baseL: 0.42, baseH: 0.62 },
  { id: 'coat_rack', cat: 'equipment', kind: 'coat_rack', group: 'Безопасность и уборка', name: 'Вешалка для одежды', color: '#6b5642', radius: 0.30, footW: 0.42, footL: 0.42 },
  { id: 'umbrella_stand', cat: 'equipment', kind: 'umbrella_stand', group: 'Безопасность и уборка', name: 'Подставка для зонтов', color: '#5b6066', radius: 0.22, footW: 0.28, footL: 0.28 },

  /* ----- документы и архив ----- */
  { id: 'file_cabinet4', cat: 'storage', kind: 'file_cabinet4', group: 'Документы и архив', name: 'Картотека на 4 ящика', color: '#8f9498', radius: 0.45, baseW: 0.47, baseL: 0.55, baseH: 1.35 },
  { id: 'doc_cabinet', cat: 'storage', kind: 'doc_cabinet', group: 'Документы и архив', name: 'Шкаф для документов', color: '#8b6a4b', radius: 0.65, baseW: 1.0, baseL: 0.45, baseH: 2.0 },
  { id: 'archive_shelf', cat: 'storage', kind: 'archive_shelf', group: 'Документы и архив', name: 'Архивный стеллаж', color: '#9a9da1', radius: 0.75, baseW: 1.2, baseL: 0.45, baseH: 2.1 },
  { id: 'doc_trays', cat: 'storage', kind: 'doc_trays', group: 'Документы и архив', name: 'Лотки для бумаг', color: '#4a4f55', radius: 0.22, elev: true },
  { id: 'folders', cat: 'storage', kind: 'folders', group: 'Документы и архив', name: 'Папки для документов', color: '#7b3f3f', radius: 0.20, elev: true },
  { id: 'archive_box', cat: 'storage', kind: 'archive_box', group: 'Документы и архив', name: 'Коробки архива', color: '#c2a579', radius: 0.32, baseW: 0.46, baseL: 0.34, baseH: 0.64 },
  { id: 'key_box', cat: 'storage', kind: 'walldecor', mount: 'wall', group: 'Документы и архив', name: 'Ключница настенная', style: 'doc_keybox', color: '#8b6a4b', width: 0.34, height: 0.44, sill: 1.45, radius: 0.2 },

  /* ----- офисные тумбы ----- */
  { id: 'office_pedestal_3', cat: 'storage', kind: 'office_pedestal_3', group: 'Офисные тумбы', name: 'Тумба подкатная 3 ящика', color: '#a08a70', baseW: 0.42, baseL: 0.52, baseH: 0.62, radius: 0.34 },
  { id: 'office_pedestal_2', cat: 'storage', kind: 'office_pedestal_2', group: 'Офисные тумбы', name: 'Тумба подкатная 2 ящика', color: '#8f8474', baseW: 0.42, baseL: 0.52, baseH: 0.5, radius: 0.34 },
  { id: 'office_pedestal_door', cat: 'storage', kind: 'office_pedestal_door', group: 'Офисные тумбы', name: 'Тумба приставная с дверцей', color: '#9a8b78', baseW: 0.44, baseL: 0.55, baseH: 0.72, radius: 0.36 },
  { id: 'printer_stand', cat: 'storage', kind: 'printer_stand', group: 'Офисные тумбы', name: 'Тумба под принтер', color: '#7f7568', baseW: 0.6, baseL: 0.52, baseH: 0.58, radius: 0.42 },
  { id: 'office_locker_low', cat: 'storage', kind: 'office_locker_low', group: 'Офисные тумбы', name: 'Тумба-шкафчик офисная', color: '#8a7d6c', baseW: 0.72, baseL: 0.42, baseH: 0.78, radius: 0.44 },
  { id: 'office_nightstand', cat: 'storage', kind: 'office_nightstand', group: 'Офисные тумбы', name: 'Тумба у рабочего места', color: '#9c8b76', baseW: 0.46, baseL: 0.42, baseH: 0.54, radius: 0.32 },
  { id: 'office_file_low', cat: 'storage', kind: 'office_file_low', group: 'Офисные тумбы', name: 'Тумба для документов', color: '#7f8489', baseW: 0.9, baseL: 0.45, baseH: 0.72, radius: 0.5 },

  /* ----- кухня и санузел ----- */
  { id: 'kitchen_set', cat: 'home', kind: 'kitchen_set', group: 'Кухня', name: 'Кухонный гарнитур с мойкой', color: '#ded7cb', radius: 1.0, baseW: 2.4, baseL: 0.6, baseH: 0.92 },
  { id: 'dining_table', cat: 'home', kind: 'dining_table', group: 'Кухня', name: 'Обеденный стол', color: '#8b6a45', radius: 0.78, baseW: 1.4, baseL: 0.85 },
  { id: 'kitchen_cabinets', cat: 'home', kind: 'walldecor', mount: 'wall', group: 'Кухня', name: 'Навесные кухонные шкафчики', style: 'kc_cabs', color: '#ded7cb', width: 1.8, height: 0.7, sill: 1.5, radius: 0.4 },
  { id: 'fridge', cat: 'home', kind: 'fridge', group: 'Кухня', name: 'Холодильник', color: '#d9dcdf', radius: 0.45, footW: 0.7, footL: 0.68 },
  { id: 'sink_basin', cat: 'home', kind: 'sink_basin', group: 'Санузел', name: 'Раковина с тумбой', color: '#e7e2d8', radius: 0.34, footW: 0.6, footL: 0.45 },
  { id: 'toilet', cat: 'home', kind: 'toilet', group: 'Санузел', name: 'Унитаз', color: '#f1eee8', radius: 0.32, footW: 0.38, footL: 0.62 },
  { id: 'hand_dryer', cat: 'home', kind: 'walldecor', mount: 'wall', group: 'Санузел', name: 'Сушилка для рук', style: 'san_dryer', color: '#c9ccd0', width: 0.28, height: 0.32, sill: 1.3, radius: 0.2 },
  { id: 'bath_mirror', cat: 'home', kind: 'walldecor', mount: 'wall', group: 'Санузел', name: 'Зеркало для санузла', style: 'san_mirror', color: '#b9c6ca', width: 0.6, height: 0.8, sill: 1.25, radius: 0.3 },
  { id: 'bath_tub', cat: 'home', kind: 'bath_tub', group: 'Ванная', name: 'Ванна акриловая', color: '#f1efea', baseW: 1.7, baseL: 0.76, radius: 0.9 },
  { id: 'bath_shower', cat: 'home', kind: 'bath_shower', group: 'Ванная', name: 'Душевая кабина', color: '#dde3e6', baseW: 0.92, baseL: 0.92, radius: 0.56 },
  { id: 'bath_shower_walk', cat: 'home', kind: 'bath_shower_walk', group: 'Ванная', name: 'Душевая зона со стеклом', color: '#d6e0e3', baseW: 1.25, baseL: 0.92, radius: 0.68 },
  { id: 'bath_bidet', cat: 'home', kind: 'bath_bidet', group: 'Ванная', name: 'Биде', color: '#f1eee8', baseW: 0.38, baseL: 0.56, radius: 0.3 },
  { id: 'bath_washer', cat: 'home', kind: 'bath_washer', group: 'Ванная', name: 'Стиральная машина', color: '#e7e8e8', baseW: 0.6, baseL: 0.6, baseH: 0.85, radius: 0.42 },
  { id: 'bath_cabinet', cat: 'home', kind: 'bath_cabinet', group: 'Ванная', name: 'Пенал для ванной', color: '#d9d4c9', baseW: 0.45, baseL: 0.35, baseH: 1.8, radius: 0.34 },
  { id: 'bath_sink_cabinet', cat: 'home', kind: 'bath_sink_cabinet', group: 'Ванная', name: 'Тумба с раковиной и зеркалом', color: '#d7d2c8', baseW: 0.8, baseL: 0.46, baseH: 0.82, radius: 0.45 },
  { id: 'bath_mirror_led', cat: 'home', kind: 'walldecor', mount: 'wall', group: 'Ванная', name: 'Зеркало с LED-подсветкой', style: 'san_mirror_led', color: '#c8d8df', width: 0.7, height: 0.9, sill: 1.2, radius: 0.32 },
  { id: 'bath_towel_rail', cat: 'home', kind: 'walldecor', mount: 'wall', group: 'Ванная', name: 'Полотенцесушитель', style: 'san_towel', color: '#c4c9cd', width: 0.5, height: 0.85, sill: 0.95, radius: 0.25 },
  { id: 'bath_shelf_wall', cat: 'home', kind: 'walldecor', mount: 'wall', group: 'Ванная', name: 'Полка в ванную', style: 'san_shelf', color: '#e5e1d8', width: 0.6, height: 0.42, sill: 1.15, radius: 0.25 },
  { id: 'kitchen_island', cat: 'home', kind: 'kitchen_island', group: 'Кухня', name: 'Кухонный остров', color: '#e2ddd2', baseW: 1.8, baseL: 0.9, baseH: 0.92, radius: 1.0 },
  { id: 'kitchen_stove', cat: 'home', kind: 'kitchen_stove', group: 'Кухня', name: 'Плита с духовкой', color: '#d9dcde', baseW: 0.6, baseL: 0.6, baseH: 0.86, radius: 0.36 },
  { id: 'kitchen_pantry', cat: 'home', kind: 'kitchen_pantry', group: 'Кухня', name: 'Шкаф-пенал для кухни', color: '#d9d2c4', baseW: 0.65, baseL: 0.6, baseH: 2.05, radius: 0.42 },
  { id: 'kitchen_bar_counter', cat: 'home', kind: 'kitchen_bar_counter', group: 'Кухня', name: 'Барная стойка', color: '#8b6a45', baseW: 1.8, baseL: 0.5, baseH: 1.05, radius: 0.95 },
  { id: 'home_fireplace', cat: 'home', kind: 'home_fireplace', group: 'Гостиная', name: 'Камин', color: '#e7e1d6', baseW: 1.4, baseL: 0.38, baseH: 1.05, radius: 0.72 },
  { id: 'home_console', cat: 'home', kind: 'home_console', group: 'Гостиная', name: 'Консоль в прихожую', color: '#8f765c', baseW: 1.0, baseL: 0.34, baseH: 0.8, radius: 0.5 },
  { id: 'home_shoe_cabinet', cat: 'home', kind: 'home_shoe_cabinet', group: 'Прихожая', name: 'Тумба для обуви', color: '#9a8a75', baseW: 0.9, baseL: 0.34, baseH: 0.5, radius: 0.46 },
  { id: 'home_armchair_wing', cat: 'chairs', kind: 'home_armchair_wing', group: 'Кресла', name: 'Кресло с ушками', color: '#8b7d6d', baseW: 0.86, baseL: 0.84, radius: 0.55 },
  { id: 'home_tv_console', cat: 'storage', kind: 'home_tv_console', group: 'Гостиная', name: 'ТВ-консоль подвесная', color: '#6b6054', baseW: 1.6, baseL: 0.4, baseH: 0.42, radius: 0.8 },

  /* ----- бренд, картины, шторы ----- */
  { id: 'wall_clock', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Часы и картины', name: 'Часы настенные', style: 'bd_clock', color: '#2c2e32', width: 0.5, height: 0.5, sill: 1.95, radius: 0.25 },
  { id: 'poster_logo', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Картины и постеры', name: 'Постер с логотипом ЮМ', style: 'bd_poster_logo', color: '#B08D4F', width: 0.9, height: 1.25, sill: 1.1, radius: 0.45 },
  { id: 'poster_truck', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Картины и постеры', name: 'Постер «Грузоперевозки»', style: 'bd_poster_truck', color: '#2d5d8f', width: 0.95, height: 1.2, sill: 1.1, radius: 0.45 },
  { id: 'poster_map', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Картины и постеры', name: 'Постер «Схема маршрутов»', style: 'bd_poster_map', color: '#b33a3a', width: 1.1, height: 0.85, sill: 1.2, radius: 0.45 },
  { id: 'poster_office', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Картины и постеры', name: 'Постер «Офис и сервис»', style: 'bd_poster_office', color: '#c8a36a', width: 0.9, height: 1.2, sill: 1.1, radius: 0.45 },
  { id: 'blinds_office', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Шторы и жалюзи', name: 'Жалюзи офисные', style: 'bd_blinds', color: '#d9d4c8', width: 1.4, height: 1.5, sill: 0.9, radius: 0.45 },
  { id: 'curtain_office', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Шторы и жалюзи', name: 'Шторы офисные', style: 'bd_curtain', color: '#a8b3a1', width: 1.6, height: 1.9, sill: 0.55, radius: 0.5 },
  { id: 'brand_plate', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Брендированные таблички', name: 'Табличка с логотипом ЮМ', style: 'bd_plate', color: '#f2f0ea', width: 0.46, height: 0.18, sill: 1.7, radius: 0.18 },
  { id: 'brand_plate_office', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Брендированные таблички', name: 'Табличка «Офис»', style: 'bd_plate_office', color: '#f2f0ea', width: 0.34, height: 0.16, sill: 1.62, radius: 0.15 },
  { id: 'brand_stand', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Брендированные таблички', name: 'Стенд с логотипом ЮМ', style: 'bd_stand', color: '#B08D4F', width: 1.2, height: 0.9, sill: 1.05, radius: 0.5 },
  { id: 'brand_wall_logo', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Бренд ЮМ', name: 'Объёмный логотип ЮМ на стену', style: 'bd_logo_um', color: '#B08D4F', width: 1.05, height: 0.55, sill: 1.55, radius: 0.5 },
  { id: 'brand_wall_slogan', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Бренд ЮМ', name: 'Надпись «Доставляем точно в срок»', style: 'bd_slogan_um', color: '#2b2d31', width: 1.9, height: 0.34, sill: 1.85, radius: 0.6 },
  { id: 'brand_glass_decal', cat: 'decor', kind: 'walldecor', mount: 'wall', group: 'Бренд ЮМ', name: 'Логотип ЮМ — стеклянная наклейка', style: 'bd_glass_logo', color: '#B08D4F', width: 0.8, height: 0.8, sill: 1.3, radius: 0.4 },
  { id: 'brand_mug', cat: 'decor', kind: 'brand_mug', group: 'Бренд ЮМ', name: 'Кружка с логотипом ЮМ', color: '#B08D4F', radius: 0.08, elev: true },
  { id: 'brand_notebook', cat: 'decor', kind: 'brand_notebook', group: 'Бренд ЮМ', name: 'Блокнот ЮМ', color: '#2b2d31', radius: 0.16, elev: true },
  { id: 'brand_folder', cat: 'decor', kind: 'brand_folder', group: 'Бренд ЮМ', name: 'Папка с логотипом ЮМ', color: '#B08D4F', radius: 0.16, elev: true },
  { id: 'brand_desk_flag', cat: 'decor', kind: 'brand_desk_flag', group: 'Бренд ЮМ', name: 'Настольный флажок ЮМ', color: '#B08D4F', radius: 0.12, elev: true },
  { id: 'brand_calendar', cat: 'decor', kind: 'brand_calendar', group: 'Бренд ЮМ', name: 'Настольный календарь ЮМ', color: '#f2f0ea', radius: 0.16, elev: true },
  { id: 'brand_pen', cat: 'decor', kind: 'brand_pen', group: 'Бренд ЮМ', name: 'Ручка с логотипом ЮМ', color: '#1f1e1c', radius: 0.09, elev: true },
  { id: 'brand_banner', cat: 'decor', kind: 'brand_banner', group: 'Бренд ЮМ', name: 'Ролл-ап с логотипом ЮМ', color: '#B08D4F', baseW: 0.85, baseL: 0.28, radius: 0.45 },
  { id: 'brand_sign_floor', cat: 'decor', kind: 'brand_sign_floor', group: 'Бренд ЮМ', name: 'Стойка с логотипом ЮМ', color: '#2b2d31', baseW: 0.48, baseL: 0.48, baseH: 1.15, radius: 0.34 },
  { id: 'brand_doormat', cat: 'decor', kind: 'brand_doormat', group: 'Бренд ЮМ', name: 'Коврик с логотипом ЮМ', color: '#2b2d31', baseW: 0.95, baseL: 0.62, radius: 0.45 },
  { id: 'brand_box', cat: 'decor', kind: 'brand_box', group: 'Бренд ЮМ', name: 'Брендированная коробка ЮМ', color: '#B08D4F', baseW: 0.46, baseL: 0.32, baseH: 0.28, radius: 0.3 },
  { id: 'brand_umbrella', cat: 'decor', kind: 'brand_umbrella', group: 'Бренд ЮМ', name: 'Зонт с логотипом ЮМ', color: '#B08D4F', baseW: 0.2, baseL: 0.2, baseH: 0.92, radius: 0.2 },

  /* ----- лестницы ----- */
  { id: 'stair_straight', cat: 'stairs', kind: 'stair_straight', group: 'Лестницы', name: 'Лестница прямая', color: '#8b6a45', baseW: 1.0, baseL: 2.8, radius: 1.4 },
  { id: 'stair_l', cat: 'stairs', kind: 'stair_l', group: 'Лестницы', name: 'Лестница Г-образная', color: '#8b6a45', baseW: 1.8, baseL: 2.2, radius: 1.45 },
  { id: 'stair_p', cat: 'stairs', kind: 'stair_p', group: 'Лестницы', name: 'Лестница П-образная', color: '#7d6247', baseW: 1.8, baseL: 2.4, radius: 1.5 },
  { id: 'stair_loft', cat: 'stairs', kind: 'stair_loft', group: 'Лестницы', name: 'Лестница лофт на металле', color: '#4b5057', baseW: 0.95, baseL: 2.7, radius: 1.35 },
  { id: 'stair_spiral', cat: 'stairs', kind: 'stair_spiral', group: 'Лестницы', name: 'Лестница винтовая', color: '#8f9498', baseW: 1.5, baseL: 1.5, radius: 0.85 },

  { id: 'floor_hole', cat: 'holes', kind: 'floorhole', group: 'Проёмы в перекрытии', name: 'Проём в полу (под лестницу)', color: '#3a3d42', radius: 0.5 },

  /* ----- расширение каталога: +10 предметов в каждый раздел (кроме транспорта) ----- */
  { id: 'wall_wp_stripe_gray', cat: 'walls', kind: 'wall', group: 'Обои', name: 'Обои · серая вертикальная полоса', color: '#b9b4aa', finish: 'wp_stripe' },
  { id: 'wall_wp_geo_blue', cat: 'walls', kind: 'wall', group: 'Обои', name: 'Обои · геометрия синяя', color: '#91a7b8', finish: 'wp_geo' },
  { id: 'wall_wp_floral_green', cat: 'walls', kind: 'wall', group: 'Обои', name: 'Обои · растительный орнамент, зелёный', color: '#b5c1a6', finish: 'wp_floral' },
  { id: 'wall_wp_linen_cream', cat: 'walls', kind: 'wall', group: 'Обои', name: 'Обои · льняная ткань, крем', color: '#e4d7c3', finish: 'wp_linen' },
  { id: 'wall_wp_loft_gray', cat: 'walls', kind: 'wall', group: 'Обои', name: 'Обои · лофт-штукатурка, серая', color: '#999790', finish: 'wp_loft' },
  { id: 'wall_tile_subway_black', cat: 'walls', kind: 'wall', group: 'Плитка', name: 'Плитка · кабанчик чёрный', color: '#3c4045', finish: 'tile_subway' },
  { id: 'wall_tile_kitchen_white', cat: 'walls', kind: 'wall', group: 'Плитка', name: 'Плитка · квадратная белая', color: '#f4f2ec', finish: 'tile_square' },
  { id: 'wall_tile_mosaic_blue', cat: 'walls', kind: 'wall', group: 'Плитка', name: 'Плитка · мозаика синяя', color: '#8299a8', finish: 'tile_mosaic' },
  { id: 'wall_tile_marble_black', cat: 'walls', kind: 'wall', group: 'Плитка', name: 'Плитка · мрамор чёрный', color: '#474b50', finish: 'tile_marble' },
  { id: 'wall_tile_wood_light', cat: 'walls', kind: 'wall', group: 'Плитка', name: 'Плитка · под светлое дерево', color: '#c59b6d', finish: 'tile_wood' },
  { id: 'floor_tile_sand', cat: 'floors', kind: 'floor', group: 'Полы · новые', name: 'Плитка песочная', color: '#cbbda6', roughness: 0.5, pattern: 'tile' },
  { id: 'floor_tile_blue', cat: 'floors', kind: 'floor', group: 'Полы · новые', name: 'Плитка синяя', color: '#60788c', roughness: 0.45, pattern: 'tile' },
  { id: 'floor_checker_marble', cat: 'floors', kind: 'floor', group: 'Полы · новые', name: 'Шахматная плитка «мрамор»', color: '#e5dfd3', roughness: 0.42, pattern: 'checker' },
  { id: 'floor_marble_beige', cat: 'floors', kind: 'floor', group: 'Полы · новые', name: 'Мрамор бежевый', color: '#d8ccb6', roughness: 0.3, pattern: 'marble' },
  { id: 'floor_marble_green', cat: 'floors', kind: 'floor', group: 'Полы · новые', name: 'Мрамор зелёный', color: '#40564d', roughness: 0.28, pattern: 'marble' },
  { id: 'floor_terrazzo_dark', cat: 'floors', kind: 'floor', group: 'Полы · новые', name: 'Терраццо тёмный', color: '#58544d', roughness: 0.55, pattern: 'terrazzo' },
  { id: 'floor_lam_wenge', cat: 'floors', kind: 'floor', group: 'Полы · новые', name: 'Ламинат венге', color: '#6e4e37', roughness: 0.56, pattern: 'planks' },
  { id: 'floor_herring_gray', cat: 'floors', kind: 'floor', group: 'Полы · новые', name: 'Паркет ёлочка серый', color: '#8f8a82', roughness: 0.55, pattern: 'herringbone' },
  { id: 'floor_carpet_green', cat: 'floors', kind: 'floor', group: 'Полы · новые', name: 'Ковролин зелёный', color: '#5f705f', roughness: 1.0, pattern: 'carpet' },
  { id: 'floor_vinyl_light', cat: 'floors', kind: 'floor', group: 'Полы · новые', name: 'Винил светлый', color: '#d2cbbd', roughness: 0.58, pattern: 'stone' },
  { id: 'door_solid_oak', cat: 'doors', kind: 'door', group: 'Двери · новые', name: 'Дверь цельная «Дуб»', color: '#9b7a55', style: 'solid', width: 0.9, height: 2.1, sill: 0, radius: 0.4 },
  { id: 'door_solid_white', cat: 'doors', kind: 'door', group: 'Двери · новые', name: 'Дверь цельная белая', color: '#f0ede6', style: 'solid', width: 0.9, height: 2.1, sill: 0, radius: 0.4 },
  { id: 'door_office_black', cat: 'doors', kind: 'door', group: 'Двери · новые', name: 'Дверь офисная чёрная', color: '#1d1f22', style: 'office_glass', width: 0.9, height: 2.1, sill: 0, radius: 0.4 },
  { id: 'door_glass_gray', cat: 'doors', kind: 'door', group: 'Двери · новые', name: 'Дверь стеклянная графит', color: '#7f8a91', style: 'glass', width: 0.9, height: 2.2, sill: 0, radius: 0.4 },
  { id: 'door_double_wide', cat: 'doors', kind: 'door', group: 'Двери · новые', name: 'Дверь двустворчатая широкая', color: '#b08a62', style: 'double', width: 1.8, height: 2.2, sill: 0, radius: 0.4 },
  { id: 'door_sliding_white', cat: 'doors', kind: 'door', group: 'Двери · новые', name: 'Дверь раздвижная белая', color: '#f0ede6', style: 'sliding', width: 1.4, height: 2.2, sill: 0, radius: 0.4 },
  { id: 'door_loft_dark', cat: 'doors', kind: 'door', group: 'Двери · новые', name: 'Дверь лофт тёмное дерево', color: '#4b3a2a', style: 'loft', width: 1.0, height: 2.2, sill: 0, radius: 0.4 },
  { id: 'door_metal_black', cat: 'doors', kind: 'door', group: 'Двери · новые', name: 'Дверь металл + стекло, чёрная', color: '#24272b', style: 'metal_glass', width: 1.0, height: 2.2, sill: 0, radius: 0.4 },
  { id: 'door_glass_wide', cat: 'doors', kind: 'door', group: 'Двери · новые', name: 'Дверь стеклянная широкая', color: '#aeb7bd', style: 'glass', width: 1.3, height: 2.2, sill: 0, radius: 0.4 },
  { id: 'door_office_brown', cat: 'doors', kind: 'door', group: 'Двери · новые', name: 'Дверь офисная «Орех»', color: '#5a4633', style: 'office_glass', width: 0.9, height: 2.1, sill: 0, radius: 0.4 },
  { id: 'window_office_dark', cat: 'windows', kind: 'window', group: 'Окна · новые', name: 'Окно офисное тёмное', color: '#34383d', style: 'office', width: 1.4, height: 1.3, sill: 0.9, radius: 0.4 },
  { id: 'window_office_wide', cat: 'windows', kind: 'window', group: 'Окна · новые', name: 'Окно офисное широкое', color: '#f2f0ea', style: 'office', width: 1.9, height: 1.3, sill: 0.9, radius: 0.4 },
  { id: 'window_panoramic_wide', cat: 'windows', kind: 'window', group: 'Окна · новые', name: 'Окно панорамное широкое', color: '#34383d', style: 'panoramic', width: 3.0, height: 1.5, sill: 0.85, radius: 0.4 },
  { id: 'window_full_dark', cat: 'windows', kind: 'window', group: 'Окна · новые', name: 'Окно в пол тёмное', color: '#1f2225', style: 'full', width: 1.4, height: 2.5, sill: 0, radius: 0.4 },
  { id: 'window_strip_dark', cat: 'windows', kind: 'window', group: 'Окна · новые', name: 'Окно ленточное тёмное', color: '#34383d', style: 'strip', width: 3.6, height: 0.8, sill: 1.2, radius: 0.4 },
  { id: 'window_narrow_tall', cat: 'windows', kind: 'window', group: 'Окна · новые', name: 'Окно узкое высокое', color: '#f2f0ea', style: 'narrow', width: 0.65, height: 1.8, sill: 0.7, radius: 0.4 },
  { id: 'window_round_dark', cat: 'windows', kind: 'window', group: 'Окна · новые', name: 'Окно круглое тёмное', color: '#2b2e33', style: 'round', width: 1.2, height: 1.2, sill: 1.0, radius: 0.4 },
  { id: 'window_sliding_white', cat: 'windows', kind: 'window', group: 'Окна · новые', name: 'Окно раздвижное белое', color: '#e9e6de', style: 'sliding', width: 1.8, height: 1.4, sill: 0.9, radius: 0.4 },
  { id: 'window_vitrage_wide', cat: 'windows', kind: 'window', group: 'Окна · новые', name: 'Окно-витраж широкое', color: '#2b2d31', style: 'vitrage', width: 3.0, height: 2.1, sill: 0.35, radius: 0.4 },
  { id: 'window_office_wood', cat: 'windows', kind: 'window', group: 'Окна · новые', name: 'Окно офисное «Дерево»', color: '#8b6a47', style: 'office', width: 1.5, height: 1.35, sill: 0.9, radius: 0.4 },
  { id: 'table_rect_oak_new', cat: 'tables', kind: 'table_rect_oak_new', group: 'Столы · новые', name: 'Стол прямоугольный «Дуб натуральный»', color: '#b08a5e', baseKind: 'table_rect', baseW: 1.3, baseL: 0.75, radius: 0.72 },
  { id: 'table_square_white', cat: 'tables', kind: 'table_square_white', group: 'Столы · новые', name: 'Стол квадратный белый', color: '#eeeae2', baseKind: 'table_square', baseW: 0.95, baseL: 0.95, radius: 0.55 },
  { id: 'table_round_white', cat: 'tables', kind: 'table_round_white', group: 'Столы · новые', name: 'Стол круглый белый', color: '#f0ece4', baseKind: 'table_round', baseW: 1.36, baseL: 1.36, radius: 0.68 },
  { id: 'table_oval_walnut', cat: 'tables', kind: 'table_oval_walnut', group: 'Столы · новые', name: 'Стол овальный «Орех»', color: '#6f4f36', baseKind: 'table_oval', baseW: 1.44, baseL: 0.92, radius: 0.68 },
  { id: 'table_bar_black', cat: 'tables', kind: 'table_bar_black', group: 'Столы · новые', name: 'Стол барный чёрный', color: '#25272b', baseKind: 'table_bar', baseW: 0.95, baseL: 0.5, radius: 0.52 },
  { id: 'table_coffee_white', cat: 'tables', kind: 'table_coffee_white', group: 'Столы · новые', name: 'Стол журнальный белый', color: '#e8e3d9', baseKind: 'table_coffee', baseW: 1.0, baseL: 0.58, radius: 0.58 },
  { id: 'table_conf_white', cat: 'tables', kind: 'table_conf_white', group: 'Столы · новые', name: 'Стол конференц белый', color: '#e9e5dd', baseKind: 'table_conference', baseW: 2.0, baseL: 0.9, radius: 1.05 },
  { id: 'table_conf_oval_dark', cat: 'tables', kind: 'table_conf_oval_dark', group: 'Столы · новые', name: 'Стол переговорный овальный тёмный', color: '#4b3828', baseKind: 'table_conf_oval', baseW: 2.6, baseL: 1.2, radius: 1.35 },
  { id: 'table_staff_gray', cat: 'tables', kind: 'table_staff_gray', group: 'Столы · новые', name: 'Стол сотрудника серый', color: '#8e9499', baseKind: 'table_staff', baseW: 1.4, baseL: 0.7, radius: 0.82 },
  { id: 'table_semi_white', cat: 'tables', kind: 'table_semi_white', group: 'Столы · новые', name: 'Стол-консоль белая', color: '#efeae2', baseKind: 'table_semi', baseW: 1.44, baseL: 0.72, radius: 0.62 },
  { id: 'chair_white_new', cat: 'chairs', kind: 'chair_white_new', group: 'Стулья · новые', name: 'Стул белый', color: '#f0ece4', baseKind: 'chair', radius: 0.36 },
  { id: 'stool_round_black', cat: 'chairs', kind: 'stool_round_black', group: 'Стулья · новые', name: 'Стул круглый чёрный', color: '#2b2d31', baseKind: 'stool_round', radius: 0.3 },
  { id: 'bar_stool_black_new', cat: 'chairs', kind: 'bar_stool_black_new', group: 'Стулья · новые', name: 'Барный стул чёрный', color: '#24262a', baseKind: 'bar_stool', radius: 0.32 },
  { id: 'armchair_green_new', cat: 'chairs', kind: 'armchair_green_new', group: 'Стулья · новые', name: 'Кресло мягкое зелёное', color: '#5f7a68', baseKind: 'armchair', radius: 0.56, footW: 0.86, footL: 0.78 },
  { id: 'lounge_velvet', cat: 'chairs', kind: 'lounge_velvet', group: 'Стулья · новые', name: 'Кресло-лаунж велюровое', color: '#7f5f76', baseKind: 'lounge', radius: 0.62, footW: 0.9, footL: 0.82 },
  { id: 'bench_light', cat: 'chairs', kind: 'bench_light', group: 'Стулья · новые', name: 'Скамья светлая', color: '#d4c6ad', baseKind: 'bench', radius: 0.68, footW: 1.4, footL: 0.42 },
  { id: 'chair_director_black', cat: 'chairs', kind: 'chair_director_black', group: 'Стулья · новые', name: 'Кресло руководителя чёрное', color: '#1f2024', baseKind: 'chair_director', radius: 0.55 },
  { id: 'chair_office_white', cat: 'chairs', kind: 'chair_office_white', group: 'Стулья · новые', name: 'Кресло сотрудника белое', color: '#d9d7d2', baseKind: 'chair_office', radius: 0.5 },
  { id: 'chair_conf_brown', cat: 'chairs', kind: 'chair_conf_brown', group: 'Стулья · новые', name: 'Стул переговорный коричневый', color: '#6f4c3a', baseKind: 'chair_conf', radius: 0.42, footW: 0.5, footL: 0.52 },
  { id: 'pouf_round_new', cat: 'chairs', kind: 'pouf_round_new', group: 'Стулья · новые', name: 'Пуф светлый', color: '#c9bda9', baseKind: 'pouf', radius: 0.32 },
  { id: 'sofa2_light', cat: 'soft', kind: 'sofa2_light', group: 'Мягкая мебель · новые', name: 'Диван 2-местный светлый', color: '#c9c0b2', baseKind: 'sofa2', radius: 0.86, baseW: 1.45, baseL: 0.82 },
  { id: 'sofa3_green', cat: 'soft', kind: 'sofa3_green', group: 'Мягкая мебель · новые', name: 'Диван 3-местный зелёный', color: '#5d7667', baseKind: 'sofa3', radius: 1.16, baseW: 2.05, baseL: 0.82 },
  { id: 'sofa_l_dark', cat: 'soft', kind: 'sofa_l_dark', group: 'Мягкая мебель · новые', name: 'Диван угловой тёмно-серый', color: '#4c5158', baseKind: 'sofa_l', radius: 1.12, baseW: 1.75, baseL: 2.02 },
  { id: 'sofa_bed_blue', cat: 'soft', kind: 'sofa_bed_blue', group: 'Мягкая мебель · новые', name: 'Диван-кровать синий', color: '#4d6178', baseKind: 'sofa_bed', radius: 1.05, baseW: 1.8, baseL: 0.82 },
  { id: 'armchair_beige_new', cat: 'soft', kind: 'armchair_beige_new', group: 'Мягкая мебель · новые', name: 'Кресло мягкое бежевое', color: '#b5a38d', baseKind: 'armchair', radius: 0.56, baseW: 0.86, baseL: 0.78 },
  { id: 'lounge_green_new', cat: 'soft', kind: 'lounge_green_new', group: 'Мягкая мебель · новые', name: 'Кресло-лаунж зелёное', color: '#63785f', baseKind: 'lounge', radius: 0.62, baseW: 0.9, baseL: 0.82 },
  { id: 'pouf_velvet_new', cat: 'soft', kind: 'pouf_velvet_new', group: 'Мягкая мебель · новые', name: 'Пуф велюровый бордо', color: '#7a3f4c', baseKind: 'pouf', radius: 0.32 },
  { id: 'bench_wood_new', cat: 'soft', kind: 'bench_wood_new', group: 'Мягкая мебель · новые', name: 'Скамья деревянная', color: '#a07b55', baseKind: 'bench', radius: 0.68, baseW: 1.4, baseL: 0.42 },
  { id: 'daybed_gray_new', cat: 'soft', kind: 'daybed_gray_new', group: 'Мягкая мебель · новые', name: 'Кушетка серая', color: '#8a9094', baseKind: 'daybed', radius: 0.76 },
  { id: 'bed_double_soft_new', cat: 'soft', kind: 'bed_double_soft_new', group: 'Мягкая мебель · новые', name: 'Кровать мягкая бежевая', color: '#b8a48e', baseKind: 'bed_double_soft', radius: 0.96, baseW: 1.62, baseL: 2.08 },
  { id: 'wardrobe_white_new', cat: 'storage', kind: 'wardrobe_white_new', group: 'Хранение · новые', name: 'Шкаф белый', color: '#ece8e0', baseKind: 'wardrobe', radius: 0.56, baseW: 1.02, baseL: 0.54, baseH: 2.08 },
  { id: 'wardrobe_wide_dark', cat: 'storage', kind: 'wardrobe_wide_dark', group: 'Хранение · новые', name: 'Шкаф широкий тёмный', color: '#4a3c30', baseKind: 'wardrobe_wide', radius: 0.92, baseW: 1.75, baseL: 0.54, baseH: 2.08 },
  { id: 'dresser_white_new', cat: 'storage', kind: 'dresser_white_new', group: 'Хранение · новые', name: 'Комод белый', color: '#eae5db', baseKind: 'dresser', radius: 0.66, baseW: 1.2, baseL: 0.5, baseH: 0.85 },
  { id: 'shelf_black_new', cat: 'storage', kind: 'shelf_black_new', group: 'Хранение · новые', name: 'Стеллаж чёрный', color: '#2b2d31', baseKind: 'shelf', radius: 0.52, baseW: 1.0, baseL: 0.34, baseH: 1.84 },
  { id: 'bookshelf_light_new', cat: 'storage', kind: 'bookshelf_light_new', group: 'Хранение · новые', name: 'Библиотека светлая', color: '#d8c9b4', baseKind: 'bookshelf', radius: 0.78, baseW: 1.45, baseL: 0.34, baseH: 1.84 },
  { id: 'cabinet_gray_new', cat: 'storage', kind: 'cabinet_gray_new', group: 'Хранение · новые', name: 'Тумба с дверцами серая', color: '#8f9599', baseKind: 'cabinet', radius: 0.6, baseW: 1.1, baseL: 0.45, baseH: 0.95 },
  { id: 'sideboard_white_new', cat: 'storage', kind: 'sideboard_white_new', group: 'Хранение · новые', name: 'Сервант белый', color: '#ede8df', baseKind: 'sideboard', radius: 0.84, baseW: 1.6, baseL: 0.45, baseH: 0.72 },
  { id: 'tv_stand_wood_new', cat: 'storage', kind: 'tv_stand_wood_new', group: 'Хранение · новые', name: 'ТВ-тумба «Дуб»', color: '#8d6e4e', baseKind: 'tv_stand', radius: 0.8, baseW: 1.5, baseL: 0.4, baseH: 0.46 },
  { id: 'chest_white_new', cat: 'storage', kind: 'chest_white_new', group: 'Хранение · новые', name: 'Сундук светлый', color: '#d5c8b3', baseKind: 'chest', radius: 0.56, baseW: 1.04, baseL: 0.54, baseH: 0.58 },
  { id: 'rack_metal_new', cat: 'storage', kind: 'rack_metal_new', group: 'Хранение · новые', name: 'Вешалка металлическая', color: '#8f9498', baseKind: 'rack', radius: 0.26, baseW: 0.5, baseL: 0.56, baseH: 1.78 },
  { id: 'printer_color_new', cat: 'equipment', kind: 'printer_color_new', group: 'Оргтехника · новые', name: 'МФУ цветной офисный', color: '#e6e4de', baseKind: 'printer_office', radius: 0.42, elev: true },
  { id: 'system_unit_white', cat: 'equipment', kind: 'system_unit_white', group: 'Оргтехника · новые', name: 'Системный блок белый', color: '#e7e7e5', baseKind: 'system_unit', radius: 0.32, elev: true },
  { id: 'monitor_24_white', cat: 'equipment', kind: 'monitor_24_white', group: 'Оргтехника · новые', name: 'Монитор 24" белый', color: '#e8e8e6', baseKind: 'monitor_24', radius: 0.32, elev: true },
  { id: 'laptop_silver_new', cat: 'equipment', kind: 'laptop_silver_new', group: 'Оргтехника · новые', name: 'Ноутбук серебристый', color: '#c9cdd1', baseKind: 'laptop', radius: 0.19, elev: true },
  { id: 'scanner_white_new', cat: 'equipment', kind: 'scanner_white_new', group: 'Оргтехника · новые', name: 'Сканер белый', color: '#ecece9', baseKind: 'scanner', radius: 0.24, elev: true },
  { id: 'phone_office_white', cat: 'equipment', kind: 'phone_office_white', group: 'Оргтехника · новые', name: 'Телефон офисный белый', color: '#e7e5df', baseKind: 'phone_office', radius: 0.12, elev: true },
  { id: 'speaker_bt_white', cat: 'equipment', kind: 'speaker_bt_white', group: 'Оргтехника · новые', name: 'Колонка Bluetooth белая', color: '#e9e9e7', baseKind: 'speaker_bt', radius: 0.12, elev: true },
  { id: 'water_cooler_black', cat: 'equipment', kind: 'water_cooler_black', group: 'Оргтехника · новые', name: 'Кулер для воды чёрный', color: '#2c2f34', baseKind: 'water_cooler', radius: 0.32 },
  { id: 'coffee_machine_white', cat: 'equipment', kind: 'coffee_machine_white', group: 'Оргтехника · новые', name: 'Кофемашина белая', color: '#e9e7e2', baseKind: 'coffee_machine', radius: 0.24, elev: true },
  { id: 'microwave_white', cat: 'equipment', kind: 'microwave_white', group: 'Оргтехника · новые', name: 'Микроволновка белая', color: '#eceae5', baseKind: 'microwave', radius: 0.3, elev: true },
  { id: 'plant_monstera_new', cat: 'decor', kind: 'plant_monstera_new', group: 'Декор · новые', name: 'Монстера', color: '#3d7a4b', baseKind: 'plant_fig', radius: 0.38 },
  { id: 'plant_palm_new', cat: 'decor', kind: 'plant_palm_new', group: 'Декор · новые', name: 'Пальма комнатная', color: '#4d8757', baseKind: 'plant_slim', radius: 0.3 },
  { id: 'tree_olive_new', cat: 'decor', kind: 'tree_olive_new', group: 'Декор · новые', name: 'Оливковое дерево', color: '#6c8a62', baseKind: 'tree', radius: 0.44 },
  { id: 'bush_flower_new', cat: 'decor', kind: 'bush_flower_new', group: 'Декор · новые', name: 'Куст с цветами', color: '#5c8d65', baseKind: 'bush', radius: 0.34 },
  { id: 'cactus_big_new', cat: 'decor', kind: 'cactus_big_new', group: 'Декор · новые', name: 'Кактус большой', color: '#4d8f58', baseKind: 'plant_cactus', radius: 0.3 },
  { id: 'orchid_white_new', cat: 'decor', kind: 'orchid_white_new', group: 'Декор · новые', name: 'Орхидея белая', color: '#ece6dd', baseKind: 'plant_orchid', radius: 0.32 },
  { id: 'vase_ceramic_new', cat: 'decor', kind: 'vase_ceramic_new', group: 'Декор · новые', name: 'Ваза керамическая', color: '#d8cfc2', baseKind: 'vase', radius: 0.2 },
  { id: 'vase_black_new', cat: 'decor', kind: 'vase_black_new', group: 'Декор · новые', name: 'Напольная ваза чёрная', color: '#2d2f33', baseKind: 'vase_floor', radius: 0.26 },
  { id: 'mirror_round_new', cat: 'decor', kind: 'mirror_round_new', group: 'Декор · новые', name: 'Зеркало круглое', color: '#c9b28e', baseKind: 'mirror', radius: 0.3 },
  { id: 'sculpture_white_new', cat: 'decor', kind: 'sculpture_white_new', group: 'Декор · новые', name: 'Скульптура белая', color: '#e7e2d8', baseKind: 'sculpture', radius: 0.3 },
  { id: 'lamp_black_new', cat: 'light', kind: 'lamp_black_new', group: 'Свет · новые', name: 'Лампа напольная чёрная', color: '#2b2d31', baseKind: 'lamp', radius: 0.28 },
  { id: 'lamp_arc_black', cat: 'light', kind: 'lamp_arc_black', group: 'Свет · новые', name: 'Лампа-дуга чёрная', color: '#2f3135', baseKind: 'lamp_arc', radius: 0.58 },
  { id: 'lamp_tripod_gray', cat: 'light', kind: 'lamp_tripod_gray', group: 'Свет · новые', name: 'Торшер на треноге серый', color: '#8f9498', baseKind: 'lamp_tripod', radius: 0.42 },
  { id: 'lamp_globe_smoke', cat: 'light', kind: 'lamp_globe_smoke', group: 'Свет · новые', name: 'Лампа-шар дымчатая', color: '#9aa0a6', baseKind: 'lamp_globe', radius: 0.26 },
  { id: 'lamp_cylinder_green', cat: 'light', kind: 'lamp_cylinder_green', group: 'Свет · новые', name: 'Лампа-цилиндр зелёная', color: '#4f6f5a', baseKind: 'lamp_cylinder', radius: 0.28 },
  { id: 'lamp_pleated_white', cat: 'light', kind: 'lamp_pleated_white', group: 'Свет · новые', name: 'Лампа со складками белая', color: '#f2ece0', baseKind: 'lamp_pleated', radius: 0.3 },
  { id: 'lamp_red_dark', cat: 'light', kind: 'lamp_red_dark', group: 'Свет · новые', name: 'Лампа тёмно-красная', color: '#8f1f2c', baseKind: 'lamp_red', radius: 0.28 },
  { id: 'lamp_small_black', cat: 'light', kind: 'lamp_small_black', group: 'Свет · новые', name: 'Лампа низкая чёрная', color: '#2d2f33', baseKind: 'lamp_small', radius: 0.22 },
  { id: 'lamp_twin_gray', cat: 'light', kind: 'lamp_twin_gray', group: 'Свет · новые', name: 'Лампа с двумя плафонами серая', color: '#8d9296', baseKind: 'lamp_twin', radius: 0.36 },
  { id: 'lamp_lantern_black', cat: 'light', kind: 'lamp_lantern_black', group: 'Свет · новые', name: 'Фонарь напольный чёрный', color: '#25272b', baseKind: 'lamp_lantern', radius: 0.26 },
  { id: 'bath_tub_black', cat: 'home', kind: 'bath_tub_black', group: 'Кухня и ванная · новые', name: 'Ванна чёрная', color: '#2d2f32', baseKind: 'bath_tub', radius: 0.9, baseW: 1.7, baseL: 0.76 },
  { id: 'bath_shower_black', cat: 'home', kind: 'bath_shower_black', group: 'Кухня и ванная · новые', name: 'Душевая кабина чёрная', color: '#2c2f33', baseKind: 'bath_shower', radius: 0.56, baseW: 0.92, baseL: 0.92 },
  { id: 'bath_washer_black', cat: 'home', kind: 'bath_washer_black', group: 'Кухня и ванная · новые', name: 'Стиральная машина графит', color: '#4a4e53', baseKind: 'bath_washer', radius: 0.42, baseW: 0.6, baseL: 0.6, baseH: 0.85 },
  { id: 'bath_cabinet_white', cat: 'home', kind: 'bath_cabinet_white', group: 'Кухня и ванная · новые', name: 'Пенал для ванной белый', color: '#f0ece3', baseKind: 'bath_cabinet', radius: 0.34, baseW: 0.45, baseL: 0.35, baseH: 1.8 },
  { id: 'bath_sink_cabinet_wood', cat: 'home', kind: 'bath_sink_cabinet_wood', group: 'Кухня и ванная · новые', name: 'Тумба с раковиной «Дерево»', color: '#a47e55', baseKind: 'bath_sink_cabinet', radius: 0.45, baseW: 0.8, baseL: 0.46, baseH: 0.82 },
  { id: 'kitchen_island_dark', cat: 'home', kind: 'kitchen_island_dark', group: 'Кухня и ванная · новые', name: 'Кухонный остров тёмный', color: '#4f463d', baseKind: 'kitchen_island', radius: 1.0, baseW: 1.8, baseL: 0.9, baseH: 0.92 },
  { id: 'kitchen_stove_black', cat: 'home', kind: 'kitchen_stove_black', group: 'Кухня и ванная · новые', name: 'Плита с духовкой чёрная', color: '#303338', baseKind: 'kitchen_stove', radius: 0.36, baseW: 0.6, baseL: 0.6, baseH: 0.86 },
  { id: 'kitchen_pantry_white', cat: 'home', kind: 'kitchen_pantry_white', group: 'Кухня и ванная · новые', name: 'Шкаф-пенал белый', color: '#eeeae0', baseKind: 'kitchen_pantry', radius: 0.42, baseW: 0.65, baseL: 0.6, baseH: 2.05 },
  { id: 'dining_table_dark', cat: 'home', kind: 'dining_table_dark', group: 'Кухня и ванная · новые', name: 'Обеденный стол тёмный', color: '#4f3c2c', baseKind: 'dining_table', radius: 0.78, baseW: 1.4, baseL: 0.85 },
  { id: 'fridge_white_new', cat: 'home', kind: 'fridge_white_new', group: 'Кухня и ванная · новые', name: 'Холодильник белый', color: '#f0f0ee', baseKind: 'fridge', radius: 0.45, footW: 0.7, footL: 0.68 },
  { id: 'stair_straight_oak', cat: 'stairs', kind: 'stair_straight_oak', group: 'Лестницы · новые', name: 'Лестница прямая «Дуб»', color: '#b0895f', baseKind: 'stair_straight', radius: 1.4, baseW: 1.0, baseL: 2.8 },
  { id: 'stair_straight_white', cat: 'stairs', kind: 'stair_straight_white', group: 'Лестницы · новые', name: 'Лестница прямая белая', color: '#e9e5dc', baseKind: 'stair_straight', radius: 1.4, baseW: 1.0, baseL: 2.8 },
  { id: 'stair_l_dark', cat: 'stairs', kind: 'stair_l_dark', group: 'Лестницы · новые', name: 'Лестница Г-образная тёмная', color: '#4b3a2c', baseKind: 'stair_l', radius: 1.45, baseW: 1.8, baseL: 2.2 },
  { id: 'stair_l_white', cat: 'stairs', kind: 'stair_l_white', group: 'Лестницы · новые', name: 'Лестница Г-образная белая', color: '#ece8e0', baseKind: 'stair_l', radius: 1.45, baseW: 1.8, baseL: 2.2 },
  { id: 'stair_p_dark', cat: 'stairs', kind: 'stair_p_dark', group: 'Лестницы · новые', name: 'Лестница П-образная тёмная', color: '#44372b', baseKind: 'stair_p', radius: 1.5, baseW: 1.8, baseL: 2.4 },
  { id: 'stair_p_gray', cat: 'stairs', kind: 'stair_p_gray', group: 'Лестницы · новые', name: 'Лестница П-образная серая', color: '#8c9296', baseKind: 'stair_p', radius: 1.5, baseW: 1.8, baseL: 2.4 },
  { id: 'stair_loft_black', cat: 'stairs', kind: 'stair_loft_black', group: 'Лестницы · новые', name: 'Лестница лофт чёрная', color: '#2b2d31', baseKind: 'stair_loft', radius: 1.35, baseW: 0.95, baseL: 2.7 },
  { id: 'stair_loft_white', cat: 'stairs', kind: 'stair_loft_white', group: 'Лестницы · новые', name: 'Лестница лофт белая', color: '#e7e4dc', baseKind: 'stair_loft', radius: 1.35, baseW: 0.95, baseL: 2.7 },
  { id: 'stair_spiral_black', cat: 'stairs', kind: 'stair_spiral_black', group: 'Лестницы · новые', name: 'Лестница винтовая чёрная', color: '#2e3034', baseKind: 'stair_spiral', radius: 0.85, baseW: 1.5, baseL: 1.5 },
  { id: 'stair_spiral_wood', cat: 'stairs', kind: 'stair_spiral_wood', group: 'Лестницы · новые', name: 'Лестница винтовая дерево', color: '#9a7a54', baseKind: 'stair_spiral', radius: 0.85, baseW: 1.5, baseL: 1.5 },
  { id: 'hole_stair_straight', cat: 'holes', kind: 'floorhole', group: 'Проёмы в перекрытии', name: 'Проём под лестницу прямую', color: '#3a3d42', radius: 0.5 },
  { id: 'hole_stair_l', cat: 'holes', kind: 'floorhole', group: 'Проёмы в перекрытии', name: 'Проём под лестницу Г-образную', color: '#3a3d42', radius: 0.5 },
  { id: 'hole_stair_p', cat: 'holes', kind: 'floorhole', group: 'Проёмы в перекрытии', name: 'Проём под лестницу П-образную', color: '#3a3d42', radius: 0.5 },
  { id: 'hole_stair_spiral', cat: 'holes', kind: 'floorhole', group: 'Проёмы в перекрытии', name: 'Проём под винтовую лестницу', color: '#3a3d42', radius: 0.5 },
  { id: 'hole_attic', cat: 'holes', kind: 'floorhole', group: 'Проёмы в перекрытии', name: 'Проём под антресоль', color: '#3a3d42', radius: 0.5 },
  { id: 'hole_light', cat: 'holes', kind: 'floorhole', group: 'Проёмы в перекрытии', name: 'Световой люк в перекрытии', color: '#3a3d42', radius: 0.5 },
  { id: 'hole_vent', cat: 'holes', kind: 'floorhole', group: 'Проёмы в перекрытии', name: 'Проём под вентиляцию', color: '#3a3d42', radius: 0.5 },
  { id: 'hole_install', cat: 'holes', kind: 'floorhole', group: 'Проёмы в перекрытии', name: 'Проём под инсталляцию', color: '#3a3d42', radius: 0.5 },
  { id: 'hole_comm', cat: 'holes', kind: 'floorhole', group: 'Проёмы в перекрытии', name: 'Проём под коммуникации', color: '#3a3d42', radius: 0.5 },
  { id: 'hole_dumbwaiter', cat: 'holes', kind: 'floorhole', group: 'Проёмы в перекрытии', name: 'Проём под подъёмник', color: '#3a3d42', radius: 0.5 },

  /* ----- готовые макеты: кузова грузовиков ----- */
  { id: 'truck_atego', cat: 'trucks', kind: 'truck_template', truckId: 'truck_atego', group: 'Готовые кузова', name: 'Atego 818 · 42 м³', color: '#f1f2f3', radius: 2.5 },
  { id: 'truck_isuzu', cat: 'trucks', kind: 'truck_template', truckId: 'truck_isuzu', group: 'Готовые кузова', name: 'ISUZU · 36 м³', color: '#eceef0', radius: 2.5 },
  { id: 'truck_man', cat: 'trucks', kind: 'truck_template', truckId: 'truck_man', group: 'Готовые кузова', name: 'MAN TGL 12.250 · 45 м³', color: '#c7d2dc', radius: 2.5 },
  { id: 'truck_sprinter_311', cat: 'trucks', kind: 'truck_template', truckId: 'truck_sprinter_311', group: 'Готовые кузова', name: 'Sprinter 311 · 14 м³', color: '#f3f4f5', radius: 2.5 },
  { id: 'truck_sprinter_316', cat: 'trucks', kind: 'truck_template', truckId: 'truck_sprinter_316', group: 'Готовые кузова', name: 'Sprinter 316 LONG · 15 м³', color: '#dfe6ec', radius: 2.5 },
  { id: 'truck_universal', cat: 'trucks', kind: 'truck_template', truckId: 'truck_universal', group: 'Готовые кузова', name: 'Универсальный кузов · размеры регулируются', color: '#eef1f4', radius: 2.5 },
  { id: 'truck_tent', cat: 'trucks', kind: 'truck_template', truckId: 'truck_tent', group: 'Типы кузовов', name: 'Тент · 49 м³ · 10 т', color: '#b7c2ca', radius: 2.5 },
  { id: 'truck_reefer', cat: 'trucks', kind: 'truck_template', truckId: 'truck_reefer', group: 'Типы кузовов', name: 'Рефрижератор · 35 м³ · 5 т', color: '#eef2f5', radius: 2.5 },
  { id: 'truck_iso', cat: 'trucks', kind: 'truck_template', truckId: 'truck_iso', group: 'Типы кузовов', name: 'Изотермический · 25 м³ · 3,5 т', color: '#e2e8eb', radius: 2.5 },
  { id: 'truck_open', cat: 'trucks', kind: 'truck_template', truckId: 'truck_open', group: 'Типы кузовов', name: 'Открытый борт · 40 м³ · 5 т', color: '#dfe4e7', radius: 2.5 },
  { id: 'truck_flatbed', cat: 'trucks', kind: 'truck_template', truckId: 'truck_flatbed', group: 'Типы кузовов', name: 'Трал · 12 т', color: '#cfd5d9', radius: 2.5 },
  { id: 'truck_container', cat: 'trucks', kind: 'truck_template', truckId: 'truck_container', group: 'Типы кузовов', name: 'Контейнер 20 футов · 33,2 м³ · 20 т', color: '#8fa1ad', radius: 2.5 },
  { id: 'truck_container40', cat: 'trucks', kind: 'truck_template', truckId: 'truck_container40', group: 'Типы кузовов', name: 'Контейнер 40′ High Cube · 76,3 м³ · 2,70 м · 26 т', color: '#6f8ca0', radius: 2.5 },

  /* ----- склад: паллеты и коробки ----- */
  { id: 'wh_pallet_euro', cat: 'warehouse', kind: 'wh_pallet_euro', group: 'Паллеты', name: 'Европаллет 1200×800', color: '#b98a55', radius: 0.6, baseW: 1.2, baseL: 0.8, baseH: 0.144 },
  { id: 'wh_pallet_us', cat: 'warehouse', kind: 'wh_pallet_us', group: 'Паллеты', name: 'Американский паллет 48×40"', color: '#c19a67', radius: 0.61, baseW: 1.219, baseL: 1.016, baseH: 0.14 },
  { id: 'wh_box_postal', cat: 'warehouse', kind: 'wh_box_postal', group: 'Квадратные коробки', name: 'Коробка 10×10×10', color: '#d8c19d', radius: 0.05, baseW: 0.1, baseL: 0.1, baseH: 0.1 },
  { id: 'wh_box_tall', cat: 'warehouse', kind: 'wh_box_tall', group: 'Квадратные коробки', name: 'Коробка 20×20×20', color: '#c3915c', radius: 0.1, baseW: 0.2, baseL: 0.2, baseH: 0.2 },
  { id: 'wh_box_small', cat: 'warehouse', kind: 'wh_box_small', group: 'Квадратные коробки', name: 'Коробка 30×30×30', color: '#c89a63', radius: 0.15, baseW: 0.3, baseL: 0.3, baseH: 0.3 },
  { id: 'wh_box_med', cat: 'warehouse', kind: 'wh_box_med', group: 'Квадратные коробки', name: 'Коробка 40×40×40', color: '#c89a63', radius: 0.2, baseW: 0.4, baseL: 0.4, baseH: 0.4 },
  { id: 'wh_box_flat', cat: 'warehouse', kind: 'wh_box_flat', group: 'Квадратные коробки', name: 'Коробка 50×50×50', color: '#c9a06c', radius: 0.25, baseW: 0.5, baseL: 0.5, baseH: 0.5 },
  { id: 'wh_box_big', cat: 'warehouse', kind: 'wh_box_big', group: 'Квадратные коробки', name: 'Коробка 60×60×60', color: '#c89a63', radius: 0.3, baseW: 0.6, baseL: 0.6, baseH: 0.6 },
  { id: 'wh_box_big_flat', cat: 'warehouse', kind: 'wh_box_big_flat', group: 'Квадратные коробки', name: 'Коробка 70×70×70', color: '#c79b66', radius: 0.35, baseW: 0.7, baseL: 0.7, baseH: 0.7 },
  { id: 'wh_box_big_tall', cat: 'warehouse', kind: 'wh_box_big_tall', group: 'Квадратные коробки', name: 'Коробка 80×80×80', color: '#b98550', radius: 0.4, baseW: 0.8, baseL: 0.8, baseH: 0.8 },
  { id: 'wh_box_wide', cat: 'warehouse', kind: 'wh_box_wide', group: 'Квадратные коробки', name: 'Коробка 90×90×90', color: '#c89a63', radius: 0.45, baseW: 0.9, baseL: 0.9, baseH: 0.9 },
  { id: 'wh_box_long', cat: 'warehouse', kind: 'wh_box_long', group: 'Квадратные коробки', name: 'Коробка 100×100×100', color: '#c3915c', radius: 0.5, baseW: 1.0, baseL: 1.0, baseH: 1.0 },

  /* ----- столбы и балки (несущие конструкции под потолок) ----- */
  { id: 'column_square_white', cat: 'structure', kind: 'column_square_white', group: 'Колонны', name: 'Колонна квадратная белая', color: '#ece8e0', radius: 0.17, baseW: 0.34, baseL: 0.34, baseH: 2.5 },
  { id: 'column_square_concrete', cat: 'structure', kind: 'column_square_concrete', group: 'Колонны', name: 'Колонна квадратная бетонная', color: '#9b9a94', radius: 0.21, baseW: 0.42, baseL: 0.42, baseH: 2.5 },
  { id: 'column_round_white', cat: 'structure', kind: 'column_round_white', group: 'Колонны', name: 'Колонна круглая белая', color: '#f0ece4', radius: 0.16, baseW: 0.32, baseL: 0.32, baseH: 2.5 },
  { id: 'column_round_concrete', cat: 'structure', kind: 'column_round_concrete', group: 'Колонны', name: 'Колонна круглая бетонная', color: '#a3a29c', radius: 0.19, baseW: 0.38, baseL: 0.38, baseH: 2.5 },
  { id: 'column_round_dark', cat: 'structure', kind: 'column_round_dark', group: 'Колонны', name: 'Колонна круглая графит', color: '#3f4348', radius: 0.17, baseW: 0.34, baseL: 0.34, baseH: 2.5 },
  { id: 'column_i_metal', cat: 'structure', kind: 'column_i_metal', group: 'Колонны', name: 'Колонна двутавр металлическая', color: '#7b838a', radius: 0.15, baseW: 0.26, baseL: 0.3, baseH: 2.5 },
  { id: 'column_wood', cat: 'structure', kind: 'column_wood', group: 'Колонны', name: 'Колонна деревянная', color: '#9b7b55', radius: 0.14, baseW: 0.28, baseL: 0.28, baseH: 2.5 },
  { id: 'column_brick', cat: 'structure', kind: 'column_brick', group: 'Колонны', name: 'Колонна кирпичная', color: '#9e6b52', radius: 0.21, baseW: 0.42, baseL: 0.42, baseH: 2.5 },
  { id: 'column_slim_white', cat: 'structure', kind: 'column_slim_white', group: 'Колонны', name: 'Колонна узкая белая', color: '#ece9e3', radius: 0.11, baseW: 0.22, baseL: 0.22, baseH: 2.5 },
  { id: 'column_capital', cat: 'structure', kind: 'column_capital', group: 'Колонны', name: 'Колонна с капителью', color: '#dfd8ca', radius: 0.23, baseW: 0.46, baseL: 0.46, baseH: 2.5 },
  { id: 'beam_wood', cat: 'structure', kind: 'beam_wood', group: 'Балки', name: 'Балка деревянная', color: '#8b6a45', radius: 1.5, baseW: 3.0, baseL: 0.22, baseH: 0.28, ceil: true },
  { id: 'beam_wood_dark', cat: 'structure', kind: 'beam_wood_dark', group: 'Балки', name: 'Балка деревянная тёмная', color: '#4a392b', radius: 1.5, baseW: 3.0, baseL: 0.22, baseH: 0.28, ceil: true },
  { id: 'beam_metal_i', cat: 'structure', kind: 'beam_metal_i', group: 'Балки', name: 'Балка металлическая двутавр', color: '#7d858c', radius: 1.5, baseW: 3.0, baseL: 0.2, baseH: 0.3, ceil: true },
  { id: 'beam_metal_round', cat: 'structure', kind: 'beam_metal_round', group: 'Балки', name: 'Балка металлическая круглая', color: '#8d949b', radius: 1.5, baseW: 3.0, baseL: 0.16, baseH: 0.16, ceil: true },
  { id: 'beam_concrete', cat: 'structure', kind: 'beam_concrete', group: 'Балки', name: 'Балка бетонная', color: '#a2a19b', radius: 1.6, baseW: 3.2, baseL: 0.32, baseH: 0.36, ceil: true },
  { id: 'beam_white', cat: 'structure', kind: 'beam_white', group: 'Балки', name: 'Балка белая', color: '#eeebe4', radius: 1.5, baseW: 3.0, baseL: 0.22, baseH: 0.26, ceil: true },
  { id: 'beam_black', cat: 'structure', kind: 'beam_black', group: 'Балки', name: 'Балка чёрная', color: '#2c2f33', radius: 1.5, baseW: 3.0, baseL: 0.2, baseH: 0.26, ceil: true },
  { id: 'beam_double', cat: 'structure', kind: 'beam_double', group: 'Балки', name: 'Балка двойная', color: '#8b6a45', radius: 1.5, baseW: 3.0, baseL: 0.46, baseH: 0.28, ceil: true },
  { id: 'beam_wood_round', cat: 'structure', kind: 'beam_wood_round', group: 'Балки', name: 'Балка деревянная круглая', color: '#9a7954', radius: 1.5, baseW: 3.0, baseL: 0.2, baseH: 0.2, ceil: true },
  { id: 'beam_led', cat: 'structure', kind: 'beam_led', group: 'Балки', name: 'Балка-короб с подсветкой', color: '#d8d2c6', radius: 1.5, baseW: 3.0, baseL: 0.28, baseH: 0.24, ceil: true },
  { id: 'roof_flat', cat: 'roofs', kind: 'roof_flat', group: 'Формы крыш', name: 'Крыша плоская', color: '#707880', radius: 3.0, baseW: 6, baseL: 8, baseH: 0.15, ceil: true },
  { id: 'roof_shed', cat: 'roofs', kind: 'roof_shed', group: 'Формы крыш', name: 'Крыша односкатная', color: '#8a5a45', radius: 3.0, baseW: 6, baseL: 8, baseH: 3.46, ceil: true },
  { id: 'roof_gable', cat: 'roofs', kind: 'roof_gable', group: 'Формы крыш', name: 'Крыша двускатная', color: '#6b4a3a', radius: 3.0, baseW: 6, baseL: 8, baseH: 1.73, ceil: true },
  { id: 'roof_hip', cat: 'roofs', kind: 'roof_hip', group: 'Формы крыш', name: 'Крыша вальмовая', color: '#4e5a63', radius: 3.0, baseW: 6, baseL: 8, baseH: 1.73, ceil: true },
  { id: 'roof_pyramid', cat: 'roofs', kind: 'roof_pyramid', group: 'Формы крыш', name: 'Крыша шатровая', color: '#7a4a3a', radius: 3.0, baseW: 6, baseL: 8, baseH: 1.73, ceil: true },
  { id: 'roof_arch', cat: 'roofs', kind: 'roof_arch', group: 'Формы крыш', name: 'Крыша арочная', color: '#9aa3a8', radius: 3.0, baseW: 6, baseL: 8, baseH: 3.0, ceil: true }
];

const TRUCK_MODELS = [
  { id: 'truck_atego', name: 'Atego 818', L: 7.01, W: 2.48, H: 2.50, vol: 42, payload: 4, pallets: 16, cabLen: 1.95, wheelR: 0.42, van: false, color: '#f1f2f3' },
  { id: 'truck_isuzu', name: 'ISUZU', L: 6.18, W: 2.48, H: 2.40, vol: 36, payload: 4, pallets: 15, cabLen: 1.90, wheelR: 0.40, van: false, color: '#eceef0' },
  { id: 'truck_man', name: 'MAN TGL 12.250', L: 7.45, W: 2.43, H: 2.50, vol: 45, payload: 6, pallets: 18, cabLen: 2.00, wheelR: 0.44, van: false, color: '#c7d2dc' },
  { id: 'truck_sprinter_311', name: 'Sprinter 311', L: 4.30, W: 1.75, H: 1.90, vol: 14, payload: 1.5, pallets: 3, cabLen: 1.55, wheelR: 0.35, van: true, arches: true, archFrom: 2.40, archWidth: 1.30, archLen: 0.70, color: '#f3f4f5' },
  { id: 'truck_sprinter_316', name: 'Sprinter 316 LONG', L: 4.60, W: 1.75, H: 1.90, vol: 15, payload: 1.5, pallets: 3, cabLen: 1.55, wheelR: 0.35, van: true, arches: true, archFrom: 2.40, archWidth: 1.30, archLen: 0.70, color: '#dfe6ec' },
  { id: 'truck_universal', name: 'Универсальный кузов', L: 6.00, W: 2.45, H: 2.50, vol: 36.75, payload: 5, pallets: 15, cabLen: 1.95, wheelR: 0.43, van: false, adjustable: true, color: '#eef1f4' },
  { id: 'truck_tent', name: 'Тент 10 т', L: 7.70, W: 2.45, H: 2.60, vol: 49, payload: 10, pallets: 20, cabLen: 1.95, wheelR: 0.44, van: false, bodyType: 'tent', bodyColor: '#b7c2ca', color: '#f1f2f3' },
  { id: 'truck_reefer', name: 'Рефрижератор 5 т', L: 6.20, W: 2.40, H: 2.40, vol: 35, payload: 5, pallets: 15, cabLen: 1.95, wheelR: 0.42, van: false, bodyType: 'reefer', bodyColor: '#eef2f5', color: '#f4f5f6' },
  { id: 'truck_iso', name: 'Изотермический 3,5 т', L: 5.20, W: 2.20, H: 2.20, vol: 25, payload: 3.5, pallets: 11, cabLen: 1.90, wheelR: 0.41, van: false, bodyType: 'iso', bodyColor: '#e2e8eb', color: '#f1f3f4' },
  { id: 'truck_open', name: 'Открытый борт 5 т', L: 6.50, W: 2.45, H: 2.50, vol: 40, payload: 5, pallets: 16, cabLen: 1.95, wheelR: 0.43, van: false, bodyType: 'open', bodyColor: '#dfe4e7', color: '#eef0f2' },
  { id: 'truck_flatbed', name: 'Трал 12 т', L: 9.00, W: 2.50, H: 1.20, vol: 27, payload: 12, pallets: 20, cabLen: 2.00, wheelR: 0.44, van: false, bodyType: 'flatbed', bodyColor: '#cfd5d9', color: '#d7dde1' },
  { id: 'truck_container', name: 'Контейнер 20 футов', L: 5.90, W: 2.35, H: 2.39, vol: 33.2, payload: 20, pallets: 11, cabLen: 2.00, wheelR: 0.43, van: false, bodyType: 'container', bodyColor: '#8fa1ad', color: '#f0f2f4' },
  { id: 'truck_container40', name: 'Контейнер 40 футов High Cube', L: 12.03, W: 2.35, H: 2.70, vol: 76.3, payload: 26, pallets: 24, cabLen: 2.00, wheelR: 0.43, van: false, bodyType: 'container', bodyColor: '#6f8ca0', color: '#f0f2f4' }
];
const EDITABLE_FURNITURE_CATS = new Set(['tables', 'chairs', 'soft', 'storage', 'home', 'equipment', 'warehouse', 'roofs']);
function defaultBaseHeight(it) {
  const k = it.kind;
  if (k.startsWith('table_') || k === 'dining_table') return 0.78;
  if (k.startsWith('bed_') || k === 'daybed') return 0.60;
  if (k.startsWith('sofa') || k === 'armchair' || k === 'lounge') return 0.85;
  if (k === 'pouf') return 0.42;
  if (k === 'bench') return 0.45;
  if (k === 'bar_stool') return 1.05;
  if (k.startsWith('chair') || k.startsWith('stool') || k === 'reception_desk' || k === 'tribune') return 0.95;
  if (k === 'fridge') return 1.85;
  if (k === 'kitchen_set') return 2.10;
  if (k === 'sink_basin') return 0.85;
  if (k === 'toilet') return 0.80;
  if (k.startsWith('home_')) return 1.00;
  if (it.cat === 'equipment') {
    if (k.startsWith('monitor')) return 0.42;
    if (k === 'laptop') return 0.05;
    if (k === 'printer_office' || k === 'printer') return 0.36;
    if (k === 'scanner') return 0.14;
    if (k === 'system_unit') return 0.45;
    if (k === 'water_cooler') return 1.05;
    if (k === 'coffee_machine' || k === 'microwave') return 0.34;
    if (k === 'phone_office' || k === 'speaker_bt' || k === 'proj_office') return 0.16;
    if (k === 'safe') return 0.60;
    if (k === 'trash_bin') return 0.55;
    if (k === 'fire_extinguisher') return 0.60;
    return 0.45;
  }
  if (it.cat === 'warehouse') return it.baseH || 0.3;
  return 0.80;
}
for (const it of CATALOG) {
  if (!EDITABLE_FURNITURE_CATS.has(it.cat)) continue;
  if (it.baseW == null) it.baseW = it.footW || Math.max(0.3, (it.radius || 0.35) * 2);
  if (it.baseL == null) it.baseL = it.footL || Math.max(0.3, (it.radius || 0.35) * 2);
  if (it.baseH == null) it.baseH = defaultBaseHeight(it);
}
function defaultWeightForItem(it) {
  if (it.weight != null) return it.weight;
  const k = it.kind;
  if (it.cat === 'warehouse') {
    if (k.includes('pallet')) return k.includes('euro') ? 25 : 30;
    return Math.max(1, Math.round((it.baseW || 0.4) * (it.baseL || 0.4) * (it.baseH || 0.4) * 110));
  }
  if (it.cat === 'tables') return 30;
  if (it.cat === 'chairs') return 8;
  if (it.cat === 'soft') return 55;
  if (it.cat === 'storage') return 65;
  if (it.cat === 'home') return 45;
  if (it.cat === 'equipment') return 8;
  if (it.cat === 'decor') return 3;
  if (it.cat === 'light') return 3;
  if (it.cat === 'transport') return 500;
  if (it.cat === 'stairs') return 120;
  if (it.cat === 'structure') return 150;
  if (it.cat === 'roofs') return 450;
  return 10;
}

/* ----- новые разделы: 100 обоев, 50 предметов интерьера, шкафы, кухни, ванные, настенные бра, LED ----- */
(() => {
  const wf = ['Вертикальная полоса', 'Горошек', 'Ромбы', 'Шеврон', 'Трельяж', 'Чешуя', 'Волны', 'Листья', 'Цветы', 'Клетка'];
  const pal = ['#e6dccb', '#dfe7e3', '#e8d5c8', '#d6dbe6', '#e5dfd2', '#d2c9bc', '#e9d9cf', '#cfd9cf', '#dcd4e2', '#e4dccb'];
  for (let i = 1; i <= 100; i++) {
    const f = (i - 1) % 10, v = Math.floor((i - 1) / 10);
    CATALOG.push({ id: 'wall_wp_' + i, cat: 'walls', kind: 'wall_wp', finish: 'wp_gen_' + i, group: 'Обои · 100 рисунков', name: 'Обои · ' + wf[f] + ' · ' + (v + 1), color: pal[(f + v) % pal.length], radius: 0.4 });
  }
  const push = (id, cat, kind, group, name, color, W, L, H, extra = {}) => CATALOG.push({ id, cat, kind, group, name, color, radius: Math.max(W || 0.4, L || 0.4) * 0.55, baseW: W, baseL: L, baseH: H, ...extra });
  const decor = (n, group, name, color, W, L, H) => push('int_' + n, 'decor', 'int_' + n, group, name, color, W, L, H);
  // Шторы — 10
  const curNames = ['Шторы классические', 'Шторы лён', 'Шторы блэкаут', 'Шторы вуаль', 'Шторы с ламбрекеном', 'Шторы римские', 'Шторы в пол', 'Шторы двухцветные', 'Шторы лофт', 'Шторы для спальни'];
  const curCols = ['#b7a58d', '#9aa7a3', '#c4a69b', '#e2d7c4', '#7e8a96', '#b9b2a2', '#8f7f6d', '#a7b2b3', '#6e747d', '#d8c9b2'];
  curNames.forEach((n, i) => decor('curtain_' + (i + 1), 'Шторы и гардины', n, curCols[i], 1.45, 0.28, 2.5));
  // Телевизоры — 8
  decor('tv_1', 'Телевизоры', 'Телевизор 43″', '#1d1f22', 0.85, 0.28, 0.95);
  decor('tv_2', 'Телевизоры', 'Телевизор 55″', '#181a1d', 1.0, 0.3, 1.1);
  decor('tv_3', 'Телевизоры', 'Телевизор 65″', '#202226', 1.2, 0.32, 1.25);
  decor('tv_4', 'Телевизоры', 'Телевизор 75″', '#17191c', 1.45, 0.34, 1.35);
  decor('tv_5', 'Телевизоры', 'Телевизор на тумбе', '#5a4633', 1.3, 0.45, 1.1);
  decor('tv_6', 'Телевизоры', 'Телевизор ретро', '#8a6748', 0.7, 0.42, 0.8);
  decor('tv_7', 'Телевизоры', 'Телевизор с саундбаром', '#23262a', 1.25, 0.34, 1.05);
  decor('tv_8', 'Телевизоры', 'Телевизор на кронштейне', '#2a2d31', 1.1, 0.42, 1.4);
  // Зеркала — 6
  decor('mirror_1', 'Зеркала в раме', 'Зеркало в раме дуб', '#9a7650', 0.85, 0.2, 1.8);
  decor('mirror_2', 'Зеркала в раме', 'Зеркало в раме графит', '#3d3a36', 0.85, 0.2, 1.85);
  decor('mirror_3', 'Зеркала в раме', 'Зеркало арочное', '#c9b08a', 0.9, 0.2, 1.9);
  decor('mirror_4', 'Зеркала в раме', 'Зеркало в раме золото', '#b48a47', 0.8, 0.2, 1.8);
  decor('mirror_5', 'Зеркала в раме', 'Зеркало с полкой', '#7a5a40', 0.85, 0.26, 1.8);
  decor('mirror_6', 'Зеркала в раме', 'Зеркало-трельяж', '#8a6748', 1.3, 0.25, 1.75);
  // Ширмы — 4
  decor('screen_1', 'Ширмы и перегородки', 'Ширма лофт', '#4a4038', 1.7, 0.48, 1.8);
  decor('screen_2', 'Ширмы и перегородки', 'Ширма тканевая', '#a8b3a1', 1.6, 0.45, 1.75);
  decor('screen_3', 'Ширмы и перегородки', 'Ширма бамбук', '#b98e58', 1.7, 0.46, 1.8);
  decor('screen_4', 'Ширмы и перегородки', 'Ширма 4 секции', '#d8cbb4', 1.9, 0.52, 1.75);
  // Вешалки — 4
  decor('rack_1', 'Вешалки', 'Вешалка напольная', '#3a2f25', 0.5, 0.5, 1.75);
  decor('rack_2', 'Вешалки', 'Вешалка с полкой', '#6f5339', 0.55, 0.55, 1.8);
  decor('rack_3', 'Вешалки', 'Вешалка-стойка', '#2d3034', 0.48, 0.48, 1.8);
  decor('rack_4', 'Вешалки', 'Вешалка для гостей', '#a38663', 0.52, 0.52, 1.75);
  // Пуфы — 4
  decor('pouf_1', 'Пуфы и банкетки', 'Пуф круглый велюр', '#7f5f76', 0.55, 0.55, 0.45);
  decor('pouf_2', 'Пуфы и банкетки', 'Пуф квадратный', '#b5a38d', 0.55, 0.55, 0.45);
  decor('pouf_3', 'Пуфы и банкетки', 'Пуф с ушками', '#c9bda9', 0.55, 0.55, 0.55);
  decor('pouf_4', 'Пуфы и банкетки', 'Банкетка мягкая', '#6b7568', 1.0, 0.45, 0.65);
  // Аквариумы — 4
  decor('aqua_1', 'Аквариумы и террариумы', 'Аквариум 60 л', '#2b5f78', 0.8, 0.36, 1.1);
  decor('aqua_2', 'Аквариумы и террариумы', 'Аквариум 120 л', '#2b5f78', 0.95, 0.42, 1.3);
  decor('aqua_3', 'Аквариумы и террариумы', 'Аквариум на тумбе', '#4c3e32', 0.95, 0.42, 1.4);
  decor('aqua_4', 'Аквариумы и террариумы', 'Террариум', '#6b5138', 0.75, 0.4, 0.85);
  // Арт — 4
  decor('art_1', 'Арт и постеры', 'Картина на мольберте', '#c96b52', 0.75, 0.38, 1.65);
  decor('art_2', 'Арт и постеры', 'Постер в раме', '#4f7a8a', 0.72, 0.35, 1.65);
  decor('art_3', 'Арт и постеры', 'Арт-панель', '#b68c5e', 0.85, 0.35, 1.7);
  decor('art_4', 'Арт и постеры', 'Скульптура на тумбе', '#c6b7a2', 0.6, 0.6, 1.7);
  // Камины — 2
  decor('fire_1', 'Камины', 'Камин электрический', '#d9d2c6', 1.2, 0.36, 1.1);
  decor('fire_2', 'Камины', 'Биокамин', '#22252a', 0.9, 0.3, 0.95);
  // Аксессуары — 4
  decor('acc_1', 'Аксессуары', 'Этажерка для растений', '#8a6748', 0.52, 0.45, 1.5);
  decor('acc_2', 'Аксессуары', 'Зонтница', '#4b3f35', 0.4, 0.4, 0.6);
  decor('acc_3', 'Аксессуары', 'Глобус на подставке', '#c9b28a', 0.46, 0.46, 0.85);
  decor('acc_4', 'Аксессуары', 'Клетка декоративная', '#b58a49', 0.42, 0.42, 1.0);
  // Шкафы для комнат — 12
  const cabs = [
    ['cabx_1', 'Шкаф выдвижной с зеркалом', '#ded6c8', 1.2, 0.6, 2.1],
    ['cabx_2', 'Шкаф-купе 2 двери', '#b9ad9b', 1.4, 0.62, 2.2],
    ['cabx_3', 'Шкаф-купе 3 двери', '#d9d3c8', 1.8, 0.62, 2.2],
    ['cabx_4', 'Угловой шкаф', '#a38663', 1.5, 0.6, 2.1],
    ['cabx_5', 'Прихожая с крючками', '#e2dacc', 1.2, 0.42, 2.1],
    ['cabx_6', 'Комод с ящиками', '#9a7650', 1.1, 0.52, 1.0],
    ['cabx_7', 'Шкаф для белья', '#e9e4da', 1.2, 0.55, 1.9],
    ['cabx_8', 'Шкаф с антресолью', '#6f5339', 1.3, 0.58, 2.2],
    ['cabx_9', 'Витрина с подсветкой', '#e7dfd0', 1.2, 0.55, 2.0],
    ['cabx_10', 'Шкаф детский', '#8fb4c9', 1.0, 0.52, 1.7],
    ['cabx_11', 'Шкаф-пенал', '#c9b79d', 0.6, 0.5, 2.0],
    ['cabx_12', 'Гардеробный шкаф', '#b8a58b', 1.6, 0.65, 2.2]
  ];
  cabs.forEach(([k, n, c, W, L, H]) => push(k, 'storage', k, 'Шкафы для комнат', n, c, W, L, H));
  // Кухни — 8
  const kits = [
    ['kx_1', 'Кухня прямая', '#e7e1d6', 2.4, 1.2, 2.2],
    ['kx_2', 'Кухня угловая (Г)', '#d9d2c6', 2.8, 1.8, 2.2],
    ['kx_3', 'Кухня П-образная', '#e4dfd5', 3.0, 1.8, 2.2],
    ['kx_4', 'Кухня с островом', '#cfd4d2', 2.8, 1.6, 2.2],
    ['kx_5', 'Кухня компактная', '#bfc7c9', 1.9, 1.1, 2.2],
    ['kx_6', 'Кухня с барной стойкой', '#4b4f54', 2.8, 1.4, 2.2],
    ['kx_7', 'Кухня лофт', '#5b5148', 2.8, 1.4, 2.2],
    ['kx_8', 'Кухня классика', '#e9e2d4', 2.6, 1.3, 2.3]
  ];
  kits.forEach(([k, n, c, W, L, H]) => push(k, 'home', k, 'Кухни · формы', n, c, W, L, H));
  // Ванная — 12
  const baths = [
    ['bathx_1', 'Ванна отдельностоящая', '#f4f2ed', 0.85, 1.7, 0.75],
    ['bathx_2', 'Ванна овальная', '#eef0ef', 0.95, 1.55, 0.75],
    ['bathx_3', 'Ванна угловая', '#f2f0ea', 1.4, 1.4, 0.75],
    ['bathx_4', 'Ванна с гидромассажем', '#e9ecec', 0.9, 1.7, 0.85],
    ['bathx_5', 'Унитаз подвесной', '#f7f6f2', 0.45, 0.6, 0.55],
    ['bathx_6', 'Унитаз компакт', '#f4f2ed', 0.42, 0.7, 0.82],
    ['bathx_7', 'Инсталляция с унитазом', '#ebe9e3', 0.55, 0.75, 0.95],
    ['bathx_8', 'Раковина-тюльпан', '#f5f3ee', 0.45, 0.45, 0.9],
    ['bathx_9', 'Тумба с раковиной дуб', '#9a7650', 1.0, 0.55, 0.95],
    ['bathx_10', 'Душевая угловая', '#d8dfe1', 1.0, 1.0, 2.1],
    ['bathx_11', 'Душевая walk-in', '#cfd8db', 0.9, 1.5, 2.0],
    ['bathx_12', 'Душевая с тропическим душем', '#d3dcde', 1.0, 1.2, 2.1]
  ];
  baths.forEach(([k, n, c, W, L, H]) => push(k, 'home', k, 'Ванная · дизайн', n, c, W, L, H));
  // Настенные светильники — 12
  const scs = [
    ['Бра цилиндр', '#f2d9a6', 0.32, 0.34, 1.75], ['Бра шар', '#f4e3c2', 0.32, 0.36, 1.75],
    ['Бра конус', '#efd5a0', 0.34, 0.36, 1.75], ['Бра складка', '#f6e7c8', 0.36, 0.38, 1.75],
    ['Бра двойное', '#f0d7a2', 0.42, 0.32, 1.72], ['Бра латунь', '#f7e3b5', 0.28, 0.34, 1.78],
    ['Бра лофт', '#ffd98f', 0.26, 0.38, 1.75], ['Бра минимал', '#fff0d2', 0.48, 0.22, 1.8],
    ['Бра свеча', '#f6dfb1', 0.28, 0.36, 1.78], ['Бра кольцо', '#f2d7a2', 0.4, 0.4, 1.75],
    ['Бра с абажуром', '#f8ead0', 0.38, 0.38, 1.72], ['Бра поворотное', '#f3dfb8', 0.36, 0.38, 1.75]
  ];
  scs.forEach(([n, c, W, H, sill], i) => CATALOG.push({ id: 'sconce_' + (i + 1), cat: 'light', kind: 'walldecor', mount: 'wall', style: 'sc_' + (i + 1), group: 'Настенные светильники', name: n, color: c, width: W, height: H, sill, radius: 0.25 }));
  // LED-лента — 2
  CATALOG.push({ id: 'led_perimeter', cat: 'light', kind: 'led_loop', group: 'LED-лента', name: 'LED-лента · по периметру комнаты', color: '#ffd27a', radius: 1.0, baseW: 2, baseL: 2 });
  CATALOG.push({ id: 'led_points', cat: 'light', kind: 'led_seg', group: 'LED-лента', name: 'LED-лента · точечно (отрезок)', color: '#ffd27a', radius: 0.5, baseW: 1, baseL: 0.045 });
})();

for (const it of CATALOG) { if (it.weight == null) it.weight = defaultWeightForItem(it); }
for (const it of CATALOG) {
  if (!['walls', 'floors', 'doors', 'windows', 'trucks'].includes(it.cat)) {
    OBJECT_META[it.kind] = { name: it.name, radius: it.radius || 0.5, color: it.color };
  }
}
const ROOM_TEMPLATES = {
  room_office: {
    name: 'Кабинет руководителя', W: 4.8, D: 4.0, H: 2.75, floor: 'floor_herring_oak', wall: '#e6dccb',
    door: { side: 's', t: 0.28, id: 'door_solid_oak' },
    windows: [{ side: 'n', t: 0.5, id: 'window_office', width: 1.6, height: 1.4, sill: 0.9 }],
    objects: [
      ['rug_rect', 2.5, 2.25, 0, '#8b4038'],
      ['table_director_long', 2.6, 1.55, 0, '#8b6a45'],
      ['chair_director', 2.6, 0.78, 0, '#3b4650'],
      ['chair_office', 2.15, 2.35, 180, '#3b4650'],
      ['chair_office', 3.05, 2.35, 180, '#3b4650'],
      ['cabinet', 0.55, 1.05, 0, '#7a5c40'],
      ['bookshelf', 0.45, 2.95, 0, '#6f5339'],
      ['sofa2', 4.25, 2.45, 270, '#6b7568'],
      ['plant_fig', 3.95, 3.62, 0, '#3f7a4b'],
      ['floor_clock', 0.55, 3.55, 0, '#6d4d33'],
      ['decor_books', 0.95, 0.55, 0, '#7a3d35']
    ]
  },
  room_bedroom: {
    name: 'Спальня', W: 4.2, D: 4.6, H: 2.7, floor: 'floor_lam_light', wall: '#d9cfc0',
    door: { side: 's', t: 0.18, id: 'door_solid_white' },
    windows: [{ side: 'n', t: 0.62, id: 'window_office', width: 1.5, height: 1.4, sill: 0.9 }],
    objects: [
      ['rug_round', 2.15, 3.2, 0, '#8a6d55'],
      ['bed_double', 2.1, 1.25, 0, '#7b8794'],
      ['office_nightstand', 1.15, 0.38, 0, '#8b6a45'],
      ['office_nightstand', 3.05, 0.38, 0, '#8b6a45'],
      ['wardrobe_wide', 3.15, 4.18, 180, '#a38663'],
      ['dresser', 0.62, 2.25, 0, '#8b6a45'],
      ['mirror', 0.5, 3.35, 90, '#b9a17f'],
      ['plant_slim', 3.85, 3.55, 0, '#4f8557'],
      ['decor_books', 3.75, 2.3, 0, '#7a3d35']
    ]
  },
  room_living: {
    name: 'Гостиная', W: 5.2, D: 4.4, H: 2.75, floor: 'floor_oak', wall: '#d7cbbb',
    door: { side: 's', t: 0.82, id: 'door_solid_oak' },
    windows: [{ side: 'n', t: 0.5, id: 'window_panoramic_wide', width: 2.2, height: 1.5, sill: 0.85 }, { side: 'e', t: 0.45, id: 'window_office', width: 1.4, height: 1.4, sill: 0.9 }],
    objects: [
      ['rug_rect', 2.3, 2.45, 0, '#7d6f5f'],
      ['sofa3', 2.25, 0.85, 0, '#6b7a72'],
      ['armchair', 0.95, 2.45, 90, '#7a5f4e'],
      ['armchair', 4.15, 2.45, 270, '#7a5f4e'],
      ['table_coffee', 2.55, 2.45, 0, '#7a5a3f'],
      ['tv_stand', 2.55, 4.05, 180, '#5c4532'],
      ['plant_fig', 4.7, 3.85, 0, '#3f7a4b'],
      ['plant_slim', 0.55, 3.7, 0, '#4f8557'],
      ['floor_clock', 4.7, 0.45, 0, '#6d4d33'],
      ['decor_books', 0.65, 0.6, 0, '#7a3d35']
    ]
  },
  room_kitchen: {
    name: 'Кухня', W: 4.0, D: 3.4, H: 2.7, floor: 'floor_tile_beige', wall: '#f0ede6', wallFinish: 'tile_kitchen_white',
    door: { side: 's', t: 0.2, id: 'door_solid_white' },
    windows: [{ side: 'n', t: 0.45, id: 'window_office', width: 1.4, height: 1.3, sill: 1.0 }],
    objects: [
      ['kitchen_set', 1.2, 0.52, 0, '#e7e3dc'],
      ['fridge', 3.55, 0.55, 0, '#dfe3e6'],
      ['dining_table', 2.55, 2.2, 0, '#8b6a45'],
      ['chair_soft', 2.15, 2.95, 180, '#6d7a86'],
      ['chair_soft', 2.95, 2.95, 180, '#6d7a86'],
      ['chair_soft', 2.15, 1.45, 0, '#6d7a86'],
      ['chair_soft', 2.95, 1.45, 0, '#6d7a86'],
      ['decor_books', 0.55, 2.95, 0, '#7a3d35'],
      ['basket', 3.62, 2.85, 0, '#b68c5e']
    ]
  },
  room_bath: {
    name: 'Ванная', W: 2.8, D: 2.6, H: 2.55, floor: 'floor_tile_white', wall: '#eef0ed', wallFinish: 'tile_subway',
    door: { side: 's', t: 0.78, id: 'door_solid_white', width: 0.8 },
    windows: [{ side: 'n', t: 0.36, id: 'window_office', width: 0.8, height: 0.9, sill: 1.2 }],
    objects: [
      ['bath_tub', 0.95, 0.55, 0, '#f4f2ed'],
      ['toilet', 2.35, 0.55, 0, '#f2efe9'],
      ['bath_sink_cabinet', 0.68, 1.92, 180, '#efece6'],
      ['mirror', 2.42, 1.82, 270, '#b9a17f'],
      ['basket', 1.62, 2.08, 0, '#b68c5e'],
      ['plant_cactus', 2.42, 1.18, 0, '#4f8f58']
    ]
  },
  room_kids: {
    name: 'Детская', W: 3.8, D: 4.2, H: 2.65, floor: 'floor_lam_white', wall: '#b5c1a6', wallFinish: 'wp_floral_green',
    door: { side: 's', t: 0.22, id: 'door_solid_white' },
    windows: [{ side: 'n', t: 0.58, id: 'window_office', width: 1.4, height: 1.3, sill: 1.0 }],
    objects: [
      ['rug_round', 1.9, 3.0, 0, '#8fae9a'],
      ['bed_single', 1.05, 1.15, 0, '#5f8fa3'],
      ['bed_single', 2.75, 1.15, 0, '#a56c7a'],
      ['table_rect', 1.9, 3.05, 0, '#c9a47b'],
      ['chair_soft', 1.9, 3.55, 180, '#5f8fa3'],
      ['wardrobe', 3.28, 2.5, 0, '#e3d8c6'],
      ['bookshelf', 0.45, 3.35, 0, '#b28b62'],
      ['decor_books', 2.95, 3.68, 0, '#7a3d35'],
      ['basket', 1.0, 3.78, 0, '#b68c5e']
    ]
  },
  room_meeting: {
    name: 'Переговорная', W: 5.6, D: 4.2, H: 2.8, floor: 'floor_lam_gray', wall: '#e4e0d8',
    door: { side: 's', t: 0.12, id: 'door_double', width: 1.4 },
    windows: [{ side: 'n', t: 0.54, id: 'window_panoramic', width: 2.4, height: 1.5, sill: 0.85 }],
    objects: [
      ['rug_rect', 2.9, 2.1, 0, '#55606a'],
      ['table_conference', 2.9, 2.15, 0, '#7b5b3f'],
      ['chair_conf', 1.95, 1.05, 0, '#3c4855'],
      ['chair_conf', 2.9, 1.05, 0, '#3c4855'],
      ['chair_conf', 3.85, 1.05, 0, '#3c4855'],
      ['chair_conf', 1.95, 3.25, 180, '#3c4855'],
      ['chair_conf', 2.9, 3.25, 180, '#3c4855'],
      ['chair_conf', 3.85, 3.25, 180, '#3c4855'],
      ['chair_conf', 1.05, 2.15, 90, '#3c4855'],
      ['chair_conf', 4.75, 2.15, 270, '#3c4855'],
      ['water_cooler', 5.15, 0.62, 0, '#d6dadd'],
      ['plant_fig', 0.6, 3.65, 0, '#3f7a4b'],
      ['plant_slim', 5.05, 3.65, 0, '#4f8557'],
      ['decor_books', 0.6, 0.6, 0, '#7a3d35']
    ]
  },
  room_reception: {
    name: 'Приёмная', W: 4.6, D: 4.0, H: 2.7, floor: 'floor_marble_beige', wall: '#e9e5dd',
    door: { side: 's', t: 0.48, id: 'door_office', width: 1.1 },
    windows: [{ side: 'n', t: 0.55, id: 'window_office_wide', width: 1.8, height: 1.4, sill: 0.9 }],
    objects: [
      ['rug_rect', 2.3, 2.55, 0, '#5b6470'],
      ['reception_desk', 2.2, 1.15, 0, '#e9e4da'],
      ['chair_office', 2.2, 0.5, 0, '#3f4b57'],
      ['chair_visitor', 1.65, 2.25, 180, '#4a5560'],
      ['chair_visitor', 2.75, 2.25, 180, '#4a5560'],
      ['sofa2', 3.88, 3.12, 270, '#4d6178'],
      ['table_coffee', 3.25, 3.12, 0, '#7a5a3f'],
      ['water_cooler', 0.55, 1.2, 0, '#d6dadd'],
      ['floor_clock', 0.55, 0.45, 0, '#6d4d33'],
      ['plant_fig', 0.55, 3.45, 0, '#3f7a4b'],
      ['decor_books', 0.55, 2.2, 0, '#7a3d35']
    ]
  },
  room_warehouse: {
    name: 'Склад', W: 5.0, D: 4.2, H: 3.0, floor: 'floor_concrete', wall: '#d7d2c8',
    door: { side: 's', t: 0.82, id: 'door_metal', width: 1.4, height: 2.2 },
    windows: [{ side: 'n', t: 0.22, id: 'window_narrow', width: 1.0, height: 0.7, sill: 1.6 }],
    objects: [
      ['wh_pallet_euro', 1.15, 1.15, 0, '#b98a55'],
      ['wh_pallet_euro', 2.4, 1.15, 0, '#b98a55'],
      ['wh_pallet_euro', 3.65, 1.15, 0, '#b98a55'],
      ['wh_pallet_euro', 1.15, 2.35, 0, '#b98a55'],
      ['wh_pallet_euro', 2.4, 2.35, 0, '#b98a55'],
      ['wh_pallet_euro', 3.65, 2.35, 0, '#b98a55'],
      ['wh_box_med', 0.7, 3.35, 0, '#c89a63'],
      ['wh_box_big', 1.45, 3.45, 0, '#c89a63'],
      ['wh_box_small', 2.15, 3.45, 0, '#c89a63'],
      ['wh_box_tall', 2.65, 3.25, 0, '#c3915c'],
      ['wh_pallet_us', 3.55, 3.35, 0, '#c19a67'],
      ['shelf_tall', 0.45, 0.55, 0, '#8b7a66'],
      ['archive_shelf', 4.55, 3.15, 270, '#8b7a66']
    ]
  },
  room_wardrobe: {
    name: 'Гардеробная', W: 3.4, D: 3.8, H: 2.6, floor: 'floor_lam_wenge', wall: '#cfc2ad',
    door: { side: 's', t: 0.5, id: 'door_solid_oak' },
    windows: [{ side: 'n', t: 0.5, id: 'window_narrow', width: 0.8, height: 1.0, sill: 1.3 }],
    objects: [
      ['rug_round', 1.65, 2.0, 0, '#8a6d55'],
      ['wardrobe', 0.75, 0.55, 0, '#c9b79d'],
      ['wardrobe', 1.65, 0.55, 0, '#b8a58b'],
      ['wardrobe', 2.55, 0.55, 0, '#c9b79d'],
      ['dresser', 2.78, 2.05, 0, '#a38663'],
      ['pouf', 1.45, 1.55, 0, '#8c7a6b'],
      ['bench', 1.65, 2.45, 0, '#7a5a3f'],
      ['mirror', 0.45, 2.85, 90, '#b9a17f'],
      ['basket', 2.85, 3.35, 0, '#b68c5e'],
      ['plant_slim', 0.45, 3.4, 0, '#4f8557'],
      ['decor_books', 2.85, 1.3, 0, '#7a3d35']
    ]
  }
};
/* ------- ЕЩЁ КАТЕГОРИИ: +50 материалов стен, +50 полов, +50 дверей, +50 окон, +50 офисных атрибутов;
   кухонные тумбы (50), сантехника (50), бытовая техника (50) — генерируются и сразу встраиваются в каталог ------- */
(() => {
  // +50 материалов стен (10 фактур × 5 вариантов), рисуются процедурно (wm_gen_N)
  const wmTypes = ['Плитка', 'Кирпич', 'Рейки', 'Штукатурка', 'Бетон', 'Мрамор', 'Дерево-рейки', 'Микроцемент', 'Клетка', 'Панели'];
  const wmCols = ['#e8e4dc', '#e6dccb', '#dfe3e6', '#8f887e', '#3c3f44'];
  let wmN = 0;
  for (let i = 0; i < 10; i++) for (let v = 0; v < 5; v++) {
    wmN++;
    CATALOG.push({ id: 'wall_wm_' + wmN, cat: 'walls', kind: 'wall_wm', finish: 'wm_gen_' + wmN, group: 'Материалы стен · 50', name: wmTypes[i] + ' · вариант ' + (v + 1), color: wmCols[v], radius: 0.4 });
  }
  // +50 полов
  const fPat = [['planks', 'Дубовый массив'], ['herringbone', 'Французская ёлочка'], ['tile', 'Плитка'], ['marble', 'Мрамор'], ['carpet', 'Ковролин'], ['terrazzo', 'Терраццо'], ['checker', 'Шахматная плитка'], ['plain', 'Ровный пол'], ['tile', 'Крупная плитка'], ['planks', 'Широкая планка']];
  const fCols = [['дуб', '#c49a6c'], ['серый', '#a8a29a'], ['орех', '#8d6e56'], ['светлый', '#d9cfc0'], ['графит', '#6b7075']];
  let fn = 0;
  for (const [pat, nm] of fPat) for (const [cn, col] of fCols) {
    fn++;
    CATALOG.push({ id: 'floor_gen_' + fn, cat: 'floors', kind: 'floor', group: 'Полы · новые 50', name: nm + ' · ' + cn, color: col, roughness: pat === 'carpet' ? 0.95 : 0.55, pattern: pat, radius: 0.5 });
  }
  // +50 дверей (10 базовых стилей × 5 исполнений)
  const dCols = [['белая', '#f3f1ec'], ['дуб', '#c9a66b'], ['орех', '#6b4a2f'], ['чёрная', '#2b2d31'], ['графит', '#8a8d91']];
  let dn = 0;
  CATALOG.filter(x => x.cat === 'doors' && x.id.startsWith('door_')).slice(0, 10).forEach(b => {
    for (const [cn, col] of dCols) { dn++; CATALOG.push(Object.assign({}, b, { id: 'door_gen_' + dn, name: b.name + ' · ' + cn, color: col, group: 'Двери · новые 50' })); }
  });
  // +50 окон (10 базовых × 5 исполнений)
  const wCols = [['белое', '#f3f1ec'], ['дуб', '#c9a66b'], ['графит', '#4b4f55'], ['чёрное', '#24262a'], ['серое', '#9aa0a6']];
  let wn = 0;
  CATALOG.filter(x => x.cat === 'windows' && x.id.startsWith('window_')).slice(0, 10).forEach(b => {
    for (const [cn, col] of wCols) { wn++; CATALOG.push(Object.assign({}, b, { id: 'win_gen_' + wn, name: b.name + ' · ' + cn, color: col, group: 'Окна · новые 50' })); }
  });
  // +50 офисных атрибутов (10 предметов × 5 цветов)
  const aKinds = ['laptop', 'phone_office', 'doc_trays', 'folders', 'brand_mug', 'brand_pen', 'brand_notebook', 'archive_box', 'speaker_bt', 'trash_bin'];
  const aCols = [['белый', '#f4f2ee'], ['чёрный', '#2b2d31'], ['дуб', '#c9a66b'], ['графит', '#8a8d91'], ['красный', '#B08D4F']];
  let an = 0;
  aKinds.forEach(k => {
    const b = CATALOG.find(x => x.kind === k); if (!b) return;
    for (const [cn, col] of aCols) { an++; CATALOG.push(Object.assign({}, b, { id: 'offattr_' + an, name: b.name + ' · ' + cn, color: col, group: 'Офисные атрибуты · 50' })); }
  });
  // Кухонные тумбы: 10 форм × 5 цветов = 50
  const kCols = [['белый', '#f1efe9'], ['венге', '#5b4636'], ['дуб', '#c9a66b'], ['графит', '#3a3d42'], ['серый', '#9a9fa5']];
  const kmBases = [['low_door', 40], ['low_door', 60], ['low_door', 80], ['low_draw', 60], ['low_draw', 80], ['low_sink', 60], ['low_sink', 80], ['up_door', 60], ['up_door', 80], ['up_glass', 80]];
  const kmName = { low_door: 'Нижняя тумба с дверцей', low_draw: 'Нижняя тумба с ящиками', low_sink: 'Тумба с мойкой', up_door: 'Настенная тумба', up_glass: 'Настенная тумба со стеклом' };
  let kmn = 0;
  for (const [tp, w] of kmBases) for (const [cn, col] of kCols) {
    kmn++;
    const isUp = tp.startsWith('up_');
    CATALOG.push({ id: 'km_' + tp + '_' + w + '_' + kmn, cat: 'home', kind: 'g3_km_' + tp + '_' + w, group: 'Кухня · тумбы (50)', name: kmName[tp] + ' ' + w + ' см · ' + cn, color: col, baseW: w / 100, baseL: isUp ? 0.35 : 0.6, baseH: isUp ? 0.72 : 0.86, radius: 0.5 });
  }
  // Сантехника: 10 форм × 5 цветов = 50
  const sanBases = [['bath_rect', 'Ванна прямоугольная', 1.7, 0.75, 0.6], ['bath_corner', 'Ванна угловая', 1.4, 1.4, 0.6], ['bath_oval', 'Ванна овальная', 1.7, 0.8, 0.6], ['jacuzzi', 'Джакузи', 1.9, 1.3, 0.66], ['shower_box', 'Душевая кабина', 0.9, 0.9, 2.0], ['shower_walk', 'Душевая без поддона', 1.2, 0.9, 2.0], ['toilet_compact', 'Унитаз компакт', 0.4, 0.66, 0.8], ['toilet_wall', 'Унитаз подвесной', 0.38, 0.54, 0.46], ['sink_ped', 'Раковина с пьедесталом', 0.56, 0.46, 0.88], ['sink_cab', 'Раковина с тумбой', 0.62, 0.48, 0.88]];
  const sanCols = [['белый', '#f4f2ee'], ['бежевый', '#e6dccb'], ['серый', '#9aa0a6'], ['чёрный', '#2b2d31'], ['графит', '#4b4f55']];
  let sn = 0;
  for (const [tp, nm, W, L, H] of sanBases) for (const [cn, col] of sanCols) {
    sn++;
    CATALOG.push({ id: 'san_' + tp + '_' + sn, cat: 'home', kind: 'g3_san_' + tp, group: 'Сантехника (50)', name: nm + ' · ' + cn, color: col, baseW: W, baseL: L, baseH: H, radius: 0.6 });
  }
  // Бытовая техника: 10 форм × 5 цветов = 50
  const appBases = [['fridge_single', 'Холодильник однодверный', 0.62, 0.62, 1.7], ['fridge_double', 'Холодильник двухдверный', 0.62, 0.64, 1.86], ['fridge_side', 'Холодильник Side-by-Side', 0.92, 0.7, 1.8], ['fridge_mini', 'Мини-холодильник', 0.45, 0.45, 0.86], ['washer_front', 'Стиральная машина фронтальная', 0.6, 0.6, 0.85], ['washer_slim', 'Стиральная машина узкая', 0.6, 0.45, 0.85], ['dryer', 'Сушильная машина', 0.6, 0.6, 0.85], ['dishwasher', 'Посудомоечная машина', 0.6, 0.6, 0.82], ['oven', 'Духовой шкаф', 0.6, 0.57, 0.6], ['cooktop', 'Варочная панель', 0.6, 0.52, 0.07]];
  const appCols = [['белый', '#f1efe9'], ['серебро', '#c3c7cb'], ['графит', '#3a3d42'], ['чёрный', '#24262a'], ['бежевый', '#e6dccb']];
  let apn = 0;
  for (const [tp, nm, W, L, H] of appBases) for (const [cn, col] of appCols) {
    apn++;
    CATALOG.push({ id: 'app_' + tp + '_' + apn, cat: 'equipment', kind: 'g3_app_' + tp, group: 'Бытовая техника (50)', name: nm + ' · ' + cn, color: col, baseW: W, baseL: L, baseH: H, radius: 0.5 });
  }
})();
function buildGen3(g, kind, main, darkWood, metal, white, dark) {
  // мебель и техника — строго прямоугольные формы (без скруглений): локально перекрываем addBox на гранёный
  const addBox = (gg, w, h, d, material, x, y, z) => addBoxSharp(gg, w, h, d, material, x, y, z);
  const mm = kind.split('_'); const fam = mm[1];
  const glass = new THREE.MeshStandardMaterial({ color: 0xcfe3ea, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.32, depthWrite: false });
  const steel = new THREE.MeshStandardMaterial({ color: 0xb9bdc2, roughness: 0.3, metalness: 0.8 });
  const steelDark = new THREE.MeshStandardMaterial({ color: 0x2e3136, roughness: 0.4, metalness: 0.6 });
  const addCyl = (rt, rb, h, m, x, y, z, seg = 22) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); c.position.set(x, y, z); c.castShadow = true; c.receiveShadow = true; g.add(c); return c; };
  if (fam === 'km') {
    const type = mm[2] + '_' + mm[3];
    const w = (parseInt(mm[4], 10) || 60) / 100;
    const isUp = type.startsWith('up_');
    const D = isUp ? 0.35 : 0.6, Hb = isUp ? 0.72 : 0.86;
    const by = isUp ? 1.45 : 0;
    if (!isUp) {
      addBox(g, w - 0.004, Hb - 0.04, D - 0.02, main, 0, (Hb - 0.04) / 2, 0);
      addBox(g, w, 0.04, D, steelDark, 0, Hb - 0.02, 0);
      addBox(g, w - 0.07, 0.1, D - 0.1, dark, 0, 0.05, 0.02);
    } else {
      addBox(g, w - 0.004, Hb, D - 0.02, main, 0, by + Hb / 2, 0);
    }
    const fz = D / 2;
    if (type === 'low_draw') {
      for (let i = 0; i < 3; i++) {
        const dh = (Hb - 0.16) / 3;
        addBox(g, w - 0.02, dh - 0.014, 0.018, main, 0, 0.11 + dh * (i + 0.5), fz);
        addBox(g, Math.min(0.26, w * 0.45), 0.02, 0.02, steel, 0, 0.11 + dh * (i + 0.5) + dh * 0.3, fz + 0.022);
      }
    } else {
      const y0 = isUp ? by + 0.02 : 0.11;
      const dh = isUp ? Hb - 0.04 : Hb - 0.16;
      addBox(g, w - 0.02, dh - 0.01, 0.018, main, 0, y0 + dh / 2, fz);
      addBox(g, 0.022, Math.min(0.18, dh * 0.35), 0.022, steel, w / 2 - 0.07, y0 + dh * 0.72, fz + 0.022);
      if (type === 'up_glass') addBox(g, w - 0.12, dh - 0.14, 0.012, glass, 0, y0 + dh / 2, fz + 0.014);
      if (type === 'low_sink') {
        addBox(g, w - 0.08, 0.012, 0.42, steel, 0, Hb + 0.004, 0.02);
        addBox(g, w - 0.14, 0.15, 0.36, steel, 0, Hb - 0.075, 0.02);
        addBox(g, 0.03, 0.26, 0.03, steel, 0, Hb + 0.14, -D / 2 + 0.09);
        addBox(g, 0.16, 0.03, 0.03, steel, 0.065, Hb + 0.26, -D / 2 + 0.09);
      }
    }
    return;
  }
  if (fam === 'san') {
    const t = mm.slice(2).join('_');
    const mixer = (x, y, z) => { addBox(g, 0.028, 0.2, 0.028, steel, x, y + 0.1, z); addBox(g, 0.14, 0.026, 0.026, steel, x + 0.055, y + 0.2, z); };
    if (t === 'bath_rect' || t === 'bath_corner') {
      const W = t === 'bath_corner' ? 1.4 : 1.7, D = t === 'bath_corner' ? 1.4 : 0.75, Hh = 0.56, r = 0.075;
      const iw = W - r * 2, id = D - r * 2;
      addBox(g, W, 0.1, D, main, 0, 0.05, 0);
      addBox(g, W, Hh - 0.1, r, main, 0, 0.1 + (Hh - 0.1) / 2, D / 2 - r / 2);
      addBox(g, W, Hh - 0.1, r, main, 0, 0.1 + (Hh - 0.1) / 2, -(D / 2 - r / 2));
      addBox(g, r, Hh - 0.1, D - r * 2, main, W / 2 - r / 2, 0.1 + (Hh - 0.1) / 2, 0);
      addBox(g, r, Hh - 0.1, D - r * 2, main, -(W / 2 - r / 2), 0.1 + (Hh - 0.1) / 2, 0);
      // внутренняя чаша — белая, пол ниже бортов
      addBox(g, iw, 0.02, id, white, 0, 0.11, 0);
      addBox(g, iw, Hh - 0.14, 0.01, white, 0, 0.12 + (Hh - 0.14) / 2, id / 2 - 0.005);
      addBox(g, iw, Hh - 0.14, 0.01, white, 0, 0.12 + (Hh - 0.14) / 2, -(id / 2 - 0.005));
      addBox(g, 0.01, Hh - 0.14, id, white, iw / 2 - 0.005, 0.12 + (Hh - 0.14) / 2, 0);
      addBox(g, 0.01, Hh - 0.14, id, white, -(iw / 2 - 0.005), 0.12 + (Hh - 0.14) / 2, 0);
      const wat = new THREE.MeshStandardMaterial({ color: 0xbfe0ea, roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.5 });
      addBox(g, iw - 0.02, 0.015, id - 0.02, wat, 0, 0.38, 0);
      addCyl(0.035, 0.035, 0.012, steel, W / 2 - 0.3, 0.125, 0, 14);
      mixer(0, Hh - 0.03, -D / 2 + 0.035);
    } else if (t === 'jacuzzi') {
      const W = 1.9, D = 1.3, Hh = 0.66, r = 0.13;
      const iw = W - r * 2, id = D - r * 2;
      addBox(g, W, 0.12, D, main, 0, 0.06, 0);
      addBox(g, W, Hh - 0.12, r, main, 0, 0.12 + (Hh - 0.12) / 2, D / 2 - r / 2);
      addBox(g, W, Hh - 0.12, r, main, 0, 0.12 + (Hh - 0.12) / 2, -(D / 2 - r / 2));
      addBox(g, r, Hh - 0.12, D - r * 2, main, W / 2 - r / 2, 0.12 + (Hh - 0.12) / 2, 0);
      addBox(g, r, Hh - 0.12, D - r * 2, main, -(W / 2 - r / 2), 0.12 + (Hh - 0.12) / 2, 0);
      addBox(g, iw, 0.02, id, white, 0, 0.13, 0);
      addBox(g, iw, Hh - 0.16, 0.01, white, 0, 0.14 + (Hh - 0.16) / 2, id / 2 - 0.005);
      addBox(g, iw, Hh - 0.16, 0.01, white, 0, 0.14 + (Hh - 0.16) / 2, -(id / 2 - 0.005));
      addBox(g, 0.01, Hh - 0.16, id, white, iw / 2 - 0.005, 0.14 + (Hh - 0.16) / 2, 0);
      addBox(g, 0.01, Hh - 0.16, id, white, -(iw / 2 - 0.005), 0.14 + (Hh - 0.16) / 2, 0);
      addBox(g, iw - 0.02, 0.015, id - 0.02, new THREE.MeshStandardMaterial({ color: 0xbfe0ea, roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.55 }), 0, 0.46, 0);
      // форсунки по внутренним стенкам
      for (let i = 0; i < 4; i++) { addCyl(0.022, 0.022, 0.02, steel, -iw / 2 + 0.08 + i * (iw - 0.16) / 3, 0.36, id / 2 - 0.02, 12).rotation.x = Math.PI / 2; addCyl(0.022, 0.022, 0.02, steel, -iw / 2 + 0.08 + i * (iw - 0.16) / 3, 0.36, -(id / 2 - 0.02), 12).rotation.x = Math.PI / 2; }
      addCyl(0.035, 0.035, 0.012, steel, W / 2 - 0.33, 0.145, 0, 14);
      mixer(0.8, Hh - 0.03, -D / 2 + 0.05);
      addBox(g, 0.3, 0.1, 0.02, dark, -0.78, Hh + 0.04, D / 2 - 0.05);
    } else if (t === 'bath_oval') {
      const Hh = 0.56;
      const r = addCyl(0.4, 0.37, Hh, main, 0, Hh / 2, 0, 30); r.scale.set(2.05, 1, 0.95);
      const rimTop = addCyl(0.385, 0.385, 0.03, white, 0, Hh - 0.015, 0, 30); rimTop.scale.set(2.05, 1, 0.95);
      const bowl = addCyl(0.33, 0.3, 0.03, white, 0, Hh - 0.035, 0, 30); bowl.scale.set(2.05, 0.12, 0.95);
      const wat = addCyl(0.3, 0.28, 0.012, new THREE.MeshStandardMaterial({ color: 0xbfe0ea, roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.55 }), 0, Hh - 0.05, 0, 30); wat.scale.set(2.05, 1, 0.95);
      addCyl(0.03, 0.03, 0.012, steel, 0.52, Hh - 0.022, 0, 14);
      mixer(0, Hh - 0.03, -0.34);
    } else if (t === 'shower_box') {
      addBox(g, 0.9, 0.08, 0.9, white, 0, 0.04, 0);
      addBox(g, 0.02, 1.92, 0.9, glass, -0.44, 1.04, 0); addBox(g, 0.9, 1.92, 0.02, glass, 0, 1.04, 0.44);
      addBox(g, 0.9, 1.92, 0.02, glass, 0, 1.04, -0.44);
      addBox(g, 0.9, 0.05, 0.9, steelDark, 0, 2.02, 0);
      addBox(g, 0.05, 0.02, 0.36, steel, -0.44, 1.02, 0);
      addBox(g, 0.03, 1.85, 0.03, steel, -0.34, 1.02, -0.34); addBox(g, 0.2, 0.03, 0.2, steel, -0.26, 1.9, -0.3);
    } else if (t === 'shower_walk') {
      addBox(g, 1.2, 0.06, 0.9, white, 0, 0.03, 0);
      addBox(g, 0.02, 2.0, 0.9, glass, 0.04, 1.03, 0);
      addBox(g, 0.03, 1.9, 0.03, steel, 0.04, 1.0, -0.44);
      addBox(g, 0.03, 1.9, 0.03, steel, -0.5, 1.0, -0.4); addBox(g, 0.22, 0.03, 0.22, steel, -0.5, 1.92, -0.34);
    } else if (t === 'toilet_compact') {
      addBox(g, 0.38, 0.38, 0.18, white, 0, 0.58, -0.24);
      addBox(g, 0.36, 0.34, 0.46, white, 0, 0.19, 0.08); addBox(g, 0.34, 0.05, 0.42, white, 0, 0.4, 0.09);
      addBox(g, 0.36, 0.03, 0.42, white, 0, 0.44, 0.09); addBox(g, 0.05, 0.02, 0.06, steel, 0.1, 0.78, -0.28);
    } else if (t === 'toilet_wall') {
      addBox(g, 0.36, 0.3, 0.52, white, 0, 0.3, 0.06); addBox(g, 0.34, 0.04, 0.46, white, 0, 0.47, 0.05);
      addBox(g, 0.16, 0.02, 0.05, steel, 0, 0.4, 0.33);
    } else if (t === 'sink_ped') {
      addCyl(0.09, 0.12, 0.74, white, 0, 0.37, 0); addBox(g, 0.56, 0.13, 0.44, white, 0, 0.8, 0);
      addBox(g, 0.44, 0.02, 0.32, new THREE.MeshStandardMaterial({ color: 0xdfeaee, roughness: 0.12 }), 0, 0.855, 0.0);
      mixer(0, 0.88, -0.17);
    } else if (t === 'sink_cab') {
      addBox(g, 0.6, 0.78, 0.44, main, 0, 0.39, 0); addBox(g, 0.62, 0.04, 0.46, white, 0, 0.8, 0);
      addBox(g, 0.5, 0.09, 0.38, white, 0, 0.86, 0); addBox(g, 0.4, 0.02, 0.28, new THREE.MeshStandardMaterial({ color: 0xdfeaee, roughness: 0.12 }), 0, 0.9, 0);
      addBox(g, 0.02, 0.16, 0.02, steel, 0.24, 0.56, 0.24); mixer(0, 0.9, -0.16);
    }
    return;
  }
  if (fam === 'app') {
    const t = mm[2] + (mm[3] ? '_' + mm[3] : '');
    const drumFront = (cx, cy, rad, zf) => {
      const d = addCyl(rad, rad, 0.03, steel, cx, cy, zf, 26); d.rotation.x = Math.PI / 2;
      const d2 = addCyl(rad * 0.78, rad * 0.78, 0.034, new THREE.MeshStandardMaterial({ color: 0x25313a, roughness: 0.1, metalness: 0.3 }), cx, cy, zf + 0.002, 26); d2.rotation.x = Math.PI / 2;
    };
    if (t === 'fridge_single') {
      addBox(g, 0.6, 1.7, 0.6, main, 0, 0.85, 0); addBox(g, 0.6, 0.012, 0.02, dark, 0, 1.18, 0.305);
      addBox(g, 0.02, 0.5, 0.03, steel, -0.25, 1.42, 0.32); addBox(g, 0.02, 0.3, 0.03, steel, -0.25, 0.9, 0.32);
    } else if (t === 'fridge_double') {
      addBox(g, 0.6, 1.86, 0.62, main, 0, 0.93, 0);
      addBox(g, 0.6, 0.012, 0.02, dark, 0, 1.24, 0.315);
      addBox(g, 0.02, 0.46, 0.03, steel, -0.25, 1.52, 0.33); addBox(g, 0.02, 0.34, 0.03, steel, -0.25, 0.98, 0.33);
    } else if (t === 'fridge_side') {
      addBox(g, 0.9, 1.8, 0.7, main, 0, 0.9, 0); addBox(g, 0.014, 1.8, 0.02, dark, -0.02, 0.9, 0.355);
      addBox(g, 0.02, 0.7, 0.03, steel, -0.07, 1.2, 0.37); addBox(g, 0.02, 0.7, 0.03, steel, 0.03, 1.2, 0.37);
      addBox(g, 0.2, 0.28, 0.02, dark, -0.24, 1.25, 0.365);
    } else if (t === 'fridge_mini') {
      addBox(g, 0.44, 0.85, 0.44, main, 0, 0.425, 0); addBox(g, 0.02, 0.3, 0.03, steel, -0.17, 0.62, 0.235);
    } else if (t === 'washer_front' || t === 'washer_slim' || t === 'dryer') {
      const D = t === 'washer_slim' ? 0.45 : 0.6;
      addBox(g, 0.6, 0.85, D, main, 0, 0.425, 0); addBox(g, 0.56, 0.08, 0.02, steelDark, 0, 0.8, D / 2 + 0.002);
      addBox(g, 0.12, 0.05, 0.02, dark, -0.2, 0.8, D / 2 + 0.012); addCyl(0.025, 0.025, 0.03, steel, 0.16, 0.8, D / 2 + 0.01, 14).rotation.x = Math.PI / 2;
      drumFront(0, 0.42, 0.21, D / 2 + 0.012);
    } else if (t === 'dishwasher') {
      addBox(g, 0.6, 0.82, 0.6, main, 0, 0.41, 0); addBox(g, 0.56, 0.06, 0.02, steelDark, 0, 0.77, 0.305);
      addBox(g, 0.4, 0.02, 0.03, steel, 0, 0.8, 0.32);
    } else if (t === 'oven') {
      addBox(g, 0.6, 0.6, 0.57, main, 0, 0.3, 0); addBox(g, 0.5, 0.36, 0.02, steelDark, 0, 0.32, 0.29);
      addBox(g, 0.46, 0.22, 0.01, new THREE.MeshStandardMaterial({ color: 0x1b2228, roughness: 0.08, metalness: 0.3 }), 0, 0.34, 0.302);
      addBox(g, 0.5, 0.025, 0.03, steel, 0, 0.55, 0.3);
    } else if (t === 'cooktop') {
      addBox(g, 0.6, 0.06, 0.52, steelDark, 0, 0.03, 0);
      [[-0.17, -0.12, 0.085], [0.17, -0.12, 0.085], [-0.17, 0.14, 0.07], [0.17, 0.14, 0.07]].forEach(([cx, cz, r]) => addCyl(r, r, 0.012, dark, cx, 0.066, cz, 20));
    }
  }
}
function snapKitchenModule(o) {
  if (!o || !String(o.kind || '').startsWith('g3_km_')) return false;
  const isUp = String(o.kind).includes('_up_');
  const th = (o.rot || 0) * Math.PI / 180;
  const ux = Math.cos(th), uz = -Math.sin(th); // локальная ось X (вдоль гарнитура)
  const vx = Math.sin(th), vz = Math.cos(th);  // локальная ось Z (глубина)
  const ow = Number(o.w) || 0.6, ol = Number(o.l) || 0.6;
  let moved = false;
  for (const p of state.objects) {
    if (!p || p.id === o.id || levelOf(p) !== levelOf(o)) continue;
    if (!String(p.kind || '').startsWith('g3_km_')) continue;
    if (String(p.kind).includes('_up_') !== isUp) continue;
    const pr = ((p.rot || 0) % 360 + 360) % 360, orr = ((o.rot || 0) % 360 + 360) % 360;
    const dr = Math.min(Math.abs(pr - orr), 360 - Math.abs(pr - orr));
    if (dr > 5 && Math.abs(dr - 180) > 5) continue;
    const dx = p.x - o.x, dz = p.z - o.z;
    const along = dx * ux + dz * uz, across = dx * vx + dz * vz;
    if (Math.abs(across) > 0.22) continue;
    const pw = Number(p.w) || 0.6;
    const gap = (ow + pw) / 2;
    const dist = Math.abs(along);
    if (dist > gap + 0.3 || dist < gap - 0.02) continue;
    if (Math.abs(across) > 0.002) { o.x += vx * across; o.z += vz * across; moved = true; }
    if (Math.abs(dist - gap) > 0.002) { const s = Math.sign(along) || 1; const da = along - s * gap; o.x += ux * da; o.z += uz * da; moved = true; }
  }
  return moved;
}
const KIND_ALIAS = { table: 'table_rect', sofa: 'sofa2', rug: 'rug_rect' };
const FLOOR_BY_ID = Object.fromEntries(CATALOG.filter(x => x.cat === 'floors').map(x => [x.id, x]));
FLOOR_BY_ID.floor_truck = { id: 'floor_truck', cat: 'floors', name: 'Пол кузова', color: '#8c9093', pattern: 'plain', roughness: 0.78 };
const OBJECT_BY_KIND = Object.fromEntries(CATALOG.filter(x => !['walls', 'floors', 'doors', 'windows', 'trucks', 'rooms'].includes(x.cat)).map(x => [x.kind, x]));

/* ---------- state ---------- */
let state = { walls: [], floors: [], openings: [], objects: [], holes: [], foundations: [], truck: null, nextId: 1 };
let activeLevel = 0;
let displayAllLevels = false;
let viewFloorFilter = 'all';
let currentHole = null;
let holeDraw = null, holePreview = null;
let showUnderlay = true;
let showDimensions = false;
let previewMode = false, previewSaved = null;
let truckOverloadNotified = false;
const WALK_STORAGE_NAME = 'um_build_projects_v1';
let walkMode = false, walkYaw = 0, walkPitch = 0, walkPos = new THREE.Vector3(), walkKeys = {}, walkSaved = null, walkDragging = false, walkLastX = 0, walkLastY = 0, walkTime = 0;
function levelOf(x) { return Math.max(0, Math.min(MAX_LEVEL, Number(x && x.level) || 0)); }
const TRUCK_LIFT = 1.0; // подъём кузова над землёй: пол погрузки на 1 м выше земли, колёса остаются на земле
function foundLift(lv) {
  const l = Math.max(0, Math.min(MAX_LEVEL, Number(lv) || 0));
  let m = 0;
  if (state && Array.isArray(state.foundations)) for (const f of state.foundations) { if (levelOf(f) === l) m = Math.max(m, Number(f.h) || 0); }
  return m;
}
function levelBaseY(lv) {
  const l = Math.max(0, Math.min(MAX_LEVEL, Number(lv) || 0));
  return l * LEVEL_ELEV + (l === 0 && state && state.truck ? TRUCK_LIFT : 0) + foundLift(l);
}
function itemShown(x) { return displayAllLevels || levelOf(x) === activeLevel; }
function activeWalls() { return state.walls.filter(w => levelOf(w) === activeLevel); }
let tool = 'select';
/* Грузовой режим (для сайта логистики): window.PLANER_MODE = 'cargo' до загрузки app.js — в каталоге остаются только
   грузовики, склад, транспорт, мебель, хранение, техника, кухня/санузел, декор; стены/полы/дома/фундамент/терраса/крыши скрыты. */
const CARGO_MODE = typeof window !== 'undefined' && (window.PLANER_MODE === 'cargo' || /[?&]cargo=1/.test(location.search));
const CARGO_CATS = ['trucks', 'warehouse', 'equipment', 'transport', 'home', 'tables', 'chairs', 'soft', 'storage', 'decor'];
const CARGO_ALLOWED_TOOLS = ['select', 'place', 'eyedropper', 'hammer', 'tape', 'catalog'];
if (CARGO_MODE && typeof document !== 'undefined') {
  for (const sel of ['.tool[data-tool="wall"]', '.tool[data-tool="floor"]']) document.querySelectorAll(sel).forEach(el => { el.style.display = 'none'; });
}
let selectedId = null, selectedWallId = null, selectedFloorKey = null, selectedOpeningId = null, selectedFoundationId = null, selectedTerraceId = null;
let currentWall = CATALOG.find(x => x.id === 'wall_light');
let currentFloor = CATALOG.find(x => x.id === 'floor_oak');
let currentObject = null; // { catalogId, kind, color }
let currentOpening = null;
let ghostRot = 0, ghostScale = 1;
let wallStart = null, wallHover = null, wallExact = null, wallLastPoint = null;
let fndPts = null, fndPreview = null, currentFoundation = null;
let floorDraw = null, floorPreview = null;
let painting = false, paintBefore = null, paintChanged = false;
let dragging = null, draggingOpening = null, pointerDown = null, movingOpening = null;
let workspaceRectCache = null;
let history = [], histIndex = -1, restoring = false;
let dirty = false, autosaveTimer = null;
let currentCat = 'walls';
let searchQuery = '';
let readOnly = false;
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
let shadowDirty = true;
let lastShadowMark = 0;
function markShadowDirty() { shadowDirty = true; }
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false; // тени пересчитываются только по запросу — иначе каждый кадр сцена рисуется дважды
renderer.shadowMap.needsUpdate = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
viewport.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(CARGO_MODE ? '#0d0e11' : '#ece7df');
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
const hemiLight = new THREE.HemisphereLight(0xfff9f0, 0x8f8576, 0.58);
scene.add(hemiLight);
const sun = new THREE.DirectionalLight(0xfff0d8, 3.8);
sun.position.set(12, 18, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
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
  new THREE.MeshStandardMaterial({ color: CARGO_MODE ? 0x15161a : 0xe2dcd3, roughness: 0.96, metalness: 0.0 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.01;
ground.receiveShadow = true;
scene.add(ground);

const grid = new THREE.GridHelper(GRID, GRID, CARGO_MODE ? 0x3d424b : 0x938a7c, CARGO_MODE ? 0x2a2e35 : 0xb9b0a2);
grid.position.y = 0.005;
grid.material.transparent = true;
grid.material.opacity = 0.8;
grid.visible = false;
scene.add(grid);

let plotBoundaryLine = null, outsideHintGroup = null, outsideHintRoomLine = null, outsideHintActive = false;
{
  const H = HALF;
  const pts = [
    new THREE.Vector3(-H, 0.02, -H), new THREE.Vector3(H, 0.02, -H),
    new THREE.Vector3(H, 0.02, H), new THREE.Vector3(-H, 0.02, H), new THREE.Vector3(-H, 0.02, -H)
  ];
  plotBoundaryLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xE9001C, transparent: true, opacity: 0.22 }));
  scene.add(plotBoundaryLine);
}
function rectLoopPoints(minX, maxX, minZ, maxZ, y) {
  return [
    new THREE.Vector3(minX, y, minZ), new THREE.Vector3(maxX, y, minZ),
    new THREE.Vector3(maxX, y, maxZ), new THREE.Vector3(minX, y, maxZ)
  ];
}
function updateOutsideHint(x, z, forceHide = false) {
  const b = getRoomBounds();
  const outside = !forceHide && !!b && (x < b.minX - 0.03 || x > b.maxX + 0.03 || z < b.minZ - 0.03 || z > b.maxZ + 0.03);
  if (!outside) {
    if (outsideHintGroup) outsideHintGroup.visible = false;
    if (plotBoundaryLine) plotBoundaryLine.material.opacity = 0.22;
    if (outsideHintActive) { outsideHintActive = false; if (String($('statusPill').innerHTML).indexOf('Вне комнаты') === 0) syncToolButtons(); }
    return;
  }
  if (!outsideHintGroup) {
    outsideHintGroup = new THREE.Group();
    const plotLoop = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(rectLoopPoints(-HALF, HALF, -HALF, HALF, 0.075)), new THREE.LineBasicMaterial({ color: 0xE9001C, transparent: true, opacity: 0.95, depthTest: false }));
    plotLoop.renderOrder = 6; outsideHintGroup.add(plotLoop);
    outsideHintRoomLine = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(rectLoopPoints(-1, 1, -1, 1, 0.085)), new THREE.LineBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0.98, depthTest: false }));
    outsideHintRoomLine.renderOrder = 7; outsideHintGroup.add(outsideHintRoomLine);
    scene.add(outsideHintGroup);
  }
  outsideHintRoomLine.geometry.dispose();
  outsideHintRoomLine.geometry = new THREE.BufferGeometry().setFromPoints(rectLoopPoints(b.minX - 0.05, b.maxX + 0.05, b.minZ - 0.05, b.maxZ + 0.05, 0.085));
  outsideHintGroup.visible = true;
  if (plotBoundaryLine) plotBoundaryLine.material.opacity = 0.95;
  if (!outsideHintActive) { outsideHintActive = true; $('statusPill').innerHTML = 'Вне комнаты · свободное размещение'; }
}

const floorsGroup = new THREE.Group(); scene.add(floorsGroup);
const foundationsGroup = new THREE.Group(); scene.add(foundationsGroup);
const terracesGroup = new THREE.Group(); scene.add(terracesGroup);
const underlayGroup = new THREE.Group(); scene.add(underlayGroup);
const dimsGroup = new THREE.Group(); scene.add(dimsGroup);
const wallsGroup = new THREE.Group(); scene.add(wallsGroup);
const openingsGroup = new THREE.Group(); scene.add(openingsGroup);
let wallFadeItems = [], wallsCenter = { x: 0, z: 0 };
/* режим видимости стен: 0 — авто (стена перед камерой прозрачная), 1 — стены скрыты, 2 — все стены непрозрачные */
let wallViewMode = 0;
function wallsModeLabel() { return ['Стены: авто', 'Стены: скрыты', 'Стены: видны'][wallViewMode] || 'Стены'; }
function updateWallsModeUi() {
  const lbl = document.getElementById('btnWallsModeLbl');
  const btn = document.getElementById('btnWallsMode');
  if (lbl) lbl.textContent = wallsModeLabel();
  if (btn) { btn.classList.toggle('active', wallViewMode !== 0); btn.title = 'Видимость стен: ' + wallsModeLabel() + ' — нажмите, чтобы переключить'; }
}
const objectsGroup = new THREE.Group(); scene.add(objectsGroup);
const roomShadowGroup = new THREE.Group(); scene.add(roomShadowGroup);
const truckGroup = new THREE.Group(); scene.add(truckGroup);

let ghostGroup = null, openingGhost = null, wallGhost = null, wallStartMarker = null, wallHoverMarker = null, floorHover = null, selectionBox = null;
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
  m.rotation.x = -Math.PI / 2; m.position.y = 0.046; m.renderOrder = 1; m.userData.isBlob = true;
  m.raycast = () => {};
  g.add(m);
}
/* ---------- процедурные текстуры поверхностей (дерево / картон / ткань / металл / штукатурка / ковёр) ---------- */
const SURF_TEX = new Map();
const SURF_CFG = {
  wood:      { repeat: 1.35, bump: 0.07, roughMul: 0.92 },
  cardboard: { repeat: 1.6, bump: 0.08, roughMul: 1.0 },
  fabric:    { repeat: 1.3, bump: 0.07, roughMul: 1.04 },
  metal:     { repeat: 2.0, bump: 0.02, roughMul: 0.9 },
  plaster:   { repeat: 1.4, bump: 0.025, roughMul: 1.0 },
  rug:       { repeat: 1.0, bump: 0.16, roughMul: 1.04 },
};
function _srand(seed) { let s = (seed >>> 0) || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function _surfaceCanvas(kind) {
  const S = 512;
  const c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, S, S);
  const rnd = _srand(kind.length * 9771 + 17);
  if (kind === 'wood') {
    // полосы годичных колец
    for (let y = 0; y < S;) {
      const band = 2 + rnd() * 9, alpha = 0.04 + rnd() * 0.13;
      const amp = 0.8 + rnd() * 2.6, ph = rnd() * 6.28, fr = 0.004 + rnd() * 0.008;
      x.beginPath();
      for (let px = 0; px <= S; px += 8) { const v = y + Math.sin(px * fr + ph) * amp; if (px === 0) x.moveTo(px, v); else x.lineTo(px, v); }
      for (let px = S; px >= 0; px -= 8) { const v = y + band + Math.sin(px * fr + ph) * amp; x.lineTo(px, v); }
      x.closePath();
      x.fillStyle = (rnd() > 0.5 ? 'rgba(122,88,52,' : 'rgba(58,40,24,') + alpha.toFixed(3) + ')';
      x.fill();
      y += band + 0.6;
    }
    // тонкие волокна
    for (let i = 0; i < 520; i++) {
      const yy = rnd() * S, amp = 0.5 + rnd() * 1.8, ph = rnd() * 6.28, fr = 0.006 + rnd() * 0.014;
      x.strokeStyle = 'rgba(74,50,28,' + (0.04 + rnd() * 0.12).toFixed(3) + ')';
      x.lineWidth = 0.5 + rnd() * 1.4;
      x.beginPath();
      for (let px = 0; px <= S; px += 10) { const v = yy + Math.sin(px * fr + ph) * amp; if (px === 0) x.moveTo(px, v); else x.lineTo(px, v); }
      x.stroke();
    }
    // сучки
    for (let k = 0; k < 1; k++) {
      const kx = rnd() * S, ky = rnd() * S;
      for (let r = 26; r > 3; r -= 3.5) {
        x.strokeStyle = 'rgba(70,46,24,' + (0.05 + (26 - r) / 26 * 0.15).toFixed(3) + ')';
        x.lineWidth = 1.2;
        x.beginPath(); x.ellipse(kx, ky, r * 1.7, r * 0.62, 0, 0, 6.283); x.stroke();
      }
      x.fillStyle = 'rgba(60,38,20,0.32)'; x.beginPath(); x.ellipse(kx, ky, 6, 2.4, 0, 0, 6.283); x.fill();
    }
    // поры
    for (let i = 0; i < 1800; i++) { x.fillStyle = 'rgba(58,38,20,' + (0.03 + rnd() * 0.07).toFixed(3) + ')'; x.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 3, 1); }
  } else if (kind === 'cardboard') {
    // гофра (вертикальные линии)
    for (let i = 0; i < 128; i++) {
      const px = i * (S / 128) + rnd() * 1.5;
      x.strokeStyle = 'rgba(140,140,140,' + (0.05 + rnd() * 0.08).toFixed(3) + ')';
      x.lineWidth = 1 + rnd() * 1.4;
      x.beginPath(); x.moveTo(px, 0);
      x.bezierCurveTo(px + (rnd() - 0.5) * 5, S * 0.33, px + (rnd() - 0.5) * 5, S * 0.66, px, S);
      x.stroke();
    }
    // волокна
    for (let i = 0; i < 2600; i++) {
      const px = rnd() * S, py = rnd() * S, len = 4 + rnd() * 22, a = rnd() * Math.PI * 2;
      x.strokeStyle = (rnd() > 0.5 ? 'rgba(96,84,64,' : 'rgba(255,252,244,') + (0.06 + rnd() * 0.12).toFixed(3) + ')';
      x.lineWidth = 0.5 + rnd() * 0.9;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); x.stroke();
    }
    // потёртости и загрязнения
    for (let i = 0; i < 46; i++) {
      const px = rnd() * S, py = rnd() * S, r = 12 + rnd() * 70;
      const g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, 'rgba(120,104,80,' + (0.04 + rnd() * 0.07).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(120,104,80,0)');
      x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 6.283); x.fill();
    }
    for (let i = 0; i < 18; i++) {
      const px = rnd() * S, py = rnd() * S, r = 8 + rnd() * 30;
      const g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, 'rgba(255,250,238,' + (0.05 + rnd() * 0.08).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255,250,238,0)');
      x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 6.283); x.fill();
    }
  } else if (kind === 'fabric') {
    // мягкая тканевая фактура: без регулярной сетки (иначе даёт муар) — мелкое зерно + мягкие пятна тона
    try { x.filter = 'blur(1.6px)'; } catch (e) {}
    for (let i = 0; i < S; i += 6) {
      x.fillStyle = 'rgba(255,255,255,' + (0.05 + rnd() * 0.06).toFixed(3) + ')'; x.fillRect(i + rnd() * 3, 0, 2.2, S);
      x.fillStyle = 'rgba(60,60,60,' + (0.04 + rnd() * 0.05).toFixed(3) + ')'; x.fillRect(i + 2 + rnd() * 3, 0, 1.6, S);
    }
    for (let j = 0; j < S; j += 7) {
      x.fillStyle = 'rgba(50,50,50,' + (0.035 + rnd() * 0.05).toFixed(3) + ')'; x.fillRect(0, j + rnd() * 3, S, 2.0);
    }
    try { x.filter = 'none'; } catch (e) {}
    for (let i = 0; i < 40; i++) {
      const px = rnd() * S, py = rnd() * S, r = 18 + rnd() * 80;
      const g = x.createRadialGradient(px, py, 0, px, py, r);
      const dark = rnd() > 0.45;
      g.addColorStop(0, (dark ? 'rgba(60,60,60,' : 'rgba(255,255,255,') + (0.05 + rnd() * 0.08).toFixed(3) + ')');
      g.addColorStop(1, dark ? 'rgba(60,60,60,0)' : 'rgba(255,255,255,0)');
      x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 6.283); x.fill();
    }
    for (let i = 0; i < 9000; i++) {
      x.fillStyle = (rnd() > 0.5 ? 'rgba(255,255,255,' : 'rgba(40,40,40,') + (0.04 + rnd() * 0.08).toFixed(3) + ')';
      x.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 2, 1 + rnd() * 2);
    }
  } else if (kind === 'metal') {
    for (let i = 0; i < 1400; i++) {
      const yy = rnd() * S;
      x.strokeStyle = (rnd() > 0.5 ? 'rgba(255,255,255,' : 'rgba(90,90,90,') + (0.04 + rnd() * 0.09).toFixed(3) + ')';
      x.lineWidth = 0.5 + rnd() * 1.2;
      x.beginPath(); x.moveTo(0, yy); x.lineTo(S, yy + (rnd() - 0.5) * 3); x.stroke();
    }
  } else if (kind === 'rug') {
    x.fillStyle = '#eeeeee'; x.fillRect(0, 0, S, S);
    // тканое поле
    for (let i = 0; i < S; i += 3) {
      x.fillStyle = 'rgba(255,255,255,' + (0.07 + rnd() * 0.09).toFixed(3) + ')'; x.fillRect(i, 0, 1.4, S);
      x.fillStyle = 'rgba(70,70,70,' + (0.05 + rnd() * 0.07).toFixed(3) + ')'; x.fillRect(i + 1.5, 0, 0.9, S);
    }
    for (let j = 0; j < S; j += 3) {
      x.fillStyle = 'rgba(60,60,60,' + (0.05 + rnd() * 0.06).toFixed(3) + ')'; x.fillRect(0, j, S, 1.0);
    }
    // орнамент: рамка и ромбы
    x.strokeStyle = 'rgba(70,70,70,0.55)'; x.lineWidth = 26; x.strokeRect(26, 26, S - 52, S - 52);
    x.strokeStyle = 'rgba(245,245,245,0.75)'; x.lineWidth = 6; x.strokeRect(46, 46, S - 92, S - 92);
    x.strokeStyle = 'rgba(70,70,70,0.45)'; x.lineWidth = 4; x.strokeRect(72, 72, S - 144, S - 144);
    for (let gy = 0; gy < 3; gy++) for (let gx = 0; gx < 3; gx++) {
      if (gx === 1 && gy === 1) continue;
      const cx = 128 + gx * 128, cy = 128 + gy * 128;
      x.strokeStyle = 'rgba(80,80,80,0.5)'; x.lineWidth = 5;
      x.beginPath(); x.moveTo(cx, cy - 38); x.lineTo(cx + 38, cy); x.lineTo(cx, cy + 38); x.lineTo(cx - 38, cy); x.closePath(); x.stroke();
      x.fillStyle = 'rgba(90,90,90,0.35)'; x.beginPath(); x.moveTo(cx, cy - 18); x.lineTo(cx + 18, cy); x.lineTo(cx, cy + 18); x.lineTo(cx - 18, cy); x.closePath(); x.fill();
    }
    // медальон в центре
    [128, 96, 62, 34].forEach((r, i) => {
      x.strokeStyle = i % 2 ? 'rgba(245,245,245,0.8)' : 'rgba(70,70,70,0.55)'; x.lineWidth = i % 2 ? 5 : 8;
      x.beginPath(); x.ellipse(256, 256, r * 1.25, r, 0, 0, 6.283); x.stroke();
    });
    x.fillStyle = 'rgba(80,80,80,0.4)'; x.beginPath(); x.ellipse(256, 256, 24, 20, 0, 0, 6.283); x.fill();
    // ворс
    for (let i = 0; i < 9000; i++) {
      x.fillStyle = (rnd() > 0.5 ? 'rgba(255,255,255,' : 'rgba(30,30,30,') + (0.04 + rnd() * 0.07).toFixed(3) + ')';
      x.fillRect(rnd() * S, rnd() * S, 1, 1.5);
    }
  } else {
    // plaster / краска / пластик — мелкая зернистость
    for (let i = 0; i < 9000; i++) {
      x.fillStyle = (rnd() > 0.5 ? 'rgba(255,255,255,' : 'rgba(90,90,90,') + (0.03 + rnd() * 0.05).toFixed(3) + ')';
      x.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 2, 1 + rnd() * 2);
    }
    for (let i = 0; i < 26; i++) {
      const px = rnd() * S, py = rnd() * S, r = 20 + rnd() * 60;
      const g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, 'rgba(110,110,110,' + (0.02 + rnd() * 0.04).toFixed(3) + ')'); g.addColorStop(1, 'rgba(110,110,110,0)');
      x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 6.283); x.fill();
    }
  }
  return c;
}
function _surface(kind) {
  let e = SURF_TEX.get(kind);
  if (e) return e;
  const c = _surfaceCanvas(kind);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const data = new THREE.CanvasTexture(c); data.colorSpace = THREE.NoColorSpace;
  const cfg = SURF_CFG[kind] || SURF_CFG.plaster;
  for (const t of [map, data]) {
    t.wrapS = t.wrapT = kind === 'rug' ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    t.repeat.set(cfg.repeat, cfg.repeat); t.anisotropy = 8;
  }
  e = { map, data, cfg }; SURF_TEX.set(kind, e); return e;
}
function applySurface(m, kind) {
  const s = _surface(kind);
  m.map = s.map; m.bumpMap = s.data; m.bumpScale = s.cfg.bump;
  if (typeof m.roughness === 'number') m.roughness = clamp(m.roughness * s.cfg.roughMul, 0.04, 1);
  m.needsUpdate = true;
  return m;
}
function _srgbHsl(styleHex) {
  const c = styleHex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16) / 255, g = parseInt(c.slice(2, 4), 16) / 255, b = parseInt(c.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  let h = 0, sat = 0;
  if (d > 0.0001) {
    sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (((g - b) / d) + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = (((b - r) / d) + 2) / 6;
    else h = (((r - g) / d) + 4) / 6;
  }
  return { h, s: sat, l };
}
function woodify(m) {
  const hsl = _srgbHsl('#' + m.color.getHexString());
  if (hsl.s > 0.10 && hsl.s < 0.72 && hsl.h > 0.035 && hsl.h < 0.16 && hsl.l > 0.08 && hsl.l < 0.82) { applySurface(m, 'wood'); m.envMapIntensity = 0.55; return m; }
  return applySurface(m, 'plaster');
}
function fabricify(m) { return applySurface(m, 'fabric'); }
function metalify(m) { return (m.metalness || 0) > 0.4 ? applySurface(m, 'metal') : m; }
function cardboxify(m) { return applySurface(m, 'cardboard'); }
function mat(color, roughness = 0.68, metalness = 0, tex = null) {
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness, metalness });
  m.envMapIntensity = 0.65;
  if (tex) applySurface(m, tex);
  return m;
}
function addBox(g, w, h, d, material, x, y, z) {
  const r = Math.min(w, h, d) * 0.3;
  const geo = new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function addBoxSharp(g, w, h, d, material, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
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
  main = woodify(main); darkWood = woodify(darkWood); metal = metalify(metal);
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
    [[-0.82, -0.75], [0.82, -0.75], [-0.82, -0.14], [0.82, -0.14], [s * 0.82, 0.14], [s * 0.13, 0.93]].forEach(([x, z]) => addBox(g, 0.055, 0.72, 0.055, darkWood, x, 0.36, z));
    addBox(g, 1.5, 0.05, 0.05, darkWood, 0, 0.68, -0.75);
    addBox(g, 0.05, 0.05, 1.2, darkWood, s * 0.475, 0.68, 0.35);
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
  } else if (kind === 'table_director_long') {
    // длинный стол руководителя 2.4 × 1.0
    addBox(g, 2.4, 0.07, 1.0, main, 0, 0.76, 0);
    const wMat = mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, -0.02, -0.06).getStyle(), 0.7);
    [-0.92, 0.92].forEach(x => { addBox(g, 0.46, 0.68, 0.82, wMat, x, 0.38, 0); addBox(g, 0.5, 0.06, 0.86, darkWood, x, 0.03, 0); });
    addBox(g, 1.38, 0.42, 0.06, wMat, 0, 0.55, -0.4);
    addBox(g, 0.5, 0.03, 0.03, metal, 0.92, 0.55, 0.415); addBox(g, 0.05, 0.16, 0.035, metal, 0.92, 0.56, 0.43);
    addBox(g, 0.5, 0.03, 0.03, metal, 0.92, 0.36, 0.415); addBox(g, 0.05, 0.16, 0.035, metal, 0.92, 0.37, 0.43);
    addCyl(g, 0.065, 0.065, 0.012, mat('#2c2d30', 0.5), -0.55, 0.8, -0.25, 20);
    addBox(g, 0.62, 0.025, 0.3, darkWood, 0, 0.805, 0.12);
    addBox(g, 0.3, 0.03, 0.22, mat('#e8e1d5', 0.9), -0.1, 0.825, 0.12);
  } else if (kind === 'table_staff') {
    // стол сотрудника 1.4 × 0.7
    addBox(g, 1.4, 0.06, 0.7, main, 0, 0.75, 0);
    addBox(g, 1.3, 0.06, 0.04, darkWood, 0, 0.67, -0.3);
    [[-0.63, -0.28], [0.63, -0.28], [-0.63, 0.28], [0.63, 0.28]].forEach(([x, z]) => addBox(g, 0.055, 0.72, 0.055, metal, x, 0.36, z));
    addBox(g, 0.44, 0.56, 0.56, mat('#dcd5c9', 0.65), 0.42, 0.34, 0.0);
    [0.2, 0.34, 0.48].forEach(y => { addBox(g, 0.4, 0.12, 0.02, mat('#ece7de', 0.6), 0.42, y, 0.29); addBox(g, 0.14, 0.018, 0.025, metal, 0.42, y, 0.31); });
    addCyl(g, 0.055, 0.055, 0.012, mat('#2c2d30', 0.5), -0.35, 0.79, -0.16, 18);
    addBox(g, 0.24, 0.18, 0.015, mat('#2b2c2f', 0.5), -0.08, 0.83, 0.06).rotation.x = -0.32;
  } else if (kind === 'table_regular') {
    // обычный прямоугольный стол 1.2 × 0.7
    addBox(g, 1.2, 0.06, 0.7, main, 0, 0.75, 0);
    tableLegs(g, 1.2, 0.7, 0.72, darkWood, 0.1);
    addBox(g, 1.02, 0.06, 0.045, darkWood, 0, 0.67, -0.27); addBox(g, 1.02, 0.06, 0.045, darkWood, 0, 0.67, 0.27);
    addBox(g, 0.05, 0.06, 0.54, darkWood, -0.51, 0.67, 0); addBox(g, 0.05, 0.06, 0.54, darkWood, 0.51, 0.67, 0);
  } else if (kind === 'table_semi_office') {
    // полукруглый офисный стол 1.7 × 0.85
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.06, 40, 1, false, -Math.PI / 2, Math.PI), main);
    top.position.set(0, 0.75, -0.425); top.castShadow = true; top.receiveShadow = true; g.add(top);
    addBox(g, 1.42, 0.38, 0.055, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, -0.05).getStyle(), 0.7), 0, 0.55, -0.38);
    [[-0.58, -0.3], [0.58, -0.3], [0, -0.36]].forEach(([x, z]) => addBox(g, 0.055, 0.72, 0.055, darkWood, x, 0.36, z));
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.018, 8, 40, Math.PI), metal); trim.rotation.x = -Math.PI / 2; trim.rotation.z = Math.PI; trim.position.set(0, 0.78, -0.425); g.add(trim);
  }
}
function addPiping(g, len, r, material, x, y, z, axis = 'x') {
  const m = addCyl(g, r, r, len, material, x, y, z, 10);
  if (axis === 'x') m.rotation.z = Math.PI / 2;
  else if (axis === 'z') m.rotation.x = Math.PI / 2;
  return m;
}
function makeSofa(g, width, seats, main, darkWood, white) {
  const fab = fabricify(mat(main.color.getStyle(), 0.88));
  const fabDark = fabricify(mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, -0.055).getStyle(), 0.84));
  addBox(g, width, 0.3, 0.8, main, 0, 0.27, 0);
  addBox(g, width, 0.5, 0.18, main, 0, 0.65, -0.33);
  [-1, 1].forEach(s => addBox(g, 0.16, 0.46, 0.8, main, s * (width / 2 - 0.05), 0.5, 0));
  const cw = (width - 0.36) / seats;
  for (let i = 0; i < seats; i++) {
    const cx = -width / 2 + 0.18 + cw * (i + 0.5);
    addBox(g, cw - 0.035, 0.12, 0.58, fab, cx, 0.48, 0.03);
    addPiping(g, cw - 0.05, 0.015, fabDark, cx, 0.541, 0.315, 'x');
    addPiping(g, cw - 0.05, 0.013, fabDark, cx, 0.541, -0.255, 'x');
    if (i < seats - 1) addBox(g, 0.022, 0.112, 0.57, fabDark, cx + cw / 2, 0.481, 0.03);
  }
  // канты по спинке и подлокотникам
  addPiping(g, width - 0.06, 0.015, fabDark, 0, 0.898, -0.33, 'x');
  [-1, 1].forEach(s => addPiping(g, 0.78, 0.014, fabDark, s * (width / 2 - 0.05), 0.728, 0, 'z'));
  [[-width / 2 + 0.12, -0.3], [width / 2 - 0.12, -0.3], [-width / 2 + 0.12, 0.3], [width / 2 - 0.12, 0.3]].forEach(([x, z]) => addBox(g, 0.05, 0.18, 0.05, darkWood, x, 0.09, z));
  const pil1 = addBox(g, 0.34, 0.32, 0.13, fabricify(mat('#e9dfd0', 0.92)), -width / 2 + 0.34, 0.6, -0.13); pil1.rotation.y = 0.35; pil1.rotation.z = -0.1;
  const pil2 = addBox(g, 0.32, 0.3, 0.13, fabricify(mat('#b46457', 0.9)), width / 2 - 0.34, 0.59, -0.13); pil2.rotation.y = -0.3; pil2.rotation.z = 0.08;
  for (let i = 0; i < seats; i++) { const bx = -width / 2 + 0.18 + (width - 0.36) / seats * (i + 0.5); [-0.14, 0.14].forEach(z => { const btn = addSphere(g, 0.028, mat(main.color.getStyle(), 0.85), bx + (z > 0 ? 0.14 : -0.14), 0.585, z + 0.06, 1, 0.45, 1); btn.castShadow = false; }); }
}
function buildOfficeChair(g, kind, main, darkWood, metal, white, dark) {
  const chrome = metalify(mat('#b8bcc1', 0.26, 0.88));
  const darkMetal = metalify(mat('#25262a', 0.48, 0.55));
  const fabric = fabricify(mat(main.color.getStyle(), 0.86));
  const fabric2 = fabricify(mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.07).getStyle(), 0.88));
  const isVisitor = kind === 'chair_visitor';
  const isDirector = kind === 'chair_director';
  const isErgo = kind === 'chair_ergo';
  const isOffice = kind === 'chair_office';
  if (isVisitor) {
    // посетительский стул на металлическом каркасе
    [-1, 1].forEach(s => {
      addTube(g, s * 0.27, 0.02, 0.24, s * 0.27, 0.56, 0.24, 0.024, chrome);
      addTube(g, s * 0.27, 0.02, -0.24, s * 0.27, 0.56, -0.24, 0.024, chrome);
      addTube(g, s * 0.27, 0.02, 0.24, s * 0.27, 0.02, -0.24, 0.024, chrome);
      addTube(g, s * 0.27, 0.56, 0.24, s * 0.27, 0.56, -0.24, 0.024, chrome);
      addTube(g, s * 0.27, 0.56, -0.24, s * 0.27, 0.96, -0.23, 0.024, chrome);
      addTube(g, s * 0.27, 0.56, 0.24, s * 0.27, 0.64, 0.0, 0.022, chrome);
    });
    addBox(g, 0.54, 0.1, 0.5, fabric, 0, 0.56, 0);
    addBox(g, 0.5, 0.5, 0.09, fabric, 0, 0.83, -0.22).rotation.x = -0.1;
    return;
  }
  // 5-звёздное основание с колёсиками
  addCyl(g, 0.045, 0.055, 0.1, darkMetal, 0, 0.06, 0, 16);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5 + 0.31;
    const ex = Math.cos(a) * 0.33, ez = Math.sin(a) * 0.33;
    addTube(g, Math.cos(a) * 0.04, 0.08, Math.sin(a) * 0.04, ex, 0.075, ez, 0.026, chrome, 10);
    addSphere(g, 0.048, mat('#1c1d1f', 0.92), ex, 0.048, ez);
    addSphere(g, 0.024, chrome, ex, 0.062, ez);
  }
  addCyl(g, 0.035, 0.045, 0.28, chrome, 0, 0.22, 0, 16);
  addCyl(g, 0.06, 0.07, 0.06, darkMetal, 0, 0.37, 0, 16);
  addBox(g, 0.42, 0.05, 0.34, darkMetal, 0, 0.42, 0);
  // сиденье
  addBox(g, 0.58, 0.12, 0.56, fabric, 0, 0.52, 0.02);
  addBox(g, 0.54, 0.06, 0.5, fabric2, 0, 0.585, 0.03);
  // спинка
  if (isDirector) {
    const bk = addBox(g, 0.62, 0.86, 0.14, fabric, 0, 1.0, -0.27); bk.rotation.x = -0.07;
    addBox(g, 0.46, 0.18, 0.12, fabric2, 0, 1.48, -0.3);
    addBox(g, 0.06, 0.25, 0.06, darkMetal, 0, 1.36, -0.31);
    [-1, 1].forEach(s => { addBox(g, 0.04, 0.05, 0.05, darkMetal, s * 0.3, 0.68, -0.1); addBox(g, 0.04, 0.16, 0.04, darkMetal, s * 0.3, 0.76, -0.1); addBox(g, 0.1, 0.07, 0.44, fabric2, s * 0.3, 0.86, 0); });
  } else if (isErgo) {
    const bk = addBox(g, 0.56, 0.84, 0.09, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.05).getStyle(), 0.76), 0, 1.03, -0.26); bk.rotation.x = -0.06;
    addBox(g, 0.4, 0.16, 0.08, fabric2, 0, 1.5, -0.28);
    addBox(g, 0.06, 0.22, 0.06, darkMetal, 0, 1.4, -0.28);
    addBox(g, 0.42, 0.1, 0.1, fabric2, 0, 0.8, -0.24);
    [-1, 1].forEach(s => { addBox(g, 0.04, 0.04, 0.05, darkMetal, s * 0.29, 0.66, -0.08); addBox(g, 0.04, 0.15, 0.04, darkMetal, s * 0.29, 0.74, -0.08); addBox(g, 0.09, 0.06, 0.42, fabric2, s * 0.29, 0.84, 0); });
  } else {
    const hBack = isOffice ? 0.68 : 0.58;
    const bk = addBox(g, 0.56, hBack, 0.11, fabric, 0, 0.58 + hBack / 2 + 0.08, -0.26); bk.rotation.x = -0.08;
    addBox(g, 0.46, 0.06, 0.045, darkMetal, 0, 0.58 + hBack + 0.06, -0.27);
    [-1, 1].forEach(s => { addBox(g, 0.035, 0.045, 0.05, darkMetal, s * 0.29, 0.66, -0.08); addBox(g, 0.035, 0.14, 0.035, darkMetal, s * 0.29, 0.74, -0.08); addBox(g, 0.09, 0.055, 0.4, fabric2, s * 0.29, 0.83, 0); });
  }
}
function buildSeat(g, kind, main, darkWood, metal, white, dark) {
  const SOFT_SEATS = ['chair_soft', 'chair_arm', 'armchair', 'lounge', 'pouf', 'sofa2', 'sofa3', 'sofa_bed', 'sofa_l'];
  if (SOFT_SEATS.includes(kind)) main = fabricify(main); else main = woodify(main);
  darkWood = woodify(darkWood); metal = metalify(metal);
  const softCopy = (rough = 0.86, light = 0) => fabricify(mat(light ? new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, light).getStyle() : main.color.getStyle(), rough));
  if (['chair_director', 'chair_office', 'chair_ergo', 'chair_operator', 'chair_visitor'].includes(kind)) { buildOfficeChair(g, kind, main, darkWood, metal, white, dark); return; }
  if (kind === 'chair' || kind === 'chair_soft') {
    [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].forEach(([x, z]) => addBox(g, 0.04, 0.45, 0.04, darkWood, x, 0.225, z));
    if (kind === 'chair_soft') {
      addBox(g, 0.46, 0.11, 0.43, softCopy(0.88), 0, 0.49, 0);
      const back = addBox(g, 0.44, 0.44, 0.11, softCopy(0.88), 0, 0.8, -0.19); back.rotation.x = -0.09;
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
    addBox(g, w - 0.16, 0.13, d - 0.18, softCopy(0.86), 0, low ? 0.43 : 0.46, 0.02);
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
    addCyl(g, 0.31, 0.31, 0.06, softCopy(0.86), 0, 0.43, 0, 28);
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
    [-0.15, 0.38].forEach(x => addBox(g, 0.68, 0.12, 0.56, softCopy(0.84), x, 0.48, -0.3));
    addBox(g, 0.6, 0.12, 0.7, softCopy(0.84), -0.47, 0.48, 0.4);
    [[-0.85, -0.7], [0.85, -0.7], [0.85, 0.05], [-0.85, 1.2], [0.0, 1.2]].forEach(([x, z]) => addBox(g, 0.05, 0.18, 0.05, darkWood, x, 0.09, z));
  }
}
function buildBed(g, kind, main, darkWood, metal, white, dark) {
  main = woodify(main); darkWood = woodify(darkWood); white = fabricify(white); metal = metalify(metal);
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
  } else if (kind === 'bed_double_soft') {
    const W = 1.62, L = 2.08;
    addBox(g, W - 0.04, 0.22, L - 0.04, darkWood, 0, 0.16, 0);
    addBox(g, W - 0.12, 0.22, L - 0.14, white, 0, 0.4, 0.02);
    addBox(g, W - 0.14, 0.09, L * 0.6, main, 0, 0.55, 0.18 * L);
    addBox(g, W + 0.04, 0.98, 0.13, main, 0, 0.55, -L / 2 + 0.035);
    [-1, 1].forEach(s => addBox(g, 0.58, 0.13, 0.36, white, s * W * 0.22, 0.56, -L * 0.32));
    [-1, 1].forEach(s => addBox(g, 0.42, 0.11, 0.32, mat('#d9c4b0', 0.9), s * W * 0.2, 0.65, -L * 0.34));
    addBox(g, W - 0.22, 0.07, 0.32, mat('#b46457', 0.9), 0, 0.61, L * 0.32);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => addBox(g, 0.07, 0.07, 0.07, darkWood, sx * (W / 2 - 0.1), 0.035, sz * (L / 2 - 0.12)));
  } else if (kind === 'bed_double_wood') {
    const W = 1.62, L = 2.08;
    addBox(g, W, 0.16, L, darkWood, 0, 0.16, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => addBox(g, 0.1, 0.34, 0.1, darkWood, sx * (W / 2 - 0.05), 0.17, sz * (L / 2 - 0.07)));
    addBox(g, W - 0.14, 0.17, L - 0.16, white, 0, 0.38, 0.01);
    addBox(g, W - 0.16, 0.08, L * 0.58, main, 0, 0.51, 0.18 * L);
    addBox(g, W + 0.04, 0.82, 0.09, darkWood, 0, 0.55, -L / 2 + 0.035);
    for (let i = 0; i < 7; i++) addBox(g, 0.035, 0.66, 0.02, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, -0.04).getStyle(), 0.7), -W * 0.4 + i * W * 0.133, 0.55, -L / 2 + 0.085);
    [-1, 1].forEach(s => addBox(g, 0.56, 0.12, 0.34, white, s * W * 0.22, 0.52, -L * 0.32));
    addBox(g, W - 0.24, 0.065, 0.3, mat('#b46457', 0.9), 0, 0.575, L * 0.32);
  } else if (kind === 'bed_double_drawers') {
    const W = 1.62, L = 2.1, H = 0.92;
    addBox(g, W, 0.34, L, darkWood, 0, 0.19, 0);
    addBox(g, W + 0.02, 0.055, L + 0.02, main, 0, 0.385, 0);
    addBox(g, W - 0.12, 0.2, L - 0.14, white, 0, 0.51, 0.01);
    addBox(g, W - 0.14, 0.085, L * 0.58, main, 0, 0.65, 0.18 * L);
    addBox(g, W + 0.02, 0.9, 0.12, main, 0, 0.57, -L / 2 + 0.03);
    [-1, 1].forEach(s => addBox(g, 0.56, 0.12, 0.34, white, s * W * 0.22, 0.665, -L * 0.32));
    addBox(g, W - 0.24, 0.065, 0.3, mat('#b46457', 0.9), 0, 0.72, L * 0.32);
    // ящики по бокам и в изножье
    [-1, 1].forEach(s => {
      for (let i = 0; i < 2; i++) {
        const z = -L * 0.22 + i * L * 0.23;
        addBox(g, 0.025, 0.25, L * 0.19, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.05).getStyle(), 0.5), s * (W / 2 + 0.012), 0.2, z);
        addBox(g, 0.025, 0.025, 0.22, metal, s * (W / 2 + 0.035), 0.2, z);
      }
    });
    for (let i = 0; i < 2; i++) {
      const x = -W * 0.23 + i * W * 0.46;
      addBox(g, W * 0.4, 0.24, 0.025, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.05).getStyle(), 0.5), x, 0.2, L / 2 + 0.012);
      addBox(g, 0.22, 0.025, 0.025, metal, x, 0.2, L / 2 + 0.035);
    }
  } else if (kind === 'bed_canopy') {
    const W = 1.6, L = 2.08;
    addBox(g, W - 0.03, 0.2, L - 0.03, darkWood, 0, 0.15, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => addBox(g, 0.075, 2.1, 0.075, darkWood, sx * (W / 2 - 0.03), 1.05, sz * (L / 2 - 0.03)));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const bxr = sx < 0 ? 0 : 0; // заглушка для читаемости
    });
    addBox(g, W, 0.055, 0.055, darkWood, 0, 2.02, -L / 2 + 0.03);
    addBox(g, W, 0.055, 0.055, darkWood, 0, 2.02, L / 2 - 0.03);
    addBox(g, 0.055, 0.055, L, darkWood, -W / 2 + 0.03, 2.02, 0);
    addBox(g, 0.055, 0.055, L, darkWood, W / 2 - 0.03, 2.02, 0);
    addBox(g, W - 0.14, 0.2, L - 0.16, white, 0, 0.37, 0.01);
    addBox(g, W - 0.16, 0.085, L * 0.58, main, 0, 0.51, 0.18 * L);
    addBox(g, W - 0.04, 0.8, 0.1, main, 0, 0.56, -L / 2 + 0.04);
    [-1, 1].forEach(s => addBox(g, 0.56, 0.12, 0.34, white, s * W * 0.22, 0.52, -L * 0.32));
    addBox(g, W - 0.24, 0.065, 0.3, mat('#b46457', 0.9), 0, 0.575, L * 0.32);
    [-1, 1].forEach(s => addBox(g, 0.16, 1.35, 0.025, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.06).getStyle(), 0.92), s * (W / 2 - 0.13), 1.3, -L / 2 + 0.02));
  } else if (kind === 'bed_single_teen') {
    const W = 1.0, L = 2.0;
    addBox(g, W, 0.2, L, darkWood, 0, 0.15, 0);
    addBox(g, W - 0.1, 0.2, L - 0.12, white, 0, 0.38, 0.01);
    addBox(g, W - 0.12, 0.085, L * 0.6, main, 0, 0.53, 0.18 * L);
    addBox(g, W + 0.02, 0.76, 0.1, main, 0, 0.55, -L / 2 + 0.03);
    for (let i = 0; i < 3; i++) addBox(g, 0.02, 0.62, 0.02, mat('#d9d2c7', 0.8), -W * 0.3 + i * W * 0.3, 0.55, -L / 2 + 0.085);
    addBox(g, 0.62, 0.12, 0.33, white, 0, 0.52, -L * 0.32);
    addBox(g, W - 0.2, 0.065, 0.3, mat('#b46457', 0.9), 0, 0.575, L * 0.32);
  }
}
function buildStorage(g, kind, main, darkWood, metal, white, dark) {
  main = woodify(main); darkWood = woodify(darkWood); metal = metalify(metal); white = woodify(white);
  const doorMat = () => woodify(mat(main.color.getStyle(), 0.82));
  const revealM = mat('#2a231c', 0.96);
  if (kind === 'wardrobe' || kind === 'wardrobe_wide') {
    const w = kind === 'wardrobe_wide' ? 1.75 : 1.02, h = 2.08, d = 0.54, doors = kind === 'wardrobe_wide' ? 3 : 2;
    addBox(g, w, h, d, main, 0, h / 2, 0);
    const dw = (w - 0.08) / doors;
    for (let i = 0; i < doors; i++) {
      addBox(g, dw - 0.015, h - 0.16, 0.035, doorMat(), -w / 2 + 0.04 + dw * (i + 0.5), h / 2 + 0.02, d / 2 + 0.015);
      addBox(g, 0.025, 0.22, 0.03, metal, -w / 2 + 0.04 + dw * i + (i < doors / 2 ? dw - 0.12 : 0.12), h / 2, d / 2 + 0.04);
      if (i > 0) addBoxSharp(g, 0.014, h - 0.16, 0.014, revealM, -w / 2 + 0.04 + dw * i, h / 2 + 0.02, d / 2 + 0.012);
    }
    addBox(g, w - 0.08, 0.08, d - 0.06, darkWood, 0, 0.04, 0);
  } else if (kind === 'dresser') {
    addBox(g, 1.2, 0.85, 0.5, main, 0, 0.44, 0);
    [0.32, 0.56, 0.8].forEach(y => addBoxSharp(g, 1.06, 0.008, 0.012, revealM, 0, y, 0.266));
    for (let r = 0; r < 3; r++) { addBox(g, 1.06, 0.21, 0.035, doorMat(), 0, 0.2 + r * 0.24, 0.265); addBox(g, 0.16, 0.02, 0.03, metal, 0, 0.2 + r * 0.24, 0.29); }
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
    addBox(g, 0.51, 0.78, 0.035, doorMat(), -0.265, 0.5, 0.24);
    addBox(g, 0.51, 0.78, 0.035, doorMat(), 0.265, 0.5, 0.24);
    addBoxSharp(g, 0.012, 0.78, 0.012, revealM, 0, 0.5, 0.262);
    [-0.04, 0.04].forEach(x => addBox(g, 0.022, 0.16, 0.03, metal, x, 0.5, 0.27));
    [[-0.45, -0.16], [0.45, -0.16], [-0.45, 0.16], [0.45, 0.16]].forEach(([x, z]) => addBox(g, 0.04, 0.1, 0.04, darkWood, x, 0.05, z));
  } else if (kind === 'sideboard') {
    addBox(g, 1.6, 0.72, 0.45, main, 0, 0.48, 0);
    for (let i = 0; i < 3; i++) addBox(g, 0.48, 0.6, 0.035, doorMat(), -0.5 + i * 0.5, 0.48, 0.24);
    [-0.25, 0.25].forEach(x => addBoxSharp(g, 0.012, 0.6, 0.012, revealM, x, 0.48, 0.262));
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
    const lid = addBox(g, 1.04, 0.12, 0.54, doorMat(), 0, 0.52, 0, 0);
    addBox(g, 0.12, 0.14, 0.03, metal, -0.32, 0.39, 0.26);
    addBox(g, 0.12, 0.14, 0.03, metal, 0.32, 0.39, 0.26);
    [[-0.4, -0.19], [0.4, -0.19], [-0.4, 0.19], [0.4, 0.19]].forEach(([x, z]) => addBox(g, 0.05, 0.05, 0.05, darkWood, x, 0.025, z));
  }
}
function addLathe(g, profile, material, seg = 32) {
  const pts = profile.map(p => new THREE.Vector2(p[0], p[1]));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, seg), material);
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function buildTabletopFlower(g, kind, main) {
  const leaf = mat('#3f7a4b', 0.72), leaf2 = mat('#5a8f56', 0.78), stemM = mat('#4c7a44', 0.86);
  const potCols = {
    flower_tbl_roses: '#e6dfd3', flower_tbl_tulips: '#bd795b', flower_tbl_daisies: '#b9c5d0',
    flower_tbl_sunflowers: '#b9815f', flower_tbl_lavender: '#ddd6ca', flower_tbl_cactus: '#c58665',
    flower_tbl_succulent: '#b9b3a8', flower_tbl_orchid: '#ece7df', flower_tbl_gerbera: '#d8cbb8',
    flower_tbl_peony: '#cfd0d2', flower_tbl_hyacinth: '#8fa2b5', flower_tbl_herbs: '#bd795b'
  };
  const potMat = mat(potCols[kind] || '#cdbfa9', 0.55, 0.05);
  // небольшой керамический горшок с блюдцем
  addCyl(g, 0.113, 0.113, 0.016, mat(new THREE.Color(potCols[kind] || '#cdbfa9').offsetHSL(0, 0, -0.06).getStyle(), 0.55, 0.05), 0, 0.008, 0, 24);
  addLathe(g, [[0.001, 0.012], [0.078, 0.012], [0.096, 0.038], [0.106, 0.135], [0.11, 0.165], [0.096, 0.165], [0.001, 0.15]], potMat, 24);
  addCyl(g, 0.115, 0.115, 0.016, mat(new THREE.Color(potCols[kind] || '#cdbfa9').offsetHSL(0, 0, -0.03).getStyle(), 0.5, 0.06), 0, 0.16, 0, 24);
  addCyl(g, 0.092, 0.092, 0.02, mat('#4b3b2a', 0.95), 0, 0.164, 0, 20);
  const bloom = (x, y, z, colr, r = 0.045, petals = 8, pS = 1.0, center = '#e6b84a') => {
    for (let p = 0; p < petals; p++) {
      const a = p * Math.PI * 2 / petals;
      const pm = addSphere(g, r, mat(colr, 0.78), x + Math.cos(a) * r * 0.62, y + Math.sin(a) * 0.18 * r, z + Math.sin(a) * r * 0.62, 1.35 * pS, 0.36, 0.85 * pS);
      pm.rotation.y = -a; pm.rotation.z = Math.cos(a) * 0.22;
    }
    if (center) addSphere(g, r * 0.36, mat(center, 0.8), x, y + 0.012, z, 1, 0.7, 1);
  };
  const leafAt = (x, y, z, rr, ang, tilt = 0.6, m = leaf) => {
    const lf = addSphere(g, rr, m, x, y, z, 0.42, 1.0, 0.72);
    lf.rotation.y = ang; lf.rotation.z = tilt; return lf;
  };
  if (kind === 'flower_tbl_cactus') {
    const cm = mat('#4f8f58', 0.8), cm2 = mat('#3f7a4b', 0.8);
    addCyl(g, 0.052, 0.058, 0.17, cm, 0, 0.265, 0, 16);
    addSphere(g, 0.055, cm, 0, 0.35, 0, 1, 1.15, 1);
    [[-0.09, 0.29, 0.011], [0.085, 0.32, -0.011]].forEach(([x, y], i) => {
      const arm = addCyl(g, 0.032, 0.036, 0.095, cm2, x, y, 0, 12); arm.rotation.z = (i ? -0.95 : 0.95);
      addSphere(g, 0.04, cm, x + (i ? 0.04 : -0.04), y + 0.045, 0, 1, 1.1, 1);
    });
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; addBox(g, 0.008, 0.16, 0.008, mat('#78b177', 0.82), Math.sin(a) * 0.052, 0.27, Math.cos(a) * 0.052); }
    bloom(0.015, 0.405, 0.02, '#e78da6', 0.03, 6, 0.85, '#f1cc58');
  } else if (kind === 'flower_tbl_succulent') {
    const cols = ['#6fa36c', '#7fb07a', '#5f9361', '#8bbd88'];
    for (let ring = 0; ring < 3; ring++) {
      const n = [10, 7, 4][ring], rr = [0.085, 0.060, 0.035][ring], yy = 0.19 + ring * 0.028;
      for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n + ring * 0.5; leafAt(Math.cos(a) * rr * 0.55, yy, Math.sin(a) * rr * 0.55, rr, -a, 0.45 + ring * 0.16, mat(cols[(i + ring) % cols.length], 0.72)); }
    }
    addSphere(g, 0.025, mat('#d7a0a7', 0.75), 0, 0.275, 0);
  } else if (kind === 'flower_tbl_lavender') {
    for (let i = 0; i < 9; i++) {
      const a = i * 1.9, rr = 0.035 + (i % 3) * 0.035, h = 0.25 + (i % 4) * 0.045;
      addTube(g, Math.sin(a) * 0.025, 0.17, Math.cos(a) * 0.025, Math.sin(a) * rr, h, Math.cos(a) * rr, 0.006, stemM);
      for (let s = 0; s < 4; s++) addSphere(g, 0.021, mat(main.color.getStyle(), 0.82), Math.sin(a) * rr, h + 0.01 + s * 0.028, Math.cos(a) * rr, 1, 1.3, 1);
    }
    for (let i = 0; i < 8; i++) { const a = i * 1.6; leafAt(Math.sin(a) * 0.065, 0.2 + (i % 2) * 0.025, Math.cos(a) * 0.065, 0.055, a, 0.9, i % 2 ? leaf : leaf2); }
  } else if (kind === 'flower_tbl_orchid') {
    // мини-орхидея: дуга-цветонос с 5 цветками
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.17, 0), new THREE.Vector3(0.01, 0.31, 0), new THREE.Vector3(0.07, 0.42, 0.015), new THREE.Vector3(0.15, 0.44, 0.02), new THREE.Vector3(0.2, 0.39, 0.025)]);
    const arch = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.007, 8, false), stemM); arch.castShadow = true; g.add(arch);
    const pts = [[0.075, 0.405, 0.015], [0.115, 0.435, 0.018], [0.155, 0.425, 0.02], [0.19, 0.395, 0.023]];
    pts.forEach(([x, y, z], idx) => {
      const cols = ['#e7b3cb', '#f0d3df', '#d99abb', '#f2c7d8'];
      for (let p = 0; p < 5; p++) { const a = -Math.PI / 2 + (p - 2) * 0.55; const pm = addSphere(g, 0.034, mat(cols[idx % cols.length], 0.76), x + Math.sin(a) * 0.028, y + Math.cos(a) * 0.015, z, 1.2, 0.42, 0.8); pm.rotation.z = a * 0.7; }
      addSphere(g, 0.015, mat('#e7c355', 0.75), x, y + 0.002, z + 0.012);
    });
    [-1, 1].forEach((s, i) => { const lf = leafAt(s * 0.065, 0.215, 0.015, 0.08, 0, 0.35, i ? leaf2 : leaf); lf.scale.set(0.42, 0.55, 0.95); });
    leafAt(0, 0.205, -0.04, 0.065, 0.6, 0.8, leaf2);
  } else if (kind === 'flower_tbl_tulips') {
    for (let i = 0; i < 5; i++) {
      const a = i * 1.55, rr = 0.035 + (i % 2) * 0.03, h = 0.34 + (i % 3) * 0.035;
      addTube(g, Math.sin(a) * 0.02, 0.16, Math.cos(a) * 0.02, Math.sin(a) * rr, h, Math.cos(a) * rr, 0.007, stemM);
      const cols = ['#e0707c', '#f09aa3', '#f4c4c8'];
      const cup = addSphere(g, 0.042, mat(cols[i % 3], 0.78), Math.sin(a) * rr, h + 0.028, Math.cos(a) * rr, 1.05, 1.35, 1.0);
      for (let p = 0; p < 3; p++) { const pm = addSphere(g, 0.03, mat(cols[(i + p) % 3], 0.76), Math.sin(a) * rr + Math.cos(p * 2.1) * 0.018, h + 0.048, Math.cos(a) * rr + Math.sin(p * 2.1) * 0.018, 0.8, 1.5, 0.8); pm.rotation.z = Math.cos(p * 2.1) * 0.35; }
    }
    [-1, 1].forEach((s, i) => { const lf = leafAt(s * 0.065, 0.235, 0, 0.095, 0, 0.35 * s, i ? leaf : leaf2); lf.scale.set(0.34, 0.95, 0.6); lf.rotation.z = s * 0.45; });
  } else if (kind === 'flower_tbl_sunflowers') {
    [0, 1, 2].forEach(i => {
      const x = (i - 1) * 0.055, z = i % 2 ? -0.03 : 0.035, h = 0.34 + (i === 1 ? 0.06 : 0);
      addTube(g, x * 0.2, 0.16, z * 0.2, x, h, z, 0.008, stemM);
      const fy = h + 0.015;
      for (let p = 0; p < 10; p++) { const a = p * Math.PI / 5; const petal = addSphere(g, 0.042, mat(main.color.getStyle(), 0.76), x + Math.cos(a) * 0.05, fy, z + Math.sin(a) * 0.05, 1.3, 0.3, 0.62); petal.rotation.y = -a; }
      addSphere(g, 0.044, mat('#5a3d24', 0.86), x, fy + 0.012, z, 1, 0.5, 1);
      leafAt(x + (i % 2 ? 0.04 : -0.04), 0.24, z, 0.065, i * 1.2, 0.9, i % 2 ? leaf : leaf2);
    });
  } else if (kind === 'flower_tbl_daisies' || kind === 'flower_tbl_gerbera') {
    const isGerbera = kind === 'flower_tbl_gerbera';
    const n = isGerbera ? 4 : 8;
    for (let i = 0; i < n; i++) {
      const a = i * 2.25, rr = isGerbera ? 0.04 + (i % 2) * 0.03 : 0.03 + (i % 3) * 0.03, h = (isGerbera ? 0.3 : 0.24) + (i % 3) * 0.035;
      addTube(g, Math.sin(a) * 0.02, 0.16, Math.cos(a) * 0.02, Math.sin(a) * rr, h, Math.cos(a) * rr, 0.006, stemM);
      if (isGerbera) {
        const cols = [main.color.getStyle(), '#f3b04e', '#e0707c', '#f0d08a'];
        bloom(Math.sin(a) * rr, h + 0.02, Math.cos(a) * rr, cols[i % cols.length], 0.052, 12, 1.1, '#6b4423');
      } else bloom(Math.sin(a) * rr, h + 0.015, Math.cos(a) * rr, main.color.getStyle(), 0.038, 9, 0.95, '#e6b84a');
    }
    for (let i = 0; i < 6; i++) { const a = i * 1.25; leafAt(Math.sin(a) * 0.06, 0.195 + (i % 2) * 0.02, Math.cos(a) * 0.06, 0.055, a, 0.95, i % 2 ? leaf : leaf2); }
  } else if (kind === 'flower_tbl_roses' || kind === 'flower_tbl_peony') {
    const isPeony = kind === 'flower_tbl_peony';
    const heads = isPeony ? [[0, 0.36, 0, 0.06], [-0.075, 0.31, 0.03, 0.052], [0.07, 0.33, -0.025, 0.055], [0.015, 0.29, 0.075, 0.048]] : [[0, 0.4, 0, 0.047], [-0.07, 0.34, 0.03, 0.042], [0.065, 0.36, -0.03, 0.042], [0.01, 0.32, 0.065, 0.039], [-0.03, 0.31, -0.06, 0.038]];
    heads.forEach(([x, y, z, r], idx) => {
      addTube(g, x * 0.25, 0.16, z * 0.25, x, y - r * 0.5, z, 0.007, stemM);
      if (isPeony) {
        for (let layer = 0; layer < 3; layer++) {
          const n = 7 - layer, rr = r * (1 - layer * 0.2), off = layer * 0.016;
          for (let p = 0; p < n; p++) { const a = p * Math.PI * 2 / n + layer * 0.5; const c = new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, layer === 2 ? 0.08 : (p % 2 ? 0.04 : -0.02)).getStyle(); addSphere(g, rr * 0.55, mat(c, 0.8), x + Math.cos(a) * rr * 0.55, y + off, z + Math.sin(a) * rr * 0.55, 1.1, 0.7, 1.0); }
        }
        addSphere(g, r * 0.25, mat('#e7c355', 0.8), x, y + 0.035, z);
      } else {
        for (let p = 0; p < 6; p++) { const a = p * Math.PI / 3; const c = new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, p % 2 ? 0.05 : -0.04).getStyle(); const pm = addSphere(g, r * 0.62, mat(c, 0.76), x + Math.cos(a) * r * 0.4, y, z + Math.sin(a) * r * 0.4, 1.15, 0.62, 0.88); pm.rotation.y = -a; }
        addSphere(g, r * 0.36, mat('#a93842', 0.76), x, y + 0.015, z);
      }
      leafAt(x + 0.04, 0.23 + idx * 0.015, z + 0.02, 0.055, idx * 1.4, 0.75, idx % 2 ? leaf : leaf2);
    });
    for (let i = 0; i < 5; i++) { const a = i * 1.3; leafAt(Math.sin(a) * 0.06, 0.2, Math.cos(a) * 0.06, 0.055, a, 0.95, i % 2 ? leaf : leaf2); }
  } else if (kind === 'flower_tbl_hyacinth') {
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.05, z = i % 2 ? 0.03 : -0.025, h = 0.28 + i * 0.02;
      addCyl(g, 0.012, 0.014, 0.14, stemM, x, 0.23, z, 10);
      for (let s = 0; s < 13; s++) { const a = s * 2.4, rr = 0.03 * (1 - s / 20); addSphere(g, 0.021, mat(main.color.getStyle(), 0.78), x + Math.cos(a) * rr, 0.27 + s * 0.016, z + Math.sin(a) * rr, 0.9, 0.9, 0.9); }
      addSphere(g, 0.018, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, -0.12).getStyle(), 0.78), x, 0.49, z);
    }
    for (let i = 0; i < 6; i++) { const a = i * 1.2; const lf = leafAt(Math.sin(a) * 0.055, 0.21, Math.cos(a) * 0.055, 0.07, a, 0.4, i % 2 ? leaf : leaf2); lf.scale.set(0.42, 1.0, 0.55); lf.rotation.z = Math.sin(a) * 0.35; }
  } else {
    // пряные травы
    for (let i = 0; i < 16; i++) {
      const a = i * 2.2, rr = 0.025 + (i % 4) * 0.022, h = 0.22 + (i % 5) * 0.032;
      addTube(g, Math.sin(a) * 0.02, 0.16, Math.cos(a) * 0.02, Math.sin(a) * rr, h, Math.cos(a) * rr, 0.005, stemM);
      leafAt(Math.sin(a) * rr, h + 0.005, Math.cos(a) * rr, 0.042, a, 0.75, i % 3 ? leaf : leaf2);
      if (i % 4 === 0) addSphere(g, 0.017, mat(main.color.getStyle(), 0.78), Math.sin(a) * rr, h + 0.052, Math.cos(a) * rr, 1, 1, 1);
    }
  }
}
function buildDecor(g, kind, main, darkWood, metal, white, dark) {
  const leafD = mat('#356b42', 0.74), leafM = mat('#437a4b', 0.72), leafL = mat('#5b8e57', 0.76), leafO = mat('#738d5c', 0.78);
  const soil = mat('#3a2c20', 0.96), bark = applySurface(mat('#6b5138', 0.9), 'wood');
  const torus = (R, r, material, x, y, z, rx = Math.PI / 2, seg = 28) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(R, r, 8, seg), material);
    m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
  };
  if (kind === 'rug_rect') {
    const RUG_Y = 0.043;
    const c0 = new THREE.Color(main.color.getStyle());
    const pile = applySurface(mat(c0.getStyle(), 0.97), 'rug');
    const border = applySurface(mat(c0.clone().offsetHSL(0, -0.04, -0.11).getStyle(), 0.97), 'rug');
    const accent = applySurface(mat(c0.clone().offsetHSL(0, 0.02, 0.18).getStyle(), 0.96), 'rug');
    addBoxSharp(g, 1.28, 0.016, 1.28, border, 0, RUG_Y + 0.008, 0);
    addBoxSharp(g, 1.16, 0.024, 1.16, pile, 0, RUG_Y + 0.014, 0);
    // тканая рамка и внутренние полосы поверх ворса
    const fy = RUG_Y + 0.03;
    [[0, 0.49, 0, 1.02, 0.035], [0, -0.49, 0, 1.02, 0.035], [-0.49, 0, 0.49, 0.035, 1.02], [0.49, 0, -0.49, 0.035, 1.02]].forEach(([sx, sz, px, pw, pd]) => {
      addBoxSharp(g, pw, 0.008, pd, accent, px, fy, sz * 0.95);
    });
    [[0, 0.39, 0, 0.86, 0.018], [0, -0.39, 0, 0.86, 0.018], [-0.39, 0, 0.39, 0.018, 0.86], [0.39, 0, -0.39, 0.018, 0.86]].forEach(([sx, sz, px, pw, pd]) => {
      addBoxSharp(g, pw, 0.007, pd, border, px, fy + 0.002, sz * 0.95);
    });
    // бахрома по двум коротким сторонам
    const fringe = fabricify(mat(c0.clone().offsetHSL(0, -0.06, 0.15).getStyle(), 0.96));
    [-1, 1].forEach(sx => {
      for (let i = 0; i < 15; i++) {
        const zz = -0.57 + i * (1.14 / 14), len = 0.055 + (i % 3) * 0.012;
        addBoxSharp(g, len, 0.007, 0.009, fringe, sx * (0.64 + len / 2), RUG_Y + 0.004, zz);
      }
    });
  } else if (kind === 'rug_round') {
    const c0 = new THREE.Color(main.color.getStyle());
    const pileR = applySurface(mat(c0.getStyle(), 0.97), 'rug');
    const borderR = applySurface(mat(c0.clone().offsetHSL(0, -0.04, -0.11).getStyle(), 0.97), 'rug');
    const accentR = applySurface(mat(c0.clone().offsetHSL(0, 0.02, 0.18).getStyle(), 0.96), 'rug');
    addCyl(g, 0.685, 0.685, 0.018, borderR, 0, 0.05, 0, 40);
    addCyl(g, 0.62, 0.62, 0.024, pileR, 0, 0.058, 0, 40);
    torus(0.53, 0.011, accentR, 0, 0.073, 0, Math.PI / 2, 44);
    torus(0.43, 0.008, borderR, 0, 0.073, 0, Math.PI / 2, 40);
    addCyl(g, 0.16, 0.16, 0.012, accentR, 0, 0.073, 0, 28);
    addCyl(g, 0.09, 0.09, 0.014, borderR, 0, 0.074, 0, 24);
  } else if (kind === 'plant_fig') {
    addCyl(g, 0.24, 0.255, 0.024, mat('#4a433c', 0.8), 0, 0.012, 0, 28);
    const potM = applySurface(mat('#3b3632', 0.7), 'plaster');
    addLathe(g, [[0.001, 0.018], [0.16, 0.018], [0.19, 0.06], [0.22, 0.36], [0.225, 0.385], [0.2, 0.385], [0.001, 0.36]], potM, 30);
    torus(0.212, 0.014, mat('#4a433c', 0.74), 0, 0.385, 0, Math.PI / 2, 30);
    addCyl(g, 0.195, 0.195, 0.016, soil, 0, 0.375, 0, 26);
    addTube(g, 0, 0.37, 0, 0.02, 0.86, 0.01, 0.034, bark);
    addTube(g, 0.02, 0.82, 0.01, -0.2, 1.22, 0.05, 0.022, bark);
    addTube(g, 0.02, 0.9, 0.01, 0.23, 1.3, -0.06, 0.02, bark);
    addTube(g, 0.02, 0.98, 0.01, 0.05, 1.45, 0.06, 0.017, bark);
    const mats = [leafD, leafM, leafL, leafM];
    for (let i = 0; i < 20; i++) {
      const tier = i % 5, a = i * 2.35, rr = 0.16 + tier * 0.035;
      const y = 0.92 + tier * 0.145 + (i % 3) * 0.02;
      const lf = addSphere(g, 0.165 + (i % 3) * 0.015, mats[i % 4], Math.sin(a) * rr, y, Math.cos(a) * rr, 0.68, 1.05 + (i % 2) * 0.15, 0.14);
      lf.rotation.y = a; lf.rotation.z = Math.sin(a) * 0.62; lf.rotation.x = -0.18 + Math.cos(a) * 0.25;
    }
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + 0.4, rr = 0.08;
      const lf = addSphere(g, 0.1, leafL, Math.sin(a) * rr, 1.67 + (i % 2) * 0.05, Math.cos(a) * rr, 0.55, 1.25, 0.16);
      lf.rotation.y = a; lf.rotation.z = Math.sin(a) * 0.45;
    }
  } else if (kind === 'plant_slim') {
    addCyl(g, 0.185, 0.2, 0.022, mat('#c6bcab', 0.82), 0, 0.011, 0, 26);
    addLathe(g, [[0.001, 0.015], [0.13, 0.015], [0.15, 0.04], [0.17, 0.42], [0.175, 0.45], [0.155, 0.45], [0.001, 0.42]], applySurface(mat('#d7d1c6', 0.62), 'plaster'), 28);
    torus(0.165, 0.012, mat('#c9c1b5', 0.7), 0, 0.45, 0, Math.PI / 2, 26);
    addCyl(g, 0.15, 0.15, 0.016, soil, 0, 0.435, 0, 22);
    const sword = [leafD, leafM, leafL, leafO];
    for (let i = 0; i < 14; i++) {
      const a = i * 2.399, r = 0.045 + (i % 4) * 0.018, h = 0.82 + (i % 5) * 0.15;
      const lf = addSphere(g, 0.15, sword[i % 4], Math.sin(a) * r, 0.44 + h * 0.5, Math.cos(a) * r, 0.2, h / 0.3, 0.065);
      lf.rotation.y = a; lf.rotation.z = Math.sin(a) * 0.2; lf.rotation.x = Math.cos(a) * 0.2;
    }
  } else if (kind === 'tree') {
    addCyl(g, 0.11, 0.17, 0.09, bark, 0, 0.045, 0, 16);
    addCyl(g, 0.07, 0.12, 1.3, bark, 0, 0.7, 0, 14);
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; addTube(g, 0, 0.12, 0, Math.sin(a) * 0.22, 0.025, Math.cos(a) * 0.22, 0.035, bark); }
    addTube(g, 0, 1.05, 0, -0.34, 1.42, 0.12, 0.035, bark);
    addTube(g, 0, 1.1, 0, 0.35, 1.36, -0.08, 0.032, bark);
    addTube(g, 0, 1.2, 0, 0.04, 1.62, 0.05, 0.028, bark);
    addTube(g, 0, 0.95, 0, 0.05, 1.32, -0.3, 0.03, bark);
    const canopy = [[0, 1.62, 0, 0.46, leafM], [-0.32, 1.44, 0.12, 0.34, leafD], [0.34, 1.4, 0.06, 0.35, leafL], [0.04, 1.36, -0.32, 0.33, leafD], [0.02, 1.78, 0.04, 0.3, leafL], [-0.2, 1.62, -0.2, 0.27, leafO], [0.24, 1.65, 0.22, 0.26, leafD]];
    canopy.forEach(([x, y, z, r, m]) => { addSphere(g, r, m, x, y, z, 1.05, 0.86, 1.05); });
    for (let i = 0; i < 8; i++) { const a = i * 0.8; addSphere(g, 0.2, i % 2 ? leafL : leafO, Math.sin(a) * 0.38, 1.3 + (i % 3) * 0.15, Math.cos(a) * 0.34, 1.1, 0.8, 1.1); }
  } else if (kind === 'bush') {
    const cm = new THREE.Color(main.color.getStyle());
    const ms = [main, mat(cm.clone().offsetHSL(0, 0.02, -0.07).getStyle(), 0.74), mat(cm.clone().offsetHSL(0, -0.02, 0.09).getStyle(), 0.74), leafD, leafL];
    addCyl(g, 0.035, 0.065, 0.24, bark, 0, 0.12, 0, 10);
    addTube(g, 0, 0.2, 0, -0.2, 0.36, 0.05, 0.022, bark);
    addTube(g, 0, 0.22, 0, 0.2, 0.38, -0.04, 0.02, bark);
    addTube(g, 0, 0.24, 0, 0.04, 0.48, 0.03, 0.018, bark);
    addCyl(g, 0.1, 0.13, 0.025, mat('#4a3b2a', 0.96), 0, 0.012, 0, 20);
    const clumps = [[0, 0.33, 0, 0.33], [-0.24, 0.25, 0.05, 0.24], [0.23, 0.24, -0.04, 0.25], [0.05, 0.22, 0.24, 0.24], [-0.06, 0.52, 0.02, 0.22], [0.18, 0.42, 0.14, 0.2], [-0.2, 0.4, -0.14, 0.2], [0.02, 0.25, -0.24, 0.22], [0.24, 0.36, 0.2, 0.17], [-0.16, 0.2, 0.24, 0.18]];
    clumps.forEach(([x, y, z, r], i) => addSphere(g, r, ms[i % ms.length], x, y, z, 1.05, 0.88, 1.05));
    for (let i = 0; i < 7; i++) { const a = i * 1.4, rr = 0.19 + (i % 2) * 0.08; addSphere(g, 0.026, mat(i % 2 ? '#f1e4c2' : '#e8c07a', 0.84), Math.sin(a) * rr, 0.4 + (i % 3) * 0.07, Math.cos(a) * rr); }
  } else if (kind === 'plant_cactus') {
    addCyl(g, 0.225, 0.24, 0.022, mat('#c6bcab', 0.82), 0, 0.011, 0, 28);
    addLathe(g, [[0.001, 0.016], [0.15, 0.016], [0.17, 0.045], [0.195, 0.34], [0.2, 0.365], [0.178, 0.365], [0.001, 0.34]], applySurface(mat('#c88463', 0.68), 'plaster'), 28);
    torus(0.19, 0.012, mat('#b57353', 0.72), 0, 0.365, 0, Math.PI / 2, 26);
    addCyl(g, 0.175, 0.175, 0.018, soil, 0, 0.345, 0, 24);
    for (let i = 0; i < 9; i++) { const a = i * 0.7; addSphere(g, 0.022, mat(i % 2 ? '#d6cfc0' : '#a9a093', 0.9), Math.sin(a) * 0.13, 0.365, Math.cos(a) * 0.13, 1, 0.6, 1); }
    const cactusMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(main.color.getStyle()), roughness: 0.72 });
    const cactusDark = mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, -0.07).getStyle(), 0.76);
    const body = addCyl(g, 0.125, 0.145, 0.56, cactusMat, 0, 0.64, 0, 20); body.scale.z = 0.9;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; addCyl(g, 0.022, 0.024, 0.5, cactusDark, Math.sin(a) * 0.115, 0.64, Math.cos(a) * 0.105, 8); }
    addSphere(g, 0.125, cactusMat, 0, 0.92, 0, 1, 0.76, 0.9);
    const arm1 = addCyl(g, 0.06, 0.072, 0.28, cactusMat, 0.2, 0.68, 0, 14); arm1.rotation.z = -0.38;
    addSphere(g, 0.072, cactusMat, 0.255, 0.82, 0, 1, 1, 1);
    addCyl(g, 0.055, 0.065, 0.2, cactusMat, 0.255, 0.92, 0, 14);
    const arm2 = addCyl(g, 0.055, 0.068, 0.23, cactusMat, -0.19, 0.59, 0.02, 14); arm2.rotation.z = 0.42;
    addSphere(g, 0.068, cactusMat, -0.235, 0.71, 0.02);
    addCyl(g, 0.05, 0.06, 0.17, cactusMat, -0.235, 0.79, 0.02, 14);
    for (let i = 0; i < 18; i++) { const a = i * 1.13, yy = 0.42 + (i % 7) * 0.085; addSphere(g, 0.008, mat('#e9e2cf', 0.9), Math.sin(a) * 0.135, yy, Math.cos(a) * 0.12); }
    const flower = mat('#e89aa6', 0.8);
    for (let p = 0; p < 6; p++) { const a = p * Math.PI / 3; addSphere(g, 0.032, flower, Math.sin(a) * 0.03, 1.04, Math.cos(a) * 0.03, 1.2, 0.5, 0.85).rotation.y = -a; }
    addSphere(g, 0.022, mat('#f1cd6a', 0.8), 0, 1.048, 0);
  } else if (kind === 'plant_orchid') {
    addCyl(g, 0.175, 0.19, 0.022, mat('#d8d3c9', 0.8), 0, 0.011, 0, 28);
    addLathe(g, [[0.001, 0.015], [0.12, 0.015], [0.145, 0.04], [0.175, 0.26], [0.18, 0.29], [0.16, 0.29], [0.001, 0.27]], applySurface(mat('#ece7df', 0.55), 'plaster'), 30);
    torus(0.172, 0.012, mat('#ded8cd', 0.6), 0, 0.29, 0, Math.PI / 2, 28);
    addCyl(g, 0.153, 0.153, 0.018, mat('#4c4532', 0.96), 0, 0.275, 0, 22);
    const orchidLeaf = mat('#3a7448', 0.66), orchidLeaf2 = mat('#4d8856', 0.7);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.15 + 0.2, rr = 0.11 + (i % 2) * 0.03;
      const lf = addSphere(g, 0.17, i % 2 ? orchidLeaf : orchidLeaf2, Math.sin(a) * rr, 0.34 + (i % 2) * 0.025, Math.cos(a) * rr, 0.56, 0.24, 1.35);
      lf.rotation.y = a; lf.rotation.z = Math.sin(a) * 0.25; lf.rotation.x = 0.28;
    }
    addTube(g, 0.02, 0.27, 0, 0.05, 1.15, 0.02, 0.008, mat('#7a6a52', 0.8));
    const stemM = mat('#5a7c42', 0.8), petalA = mat(main.color.getStyle(), 0.8), petalB = mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, -0.05, 0.12).getStyle(), 0.8);
    const bloomAt = (x, y, z, s, idx) => {
      for (let p = 0; p < 5; p++) {
        const a = -Math.PI / 2 + (p - 2) * 0.58;
        const pm = addSphere(g, 0.045 * s, p % 2 ? petalA : petalB, x + Math.sin(a) * 0.035 * s, y + Math.cos(a) * 0.02 * s, z, 1.15, 0.42, 0.85);
        pm.rotation.z = -a * 0.75;
      }
      addSphere(g, 0.018 * s, mat('#e0b44c', 0.78), x, y + 0.004, z + 0.018 * s);
      addSphere(g, 0.014 * s, mat('#b85a72', 0.75), x, y - 0.004, z + 0.012 * s);
    };
    const stems = [[0.06, 0.42, 0.02, 0.2, 1.02, 0.06, 0.34, 1.12, 0.1], [-0.05, 0.38, -0.02, -0.16, 0.95, -0.05, -0.27, 1.02, -0.12]];
    stems.forEach((pts, si) => {
      const [x0, y0, z0, x1, y1, z1, x2, y2, z2] = pts;
      addTube(g, x0, 0.27, z0, x1, y1, z1, 0.007, stemM);
      addTube(g, x1, y1, z1, x2, y2, z2, 0.006, stemM);
      for (let k = 0; k < 5; k++) {
        const t = 0.28 + k * 0.16;
        const x = x0 * (1 - t) * (1 - t) + 2 * x1 * (1 - t) * t + x2 * t * t;
        const y = y0 * (1 - t) * (1 - t) + 2 * y1 * (1 - t) * t + y2 * t * t;
        const z = z0 * (1 - t) * (1 - t) + 2 * z1 * (1 - t) * t + z2 * t * t;
        bloomAt(x, y, z, 0.95 - k * 0.07, si * 5 + k);
      }
    });
  } else if (kind === 'vase' || kind === 'vase_floor') {
    const c0 = new THREE.Color(main.color.getStyle());
    const glazed = applySurface(new THREE.MeshStandardMaterial({ color: c0, roughness: 0.28, metalness: 0.05, envMapIntensity: 1.1 }), 'plaster');
    const trim = applySurface(mat(c0.clone().offsetHSL(0, -0.03, -0.12).getStyle(), 0.34, 0.08), 'plaster');
    const flCols = ['#d9a0a4', '#e8d8bd', '#c9857d', '#dfc9a4'];
    if (kind === 'vase') {
      addCyl(g, 0.115, 0.125, 0.018, mat(c0.clone().offsetHSL(0, -0.03, -0.12).getStyle(), 0.4, 0.05), 0, 0.009, 0, 24);
      addLathe(g, [[0.001, 0.012], [0.085, 0.012], [0.105, 0.055], [0.125, 0.19], [0.112, 0.33], [0.078, 0.43], [0.058, 0.5], [0.064, 0.56], [0.078, 0.585], [0.062, 0.59], [0.05, 0.525], [0.001, 0.5]], glazed, 32);
      torus(0.074, 0.008, trim, 0, 0.588, 0, Math.PI / 2, 28);
      torus(0.115, 0.006, trim, 0, 0.32, 0, Math.PI / 2, 30);
      addCyl(g, 0.062, 0.06, 0.012, soil, 0, 0.56, 0, 20);
      const stems = [[0.02, 0.58, 0, 0.15, 1.02, 0.05], [-0.02, 0.58, 0.02, -0.12, 0.96, -0.06], [0.01, 0.58, 0, 0.03, 0.9, 0.1]];
      stems.forEach(([x1, y1, z1, x2, y2, z2], si) => {
        addTube(g, x1, y1, z1, x2, y2, z2, 0.007, mat('#52633d', 0.9));
        for (let l = 0; l < 3; l++) { const t = 0.45 + l * 0.2; const lx = x1 + (x2 - x1) * t, ly = y1 + (y2 - y1) * t, lz = z1 + (z2 - z1) * t; const lf = addSphere(g, 0.085, leafM, lx + (l % 2 ? 0.045 : -0.04), ly, lz, 0.55, 1.1, 0.2); lf.rotation.z = (l % 2 ? 0.5 : -0.45); lf.rotation.y = si * 1.1; }
        for (let b = 0; b < 3; b++) { const t = 0.72 + b * 0.14; addSphere(g, 0.034, mat(flCols[(si + b) % 4], 0.78), x1 + (x2 - x1) * t + Math.sin(b * 2.1) * 0.045, y1 + (y2 - y1) * t + Math.cos(b * 1.7) * 0.025, z1 + (z2 - z1) * t, 1.2, 0.8, 1.1); }
      });
    } else {
      addCyl(g, 0.18, 0.2, 0.025, mat(c0.clone().offsetHSL(0, -0.03, -0.12).getStyle(), 0.4, 0.05), 0, 0.012, 0, 28);
      addLathe(g, [[0.001, 0.018], [0.14, 0.018], [0.18, 0.05], [0.21, 0.22], [0.2, 0.5], [0.155, 0.72], [0.098, 0.86], [0.102, 0.96], [0.128, 1.03], [0.108, 1.045], [0.088, 0.96], [0.001, 0.94]], glazed, 34);
      torus(0.118, 0.012, trim, 0, 1.038, 0, Math.PI / 2, 30);
      torus(0.205, 0.008, trim, 0, 0.46, 0, Math.PI / 2, 32);
      addCyl(g, 0.098, 0.094, 0.015, soil, 0, 0.96, 0, 22);
      for (let i = 0; i < 5; i++) {
        const a = i * 1.26, r1 = 0.04 + (i % 2) * 0.03, r2 = 0.16 + (i % 3) * 0.05;
        const x2 = Math.sin(a) * r2, z2 = Math.cos(a) * r2, y2 = 1.42 + (i % 2) * 0.12;
        addTube(g, Math.sin(a) * 0.03, 0.97, Math.cos(a) * 0.03, x2, y2, z2, 0.011, bark);
        for (let l = 0; l < 3; l++) { const t = 0.55 + l * 0.18; const lx = x2 * t, ly = 0.97 + (y2 - 0.97) * t, lz = z2 * t; const lf = addSphere(g, 0.1, l % 2 ? leafM : leafD, lx + 0.04 * Math.sin(a + l), ly, lz + 0.04 * Math.cos(a + l), 0.55, 1.1, 0.22); lf.rotation.z = Math.sin(a) * 0.5; lf.rotation.y = a; }
        for (let b = 0; b < 2; b++) addSphere(g, 0.055, mat(flCols[(i + b) % 4], 0.82), x2 * (0.9 + b * 0.1), y2 + b * 0.05, z2 * (0.9 + b * 0.1), 1.15, 0.8, 1.0);
      }
    }
  } else if (kind === 'mirror') {
    const frameM = woodify(mat(darkWood.color.getStyle(), 0.66));
    const frameLight = woodify(mat(new THREE.Color(darkWood.color.getStyle()).offsetHSL(0, 0, 0.08).getStyle(), 0.62));
    const mc = document.createElement('canvas'); mc.width = 256; mc.height = 512;
    const mx = mc.getContext('2d');
    const mg = mx.createLinearGradient(0, 0, 256, 512);
    mg.addColorStop(0, '#f4fafc'); mg.addColorStop(0.35, '#c7dbe2'); mg.addColorStop(0.62, '#e9f2f4'); mg.addColorStop(1, '#a9c0c9');
    mx.fillStyle = mg; mx.fillRect(0, 0, 256, 512);
    mx.strokeStyle = 'rgba(255,255,255,0.55)'; mx.lineWidth = 26; mx.beginPath(); mx.moveTo(30, 0); mx.lineTo(140, 512); mx.stroke();
    mx.strokeStyle = 'rgba(255,255,255,0.28)'; mx.lineWidth = 10; mx.beginPath(); mx.moveTo(85, 0); mx.lineTo(195, 512); mx.stroke();
    mx.fillStyle = 'rgba(120,150,160,0.18)'; mx.beginPath(); mx.moveTo(0, 390); mx.lineTo(256, 300); mx.lineTo(256, 512); mx.lineTo(0, 512); mx.closePath(); mx.fill();
    const mtex = new THREE.CanvasTexture(mc); mtex.colorSpace = THREE.SRGBColorSpace;
    const glass = new THREE.MeshStandardMaterial({ map: mtex, roughness: 0.12, metalness: 0.35, envMapIntensity: 1.0 });
    addBoxSharp(g, 0.96, 0.055, 0.42, frameM, 0, 0.028, 0);
    addBoxSharp(g, 0.84, 0.045, 0.34, frameLight, 0, 0.075, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => addBoxSharp(g, 0.09, 0.035, 0.09, frameM, sx * 0.4, 0.017, sz * 0.17));
    addBoxSharp(g, 0.76, 1.9, 0.07, frameM, 0, 1.02, 0);
    addBoxSharp(g, 0.62, 1.76, 0.02, glass, 0, 1.04, 0.062);
    addBoxSharp(g, 0.1, 1.84, 0.085, frameLight, -0.33, 1.03, 0.045);
    addBoxSharp(g, 0.1, 1.84, 0.085, frameLight, 0.33, 1.03, 0.045);
    addBoxSharp(g, 0.76, 0.1, 0.085, frameLight, 0, 1.9, 0.045);
    addBoxSharp(g, 0.76, 0.1, 0.085, frameLight, 0, 0.16, 0.045);
    addBoxSharp(g, 0.045, 1.68, 0.06, mat('#b2925e', 0.32, 0.72), -0.27, 1.03, 0.07);
    addBoxSharp(g, 0.045, 1.68, 0.06, mat('#b2925e', 0.32, 0.72), 0.27, 1.03, 0.07);
    addBoxSharp(g, 0.58, 0.045, 0.06, mat('#b2925e', 0.32, 0.72), 0, 1.86, 0.07);
    addBoxSharp(g, 0.58, 0.045, 0.06, mat('#b2925e', 0.32, 0.72), 0, 0.2, 0.07);
    addBoxSharp(g, 0.3, 0.055, 0.1, frameLight, 0, 1.975, 0.02);
    addSphere(g, 0.055, frameLight, 0, 2.015, 0.02);
  } else if (kind === 'sculpture') {
    const stone = mat('#5a544d', 0.76), baseM = mat('#494540', 0.78), baseL = mat('#6b645b', 0.74), brass = mat('#b58a49', 0.34, 0.72);
    addBoxSharp(g, 0.58, 0.07, 0.58, baseM, 0, 0.035, 0);
    addBoxSharp(g, 0.5, 0.045, 0.5, baseL, 0, 0.093, 0);
    addBoxSharp(g, 0.36, 0.64, 0.36, stone, 0, 0.435, 0);
    addBoxSharp(g, 0.46, 0.055, 0.46, baseL, 0, 0.78, 0);
    addBoxSharp(g, 0.18, 0.065, 0.012, brass, 0, 0.5, 0.187);
    const ring = new THREE.Mesh(new THREE.TorusKnotGeometry(0.23, 0.068, 72, 12), main);
    ring.position.set(0, 1.12, 0); ring.rotation.x = 0.38; ring.castShadow = true; ring.receiveShadow = true; g.add(ring);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.022, 10, 48, Math.PI * 1.15), metal);
    arc.position.set(0, 1.12, -0.02); arc.rotation.x = 1.2; arc.rotation.z = 0.25; arc.castShadow = true; g.add(arc);
    addSphere(g, 0.075, stone, 0.03, 1.13, 0.03);
  } else if (kind === 'basket') {
    const wm = main, wd = mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, -0.03, -0.09).getStyle(), 0.9);
    const wl = mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0.02, 0.1).getStyle(), 0.9);
    addLathe(g, [[0.001, 0], [0.21, 0], [0.255, 0.06], [0.295, 0.26], [0.305, 0.42], [0.275, 0.42], [0.265, 0.26], [0.225, 0.08], [0.001, 0.06]], wm, 30);
    torus(0.3, 0.027, wl, 0, 0.42, 0, Math.PI / 2, 30);
    torus(0.255, 0.013, wd, 0, 0.12, 0, Math.PI / 2, 28);
    torus(0.283, 0.012, wd, 0, 0.24, 0, Math.PI / 2, 28);
    torus(0.298, 0.012, wl, 0, 0.35, 0, Math.PI / 2, 30);
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      addTube(g, Math.sin(a) * 0.222, 0.07, Math.cos(a) * 0.222, Math.sin(a) * 0.302, 0.41, Math.cos(a) * 0.302, 0.012, i % 2 ? wd : wl, 6);
    }
    [-1, 1].forEach(sx => { const h = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 22, Math.PI), wd); h.position.set(sx * 0.3, 0.42, 0); h.rotation.y = Math.PI / 2; h.rotation.z = sx * 0.15; h.castShadow = true; g.add(h); });
    const cloth = fabricify(mat('#e8dfd0', 0.95));
    const roll = addCyl(g, 0.11, 0.11, 0.42, cloth, 0, 0.52, -0.02, 20); roll.rotation.z = Math.PI / 2;
    const roll2 = addCyl(g, 0.075, 0.075, 0.36, fabricify(mat('#9aa9a3', 0.95)), 0, 0.69, -0.02, 18); roll2.rotation.z = Math.PI / 2;
    addSphere(g, 0.1, fabricify(mat('#c98574', 0.94)), 0.06, 0.47, 0.14);
    addSphere(g, 0.075, fabricify(mat('#7c8b96', 0.94)), -0.13, 0.45, 0.17);
    addTube(g, 0.05, 0.57, 0.16, 0.24, 0.82, 0.1, 0.006, mat('#c8b28a', 0.55), 6);
    addTube(g, -0.06, 0.56, 0.18, 0.1, 0.8, 0.2, 0.006, mat('#c8b28a', 0.55), 6);
  } else if (kind === 'floor_clock') {
    const wood = woodify(mat(main.color.getStyle(), 0.66));
    const woodD = woodify(mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, -0.02, -0.1).getStyle(), 0.72));
    const brass = mat('#b18a4c', 0.36, 0.72), faceM = mat('#f1ead8', 0.82), tick = mat('#2c261f', 0.6);
    const glassM = new THREE.MeshStandardMaterial({ color: 0xdde7ea, roughness: 0.1, metalness: 0.25, transparent: true, opacity: 0.28 });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => addBoxSharp(g, 0.075, 0.035, 0.075, woodD, sx * 0.21, 0.017, sz * 0.12));
    addBoxSharp(g, 0.54, 0.085, 0.33, wood, 0, 0.055, 0);
    addBoxSharp(g, 0.5, 0.045, 0.3, woodD, 0, 0.12, 0);
    addBoxSharp(g, 0.44, 0.58, 0.26, wood, 0, 0.43, 0);
    addBoxSharp(g, 0.36, 0.045, 0.2, woodD, 0, 0.735, 0);
    addBoxSharp(g, 0.34, 0.76, 0.22, wood, 0, 1.1, 0);
    addBoxSharp(g, 0.38, 0.04, 0.25, woodD, 0, 1.49, 0);
    addBoxSharp(g, 0.5, 0.35, 0.3, wood, 0, 1.66, 0);
    addBoxSharp(g, 0.56, 0.05, 0.34, woodD, 0, 1.855, 0);
    addBoxSharp(g, 0.46, 0.045, 0.28, wood, 0, 1.9, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      addCyl(g, 0.025, 0.028, 0.3, woodD, sx * 0.2, 1.66, sz * 0.145, 12);
      addSphere(g, 0.032, brass, sx * 0.2, 1.825, sz * 0.145);
      addSphere(g, 0.028, brass, sx * 0.2, 1.5, sz * 0.145);
    });
    // дверца маятника
    addBoxSharp(g, 0.22, 0.46, 0.016, mat('#2c241d', 0.8), 0, 1.08, 0.112);
    addBoxSharp(g, 0.18, 0.41, 0.008, glassM, 0, 1.08, 0.122);
    for (let i = 0; i < 2; i++) addBoxSharp(g, 0.018, 0.44, 0.018, woodD, i ? 0.105 : -0.105, 1.08, 0.12);
    addTube(g, 0, 1.34, 0.13, 0, 0.9, 0.13, 0.008, brass, 6);
    const bob = addCyl(g, 0.055, 0.055, 0.016, brass, 0, 0.88, 0.13, 24); bob.rotation.x = Math.PI / 2;
    addCyl(g, 0.014, 0.014, 0.16, brass, -0.06, 1.04, 0.13, 10);
    addCyl(g, 0.014, 0.014, 0.16, brass, 0.06, 1.04, 0.13, 10);
    // циферблат
    const dial = addCyl(g, 0.165, 0.165, 0.024, faceM, 0, 1.66, 0.162, 36); dial.rotation.x = Math.PI / 2;
    torus(0.17, 0.016, brass, 0, 1.66, 0.178, 0, 36);
    torus(0.142, 0.005, tick, 0, 1.66, 0.18, 0, 36);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, rr = 0.125;
      const t = addBoxSharp(g, i % 3 === 0 ? 0.016 : 0.009, i % 3 === 0 ? 0.038 : 0.024, 0.006, tick, Math.sin(a) * rr, 1.66 + Math.cos(a) * rr, 0.186);
      t.rotation.z = -a;
    }
    const hour = addBoxSharp(g, 0.016, 0.085, 0.008, tick, -0.045, 1.72, 0.192); hour.rotation.z = 0.75;
    const min = addBoxSharp(g, 0.011, 0.125, 0.008, tick, -0.06, 1.62, 0.194); min.rotation.z = -0.55;
    addSphere(g, 0.016, brass, 0, 1.66, 0.195);
    addBoxSharp(g, 0.2, 0.045, 0.015, woodD, 0, 0.53, 0.136);
    addBoxSharp(g, 0.12, 0.04, 0.015, brass, 0, 0.53, 0.146);
  } else if (kind === 'decor_books') {
    const cols = ['#7a3d35', '#2f4a5c', '#b88c4f', '#4b5a43', '#d9cdb8'];
    const pageM = mat('#efe6d2', 0.95), pageD = mat('#d8ccb4', 0.95);
    const bhs = [0.064, 0.052, 0.07, 0.05, 0.06];
    const bws = [0.35, 0.31, 0.34, 0.29, 0.33];
    const bds = [0.25, 0.23, 0.26, 0.22, 0.24];
    let y = 0;
    for (let i = 0; i < 5; i++) {
      const bw = bws[i], bd = bds[i], bh = bhs[i];
      const cx = (i % 2 ? 0.022 : -0.014), cz = (i % 2 ? -0.016 : 0.014), rot = (i - 2) * 0.09;
      const cover = applySurface(mat(cols[i], 0.76), 'fabric');
      const spineC = mat(new THREE.Color(cols[i]).offsetHSL(0, 0, -0.09).getStyle(), 0.76);
      const gold = mat('#c7a661', 0.42, 0.45);
      const by = y + bh / 2;
      const book = new THREE.Group(); book.position.set(cx, by, cz); book.rotation.y = rot; g.add(book);
      addBoxSharp(book, bw, 0.009, bd, cover, 0, bh / 2 - 0.0045, 0);
      addBoxSharp(book, bw, 0.009, bd, cover, 0, -bh / 2 + 0.0045, 0);
      addBoxSharp(book, bw - 0.01, bh - 0.016, bd - 0.012, pageM, 0.003, 0, 0);
      addBoxSharp(book, 0.006, bh - 0.02, bd - 0.016, pageD, bw / 2 - 0.007, 0, 0);
      for (let p = 0; p < 3; p++) addBoxSharp(book, 0.004, 0.003, bd - 0.02, pageD, bw / 2 - 0.004, -bh / 2 + 0.014 + p * 0.012, 0);
      addBoxSharp(book, bw, bh, 0.018, spineC, 0, 0, -bd / 2 + 0.009);
      addBoxSharp(book, bw, 0.008, 0.004, gold, 0, bh / 2 - 0.014, -bd / 2 - 0.001);
      addBoxSharp(book, bw, 0.006, 0.004, gold, 0, -bh / 2 + 0.014, -bd / 2 - 0.001);
      addBoxSharp(book, 0.042, bh * 0.42, 0.004, mat('#e6d4a8', 0.72), -bw * 0.2, 0.003, bd / 2 + 0.002);
      if (i === 2) addBoxSharp(book, 0.012, bh * 2.2, 0.018, fabricify(mat('#a83e43', 0.9)), bw * 0.26, -0.016, bd / 2 - 0.012);
      y += bh + 0.003;
    }
  } else if (kind.startsWith('flower_')) {
    if (kind.startsWith('flower_tbl_')) { buildTabletopFlower(g, kind, main); return; }
    const leaf = mat('#3f7a4b', 0.72), leaf2 = mat('#5a8f56', 0.76), stem = mat('#4c7a44', 0.86);
    const potCol = kind === 'flower_lavender' ? '#d8d2c7' : '#c8b8a5';
    addCyl(g, 0.205, 0.22, 0.022, mat(new THREE.Color(potCol).offsetHSL(0, 0, -0.08).getStyle(), 0.68), 0, 0.011, 0, 30);
    const ceramic = applySurface(mat(potCol, 0.62), 'plaster');
    addLathe(g, [[0.001, 0.013], [0.13, 0.013], [0.16, 0.035], [0.185, 0.17], [0.19, 0.255], [0.17, 0.27], [0.15, 0.255], [0.001, 0.24]], ceramic, 30);
    torus(0.18, 0.012, mat(new THREE.Color(potCol).offsetHSL(0, 0, -0.05).getStyle(), 0.66), 0, 0.268, 0, Math.PI / 2, 30);
    addCyl(g, 0.158, 0.158, 0.018, soil, 0, 0.252, 0, 22);
    const bloom = (x, y, z, colr, r = 0.075, petals = 6, flat = 0.42) => {
      for (let p = 0; p < petals; p++) {
        const a = p * Math.PI * 2 / petals;
        const pm = addSphere(g, r, mat(colr, 0.78), x + Math.cos(a) * r * 0.72, y + Math.sin(a) * 0.22 * r, z + Math.sin(a) * r * 0.72, 1.25, flat, 0.9);
        pm.rotation.y = -a; pm.rotation.z = Math.cos(a) * 0.2;
      }
    };
    if (kind === 'flower_roses') {
      const roseCols = [main.color.getStyle(), new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.09).getStyle(), new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, -0.06).getStyle()];
      const roseHead = (x, y, z, r) => {
        for (let layer = 0; layer < 3; layer++) {
          const n = [7, 6, 4][layer], rr = r * [1, 0.7, 0.4][layer], yy = y + layer * 0.022;
          for (let p = 0; p < n; p++) {
            const a = p * Math.PI * 2 / n + layer * 0.45;
            const pm = addSphere(g, r * 0.55 * (1 - layer * 0.16), mat(roseCols[(p + layer) % 3], 0.72), x + Math.cos(a) * rr * 0.62, yy, z + Math.sin(a) * rr * 0.62, 1.15, 0.65, 0.92);
            pm.rotation.y = -a; pm.rotation.z = 0.25 * Math.sin(a);
          }
        }
        addSphere(g, r * 0.3, mat('#a93842', 0.74), x, y + 0.07, z);
      };
      const heads = [[0, 0.72, 0, 0.125], [-0.17, 0.62, 0.06, 0.105], [0.16, 0.64, -0.06, 0.105], [0.03, 0.59, 0.17, 0.095], [-0.06, 0.58, -0.16, 0.095], [0.2, 0.55, 0.11, 0.09]];
      heads.forEach(([x, y, z, r]) => { addTube(g, x * 0.1, 0.25, z * 0.1, x, y - r * 0.5, z, 0.011, stem); for (let l = 0; l < 2; l++) { const t = 0.45 + l * 0.25; const lf = addSphere(g, 0.12, l ? leaf : leaf2, x * t + (l ? 0.05 : -0.04), 0.42 + (y - 0.42) * t, z * t, 0.62, 1.15, 0.3); lf.rotation.y = Math.atan2(x, z) + l; lf.rotation.z = l ? 0.4 : -0.35; } roseHead(x, y, z, r); });
      [[-0.22, 0.64, 0.12], [0.24, 0.6, 0.14], [0.1, 0.52, -0.22]].forEach(([x, y, z]) => {
        addTube(g, 0, 0.26, 0, x, y, z, 0.007, stem);
        const bud = addSphere(g, 0.045, mat(roseCols[0], 0.74), x, y + 0.04, z, 0.82, 1.35, 0.82);
        addSphere(g, 0.03, mat('#4f7d49', 0.82), x, y + 0.005, z, 1, 0.7, 1);
      });
    } else if (kind === 'flower_daisies') {
      for (let i = 0; i < 10; i++) {
        const a = i * 1.75, rr = 0.08 + (i % 3) * 0.055, topY = 0.48 + (i % 4) * 0.07;
        addTube(g, Math.sin(a) * 0.03, 0.25, Math.cos(a) * 0.03, Math.sin(a) * rr, topY, Math.cos(a) * rr, 0.008, stem);
        for (let p = 0; p < 10; p++) { const aa = p * Math.PI / 5; const pm = addSphere(g, 0.058, mat(main.color.getStyle(), 0.8), Math.sin(a) * rr + Math.cos(aa) * 0.045, topY + 0.03, Math.cos(a) * rr + Math.sin(aa) * 0.045, 1.35, 0.32, 0.72); pm.rotation.y = -aa; }
        addSphere(g, 0.038, mat('#e8b84a', 0.78), Math.sin(a) * rr, topY + 0.04, Math.cos(a) * rr, 1, 0.55, 1);
        addSphere(g, 0.028, mat('#c99232', 0.82), Math.sin(a) * rr, topY + 0.052, Math.cos(a) * rr, 1, 0.45, 1);
      }
      for (let i = 0; i < 10; i++) { const a = i * 1.6, rr = 0.12 + (i % 2) * 0.06; const lf = addSphere(g, 0.11, i % 2 ? leaf : leaf2, Math.sin(a) * rr, 0.36 + (i % 3) * 0.035, Math.cos(a) * rr, 0.5, 1.15, 0.3); lf.rotation.y = a; lf.rotation.z = Math.sin(a) * 0.3; }
    } else if (kind === 'flower_sunflowers') {
      const sunHead = (cx, cy, cz, r, idx) => {
        addSphere(g, r * 0.72, mat('#5d7d46', 0.86), cx, cy, cz - 0.035, 1, 1, 0.28);
        for (let p = 0; p < 16; p++) {
          const a = p * Math.PI * 2 / 16;
          const pm = addSphere(g, r * 0.68, mat(main.color.getStyle(), 0.78), cx + Math.cos(a) * r * 0.88, cy + Math.sin(a) * r * 0.88, cz, 0.82, 0.34, 0.36);
          pm.rotation.z = a;
        }
        for (let p = 0; p < 16; p++) {
          const a = p * Math.PI * 2 / 16 + 0.2;
          const pm = addSphere(g, r * 0.5, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.08).getStyle(), 0.78), cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7, cz + 0.012, 0.8, 0.3, 0.32);
          pm.rotation.z = a;
        }
        const disk = addCyl(g, r * 0.62, r * 0.62, 0.035, mat('#5a3d24', 0.88), cx, cy, cz + 0.018, 22); disk.rotation.x = Math.PI / 2;
        const disk2 = addCyl(g, r * 0.46, r * 0.46, 0.012, mat('#7b5630', 0.86), cx, cy, cz + 0.04, 20); disk2.rotation.x = Math.PI / 2;
        for (let s = 0; s < 10; s++) { const a = s * 0.628; addSphere(g, r * 0.055, mat('#3d2917', 0.9), cx + Math.cos(a) * r * 0.34, cy + Math.sin(a) * r * 0.34, cz + 0.048, 1, 1, 0.4); }
        addSphere(g, r * 0.14, mat('#2f1f12', 0.92), cx, cy, cz + 0.052, 1, 1, 0.45);
      };
      [[-0.14, 1.06, 0.04, 0.17], [0.02, 1.26, -0.02, 0.19], [0.17, 1.0, 0.05, 0.16]].forEach(([x, h, z, r], i) => {
        addTube(g, x * 0.15, 0.25, z * 0.15, x * 0.72, h - 0.02, z, 0.015, stem);
        for (let l = 0; l < 4; l++) {
          const side = l % 2 ? 1 : -1, t = 0.34 + l * 0.15;
          const lx = x * 0.15 + (x * 0.57) * t + side * 0.11, ly = 0.25 + (h - 0.27) * t, lz = z * 0.15 + z * 0.85 * t;
          const lf = addSphere(g, 0.15, l % 2 ? leafM : leafD, lx, ly, lz, 0.55, 1.1, 0.28);
          lf.rotation.z = side * 0.62; lf.rotation.y = i * 0.9 + l * 0.5;
        }
        sunHead(x, h, z + 0.08, r, i);
      });
    } else {
      // лаванда: много тонких стеблей с колосками
      const lavCols = [main.color.getStyle(), new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.09).getStyle(), new THREE.Color(main.color.getStyle()).offsetHSL(0, -0.03, -0.07).getStyle()];
      for (let i = 0; i < 18; i++) {
        const a = i * 2.399, rr = 0.06 + (i % 4) * 0.03, topY = 0.55 + (i % 5) * 0.06;
        addTube(g, Math.sin(a) * 0.025, 0.25, Math.cos(a) * 0.025, Math.sin(a) * rr, topY, Math.cos(a) * rr, 0.006, stem, 6);
        for (let s = 0; s < 6; s++) {
          const yy = topY - 0.06 + s * 0.026, ss = 1 - s * 0.07;
          addSphere(g, 0.026 * ss, mat(lavCols[(i + s) % 3], 0.82), Math.sin(a) * rr + (s % 2 ? 0.008 : -0.008), yy, Math.cos(a) * rr, 0.95, 1.25, 0.95);
        }
      }
      for (let i = 0; i < 12; i++) {
        const a = i * 1.72, rr = 0.09 + (i % 2) * 0.035, h = 0.34 + (i % 3) * 0.04;
        const lf = addSphere(g, 0.11, i % 2 ? leaf : leaf2, Math.sin(a) * rr, 0.27 + h * 0.35, Math.cos(a) * rr, 0.25, 1.5, 0.55);
        lf.rotation.y = a; lf.rotation.z = Math.sin(a) * 0.5;
      }
    }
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
    // устойчивое основание и стойка
    addCyl(g, 0.24, 0.28, 0.055, dark, -0.35, 0.028, 0, 28);
    addCyl(g, 0.18, 0.2, 0.025, metal, -0.35, 0.066, 0, 24);
    addCyl(g, 0.032, 0.038, 1.56, metal, -0.35, 0.84, 0, 16);
    addCyl(g, 0.045, 0.045, 0.09, dark, -0.35, 1.61, 0, 16);
    // плавная дуга-стрела от стойки к плафону
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.35, 1.58, 0), new THREE.Vector3(-0.35, 1.9, 0), new THREE.Vector3(-0.24, 2.1, 0),
      new THREE.Vector3(0.02, 2.16, 0), new THREE.Vector3(0.26, 2.05, 0), new THREE.Vector3(0.34, 1.84, 0), new THREE.Vector3(0.34, 1.77, 0)
    ]);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.027, 12, false), metal); arm.castShadow = true; arm.receiveShadow = true; g.add(arm);
    // держатель и абажур, подвешенный на конце дуги
    addCyl(g, 0.045, 0.055, 0.06, dark, 0.34, 1.745, 0, 16);
    addCyl(g, 0.03, 0.03, 0.1, metal, 0.34, 1.69, 0, 12);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.25, 0.27, 32, 1, true), shadeMat(0.55)); shade.position.set(0.34, 1.59, 0); shade.castShadow = true; g.add(shade);
    const shadeTop = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.012, 8, 24), metal); shadeTop.rotation.x = Math.PI / 2; shadeTop.position.set(0.34, 1.725, 0); g.add(shadeTop);
    addSphere(g, 0.065, new THREE.MeshBasicMaterial({ color: 0xffe7bd }), 0.34, 1.56, 0);
    addLight(g, 0xffc98a, 1.56, 4.4);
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
function glassMaterial(opacity = 0.28, color = '#b9dce8') {
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.06, metalness: 0.18, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
  m.envMapIntensity = 1.35; return m;
}
function addTube(g, x1, y1, z1, x2, y2, z2, radius, material, seg = 10) {
  const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
  const len = Math.hypot(dx, dy, dz); if (len < 0.001) return null;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, seg), material);
  m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}

const boardTexCache = new Map();
function makeBoardTexture(style) {
  if (boardTexCache.has(style)) return boardTexCache.get(style);
  const c = document.createElement('canvas'); c.width = 640; c.height = 400;
  const x = c.getContext('2d');
  const line = (x1, y1, x2, y2) => { x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); };
  const note = (nx, ny, nw, nh, col, title) => {
    x.save(); x.translate(nx, ny); x.rotate((Math.sin(nx * 0.07) * 0.06)); x.fillStyle = col; x.fillRect(0, 0, nw, nh);
    x.fillStyle = 'rgba(0,0,0,.38)'; x.font = 'bold 11px Arial'; if (title) x.fillText(title.slice(0, 14), 6, 16);
    x.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 4; i++) x.fillRect(6, 26 + i * 10, nw * (0.45 + (i % 2) * 0.25), 3);
    x.restore();
  };
  if (style === 'wb_cork') {
    x.fillStyle = '#b98557'; x.fillRect(0, 0, 640, 400);
    for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(${90 + (i % 50)},${55 + (i % 30)},20,${0.05 + (i % 4) * 0.02})`; x.fillRect((i * 97) % 640, (i * 61) % 400, 3, 2); }
    note(38, 40, 150, 150, '#f4f1e6', 'План'); note(212, 66, 130, 120, '#f5e17a', 'Задачи'); note(372, 34, 150, 140, '#f3d7dc', 'Клиенты'); note(488, 190, 120, 120, '#e4f1dc', 'Идеи'); note(92, 220, 160, 130, '#dceaf4', 'Отгрузки');
    [[100, 52], [270, 78], [430, 48], [540, 204], [160, 234], [120, 52]].forEach(([px, py], i) => { x.fillStyle = ['#d43b3b', '#2f6fb5', '#e0a12f', '#3b9a62'][i % 4]; x.beginPath(); x.arc(px, py, 6, 0, Math.PI * 2); x.fill(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(px - 2, py - 2, 2, 0, Math.PI * 2); x.fill(); });
  } else if (style === 'wb_kanban') {
    x.fillStyle = '#f6f5f1'; x.fillRect(0, 0, 640, 400);
    const cols = [{ w: 200, t: 'НОВОЕ', c: '#9ec5e8' }, { w: 200, t: 'В РАБОТЕ', c: '#f0d48a' }, { w: 200, t: 'ГОТОВО', c: '#a9d8b4' }];
    cols.forEach((col, ci) => {
      const cx = 10 + ci * 210; x.fillStyle = col.c; x.fillRect(cx, 10, 200, 36); x.fillStyle = '#26303a'; x.font = 'bold 16px Arial'; x.fillText(col.t, cx + 12, 34);
      const sticky = ['#fff2a8', '#cfe8ff', '#ffd6d6', '#d8f2d0']; for (let i = 0; i < 4; i++) note(cx + 10, 58 + i * 78, 180, 62, sticky[(i + ci) % sticky.length], ['Заявка', 'Проверить', 'Согласовать', 'Отгрузка', 'Звонок'][(i + ci) % 5]);
    });
  } else if (style === 'wb_led') {
    x.fillStyle = '#07121c'; x.fillRect(0, 0, 640, 400);
    const gr = x.createLinearGradient(0, 0, 640, 400); gr.addColorStop(0, 'rgba(22,100,140,.35)'); gr.addColorStop(1, 'rgba(18,40,80,.15)'); x.fillStyle = gr; x.fillRect(0, 0, 640, 400);
    x.fillStyle = '#6fe3ff'; x.font = 'bold 26px Arial'; x.fillText('ЛИДБОРД', 28, 44);
    x.fillStyle = 'rgba(255,255,255,.55)'; x.font = '14px Arial'; x.fillText('Продажи · заявки · логистика', 28, 68);
    x.fillStyle = '#f2c14e'; x.font = 'bold 56px Arial'; x.fillText('184', 34, 160); x.fillStyle = '#7fe3b0'; x.font = 'bold 42px Arial'; x.fillText('92%', 220, 160); x.fillStyle = '#ff8b7a'; x.font = 'bold 42px Arial'; x.fillText('24', 390, 160);
    x.fillStyle = 'rgba(255,255,255,.5)'; x.font = '13px Arial'; x.fillText('лидов', 38, 186); x.fillText('выполнено', 224, 186); x.fillText('в работе', 394, 186);
    for (let i = 0; i < 10; i++) { const h = 26 + (i * 47) % 110; x.fillStyle = i % 2 ? '#3ca4d8' : '#6fe3ff'; x.fillRect(38 + i * 34, 330 - h, 18, h); }
    x.strokeStyle = '#f2c14e'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i < 8; i++) { const px = 400 + i * 28, py = 300 - ((i * 53) % 100); if (i === 0) x.moveTo(px, py); else x.lineTo(px, py); } x.stroke();
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(111,227,255,.12)'; x.fillRect(0, i * 10, 640, 1); }
  } else if (style === 'wb_flip') {
    x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, 640, 400);
    x.fillStyle = '#d6312b'; x.fillRect(0, 0, 640, 58); x.fillStyle = '#fff'; x.font = 'bold 26px Arial'; x.fillText('ЛИДБОРД · ПЛАН ПРОДАЖ', 26, 39);
    x.strokeStyle = '#2a2d33'; x.lineWidth = 2; x.strokeRect(26, 78, 588, 290);
    x.fillStyle = '#2a2d33'; x.font = 'bold 14px Arial'; x.fillText('№', 40, 104); x.fillText('Клиент / лид', 86, 104); x.fillText('Ответственный', 300, 104); x.fillText('Статус', 486, 104);
    x.beginPath(); x.moveTo(26, 114); x.lineTo(614, 114); x.moveTo(72, 78); x.lineTo(72, 368); x.moveTo(286, 78); x.lineTo(286, 368); x.moveTo(470, 78); x.lineTo(470, 368); x.stroke();
    const rows = ['ООО «Мотореспект»', 'ООО «ПСИ-Депо»', 'ИП Смирнов', 'ООО «Логистик Плюс»', 'ООО «Автолайн»', 'ООО «СеверТранс»'];
    x.font = '14px Arial'; rows.forEach((r, i) => { const y = 138 + i * 36; x.fillStyle = '#24262a'; x.fillText(String(i + 1), 44, y); x.fillText(r, 86, y); x.fillText(['Иванов', 'Петрова', 'Сидоров', 'Кузнецов'][i % 4], 302, y); x.fillStyle = ['#3a9b63', '#d3902a', '#3b79b8', '#b34a4a'][i % 4]; x.fillRect(486, y - 13, 94, 20); x.fillStyle = '#fff'; x.font = 'bold 11px Arial'; x.fillText(['В работе', 'Согласование', 'Встреча', 'Отгрузка'][i % 4], 492, y + 1); x.font = '14px Arial'; });
    x.strokeStyle = '#3b79b8'; x.lineWidth = 5; x.beginPath(); x.moveTo(40, 360); x.lineTo(170, 342); x.lineTo(310, 350); x.lineTo(450, 322); x.lineTo(600, 336); x.stroke();
  } else if (style === 'wb_info') {
    x.fillStyle = '#f7f6f2'; x.fillRect(0, 0, 640, 400);
    x.fillStyle = '#3f444b'; x.fillRect(0, 0, 640, 56); x.fillStyle = '#fff'; x.font = 'bold 25px Arial'; x.fillText('ИНФОРМАЦИЯ ДЛЯ СОТРУДНИКОВ', 24, 37);
    const cols = ['#cfe3f3', '#f4d9d3', '#d9efd3', '#f6e8b6', '#e2d9f1', '#f1dcc4'];
    for (let i = 0; i < 6; i++) { const cx = 18 + (i % 3) * 205, cy = 72 + Math.floor(i / 3) * 158; x.fillStyle = cols[i]; x.fillRect(cx, cy, 190, 140); x.fillStyle = 'rgba(255,255,255,.72)'; x.fillRect(cx + 10, cy + 12, 170, 116); x.fillStyle = '#2f6fa5'; x.font = 'bold 13px Arial'; x.fillText(['График', 'Памятка', 'Правила', 'Телефоны', 'Безопасность', 'Объявления'][i], cx + 18, cy + 32); x.fillStyle = 'rgba(0,0,0,.22)'; for (let r = 0; r < 4; r++) x.fillRect(cx + 18, cy + 44 + r * 14, 130 - (r % 2) * 32, 4); x.strokeStyle = 'rgba(0,0,0,.12)'; x.strokeRect(cx + 10, cy + 12, 170, 116); }
  } else if (style === 'wb_glass') {
    const gr = x.createLinearGradient(0, 0, 640, 400); gr.addColorStop(0, '#dceceb'); gr.addColorStop(0.5, '#eef6f4'); gr.addColorStop(1, '#c9dfe0'); x.fillStyle = gr; x.fillRect(0, 0, 640, 400);
    x.strokeStyle = 'rgba(40,90,100,.16)'; x.lineWidth = 1; for (let i = 0; i <= 640; i += 40) { line(i, 0, i, 400); } for (let j = 0; j <= 400; j += 40) { line(0, j, 640, j); }
    x.fillStyle = 'rgba(25,70,80,.6)'; x.font = 'bold 22px Arial'; x.fillText('ПЛАН НА МЕСЯЦ', 32, 46);
    x.strokeStyle = 'rgba(40,90,100,.3)'; x.lineWidth = 2; x.strokeRect(32, 74, 260, 120); x.strokeRect(312, 74, 296, 250);
    x.fillStyle = 'rgba(35,95,110,.5)'; for (let i = 0; i < 5; i++) x.fillRect(48, 96 + i * 18, 210 - (i % 3) * 25, 5);
    x.fillStyle = 'rgba(214,49,43,.65)'; x.fillRect(334, 96, 80, 50); x.fillStyle = 'rgba(47,111,181,.5)'; x.fillRect(430, 96, 150, 20); x.fillRect(430, 128, 110, 12);
    [[100, 60], [260, 60], [420, 60], [560, 60]].forEach(([px, py], i) => { x.fillStyle = ['#d6312b', '#e0a12f', '#2f6fb5', '#3b9a62'][i]; x.beginPath(); x.arc(px, py, 9, 0, Math.PI * 2); x.fill(); });
  } else {
    // белая магнитная доска
    x.fillStyle = style === 'wb_wood' ? '#faf8f2' : '#f8f8f5'; x.fillRect(0, 0, 640, 400);
    x.strokeStyle = 'rgba(70,90,110,.08)'; x.lineWidth = 1; for (let i = 0; i <= 640; i += 40) line(i, 0, i, 400); for (let j = 0; j <= 400; j += 40) line(0, j, 640, j);
    x.fillStyle = '#2f6fa5'; x.font = 'bold 26px Arial'; x.fillText('ПЛАН РАБОТЫ НА НЕДЕЛЮ', 30, 48);
    x.strokeStyle = 'rgba(30,60,90,.25)'; x.lineWidth = 2; x.strokeRect(30, 72, 270, 170); x.strokeRect(320, 72, 288, 100);
    x.fillStyle = 'rgba(30,60,90,.45)'; x.font = '16px Arial'; const tasks = ['Понедельник — отгрузки', 'Вторник — звонки клиентам', 'Среда — план закупок', 'Четверг — совещание', 'Пятница — отчёты']; tasks.forEach((tt, i) => x.fillText(tt, 46, 104 + i * 28));
    x.fillStyle = '#2f6fb5'; for (let i = 0; i < 5; i++) { x.fillRect(330 + i * 50, 150 - (i % 3) * 20, 26, 26 + (i % 3) * 20); }
    note(44, 270, 170, 100, '#fff3a8', 'Важно'); note(240, 280, 150, 90, '#ffd9d9', 'Срочно'); note(430, 200, 170, 130, '#d8f0dc', 'Идеи');
    [[94, 280], [290, 290], [480, 210]].forEach(([px, py], i) => { x.fillStyle = ['#d6312b', '#2f6fb5', '#e0a12f'][i]; x.beginPath(); x.arc(px, py, 7, 0, Math.PI * 2); x.fill(); });
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; boardTexCache.set(style, tex); return tex;
}

/* ---------- двери и окна ---------- */

/* ---------- настенные предметы новых разделов ---------- */
function buildWallExtra(g, style, w, h, base, col, ghost) {
  const wallFace = WALL_T / 2;
  const redGhost = new THREE.MeshBasicMaterial({ color: 0xE9001C, transparent: true, opacity: 0.35 });
  if (ghost) { addBox(g, w, h, 0.12, redGhost, 0, base + h / 2, wallFace + 0.06); return; }
  const chrome = mat('#c3c7cb', 0.26, 0.85);
  const steel = mat('#aeb3b8', 0.38, 0.72);
  const blackM = mat('#17191c', 0.45, 0.25);
  const glass = glassMaterial(0.25, '#c3e0e8');
  const paper = mat('#f4f2eb', 0.92);
  const bx = (bw, bh, bd, m, x, y, z) => addBox(g, bw, bh, bd, m, x, y, z);
  const cy = (rt, rb, bh, m, x, y, z, seg = 20) => addCyl(g, rt, rb, bh, m, x, y, z, seg);
  const sp = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => addSphere(g, r, m, x, y, z, sx, sy, sz);
  const tb = (x1, y1, z1, x2, y2, z2, r, m, seg = 10) => addTube(g, x1, y1, z1, x2, y2, z2, r, m, seg);
  const texPlane = (texKind, pw, ph, x, y, z, emissive = 0.0) => {
    const m = new THREE.MeshStandardMaterial({ map: makeSignTexture(texKind), roughness: 0.48, metalness: 0.02 });
    if (emissive) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = emissive; }
    const p = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), m); p.position.set(x, y, z); g.add(p); return p;
  };
  const midY = base + h / 2;

  if (style === 'scr_screen') {
    bx(w + 0.1, 0.075, 0.11, mat('#e7e5df', 0.45, 0.2), 0, base + h + 0.02, wallFace + 0.055);
    bx(w, h - 0.05, 0.025, mat('#dedbd4', 0.55), 0, base + h / 2 - 0.01, wallFace + 0.028);
    texPlane('screen', w - 0.02, h - 0.08, 0, base + h / 2 - 0.01, wallFace + 0.042, 0.12);
    bx(w + 0.03, 0.035, 0.045, blackM, 0, base + 0.01, wallFace + 0.045);
    [-1, 1].forEach(s => bx(0.022, h, 0.035, mat('#d2cfc8', 0.5), s * (w / 2 + 0.008), base + h / 2, wallFace + 0.03));
    cy(0.008, 0.008, 0.012, blackM, 0, base - 0.06, wallFace + 0.04, 10);
  } else if (style === 'scr_panel') {
    bx(w + 0.07, h + 0.07, 0.065, mat('#1d2024', 0.4, 0.4), 0, midY, wallFace + 0.033);
    texPlane('interactive', w - 0.015, h - 0.015, 0, midY, wallFace + 0.068, 0.55);
    bx(w * 0.82, 0.045, 0.13, mat('#2a2d32', 0.45, 0.35), 0, base - 0.035, wallFace + 0.07);
    bx(0.16, 0.02, 0.025, mat('#d6d8da', 0.5), -w * 0.25, base - 0.01, wallFace + 0.12);
    bx(0.16, 0.02, 0.025, mat('#d6d8da', 0.5), w * 0.02, base - 0.01, wallFace + 0.12);
    sp(0.012, mat('#45d67f', 0.4), w / 2 + 0.005, base + h + 0.02, wallFace + 0.07);
  } else if (style === 'ac_split') {
    bx(w, h, 0.2, mat('#f1f2f1', 0.42, 0.08), 0, midY, wallFace + 0.1);
    bx(w - 0.04, 0.075, 0.225, mat('#e5e7e6', 0.45), 0, base + 0.06, wallFace + 0.108);
    bx(w - 0.08, 0.018, 0.232, mat('#646b71', 0.5), 0, base + 0.025, wallFace + 0.112);
    bx(w - 0.02, 0.014, 0.21, mat('#d9dbda', 0.5), 0, base + h - 0.005, wallFace + 0.105);
    bx(0.15, 0.02, 0.01, mat('#1e2328', 0.45), w * 0.3, base + 0.09, wallFace + 0.203);
    sp(0.008, mat('#45d67f', 0.4), w * 0.36, base + 0.09, wallFace + 0.204);
    bx(0.045, 0.045, 0.05, mat('#d7d9d8', 0.5), w / 2 + 0.07, base + 0.12, wallFace + 0.06);
    tb(w / 2 + 0.07, base + 0.1, wallFace + 0.06, w / 2 + 0.14, base + 0.04, wallFace + 0.05, 0.018, mat('#e8e8e6', 0.5), 10);
  } else if (style === 'med_box') {
    bx(w, h, 0.13, mat('#f3f3ef', 0.42, 0.1), 0, midY, wallFace + 0.065);
    bx(w - 0.03, h - 0.03, 0.022, mat('#fbfbf8', 0.4), 0, midY, wallFace + 0.138);
    bx(0.09, 0.28, 0.012, mat('#d42b2b', 0.55), 0, midY + 0.02, wallFace + 0.152);
    bx(0.28, 0.09, 0.012, mat('#d42b2b', 0.55), 0, midY + 0.02, wallFace + 0.152);
    bx(0.045, 0.035, 0.03, chrome, w / 2 - 0.035, midY, wallFace + 0.15);
    bx(0.08, 0.05, 0.01, mat('#3d9a65', 0.55), -w * 0.28, base + 0.06, wallFace + 0.15);
    bx(0.05, 0.22, 0.025, steel, -w / 2 + 0.015, midY, wallFace + 0.13);
  } else if (style === 'doc_keybox') {
    bx(w, h, 0.055, mat(col, 0.72), 0, midY, wallFace + 0.028);
    bx(w - 0.035, h - 0.035, 0.025, mat('#3c3127', 0.8), 0, midY, wallFace + 0.066);
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 4; i++) {
        const x = -w / 2 + 0.065 + i * (w - 0.13) / 3, y = base + h - 0.085 - r * (h - 0.14) / 2;
        sp(0.009, chrome, x, y + 0.03, wallFace + 0.08);
        tb(x, y + 0.03, wallFace + 0.08, x, y - 0.02, wallFace + 0.08, 0.004, chrome, 6);
        bx(0.045, 0.016, 0.012, mat(['#c9a45b', '#8f949a', '#b46a57', '#4c7a58'][(r + i) % 4], 0.4, 0.55), x, y - 0.035, wallFace + 0.083);
      }
    }
    const gd = bx(w - 0.035, h - 0.035, 0.01, glassMaterial(0.18, '#bcd6df'), 0, midY, wallFace + 0.098); gd.castShadow = false;
    bx(0.025, 0.045, 0.02, chrome, w / 2 - 0.05, base + 0.04, wallFace + 0.106);
    bx(w + 0.025, 0.025, 0.07, mat(new THREE.Color(col).offsetHSL(0, 0, 0.08).getStyle(), 0.7), 0, base + h + 0.012, wallFace + 0.035);
  } else if (style === 'kc_cabs') {
    const D = 0.35;
    bx(w, h, D, mat(col, 0.72), 0, midY, wallFace + D / 2);
    const n = 3, dw = (w - 0.03) / n;
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + 0.015 + dw * (i + 0.5);
      bx(dw - 0.012, h - 0.02, 0.022, mat(new THREE.Color(col).offsetHSL(0, 0, i % 2 ? 0.045 : -0.02).getStyle(), 0.55), x, midY, wallFace + D + 0.011);
      bx(0.02, 0.12, 0.028, chrome, x + dw / 2 - 0.045, midY - 0.08, wallFace + D + 0.034);
    }
    bx(w + 0.03, 0.045, D + 0.035, mat('#4a3a2a', 0.75), 0, base + h + 0.018, wallFace + D / 2);
    bx(w, 0.035, D - 0.01, mat('#4a3a2a', 0.75), 0, base - 0.018, wallFace + D / 2 - 0.005);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => bx(0.03, h, 0.03, mat('#d9d5cc', 0.5), sx * (w / 2 - 0.02), midY, wallFace + D / 2 + sz * (D / 2 - 0.03)));
    bx(0.34, 0.022, 0.02, steel, w * 0.25, base + h * 0.18, wallFace + D + 0.022);
    bx(0.1, 0.02, 0.012, mat('#45d67f', 0.4), w * 0.25, base + h * 0.18, wallFace + D + 0.034);
  } else if (style === 'san_dryer') {
    bx(w, h, 0.17, mat('#cfd3d6', 0.32, 0.55), 0, midY, wallFace + 0.085);
    bx(w - 0.035, h - 0.08, 0.025, mat('#e2e5e7', 0.35, 0.35), 0, midY + 0.02, wallFace + 0.182);
    bx(w - 0.1, 0.065, 0.05, mat('#2c3035', 0.45, 0.2), 0, base + 0.09, wallFace + 0.165);
    for (let i = 0; i < 5; i++) bx(w - 0.14, 0.008, 0.015, blackM, 0, base + 0.08 + i * 0.012, wallFace + 0.192);
    sp(0.008, mat('#45d67f', 0.4), w * 0.28, base + h - 0.055, wallFace + 0.198);
    bx(w * 0.5, 0.014, 0.08, mat('#aeb3b8', 0.4, 0.6), 0, midY + 0.03, wallFace + 0.15);
  } else if (style === 'san_mirror') {
    const mirM = new THREE.MeshStandardMaterial({ color: new THREE.Color('#cbdde5'), roughness: 0.04, metalness: 0.92 });
    const mir = bx(w, h, 0.016, mirM, 0, midY, wallFace + 0.018); mir.receiveShadow = true;
    const fr = mat('#c2c6ca', 0.3, 0.7);
    bx(w + 0.045, 0.03, 0.05, fr, 0, base + h + 0.015, wallFace + 0.025);
    bx(w + 0.045, 0.03, 0.05, fr, 0, base - 0.015, wallFace + 0.025);
    bx(0.03, h, 0.05, fr, -w / 2 - 0.015, midY, wallFace + 0.025);
    bx(0.03, h, 0.05, fr, w / 2 + 0.015, midY, wallFace + 0.025);
    const sh = bx(w + 0.12, 0.022, 0.16, glassMaterial(0.3, '#c3e0e8'), 0, base - 0.07, wallFace + 0.09); sh.castShadow = false;
    bx(w + 0.1, 0.02, 0.03, steel, 0, base - 0.085, wallFace + 0.145);
    cy(0.025, 0.03, 0.07, paper, w * 0.35, base - 0.025, wallFace + 0.085, 14);
  } else if (style === 'bd_clock') {
    const face = new THREE.Mesh(new THREE.CircleGeometry(w * 0.44, 48), new THREE.MeshStandardMaterial({ map: makeSignTexture('clock'), roughness: 0.5 }));
    face.position.set(0, midY, wallFace + 0.022); g.add(face);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(w * 0.455, 0.028, 12, 48), mat('#2b2e33', 0.35, 0.55)); ring.position.set(0, midY, wallFace + 0.032); g.add(ring);
    cy(w * 0.43, w * 0.43, 0.02, mat('#d7d9da', 0.3, 0.3), 0, midY, wallFace + 0.008, 40);
  } else if (style.startsWith('bd_poster_')) {
    const tex = style.replace('bd_poster_', 'poster_');
    bx(w, h, 0.035, mat('#2f2a25', 0.55), 0, midY, wallFace + 0.0175);
    texPlane(tex, w - 0.055, h - 0.055, 0, midY, wallFace + 0.038);
    const fr = mat('#3f3830', 0.5);
    bx(w, 0.04, 0.04, fr, 0, base + h, wallFace + 0.02);
    bx(w, 0.04, 0.04, fr, 0, base, wallFace + 0.02);
    bx(0.04, h, 0.04, fr, -w / 2, midY, wallFace + 0.02);
    bx(0.04, h, 0.04, fr, w / 2, midY, wallFace + 0.02);
  } else if (style === 'bd_blinds') {
    bx(w + 0.06, 0.06, 0.09, mat('#e2ded4', 0.45, 0.15), 0, base + h - 0.02, wallFace + 0.055);
    const n = 16, sh = (h - 0.12) / n;
    for (let i = 0; i < n; i++) {
      const slat = bx(w - 0.02, 0.012, 0.055, mat(new THREE.Color(col).offsetHSL(0, 0, (i % 2 ? 0.03 : -0.03)).getStyle(), 0.5, 0.08), 0, base + h - 0.08 - i * sh, wallFace + 0.05);
      slat.rotation.x = 0.55;
    }
    bx(w - 0.02, 0.035, 0.065, mat(col, 0.5), 0, base + 0.02, wallFace + 0.05);
    [-1, 1].forEach(s => { tb(s * w * 0.28, base + h - 0.05, wallFace + 0.075, s * w * 0.28, base + 0.03, wallFace + 0.075, 0.006, mat('#e6e2d8', 0.7), 6); bx(0.05, 0.03, 0.03, mat('#e2ded4', 0.5), s * (w / 2 - 0.025), base + h - 0.02, wallFace + 0.06); });
    tb(w / 2 - 0.04, base + h - 0.03, wallFace + 0.08, w / 2 - 0.06, base + 0.42, wallFace + 0.09, 0.006, mat('#e6e2d8', 0.7), 6);
  } else if (style === 'bd_curtain') {
    const rodY = base + h + 0.03, rodZ = wallFace + 0.085;
    const rod = cy(0.018, 0.018, w + 0.16, chrome, 0, rodY, rodZ, 14); rod.rotation.z = Math.PI / 2;
    [-1, 1].forEach(s => { sp(0.035, chrome, s * (w / 2 + 0.09), rodY, rodZ); bx(0.03, 0.05, 0.12, chrome, s * (w / 2 - 0.02), rodY, wallFace + 0.05); });
    [-1, 1].forEach(s => {
      const centerX = s * (w * 0.28), pw = w * 0.36;
      for (let i = 0; i < 6; i++) {
        const x = centerX - pw / 2 + pw * i / 5, z = rodZ + (i % 2 ? 0.018 : -0.012);
        const fold = cy(0.045, 0.06, h - 0.04, mat(new THREE.Color(col).offsetHSL(0, 0, i % 2 ? 0.045 : -0.035).getStyle(), 0.88), x, base + (h - 0.04) / 2, z, 14);
        fold.scale.z = 0.62;
        sp(0.022, chrome, x, rodY, rodZ, 1, 1, 1);
      }
      bx(pw + 0.02, 0.04, 0.05, mat(col, 0.85), centerX, base + h - 0.005, rodZ);
    });
  } else if (style === 'bd_plate' || style === 'bd_plate_office') {
    const tex = style === 'bd_plate_office' ? 'brand_plate_office' : 'brand_plate';
    bx(w, h, 0.026, mat('#d7d3ca', 0.35, 0.45), 0, midY, wallFace + 0.013);
    texPlane(tex, w - 0.012, h - 0.012, 0, midY, wallFace + 0.028);
    [[-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(([sx, sy]) => sp(0.009, chrome, sx * (w / 2 - 0.02), midY + sy * (h / 2 - 0.02), wallFace + 0.034));
  } else if (style === 'bd_stand') {
    bx(w, h, 0.045, mat('#e6e2d9', 0.5), 0, midY, wallFace + 0.0225);
    bx(w + 0.05, 0.045, 0.06, mat('#B08D4F', 0.5), 0, base + h + 0.02, wallFace + 0.025);
    bx(w + 0.05, 0.045, 0.06, mat('#B08D4F', 0.5), 0, base - 0.02, wallFace + 0.025);
    bx(0.045, h, 0.06, mat('#B08D4F', 0.5), -w / 2 - 0.025, midY, wallFace + 0.025);
    bx(0.045, h, 0.06, mat('#B08D4F', 0.5), w / 2 + 0.025, midY, wallFace + 0.025);
    texPlane('brand_stand', w - 0.06, h - 0.06, 0, midY, wallFace + 0.048);
    bx(w * 0.5, 0.025, 0.12, mat('#d9d5cc', 0.5), 0, base - 0.07, wallFace + 0.08);
  } else if (style === 'bd_logo_um') {
    bx(w, h, 0.05, mat('#f7f4ee', 0.42, 0.08), 0, midY, wallFace + 0.025);
    bx(w + 0.03, 0.035, 0.06, mat('#B08D4F', 0.45), 0, base + h + 0.012, wallFace + 0.025);
    bx(w + 0.03, 0.035, 0.06, mat('#B08D4F', 0.45), 0, base - 0.012, wallFace + 0.025);
    texPlane('logo_um_square', w - 0.035, h - 0.035, 0, midY, wallFace + 0.056);
  } else if (style === 'bd_slogan_um') {
    bx(w, h, 0.045, mat('#fbfaf6', 0.45), 0, midY, wallFace + 0.0225);
    texPlane('slogan_um', w - 0.035, h - 0.035, 0, midY, wallFace + 0.051);
    bx(0.06, 0.05, 0.05, mat('#B08D4F', 0.45), 0, base + h + 0.015, wallFace + 0.025);
    bx(0.06, 0.05, 0.05, mat('#B08D4F', 0.45), 0, base - 0.015, wallFace + 0.025);
  } else if (style === 'bd_glass_logo') {
    const gm = new THREE.MeshStandardMaterial({ map: makeSignTexture('logo_um_round'), transparent: true, roughness: 0.15, metalness: 0.05, depthWrite: false });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), gm); p.position.set(0, midY, wallFace + 0.006); p.renderOrder = 2; g.add(p);
    [[-1, 1], [1, -1]].forEach(([sx, sy]) => sp(0.008, chrome, sx * w * 0.28, midY + sy * h * 0.3, wallFace + 0.014));
  } else if (style === 'san_mirror_led') {
    bx(w + 0.06, h + 0.06, 0.03, mat('#eef1f2', 0.25, 0.45), 0, midY, wallFace + 0.015);
    bx(w + 0.02, h + 0.02, 0.032, mat('#ffffff', 0.2), 0, midY, wallFace + 0.031);
    const mirM = new THREE.MeshStandardMaterial({ color: new THREE.Color('#cbdde5'), roughness: 0.04, metalness: 0.92 });
    const mir = bx(w, h, 0.014, mirM, 0, midY, wallFace + 0.033); mir.receiveShadow = true;
    const ledM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4dd, emissiveIntensity: 1.1, roughness: 0.3 });
    [[0, base + h + 0.034, w + 0.03, 0.014], [0, base - 0.034, w + 0.03, 0.014]].forEach(([lx, ly, lw, lh]) => bx(lw, lh, 0.02, ledM, lx, ly, wallFace + 0.045));
    [-1, 1].forEach(s => bx(0.014, h + 0.03, 0.02, ledM, s * (w / 2 + 0.034), midY, wallFace + 0.045));
    bx(0.05, 0.03, 0.012, chrome, w * 0.3, base - 0.055, wallFace + 0.05);
  } else if (style === 'san_towel') {
    const rails = 5;
    [-1, 1].forEach(s => { const t = cy(0.016, 0.016, h, chrome, s * w * 0.3, midY, wallFace + 0.09, 14); t.rotation.x = 0; });
    for (let i = 0; i < rails; i++) { const y = base + 0.08 + i * (h - 0.16) / (rails - 1); const bar = cy(0.014, 0.014, w * 0.66, chrome, 0, y, wallFace + 0.09, 14); bar.rotation.z = Math.PI / 2; }
    [[-1, 0], [1, 0]].forEach(([sx]) => { bx(0.035, 0.08, 0.035, chrome, sx * w * 0.3, base + h - 0.04, wallFace + 0.05); bx(0.035, 0.08, 0.035, chrome, sx * w * 0.3, base + 0.04, wallFace + 0.05); });
    bx(w * 0.32, h * 0.5, 0.025, mat('#d8c5c8', 0.95), -w * 0.12, base + h * 0.42, wallFace + 0.11);
    bx(w * 0.32, 0.035, 0.035, mat('#d8c5c8', 0.95), -w * 0.12, base + h * 0.66, wallFace + 0.11);
  } else if (style === 'san_shelf') {
    bx(w, 0.035, 0.2, mat('#f0ede6', 0.5), 0, base + 0.02, wallFace + 0.1);
    bx(w, 0.035, 0.2, mat('#f0ede6', 0.5), 0, base + h * 0.55, wallFace + 0.1);
    [-1, 1].forEach(s => { bx(0.025, 0.025, 0.19, chrome, s * w * 0.4, base - 0.02, wallFace + 0.095); bx(0.025, h, 0.02, mat('#d9d5cc', 0.6), s * w * 0.4, base + h / 2, wallFace + 0.012); });
    const b1 = cy(0.04, 0.045, 0.18, mat('#d9e6e8', 0.25, 0.05), -w * 0.25, base + h * 0.55 + 0.12, wallFace + 0.11, 16);
    cy(0.028, 0.032, 0.13, mat('#e8c4b8', 0.45), 0, base + h * 0.55 + 0.095, wallFace + 0.11, 16);
    cy(0.03, 0.034, 0.15, mat('#d8d3c8', 0.45), w * 0.23, base + h * 0.55 + 0.105, wallFace + 0.11, 16);
    bx(w * 0.32, 0.14, 0.15, mat('#e3ddd2', 0.85), w * 0.16, base + 0.13, wallFace + 0.105);
  } else {
    bx(w, h, 0.08, mat(col, 0.6), 0, midY, wallFace + 0.04);
  }
}
function buildOpening(o, ghost = false) {
  const g = new THREE.Group();
  const item = CATALOG.find(x => x.cat === o.cat && x.style === o.style) || {};
  const w = Math.max(0.3, o.width || item.width || 0.9);
  const h = Math.max(0.4, o.height || item.height || 2.1);
  const sill = Math.max(0, o.sill || 0);
  const isDoor = o.cat === 'doors' || o.type === 'door';
  const style = o.style || 'office_glass';
  const col = o.color || item.color || '#2b2d31';
  if (style.startsWith('sc_')) { buildSconce(g, style, w, h, sill, col, ghost); return g; }
  if (style.startsWith('scr_') || style.startsWith('ac_') || style.startsWith('san_') || style.startsWith('bd_') || style.startsWith('kc_') || style.startsWith('med_') || style.startsWith('doc_')) {
    buildWallExtra(g, style, w, h, sill, col, ghost);
    return g;
  }
  if (style.startsWith('wb_')) {
    const base = sill;
    const frameTone = style === 'wb_wood' || style === 'wb_cork' ? col : (style === 'wb_led' ? '#1f2125' : (style === 'wb_glass' ? '#3a4046' : '#aeb3b8'));
    const frameM = ghost ? new THREE.MeshBasicMaterial({ color: 0xE9001C, transparent: true, opacity: 0.35 }) : mat(frameTone, 0.5, style === 'wb_glass' || style === 'wb_led' ? 0.5 : 0.25);
    const darkM = ghost ? frameM : mat('#24262a', 0.5, 0.35);
    const ft = style === 'wb_glass' ? 0.028 : (style === 'wb_led' ? 0.055 : 0.052);
    // Настенная доска крепится только на одну (лицевую) сторону стены; для другой стороны
    // весь юнит поворачивается на 180° через o.side (см. rebuildOpenings / refreshOpeningGroup).
    const wallFace = WALL_T / 2;
    const frameD = 0.045;
    const zMid = wallFace + frameD / 2;
    const faceZ = wallFace + 0.023;
    const backCol = style === 'wb_cork' ? '#8d6038' : (style === 'wb_glass' ? '#b6d0d1' : (style === 'wb_led' ? '#090c10' : '#e9e7e1'));
    const backMat = ghost ? frameM : mat(backCol, style === 'wb_glass' ? 0.25 : (style === 'wb_led' ? 0.35 : 0.72), style === 'wb_led' ? 0.3 : 0.02);
    addBox(g, w, h, 0.022, backMat, 0, base + h / 2, wallFace + 0.011);
    addBox(g, w + ft * 2, ft, frameD, frameM, 0, base + h + ft / 2, zMid);
    addBox(g, w + ft * 2, ft, frameD, frameM, 0, base - ft / 2, zMid);
    addBox(g, ft, h, frameD, frameM, -w / 2 - ft / 2, base + h / 2, zMid);
    addBox(g, ft, h, frameD, frameM, w / 2 + ft / 2, base + h / 2, zMid);
    const tex = ghost ? null : makeBoardTexture(style);
    if (!ghost) {
      const boardMat = new THREE.MeshStandardMaterial({ map: tex, roughness: style === 'wb_glass' ? 0.18 : 0.42, metalness: style === 'wb_glass' ? 0.15 : 0.02 });
      if (style === 'wb_led') { boardMat.emissive = new THREE.Color(0xffffff); boardMat.emissiveMap = tex; boardMat.emissiveIntensity = 1.05; boardMat.color = new THREE.Color(0x111111); }
      const front = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.012, h - 0.012), boardMat); front.position.set(0, base + h / 2, faceZ); g.add(front);
    }
    const zFront = wallFace + frameD + 0.006;
    if (style === 'wb_flip') {
      addBox(g, w * 0.92, h * 0.86, 0.035, ghost ? frameM : mat('#fbfaf4', 0.88), 0, base + h * 0.46, wallFace + 0.055);
      addBox(g, w * 0.98, 0.07, frameD, darkM, 0, base + h + 0.02, zMid);
      addBox(g, w * 0.46, 0.05, 0.12, darkM, 0, base + h * 0.92, zFront + 0.015);
      addBox(g, w * 0.94, 0.055, 0.16, frameM, 0, base - 0.03, wallFace + 0.07);
      [0, 1, 2].forEach(i => { const mk = addCyl(g, 0.013, 0.013, 0.11, ghost ? frameM : mat(['#d6312b', '#2f6fb5', '#3a9b63'][i], 0.7), -w * 0.25 + i * w * 0.25, base - 0.002, wallFace + 0.11, 10); mk.rotation.x = Math.PI / 2; });
    } else if (style === 'wb_led') {
      addBox(g, w * 0.94, 0.035, 0.11, darkM, 0, base - 0.055, wallFace + 0.06);
      if (!ghost) { const pl = new THREE.PointLight(0x7fdcff, 1.25, 2.5, 2); pl.position.set(0, base + h / 2, wallFace + 0.3); g.add(pl); }
    } else if (style !== 'wb_glass') {
      addBox(g, w * 0.72, 0.04, 0.12, frameM, 0, base - 0.025, wallFace + 0.06);
      [0, 1, 2].forEach(i => addTube(g, -w * 0.16 + i * w * 0.16, base + 0.005, wallFace + 0.085, w * 0.18 + i * w * 0.16, base + 0.005, wallFace + 0.085, 0.012, ghost ? frameM : mat(['#243b55', '#c0392b', '#2d6a4f'][i], 0.7), 10));
      [[-w * 0.34, h * 0.72], [w * 0.28, h * 0.78], [-w * 0.12, h * 0.3], [w * 0.38, h * 0.35]].forEach(([mx, my], i) => {
        const mag = addCyl(g, 0.032, 0.032, 0.018, ghost ? frameM : mat(['#d6312b', '#2f6fb5', '#e0a12f', '#3b9a63'][i], 0.45), mx, base + my, faceZ + 0.012, 18); mag.rotation.x = Math.PI / 2;
      });
    }
    return g;
  }
  if (style.startsWith('wf_')) {
    const woodMat = ghost ? new THREE.MeshBasicMaterial({ color: 0xE9001C, transparent: true, opacity: 0.35 }) : mat(col, 0.72, 0.04);
    const darkFrame = ghost ? woodMat : mat('#2a2c30', 0.45, 0.45);
    const base = sill;
    const stemMat = mat('#4c7a44', 0.85);
    const leafMat = mat('#3f7a4b', 0.72);
    const leafMat2 = mat('#5a8f56', 0.75);
    const addFlower = (x, y, z, colr, r = 0.055) => {
      for (let p = 0; p < 6; p++) { const a = p * Math.PI / 3; const petal = addSphere(g, r, mat(colr, 0.78), x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, z, 1.15, 0.7, 0.9); petal.rotation.z = a; }
      addSphere(g, r * 0.45, mat('#e5b84a', 0.75), x, y, z + 0.01);
    };
    const addLeaves = (cx, cy, ww, hh, n = 9) => {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4, rr = ww * (0.18 + (i % 3) * 0.12);
        const lf = addSphere(g, 0.09 + (i % 2) * 0.025, i % 2 ? leafMat : leafMat2, cx + Math.sin(a) * rr, cy + (i % 4) * hh * 0.14, Math.cos(a) * 0.06 * (i % 2 ? 1 : -1), 0.6, 1.0, 0.35);
        lf.rotation.z = Math.sin(a) * 0.7; lf.rotation.x = 0.3;
      }
    };
    if (style === 'wf_box') {
      addBox(g, w, 0.22, 0.26, woodMat, 0, base + 0.11, 0);
      addBox(g, w + 0.04, 0.045, 0.3, woodMat, 0, base + 0.235, 0);
      [-1, 0, 1].forEach(k => { addTube(g, k * (w * 0.36), base - 0.02, 0, k * (w * 0.36), base + 0.02, 0.12, 0.02, darkFrame); });
      addCyl(g, w * 0.46, w * 0.46, 0.02, mat('#4b3b2a', 0.95), 0, base + 0.255, 0, 20).scale.z = 0.22;
      addLeaves(0, base + 0.3, w * 0.7, h * 0.7, 11);
      const cols = ['#c94c5a', '#e08b4a', '#e4c64c', '#e7a4bf', '#f0e8dc'];
      for (let i = 0; i < 7; i++) addFlower(-w * 0.38 + (w * 0.76) * i / 6, base + 0.36 + (i % 3) * h * 0.14, (i % 2 ? 0.05 : -0.04), cols[i % cols.length], 0.052);
    } else if (style === 'wf_pots') {
      addBox(g, w, 0.045, 0.26, woodMat, 0, base + 0.02, 0);
      [-0.3, 0, 0.3].forEach((kx, i) => {
        const px = kx * w;
        addCyl(g, 0.095, 0.075, 0.16, i % 2 ? mat('#d9d2c5', 0.8) : mat('#b8826a', 0.8), px, base + 0.12, 0, 20);
        addCyl(g, 0.085, 0.085, 0.018, mat('#4b3b2a', 0.95), px, base + 0.2, 0, 18);
        addLeaves(px, base + 0.26, 0.16, 0.28, 5);
        addFlower(px - 0.03, base + 0.36, 0, ['#c94c5a', '#e7a4bf', '#e4c64c'][i], 0.048);
        addFlower(px + 0.05, base + 0.42, 0.02, ['#e08b4a', '#f0e8dc', '#c94c5a'][i], 0.044);
      });
    } else if (style === 'wf_basket') {
      addBox(g, 0.32, 0.05, 0.34, darkFrame, 0, base + h - 0.03, 0);
      addTube(g, 0, base + h - 0.05, 0, 0, base + h * 0.52, 0.22, 0.014, darkFrame);
      addTube(g, 0, base + h * 0.52, 0.22, 0, base + h * 0.3, 0.18, 0.012, darkFrame);
      [-0.16, 0, 0.16].forEach(x => addTube(g, x, base + h * 0.48, 0.2, x * 0.7, base + h * 0.3, 0.08 + Math.abs(x) * 0.2, 0.012, darkFrame));
      addLathe(g, [[0.001, 0], [0.16, 0], [0.22, 0.08], [0.24, 0.2], [0.23, 0.28], [0.21, 0.28], [0.2, 0.08], [0.001, 0.05]], woodMat, 24).position.set(0, base + h * 0.18, 0.08);
      addLeaves(0, base + h * 0.42, 0.28, 0.34, 8);
      ['#c94c5a', '#e7a4bf', '#e4c64c', '#e08b4a', '#c94c5a'].forEach((c, i) => addFlower(-0.18 + i * 0.09, base + h * 0.48 - (i % 2) * 0.14, 0.04 + (i % 2) * 0.08, c, 0.046));
      for (let i = 0; i < 5; i++) addSphere(g, 0.055, i % 2 ? leafMat : leafMat2, -0.16 + i * 0.08, base + h * 0.26 + (i % 2) * 0.08, 0.1, 0.7, 1.2, 0.4);
    } else {
      // wf_shelf
      addBox(g, w, 0.05, 0.26, darkFrame, 0, base + 0.03, 0);
      [-0.36, 0.36].forEach(sx => addBox(g, 0.045, 0.16, 0.32, darkFrame, sx * w, base - 0.07, 0));
      // ваза с цветами
      const glazed = new THREE.MeshStandardMaterial({ color: new THREE.Color('#d8c7af'), roughness: 0.25, metalness: 0.05, envMapIntensity: 1.1 });
      addLathe(g, [[0.001, 0], [0.06, 0], [0.09, 0.08], [0.085, 0.2], [0.045, 0.28], [0.055, 0.32], [0.001, 0.31]], glazed, 24).position.set(-w * 0.22, base + 0.06, 0.02);
      for (let i = 0; i < 5; i++) { addTube(g, -w * 0.22 + (i - 2) * 0.012, base + 0.35, 0.02, -w * 0.22 + (i - 2) * 0.07, base + 0.58 + (i % 2) * 0.07, 0.02 + (i % 2 ? 0.05 : -0.03), 0.008, stemMat); }
      for (let i = 0; i < 5; i++) addFlower(-w * 0.22 + (i - 2) * 0.07, base + 0.6 + (i % 2) * 0.07, 0.02 + (i % 2 ? 0.05 : -0.03), ['#c94c5a', '#e7a4bf', '#e4c64c', '#e08b4a', '#f0e8dc'][i], 0.05);
      addCyl(g, 0.085, 0.07, 0.14, mat('#d9d2c5', 0.8), w * 0.22, base + 0.14, 0.02, 20);
      addLeaves(w * 0.22, base + 0.28, 0.16, 0.28, 6);
      addFlower(w * 0.2, base + 0.43, 0.02, '#e7a4bf', 0.045);
      addFlower(w * 0.27, base + 0.38, 0.01, '#c94c5a', 0.042);
    }
    // крепим композицию только на лицевую сторону стены (вторая сторона — поворотом группы на 180°)
    const sOff = WALL_T / 2 + 0.018;
    g.children.slice().forEach(ch => { ch.position.z += sOff; });
    return g;
  }
  const frameMat = ghost ? new THREE.MeshBasicMaterial({ color: 0xE9001C, transparent: true, opacity: 0.35 }) : mat(col, style.includes('office') ? 0.42 : 0.62, style.includes('office') || style === 'metal_glass' || style === 'vitrage' ? 0.55 : 0.05);
  const darkFrame = ghost ? frameMat : mat('#2a2c30', 0.45, 0.45);
  const woodMat = ghost ? frameMat : mat(col, 0.72, 0.04);
  const chrome = ghost ? frameMat : mat('#b9bdc2', 0.28, 0.85);
  const glass = ghost ? frameMat : glassMaterial(style === 'office_glass' ? 0.26 : 0.3);
  const depth = WALL_T + 0.075;
  const ft = style === 'panoramic' || style === 'full' || style === 'full_glass' ? 0.055 : 0.085;
  const base = sill;
  const add = (bw, bh, bd, m, x, y, z, ry = 0) => { const b = addBox(g, bw, bh, bd, m, x, y, z); if (ry) b.rotation.y = ry; if (ghost) b.castShadow = false; return b; };
  const addHandle = (x, y, zSide = 0.09) => {
    if (ghost) return;
    addCyl(g, 0.016, 0.016, 0.16, chrome, x, y, zSide, 12);
    addSphere(g, 0.028, chrome, x, y + 0.08, zSide + 0.03);
  };
  // Створки дверей и распашных окон: подвижная часть собирается в pivot-группе, чтобы её
  // можно было поворачивать вокруг петли (или сдвигать вдоль стены у раздвижной).
  const pivotHinge = o.hinge === 'r' ? 1 : -1;
  const pivots = [];
  const leafAt = (px, hSign = pivotHinge, kind = 'swing', len = null) => {
    const pv = new THREE.Group();
    pv.position.set(px, 0, 0);
    g.add(pv);
    const p = { g: pv, kind, hingeSign: hSign, x0: px, shift: 0, dir: 1, len: len != null ? len : Math.max(0.2, w - 2 * ft) };
    pivots.push(p);
    return { pv, px, p };
  };
  const addL = (leaf, bw, bh, bd, m, x, y, z) => {
    const b = addBox(leaf.pv, bw, bh, bd, m, x - leaf.px, y, z);
    if (ghost) b.castShadow = false;
    return b;
  };
  const addHandleL = (leaf, x, y, zSide = 0.09) => {
    if (ghost) return;
    addCyl(leaf.pv, 0.016, 0.016, 0.16, chrome, x - leaf.px, y, zSide, 12);
    addSphere(leaf.pv, 0.028, chrome, x - leaf.px, y + 0.08, zSide + 0.03);
  };
  const frameRect = (m = frameMat, x0 = -w / 2, x1 = w / 2, y0 = base, y1 = base + h, d = depth) => {
    const midX = (x0 + x1) / 2, midY = (y0 + y1) / 2, ww = x1 - x0, hh = y1 - y0;
    add(ft, hh, d, m, x0 + ft / 2, midY, 0);
    add(ft, hh, d, m, x1 - ft / 2, midY, 0);
    add(ww, ft, d, m, midX, y1 - ft / 2, 0);
    add(ww, ft, d, m, midX, y0 + ft / 2, 0);
  };
  if (style === 'office_glass' || style === 'glass' || style === 'full_glass' || style === 'metal_glass') {
    frameRect(style === 'glass' ? chrome : (style === 'metal_glass' ? darkFrame : frameMat));
    const leaf = leafAt(pivotHinge * (w / 2 - ft));
    addL(leaf, w - ft * 2, h - ft * 2, 0.035, glass, 0, base + h / 2, 0);
    const mullionX = style === 'office_glass' ? 0 : (style === 'metal_glass' ? -w * 0.16 : 0);
    if (style === 'metal_glass') addL(leaf, 0.05, h - ft * 2, depth - 0.02, darkFrame, mullionX, base + h / 2, 0);
    if (style === 'full_glass') { addL(leaf, 0.04, h - ft * 2, depth - 0.02, frameMat, 0, base + h / 2, 0); }
    if (style === 'office_glass') {
      addL(leaf, 0.04, h - ft * 2, depth - 0.02, frameMat, 0, base + h / 2, 0);
      addHandleL(leaf, w / 2 - ft - 0.1, base + h * 0.46, 0.1);
      addHandleL(leaf, -w / 2 + ft + 0.1, base + h * 0.46, 0.1);
    } else addHandleL(leaf, w / 2 - ft - 0.12, base + h * 0.46, 0.1);
    if (style === 'office_glass') add(w, 0.035, depth + 0.02, frameMat, 0, base + 0.02, 0);
  } else if (style === 'solid') {
    frameRect(woodMat);
    const leaf = leafAt(pivotHinge * (w / 2 - ft * 0.75), pivotHinge, 'swing', Math.max(0.2, w - ft * 1.5));
    addL(leaf, w - ft * 1.5, h - ft * 1.5, depth - 0.12, ghost ? frameMat : mat(col, 0.77), 0, base + h / 2, 0);
    if (!ghost) {
      const lighter = mat(new THREE.Color(col).offsetHSL(0, 0, 0.06).getStyle(), 0.76);
      addL(leaf, w * 0.62, h * 0.32, 0.025, lighter, 0, base + h * 0.68, depth / 2 - 0.05);
      addL(leaf, w * 0.62, h * 0.26, 0.025, lighter, 0, base + h * 0.28, depth / 2 - 0.05);
    }
    addHandleL(leaf, w / 2 - ft - 0.13, base + h * 0.48, 0.11);
  } else if (style === 'double') {
    frameRect(woodMat);
    const mid = 0; add(ft * 0.8, h - ft * 2, depth, woodMat, mid, base + h / 2, 0);
    [-1, 1].forEach(s => {
      const cx = s * w / 4;
      const leaf = leafAt(s * (w / 2 - ft * 0.75), s, 'swing', Math.max(0.2, w / 2 - ft * 0.75));
      addL(leaf, w / 2 - ft * 1.3, h - ft * 2, 0.045, glass, cx, base + h / 2, 0);
      addL(leaf, 0.055, h - ft * 1.8, depth - 0.02, woodMat, cx - s * (w / 4 - ft * 0.8), base + h / 2, 0);
      addHandleL(leaf, s * 0.09, base + h * 0.47, 0.11);
    });
  } else if (style === 'sliding') {
    frameRect(darkFrame, -w / 2 - 0.04, w / 2 + 0.04, base, base + h + 0.03, depth + 0.04);
    // правая створка неподвижна, левая — в pivot-группе и сдвигается вправо
    add(w * 0.55, h - ft * 2, 0.045, glass, w * 0.23, base + h / 2, -0.045);
    add(w * 0.565, ft * 0.7, 0.075, darkFrame, w * 0.23, base + h - ft / 2, -0.045);
    add(w * 0.565, ft * 0.7, 0.075, darkFrame, w * 0.23, base + ft / 2, -0.045);
    add(0.04, h - ft * 2, 0.07, darkFrame, w * 0.23 + w * 0.27, base + h / 2, -0.045);
    const leaf = leafAt(-w * 0.23, 1, 'slide', w * 0.55);
    leaf.p.dir = 1; leaf.p.shift = Math.max(0.25, w * 0.56);
    addL(leaf, w * 0.55, h - ft * 2, 0.045, glass, -w * 0.23, base + h / 2, 0.045);
    addL(leaf, w * 0.565, ft * 0.7, 0.075, darkFrame, -w * 0.23, base + h - ft / 2, 0.045);
    addL(leaf, w * 0.565, ft * 0.7, 0.075, darkFrame, -w * 0.23, base + ft / 2, 0.045);
    addL(leaf, 0.04, h - ft * 2, 0.07, darkFrame, -w * 0.23 - w * 0.27, base + h / 2, 0.045);
    addHandleL(leaf, -w * 0.06, base + h * 0.46, 0.12);
  } else if (style === 'loft') {
    frameRect(darkFrame);
    const leaf = leafAt(pivotHinge * (w / 2 - ft * 0.75), pivotHinge, 'swing', Math.max(0.2, w - ft * 1.2));
    const rows = 3, rh = (h - ft * 2) / rows;
    for (let i = 0; i < rows; i++) addL(leaf, w - ft * 1.2, rh - 0.045, depth - 0.08, ghost ? frameMat : mat(col, 0.8), 0, base + ft + rh * (i + 0.5), 0);
    addL(leaf, 0.06, h - ft * 2, depth - 0.02, darkFrame, 0, base + h / 2, 0);
    addHandleL(leaf, w / 2 - ft - 0.11, base + h * 0.47, 0.11);
  } else if (style === 'round') {
    const rx = Math.max(0.16, w / 2), ry = Math.max(0.16, h / 2), cy = base + h / 2;
    const irx = Math.max(0.08, rx - ft), iry = Math.max(0.08, ry - ft);
    const shape = new THREE.Shape(); shape.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0);
    const hole = new THREE.Path(); hole.absellipse(0, 0, irx, iry, 0, Math.PI * 2, true, 0); shape.holes.push(hole);
    const ringGeo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false, curveSegments: 64 }); ringGeo.translate(0, 0, -depth / 2);
    const ring = new THREE.Mesh(ringGeo, frameMat); ring.position.set(0, cy, 0); ring.castShadow = true; ring.receiveShadow = true; g.add(ring);
    const paneMat = ghost ? frameMat : glass;
    const pane = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, depth - 0.03, 56), paneMat);
    pane.rotation.x = Math.PI / 2; pane.scale.set(irx, 1, iry); pane.position.set(0, cy, 0); pane.castShadow = false; g.add(pane);
    addBox(g, 0.04, iry * 2, depth - 0.015, frameMat, 0, cy, 0);
    addBox(g, irx * 2, 0.04, depth - 0.015, frameMat, 0, cy, 0);
    if (!ghost) {
      const innerTrim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.016, 8, 60), frameMat);
      innerTrim.rotation.x = 0; innerTrim.scale.set(irx, iry, 1); innerTrim.position.set(0, cy, depth / 2 - 0.005); g.add(innerTrim);
    }
  } else {
    /* окна: office, panoramic, full, wide, strip, narrow, sliding, vitrage */
    frameRect(frameMat);
    const casement = !isDoor && (style === 'office' || style === 'wide' || style === 'narrow');
    const wleaf = casement ? leafAt(pivotHinge * (w / 2 - ft)) : null;
    const putW = (bw, bh, bd, m, x, y, z) => (wleaf ? addL(wleaf, bw, bh, bd, m, x, y, z) : add(bw, bh, bd, m, x, y, z));
    putW(w - ft * 2, h - ft * 2, 0.04, glass, 0, base + h / 2, 0);
    const bars = style === 'strip' ? Math.max(2, Math.round(w / 0.65)) : (style === 'vitrage' ? 3 : (style === 'wide' || style === 'panoramic' || style === 'office' ? 1 : 1));
    for (let i = 1; i < bars + 1; i++) {
      if (i === bars + 1) break;
      const x = -w / 2 + (w * i) / (bars + 1);
      putW(0.04, h - ft * 2, depth - 0.02, frameMat, x, base + h / 2, 0);
    }
    if (style === 'office' || style === 'wide' || style === 'sliding') {
      putW(w - ft * 2, 0.045, depth - 0.02, frameMat, 0, base + h * 0.52, 0);
    }
    if (style === 'sliding') {
      add(w * 0.5, ft * 0.6, depth + 0.02, frameMat, 0, base + h * 0.52, 0.02);
      addHandle(-w * 0.03, base + h * 0.46, 0.11);
    }
    if (style === 'vitrage') {
      add(w - ft * 2, 0.045, depth - 0.02, frameMat, 0, base + h * 0.5, 0);
      add(w - ft * 2, 0.04, depth - 0.02, frameMat, 0, base + h * 0.25, 0);
      add(w - ft * 2, 0.04, depth - 0.02, frameMat, 0, base + h * 0.75, 0);
    }
    if (style === 'round' || style === 'full') {}
    if (!isDoor && style !== 'full' && style !== 'panoramic' && style !== 'vitrage' && style !== 'strip') {
      add(w - ft * 2, 0.05, depth + 0.03, mat('#d9d3c8', 0.8), 0, base - 0.025, 0);
    }
    if (wleaf) addHandleL(wleaf, -pivotHinge * (w / 2 - ft - 0.1), base + h * 0.46, 0.1);
  }
  g.userData.pivots = pivots;
  return g;
}

/* ---------- витрины и стеллажи ---------- */
function buildShowcase(g, kind, main, darkWood, metal, white, dark) {
  main = woodify(main); darkWood = woodify(darkWood); metal = metalify(metal);
  const glass = glassMaterial(0.24, '#c3e0e8');
  const glassSide = glassMaterial(0.18, '#c3e0e8');
  const bottles = ['#a33a32', '#2f5d7c', '#c9a45b', '#3e6b4a', '#e3ded2', '#8d5570'];
  const fillShelf = (y, width, depth, count = 3) => {
    for (let i = 0; i < count; i++) {
      const x = count === 1 ? 0 : -width / 2 + 0.08 + (width - 0.16) * i / (count - 1);
      if (i % 2 === 0) addBox(g, 0.1, 0.22 + (i % 3) * 0.04, 0.08, mat(bottles[(i + Math.round(y * 10)) % bottles.length], 0.35, 0.15), x, y + 0.11, (i % 2 ? -1 : 1) * 0.03);
      else addBox(g, 0.16, 0.13, 0.12, mat(bottles[(i + 3 + Math.round(y * 7)) % bottles.length], 0.55, 0.1), x, y + 0.065, 0);
    }
  };
  if (kind === 'vitrine_tall' || kind === 'vitrine_wide' || kind === 'vitrine_corner') {
    const w = kind === 'vitrine_wide' ? 1.72 : kind === 'vitrine_corner' ? 1.25 : 0.92;
    const h = 2.02, d = 0.52;
    addBox(g, w, 0.18, d, main, 0, 0.09, 0);
    addBox(g, w + 0.05, 0.07, d + 0.04, main, 0, h + 0.03, 0);
    addBox(g, w - 0.06, h - 0.25, 0.025, mat(main.color.getStyle(), 0.8), 0, 0.2 + (h - 0.25) / 2, -d / 2 + 0.02);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      addBox(g, 0.05, h - 0.18, 0.05, kind === 'vitrine_wide' ? metal : main, sx * (w / 2 - 0.035), 0.18 + (h - 0.18) / 2, sz * (d / 2 - 0.035));
    });
    if (kind === 'vitrine_wide') { addBox(g, 0.045, h - 0.2, 0.045, metal, -w / 6, h / 2, d / 2 - 0.03); addBox(g, 0.045, h - 0.2, 0.045, metal, w / 6, h / 2, d / 2 - 0.03); }
    if (kind === 'vitrine_corner') { const diag = addBox(g, w * 0.72, h - 0.2, 0.035, glass, w * 0.08, h / 2, d / 2 + 0.02); diag.rotation.y = -0.35; }
    // glass case
    addBox(g, w - 0.1, h - 0.26, 0.02, glass, 0, 0.2 + (h - 0.26) / 2, d / 2 - 0.006);
    [-1, 1].forEach(s => addBox(g, 0.02, h - 0.26, d - 0.03, glassSide, s * (w / 2 - 0.03), 0.2 + (h - 0.26) / 2, 0));
    const shelves = kind === 'vitrine_wide' ? 4 : 4;
    for (let i = 0; i < shelves; i++) {
      const y = 0.28 + i * 0.42;
      addBox(g, w - 0.11, 0.028, d - 0.08, glass, 0, y, 0);
      fillShelf(y + 0.015, w - 0.18, d - 0.1, kind === 'vitrine_wide' ? 5 : 3);
    }
    if (kind === 'vitrine_wide') { addBox(g, w, 0.12, d, main, 0, 0.12, 0); for (let i = 0; i < 4; i++) addBox(g, w / 4 - 0.02, 0.08, 0.02, white, -w / 2 + w / 8 + i * w / 4, 0.08, d / 2 + 0.01); }
  } else if (kind === 'vitrine_counter') {
    const w = 1.45, h = 0.92, d = 0.68;
    addBox(g, w, h, d, main, 0, h / 2, 0);
    for (let i = 0; i < 3; i++) addBox(g, w / 3 - 0.03, h - 0.18, 0.025, mat(main.color.getStyle(), 0.82), -w / 3 + i * w / 3, h / 2, d / 2 + 0.015);
    addBox(g, w + 0.06, 0.055, d + 0.05, darkWood, 0, h + 0.027, 0);
    const topH = 0.56;
    addBox(g, w - 0.04, topH, 0.018, glass, 0, h + 0.055 + topH / 2, d / 2 - 0.02);
    addBox(g, w - 0.04, topH, 0.018, glass, 0, h + 0.055 + topH / 2, -d / 2 + 0.02);
    [-1, 1].forEach(s => addBox(g, 0.018, topH, d - 0.03, glassSide, s * (w / 2 - 0.02), h + 0.055 + topH / 2, 0));
    addBox(g, w, 0.045, d, main, 0, h + 0.055 + topH, 0);
    addBox(g, w - 0.1, 0.025, d - 0.12, glass, 0, h + 0.33, 0);
    fillShelf(h + 0.08, w - 0.2, d - 0.1, 4);
    fillShelf(h + 0.35, w - 0.2, d - 0.1, 3);
    addBox(g, w, 0.025, 0.025, metal, 0, h + 0.06, d / 2 - 0.02);
  } else if (kind === 'vitrine_round') {
    addCyl(g, 0.47, 0.5, 0.18, main, 0, 0.09, 0, 28);
    addCyl(g, 0.46, 0.46, 0.05, darkWood, 0, 1.86, 0, 28);
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.6, 32, 1, true), glass); shell.position.y = 1.0; shell.castShadow = false; g.add(shell);
    [0.2, 1.78].forEach(y => { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.022, 10, 36), metal); ring.rotation.x = Math.PI / 2; ring.position.y = y; g.add(ring); });
    [0.56, 0.98, 1.36].forEach(y => { addCyl(g, 0.44, 0.44, 0.025, glass, 0, y, 0, 28); fillShelf(y + 0.015, 0.62, 0.5, 3); });
  } else if (kind === 'shelf_tall' || kind === 'shelf_low' || kind === 'shelf_open' || kind === 'shelf_glass' || kind === 'shelf_corner') {
    const isLow = kind === 'shelf_low';
    const w = kind === 'shelf_open' ? 1.75 : kind === 'shelf_corner' ? 1.45 : kind === 'shelf_glass' ? 1.2 : 0.9;
    const h = isLow ? 0.85 : kind === 'shelf_tall' ? 2.18 : 1.88;
    const d = 0.38;
    const frame = kind === 'shelf_glass' ? metal : darkWood;
    if (kind === 'shelf_corner') {
      addBox(g, w * 0.62, 0.05, d, frame, -w * 0.19, 0.025, 0);
      addBox(g, d, 0.05, w, frame, w * 0.3, 0.025, 0);
      for (let i = 0; i < 5; i++) { const y = 0.04 + i * (h - 0.1) / 4; addBox(g, w * 0.6, 0.04, d, main, -w * 0.2, y, 0); addBox(g, d, 0.04, w * 0.75, main, w * 0.3, y, -w * 0.12); }
      addBox(g, 0.04, h, 0.04, frame, -w * 0.48, h / 2, 0); addBox(g, 0.04, h, 0.04, frame, w * 0.08, h / 2, 0); addBox(g, 0.04, h, 0.04, frame, w * 0.3, h / 2, -w * 0.48);
      return;
    }
    const sides = kind === 'shelf_open' ? 4 : 4;
    [-1, 1].forEach(s => addBox(g, 0.045, h, d, frame, s * (w / 2 - 0.022), h / 2, 0));
    if (kind !== 'shelf_open') addBox(g, w, h, 0.025, frame, 0, h / 2, -d / 2);
    for (let i = 0; i < sides; i++) {
      const y = 0.04 + i * (h - 0.08) / (sides - 1);
      addBox(g, w, 0.038, d, kind === 'shelf_glass' ? glass : frame, 0, y, 0);
      if (i < sides - 1) fillShelf(y + 0.02, w - 0.14, d - 0.06, kind === 'shelf_open' ? 4 : 3);
    }
    addBox(g, 0.035, h - 0.08, 0.035, frame, 0, h / 2, -d / 2 + 0.02);
  }
}

/* ---------- транспорт ---------- */
function buildTransport(g, kind, main, darkWood, metal, white, dark) {
  const tire = mat('#17181b', 0.94, 0.02);
  const rubber = mat('#24262a', 0.9, 0.03);
  const chrome = mat('#d6dadd', 0.16, 0.92);
  const steel = mat('#959ba1', 0.32, 0.85);
  const darkMetal = mat('#25272b', 0.42, 0.55);
  const engineMat = mat('#35383d', 0.46, 0.6);
  const leather = mat('#221c18', 0.82, 0.02);
  const brownLeather = mat('#6d4b31', 0.8, 0.02);
  const cream = mat('#efe9da', 0.55, 0.08);
  const gold = mat('#c8a24c', 0.28, 0.82);
  const whiteLamp = new THREE.MeshStandardMaterial({ color: 0xfff8e8, emissive: 0xfff2d2, emissiveIntensity: 1.05, roughness: 0.22, metalness: 0.05 });
  const redLamp = new THREE.MeshStandardMaterial({ color: 0xc91f20, emissive: 0xd62222, emissiveIntensity: 0.95, roughness: 0.3 });
  const orangeLamp = new THREE.MeshStandardMaterial({ color: 0xe08a22, emissive: 0xe08a22, emissiveIntensity: 0.55, roughness: 0.35 });
  const glass = glassMaterial(0.32, '#c3dde8');
  const treadBlocks = (grp, r, width, count, big = false) => {
    for (let i = 0; i < count; i++) {
      const a = i * Math.PI * 2 / count;
      const b = new THREE.Mesh(new THREE.BoxGeometry(width * 1.04, r * (big ? 0.09 : 0.06), r * (big ? 0.17 : 0.11)), rubber);
      b.position.set(0, Math.cos(a) * r * 0.985, Math.sin(a) * r * 0.985);
      b.rotation.x = a; b.castShadow = false; grp.add(b);
    }
  };
  const addWheel = (x, z, r = 0.31, width = 0.13, big = false) => {
    const grp = new THREE.Group(); grp.position.set(x, r, z); g.add(grp);
    const tireM = new THREE.Mesh(new THREE.TorusGeometry(r * 0.76, r * 0.24, 16, 38), tire); tireM.rotation.y = Math.PI / 2; tireM.castShadow = true; tireM.receiveShadow = true; grp.add(tireM);
    // обод
    const rimM = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.5, width * 0.78, 26), steel); rimM.rotation.z = Math.PI / 2; rimM.castShadow = true; grp.add(rimM);
    const rimIn = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.4, r * 0.4, width * 0.84, 26), darkMetal); rimIn.rotation.z = Math.PI / 2; grp.add(rimIn);
    // спицы / диски
    const spokeCount = big ? 5 : 6;
    for (let i = 0; i < spokeCount; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(width * 0.55, r * 0.95, r * 0.09), chrome);
      sp.rotation.x = i * Math.PI / spokeCount; sp.castShadow = true; grp.add(sp);
    }
    // тормозной диск и ступица
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.34, r * 0.34, 0.018, 24), gold); disc.rotation.z = Math.PI / 2; disc.position.x = width * 0.54; grp.add(disc);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.15, r * 0.15, width + 0.05, 16), chrome); hub.rotation.z = Math.PI / 2; hub.castShadow = true; grp.add(hub);
    treadBlocks(grp, r, width, big ? 18 : 12, big);
    return grp;
  };
  const tubePts = (pts, radius, m, seg = 28) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(v => new THREE.Vector3(v[0], v[1], v[2])));
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, radius, 10, false), m); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh); return mesh;
  };
  const fenderArc = (x, z, r, arc, tube, m, lift = 0.06, width = 1) => {
    const f = new THREE.Mesh(new THREE.TorusGeometry(r + lift, tube, 10, 28, arc), m);
    f.rotation.y = Math.PI / 2; f.position.set(x, r, z); f.castShadow = true; f.receiveShadow = true; g.add(f); return f;
  };
  const spring = (x1, y1, z1, x2, y2, z2, cm = gold, radius = 0.04) => {
    addTube(g, x1, y1, z1, x2, y2, z2, radius * 0.5, chrome, 10);
    for (let i = 0; i < 5; i++) {
      const k = i / 5, px = x1 + (x2 - x1) * k, py = y1 + (y2 - y1) * k, pz = z1 + (z2 - z1) * k;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.009, 6, 16), cm); ring.rotation.x = Math.PI / 2; ring.position.set(px, py, pz); g.add(ring);
    }
  };
  if (kind.startsWith('moto')) {
    const sport = kind === 'moto_sport', cruiser = kind === 'moto_cruiser';
    const long = cruiser ? 2.45 : sport ? 2.05 : 2.15;
    const wr = cruiser ? 0.34 : sport ? 0.32 : 0.31;
    const fz = -long / 2 + wr + 0.05, rz = long / 2 - wr - 0.025;
    addWheel(0, fz, wr, cruiser ? 0.125 : 0.12);
    addWheel(0, rz, wr + (cruiser ? 0.025 : 0.015), cruiser ? 0.19 : 0.165);
    const forkTopZ = fz + (cruiser ? 0.62 : sport ? 0.44 : 0.36);
    const frameCol = sport ? darkMetal : (cruiser ? darkMetal : mat('#202226', 0.45, 0.55));
    // двигатель
    addBox(g, 0.33, 0.3, 0.42, engineMat, 0, 0.5, -0.06);
    addBox(g, 0.28, 0.24, 0.3, steel, 0, 0.63, -0.15);
    for (let i = 0; i < 5; i++) addBox(g, 0.325, 0.016, 0.27, mat('#5a5f66', 0.38, 0.65), 0, 0.545 + i * 0.045, -0.15);
    [-0.175, 0.175].forEach(x => {
      const cover = addCyl(g, 0.115, 0.115, 0.055, cruiser ? chrome : engineMat, x, 0.49, -0.07, 22); cover.rotation.z = Math.PI / 2;
      const cap = addCyl(g, 0.048, 0.048, 0.07, chrome, x * 1.12, 0.49, -0.07, 16); cap.rotation.z = Math.PI / 2;
    });
    addCyl(g, 0.075, 0.075, 0.12, chrome, 0.19, 0.58, 0.04, 18).rotation.z = Math.PI / 2;
    // рама
    addTube(g, 0, 0.58, -0.32, 0, 0.98, forkTopZ - 0.04, 0.032, frameCol);
    addTube(g, 0, 0.58, -0.32, 0, 0.42, 0.18, 0.03, frameCol);
    addTube(g, 0, 0.95, forkTopZ - 0.04, 0, 0.42, 0.2, 0.03, frameCol);
    addTube(g, 0, 0.42, 0.18, 0, 0.56, rz - 0.18, 0.028, frameCol);
    [-0.15, 0.15].forEach(x => {
      addTube(g, x, 0.48, rz - 0.2, x, 0.5, -0.04, 0.024, frameCol);
      addTube(g, x, 0.5, -0.04, x, wr + 0.015, rz, 0.03, frameCol);
      spring(x, 0.58, rz - 0.36, x * 0.8, 0.78, rz - 0.3, cruiser ? chrome : gold, 0.032);
      addBox(g, 0.03, 0.035, 0.5, frameCol, x * 0.9, wr + 0.07, (rz - 0.2) / 2, 0).rotation.x = 0.06;
    });
    // цепь и звезда
    addCyl(g, 0.095, 0.095, 0.022, steel, 0.17, wr, rz, 18).rotation.z = Math.PI / 2;
    addBox(g, 0.025, 0.03, Math.abs(rz - 0.2) * 0.9, mat('#33363a', 0.6, 0.4), 0.18, 0.47, (rz + 0.15) / 2, 0).rotation.x = -0.09;
    // вилка
    [-0.105, 0.105].forEach(x => {
      addTube(g, x, wr, fz, x, 0.63, fz + (forkTopZ - fz) * 0.33, 0.038, darkMetal);
      addTube(g, x, 0.62, fz + (forkTopZ - fz) * 0.34, x, 1.0, forkTopZ, 0.027, chrome);
      addCyl(g, 0.052, 0.048, 0.05, chrome, x, 0.6, fz + (forkTopZ - fz) * 0.33, 14);
      addCyl(g, 0.055, 0.052, 0.035, darkMetal, x, wr, fz, 14).rotation.z = Math.PI / 2;
    });
    addBox(g, 0.3, 0.055, 0.11, darkMetal, 0, 0.95, forkTopZ - 0.02).rotation.x = -0.25;
    addBox(g, 0.28, 0.045, 0.09, darkMetal, 0, 0.7, fz + (forkTopZ - fz) * 0.42).rotation.x = -0.25;
    // крылья
    if (cruiser) {
      fenderArc(0, fz, wr, Math.PI * 0.95, 0.032, chrome, 0.055);
      fenderArc(0, rz, wr + 0.01, Math.PI * 0.62, 0.03, main, 0.075);
      addBox(g, 0.24, 0.035, 0.46, main, 0, wr + 0.065, rz + 0.02);
    } else if (sport) {
      fenderArc(0, fz, wr, Math.PI * 0.8, 0.028, main, 0.045);
      fenderArc(0, rz, wr + 0.015, Math.PI * 0.48, 0.028, darkMetal, 0.045);
    } else {
      fenderArc(0, fz, wr, Math.PI * 0.92, 0.03, chrome, 0.05);
      fenderArc(0, rz, wr + 0.015, Math.PI * 0.72, 0.03, chrome, 0.05);
    }
    // бак / обвес
    if (sport) {
      const tank = addSphere(g, 0.28, main, 0, 0.85, -0.2, 1.06, 0.72, 1.62); tank.rotation.x = 0.1;
      addBox(g, 0.3, 0.035, 0.52, cream, 0, 0.95, -0.2).rotation.x = 0.08;
      addBox(g, 0.26, 0.03, 0.2, cream, 0, 0.88, 0.1).rotation.x = 0.2;
      // боковые обтекатели
      [-0.2, 0.2].forEach(x => {
        const side = addSphere(g, 0.2, main, x, 0.65, -0.36, 0.55, 0.95, 1.65); side.rotation.x = 0.22;
        addBox(g, 0.025, 0.06, 0.36, cream, x * 1.42, 0.7, -0.28).rotation.x = 0.2;
        addBox(g, 0.03, 0.16, 0.1, darkMetal, x * 1.5, 0.52, -0.62);
      });
      const nose = addSphere(g, 0.22, main, 0, 0.84, -0.78, 0.95, 0.8, 1.45);
      addBox(g, 0.22, 0.05, 0.05, darkMetal, 0, 0.78, -0.99);
      [-0.105, 0.105].forEach(x => { addSphere(g, 0.06, whiteLamp, x, 0.86, -0.98, 1.2, 0.72, 0.35); addBox(g, 0.12, 0.025, 0.04, orangeLamp, x * 1.2, 0.79, -0.96); });
      const scr = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.23, 0.32, 24, 1, true, Math.PI * 0.25, Math.PI * 0.5), glass); scr.position.set(0, 1.06, -0.6); scr.rotation.x = -0.95; scr.castShadow = false; g.add(scr);
      // низ и выхлоп
      addSphere(g, 0.2, main, 0, 0.36, 0.02, 1.0, 0.55, 1.75);
      tubePts([[0.12, 0.4, -0.16], [0.19, 0.27, 0.1], [0.2, 0.3, 0.48], [0.23, 0.62, 0.78], [0.25, 0.74, 0.95]], 0.032, chrome);
      const muf = addCyl(g, 0.07, 0.058, 0.32, chrome, 0.26, 0.79, 0.97, 20); muf.rotation.x = 1.0; muf.rotation.z = 0.05;
      // седло и хвост
      addBox(g, 0.27, 0.075, 0.44, leather, 0, 0.9, 0.2);
      addBox(g, 0.25, 0.09, 0.3, leather, 0, 0.98, 0.54);
      const tail = addSphere(g, 0.18, main, 0, 0.98, 0.68, 0.78, 0.55, 1.45); tail.rotation.x = -0.18;
      addBox(g, 0.2, 0.035, 0.12, redLamp, 0, 0.93, 0.94);
      addBox(g, 0.03, 0.07, 0.15, darkMetal, 0, 0.72, 0.94);
      // клипоны, зеркала
      [-0.22, 0.22].forEach(x => { tubePts([[x * 0.55, 0.99, forkTopZ], [x, 0.98, forkTopZ - 0.06]], 0.022, darkMetal, 10); addCyl(g, 0.03, 0.03, 0.12, rubber, x * 1.08, 0.98, forkTopZ - 0.07, 12).rotation.z = Math.PI / 2; });
      [-0.22, 0.22].forEach(x => { addTube(g, x * 0.8, 1.0, -0.76, x * 1.25, 1.14, -0.72, 0.01, darkMetal, 8); addSphere(g, 0.055, darkMetal, x * 1.35, 1.17, -0.72, 1.35, 0.7, 0.28); });
    } else {
      // классик и круизер
      const tank = addSphere(g, 0.28, main, 0, cruiser ? 0.78 : 0.82, -0.18, cruiser ? 1.08 : 1.0, cruiser ? 0.86 : 0.78, cruiser ? 1.95 : 1.72); tank.rotation.x = 0.05;
      if (cruiser) {
        addSphere(g, 0.2, main, 0, 0.82, -0.34, 0.7, 0.68, 1.15);
        addBox(g, 0.11, 0.035, 0.6, chrome, 0, 0.97, -0.16);
        addCyl(g, 0.055, 0.05, 0.05, chrome, 0.15, 0.94, -0.3, 18);
        addBox(g, 0.045, 0.17, 0.5, cream, -0.22, 0.78, -0.2);
        addBox(g, 0.045, 0.17, 0.5, cream, 0.22, 0.78, -0.2);
      } else {
        addBox(g, 0.035, 0.18, 0.54, cream, 0.215, 0.82, -0.18);
        addBox(g, 0.035, 0.18, 0.54, cream, -0.215, 0.82, -0.18);
        addBox(g, 0.12, 0.06, 0.68, main, 0, 0.82, -0.18);
      }
      addCyl(g, 0.05, 0.05, 0.03, chrome, 0.05, cruiser ? 0.95 : 0.99, -0.4, 16);
      // боковые панели / аккумулятор
      addBox(g, 0.3, 0.22, 0.34, cruiser ? main : darkMetal, 0, 0.63, 0.08);
      addBox(g, 0.34, 0.1, 0.13, cream, 0, 0.7, 0.08);
      // выхлоп
      const exY = cruiser ? 0.33 : 0.36;
      tubePts([[0.14, 0.56, -0.28], [0.2, 0.35, -0.2], [0.22, 0.28, 0.2], [0.23, 0.3, 0.62], [0.25, 0.37, 0.92], [0.27, 0.39, 1.25]], 0.032, chrome);
      const muf = addCyl(g, 0.065, 0.075, 0.36, chrome, 0.27, 0.39, 1.02, 22); muf.rotation.x = Math.PI / 2;
      addCyl(g, 0.055, 0.065, 0.1, darkMetal, 0.27, 0.39, 1.22, 18).rotation.x = Math.PI / 2;
      if (cruiser) {
        tubePts([[-0.14, 0.56, -0.28], [-0.2, 0.35, -0.2], [-0.22, 0.28, 0.2], [-0.23, 0.3, 0.62], [-0.25, 0.37, 0.92], [-0.27, 0.39, 1.25]], 0.032, chrome);
        const muf2 = addCyl(g, 0.065, 0.075, 0.36, chrome, -0.27, 0.39, 1.02, 22); muf2.rotation.x = Math.PI / 2;
        addCyl(g, 0.055, 0.065, 0.1, darkMetal, -0.27, 0.39, 1.22, 18).rotation.x = Math.PI / 2;
      }
      // седло
      if (cruiser) {
        addBox(g, 0.31, 0.085, 0.42, brownLeather, 0, 0.76, 0.17);
        const pillion = addBox(g, 0.3, 0.11, 0.34, brownLeather, 0, 0.83, 0.55); pillion.rotation.x = -0.06;
        addBox(g, 0.3, 0.14, 0.07, brownLeather, 0, 0.95, 0.72);
        for (let i = 0; i < 7; i++) { addSphere(g, 0.014, chrome, -0.158, 0.74, 0.0 + i * 0.06); addSphere(g, 0.014, chrome, 0.158, 0.74, 0.0 + i * 0.06); }
        [-0.24, 0.24].forEach(x => {
          const bag = addSphere(g, 0.16, brownLeather, x, 0.52, rz - 0.02, 0.65, 0.95, 1.35);
          addBox(g, 0.04, 0.12, 0.4, brownLeather, x * 1.25, 0.6, rz - 0.02);
          addBox(g, 0.025, 0.05, 0.04, chrome, x * 1.64, 0.56, rz - 0.12);
          addBox(g, 0.025, 0.05, 0.04, chrome, x * 1.64, 0.56, rz + 0.08);
        });
      } else {
        addBox(g, 0.29, 0.085, 0.7, leather, 0, 0.9, 0.34);
        addBox(g, 0.28, 0.06, 0.28, leather, 0, 0.96, 0.72);
        [-0.148, 0.148].forEach(x => addBox(g, 0.012, 0.025, 0.68, brownLeather, x, 0.93, 0.34));
        addSphere(g, 0.04, chrome, 0.16, 0.74, 0.84, 1, 1.2, 1);
        addSphere(g, 0.04, chrome, -0.16, 0.74, 0.84, 1, 1.2, 1);
      }
      // руль: высокий у круизера, прямой у классика
      const barY = cruiser ? 1.24 : 1.03;
      [-0.2, 0.2].forEach(x => {
        if (cruiser) tubePts([[x * 0.6, 0.98, forkTopZ - 0.02], [x * 0.75, 1.16, forkTopZ - 0.12], [x * 1.3, 1.28, forkTopZ - 0.18], [x * 1.65, 1.3, forkTopZ - 0.12]], 0.024, chrome);
        else tubePts([[x * 0.45, 0.98, forkTopZ - 0.02], [x * 0.85, 1.02, forkTopZ - 0.06], [x * 1.45, 1.03, forkTopZ - 0.12]], 0.024, chrome);
      });
      addTube(g, -0.33, barY, forkTopZ - 0.15, 0.33, barY, forkTopZ - 0.15, 0.021, chrome);
      [-0.34, 0.34].forEach(x => {
        addCyl(g, 0.032, 0.032, 0.13, rubber, x, barY, forkTopZ - 0.15, 14).rotation.z = Math.PI / 2;
        addTube(g, x, barY, forkTopZ - 0.15, x * 1.42, barY + 0.13, forkTopZ - 0.2, 0.01, chrome, 8);
        addSphere(g, 0.055, chrome, x * 1.5, barY + 0.16, forkTopZ - 0.2, 1.25, 0.8, 0.25);
      });
      // круглая фара
      const hlR = cruiser ? 0.12 : 0.105;
      const hl = addCyl(g, hlR, hlR + 0.02, 0.1, chrome, 0, 0.87, forkTopZ - 0.06, 24); hl.rotation.x = Math.PI / 2;
      addSphere(g, hlR * 0.82, whiteLamp, 0, 0.87, forkTopZ - 0.115, 1, 1, 0.28);
      addCyl(g, 0.04, 0.04, 0.12, darkMetal, 0, 0.87, forkTopZ + 0.01, 14).rotation.x = Math.PI / 2;
      // поворотники
      [-0.2, 0.2].forEach(x => { addTube(g, x * 0.7, 0.8, forkTopZ - 0.04, x, 0.8, forkTopZ - 0.08, 0.01, chrome, 8); addSphere(g, 0.04, orangeLamp, x, 0.8, forkTopZ - 0.09, 1.2, 0.8, 0.8); });
    }
    // подножки и подставка
    [-0.24, 0.24].forEach(x => addBox(g, 0.12, 0.03, 0.05, chrome, x, 0.34, 0.05));
    addTube(g, -0.17, 0.3, 0.08, -0.26, 0.02, 0.2, 0.016, darkMetal, 8);
  } else if (kind === 'atv' || kind === 'atv_sport') {
    const sport = kind === 'atv_sport';
    const w = 1.22 + (sport ? 0.1 : 0), long = 2.05 - (sport ? 0.08 : 0), wr = sport ? 0.31 : 0.3;
    const wzF = -0.62, wzR = 0.66;
    [[-0.56, wzF], [0.56, wzF], [-0.56, wzR], [0.56, wzR]].forEach(([x, z]) => addWheel(x, z, wr, 0.24, true));
    // рама и рычаги
    [-0.32, 0.32].forEach(x => {
      addTube(g, x, 0.32, -0.82, x, 0.32, 0.86, 0.026, darkMetal);
      addTube(g, x, 0.32, -0.82, x * 0.8, 0.56, -0.35, 0.022, darkMetal);
      addTube(g, x, 0.32, 0.86, x * 0.8, 0.58, 0.42, 0.022, darkMetal);
    });
    [-0.5, 0.5].forEach(x => {
      addTube(g, x * 0.55, 0.34, wzF, x * 0.96, wr, wzF, 0.028, steel);
      addTube(g, x * 0.55, 0.45, wzF, x * 0.96, wr + 0.16, wzF, 0.022, steel);
      addTube(g, x * 0.55, 0.36, wzR, x * 0.96, wr, wzR, 0.028, steel);
      addTube(g, x * 0.55, 0.47, wzR, x * 0.96, wr + 0.16, wzR, 0.022, steel);
      spring(x * 0.62, 0.52, wzF, x * 0.8, 0.82, wzF - 0.03, gold, 0.035);
      spring(x * 0.62, 0.54, wzR, x * 0.8, 0.84, wzR + 0.03, gold, 0.035);
      // крылья-арки
      fenderArc(x * 1.02, wzF, wr, Math.PI * 0.98, 0.045, main, 0.075);
      fenderArc(x * 1.02, wzR, wr, Math.PI * 0.9, 0.045, main, 0.075);
    });
    // нижняя защита
    addBox(g, 0.62, 0.06, 1.28, darkMetal, 0, 0.28, 0.0);
    const skid = addBox(g, 0.56, 0.04, 0.55, steel, 0, 0.29, -0.68); skid.rotation.x = 0.2;
    // корпус
    addSphere(g, 0.4, main, 0, 0.62, -0.28, 1.05, 0.72, 1.55);
    addSphere(g, 0.36, main, 0, 0.64, 0.48, 1.0, 0.7, 1.3);
    addBox(g, 0.56, 0.1, 0.74, main, 0, 0.6, 0.02);
    if (sport) {
      addBox(g, 0.72, 0.09, 0.36, main, 0, 0.84, 0.72).rotation.x = -0.12;
      addBox(g, 0.7, 0.05, 0.22, darkMetal, 0, 0.98, 0.88).rotation.x = -0.18;
      addBox(g, 0.6, 0.05, 0.2, main, 0, 0.96, -0.86);
      const hood = addSphere(g, 0.3, main, 0, 0.75, -0.62, 1.15, 0.72, 1.35);
      addBox(g, 0.44, 0.035, 0.18, darkMetal, 0, 0.72, -0.98);
      [-0.19, 0.19].forEach(x => addSphere(g, 0.055, whiteLamp, x, 0.75, -1.0, 1.3, 0.75, 0.35));
    } else {
      const hood = addSphere(g, 0.32, main, 0, 0.72, -0.62, 1.12, 0.78, 1.3);
      addBox(g, 0.54, 0.2, 0.3, main, 0, 0.65, 0.68);
      // багажники
      addBox(g, 0.66, 0.045, 0.62, steel, 0, 0.9, -0.86);
      [-0.33, -0.11, 0.11, 0.33].forEach(x => { addTube(g, x, 0.92, -1.16, x, 0.92, -0.56, 0.016, chrome, 8); addTube(g, x * 1.1, 0.87, -1.16, x * 1.1, 0.87, -0.56, 0.014, steel, 8); });
      [-0.3, -0.1, 0.1, 0.3].forEach(z => addTube(g, -0.32, 0.91, z, 0.32, 0.91, z, 0.014, chrome, 8));
      addBox(g, 0.64, 0.05, 0.5, steel, 0, 0.9, 0.95);
      [-0.32, -0.11, 0.11, 0.32].forEach(x => addTube(g, x, 0.92, 0.7, x, 0.92, 1.2, 0.016, chrome, 8));
      addBox(g, 0.6, 0.07, 0.14, darkMetal, 0, 0.78, 1.13);
    }
    // седло
    addSphere(g, 0.2, leather, 0, 0.84, 0.12, 1.55, 0.5, 2.3);
    addBox(g, 0.34, 0.06, 0.72, leather, 0, 0.9, 0.1);
    const stitch = addBox(g, 0.36, 0.012, 0.66, brownLeather, 0, 0.865, 0.1);
    // руль, приборка, зеркала
    [-0.24, 0.24].forEach(x => addTube(g, x, 0.62, -0.55, x, 1.0, -0.64, 0.022, darkMetal));
    addTube(g, -0.38, 1.0, -0.64, 0.38, 1.0, -0.64, 0.026, darkMetal);
    [-0.38, 0.38].forEach(x => {
      addCyl(g, 0.035, 0.03, 0.14, rubber, x * 1.02, 1.0, -0.64, 14).rotation.z = Math.PI / 2;
      addTube(g, x * 0.8, 1.02, -0.66, x * 1.15, 1.18, -0.68, 0.01, darkMetal, 8);
      addSphere(g, 0.055, darkMetal, x * 1.22, 1.21, -0.68, 1.3, 0.72, 0.28);
    });
    addBox(g, 0.22, 0.1, 0.12, darkMetal, 0, 0.96, -0.72).rotation.x = -0.4;
    addBox(g, 0.14, 0.06, 0.012, new THREE.MeshBasicMaterial({ color: 0x67d6e8 }), 0, 0.99, -0.79).rotation.x = -0.4;
    // фары, решётка, бампер
    if (sport) {
      [-0.16, 0.16].forEach(x => { addCyl(g, 0.07, 0.06, 0.07, darkMetal, x, 0.68, -1.0, 16).rotation.x = Math.PI / 2; addSphere(g, 0.055, whiteLamp, x, 0.68, -1.045, 1.1, 0.8, 0.4); });
    } else {
      [-0.26, 0.26].forEach(x => { addCyl(g, 0.075, 0.065, 0.08, darkMetal, x, 0.68, -0.98, 16).rotation.x = Math.PI / 2; addSphere(g, 0.06, whiteLamp, x, 0.68, -1.025, 1.1, 0.8, 0.35); });
      addBox(g, 0.32, 0.1, 0.05, darkMetal, 0, 0.64, -1.0);
      for (let i = 0; i < 4; i++) addBox(g, 0.025, 0.075, 0.06, steel, -0.1 + i * 0.067, 0.64, -1.02);
      addCyl(g, 0.055, 0.055, 0.09, steel, 0, 0.55, -1.05, 14).rotation.x = Math.PI / 2;
      addTube(g, -0.42, 0.52, -1.02, 0.42, 0.52, -1.02, 0.03, darkMetal, 12);
      addTube(g, -0.42, 0.52, -1.02, -0.52, 0.86, -0.9, 0.025, darkMetal, 10);
      addTube(g, 0.42, 0.52, -1.02, 0.52, 0.86, -0.9, 0.025, darkMetal, 10);
    }
    // задний свет и выхлоп
    [-0.26, 0.26].forEach(x => addBox(g, 0.12, 0.055, 0.04, redLamp, x, 0.72, 1.09));
    addBox(g, 0.28, 0.08, 0.04, orangeLamp, 0, 0.64, 1.09);
    tubePts([[0.22, 0.5, 0.05], [0.34, 0.42, 0.4], [0.36, 0.44, 0.86], [0.36, 0.5, 1.18]], 0.038, darkMetal);
    const muf = addCyl(g, 0.085, 0.07, 0.42, steel, 0.36, 0.52, 1.02, 20); muf.rotation.x = Math.PI / 2;
    addCyl(g, 0.07, 0.08, 0.05, chrome, 0.36, 0.52, 1.24, 16).rotation.x = Math.PI / 2;
    [-0.44, 0.44].forEach(x => addBox(g, 0.16, 0.03, 0.4, darkMetal, x, 0.34, 0.05));
    addBox(g, 0.18, 0.1, 0.14, darkMetal, 0, 0.42, 1.03);
    addCyl(g, 0.035, 0.035, 0.06, chrome, 0, 0.42, 1.12, 12).rotation.x = Math.PI / 2;
  } else if (kind === 'snowmobile' || kind === 'snowmobile_touring') {
    const touring = kind === 'snowmobile_touring';
    const long = touring ? 3.1 : 2.95;
    // гусеница с грунтозацепами
    addBox(g, 0.58, 0.26, 1.5, tire, 0, 0.27, 0.6);
    for (let i = 0; i < 10; i++) addBox(g, 0.64, 0.07, 0.085, mat('#3b3e43', 0.9), 0, 0.15, 0.0 + i * 0.14);
    addBox(g, 0.52, 0.12, 1.36, darkMetal, 0, 0.42, 0.54);
    // катковые тележки по бокам
    [-0.3, 0.3].forEach(x => {
      addBox(g, 0.035, 0.09, 1.2, steel, x, 0.28, 0.54);
      for (let k = 0; k < 4; k++) { const bw = addCyl(g, 0.075, 0.075, 0.05, darkMetal, x * 1.06, 0.22, 0.08 + k * 0.28, 14); bw.rotation.z = Math.PI / 2; addCyl(g, 0.038, 0.038, 0.06, chrome, x * 1.08, 0.22, 0.08 + k * 0.28, 12).rotation.z = Math.PI / 2; }
    });
    // туннель и рама
    addBox(g, 0.68, 0.14, 1.45, main, 0, 0.52, 0.5);
    addBox(g, 0.72, 0.08, 0.6, darkMetal, 0, 0.62, 0.98);
    // моторный отсек и обтекаемый капот
    const hood = addSphere(g, 0.36, main, 0, 0.65, -0.42, 1.0, 0.82, 1.62);
    addBox(g, 0.58, 0.3, 0.8, main, 0, 0.56, -0.34).rotation.x = 0.06;
    for (let i = 0; i < 4; i++) addBox(g, 0.48, 0.025, 0.08, darkMetal, 0, 0.78 - i * 0.07, -0.86 + i * 0.09).rotation.x = 0.25;
    // боковые панели и воздуховоды
    [-0.31, 0.31].forEach(x => { addBox(g, 0.06, 0.24, 0.65, main, x, 0.66, -0.25); addBox(g, 0.015, 0.1, 0.26, darkMetal, x * 1.1, 0.66, -0.18); addBox(g, 0.015, 0.03, 0.3, cream, x * 1.12, 0.77, -0.28); });
    // сиденье
    addBox(g, 0.4, 0.16, 0.9, leather, 0, 0.78, 0.28);
    const st = addBox(g, 0.42, 0.015, 0.82, brownLeather, 0, 0.865, 0.28);
    addBox(g, 0.36, 0.04, 0.25, leather, 0, 0.9, -0.2).rotation.x = 0.15;
    if (touring) {
      const back = addBox(g, 0.6, 0.4, 0.18, leather, 0, 0.98, 0.76); back.rotation.x = -0.12;
      addBox(g, 0.56, 0.05, 0.1, brownLeather, 0, 1.19, 0.78);
      addBox(g, 0.66, 0.06, 0.55, steel, 0, 0.72, 1.12);
      [-0.3, -0.1, 0.1, 0.3].forEach(x => addTube(g, x, 0.74, 0.84, x, 0.74, 1.38, 0.016, chrome, 8));
      addBox(g, 0.74, 0.1, 0.12, darkMetal, 0, 0.76, 1.42);
    }
    // стекло
    const wsShape = new THREE.Shape(); wsShape.moveTo(-0.3, 0); wsShape.quadraticCurveTo(-0.26, 0.3, 0, 0.42); wsShape.quadraticCurveTo(0.26, 0.3, 0.3, 0); wsShape.lineTo(0.24, 0); wsShape.quadraticCurveTo(0, 0.28, -0.24, 0); wsShape.closePath();
    const ws = new THREE.Mesh(new THREE.ExtrudeGeometry(wsShape, { depth: 0.03, bevelEnabled: false, curveSegments: 16 }), glass); ws.position.set(0, 0.9, -0.76); ws.rotation.x = -0.42; ws.material.side = THREE.DoubleSide; g.add(ws);
    addTube(g, -0.3, 0.91, -0.8, 0, 1.3, -0.68, 0.018, darkMetal, 12);
    addTube(g, 0.3, 0.91, -0.8, 0, 1.3, -0.68, 0.018, darkMetal, 12);
    // руль
    [-0.24, 0.24].forEach(x => addTube(g, x, 0.82, -0.72, x, 1.02, -0.68, 0.02, darkMetal));
    addTube(g, -0.38, 1.02, -0.68, 0.38, 1.02, -0.68, 0.026, darkMetal);
    [-0.38, 0.38].forEach(x => addCyl(g, 0.036, 0.032, 0.14, rubber, x * 1.02, 1.02, -0.68, 14).rotation.z = Math.PI / 2);
    addBox(g, 0.2, 0.08, 0.1, darkMetal, 0, 0.98, -0.74).rotation.x = -0.35;
    addBox(g, 0.13, 0.055, 0.012, new THREE.MeshBasicMaterial({ color: 0x69d8e8 }), 0, 1.01, -0.8).rotation.x = -0.35;
    // передняя подвеска и лыжи
    [-0.48, 0.48].forEach(x => {
      addTube(g, x * 0.55, 0.46, -0.62, x, 0.22, -1.08, 0.028, steel);
      addTube(g, x * 0.55, 0.64, -0.48, x, 0.24, -1.05, 0.024, steel);
      spring(x * 0.72, 0.68, -0.6, x * 0.9, 0.38, -0.96, gold, 0.038);
      addTube(g, x, 0.2, -1.06, x, 0.52, -0.86, 0.028, chrome);
      // лыжа
      const ski = addBox(g, 0.17, 0.045, 0.98, darkMetal, x, 0.055, -1.18); ski.rotation.x = 0.025;
      const tip = addBox(g, 0.17, 0.05, 0.36, darkMetal, x, 0.105, -1.68); tip.rotation.x = -0.4;
      addTube(g, x, 0.07, -1.62, x, 0.2, -1.86, 0.024, darkMetal, 10);
      addBox(g, 0.04, 0.045, 0.3, main, x, 0.085, -1.22);
      addTube(g, x - 0.07, 0.09, -1.58, x - 0.07, 0.28, -1.8, 0.014, main, 8);
      addTube(g, x + 0.07, 0.09, -1.58, x + 0.07, 0.28, -1.8, 0.014, main, 8);
      addTube(g, x - 0.07, 0.28, -1.8, x + 0.07, 0.28, -1.8, 0.014, main, 8);
    });
    // фары и задний свет
    [-0.24, 0.24].forEach(x => { addCyl(g, 0.075, 0.065, 0.09, darkMetal, x, 0.66, -0.94, 18).rotation.x = Math.PI / 2; addSphere(g, 0.06, whiteLamp, x, 0.66, -0.99, 1.15, 0.8, 0.35); });
    addBox(g, 0.3, 0.06, 0.06, redLamp, 0, 0.56, 1.34);
    addBox(g, 0.5, 0.14, 0.04, rubber, 0, 0.22, 1.37).rotation.x = 0.22;
    addBox(g, 0.22, 0.16, 0.46, darkMetal, -0.36, 0.35, 0.78).rotation.z = 0.12;
    addCyl(g, 0.045, 0.05, 0.42, steel, 0.34, 0.33, 0.72, 14).rotation.x = Math.PI / 2;
    addBox(g, 0.05, 0.05, 0.16, chrome, 0.34, 0.33, 0.96);
  } else if (kind === 'buggy' || kind === 'buggy_sport') {
    const sport = kind === 'buggy_sport';
    const w = 1.62 + (sport ? 0.08 : 0), long = 2.85 + (sport ? 0.12 : 0), wr = sport ? 0.36 : 0.34;
    const wx = w / 2 - 0.1, wzF = -long / 2 + 0.6, wzR = long / 2 - 0.62;
    [[-wx, wzF], [wx, wzF], [-wx, wzR], [wx, wzR]].forEach(([x, z]) => addWheel(x, z, wr, 0.25, true));
    // рама и рычаги подвески
    [-0.34, 0.34].forEach(x => {
      addTube(g, x, 0.42, -long * 0.43, x, 0.42, long * 0.43, 0.032, darkMetal);
      addTube(g, x, 0.42, -long * 0.43, x * 0.7, 0.72, -long * 0.18, 0.028, darkMetal);
      addTube(g, x, 0.42, long * 0.43, x * 0.7, 0.76, long * 0.25, 0.028, darkMetal);
    });
    [-1, 1].forEach(s => {
      addTube(g, s * 0.36, 0.40, wzF, s * wx, wr, wzF, 0.034, steel);
      addTube(g, s * 0.36, 0.55, wzF, s * wx, wr + 0.17, wzF, 0.026, steel);
      addTube(g, s * 0.36, 0.42, wzR, s * wx, wr, wzR, 0.034, steel);
      addTube(g, s * 0.36, 0.58, wzR, s * wx, wr + 0.17, wzR, 0.026, steel);
      spring(s * 0.46, 0.62, wzF, s * 0.78, 0.95, wzF - 0.04, gold, 0.045);
      spring(s * 0.46, 0.66, wzR, s * 0.78, 1.0, wzR + 0.04, gold, 0.045);
      fenderArc(s * wx, wzF, wr, Math.PI * 0.9, 0.04, main, 0.075);
      fenderArc(s * wx, wzR, wr, Math.PI * 0.72, 0.04, main, 0.075);
    });
    // пол и силовой каркас
    addBox(g, w * 0.66, 0.06, long * 0.74, darkMetal, 0, 0.36, 0);
    addBox(g, w * 0.72, 0.08, long * 0.24, main, 0, 0.42, -long * 0.34);
    // клетка безопасности
    const cw = w * 0.36, zf = -long * 0.15, zr = long * 0.12, top = sport ? 1.34 : 1.44;
    [[-cw, zf], [cw, zf], [-cw, zr], [cw, zr]].forEach(([x, z]) => addTube(g, x, 0.44, z, x, top, z - (z < 0 ? 0.08 : 0.14), 0.038, darkMetal));
    addTube(g, -cw, top, zf - 0.08, cw, top, zf - 0.08, 0.038, darkMetal);
    addTube(g, -cw, top, zr - 0.14, cw, top, zr - 0.14, 0.038, darkMetal);
    [-cw, cw].forEach(x => {
      addTube(g, x, top, zf - 0.08, x, top, zr - 0.14, 0.038, darkMetal);
      addTube(g, x, 0.44, zr, x, top, zr - 0.14, 0.034, darkMetal);
      addTube(g, x, top, zr - 0.14, x * 0.5, 0.6, long * 0.46, 0.03, darkMetal);
    });
    // диагональные распорки и усилители
    addTube(g, -cw, top, zf - 0.08, cw * 0.55, 0.74, -long * 0.1, 0.03, darkMetal);
    addTube(g, cw, top, zf - 0.08, -cw * 0.55, 0.74, -long * 0.1, 0.03, darkMetal);
    addTube(g, -cw, top, zr - 0.14, 0, 0.74, 0.05, 0.028, darkMetal);
    addTube(g, cw, top, zr - 0.14, 0, 0.74, 0.05, 0.028, darkMetal);
    addTube(g, -cw, top, zf - 0.08, 0, 0.7, 0.06, 0.028, darkMetal);
    // сиденья с ремнями
    [-0.24, 0.24].forEach(x => {
      const st = addBox(g, 0.36, 0.13, 0.44, leather, x, 0.57, -0.02); st.rotation.x = -0.08;
      const bk = addBox(g, 0.36, 0.5, 0.12, leather, x, 0.82, 0.17); bk.rotation.x = -0.2;
      addBox(g, 0.37, 0.06, 0.13, brownLeather, x, 0.98, 0.2).rotation.x = -0.2;
      addBox(g, 0.045, 0.42, 0.02, mat('#b7332d', 0.75), x - 0.11, 0.82, 0.105).rotation.x = -0.2;
      addBox(g, 0.045, 0.42, 0.02, mat('#b7332d', 0.75), x + 0.11, 0.82, 0.105).rotation.x = -0.2;
      addBox(g, 0.36, 0.03, 0.02, mat('#2a2d33', 0.7), x, 0.64, -0.02);
    });
    // торпедо, руль, приборы
    addBox(g, w * 0.46, 0.1, 0.22, main, 0, 0.62, -long * 0.2);
    addBox(g, w * 0.42, 0.035, 0.16, darkMetal, 0, 0.69, -long * 0.2);
    [-0.16, 0.02, 0.2].forEach(x => { const gs = addCyl(g, 0.04, 0.04, 0.025, chrome, x, 0.72, -long * 0.145, 16); gs.rotation.x = Math.PI / 2; addCyl(g, 0.03, 0.03, 0.012, darkMetal, x, 0.72, -long * 0.132, 14).rotation.x = Math.PI / 2; });
    const sw = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 8, 22), darkMetal); sw.position.set(0, 0.9, -0.28); sw.rotation.x = -0.85; sw.castShadow = true; g.add(sw);
    addTube(g, 0, 0.88, -0.28, 0, 0.74, -0.38, 0.02, darkMetal, 8);
    addBox(g, 0.28, 0.02, 0.02, darkMetal, 0, 0.9, -0.28).rotation.x = -0.85;
    addTube(g, 0.1, 0.62, -0.28, 0.1, 0.86, -0.28, 0.012, darkMetal, 6);
    addSphere(g, 0.03, darkMetal, 0.1, 0.88, -0.28);
    // двигатель сзади
    addBox(g, 0.44, 0.34, 0.44, engineMat, 0, 0.54, long * 0.32);
    addSphere(g, 0.18, main, 0, 0.78, long * 0.3, 1.1, 0.6, 1.05);
    for (let i = 0; i < 3; i++) addCyl(g, 0.055, 0.055, 0.3, chrome, -0.18 + i * 0.18, 0.74, long * 0.29, 12).rotation.z = 0.2;
    tubePts([[-0.2, 0.65, long * 0.28], [-0.26, 0.55, long * 0.34], [-0.28, 0.58, long * 0.42], [-0.28, 0.68, long * 0.48]], 0.03, chrome);
    const muff = addCyl(g, 0.065, 0.055, 0.4, steel, -0.28, 0.66, long * 0.46, 18); muff.rotation.x = Math.PI / 2;
    // фары, светодиодная балка
    if (sport) {
      addBox(g, w * 0.4, 0.06, 0.12, darkMetal, 0, 0.93, top - 0.02);
      for (let i = 0; i < 6; i++) addBox(g, 0.07, 0.05, 0.02, whiteLamp, -w * 0.15 + i * w * 0.06, 0.93, top + 0.045);
      addBox(g, w * 0.86, 0.04, 0.26, main, 0, 1.0, long * 0.46);
      [-w * 0.4, w * 0.4].forEach(x => addBox(g, 0.04, 0.24, 0.22, darkMetal, x, 0.87, long * 0.45));
      addBox(g, w * 0.6, 0.07, 0.3, main, 0, 0.62, 0.28);
    } else {
      [-w * 0.26, w * 0.26].forEach(x => {
        const bucket = addSphere(g, 0.13, main, x, 0.74, -long * 0.42, 1.1, 0.8, 0.65);
        addCyl(g, 0.09, 0.085, 0.06, chrome, x, 0.74, -long * 0.43, 18).rotation.x = Math.PI / 2;
        addSphere(g, 0.072, whiteLamp, x, 0.74, -long * 0.435, 1.0, 1.0, 0.35);
      });
      addBox(g, w * 0.62, 0.05, 0.26, darkMetal, 0, 0.5, -long * 0.4);
      // запасное колесо сзади
      const spare = new THREE.Group(); spare.position.set(0, 0.88, long * 0.46); g.add(spare);
      const st = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.065, 10, 24), tire); st.rotation.x = Math.PI / 2; st.castShadow = true; spare.add(st);
      const sr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 18), steel); sr.rotation.x = Math.PI / 2; spare.add(sr);
      addTube(g, 0, 0.72, long * 0.36, 0, 0.86, long * 0.45, 0.025, darkMetal, 8);
    }
    addBox(g, 0.5, 0.055, 0.05, redLamp, 0, 0.56, long * 0.492);
    addBox(g, 0.42, 0.05, 0.05, orangeLamp, 0, 0.56, long * 0.492);
    addTube(g, -w * 0.42, 0.4, long * 0.485, w * 0.42, 0.4, long * 0.485, 0.05, chrome, 14);
  }
}

function buildCeilingLamp(g, kind, main, darkWood, metal, white, dark) {
  const off = mat('#e9e5dc', 0.72);
  const frame = mat('#f4f1ea', 0.52, 0.15);
  const emit = new THREE.MeshStandardMaterial({ color: 0xfff8e8, emissive: 0xfff0cf, emissiveIntensity: 1.15, roughness: 0.4 });
  const addEmit = (geo, x, y, z) => { const m = new THREE.Mesh(geo, emit); m.position.set(x, y, z); g.add(m); return m; };
  if (kind === 'ceil_panel') {
    addBox(g, 0.62, 0.055, 0.62, frame, 0, -0.027, 0);
    addEmit(new THREE.BoxGeometry(0.54, 0.015, 0.54), 0, -0.06, 0);
    addBox(g, 0.58, 0.012, 0.035, mat('#d9d5cc', 0.5), 0, -0.064, -0.26); addBox(g, 0.58, 0.012, 0.035, mat('#d9d5cc', 0.5), 0, -0.064, 0.26);
    addLight(g, 0xfff2d6, -0.32, 5.2);
  } else if (kind === 'ceil_linear') {
    addBox(g, 1.22, 0.055, 0.22, frame, 0, -0.027, 0);
    addEmit(new THREE.BoxGeometry(1.12, 0.016, 0.15), 0, -0.06, 0);
    [-0.5, 0.5].forEach(x => { addCyl(g, 0.045, 0.045, 0.012, metal, x, -0.004, 0, 16); });
    addLight(g, 0xfff2d6, -0.3, 5.5);
  } else if (kind === 'ceil_ring') {
    addCyl(g, 0.34, 0.34, 0.035, frame, 0, -0.018, 0, 32);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.036, 12, 40), emit); ring.rotation.x = Math.PI / 2; ring.position.y = -0.05; g.add(ring);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.05, 10, 40), frame); rim.rotation.x = Math.PI / 2; rim.position.y = -0.025; g.add(rim);
    addLight(g, 0xfff0cf, -0.3, 4.8);
  } else if (kind === 'ceil_disc') {
    addCyl(g, 0.34, 0.34, 0.04, frame, 0, -0.02, 0, 34);
    addCyl(g, 0.29, 0.29, 0.022, emit, 0, -0.05, 0, 34);
    addCyl(g, 0.34, 0.34, 0.012, mat('#d7d2c8', 0.6), 0, -0.065, 0, 34);
    addLight(g, 0xfff1d2, -0.3, 5.0);
  } else {
    // подвесной офисный светильник
    addCyl(g, 0.12, 0.12, 0.035, frame, 0, -0.018, 0, 24);
    [-0.36, 0.36].forEach(x => addTube(g, x, -0.02, 0, x, -0.52, 0, 0.008, metal));
    addBox(g, 1.0, 0.09, 0.2, mat('#34373c', 0.5, 0.3), 0, -0.555, 0);
    addEmit(new THREE.BoxGeometry(0.92, 0.02, 0.15), 0, -0.606, 0);
    addLight(g, 0xfff0d0, -0.7, 5.4);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; if (o.material && o.material.emissive) { /* keep emissive */ } } });
}

const screenTexCache = new Map();
function makeScreenTexture(seed) {
  if (screenTexCache.has(seed)) return screenTexCache.get(seed);
  const c = document.createElement('canvas'); c.width = 512; c.height = 288;
  const x = c.getContext('2d');
  const palettes = [
    ['#0b1f33', '#123c5c', '#57b7e8', '#f2c14e'], ['#15122b', '#2c2456', '#9b7bff', '#61d4c4'],
    ['#0d241d', '#175343', '#5bd39a', '#f4a259'], ['#1b2233', '#324565', '#7fb4ec', '#e6c36a']
  ];
  const pal = palettes[seed % palettes.length];
  const gr = x.createLinearGradient(0, 0, 512, 288); gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]);
  x.fillStyle = gr; x.fillRect(0, 0, 512, 288);
  // окна рабочего стола
  x.fillStyle = 'rgba(255,255,255,0.1)'; x.strokeStyle = 'rgba(255,255,255,0.28)'; x.lineWidth = 2;
  x.fillRect(44, 44, 210, 132); x.strokeRect(44, 44, 210, 132);
  x.fillStyle = 'rgba(255,255,255,0.16)'; x.fillRect(58, 58, 90, 10); x.fillRect(58, 78, 178, 6); x.fillRect(58, 92, 150, 6); x.fillRect(58, 106, 194, 6);
  x.fillRect(270, 44, 198, 72); x.strokeRect(270, 44, 198, 72);
  x.fillRect(270, 128, 92, 48); x.strokeRect(270, 128, 92, 48); x.fillRect(376, 128, 92, 48); x.strokeRect(376, 128, 92, 48);
  for (let i = 0; i < 7; i++) { x.fillStyle = pal[2]; x.globalAlpha = 0.55 + (i % 3) * 0.15; const bh = 12 + ((i * 37 + seed * 11) % 44); x.fillRect(292 + i * 22, 184 - bh, 12, bh); }
  x.globalAlpha = 1;
  x.fillStyle = pal[3]; x.beginPath(); x.arc(436, 178, 12, 0, Math.PI * 2); x.fill();
  // панель задач
  x.fillStyle = 'rgba(6,10,18,0.72)'; x.fillRect(0, 254, 512, 34);
  const icons = ['#7ad7f0', '#f2c14e', '#8bd17c', '#ff8a7a', '#b49bff'];
  icons.forEach((col, i) => { x.fillStyle = col; const s = 16; x.fillRect(16 + i * 26, 263, s, s); });
  x.fillStyle = 'rgba(255,255,255,0.75)'; x.fillRect(420, 267, 70, 8);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  screenTexCache.set(seed, tex); return tex;
}
function buildEquipment(g, kind, main, darkWood, metal, white, dark) {
  const darkMetal = mat('#24262a', 0.46, 0.55);
  const black = mat('#151619', 0.5, 0.25);
  const chrome = mat('#b9bdc2', 0.28, 0.86);
  if (kind === 'printer_office') {
    const body = mat('#dcd9d2', 0.62, 0.08);
    addBox(g, 0.54, 0.24, 0.42, body, 0, 0.16, 0);
    addBox(g, 0.56, 0.055, 0.44, mat('#c9c5bd', 0.55, 0.1), 0, 0.307, 0);
    addBox(g, 0.42, 0.07, 0.28, mat('#d2cfc7', 0.55, 0.1), 0, 0.37, -0.06);
    addBox(g, 0.34, 0.02, 0.2, mat('#efede8', 0.88), 0, 0.415, -0.06);
    // лоток и бумага
    addBox(g, 0.38, 0.035, 0.11, mat('#bdb9b0', 0.6, 0.1), 0, 0.145, 0.255);
    addBox(g, 0.32, 0.012, 0.09, mat('#f3f1ea', 0.9), 0, 0.17, 0.28);
    addBox(g, 0.4, 0.02, 0.15, mat('#cfccc4', 0.55, 0.1), 0, 0.1, 0.24);
    // панель управления
    addBox(g, 0.24, 0.01, 0.085, mat('#2a2c30', 0.45, 0.2), 0.1, 0.34, 0.185).rotation.x = 0.35;
    addBox(g, 0.1, 0.012, 0.05, new THREE.MeshStandardMaterial({ color: 0x2f5f76, emissive: 0x3a8fb5, emissiveIntensity: 0.7, roughness: 0.3 }), 0.04, 0.35, 0.19).rotation.x = 0.35;
    [0.13, 0.17, 0.21].forEach(x => addCyl(g, 0.011, 0.011, 0.012, mat('#8d9094', 0.5, 0.4), x, 0.354, 0.188, 10).rotation.x = 0.35);
    addSphere(g, 0.016, new THREE.MeshBasicMaterial({ color: 0x4de08a }), 0.23, 0.337, 0.211);
    addBox(g, 0.2, 0.02, 0.02, mat('#b7b3aa', 0.6), 0, 0.055, 0.2);
    [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]].forEach(([x, z]) => addBox(g, 0.045, 0.045, 0.045, black, x, 0.025, z));
    addBox(g, 0.2, 0.02, 0.1, mat('#a9a59d', 0.6, 0.15), 0, 0.31, 0.19);
  } else if (kind === 'system_unit') {
    const caseMat = mat('#24262b', 0.42, 0.45);
    addBox(g, 0.23, 0.46, 0.45, caseMat, 0, 0.24, 0);
    addBox(g, 0.26, 0.035, 0.47, darkMetal, 0, 0.475, 0);
    [[-0.09, -0.18], [0.09, -0.18], [-0.09, 0.18], [0.09, 0.18]].forEach(([x, z]) => addCyl(g, 0.025, 0.032, 0.025, black, x, 0.013, z, 12));
    // лицевая панель
    addBox(g, 0.205, 0.42, 0.018, mat('#1b1c20', 0.38, 0.5), 0, 0.24, 0.232);
    const rgb1 = new THREE.MeshStandardMaterial({ color: 0x1e4e68, emissive: 0x3dbbff, emissiveIntensity: 1.1, roughness: 0.4 });
    const rgb2 = new THREE.MeshStandardMaterial({ color: 0x4b2758, emissive: 0xc35bff, emissiveIntensity: 1.0, roughness: 0.4 });
    [0.37, 0.24].forEach((cy, i) => {
      const ringM = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 24), mat('#2c2f34', 0.4, 0.5)); ringM.position.set(0.005, cy, 0.243); g.add(ringM);
      const glow = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 8, 24), i ? rgb2 : rgb1); glow.position.set(0.005, cy, 0.245); g.add(glow);
      addCyl(g, 0.014, 0.014, 0.012, darkMetal, 0.005, cy, 0.244, 12).rotation.x = Math.PI / 2;
    });
    addCyl(g, 0.018, 0.018, 0.01, new THREE.MeshBasicMaterial({ color: 0x62e6a1 }), -0.07, 0.45, 0.245, 14).rotation.x = Math.PI / 2;
    addBox(g, 0.07, 0.012, 0.01, mat('#34373c', 0.5), 0.055, 0.45, 0.244);
    // стеклянная боковая крышка и внутренности
    const glassSide = new THREE.MeshStandardMaterial({ color: 0x1a2530, roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide }); glassSide.envMapIntensity = 1.3;
    addBox(g, 0.008, 0.41, 0.4, glassSide, 0.118, 0.245, 0);
    addBox(g, 0.015, 0.3, 0.3, mat('#2a5a45', 0.6, 0.2), 0.104, 0.3, -0.02);
    addBox(g, 0.03, 0.12, 0.22, mat('#3f444b', 0.45, 0.6), 0.09, 0.26, 0.02);
    addCyl(g, 0.055, 0.055, 0.03, mat('#3a3d42', 0.5, 0.5), 0.185, 0.33, 0.08, 20).rotation.z = Math.PI / 2;
    addBox(g, 0.02, 0.07, 0.08, mat('#b44a3c', 0.55, 0.3), 0.185, 0.33, 0.08);
    addBox(g, 0.012, 0.2, 0.02, new THREE.MeshStandardMaterial({ color: 0x5f6cff, emissive: 0x5f6cff, emissiveIntensity: 0.8 }), 0.102, 0.3, -0.16);
  } else if (kind.startsWith('monitor')) {
    const specs = {
      monitor_22:        { w: 0.49, h: 0.30, curve: 0,  baseW: 0.30, stand: 0.24 },
      monitor_24:        { w: 0.54, h: 0.33, curve: 0,  baseW: 0.33, stand: 0.26 },
      monitor_24_vertical:{ w: 0.33, h: 0.55, curve: 0, baseW: 0.30, stand: 0.27 },
      monitor_27:        { w: 0.62, h: 0.36, curve: 0,  baseW: 0.36, stand: 0.28 },
      monitor_27_curve:  { w: 0.62, h: 0.36, curve: 36, baseW: 0.36, stand: 0.28 },
      monitor_29_uw:     { w: 0.70, h: 0.28, curve: 0,  baseW: 0.38, stand: 0.27 },
      monitor_32:        { w: 0.72, h: 0.42, curve: 0,  baseW: 0.40, stand: 0.30 },
      monitor_34_uw:     { w: 0.83, h: 0.35, curve: 42, baseW: 0.42, stand: 0.30 },
      monitor_38_curve:  { w: 0.88, h: 0.38, curve: 46, baseW: 0.44, stand: 0.30 },
      monitor_49_curve:  { w: 1.14, h: 0.37, curve: 140, baseW: 0.62, stand: 0.31 }
    };
    const sp = specs[kind] || specs.monitor_24;
    const seed = Object.keys(specs).indexOf(kind) + 1;
    const tex = makeScreenTexture(seed);
    const screenMat = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.72, roughness: 0.34, metalness: 0.05, side: THREE.DoubleSide });
    const bezel = mat('#1a1b1e', 0.4, 0.32);
    const standMat = mat('#2d3035', 0.36, 0.55);
    const yc = sp.stand + sp.h / 2;
    addBox(g, sp.baseW, 0.026, 0.2, standMat, 0, 0.013, -0.03);
    addBox(g, sp.baseW * 0.8, 0.012, 0.16, mat('#202226', 0.5, 0.4), 0, 0.03, -0.03);
    addBox(g, 0.07, sp.stand - 0.02, 0.055, standMat, 0, (sp.stand + 0.02) / 2, -0.07);
    addBox(g, 0.12, 0.09, 0.07, standMat, 0, sp.stand - 0.01, -0.04);
    if (kind === 'monitor_49_curve') { addBox(g, 0.28, 0.025, 0.16, standMat, 0, sp.stand - 0.03, -0.02); addBox(g, 0.12, 0.14, 0.08, standMat, 0, sp.stand + 0.02, -0.05); }
    if (sp.curve > 0) {
      const th = sp.curve * Math.PI / 180;
      const rad = (sp.w / 2) / Math.sin(Math.min(Math.PI / 2.05, th / 2));
      const frameMesh = new THREE.Mesh(new THREE.CylinderGeometry(rad + 0.022, rad + 0.022, sp.h + 0.045, 64, 1, true, -th / 2, th), bezel);
      frameMesh.rotation.y = Math.PI; frameMesh.position.set(0, yc, rad); frameMesh.material.side = THREE.DoubleSide; g.add(frameMesh);
      const scr = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, sp.h, 64, 1, true, -th / 2, th), screenMat);
      scr.rotation.y = Math.PI; scr.position.set(0, yc, rad); g.add(scr);
      // верхняя и нижняя кромки
      [yc - sp.h / 2 - 0.012, yc + sp.h / 2 + 0.012].forEach(y => {
        const edge = new THREE.Mesh(new THREE.CylinderGeometry(rad + 0.025, rad + 0.025, 0.025, 64, 1, true, -th / 2, th), bezel);
        edge.rotation.y = Math.PI; edge.position.set(0, y, rad); edge.material.side = THREE.DoubleSide; g.add(edge);
      });
      g.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
    } else {
      const panel = addBox(g, sp.w + 0.028, sp.h + 0.028, 0.045, bezel, 0, yc, -0.028);
      addBox(g, sp.w * 0.58, sp.h * 0.58, 0.07, mat('#25272b', 0.45, 0.35), 0, yc, -0.075);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(sp.w, sp.h), screenMat); scr.position.set(0, yc, -0.004); g.add(scr);
      addBox(g, 0.03, 0.03, 0.006, mat('#3a3d42', 0.4, 0.4), 0, yc - sp.h / 2 - 0.005, -0.004);
    }
  }
}


/* ---------- текстуры вывесок, постеров и экранов ---------- */
const signTexCache = new Map();
function drawUmLogo(x, cx, cy, r) {
  x.save();
  x.fillStyle = '#B08D4F'; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#ffffff'; x.lineWidth = r * 0.08; x.beginPath(); x.arc(cx, cy, r * 0.86, 0, Math.PI * 2); x.stroke();
  x.fillStyle = '#ffffff'; x.font = `900 ${Math.round(r * 0.78)}px Arial`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('UM', cx, cy + r * 0.02);
  x.restore();
}
function makeSignTexture(kind) {
  if (signTexCache.has(kind)) return signTexCache.get(kind);
  const c = document.createElement('canvas');
  const dimsMap = { logo_um_square:[512,256], logo_um_wide:[768,256], slogan_um:[1024,192], brand_banner:[512,1024], brand_folder:[256,320], brand_notebook:[256,320], brand_calendar:[320,420], brand_doormat:[512,320], logo_um_flag:[256,160], brand_box_logo:[512,384], brand_mug_logo:[512,192] };
  const dims = dimsMap[kind] || [512, 512];
  c.width = dims[0]; c.height = dims[1];
  const cw = c.width, ch = c.height, cxm = cw / 2, cym = ch / 2;
  const x = c.getContext('2d');
  x.textAlign = 'center'; x.textBaseline = 'middle';
  if (kind === 'clock') {
    x.fillStyle = '#f6f3ec'; x.fillRect(0, 0, 512, 512);
    x.strokeStyle = '#2c2e32'; x.lineWidth = 26; x.beginPath(); x.arc(256, 256, 236, 0, Math.PI * 2); x.stroke();
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, big = i % 5 === 0; x.strokeStyle = '#2c2e32'; x.lineWidth = big ? 9 : 3; x.beginPath(); x.moveTo(256 + Math.sin(a) * (big ? 190 : 210), 256 - Math.cos(a) * (big ? 190 : 210)); x.lineTo(256 + Math.sin(a) * 224, 256 - Math.cos(a) * 224); x.stroke(); }
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; x.fillStyle = '#2c2e32'; x.font = 'bold 34px Arial'; x.fillText(String(i), 256 + Math.sin(a) * 164, 256 - Math.cos(a) * 164); }
    x.strokeStyle = '#26282c'; x.lineCap = 'round'; x.lineWidth = 14; x.beginPath(); x.moveTo(256, 256); x.lineTo(256 + 78, 256 - 62); x.stroke();
    x.lineWidth = 9; x.beginPath(); x.moveTo(256, 256); x.lineTo(256 - 100, 256 - 80); x.stroke();
    drawUmLogo(x, 256, 256, 34);
    x.fillStyle = '#B08D4F'; x.font = 'bold 25px Arial'; x.fillText('ЮНИВЕРСАЛ МОТОРС', 256, 430);
  } else if (kind === 'brand_plate' || kind === 'brand_plate_office') {
    const g = x.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, '#fbfaf6'); g.addColorStop(1, '#e9e3d8');
    x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    x.strokeStyle = '#B08D4F'; x.lineWidth = 16; x.strokeRect(14, 14, 484, 484);
    if (kind === 'brand_plate_office') {
      drawUmLogo(x, 110, 256, 78);
      x.fillStyle = '#26282c'; x.font = 'bold 104px Arial'; x.fillText('ОФИС', 318, 230);
      x.fillStyle = '#B08D4F'; x.font = 'bold 30px Arial'; x.fillText('ЮНИВЕРСАЛ МОТОРС', 318, 338);
    } else {
      drawUmLogo(x, 110, 256, 86);
      x.fillStyle = '#26282c'; x.font = 'bold 52px Arial'; x.fillText('ЮНИВЕРСАЛ', 335, 198);
      x.fillStyle = '#26282c'; x.font = 'bold 52px Arial'; x.fillText('МОТОРС', 335, 264);
      x.fillStyle = '#B08D4F'; x.font = 'bold 30px Arial'; x.fillText('ЛОГИСТИКА · 24/7', 335, 340);
    }
  } else if (kind === 'poster_logo') {
    x.fillStyle = '#f7f4ee'; x.fillRect(0, 0, 512, 512);
    x.fillStyle = '#B08D4F'; x.fillRect(0, 0, 512, 84);
    x.fillStyle = '#fff'; x.font = 'bold 34px Arial'; x.fillText('UNIVERSAL MOTORS · ЛОГИСТИКА', 256, 44);
    drawUmLogo(x, 256, 230, 124);
    x.fillStyle = '#23262b'; x.font = 'bold 50px Arial'; x.fillText('ЮНИВЕРСАЛ МОТОРС', 256, 392);
    x.fillStyle = '#5b6066'; x.font = '28px Arial'; x.fillText('Доставляем точно в срок', 256, 446);
    x.fillStyle = '#B08D4F'; x.fillRect(110, 476, 292, 8);
  } else if (kind === 'poster_truck') {
    const gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#dbeaf2'); gr.addColorStop(.62, '#f1eee5'); gr.addColorStop(.62, '#4d5257'); gr.addColorStop(1, '#33373b');
    x.fillStyle = gr; x.fillRect(0, 0, 512, 512);
    x.fillStyle = '#B08D4F'; x.fillRect(78, 262, 240, 108);
    x.fillRect(318, 300, 100, 70);
    x.fillStyle = '#20242a'; x.beginPath(); x.arc(142, 378, 38, 0, Math.PI * 2); x.fill(); x.beginPath(); x.arc(366, 378, 38, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#aeb6bd'; x.beginPath(); x.arc(142, 378, 15, 0, Math.PI * 2); x.fill(); x.beginPath(); x.arc(366, 378, 15, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#fff'; x.font = 'bold 38px Arial'; x.fillText('ГРУЗОПЕРЕВОЗКИ', 256, 96);
    x.fillStyle = '#2d5d8f'; x.font = 'bold 26px Arial'; x.fillText('МОСКВА · РЕГИОНЫ · СНГ', 256, 152);
    x.fillStyle = '#fff'; x.font = 'bold 30px Arial'; x.fillText('ЮНИВЕРСАЛ МОТОРС', 256, 468);
  } else if (kind === 'poster_map') {
    x.fillStyle = '#f4f1e8'; x.fillRect(0, 0, 512, 512);
    x.fillStyle = '#e7e2d4'; for (let i = 0; i < 18; i++) x.fillRect((i * 97) % 450 + 20, (i * 53) % 450 + 20, 60 + (i % 3) * 40, 34);
    x.strokeStyle = '#2d5d8f'; x.lineWidth = 9; x.beginPath(); x.moveTo(84, 390); x.bezierCurveTo(170, 180, 330, 360, 430, 130); x.stroke();
    x.strokeStyle = '#B08D4F'; x.lineWidth = 8; x.setLineDash([18, 12]); x.beginPath(); x.moveTo(84, 390); x.bezierCurveTo(280, 300, 280, 130, 430, 130); x.stroke(); x.setLineDash([]);
    [[84, 390], [250, 310], [330, 220], [430, 130]].forEach(([px, py], i) => { x.fillStyle = '#B08D4F'; x.beginPath(); x.arc(px, py, 17, 0, Math.PI * 2); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 20px Arial'; x.fillText(String(i + 1), px, py + 1); });
    x.fillStyle = '#23262b'; x.font = 'bold 36px Arial'; x.fillText('СХЕМА МАРШРУТОВ', 256, 70);
    x.fillStyle = '#5b6066'; x.font = '24px Arial'; x.fillText('6 городов · 12 направлений', 256, 112);
  } else if (kind === 'poster_office') {
    x.fillStyle = '#f6f2e8'; x.fillRect(0, 0, 512, 512);
    x.fillStyle = '#B08D4F'; x.fillRect(0, 0, 512, 70);
    x.fillStyle = '#fff'; x.font = 'bold 32px Arial'; x.fillText('ОФИС И СЕРВИС', 256, 38);
    x.fillStyle = '#d9cfbf'; x.fillRect(70, 150, 190, 22); x.fillRect(95, 172, 12, 100); x.fillRect(223, 172, 12, 100);
    x.fillStyle = '#2d5d8f'; x.fillRect(260, 140, 36, 70); x.fillStyle = '#3c3f44'; x.beginPath(); x.arc(278, 122, 24, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#8b6a45'; x.fillRect(350, 120, 95, 125); x.fillStyle = '#c9b28a'; x.fillRect(362, 140, 30, 90); x.fillRect(402, 140, 30, 90);
    x.fillStyle = '#23262b'; x.font = 'bold 34px Arial'; x.fillText('КОМАНДА ПРОФЕССИОНАЛОВ', 256, 338);
    x.fillStyle = '#5b6066'; x.font = '24px Arial'; x.fillText('Логистика · Перевозки · Сервис', 256, 382);
    drawUmLogo(x, 256, 444, 42);
  } else if (kind === 'brand_stand') {
    x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, 512, 512);
    x.fillStyle = '#B08D4F'; x.fillRect(0, 0, 512, 92);
    drawUmLogo(x, 76, 46, 28);
    x.fillStyle = '#fff'; x.font = 'bold 34px Arial'; x.fillText('ЮНИВЕРСАЛ МОТОРС', 310, 35);
    x.font = '20px Arial'; x.fillText('ЛОГИСТИКА И ПЕРЕВОЗКИ', 310, 68);
    drawUmLogo(x, 100, 200, 62);
    x.fillStyle = '#23262b'; x.font = 'bold 30px Arial'; x.fillText('НАШИ ПРИНЦИПЫ', 130, 290);
    const cols = ['#2d5d8f', '#3f7a4b', '#e0a12f', '#8b6a45'];
    for (let i = 0; i < 4; i++) { const bh = 70 + i * 26; x.fillStyle = cols[i]; x.fillRect(300 + i * 44, 420 - bh, 28, bh); }
    x.fillStyle = '#5b6066'; x.font = '19px Arial'; x.textAlign = 'left';
    ['ТОЧНОСТЬ', 'СКОРОСТЬ', 'НАДЁЖНОСТЬ', 'СЕРВИС'].forEach((s, i) => { x.fillStyle = cols[i]; x.fillRect(46, 330 + i * 28, 14, 14); x.fillStyle = '#33373c'; x.fillText(s, 72, 338 + i * 28); });
    x.textAlign = 'center';
  } else if (kind === 'interactive') {
    x.fillStyle = '#10161e'; x.fillRect(0, 0, 512, 512);
    x.fillStyle = '#1c2b3a'; x.fillRect(24, 24, 464, 464);
    x.fillStyle = '#fff'; x.font = 'bold 38px Arial'; x.fillText('ПЛАНЁРКА НЕДЕЛИ', 256, 88);
    const cols = ['#4f9ee8', '#58c48a', '#f2c14e', '#e8785c', '#b483e8'];
    [100, 160, 120, 210, 180].forEach((h, i) => { x.fillStyle = cols[i]; x.fillRect(88 + i * 68, 390 - h, 44, h); });
    x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 2; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(70, 390 - i * 55); x.lineTo(442, 390 - i * 55); x.stroke(); }
    drawUmLogo(x, 256, 450, 34);
  } else if (kind === 'screen') {
    x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, 512, 512);
    x.strokeStyle = 'rgba(45,93,143,.25)'; x.lineWidth = 3; x.strokeRect(26, 26, 460, 460);
    drawUmLogo(x, 256, 200, 72);
    x.fillStyle = '#2d5d8f'; x.font = 'bold 42px Arial'; x.fillText('ЮНИВЕРСАЛ МОТОРС', 256, 330);
    x.fillStyle = '#5b6066'; x.font = '28px Arial'; x.fillText('Презентация · Логистика', 256, 386);
  } else if (kind === 'logo_um_square') {
    x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, cw, ch);
    x.strokeStyle = '#B08D4F'; x.lineWidth = 10; x.strokeRect(8, 8, cw - 16, ch - 16);
    drawUmLogo(x, 128, cym, Math.min(88, ch * 0.36));
    x.fillStyle = '#23262b'; x.font = 'bold 46px Arial'; x.fillText('ЮНИВЕРСАЛ', 360, cym - 30);
    x.fillStyle = '#23262b'; x.font = 'bold 46px Arial'; x.fillText('МОТОРС', 360, cym + 24);
    x.fillStyle = '#B08D4F'; x.font = 'bold 24px Arial'; x.fillText('ЛОГИСТИКА · 24/7', 360, cym + 76);
  } else if (kind === 'logo_um_round') {
    x.clearRect(0, 0, cw, ch);
    drawUmLogo(x, cxm, cym, 190);
    x.fillStyle = '#B08D4F'; x.font = 'bold 25px Arial'; x.fillText('UNIVERSAL MOTORS', cxm, cym + 224);
  } else if (kind === 'logo_um_wide') {
    x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, cw, ch);
    x.fillStyle = '#B08D4F'; x.fillRect(0, 0, cw, 20); x.fillRect(0, ch - 20, cw, 20);
    drawUmLogo(x, 110, cym, 78);
    x.fillStyle = '#23262b'; x.font = 'bold 52px Arial'; x.fillText('ЮНИВЕРСАЛ МОТОРС', 445, cym - 26);
    x.fillStyle = '#B08D4F'; x.font = 'bold 34px Arial'; x.fillText('ГРУЗОПЕРЕВОЗКИ · 24/7', 445, cym + 40);
  } else if (kind === 'slogan_um') {
    x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, cw, ch);
    x.fillStyle = '#23262b'; x.font = 'bold 82px Arial'; x.fillText('ДОСТАВЛЯЕМ ТОЧНО В СРОК', cxm, cym - 6);
    x.fillStyle = '#B08D4F'; x.fillRect(160, ch - 38, cw - 320, 10);
  } else if (kind === 'brand_banner') {
    x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, cw, ch);
    x.fillStyle = '#B08D4F'; x.fillRect(0, 0, cw, 170);
    x.fillStyle = '#fff'; x.font = 'bold 43px Arial'; x.fillText('UNIVERSAL', cxm, 62); x.fillText('MOTORS', cxm, 116);
    drawUmLogo(x, cxm, 380, 118);
    x.fillStyle = '#23262b'; x.font = 'bold 48px Arial'; x.fillText('ЮНИВЕРСАЛ', cxm, 590); x.fillText('МОТОРС', cxm, 646);
    x.fillStyle = '#5b6066'; x.font = '30px Arial'; x.fillText('Грузоперевозки по России', cxm, 725);
    x.fillStyle = '#B08D4F'; x.font = 'bold 31px Arial'; x.fillText('ДОСТАВЛЯЕМ ТОЧНО В СРОК', cxm, 840);
    x.strokeStyle = '#B08D4F'; x.lineWidth = 9; x.strokeRect(22, 22, cw - 44, ch - 44);
  } else if (kind === 'brand_folder') {
    x.fillStyle = '#B08D4F'; x.fillRect(0, 0, cw, ch);
    drawUmLogo(x, cxm, 120, 54);
    x.fillStyle = '#fff'; x.font = 'bold 27px Arial'; x.fillText('ЮНИВЕРСАЛ МОТОРС', cxm, 210);
    x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(38, 245, cw - 76, 34);
    x.fillStyle = '#B08D4F'; x.font = 'bold 19px Arial'; x.fillText('ДОКУМЕНТЫ', cxm, 262);
  } else if (kind === 'brand_notebook') {
    x.fillStyle = '#2b2d31'; x.fillRect(0, 0, cw, ch);
    x.fillStyle = '#B08D4F'; x.fillRect(0, 0, 18, ch);
    drawUmLogo(x, cxm + 8, 118, 48);
    x.fillStyle = '#f2efe7'; x.font = 'bold 26px Arial'; x.fillText('ЮНИВЕРСАЛ', cxm + 8, 205);
    x.fillStyle = '#aeb3b8'; x.font = '18px Arial'; x.fillText('рабочий блокнот', cxm + 8, 240);
  } else if (kind === 'brand_calendar') {
    x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, cw, ch);
    x.fillStyle = '#B08D4F'; x.fillRect(0, 0, cw, 92);
    drawUmLogo(x, 58, 46, 30);
    x.fillStyle = '#fff'; x.font = 'bold 27px Arial'; x.fillText('ЮНИВЕРСАЛ МОТОРС', 190, 46);
    x.strokeStyle = '#c9c3b8'; x.lineWidth = 3;
    for (let r = 0; r < 4; r++) for (let c2 = 0; c2 < 5; c2++) x.strokeRect(36 + c2 * 50, 140 + r * 54, 42, 44);
  } else if (kind === 'brand_doormat') {
    x.fillStyle = '#26282c'; x.fillRect(0, 0, cw, ch);
    x.strokeStyle = '#B08D4F'; x.lineWidth = 10; x.strokeRect(14, 14, cw - 28, ch - 28);
    drawUmLogo(x, 92, cym, 62);
    x.fillStyle = '#f7f4ee'; x.font = 'bold 48px Arial'; x.fillText('UNIVERSAL', 330, cym - 24);
    x.fillStyle = '#B08D4F'; x.font = 'bold 42px Arial'; x.fillText('MOTORS', 330, cym + 36);
  } else if (kind === 'logo_um_flag') {
    x.fillStyle = '#B08D4F'; x.fillRect(0, 0, cw, ch);
    drawUmLogo(x, cxm, cym, 60);
  } else if (kind === 'brand_box_logo') {
    x.fillStyle = '#B08D4F'; x.fillRect(0, 0, cw, ch);
    x.strokeStyle = '#fff'; x.lineWidth = 9; x.strokeRect(20, 20, cw - 40, ch - 40);
    drawUmLogo(x, cxm, cym - 38, 74);
    x.fillStyle = '#fff'; x.font = 'bold 45px Arial'; x.fillText('ЮНИВЕРСАЛ МОТОРС', cxm, cym + 92);
    x.font = '25px Arial'; x.fillText('ЛОГИСТИКА · 24/7', cxm, cym + 140);
  } else if (kind === 'brand_mug_logo') {
    x.fillStyle = '#f7f4ee'; x.fillRect(0, 0, cw, ch);
    drawUmLogo(x, cxm - 118, cym, 58);
    x.fillStyle = '#23262b'; x.font = 'bold 44px Arial'; x.fillText('ЮНИВЕРСАЛ', cxm + 40, cym - 24);
    x.fillStyle = '#B08D4F'; x.font = 'bold 42px Arial'; x.fillText('МОТОРС', cxm + 40, cym + 30);
  } else {
    x.fillStyle = '#f2efe7'; x.fillRect(0, 0, 512, 512);
    drawUmLogo(x, 256, 256, 110);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  signTexCache.set(kind, tex);
  return tex;
}


/* ---------- новые предметы: переговорная, быт, архив, кухня, санузел ---------- */
function buildExtra(g, kind, main, darkWood, metal, white, dark) {
  main = woodify(main); darkWood = woodify(darkWood); metal = metalify(metal);
  const chrome = mat('#c3c7cb', 0.26, 0.85);
  const steel = mat('#aeb3b8', 0.38, 0.72);
  const blackM = mat('#17191c', 0.45, 0.25);
  const paper = mat('#f4f2eb', 0.92);
  const glass = glassMaterial(0.26, '#c3e0e8');
  const bx = (w, h, d, m, x, y, z) => addBox(g, w, h, d, m, x, y, z);
  const cy = (rt, rb, h, m, x, y, z, seg = 20) => addCyl(g, rt, rb, h, m, x, y, z, seg);
  const sp = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => addSphere(g, r, m, x, y, z, sx, sy, sz);
  const tb = (x1, y1, z1, x2, y2, z2, r, m, seg = 10) => addTube(g, x1, y1, z1, x2, y2, z2, r, m, seg);
  const texPlane = (texKind, w, h, x, y, z, rotY = 0, emissive = 0.15) => {
    const m = new THREE.MeshStandardMaterial({ map: makeSignTexture(texKind), roughness: 0.42, metalness: 0.02 });
    if (emissive) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = emissive; }
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    p.position.set(x, y, z); p.rotation.y = rotY; p.castShadow = false; g.add(p); return p;
  };

  if (kind === 'table_conf_oval') {
    const L = 2.6, W = 1.2, topY = 0.76;
    const top = cy(1, 1, 0.07, main, 0, topY, 0, 56); top.scale.set(L / 2, 1, W / 2);
    const edge = cy(1, 1, 0.028, darkWood, 0, topY - 0.048, 0, 56); edge.scale.set(L / 2 - 0.04, 1, W / 2 - 0.04);
    [-0.75, 0.75].forEach(x => {
      bx(0.62, 0.055, 0.56, darkWood, x, 0.028, 0);
      cy(0.10, 0.13, 0.62, steel, x, 0.33, 0, 22);
      bx(0.5, 0.05, 0.46, darkWood, x, 0.65, 0);
    });
    bx(1.5, 0.08, 0.16, darkWood, 0, 0.64, 0);
    [-0.3, 0.3].forEach(x => bx(0.18, 0.015, 0.1, blackM, x, topY + 0.038, 0));
    bx(0.35, 0.04, 0.25, blackM, 0, topY - 0.14, 0);
  } else if (kind === 'table_conf_long') {
    const L = 3.0, W = 1.1, topY = 0.76;
    bx(L, 0.07, W, main, 0, topY, 0);
    bx(L - 0.08, 0.028, W - 0.08, darkWood, 0, topY - 0.048, 0);
    [-0.95, 0.95].forEach(x => {
      bx(0.72, 0.055, 0.62, darkWood, x, 0.028, 0);
      bx(0.16, 0.6, 0.5, steel, x, 0.33, 0);
      bx(0.62, 0.05, 0.56, darkWood, x, 0.65, 0);
    });
    bx(1.85, 0.07, 0.14, darkWood, 0, 0.63, 0);
    bx(0.9, 0.34, 0.04, mat(main.color.getStyle(), 0.78), 0, 0.58, 0.2);
    [-0.55, 0, 0.55].forEach(x => bx(0.22, 0.015, 0.11, blackM, x, topY + 0.038, 0));
    [-0.95, 0.95].forEach(x => { bx(0.1, 0.012, 0.3, blackM, x, topY + 0.036, 0); });
  } else if (kind === 'table_coffee_glass') {
    const W = 0.95, L = 0.55;
    const top = bx(W, 0.014, L, glass, 0, 0.43, 0); top.castShadow = false;
    const shelf = bx(W - 0.08, 0.012, L - 0.08, glass, 0, 0.15, 0); shelf.castShadow = false;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      bx(0.035, 0.42, 0.035, chrome, sx * (W / 2 - 0.035), 0.215, sz * (L / 2 - 0.035));
      bx(0.04, 0.025, 0.04, blackM, sx * (W / 2 - 0.035), 0.012, sz * (L / 2 - 0.035));
    });
    bx(W, 0.035, 0.025, chrome, 0, 0.408, L / 2 - 0.03);
    bx(W, 0.035, 0.025, chrome, 0, 0.408, -L / 2 + 0.03);
    bx(0.025, 0.035, L, chrome, W / 2 - 0.03, 0.408, 0);
    bx(0.025, 0.035, L, chrome, -W / 2 + 0.03, 0.408, 0);
    bx(0.3, 0.028, 0.22, blackM, 0.1, 0.46, 0.02);
  } else if (kind === 'chair_conf') {
    const pad = mat(main.color.getStyle(), 0.82);
    bx(0.46, 0.075, 0.44, main, 0, 0.47, 0);
    const back = bx(0.44, 0.42, 0.07, main, 0, 0.79, -0.2); back.rotation.x = -0.12;
    bx(0.38, 0.3, 0.035, pad, 0, 0.81, -0.155).rotation.x = -0.12;
    [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].forEach(([x, z]) => bx(0.035, 0.45, 0.035, steel, x, 0.225, z));
    [-1, 1].forEach(s => {
      bx(0.035, 0.035, 0.34, darkWood, s * 0.25, 0.65, -0.02);
      bx(0.035, 0.2, 0.035, darkWood, s * 0.25, 0.56, 0.13);
      bx(0.06, 0.03, 0.36, darkWood, s * 0.25, 0.675, -0.02);
    });
  } else if (kind === 'reception_desk') {
    const W = 1.8, L = 0.72, H = 1.05;
    bx(W - 0.06, 0.86, L - 0.1, main, 0, 0.43 + 0.02, 0.0);
    bx(W - 0.12, 0.1, L - 0.12, blackM, 0, 0.05, 0);
    bx(W, 0.055, L, darkWood, 0, 0.94, 0);
    const topGlass = bx(W - 0.1, 0.012, L - 0.12, glass, 0, 0.975, 0); topGlass.castShadow = false;
    // фасад с брендированием
    bx(W - 0.1, 0.66, 0.035, mat('#f0ece3', 0.72), 0, 0.46, L / 2 - 0.02);
    bx(0.035, 0.66, 0.04, mat('#B08D4F', 0.55), 0, 0.46, L / 2 - 0.015);
    texPlane('brand_plate', 0.9, 0.3, 0, 0.55, L / 2 + 0.004);
    // тумба за стойкой
    bx(0.62, 0.72, 0.42, darkWood, -0.45, 0.38, -0.12);
    [-0.65, -0.25].forEach(x => { bx(0.36, 0.02, 0.015, steel, x, 0.48, 0.095); });
    // боковые стёкла / стойки
    [-1, 1].forEach(s => bx(0.045, 1.0, L - 0.04, darkWood, s * (W / 2 - 0.04), 0.5, 0));
    bx(0.45, 0.035, 0.34, darkWood, 0.52, 1.02, 0.02);
    bx(0.05, 0.08, 0.05, blackM, 0.52, 1.07, 0.02);
  } else if (kind === 'tribune') {
    bx(0.58, 0.06, 0.5, darkWood, 0, 0.03, 0);
    bx(0.34, 0.78, 0.3, main, 0, 0.47, -0.03);
    bx(0.44, 0.52, 0.035, mat(main.color.getStyle(), 0.78), 0, 0.5, 0.14);
    bx(0.52, 0.06, 0.44, darkWood, 0, 0.93, 0.02);
    bx(0.62, 0.045, 0.5, main, 0, 1.0, 0.04).rotation.x = -0.24;
    bx(0.62, 0.04, 0.045, darkWood, 0, 1.09, -0.18);
    bx(0.3, 0.16, 0.02, mat('#f4f1e9', 0.75), 0, 0.62, 0.162);
    texPlane('brand_plate', 0.26, 0.12, 0, 0.62, 0.174);
    texPlane('poster_logo', 0.36, 0.42, 0, 1.13, 0.27).rotation.x = -0.55;
    tb(0.17, 1.04, -0.05, 0.26, 1.28, 0.06, 0.012, blackM);
    sp(0.028, blackM, 0.27, 1.3, 0.065);
    bx(0.1, 0.04, 0.1, blackM, 0.12, 1.05, -0.02);
  } else if (kind === 'screen_office') {
    const W = 1.2, H = 1.75;
    bx(W, 0.045, 0.06, steel, 0, 0.06, 0);
    [-1, 1].forEach(s => {
      bx(0.045, H, 0.06, darkWood, s * (W / 2 - 0.03), H / 2, 0);
      bx(0.06, 0.04, 0.42, darkWood, s * (W / 2 - 0.03), 0.045, 0);
      sp(0.04, blackM, s * (W / 2 - 0.03), 0.04, 0.18);
    });
    bx(W - 0.1, H - 0.16, 0.045, mat(main.color.getStyle(), 0.86), 0, H / 2 + 0.02, 0);
    bx(W - 0.1, 0.03, 0.06, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.12).getStyle(), 0.86), 0, H / 2 + 0.02, 0);
    for (let i = 1; i < 3; i++) bx(0.02, H - 0.2, 0.055, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, -0.08).getStyle(), 0.86), -W / 2 + W * i / 3, H / 2, 0);
    bx(W, 0.045, 0.08, darkWood, 0, H, 0);
  } else if (kind === 'file_cabinet4') {
    const W = 0.47, L = 0.55, H = 1.35;
    bx(W, H - 0.08, L, main, 0, 0.08 + (H - 0.08) / 2, 0);
    for (let i = 0; i < 4; i++) {
      const y = 0.2 + i * 0.29;
      bx(W - 0.05, 0.255, 0.025, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.06).getStyle(), 0.55, 0.45), 0, y, L / 2 + 0.013);
      bx(0.16, 0.022, 0.025, chrome, 0, y + 0.07, L / 2 + 0.035);
      bx(0.09, 0.045, 0.01, paper, 0, y - 0.02, L / 2 + 0.03);
    }
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => sp(0.028, blackM, sx * (W / 2 - 0.06), 0.028, sz * (L / 2 - 0.06)));
  } else if (kind === 'doc_cabinet') {
    const W = 1.0, L = 0.45, H = 2.0;
    bx(W, H, L, main, 0, H / 2, 0);
    bx(W + 0.04, 0.06, L + 0.04, darkWood, 0, H + 0.03, 0);
    bx(W + 0.03, 0.08, L + 0.03, darkWood, 0, 0.04, 0);
    // нижние закрытые дверцы
    [-1, 1].forEach(s => {
      bx(W / 2 - 0.035, 0.78, 0.025, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.05).getStyle(), 0.72), s * (W / 4 - 0.012), 0.5, L / 2 + 0.013);
      bx(0.02, 0.14, 0.03, chrome, s * 0.04, 0.56, L / 2 + 0.035);
    });
    // верхние застеклённые дверцы и полки с папками
    [-1, 1].forEach(s => {
      bx(W / 2 - 0.035, 1.0, 0.03, main, s * (W / 4 - 0.012), 1.45, L / 2 - 0.005);
      const gsp = bx(W / 2 - 0.02, 0.95, 0.012, glass, s * (W / 4 - 0.012), 1.45, L / 2 + 0.016); gsp.castShadow = false;
      bx(0.02, 0.14, 0.03, chrome, s * 0.04, 1.45, L / 2 + 0.04);
    });
    [1.02, 1.45, 1.88].forEach(y => bx(W - 0.1, 0.025, L - 0.08, mat(main.color.getStyle(), 0.75), 0, y, 0));
    [0, 1, 2].forEach(i => {
      const y = [0.94, 1.37, 1.8][i];
      ['#8b3f3f', '#3f5f7f', '#3f6b4d', '#8b6b46'].forEach((c, j) => bx(W / 4 - 0.05, 0.26, 0.22, mat(c, 0.78), -W / 2 + 0.13 + j * (W / 4 - 0.02), y + 0.14, 0.02));
    });
  } else if (kind === 'archive_shelf') {
    const W = 1.2, L = 0.45, H = 2.1;
    [-1, 1].forEach(s => {
      bx(0.045, H, 0.045, steel, s * (W / 2 - 0.025), H / 2, -L / 2 + 0.03);
      bx(0.045, H, 0.045, steel, s * (W / 2 - 0.025), H / 2, L / 2 - 0.03);
    });
    [0.06, 0.52, 0.98, 1.44, 1.9, H].forEach(y => bx(W, 0.035, L, mat('#c9ccd0', 0.5, 0.45), 0, y, 0));
    [0, 1, 2, 3].forEach(si => {
      const y = [0.1, 0.56, 1.02, 1.48][si];
      for (let j = 0; j < 4; j++) {
        const cols = ['#c2a579', '#b68f63', '#d0b691', '#a87f56'];
        bx(0.25, 0.33, 0.32, mat(cols[(si + j) % cols.length], 0.86), -W / 2 + 0.16 + j * 0.29, y + 0.165, 0.02);
        bx(0.11, 0.07, 0.008, paper, -W / 2 + 0.16 + j * 0.29, y + 0.19, 0.185);
      }
    });
  } else if (kind === 'doc_trays') {
    for (let i = 0; i < 3; i++) {
      const y = 0.02 + i * 0.075;
      bx(0.32, 0.017, 0.24, dark, 0, y, 0);
      bx(0.32, 0.045, 0.014, dark, 0, y + 0.025, 0.113);
      bx(0.014, 0.045, 0.24, dark, -0.153, y + 0.025, 0);
      bx(0.014, 0.045, 0.24, dark, 0.153, y + 0.025, 0);
      bx(0.26, 0.012, 0.19, paper, 0.01 * (i % 2), y + 0.016, 0);
      bx(0.28, 0.035, 0.014, dark, 0, y + 0.025, -0.113);
    }
    bx(0.32, 0.02, 0.24, dark, 0, 0.25, 0);
  } else if (kind === 'folders') {
    const cols = [main.color.getStyle(), '#3f5f7f', '#3f6b4d', '#8b6b46'];
    for (let i = 0; i < 5; i++) {
      const x = -0.16 + i * 0.078;
      bx(0.065, 0.30, 0.24, mat(cols[i % cols.length], 0.76), x, 0.15, 0);
      bx(0.045, 0.07, 0.006, paper, x, 0.25, 0.124);
      bx(0.015, 0.3, 0.24, mat('#e8e5de', 0.85), x + 0.032, 0.15, 0);
    }
  } else if (kind === 'archive_box') {
    const cardM = cardboxify(mat(main.color.getStyle(), 0.92));
    for (let i = 0; i < 2; i++) {
      const y = 0.155 + i * 0.32;
      bx(0.46, 0.3, 0.34, cardM, 0, y, 0);
      bx(0.475, 0.035, 0.355, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.05).getStyle(), 0.86), 0, y + 0.15, 0);
      bx(0.07, 0.3, 0.345, mat('#d9c9a9', 0.88), 0, y, 0);
      bx(0.16, 0.09, 0.008, paper, 0.05, y + 0.02, 0.173);
      bx(0.12, 0.032, 0.012, blackM, 0, y + 0.09, -0.174);
    }
  } else if (kind === 'safe') {
    const W = 0.45, L = 0.42, H = 0.62;
    bx(W, H - 0.05, L, main, 0, 0.03 + (H - 0.05) / 2, 0);
    bx(W - 0.06, H - 0.13, 0.035, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.08).getStyle(), 0.45, 0.5), 0, 0.05 + (H - 0.1) / 2, L / 2 + 0.02);
    bx(0.035, 0.07, 0.03, steel, W / 2 - 0.11, 0.4, L / 2 + 0.06);
    cy(0.028, 0.028, 0.12, chrome, W / 2 - 0.11, 0.4, L / 2 + 0.07, 14).rotation.x = Math.PI / 2;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) bx(0.028, 0.02, 0.01, c === 2 ? mat('#3b9a62', 0.6) : mat('#22252a', 0.6), -0.08 + c * 0.035, 0.24 + r * 0.035, L / 2 + 0.043);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cy(0.03, 0.03, 0.04, blackM, sx * (W / 2 - 0.07), 0.02, sz * (L / 2 - 0.07), 12));
    bx(0.08, 0.12, 0.012, chrome, W / 2 - 0.035, H - 0.13, L / 2 + 0.03);
    bx(0.08, 0.12, 0.012, chrome, W / 2 - 0.035, H - 0.28, L / 2 + 0.03);
  } else if (kind === 'proj_office') {
    bx(0.30, 0.075, 0.23, main, 0, 0.06, 0);
    bx(0.27, 0.012, 0.21, dark, 0, 0.102, 0);
    bx(0.29, 0.075, 0.015, blackM, 0, 0.06, 0.121);
    const lens = cy(0.044, 0.052, 0.055, blackM, 0.075, 0.065, 0.145, 20); lens.rotation.x = Math.PI / 2;
    cy(0.032, 0.032, 0.006, mat('#243b55', 0.2, 0.5), 0.075, 0.065, 0.175, 18).rotation.x = Math.PI / 2;
    [[-0.11, -0.085], [0.11, -0.085], [-0.11, 0.085], [0.11, 0.085]].forEach(([x, z]) => bx(0.03, 0.022, 0.03, blackM, x, 0.011, z));
    for (let i = 0; i < 5; i++) bx(0.012, 0.004, 0.07, blackM, -0.08 + i * 0.018, 0.083, -0.06);
    const led = sp(0.008, mat('#45d67f', 0.4), 0.115, 0.108, 0.06); led.castShadow = false;
  } else if (kind === 'speaker_conf') {
    cy(0.15, 0.16, 0.022, dark, 0, 0.012, 0, 28);
    cy(0.135, 0.135, 0.008, mat('#3d4249', 0.5, 0.25), 0, 0.027, 0, 28);
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + Math.PI / 2; bx(0.05, 0.015, 0.09, blackM, Math.cos(a) * 0.075, 0.032, Math.sin(a) * 0.075).rotation.y = -a + Math.PI / 2; sp(0.018, blackM, Math.cos(a) * 0.125, 0.032, Math.sin(a) * 0.125); }
    sp(0.015, mat('#3bb7ff', 0.4), 0, 0.045, 0);
    sp(0.007, mat('#45d67f', 0.4), 0.075, 0.045, 0.06);
  } else if (kind === 'water_cooler') {
    bx(0.32, 0.96, 0.32, mat('#f0f2f3', 0.45, 0.05), 0, 0.52, 0);
    bx(0.33, 0.035, 0.33, mat('#3d4248', 0.4, 0.4), 0, 1.02, 0);
    bx(0.28, 0.08, 0.02, mat('#dfe2e4', 0.4, 0.15), 0, 0.58, 0.17);
    [-0.065, 0.065].forEach((x, i) => { cy(0.022, 0.022, 0.08, mat(i ? '#d43d45' : '#2d70c7', 0.5), x, 0.78, 0.19, 12).rotation.x = Math.PI / 2; bx(0.08, 0.018, 0.09, mat(i ? '#d43d45' : '#2d70c7', 0.5), x, 0.82, 0.245); });
    bx(0.28, 0.025, 0.12, mat('#4a4f54', 0.5, 0.2), 0, 0.61, 0.19);
    const bottle = cy(0.135, 0.14, 0.42, new THREE.MeshStandardMaterial({ color: new THREE.Color('#8fc4e8'), roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.55 }), 0, 1.25, 0, 24); bottle.castShadow = false;
    sp(0.135, glassMaterial(0.5, '#8fc4e8'), 0, 1.46, 0, 1, 0.35, 1);
    cy(0.055, 0.07, 0.09, mat('#bfdcef', 0.3), 0, 1.045, 0, 18);
    sp(0.018, mat('#45d67f', 0.4), -0.1, 0.5, 0.165);
    sp(0.018, mat('#e6a531', 0.4), 0.1, 0.5, 0.165);
    bx(0.34, 0.035, 0.34, blackM, 0, 0.02, 0);
  } else if (kind === 'coffee_machine') {
    bx(0.24, 0.34, 0.28, main, 0, 0.17, 0);
    bx(0.26, 0.035, 0.3, mat('#2f3339', 0.5, 0.35), 0, 0.355, 0);
    bx(0.22, 0.16, 0.025, mat('#22262b', 0.45), 0, 0.19, 0.15);
    bx(0.18, 0.018, 0.12, mat('#9ca1a6', 0.35, 0.65), 0, 0.045, 0.17);
    for (let i = 0; i < 5; i++) bx(0.15, 0.006, 0.012, blackM, 0, 0.055 + i * 0.018, 0.225);
    cy(0.026, 0.026, 0.03, chrome, -0.045, 0.28, 0.15, 14).rotation.x = Math.PI / 2;
    cy(0.022, 0.022, 0.03, chrome, 0.045, 0.28, 0.15, 14).rotation.x = Math.PI / 2;
    const cup = cy(0.035, 0.028, 0.075, paper, 0, 0.1, 0.19, 16); cup.castShadow = false;
    [[-0.075, 0.3], [-0.04, 0.3], [-0.005, 0.3], [0.03, 0.3]].forEach(([x, y]) => sp(0.012, chrome, x, y, 0.155));
    sp(0.009, mat('#45d67f', 0.4), 0.095, 0.3, 0.155);
    const hopper = cy(0.06, 0.07, 0.11, glassMaterial(0.35, '#8b6a4d'), 0, 0.42, -0.06, 20); hopper.castShadow = false;
  } else if (kind === 'kettle') {
    cy(0.10, 0.105, 0.016, blackM, 0, 0.008, 0, 26);
    cy(0.082, 0.10, 0.2, main, 0, 0.115, 0, 26);
    cy(0.072, 0.082, 0.025, mat('#2e3237', 0.5), 0, 0.228, 0, 24);
    sp(0.03, blackM, 0, 0.25, 0);
    bx(0.03, 0.14, 0.045, blackM, 0.125, 0.11, 0).rotation.z = -0.25;
    tb(0.115, 0.19, 0, 0.13, 0.12, 0, 0.014, blackM, 10);
    tb(0.075, 0.15, 0, 0.16, 0.19, 0.02, 0.025, main, 10);
    bx(0.006, 0.12, 0.012, mat('#9fd7f0', 0.3), 0.083, 0.11, 0.02);
    sp(0.01, mat('#e6a531', 0.5), 0, 0.035, 0.11);
  } else if (kind === 'microwave') {
    bx(0.5, 0.3, 0.34, main, 0, 0.16, 0);
    bx(0.34, 0.23, 0.025, mat('#202327', 0.25, 0.2), -0.065, 0.16, 0.165);
    bx(0.34, 0.02, 0.035, mat('#3d4248', 0.4, 0.5), -0.065, 0.16, 0.18);
    bx(0.025, 0.22, 0.035, chrome, -0.24, 0.16, 0.18);
    bx(0.12, 0.24, 0.015, mat('#2a2d32', 0.5), 0.19, 0.16, 0.172);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) bx(0.035, 0.022, 0.008, mat(r === 0 && c === 0 ? '#3bb7ff' : '#555b62', 0.4), 0.16 + c * 0.055, 0.25 - r * 0.04, 0.182);
    [[-0.2, -0.12], [0.2, -0.12], [-0.2, 0.12], [0.2, 0.12]].forEach(([x, z]) => sp(0.02, blackM, x, 0.012, z));
  } else if (kind === 'fridge_mini') {
    const W = 0.48, L = 0.46, H = 0.85;
    bx(W, H, L, main, 0, H / 2 + 0.02, 0);
    bx(W - 0.05, H - 0.1, 0.03, mat('#262c31', 0.25, 0.35), 0, H / 2 + 0.02, L / 2 + 0.014);
    const gl = bx(W - 0.09, H - 0.16, 0.012, glassMaterial(0.22, '#b9d7e2'), 0, H / 2 + 0.02, L / 2 + 0.034); gl.castShadow = false;
    [0.25, 0.46, 0.67].forEach(y => bx(W - 0.12, 0.012, 0.025, chrome, 0, y, L / 2 + 0.025));
    for (let i = 0; i < 4; i++) bx(0.055, 0.12, 0.08, mat(['#b33a3a', '#2f6fac', '#c9a45b', '#3e6b4a'][i], 0.55), -0.15 + i * 0.1, 0.33, L / 2 + 0.01);
    bx(0.025, 0.3, 0.035, chrome, W / 2 - 0.075, 0.53, L / 2 + 0.06);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cy(0.025, 0.025, 0.03, blackM, sx * (W / 2 - 0.06), 0.015, sz * (L / 2 - 0.06), 12));
  } else if (kind === 'laptop') {
    bx(0.34, 0.018, 0.24, main, 0, 0.01, 0);
    bx(0.29, 0.004, 0.13, mat('#26292e', 0.6), 0, 0.021, -0.03);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) bx(0.025, 0.002, 0.018, mat('#4a4f56', 0.7), -0.12 + c * 0.03, 0.024, -0.08 + r * 0.028);
    bx(0.085, 0.003, 0.05, mat('#5d6268', 0.55), 0, 0.021, 0.075);
    bx(0.34, 0.012, 0.012, blackM, 0, 0.026, -0.118);
    const scr = bx(0.34, 0.22, 0.012, main, 0, 0.12, -0.115); scr.rotation.x = -0.22;
    const plane = texPlane('interactive', 0.31, 0.19, 0, 0.121, -0.105, 0, 0.45); plane.rotation.x = -0.22;
    sp(0.004, mat('#45d67f', 0.4), 0.145, 0.023, -0.1);
  } else if (kind === 'scanner') {
    bx(0.42, 0.07, 0.29, main, 0, 0.05, 0);
    bx(0.42, 0.018, 0.29, mat('#22262b', 0.35, 0.2), 0, 0.094, 0);
    bx(0.38, 0.07, 0.09, mat('#c4c8cc', 0.42, 0.5), 0, 0.13, -0.085);
    bx(0.34, 0.012, 0.05, mat('#2a2e33', 0.5), 0, 0.168, -0.085);
    bx(0.09, 0.03, 0.012, mat('#2c3035', 0.4), 0.14, 0.04, 0.15);
    sp(0.008, mat('#45d67f', 0.4), 0.175, 0.06, 0.15);
    texPlane('screen', 0.08, 0.055, 0.15, 0.058, 0.152).rotation.x = -0.4;
    bx(0.28, 0.008, 0.07, paper, 0, 0.045, 0.185);
  } else if (kind === 'phone_office') {
    bx(0.2, 0.045, 0.16, main, 0, 0.025, 0);
    const base = bx(0.19, 0.02, 0.15, mat('#3b3f45', 0.55), 0, 0.058, 0).rotation.x = 0.08;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) bx(0.028, 0.008, 0.02, mat('#b9bdc1', 0.5), -0.045 + c * 0.038, 0.072, 0.02 + r * 0.027);
    bx(0.075, 0.04, 0.008, mat('#2f4b4b', 0.35), -0.045, 0.085, -0.045);
    const hs = bx(0.075, 0.05, 0.19, mat('#1f2226', 0.55), 0.125, 0.075, 0);
    bx(0.095, 0.02, 0.055, mat('#1f2226', 0.55), 0.125, 0.105, 0);
    tb(0.12, 0.04, -0.09, 0.11, 0.02, -0.14, 0.006, blackM, 8);
    sp(0.007, mat('#45d67f', 0.4), -0.075, 0.065, 0.065);
  } else if (kind === 'speaker_bt') {
    cy(0.075, 0.08, 0.17, main, 0, 0.085, 0, 28);
    cy(0.062, 0.062, 0.14, mat('#3b3f44', 0.85), 0, 0.085, 0, 26);
    for (let i = 0; i < 6; i++) cy(0.066, 0.066, 0.006, mat('#22252a', 0.8), 0, 0.04 + i * 0.026, 0, 24);
    cy(0.045, 0.045, 0.014, mat('#2b2f34', 0.45, 0.3), 0, 0.178, 0, 20);
    sp(0.01, mat('#3bb7ff', 0.4), 0.025, 0.18, 0);
    sp(0.008, mat('#45d67f', 0.4), -0.025, 0.18, 0);
  } else if (kind === 'trash_bin') {
    cy(0.16, 0.13, 0.37, main, 0, 0.185, 0, 26);
    cy(0.155, 0.155, 0.014, mat('#3a3d41', 0.5), 0, 0.372, 0, 26);
    cy(0.145, 0.145, 0.012, mat('#1d1f22', 0.85), 0, 0.378, 0, 26);
    tb(0, 0.36, 0.04, 0, 0.375, 0.04, 0.018, mat('#3a3d41', 0.5), 10);
    bx(0.12, 0.045, 0.02, mat('#3a3d41', 0.45, 0.35), 0, 0.045, 0.145);
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; bx(0.14, 0.4, 0.02, mat('#4b4f53', 0.5, 0.2), Math.cos(a) * 0.14, 0.2, Math.sin(a) * 0.14).rotation.y = -a + Math.PI / 2; }
  } else if (kind === 'fire_extinguisher') {
    cy(0.075, 0.08, 0.4, main, 0, 0.22, 0, 24);
    cy(0.081, 0.081, 0.022, mat('#8f1f1f', 0.5), 0, 0.42, 0, 24);
    cy(0.026, 0.03, 0.09, blackM, 0, 0.475, 0, 14);
    bx(0.13, 0.025, 0.035, blackM, 0.04, 0.5, 0);
    bx(0.11, 0.018, 0.03, main, -0.02, 0.5, 0).rotation.z = 0.2;
    tb(0.035, 0.48, 0, 0.085, 0.35, 0.04, 0.012, blackM, 10);
    tb(0.085, 0.35, 0.04, 0.085, 0.13, 0.04, 0.014, blackM, 10);
    const nozzle = cy(0.02, 0.032, 0.09, blackM, 0.085, 0.09, 0.04, 12);
    cy(0.019, 0.019, 0.01, mat('#f0ede6', 0.5), 0, 0.36, 0.075, 16).rotation.x = Math.PI / 2;
    bx(0.10, 0.15, 0.006, paper, 0, 0.25, 0.079);
    bx(0.11, 0.01, 0.075, blackM, 0, 0.012, 0);
  } else if (kind === 'coat_rack') {
    cy(0.03, 0.035, 1.72, main, 0, 0.88, 0, 16);
    [-1, 1].forEach(s => { bx(0.36, 0.035, 0.045, darkWood, 0, 0.045, s * 0.07).rotation.y = 0; bx(0.045, 0.035, 0.36, darkWood, s * 0.07, 0.045, 0); });
    cy(0.035, 0.045, 0.025, darkWood, 0, 0.01, 0, 18);
    [1.58, 1.72].forEach((y, ri) => {
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + (ri ? Math.PI / 4 : 0);
        const dx = Math.cos(a), dz = Math.sin(a);
        tb(dx * 0.02, y, dz * 0.02, dx * 0.17, y + 0.04, dz * 0.17, 0.014, darkWood, 8);
        sp(0.026, darkWood, dx * 0.18, y + 0.05, dz * 0.18);
      }
    });
    sp(0.045, darkWood, 0, 1.76, 0);
  } else if (kind === 'umbrella_stand') {
    cy(0.145, 0.13, 0.48, main, 0, 0.24, 0, 24);
    cy(0.148, 0.148, 0.018, steel, 0, 0.48, 0, 24);
    cy(0.132, 0.132, 0.012, mat('#22252a', 0.85), 0, 0.474, 0, 24);
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.4, x = Math.cos(a) * 0.06, z = Math.sin(a) * 0.06;
      const ax = Math.cos(a) * 0.045, az = Math.sin(a) * 0.045;
      const stick = tb(x, 0.14, z, x + ax, 0.82, z + az, 0.014, mat(['#27303b', '#3c3f44', '#6d3d3d'][i], 0.6), 10);
      sp(0.028, mat('#2a2d32', 0.5), x - ax * 0.4, 0.86, z - az * 0.4, 1, 1.4, 1);
      tb(x + ax, 0.84, z + az, x + ax * 1.3 + Math.sin(a) * 0.1, 0.82, z + az * 1.3 + Math.cos(a) * 0.1, 0.012, blackM, 8);
    }
  } else if (kind === 'kitchen_set') {
    const W = 2.4, L = 0.6, topY = 0.86;
    const cabM = main;
    bx(W, 0.09, L - 0.04, blackM, 0, 0.045, -0.01);
    bx(W, 0.72, L - 0.03, cabM, 0, 0.45, 0);
    const counter = bx(W + 0.04, 0.045, L + 0.03, mat('#3c4045', 0.35, 0.25), 0, topY, 0.015);
    // фасады и ручки
    for (let i = 0; i < 4; i++) {
      const x = -0.9 + i * 0.6;
      bx(0.56, 0.68, 0.025, mat(new THREE.Color(cabM.color.getStyle()).offsetHSL(0, 0, i % 2 ? 0.04 : -0.03).getStyle(), 0.62), x, 0.45, L / 2 - 0.002);
      bx(0.24, 0.02, 0.03, chrome, x, 0.74, L / 2 + 0.02);
      bx(0.02, 0.12, 0.025, steel, x + 0.235, 0.55, L / 2 + 0.02);
    }
    // мойка
    bx(0.56, 0.016, 0.42, steel, 0.62, topY + 0.032, 0.02);
    bx(0.47, 0.014, 0.33, mat('#8d949a', 0.32, 0.65), 0.62, topY + 0.041, 0.02);
    bx(0.42, 0.012, 0.28, mat('#7d848a', 0.35, 0.55), 0.62, topY + 0.035, 0.02);
    tb(0.62, topY + 0.04, -0.2, 0.62, topY + 0.34, -0.2, 0.018, chrome, 12);
    const fc = new THREE.CatmullRomCurve3([new THREE.Vector3(0.62, topY + 0.32, -0.2), new THREE.Vector3(0.62, topY + 0.43, -0.14), new THREE.Vector3(0.62, topY + 0.43, 0.0), new THREE.Vector3(0.62, topY + 0.35, 0.04)]);
    const fmt = new THREE.Mesh(new THREE.TubeGeometry(fc, 20, 0.016, 8, false), chrome); fmt.castShadow = true; g.add(fmt);
    bx(0.03, 0.05, 0.12, chrome, 0.66, topY + 0.06, -0.2);
    bx(0.1, 0.09, 0.09, mat('#d9dde0', 0.5), 0.5, topY + 0.06, 0.02);
    // варочная панель
    bx(0.62, 0.012, 0.4, blackM, -0.62, topY + 0.032, 0.02);
    [[-0.78, -0.06], [-0.46, -0.06], [-0.78, 0.1], [-0.46, 0.1]].forEach(([x, z], i) => { const ring = new THREE.Mesh(new THREE.TorusGeometry(i === 3 ? 0.075 : 0.09, 0.01, 6, 20), mat('#4a4e54', 0.5, 0.3)); ring.rotation.x = Math.PI / 2; ring.position.set(x, topY + 0.041, z); g.add(ring); });
    // фартук у стены
    bx(W, 0.44, 0.025, mat('#d6d1c7', 0.55), 0, topY + 0.26, -L / 2 + 0.01);
    bx(0.28, 0.12, 0.012, mat('#b3b8bc', 0.4, 0.5), 0.62, topY + 0.1, -L / 2 + 0.03);
  } else if (kind === 'dining_table') {
    const W = 1.4, L = 0.85;
    bx(W, 0.05, L, main, 0, 0.75, 0);
    bx(W - 0.08, 0.02, L - 0.08, darkWood, 0, 0.72, 0);
    bx(W - 0.18, 0.08, 0.04, darkWood, 0, 0.67, L / 2 - 0.09);
    bx(W - 0.18, 0.08, 0.04, darkWood, 0, 0.67, -L / 2 + 0.09);
    bx(0.04, 0.08, L - 0.18, darkWood, W / 2 - 0.08, 0.67, 0);
    bx(0.04, 0.08, L - 0.18, darkWood, -W / 2 + 0.08, 0.67, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      bx(0.06, 0.7, 0.06, darkWood, sx * (W / 2 - 0.08), 0.35, sz * (L / 2 - 0.08));
      bx(0.085, 0.02, 0.085, blackM, sx * (W / 2 - 0.08), 0.01, sz * (L / 2 - 0.08));
    });
  } else if (kind === 'fridge') {
    const W = 0.7, L = 0.68, H = 1.85;
    bx(W, H, L, main, 0, H / 2 + 0.02, 0);
    bx(W + 0.015, 0.02, L + 0.015, blackM, 0, 0.5, 0);
    bx(W - 0.025, 0.56, 0.03, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, -0.03).getStyle(), 0.38, 0.55), 0, 0.25, L / 2 + 0.015);
    bx(W - 0.025, 1.22, 0.03, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, -0.03).getStyle(), 0.38, 0.55), 0, 1.16, L / 2 + 0.015);
    bx(W - 0.08, 1.18, 0.012, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, -0.05).getStyle(), 0.35, 0.5), 0, 1.16, L / 2 + 0.032);
    bx(0.025, 0.48, 0.035, chrome, W / 2 - 0.09, 0.29, L / 2 + 0.06);
    bx(0.025, 0.62, 0.035, chrome, W / 2 - 0.09, 1.16, L / 2 + 0.06);
    bx(0.22, 0.07, 0.01, blackM, -0.12, 1.17, L / 2 + 0.041);
    bx(0.08, 0.025, 0.01, mat('#58c7ee', 0.35), -0.2, 1.17, L / 2 + 0.05);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cy(0.035, 0.035, 0.04, blackM, sx * (W / 2 - 0.08), 0.02, sz * (L / 2 - 0.08), 12));
  } else if (kind === 'sink_basin') {
    const W = 0.6, L = 0.45, H = 0.82;
    bx(0.55, 0.7, L - 0.03, main, 0, 0.41, 0);
    bx(0.52, 0.2, 0.025, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.03).getStyle(), 0.7), 0, 0.55, L / 2 + 0.005);
    bx(0.52, 0.38, 0.025, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.03).getStyle(), 0.7), 0, 0.23, L / 2 + 0.005);
    bx(0.02, 0.14, 0.03, chrome, -0.1, 0.56, L / 2 + 0.03);
    bx(0.02, 0.14, 0.03, chrome, 0.1, 0.56, L / 2 + 0.03);
    bx(W, 0.05, L, mat('#eae6dd', 0.35, 0.05), 0, H, 0);
    bx(0.44, 0.012, 0.3, mat('#c6ccd0', 0.35, 0.4), 0, H + 0.032, 0.02);
    bx(0.38, 0.01, 0.24, mat('#8d949a', 0.3, 0.55), 0, H + 0.036, 0.02);
    cy(0.018, 0.018, 0.05, chrome, 0, H + 0.055, -0.16, 12);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, H + 0.05, -0.16), new THREE.Vector3(0, H + 0.22, -0.16), new THREE.Vector3(0, H + 0.24, -0.08), new THREE.Vector3(0, H + 0.17, -0.02)]);
    const fnt = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.014, 8, false), chrome); fnt.castShadow = true; g.add(fnt);
    [-0.16, 0.16].forEach(x => { cy(0.025, 0.025, 0.04, chrome, x, H + 0.06, -0.12, 12); bx(0.07, 0.012, 0.016, chrome, x, H + 0.085, -0.12); });
    bx(0.04, 0.025, 0.36, chrome, W / 2 + 0.015, H - 0.22, 0);
  } else if (kind === 'toilet') {
    const ceramic = mat('#f3f1ec', 0.28, 0.02);
    bx(0.34, 0.38, 0.16, ceramic, 0, 0.53, -0.22);
    bx(0.37, 0.04, 0.19, ceramic, 0, 0.74, -0.22);
    cy(0.03, 0.035, 0.018, chrome, 0, 0.765, -0.22, 16);
    bx(0.28, 0.06, 0.5, ceramic, 0, 0.33, 0.03);
    cy(0.15, 0.2, 0.28, ceramic, 0, 0.18, 0.02, 28);
    cy(0.018, 0.018, 0.05, ceramic, 0, 0.035, 0.02, 14);
    cy(0.16, 0.18, 0.055, ceramic, 0, 0.39, 0.08, 28).scale.z = 1.45;
    cy(0.15, 0.16, 0.035, mat('#eceae4', 0.35), 0, 0.435, 0.08, 28).scale.z = 1.4;
    bx(0.06, 0.05, 0.04, ceramic, -0.17, 0.4, 0.0);
    bx(0.06, 0.05, 0.04, ceramic, 0.17, 0.4, 0.0);
    sp(0.02, chrome, 0.03, 0.455, -0.11);
  } else {
    return false;
  }
  return true;
}


/* ---------- домашние интерьеры, ванная, офисные тумбы и бренд ЮМ ---------- */
function buildNewItems(g, kind, main, darkWood, metal, white, dark) {
  main = woodify(main); darkWood = woodify(darkWood); metal = metalify(metal);
  const meta = OBJECT_BY_KIND[kind] || {};
  const W = meta.baseW || 0.6, L = meta.baseL || 0.6, H = meta.baseH || 0.8;
  const chrome = mat('#c3c7cb', 0.26, 0.85);
  const steel = mat('#aeb3b8', 0.38, 0.72);
  const blackM = mat('#17191c', 0.45, 0.25);
  const ceramic = mat('#f3f1ec', 0.28, 0.02);
  const glass = glassMaterial(0.25, '#c3e0e8');
  const paper = mat('#f4f2eb', 0.92);
  const mainLight = mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.07).getStyle(), 0.62);
  const mainDark = mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, -0.06).getStyle(), 0.62);
  const bx = (w2, h2, d2, m, x = 0, y = 0, z = 0) => addBox(g, w2, h2, d2, m, x, y, z);
  const cy = (rt, rb, h2, m, x = 0, y = 0, z = 0, seg = 20) => addCyl(g, rt, rb, h2, m, x, y, z, seg);
  const sp = (r, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => addSphere(g, r, m, x, y, z, sx, sy, sz);
  const tb = (x1, y1, z1, x2, y2, z2, r, m, seg = 10) => addTube(g, x1, y1, z1, x2, y2, z2, r, m, seg);
  const texPlane = (texKind, pw, ph, x, y, z, rotY = 0, rotX = 0) => {
    const m = new THREE.MeshStandardMaterial({ map: makeSignTexture(texKind), roughness: 0.45, metalness: 0.02 });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), m); p.position.set(x, y, z); p.rotation.y = rotY; p.rotation.x = rotX; g.add(p); return p;
  };

  if (kind === 'bath_tub') {
    const rim = mat('#f4f2ed', 0.24, 0.02);
    bx(W, 0.1, L, ceramic, 0, 0.06, 0);
    bx(W, 0.55, 0.09, ceramic, 0, 0.36, L / 2 - 0.045); bx(W, 0.55, 0.09, ceramic, 0, 0.36, -L / 2 + 0.045);
    bx(0.09, 0.55, L - 0.18, ceramic, -W / 2 + 0.045, 0.36, 0); bx(0.09, 0.55, L - 0.18, ceramic, W / 2 - 0.045, 0.36, 0);
    bx(W - 0.15, 0.03, L - 0.18, mat('#dbe8ea', 0.18, 0.1), 0, 0.16, 0);
    bx(W - 0.12, 0.05, L - 0.14, rim, 0, 0.63, 0);
    bx(W - 0.22, 0.022, L - 0.26, mat('#c7dde2', 0.15, 0.05), 0, 0.605, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cy(0.035, 0.045, 0.06, chrome, sx * (W / 2 - 0.13), 0.02, sz * (L / 2 - 0.12), 12));
    bx(0.045, 0.18, 0.045, chrome, W / 2 - 0.08, 0.68, -L / 2 + 0.1);
    tb(W / 2 - 0.08, 0.76, -L / 2 + 0.1, W / 2 - 0.08, 0.8, -L / 2 + 0.28, 0.018, chrome, 10);
    cy(0.012, 0.012, 0.07, chrome, W / 2 - 0.08, 0.79, -L / 2 + 0.3, 10).rotation.x = Math.PI / 2;
  } else if (kind === 'bath_shower') {
    const tray = mat('#e9ecec', 0.32, 0.05);
    bx(W, 0.09, L, tray, 0, 0.045, 0);
    bx(W - 0.1, 0.025, L - 0.1, mat('#cdd5d7', 0.28, 0.15), 0, 0.09, 0);
    const gH = 2.0;
    bx(W, gH, 0.025, glass, 0, 0.1 + gH / 2, -L / 2 + 0.02);
    bx(0.025, gH, L, glass, -W / 2 + 0.02, 0.1 + gH / 2, 0);
    bx(W, gH, 0.025, glass, 0, 0.1 + gH / 2, L / 2 - 0.02);
    bx(W + 0.02, 0.04, 0.04, chrome, 0, 0.1 + gH, -L / 2 + 0.02);
    bx(0.04, 0.04, L, chrome, -W / 2 + 0.02, 0.1 + gH, 0);
    bx(0.04, 0.04, L, chrome, 0, 0.1 + gH, L / 2 - 0.02);
    bx(0.025, 0.18, 0.025, chrome, W / 2 - 0.06, 1.25, L / 2 - 0.06);
    cy(0.07, 0.07, 0.025, chrome, W / 2 - 0.06, 1.36, L / 2 - 0.06, 20);
    bx(0.12, 0.32, 0.07, mat('#d7dbdd', 0.32, 0.35), W / 2 - 0.01, 1.2, -L / 2 + 0.1);
    bx(0.08, 0.04, 0.02, mat('#58c7ee', 0.3), W / 2 - 0.01, 1.3, -L / 2 + 0.14);
  } else if (kind === 'bath_shower_walk') {
    const tray = mat('#e9ecec', 0.32, 0.05);
    bx(W, 0.065, L, tray, 0, 0.032, 0);
    bx(W - 0.1, 0.02, L - 0.1, mat('#cdd5d7', 0.28, 0.15), 0, 0.07, 0);
    const gH = 2.02;
    bx(W * 0.98, gH, 0.022, glass, 0, 0.09 + gH / 2, -L / 2 + 0.015);
    bx(0.022, gH, L * 0.55, glass, -W / 2 + 0.015, 0.09 + gH / 2, -L * 0.2);
    bx(0.04, 0.04, L, chrome, -W / 2 + 0.015, 0.09 + gH, -L / 2 + 0.015);
    bx(W, 0.04, 0.04, chrome, 0, 0.09 + gH, -L / 2 + 0.015);
    tb(-W / 2 + 0.12, 2.0, -L / 2 + 0.08, -W * 0.1, 2.08, -L * 0.25, 0.018, chrome, 10);
    cy(0.075, 0.075, 0.025, chrome, -W * 0.08, 2.07, -L * 0.23, 20);
    bx(0.09, 0.34, 0.06, chrome, -W / 2 + 0.08, 1.3, -L / 2 + 0.08);
  } else if (kind === 'bath_bidet') {
    const Wb = 0.38, Lb = 0.56;
    bx(0.3, 0.36, Lb * 0.75, ceramic, 0, 0.2, Lb * 0.08);
    cy(0.15, 0.17, 0.12, ceramic, 0, 0.42, Lb * 0.12, 28).scale.z = 1.35;
    cy(0.14, 0.15, 0.03, mat('#eceae4', 0.35), 0, 0.48, Lb * 0.12, 28).scale.z = 1.32;
    bx(0.26, 0.035, 0.3, ceramic, 0, 0.03, 0);
    bx(0.04, 0.012, 0.1, chrome, 0, 0.49, -Lb * 0.36);
    cy(0.015, 0.015, 0.07, chrome, 0, 0.46, -Lb * 0.36, 10).rotation.x = Math.PI / 2;
  } else if (kind === 'bath_washer') {
    const Ww = 0.6, Lw = 0.6, Hw = H;
    bx(Ww, Hw, Lw, mat('#e8e9e9', 0.36, 0.12), 0, Hw / 2 + 0.02, 0);
    bx(Ww - 0.04, 0.1, 0.02, mat('#d4d7d9', 0.4, 0.15), 0, Hw - 0.05, Lw / 2 + 0.011);
    bx(0.12, 0.045, 0.012, mat('#2c3035', 0.4), -0.16, Hw - 0.05, Lw / 2 + 0.025);
    cy(0.022, 0.022, 0.02, chrome, 0.16, Hw - 0.05, Lw / 2 + 0.026, 16).rotation.x = Math.PI / 2;
    cy(0.2, 0.2, 0.025, mat('#aeb3b8', 0.35, 0.45), 0, 0.43, Lw / 2 + 0.012, 32).rotation.x = Math.PI / 2;
    cy(0.155, 0.155, 0.02, mat('#39424a', 0.15, 0.25), 0, 0.43, Lw / 2 + 0.028, 32).rotation.x = Math.PI / 2;
    cy(0.055, 0.07, 0.035, chrome, 0.19, 0.36, Lw / 2 + 0.02, 18).rotation.x = Math.PI / 2;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cy(0.025, 0.03, 0.025, blackM, sx * (Ww / 2 - 0.07), 0.012, sz * (Lw / 2 - 0.07), 12));
  } else if (kind === 'bath_cabinet') {
    bx(W, H, L, main, 0, H / 2 + 0.02, 0);
    bx(W - 0.02, H - 0.05, 0.025, mainLight, 0, H / 2 + 0.02, L / 2 + 0.006);
    bx(0.02, H - 0.16, 0.02, chrome, W * 0.32, H * 0.52, L / 2 + 0.03);
    bx(0.02, H - 0.16, 0.02, chrome, -W * 0.32, H * 0.52, L / 2 + 0.03);
    bx(W + 0.02, 0.04, L + 0.02, mainDark, 0, H + 0.02, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => bx(0.04, 0.06, 0.04, chrome, sx * (W / 2 - 0.04), 0.03, sz * (L / 2 - 0.04)));
  } else if (kind === 'bath_sink_cabinet') {
    bx(W, H - 0.05, L - 0.04, main, 0, (H - 0.05) / 2 + 0.02, -0.01);
    for (let i = 0; i < 2; i++) {
      bx(W / 2 - 0.03, H - 0.14, 0.022, mainLight, (i ? 1 : -1) * (W / 4 - 0.008), H * 0.46, L / 2 - 0.018);
      bx(0.03, 0.12, 0.02, chrome, (i ? 1 : -1) * 0.06, H * 0.55, L / 2 + 0.004);
    }
    bx(W + 0.02, 0.055, L + 0.02, mat('#eae6dd', 0.34, 0.04), 0, H + 0.018, 0);
    bx(W - 0.2, 0.025, L - 0.16, mat('#c7d3d7', 0.25, 0.25), 0, H + 0.055, 0.0);
    cy(0.018, 0.018, 0.06, chrome, 0, H + 0.075, -L / 2 + 0.1, 12);
    tb(0, H + 0.1, -L / 2 + 0.1, 0, H + 0.25, -L / 2 + 0.1, 0.014, chrome, 10);
    tb(0, H + 0.25, -L / 2 + 0.1, 0, H + 0.23, -L / 2 + 0.22, 0.014, chrome, 10);
    cy(0.03, 0.035, 0.05, chrome, -W / 2 + 0.09, H * 0.62, L / 2 - 0.04, 14);
    bx(W * 0.36, H * 0.5, 0.03, mat('#d6e0e3', 0.18, 0.45), -W * 0.22, H * 0.52, L / 2 + 0.005);
  } else if (kind === 'kitchen_island') {
    bx(W - 0.06, H - 0.06, L - 0.06, main, 0, (H - 0.06) / 2 + 0.02, 0);
    bx(W + 0.04, 0.055, L + 0.04, mat('#e9e4da', 0.32, 0.05), 0, H + 0.015, 0);
    for (let i = 0; i < 3; i++) {
      const x = -W * 0.31 + i * W * 0.31;
      bx(W * 0.28, H * 0.38, 0.02, mainLight, x, H * 0.72, L / 2 - 0.02);
      bx(0.16, 0.025, 0.025, chrome, x, H * 0.72, L / 2 + 0.01);
      bx(W * 0.28, H * 0.4, 0.02, mainDark, x, H * 0.27, L / 2 - 0.02);
      bx(0.16, 0.025, 0.025, chrome, x, H * 0.4, L / 2 + 0.01);
    }
    [-1, 1].forEach(s => { bx(0.022, H - 0.1, L - 0.06, mainLight, s * (W / 2 - 0.011), H * 0.5, 0.0); });
  } else if (kind === 'kitchen_stove') {
    bx(W, H - 0.02, L, mat('#d9dcde', 0.36, 0.35), 0, (H - 0.02) / 2 + 0.02, 0);
    bx(W, 0.04, L, blackM, 0, H + 0.01, 0);
    [[-W * 0.22, -L * 0.2], [W * 0.22, -L * 0.2], [-W * 0.22, L * 0.2], [W * 0.22, L * 0.2]].forEach(([x, z]) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.008, 6, 20), mat('#4a4e54', 0.4, 0.4)); ring.rotation.x = Math.PI / 2; ring.position.set(x, H + 0.038, z); g.add(ring);
    });
    bx(W - 0.08, H * 0.5, 0.025, blackM, 0, H * 0.42, L / 2 + 0.013);
    bx(W - 0.18, H * 0.35, 0.015, mat('#25282c', 0.3, 0.2), 0, H * 0.42, L / 2 + 0.03);
    bx(W - 0.16, 0.025, 0.025, chrome, 0, H * 0.67, L / 2 + 0.032);
    for (let i = 0; i < 4; i++) cy(0.016, 0.016, 0.02, chrome, -W * 0.32 + i * W * 0.21, H * 0.78, L / 2 + 0.018, 12).rotation.x = Math.PI / 2;
    bx(W - 0.08, 0.14, 0.025, mat('#c9cdd0', 0.38, 0.35), 0, H * 0.86, L / 2 + 0.013);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cy(0.025, 0.03, 0.02, blackM, sx * (W / 2 - 0.06), 0.012, sz * (L / 2 - 0.06), 12));
  } else if (kind === 'kitchen_pantry') {
    bx(W, H, L, main, 0, H / 2 + 0.02, 0);
    bx(W / 2 - 0.02, H - 0.08, 0.025, mainLight, -W / 4 + 0.005, H / 2 + 0.02, L / 2 + 0.008);
    bx(W / 2 - 0.02, H - 0.08, 0.025, mainLight, W / 4 - 0.005, H / 2 + 0.02, L / 2 + 0.008);
    [-1, 1].forEach(s => bx(0.022, 0.5, 0.022, chrome, s * 0.055, H * 0.56, L / 2 + 0.035));
    bx(W + 0.02, 0.04, L + 0.02, mainDark, 0, H + 0.02, 0);
    bx(W + 0.015, 0.02, L + 0.015, blackM, 0, H * 0.64, 0);
  } else if (kind === 'kitchen_bar_counter') {
    bx(W, 0.055, L, darkWood, 0, H, 0);
    bx(W - 0.08, H - 0.12, L - 0.08, main, 0, (H - 0.12) / 2 + 0.05, 0);
    bx(W - 0.02, 0.09, 0.025, mainLight, 0, H - 0.12, L / 2 - 0.02);
    bx(W * 0.8, 0.04, 0.04, chrome, 0, 0.18, L / 2 + 0.02);
    [-1, 1].forEach(s => { bx(0.06, H - 0.06, L - 0.1, mainDark, s * (W / 2 - 0.02), H / 2, 0); bx(0.05, 0.03, 0.05, blackM, s * (W / 2 - 0.08), 0.02, -L / 2 + 0.1); bx(0.05, 0.03, 0.05, blackM, s * (W / 2 - 0.08), 0.02, L / 2 - 0.1); });
  } else if (kind === 'home_fireplace') {
    const stoneM = mat('#e7e1d6', 0.7);
    bx(0.26, H, L, stoneM, -W / 2 + 0.13, H / 2 + 0.02, 0);
    bx(0.26, H, L, stoneM, W / 2 - 0.13, H / 2 + 0.02, 0);
    bx(W, 0.2, L, stoneM, 0, H - 0.08, 0);
    bx(W + 0.1, 0.07, L + 0.08, darkWood, 0, H + 0.055, 0);
    bx(W - 0.52, H - 0.22, 0.08, blackM, 0, (H - 0.22) / 2 + 0.07, -L / 2 + 0.06);
    const fireM = new THREE.MeshStandardMaterial({ color: 0x1f1a17, emissive: 0xff6b2b, emissiveIntensity: 0.85, roughness: 0.8 });
    bx(W - 0.62, 0.22, 0.06, fireM, 0, 0.24, -L / 2 + 0.12);
    for (let i = 0; i < 4; i++) cy(0.03, 0.035, 0.32, darkWood, -W * 0.2 + i * W * 0.13, 0.13, -L / 2 + 0.16, 8).rotation.x = Math.PI / 2.4;
    bx(W + 0.14, 0.05, L + 0.16, mat('#8d8780', 0.85), 0, 0.025, L * 0.02);
    bx(W - 0.52, 0.03, 0.02, chrome, 0, H - 0.18, -L / 2 + 0.12);
  } else if (kind === 'home_console') {
    bx(W, 0.07, L, darkWood, 0, H, 0);
    bx(W - 0.08, 0.2, L - 0.08, main, 0, H - 0.13, 0);
    for (let i = 0; i < 2; i++) { bx(W / 2 - 0.07, 0.17, 0.02, mainLight, (i ? 1 : -1) * (W / 4 - 0.02), H - 0.13, L / 2 - 0.02); bx(0.1, 0.022, 0.02, chrome, (i ? 1 : -1) * (W / 4 - 0.02), H - 0.13, L / 2 + 0.006); }
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => bx(0.045, H - 0.28, 0.045, darkWood, sx * (W / 2 - 0.09), (H - 0.28) / 2 + 0.01, sz * (L / 2 - 0.07)));
    bx(W - 0.2, 0.025, L - 0.14, darkWood, 0, H - 0.26, 0);
  } else if (kind === 'home_shoe_cabinet') {
    bx(W, H, L, main, 0, H / 2 + 0.02, 0);
    bx(W + 0.03, 0.045, L + 0.03, darkWood, 0, H + 0.015, 0);
    const n = 3;
    for (let i = 0; i < n; i++) {
      const dw = (W - 0.06) / n;
      bx(dw - 0.012, H - 0.12, 0.022, mainLight, -W / 2 + 0.03 + dw * (i + 0.5), H * 0.52, L / 2 + 0.008);
      bx(dw * 0.4, 0.02, 0.02, chrome, -W / 2 + 0.03 + dw * (i + 0.5), H * 0.68, L / 2 + 0.03);
    }
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => bx(0.045, 0.05, 0.045, darkWood, sx * (W / 2 - 0.06), 0.025, sz * (L / 2 - 0.05)));
  } else if (kind === 'home_armchair_wing') {
    const pad = mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.06).getStyle(), 0.88);
    bx(W, 0.25, L, main, 0, 0.42, 0);
    bx(W - 0.14, 0.14, L - 0.18, pad, 0, 0.58, 0.03);
    bx(W, 0.85, 0.16, main, 0, 0.72, -L / 2 + 0.08);
    [-1, 1].forEach(s => {
      bx(0.13, 0.56, L - 0.06, main, s * (W / 2 - 0.065), 0.55, 0);
      bx(0.1, 0.42, 0.16, main, s * (W / 2 - 0.12), 0.88, -L / 2 + 0.1);
      bx(0.06, 0.16, 0.06, darkWood, s * (W / 2 - 0.1), 0.08, L / 2 - 0.1);
      bx(0.06, 0.16, 0.06, darkWood, s * (W / 2 - 0.1), 0.08, -L / 2 + 0.1);
    });
    bx(W - 0.2, 0.12, 0.12, mat('#d6c2b0', 0.88), 0, 0.75, -L / 2 + 0.2).rotation.x = -0.1;
  } else if (kind === 'home_tv_console') {
    bx(W, H, L, main, 0, H / 2 + 0.02, 0);
    bx(W + 0.03, 0.04, L + 0.02, darkWood, 0, H + 0.055, 0);
    for (let i = 0; i < 3; i++) {
      bx((W - 0.08) / 3 - 0.01, H - 0.12, 0.022, mainLight, -W / 2 + 0.04 + ((W - 0.08) / 3) * (i + 0.5), H * 0.5, L / 2 + 0.012);
      bx(0.025, 0.1, 0.02, chrome, -W / 2 + 0.04 + ((W - 0.08) / 3) * (i + 0.5), H * 0.5, L / 2 + 0.03);
    }
  } else if (kind.startsWith('office_') || kind === 'printer_stand') {
    const bodyH = H - 0.04;
    bx(W, bodyH, L, main, 0, bodyH / 2 + 0.04, 0);
    bx(W + 0.02, 0.04, L + 0.02, mainDark, 0, H + 0.01, 0);
    bx(W - 0.05, 0.03, L - 0.05, blackM, 0, 0.03, 0);
    const drawers = kind === 'office_pedestal_3' ? 3 : kind === 'office_pedestal_2' ? 2 : 0;
    if (drawers) {
      const dh = (bodyH - 0.05) / drawers;
      for (let i = 0; i < drawers; i++) {
        const y = 0.05 + dh * (i + 0.5);
        bx(W - 0.05, dh - 0.018, 0.022, mainLight, 0, y, L / 2 + 0.012);
        bx(W * 0.45, 0.022, 0.028, chrome, 0, y + 0.02, L / 2 + 0.034);
      }
    } else {
      // дверцы
      const n = kind === 'office_locker_low' ? 2 : (kind === 'printer_stand' ? 1 : 2);
      if (kind === 'printer_stand') {
        bx(W - 0.06, 0.045, L - 0.06, mainLight, 0, H * 0.68, 0);
        bx(W - 0.05, bodyH * 0.3 - 0.02, 0.022, mainLight, 0, 0.05 + bodyH * 0.15, L / 2 + 0.012);
        bx(W * 0.35, 0.022, 0.028, chrome, 0, 0.05 + bodyH * 0.15, L / 2 + 0.034);
        bx(W - 0.05, bodyH * 0.25 - 0.02, 0.02, mainDark, 0, H * 0.42, L / 2 + 0.01);
      } else {
        for (let i = 0; i < n; i++) {
          const dw = (W - 0.05) / n;
          bx(dw - 0.01, bodyH - 0.06, 0.022, mainLight, -W / 2 + 0.025 + dw * (i + 0.5), bodyH / 2 + 0.04, L / 2 + 0.012);
          bx(0.02, Math.min(0.16, bodyH * 0.28), 0.026, chrome, -W / 2 + 0.025 + dw * (i + 0.5) + (i ? -dw * 0.32 : dw * 0.32), bodyH * 0.55, L / 2 + 0.032);
        }
      }
    }
    if (kind === 'office_nightstand') {
      bx(W - 0.05, bodyH * 0.32, 0.022, mainLight, 0, bodyH * 0.78, L / 2 + 0.012);
      bx(W * 0.4, 0.02, 0.026, chrome, 0, bodyH * 0.8, L / 2 + 0.032);
      bx(W - 0.06, 0.025, L - 0.06, mainDark, 0, bodyH * 0.42, 0);
    }
    if (['office_pedestal_3', 'office_pedestal_2', 'printer_stand'].includes(kind)) {
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cy(0.025, 0.03, 0.025, blackM, sx * (W / 2 - 0.07), 0.012, sz * (L / 2 - 0.07), 12));
    }
  } else if (kind === 'brand_mug') {
    const cup = mat('#f7f4ee', 0.28, 0.02);
    cy(0.042, 0.035, 0.095, cup, 0, 0.048, 0, 24);
    cy(0.036, 0.036, 0.004, mat('#3a2f26', 0.7), 0, 0.092, 0, 24);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 16, Math.PI * 1.35), cup); handle.position.set(0.048, 0.052, 0); handle.rotation.z = -0.4; g.add(handle);
    bx(0.07, 0.035, 0.004, mat('#B08D4F', 0.4), 0, 0.052, 0.036);
  } else if (kind === 'brand_notebook') {
    bx(0.15, 0.022, 0.21, main, 0, 0.014, 0);
    bx(0.143, 0.012, 0.2, paper, 0.003, 0.019, 0);
    texPlane('brand_notebook', 0.14, 0.2, 0, 0.028, 0, 0, -Math.PI / 2);
    bx(0.012, 0.004, 0.2, mat('#B08D4F', 0.5), -0.069, 0.03, 0);
  } else if (kind === 'brand_folder') {
    bx(0.16, 0.03, 0.22, main, 0, 0.017, 0);
    bx(0.155, 0.01, 0.21, paper, 0, 0.028, 0.002);
    texPlane('brand_folder', 0.15, 0.21, 0, 0.036, 0, 0, -Math.PI / 2);
    bx(0.16, 0.012, 0.03, mainDark, 0, 0.034, -0.1);
  } else if (kind === 'brand_desk_flag') {
    cy(0.035, 0.04, 0.022, darkWood, 0, 0.011, 0, 20);
    cy(0.006, 0.006, 0.22, chrome, 0, 0.12, 0, 10);
    const flag = texPlane('logo_um_flag', 0.115, 0.072, 0.062, 0.2, 0.002, 0, 0);
    const back = texPlane('logo_um_flag', 0.115, 0.072, 0.062, 0.2, -0.002, Math.PI, 0);
    sp(0.009, chrome, 0, 0.235, 0);
  } else if (kind === 'brand_calendar') {
    bx(0.16, 0.2, 0.008, main, 0, 0.1, -0.06).rotation.x = -0.18;
    bx(0.16, 0.2, 0.008, mainDark, 0, 0.095, 0.0).rotation.x = 0.22;
    texPlane('brand_calendar', 0.145, 0.185, 0, 0.105, 0.01, 0, 0.22);
    bx(0.03, 0.012, 0.12, mainDark, 0, 0.006, 0);
  } else if (kind === 'brand_pen') {
    const penM = mat('#1f1e1c', 0.35, 0.25);
    const p = cy(0.006, 0.007, 0.145, penM, 0, 0.012, 0, 12); p.rotation.x = Math.PI / 2;
    cy(0.0075, 0.0075, 0.018, mat('#B08D4F', 0.35), 0, 0.012, 0.052, 12).rotation.x = Math.PI / 2;
    cy(0.004, 0.004, 0.024, chrome, 0, 0.012, -0.072, 10).rotation.x = Math.PI / 2;
    bx(0.007, 0.004, 0.06, mat('#B08D4F', 0.4), 0, 0.02, -0.01);
  } else if (kind === 'brand_banner') {
    const baseBar = bx(W, 0.04, L, blackM, 0, 0.02, 0);
    cy(0.026, 0.03, W, chrome, 0, 0.045, -L / 2 + 0.04, 16).rotation.z = Math.PI / 2;
    cy(0.02, 0.02, 1.68, steel, -W * 0.32, 0.84, 0, 12);
    texPlane('brand_banner', W * 0.88, 1.58, 0.02, 0.92, 0.025, 0, 0);
    const back = texPlane('brand_banner', W * 0.88, 1.58, 0.02, 0.92, 0.035, Math.PI, 0);
    const pole = cy(0.014, 0.014, 1.68, steel, W * 0.32, 0.84, 0, 10);
    cy(0.022, 0.022, 0.03, chrome, W * 0.32, 1.68, 0, 12);
  } else if (kind === 'brand_sign_floor') {
    bx(W, 0.045, L, darkWood, 0, 0.025, 0);
    bx(W * 0.72, 0.035, L * 0.72, blackM, 0, 0.065, 0);
    cy(0.022, 0.025, 0.86, steel, 0, 0.52, 0, 14);
    bx(0.42, 0.42, 0.035, mat('#fbfaf6', 0.35), 0, 1.0, 0);
    const fr = texPlane('logo_um_round', 0.38, 0.38, 0, 1.0, 0.021, 0, 0);
    const bk = texPlane('logo_um_round', 0.38, 0.38, 0, 1.0, -0.021, Math.PI, 0);
  } else if (kind === 'brand_doormat') {
    bx(W, 0.022, L, mat('#26282c', 0.95), 0, 0.012, 0);
    texPlane('brand_doormat', W - 0.03, L - 0.03, 0, 0.026, 0, 0, -Math.PI / 2);
  } else if (kind === 'brand_box') {
    bx(W, H, L, main, 0, H / 2 + 0.01, 0);
    bx(W + 0.008, 0.03, L + 0.008, mainLight, 0, H * 0.72, 0);
    bx(W * 0.16, H + 0.008, L + 0.008, mat('#f2efe7', 0.6), 0, H / 2 + 0.01, 0);
    texPlane('brand_box_logo', W * 0.82, H * 0.56, 0, H * 0.46, L / 2 + 0.006, 0, 0);
    texPlane('brand_box_logo', W * 0.7, L * 0.8, 0, H + 0.02, 0, 0, -Math.PI / 2);
  } else if (kind === 'brand_umbrella') {
    cy(0.09, 0.11, 0.045, blackM, 0, 0.023, 0, 20);
    cy(0.03, 0.055, 0.5, main, 0, 0.32, 0, 16);
    cy(0.055, 0.07, 0.2, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, -0.05).getStyle(), 0.72), 0, 0.63, 0, 16);
    cy(0.008, 0.008, 0.15, blackM, 0, 0.85, 0, 10);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 16, Math.PI), blackM); hook.position.set(0.035, 0.92, 0); hook.rotation.z = Math.PI; g.add(hook);
    bx(0.05, 0.045, 0.004, mat('#fff', 0.4), 0, 0.52, 0.057);
  } else {
    return false;
  }
  return true;
}
/* ---------- лестницы на второй этаж ---------- */
function buildStairs(g, kind, main, darkWood, metal, white, dark) {
  const chrome = mat('#b9bdc2', 0.3, 0.8);
  const rise = LEVEL_ELEV / 14;
  const railM = mat('#c3c7cb', 0.28, 0.82);
  const run = (x0, z0, dx, dz, width, steps, runLen, startY, opts = {}) => {
    const grp = new THREE.Group();
    grp.position.set(x0, 0, z0);
    grp.rotation.y = Math.atan2(dx, dz);
    g.add(grp);
    const stepD = runLen / steps;
    const riseStep = opts.rise || rise;
    const treadM = opts.tread || main;
    const riserM = opts.riser || darkWood;
    for (let i = 0; i < steps; i++) {
      const topY = startY + (i + 1) * riseStep;
      const zc = (i + 0.5) * stepD;
      addBox(grp, width, 0.045, stepD + 0.025, treadM, 0, topY - 0.0225, zc);
      if (!opts.open) {
        addBox(grp, width, riseStep, 0.03, riserM, 0, topY - riseStep / 2, i * stepD + 0.015);
      }
      if (opts.posts && (i % 3 === 0 || i === steps - 1)) {
        [-1, 1].forEach(s => addCyl(grp, 0.016, 0.016, 0.92, railM, s * (width / 2 - 0.04), topY + 0.46, zc, 10));
      }
    }
    if (opts.rail !== false) {
      const railY0 = startY + 0.95, railY1 = startY + steps * riseStep + 0.95;
      [-1, 1].forEach(s => {
        addTube(grp, s * (width / 2 - 0.04), railY0, 0, s * (width / 2 - 0.04), railY1, runLen, 0.022, railM, 10);
        addCyl(grp, 0.018, 0.018, 0.95, railM, s * (width / 2 - 0.04), startY + 0.475, 0.02, 10);
        addCyl(grp, 0.018, 0.018, 0.95, railM, s * (width / 2 - 0.04), startY + steps * riseStep + 0.475, runLen - 0.02, 10);
      });
    }
    if (opts.stringers) {
      const diag = Math.hypot(runLen, steps * riseStep);
      [-1, 1].forEach(s => {
        const st = addBox(grp, 0.055, 0.22, diag, opts.stringers, s * (width / 2 - 0.015), startY + steps * riseStep / 2 - 0.03, runLen / 2);
        st.rotation.x = -Math.atan2(steps * riseStep, runLen);
      });
    }
    return grp;
  };
  if (kind === 'stair_straight') {
    run(0, -1.4, 0, 1, 1.0, 14, 2.8, 0, { stringers: darkWood });
  } else if (kind === 'stair_loft') {
    run(0, -1.35, 0, 1, 0.95, 14, 2.7, 0, { open: true, riser: dark, stringers: dark, posts: true, tread: main });
  } else if (kind === 'stair_l') {
    run(-0.45, -1.1, 0, 1, 0.85, 7, 0.9, 0, {});
    addBox(g, 0.87, 0.045, 1.02, main, -0.45, 7 * rise - 0.0225, 0.35);
    addBox(g, 0.85, 0.24, 0.04, darkWood, -0.45, 7 * rise - 0.16, 0.85);
    run(-0.45, 0.65, 1, 0, 0.85, 7, 1.35, 7 * rise, {});
  } else if (kind === 'stair_p') {
    run(-0.45, -1.2, 0, 1, 0.85, 7, 1.5, 0, {});
    addBox(g, 1.78, 0.045, 0.9, main, 0, 7 * rise - 0.0225, 0.75);
    run(0.45, 0.3, 0, -1, 0.85, 7, 1.5, 7 * rise, {});
  } else if (kind === 'stair_spiral') {
    addCyl(g, 0.065, 0.075, LEVEL_ELEV, dark, 0, LEVEL_ELEV / 2, 0, 20);
    cy2: for (let i = 0; i < 14; i++) {
      const a = i * Math.PI / 7 + 0.3, topY = (i + 1) * rise;
      const step = addBox(g, 0.74, 0.045, 0.28, main, Math.cos(a) * 0.46, topY - 0.0225, Math.sin(a) * 0.46);
      step.rotation.y = -a;
      const post = addCyl(g, 0.014, 0.014, 0.9, railM, Math.cos(a) * 0.78, topY + 0.45, Math.sin(a) * 0.78, 8);
    }
    const pts = [];
    for (let i = 0; i <= 14; i++) { const a = i * Math.PI / 7 + 0.3; pts.push(new THREE.Vector3(Math.cos(a) * 0.78, (i + 0.5) * rise + 0.9, Math.sin(a) * 0.78)); }
    for (let i = 0; i < pts.length - 1; i++) addTube(g, pts[i].x, pts[i].y, pts[i].z, pts[i + 1].x, pts[i + 1].y, pts[i + 1].z, 0.018, railM, 8);
  }
}



function buildRoof(g, kind, main, darkWood, metal, white, dark, opts = {}) {
  const W = clamp(Number(opts.w != null ? opts.w : (opts.baseW != null ? opts.baseW : 6)) || 6, 1, 40);
  const L = clamp(Number(opts.l != null ? opts.l : (opts.baseL != null ? opts.baseL : 8)) || 8, 1, 40);
  let H = Number(opts.h != null ? opts.h : opts.baseH);
  if (!isFinite(H) || H <= 0) H = kind === 'roof_shed' ? 3.46 : (kind === 'roof_flat' ? 0.15 : 1.73);
  H = clamp(H, 0.03, 12);
  const roofM = new THREE.MeshStandardMaterial({ color: main.color.clone(), roughness: 0.72, metalness: 0.18, side: THREE.DoubleSide });
  const trim = mat('#4a5058', 0.62, 0.25);
  const T = 0.09;
  const surf = (tris) => {
    const pos = [];
    tris.forEach(tr => tr.forEach(v => pos.push(v.x, v.y, v.z)));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, roofM); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; g.add(m);
  };
  const addExtrude = (pts, depth, zPos) => {
    const sh = new THREE.Shape();
    sh.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, steps: 1 });
    geo.translate(0, 0, -depth / 2);
    const mesh = new THREE.Mesh(geo, roofM); mesh.position.set(0, 0, zPos); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  if (kind === 'roof_flat') {
    const ang = Math.atan2(H, W), sl = Math.hypot(W, H);
    const panel = addBoxSharp(g, sl, 0.12, L + 0.12, roofM, 0, H / 2, 0); panel.rotation.z = ang;
    [-1, 1].forEach(s => {
      addBoxSharp(g, 0.09, 0.16, L + 0.16, trim, s * W / 2, H / 2 + 0.02, 0);
      addBoxSharp(g, W + 0.12, 0.16, 0.09, trim, 0, H / 2 + 0.02, s * (L / 2 + 0.03));
    });
  } else if (kind === 'roof_gable') {
    const ang = Math.atan2(H, W / 2), sl = Math.hypot(W / 2, H);
    [-1, 1].forEach(s => {
      const p = addBoxSharp(g, sl, T, L + 0.14, roofM, s * W / 4, H / 2, 0); p.rotation.z = -s * ang;
      addBoxSharp(g, 0.08, 0.14, L + 0.14, trim, s * W / 2, 0.03, 0);
    });
    [-1, 1].forEach(s => addExtrude([[-W / 2, 0], [W / 2, 0], [0, H]], 0.08, s * (L / 2 - 0.04)));
    addBoxSharp(g, 0.11, 0.09, L + 0.18, trim, 0, H + 0.01, 0);
  } else if (kind === 'roof_shed') {
    const ang = Math.atan2(H, W), sl = Math.hypot(W, H);
    const p = addBoxSharp(g, sl, T, L + 0.14, roofM, 0, H / 2, 0); p.rotation.z = ang;
    [-1, 1].forEach(s => addExtrude([[-W / 2, 0], [W / 2, 0], [W / 2, H]], 0.08, s * (L / 2 - 0.04)));
    addBoxSharp(g, 0.10, 0.12, L + 0.16, trim, W / 2, H, 0);
    addBoxSharp(g, 0.08, 0.14, L + 0.16, trim, -W / 2, 0.03, 0);
  } else if (kind === 'roof_hip') {
    const A = V(-W / 2, 0, -L / 2), B = V(W / 2, 0, -L / 2), C = V(W / 2, 0, L / 2), D = V(-W / 2, 0, L / 2);
    if (L >= W) {
      const r = (L - W) / 2, R1 = V(0, H, -r), R2 = V(0, H, r);
      surf([[A, D, R2], [A, R2, R1], [B, C, R2], [B, R2, R1], [A, B, R1], [D, C, R2]]);
      addBoxSharp(g, 0.11, 0.09, Math.max(0.12, L - W) + 0.14, trim, 0, H + 0.01, 0);
    } else {
      const r = (W - L) / 2, R1 = V(-r, H, 0), R2 = V(r, H, 0);
      surf([[A, B, R2], [A, R2, R1], [D, C, R2], [D, R2, R1], [A, D, R1], [B, C, R2]]);
      addBoxSharp(g, Math.max(0.12, W - L) + 0.14, 0.09, 0.11, trim, 0, H + 0.01, 0);
    }
    [-1, 1].forEach(s => {
      addBoxSharp(g, 0.08, 0.14, L + 0.10, trim, s * W / 2, 0.03, 0);
      addBoxSharp(g, W + 0.10, 0.14, 0.08, trim, 0, 0.03, s * L / 2);
    });
  } else if (kind === 'roof_pyramid') {
    const A = V(-W / 2, 0, -L / 2), B = V(W / 2, 0, -L / 2), C = V(W / 2, 0, L / 2), D = V(-W / 2, 0, L / 2), P = V(0, H, 0);
    surf([[A, B, P], [B, C, P], [C, D, P], [D, A, P]]);
    addBoxSharp(g, 0.12, 0.09, 0.12, trim, 0, H + 0.01, 0);
    [-1, 1].forEach(s => {
      addBoxSharp(g, 0.08, 0.14, L + 0.10, trim, s * W / 2, 0.03, 0);
      addBoxSharp(g, W + 0.10, 0.14, 0.08, trim, 0, 0.03, s * L / 2);
    });
  } else if (kind === 'roof_arch') {
    const N = 20, arc = [];
    for (let i = 0; i <= N; i++) { const th = i / N * Math.PI; arc.push(V(Math.cos(th) * W / 2, Math.sin(th) * H, 0)); }
    const tris = [];
    for (let i = 0; i < N; i++) {
      const p1 = arc[i], p2 = arc[i + 1];
      const a1 = V(p1.x, p1.y, -L / 2), b1 = V(p2.x, p2.y, -L / 2), a2 = V(p1.x, p1.y, L / 2), b2 = V(p2.x, p2.y, L / 2);
      tris.push([a1, b1, b2], [a1, b2, a2]);
      const c1 = V(0, 0, -L / 2), c2 = V(0, 0, L / 2);
      tris.push([c1, a1, b1], [c2, b2, a2]);
    }
    surf(tris);
    [-1, 1].forEach(s => addBoxSharp(g, 0.09, 0.14, L + 0.10, trim, s * W / 2, 0.03, 0));
  }
}

const BOX_LABEL_CACHE = new Map();
function boxLabelTexture(sizeText) {
  const key = 'lbl_' + sizeText;
  if (BOX_LABEL_CACHE.has(key)) return BOX_LABEL_CACHE.get(key);
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const x = c.getContext('2d');
  x.fillStyle = '#f6f3ea'; x.fillRect(0, 0, 256, 160);
  const rnd = _srand(sizeText.length * 31 + 7);
  for (let i = 0; i < 12; i++) {
    const px = rnd() * 256, py = rnd() * 160, r = 10 + rnd() * 40;
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, 'rgba(190,175,145,0.10)'); g.addColorStop(1, 'rgba(190,175,145,0)');
    x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 6.283); x.fill();
  }
  x.strokeStyle = '#cfc7b4'; x.lineWidth = 2; x.strokeRect(3, 3, 250, 154);
  x.fillStyle = '#1f2226'; x.font = 'bold 16px Arial, sans-serif'; x.fillText('ОТГРУЗКА · CARGO', 12, 24);
  x.fillStyle = '#252a31'; x.font = 'bold 19px Arial, sans-serif'; x.fillText(sizeText + ' см', 12, 48);
  x.fillStyle = '#6a6f76';
  for (let i = 0; i < 3; i++) x.fillRect(12, 58 + i * 9, 60 + ((i * 37) % 70), 3);
  x.fillStyle = '#15171a'; let bx = 12; const rnd2 = _srand(sizeText.length * 97 + sizeText.charCodeAt(0) * 13 + 5);
  while (bx < 244) { const bw = 1 + Math.floor(rnd2() * 4); if (rnd2() > 0.42) x.fillRect(bx, 90, bw, 46); bx += bw + 1; }
  x.fillStyle = '#2a2f36'; x.font = 'bold 11px Arial, sans-serif'; x.fillText('UM · UNIVERSAL MOTORS', 12, 151);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  BOX_LABEL_CACHE.set(key, t);
  return t;
}
let _boxMarkTex = null;
function boxMarkTexture() {
  if (_boxMarkTex) return _boxMarkTex;
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 256, 256);
  const ink = 'rgba(56,42,26,0.80)';
  x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = 9; x.lineJoin = 'round'; x.lineCap = 'round';
  // две стрелки вверх
  [-40, 40].forEach(dx => {
    x.beginPath(); x.moveTo(70 + dx, 118); x.lineTo(70 + dx, 176); x.stroke();
    x.beginPath(); x.moveTo(46 + dx, 122); x.lineTo(70 + dx, 78); x.lineTo(94 + dx, 122); x.closePath(); x.fill();
  });
  // бокал (хрупкое)
  x.lineWidth = 8;
  x.beginPath(); x.moveTo(166, 44); x.lineTo(236, 44); x.bezierCurveTo(234, 92, 214, 108, 201, 110); x.bezierCurveTo(188, 108, 168, 92, 166, 44); x.stroke();
  x.beginPath(); x.moveTo(201, 110); x.lineTo(201, 164); x.stroke();
  x.beginPath(); x.moveTo(178, 170); x.lineTo(224, 170); x.stroke();
  // зонтик (беречь от влаги)
  x.beginPath(); x.arc(128, 214, 40, Math.PI, 0); x.closePath(); x.stroke();
  x.beginPath(); x.moveTo(128, 214); x.lineTo(128, 246); x.arc(140, 246, 12, Math.PI, 0, true); x.stroke();
  // надпись
  x.fillStyle = ink; x.font = 'bold 26px Arial, sans-serif'; x.textAlign = 'center';
  x.fillText('ВЕРХ · FRAGILE', 128, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  _boxMarkTex = t; return t;
}
function buildWarehouse(g, kind, main, darkWood, metal, white, dark) {
  const spec = OBJECT_BY_KIND[kind] || {};
  const W = spec.baseW || 0.40, L = spec.baseL || 0.30, H = spec.baseH || 0.30;
  if (kind.includes('pallet')) {
    const board = Math.min(0.024, H * 0.16);
    const blockH = Math.max(0.02, H - board * 2);
    const baseCol = main.color.getStyle();
    const woodA = woodify(mat(baseCol, 0.9));
    const woodB = woodify(mat(new THREE.Color(baseCol).offsetHSL(0, -0.02, 0.05).getStyle(), 0.9));
    const woodC = woodify(mat(new THREE.Color(baseCol).offsetHSL(0, 0, -0.05).getStyle(), 0.9));
    const darkWoodM = woodify(mat('#a87a49', 0.88));
    const boardMats = [woodA, woodB, woodC];
    // нижние доски
    [-L / 2 + 0.05, 0, L / 2 - 0.05].forEach((z, i) => addBoxSharp(g, W, board, 0.10, boardMats[i % 3], 0, board / 2, z));
    // шашки
    [-W / 2 + 0.08, 0, W / 2 - 0.08].forEach(x => {
      [-L / 2 + 0.087, 0, L / 2 - 0.087].forEach(z => addBoxSharp(g, 0.14, blockH, 0.11, darkWoodM, x, board + blockH / 2, z));
    });
    // верхние доски
    const topZ = [];
    for (let i = 0; i < 5; i++) {
      const z = -L / 2 + 0.07 + i * (L - 0.14) / 4; topZ.push(z);
      addBoxSharp(g, W, board, 0.135, boardMats[(i + 1) % 3], 0, H - board / 2, z);
    }
    // шляпки гвоздей
    const nailM = mat('#8d9196', 0.42, 0.78);
    topZ.forEach(z => [-W / 2 + 0.08, 0, W / 2 - 0.08].forEach(x => addCyl(g, 0.0055, 0.0055, 0.0024, nailM, x, H - board + 0.0012, z, 10)));
  } else {
    // картонная коробка: текстура гофрокартона, шов клапанов, скотч с подгибами, этикетка и маркировка
    const boxColor = main.color.getStyle();
    const body = new THREE.MeshStandardMaterial({ color: new THREE.Color(boxColor), roughness: 0.93, metalness: 0 });
    cardboxify(body); body.envMapIntensity = 0.35;
    addBoxSharp(g, W, H, L, body, 0, H / 2, 0);
    // шов между клапанами
    addBoxSharp(g, 0.0045, 0.0012, L - 0.001, mat('#5d452a', 0.96), 0, H + 0.0006, 0);
    // упаковочный скотч: по верху вдоль Z + подгибы на торцы
    const tapeW = clamp(Math.min(W, L) * 0.16, 0.02, 0.06);
    const tapeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#c9ac74'), roughness: 0.18, metalness: 0.02, transparent: true, opacity: 0.86 });
    tapeMat.envMapIntensity = 1.1;
    addBoxSharp(g, tapeW, 0.0022, L + 0.0006, tapeMat, 0, H + 0.0014, 0);
    const tabH = Math.min(H * 0.16, 0.05);
    [-1, 1].forEach(s => addBoxSharp(g, tapeW, tabH, 0.0022, tapeMat, 0, H - tabH / 2, s * (L / 2 + 0.0011)));
    // скобы степлера по краям скотча
    const stapleM = mat('#9aa0a6', 0.38, 0.8);
    [-1, 1].forEach(s => addBoxSharp(g, tapeW * 0.72, 0.0016, 0.005, stapleM, 0, H + 0.0028, s * (L / 2 - 0.024)));
    // транспортная этикетка со штрихкодом
    const lw = Math.min(W * 0.5, 0.24), lh = Math.min(H * 0.34, 0.15);
    const labelTex = boxLabelTexture(`${Math.round(W * 100)}×${Math.round(L * 100)}×${Math.round(H * 100)}`);
    const lmat = new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.88, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), lmat);
    lab.position.set(W / 2 + 0.0012, H * 0.56, -L * 0.12); lab.rotation.y = Math.PI / 2; g.add(lab);
    // маркировка «верх / хрупкое» на двух гранях
    const mmat = new THREE.MeshStandardMaterial({ map: boxMarkTexture(), transparent: true, roughness: 0.92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const ms = Math.min(H * 0.44, 0.19);
    const mk1 = new THREE.Mesh(new THREE.PlaneGeometry(ms, ms), mmat);
    mk1.position.set(-W * 0.2, H * 0.5, L / 2 + 0.0012); g.add(mk1);
    const mk2 = mk1.clone();
    mk2.position.set(-W / 2 - 0.0012, H * 0.5, -L * 0.16); mk2.rotation.y = -Math.PI / 2; g.add(mk2);
  }
}
function buildStructure(g, kind, main, darkWood, metal, white, dark) {
  const spec = OBJECT_BY_KIND[kind] || {};
  const H = spec.baseH || WALL_H;
  const trim = mat('#c9c4ba', 0.82);
  if (kind.startsWith('column_')) {
    const W = spec.baseW || 0.34, D = spec.baseL || 0.34;
    const isRound = kind.includes('round') || kind.includes('slim') || kind.includes('capital');
    if (kind === 'column_i_metal') {
      addBox(g, W * 0.3, H, D, main, 0, H / 2, 0);
      addBox(g, W, H, 0.035, main, 0, H / 2, D / 2 - 0.018);
      addBox(g, W, H, 0.035, main, 0, H / 2, -D / 2 + 0.018);
      addBox(g, W * 1.25, 0.035, D * 1.1, mat('#5f666c', 0.5, 0.6), 0, 0.018, 0);
      addBox(g, W * 1.25, 0.035, D * 1.1, mat('#5f666c', 0.5, 0.6), 0, H - 0.018, 0);
    } else if (isRound) {
      addCyl(g, W / 2, W / 2, H, main, 0, H / 2, 0, 24);
      if (kind === 'column_capital') {
        addCyl(g, W * 0.72, W * 0.62, 0.12, main, 0, H - 0.06, 0, 24);
        addCyl(g, W * 0.74, W * 0.74, 0.06, trim, 0, 0.03, 0, 24);
        addCyl(g, W * 0.66, W * 0.58, 0.07, main, 0, H - 0.155, 0, 24);
      } else if (kind === 'column_slim_white') {
        addCyl(g, W * 0.65, W * 0.65, 0.05, trim, 0, 0.025, 0, 20);
        addCyl(g, W * 0.65, W * 0.65, 0.05, trim, 0, H - 0.025, 0, 20);
      } else {
        addCyl(g, W * 0.62, W * 0.62, 0.07, trim, 0, 0.035, 0, 20);
        addCyl(g, W * 0.62, W * 0.62, 0.06, trim, 0, H - 0.03, 0, 20);
      }
    } else {
      addBox(g, W, H, D, main, 0, H / 2, 0);
      if (kind === 'column_brick') {
        const mortar = mat('#d2b8a3', 0.9);
        for (let y = 0.22; y < H - 0.1; y += 0.24) {
          addBox(g, W + 0.006, 0.012, D + 0.006, mortar, 0, y, 0);
        }
        addBox(g, W + 0.03, 0.07, D + 0.03, mat('#857565', 0.9), 0, 0.035, 0);
      } else {
        addBox(g, W * 1.14, 0.07, D * 1.14, trim, 0, 0.035, 0);
        addBox(g, W * 1.14, 0.06, D * 1.14, trim, 0, H - 0.03, 0);
      }
      if (kind === 'column_wood') {
        addBox(g, W + 0.012, 0.04, D + 0.012, darkWood, 0, 0.11, 0);
        addBox(g, W + 0.012, 0.04, D + 0.012, darkWood, 0, H - 0.13, 0);
      }
      if (kind === 'column_square_concrete') {
        addBox(g, W * 1.1, 0.1, D * 1.1, mat('#85847f', 0.9), 0, 0.05, 0);
      }
    }
    return;
  }
  if (kind.startsWith('beam_')) {
    // Origin at ceiling level: the beam occupies y from 0 down to -H.
    const L = spec.baseW || 3.0, W = spec.baseL || 0.22;
    if (kind === 'beam_metal_i') {
      addBox(g, L, 0.032, W, main, 0, -0.016, 0);
      addBox(g, L, 0.032, W, main, 0, -H + 0.016, 0);
      addBox(g, L, H - 0.064, 0.036, main, 0, -H / 2, 0);
    } else if (kind === 'beam_metal_round' || kind === 'beam_wood_round') {
      const c = addCyl(g, W / 2, W / 2, L, main, 0, -H / 2, 0, 18);
      c.rotation.z = Math.PI / 2;
    } else if (kind === 'beam_double') {
      addBox(g, L, H, W * 0.36, main, 0, -H / 2, -W * 0.32);
      addBox(g, L, H, W * 0.36, main, 0, -H / 2, W * 0.32);
    } else if (kind === 'beam_led') {
      addBox(g, L, H, W, main, 0, -H / 2, 0);
      addBox(g, L * 0.94, 0.028, W * 0.55, mat('#c9b98f', 0.35, 0.1), 0, -H - 0.012, 0);
      addBox(g, L * 0.97, 0.022, W * 0.75, mat('#fff3d6', 0.3, 0), 0, -H - 0.036, 0);
    } else if (kind === 'beam_concrete') {
      addBox(g, L, H, W, main, 0, -H / 2, 0);
      addBox(g, L + 0.06, 0.04, W + 0.06, mat('#8d8c87', 0.9), 0, -0.02, 0);
    } else {
      addBox(g, L, H, W, main, 0, -H / 2, 0);
      if (kind === 'beam_wood' || kind === 'beam_wood_dark') {
        addBox(g, 0.05, H + 0.006, W + 0.02, darkWood, -L / 2 + 0.025, -H / 2, 0);
        addBox(g, 0.05, H + 0.006, W + 0.02, darkWood, L / 2 - 0.025, -H / 2, 0);
      }
    }
  }
}

/* ---------- расширенные предметы: интерьер, шкафы, кухни, ванные, бра, LED ---------- */
let _mirrorGradTex = null;
function mirrorGradientTexture() {
  if (_mirrorGradTex) return _mirrorGradTex;
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 256, 512);
  gr.addColorStop(0, '#f4fafc'); gr.addColorStop(0.35, '#c7dbe2'); gr.addColorStop(0.62, '#e9f2f4'); gr.addColorStop(1, '#a9c0c9');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 512);
  x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 26; x.beginPath(); x.moveTo(30, 0); x.lineTo(140, 512); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,0.28)'; x.lineWidth = 10; x.beginPath(); x.moveTo(85, 0); x.lineTo(195, 512); x.stroke();
  x.fillStyle = 'rgba(120,150,160,0.18)'; x.beginPath(); x.moveTo(0, 390); x.lineTo(256, 300); x.lineTo(256, 512); x.lineTo(0, 512); x.closePath(); x.fill();
  _mirrorGradTex = new THREE.CanvasTexture(c); _mirrorGradTex.colorSpace = THREE.SRGBColorSpace; return _mirrorGradTex;
}
let _ledGlowTex = null;
function ledGlowTexture() {
  if (_ledGlowTex) return _ledGlowTex;
  const c = document.createElement('canvas'); c.width = 32; c.height = 128;
  const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.22, 'rgba(255,255,255,0.72)');
  gr.addColorStop(0.55, 'rgba(255,255,255,0.28)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 32, 128);
  _ledGlowTex = new THREE.CanvasTexture(c); return _ledGlowTex;
}
function buildLedStrip(g, kind, main, darkWood, metal, white, dark) {
  const col = main.color.getStyle();
  const em = new THREE.MeshStandardMaterial({ color: new THREE.Color(col), emissive: new THREE.Color(col), emissiveIntensity: 3.2, roughness: 0.35, metalness: 0.05 });
  const core = new THREE.MeshBasicMaterial({ color: 0xfff6dc });
  const y = 2.42;
  if (kind === 'led_loop') {
    const h = 0.024, d = 0.035, half = 1.0 - d / 2;
    addBoxSharp(g, 2, h, d, em, 0, y, half);
    addBoxSharp(g, 2, h, d, em, 0, y, -half);
    addBoxSharp(g, d, h, 2, em, half, y, 0);
    addBoxSharp(g, d, h, 2, em, -half, y, 0);
    addBoxSharp(g, 1.98, 0.007, 0.012, core, 0, y + 0.015, half);
    addBoxSharp(g, 1.98, 0.007, 0.012, core, 0, y + 0.015, -half);
    addBoxSharp(g, 0.012, 0.007, 1.98, core, half, y + 0.015, 0);
    addBoxSharp(g, 0.012, 0.007, 1.98, core, -half, y + 0.015, 0);
  } else {
    addBoxSharp(g, 1, 0.026, 0.045, em, 0, y, 0);
    addBoxSharp(g, 0.99, 0.008, 0.014, core, 0, y + 0.019, 0);
  }
  // мягкая цветная подсветка на стенах/плоскостях (аддитивное свечение)
  const gcol = new THREE.Color(col);
  const addGlow = (gw, gh, gx, gy, gz, rotY = 0, op = 0.8) => {
    const gm = new THREE.MeshBasicMaterial({ map: ledGlowTexture(), color: gcol, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(gw, gh), gm);
    m.position.set(gx, gy, gz); m.rotation.y = rotY; m.renderOrder = 6; m.castShadow = false; m.receiveShadow = false;
    g.add(m); return m;
  };
  if (kind === 'led_loop') {
    addGlow(1.96, 1.35, 0, y - 0.69, 0.93, 0, 0.55);
    addGlow(1.96, 1.35, 0, y - 0.69, -0.93, Math.PI, 0.55);
    addGlow(1.96, 1.35, -0.93, y - 0.69, 0, Math.PI / 2, 0.55);
    addGlow(1.96, 1.35, 0.93, y - 0.69, 0, -Math.PI / 2, 0.55);
    [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]].forEach(([lx, lz]) => {
      const pl = new THREE.PointLight(new THREE.Color(col), 18.0, 2.8, 1.2);
      pl.position.set(lx, y - 0.16, lz); g.add(pl);
    });
  } else {
    addGlow(1.0, 1.2, 0, y - 0.61, 0.04, 0, 0.62);
    addGlow(1.0, 1.2, 0, y - 0.61, -0.04, Math.PI, 0.62);
    const pl = new THREE.PointLight(new THREE.Color(col), 15.0, 3.0, 1.2);
    pl.position.set(0, y - 0.16, 0); g.add(pl);
  }
}

function buildInterior50(g, kind, main, darkWood, metal, white, dark) {
  const spec = OBJECT_BY_KIND[kind] || {};
  const W = spec.baseW || 1.2, L = spec.baseL || 0.4, H = spec.baseH || 1.8;
  const idx = parseInt(kind.split('_').pop(), 10) || 1;
  const c0 = new THREE.Color(main.color.getStyle());
  const shade = (dh) => mat(c0.clone().offsetHSL(0, 0, dh).getStyle(), 0.8);
  const fabric = (dh = 0) => fabricify(mat(c0.clone().offsetHSL(0, 0, dh).getStyle(), 0.93));
  const chrome = mat('#c3c7cb', 0.24, 0.85), blackM = mat('#1c1e21', 0.55, 0.2), glassM = new THREE.MeshStandardMaterial({ color: 0xcfe2e6, roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.32, depthWrite: false });
  const wd = woodify(mat('#8a6748', 0.72));
  if (kind.startsWith('int_curtain_')) {
    const rodM = metal;
    const rodY = H - 0.08;
    const rod = addCyl(g, 0.022, 0.022, W, rodM, 0, rodY, 0, 12); rod.rotation.z = Math.PI / 2;
    [-1, 1].forEach(s => { addCyl(g, 0.032, 0.032, 0.045, rodM, s * W / 2, rodY, 0, 12).rotation.z = Math.PI / 2; });
    [-W * 0.42, W * 0.42].forEach(x => addBox(g, 0.045, 0.05, 0.14, rodM, x, rodY, 0.02));
    const n = idx === 6 ? 5 : 9;
    const sheer = idx === 4;
    const foldD = L * 0.26;
    for (let side = -1; side <= 1; side += 2) {
      const px0 = side * (W * 0.5 - W * 0.24);
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1 || 1);
        const x = px0 - W * 0.21 + t * W * 0.42;
        const fold = Math.sin(i * Math.PI) * foldD;
        let hPanel = H - 0.16;
        if (idx === 3 && side > 0) hPanel = H - 0.02;
        if (idx === 4) {
          const m = fabric(0.05); m.transparent = true; m.opacity = 0.42;
          addBox(g, W * 0.055, hPanel, 0.018, m, x, 0.07 + hPanel / 2, fold * 0.35);
        } else if (idx === 6) {
          for (let k = 0; k < 8; k++) addBox(g, W * 0.07, 0.085, 0.04 + Math.sin(k * 1.3) * 0.02, k % 2 ? fabric(0.04) : fabric(-0.04), x, H - 0.22 - k * 0.19, fold * 0.2);
        } else {
          const m = idx === 8 ? (side < 0 ? fabric(0.06) : fabric(-0.1)) : (i % 3 === 1 ? fabric(-0.05) : fabric(0.02));
          addBox(g, W * 0.06, hPanel, 0.05 + Math.abs(fold) * 0.25, m, x, 0.07 + hPanel / 2, fold * 0.35);
        }
        addCyl(g, 0.012, 0.012, 0.03, rodM, x, rodY - 0.03, 0, 8);
      }
    }
    if (idx === 5) addBox(g, W * 0.98, 0.24, 0.08, fabric(-0.08), 0, rodY - 0.12, 0.05);
    if (idx === 1 || idx === 7) {
      addBox(g, 0.1, 0.07, 0.18, fabric(-0.12), -W * 0.34, H * 0.44, 0.03);
      addBox(g, 0.1, 0.07, 0.18, fabric(-0.12), W * 0.34, H * 0.44, 0.03);
    }
    if (idx === 9) { addBox(g, W * 0.92, 0.03, 0.04, metal, 0, rodY + 0.03, 0); addCyl(g, 0.04, 0.04, 0.09, metal, -W * 0.4, rodY + 0.02, 0, 12); }
  } else if (kind.startsWith('int_tv_')) {
    const sw = W * 0.86, sh = sw * (idx === 4 ? 0.64 : 0.57);
    const screenY = Math.max(0.55, H * 0.62);
    if (idx === 6) {
      const caseM = wd;
      addBox(g, W * 0.9, H * 0.55, L * 0.85, caseM, 0, 0.1 + H * 0.275, 0);
      addBox(g, W * 0.68, H * 0.38, 0.02, blackM, -W * 0.06, 0.14 + H * 0.29, L * 0.43 + 0.011);
      const scr = new THREE.MeshStandardMaterial({ color: 0x26323a, roughness: 0.2, metalness: 0.15, emissive: 0x16232c, emissiveIntensity: 0.35 });
      addBox(g, W * 0.63, H * 0.32, 0.012, scr, -W * 0.06, 0.15 + H * 0.29, L * 0.44 + 0.018);
      addCyl(g, 0.028, 0.028, 0.03, chrome, W * 0.36, 0.2 + H * 0.3, L * 0.44, 14).rotation.x = Math.PI / 2;
      addCyl(g, 0.028, 0.028, 0.03, chrome, W * 0.36, 0.12 + H * 0.3, L * 0.44, 14).rotation.x = Math.PI / 2;
      [-0.3, 0, 0.3].forEach((x, i) => addBox(g, W * 0.22, 0.012, 0.01, mat('#3a3027', 0.8), x * W, 0.08 + H * 0.06, L * 0.44));
    } else {
      const stand = idx === 5;
      if (stand) { addBox(g, W, 0.48, L * 0.95, wd, 0, 0.26, 0); addBox(g, W * 0.95, 0.03, L * 0.86, mat('#7a6a58', 0.5), 0, 0.515, 0); }
      else if (idx === 8) { addBox(g, W * 0.38, 0.08, L * 0.7, darkWood, 0, 0.05, 0); addCyl(g, 0.035, 0.045, screenY - 0.4, metal, 0, 0.1 + (screenY - 0.4) / 2, 0, 12); }
      else { addBox(g, W * 0.42, 0.035, L * 0.55, blackM, 0, 0.025, 0); addBox(g, 0.07, 0.16, 0.07, blackM, 0, 0.11, 0); addBox(g, W * 0.16, 0.025, L * 0.5, blackM, 0, 0.2, 0); }
      const y0 = stand ? 0.62 : 0.28;
      addBox(g, sw, sh, 0.055, blackM, 0, y0 + sh / 2, 0);
      const scr = new THREE.MeshStandardMaterial({ color: 0x1a2228, roughness: 0.16, metalness: 0.35, emissive: 0x22323c, emissiveIntensity: 0.35 });
      addBox(g, sw - 0.045, sh - 0.045, 0.02, scr, 0, y0 + sh / 2, 0.034);
      addBox(g, sw * 0.16, 0.014, 0.012, mat('#7c858c', 0.4, 0.5), 0, y0 + 0.012, 0.041);
      if (idx === 7) { addBox(g, sw * 0.8, 0.07, 0.12, blackM, 0, y0 - 0.08, 0.04); addBox(g, sw * 0.72, 0.018, 0.09, mat('#4d565d', 0.5), 0, y0 - 0.04, 0.045); }
      if (idx === 5) { addBox(g, W * 0.5, 0.05, 0.05, blackM, 0, 0.56, 0); }
      if (idx === 2) { const bar = addCyl(g, 0.012, 0.012, sw, metal, 0, y0 - 0.03, 0); bar.rotation.z = Math.PI / 2; }
    }
  } else if (kind.startsWith('int_mirror_')) {
    const frameM = idx === 2 ? woodify(mat('#3d3a36', 0.66)) : (idx === 4 ? mat('#b48a47', 0.3, 0.76) : (idx === 1 ? woodify(mat('#9a7650', 0.66)) : (idx === 3 ? woodify(mat('#c9b08a', 0.66)) : woodify(darkWood))));
    const glass = new THREE.MeshStandardMaterial({ map: mirrorGradientTexture(), roughness: 0.1, metalness: 0.25, envMapIntensity: 1.2 });
    if (idx === 6) {
      [-1, 0, 1].forEach((s, i) => {
        const ang = s * 0.32, gx = s * W * 0.34;
        const p = new THREE.Group(); p.position.set(gx, 0, 0); p.rotation.y = -ang; g.add(p);
        addBoxSharp(p, W * 0.34, H * 0.9, 0.045, frameM, 0, H * 0.47, 0);
        addBoxSharp(p, W * 0.27, H * 0.82, 0.016, glass, 0, H * 0.48, 0.03);
      });
      addBoxSharp(g, W * 0.95, 0.05, 0.22, frameM, 0, 0.03, 0);
    } else {
      const wf = W * 0.88, hf = H * 0.9, fy = 0.05 + hf / 2;
      addBoxSharp(g, wf, hf, 0.055, frameM, 0, fy, 0);
      addBoxSharp(g, wf - 0.11, hf - 0.11, 0.018, glass, 0, fy, 0.04);
      addBoxSharp(g, wf * 0.94, 0.035, 0.065, frameM, 0, fy + hf / 2 - 0.018, 0.02);
      addBoxSharp(g, wf * 0.94, 0.035, 0.065, frameM, 0, fy - hf / 2 + 0.018, 0.02);
      addBoxSharp(g, 0.05, hf, 0.065, frameM, -wf / 2 + 0.025, fy, 0.02);
      addBoxSharp(g, 0.05, hf, 0.065, frameM, wf / 2 - 0.025, fy, 0.02);
      if (idx === 3) { const arch = new THREE.Mesh(new THREE.TorusGeometry(wf * 0.34, 0.045, 8, 28, Math.PI), frameM); arch.position.set(0, fy + hf / 2, 0.02); arch.castShadow = true; g.add(arch); }
      addBoxSharp(g, wf * 1.08, 0.055, L, frameM, 0, 0.028, 0);
      addBoxSharp(g, wf * 0.94, 0.075, 0.05, frameM, 0, 0.02, L * 0.35);
      if (idx === 5) { addBox(g, wf, 0.035, 0.22, woodify(mat('#9a7650', 0.7)), 0, fy - hf / 2 - 0.02, 0.12); addBox(g, 0.12, 0.16, 0.12, mat('#d8c4a0', 0.6), 0.25, fy - hf / 2 + 0.07, 0.14); }
    }
  } else if (kind.startsWith('int_screen_')) {
    const panels = idx === 4 ? 4 : 3;
    const pw = W / panels;
    for (let i = 0; i < panels; i++) {
      const x = -W / 2 + pw * (i + 0.5), zOff = (i % 2 ? 0.1 : -0.1);
      const p = new THREE.Group(); p.position.set(x, 0, zOff); p.rotation.y = (i % 2 ? -0.22 : 0.22); g.add(p);
      const frameM = idx === 3 ? woodify(mat('#b98e58', 0.72)) : (idx === 2 ? blackM : darkWood);
      addBox(p, pw * 0.92, H * 0.92, 0.045, frameM, 0, H * 0.47, 0);
      const fillM = idx === 2 ? fabric(-0.04) : (idx === 4 ? fabric(0.05) : mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.08).getStyle(), 0.78));
      addBox(p, pw * 0.8, H * 0.8, 0.02, fillM, 0, H * 0.47, 0.032);
      addBox(p, pw * 0.8, 0.035, 0.02, frameM, 0, H * 0.19, 0.034);
      addBox(p, pw * 0.8, 0.035, 0.02, frameM, 0, H * 0.75, 0.034);
      if (idx === 1) for (let k = 0; k < 5; k++) addBox(p, pw * 0.74, 0.025, 0.016, frameM, 0, 0.25 + k * (H * 0.12), 0.04);
    }
    addBox(g, W * 0.97, 0.035, 0.05, darkWood, 0, H * 0.92, 0);
  } else if (kind.startsWith('int_rack_')) {
    const baseM = idx === 4 ? metal : woodify(darkWood);
    addCyl(g, W * 0.28, W * 0.34, 0.035, baseM, 0, 0.018, 0, 20);
    addCyl(g, 0.018, 0.022, H - 0.03, baseM, 0, 0.02 + (H - 0.03) / 2, 0, 12);
    const hookY = H - 0.07;
    if (idx === 2) {
      addCyl(g, W * 0.2, W * 0.24, 0.03, baseM, 0, 0.35, 0, 18);
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; addTube(g, Math.cos(a) * 0.04, 0.36, Math.sin(a) * 0.04, Math.cos(a) * W * 0.2, 0.36, Math.sin(a) * W * 0.2, 0.011, baseM, 6); }
    }
    const hooks = idx === 3 ? 6 : 4;
    for (let i = 0; i < hooks; i++) {
      const a = i * Math.PI * 2 / hooks, x = Math.cos(a) * W * 0.24, z = Math.sin(a) * W * 0.24;
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.011, 7, 14, Math.PI * 1.1), metal); t.position.set(x, hookY - 0.06, z); t.rotation.y = -a; t.rotation.z = -0.3; t.castShadow = true; g.add(t);
      addTube(g, Math.cos(a) * 0.03, hookY, Math.sin(a) * 0.03, x, hookY - 0.01, z, 0.011, metal, 6);
    }
    if (idx === 4) { [0.55, 0.85].forEach(y => addCyl(g, 0.11, 0.11, 0.02, baseM, 0, y, 0, 16)); }
    if (idx === 2) addCyl(g, 0.12, 0.12, 0.03, baseM, 0, H - 0.02, 0, 18);
  } else if (kind.startsWith('int_pouf_')) {
    const m = fabric(0.02), m2 = fabric(-0.06);
    if (idx === 2) {
      addBox(g, W, H * 0.72, L, m, 0, H * 0.4, 0);
      addBox(g, W * 0.94, 0.07, L * 0.94, m2, 0, H * 0.8, 0);
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz]) => addCyl(g, 0.025, 0.025, 0.09, wd, sx * W * 0.38, 0.045, sz * L * 0.38, 10));
      for (let i = 0; i < 3; i++) addCyl(g, 0.016, 0.016, 0.02, mat('#c9a568', 0.4, 0.45), -W * 0.28 + i * W * 0.28, H * 0.42, L / 2 + 0.01, 10).rotation.x = Math.PI / 2;
    } else if (idx === 4) {
      addBox(g, W * 1.25, 0.14, L * 0.9, m, 0, 0.3, 0);
      addBox(g, W * 1.22, 0.1, L * 0.86, m2, 0, 0.42, 0);
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz]) => addCyl(g, 0.022, 0.022, 0.26, wd, sx * W * 0.52, 0.13, sz * L * 0.34, 10));
      addBox(g, W * 0.55, 0.32, 0.13, m, 0.0, 0.56, -L * 0.25); addBox(g, W * 0.55, 0.32, 0.13, m, 0.0, 0.56, L * 0.25);
    } else {
      const r = Math.min(W, L) * 0.5;
      addCyl(g, r * 0.94, r, H * 0.62, m, 0, H * 0.34, 0, 28);
      addCyl(g, r * 0.9, r * 0.94, 0.07, m2, 0, H * 0.69, 0, 28);
      const tor = new THREE.Mesh(new THREE.TorusGeometry(r * 0.92, 0.018, 8, 28), mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, -0.15).getStyle(), 0.65));
      tor.rotation.x = Math.PI / 2; tor.position.set(0, H * 0.74, 0); g.add(tor);
      if (idx === 3) { addBox(g, 0.14, 0.2, 0.035, m2, -r * 0.88, H * 0.6, 0); addBox(g, 0.14, 0.2, 0.035, m2, r * 0.88, H * 0.6, 0); addSphere(g, 0.11, m2, 0, H * 0.82, 0, 1, 0.45, 0.9); }
      if (idx === 1) { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; addCyl(g, 0.025, 0.025, 0.08, mat('#b58a49', 0.35, 0.7), Math.cos(a) * r * 0.72, 0.04, Math.sin(a) * r * 0.72, 10); } }
    }
  } else if (kind.startsWith('int_aqua_')) {
    const glassM2 = new THREE.MeshStandardMaterial({ color: 0xbfdde5, roughness: 0.08, metalness: 0.18, transparent: true, opacity: 0.28, depthWrite: false });
    const standH = idx === 3 ? 0.62 : 0.05;
    if (idx === 3) { addBox(g, W * 0.95, 0.56, L * 0.95, wd, 0, 0.29, 0); addBox(g, W * 0.9, 0.025, L * 0.88, mat('#5f5143', 0.6), 0, 0.575, 0); }
    else { addBox(g, W * 0.94, standH, L * 0.94, idx === 2 ? blackM : darkWood, 0, standH / 2, 0); }
    const gy = standH + 0.02, gh = H - gy - 0.02;
    addBox(g, W, 0.025, L, blackM, 0, gy + 0.012, 0);
    addBox(g, W * 0.96, gh, L * 0.9, glassM2, 0, gy + gh / 2, 0);
    addBox(g, W * 0.05, gh, L * 0.94, glassM2, -W * 0.48, gy + gh / 2, 0);
    addBox(g, W * 0.05, gh, L * 0.94, glassM2, W * 0.48, gy + gh / 2, 0);
    addBox(g, W * 0.96, 0.05, L * 0.92, blackM, 0, gy + gh + 0.02, 0);
    if (idx !== 4) {
      addBox(g, W * 0.9, gh * 0.68, L * 0.82, new THREE.MeshStandardMaterial({ color: 0x5aa0b7, roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.36, depthWrite: false }), 0, gy + gh * 0.38, 0);
      addBox(g, W * 0.88, 0.04, L * 0.8, mat('#c9b28a', 0.92), 0, gy + 0.06, 0);
      for (let i = 0; i < 5; i++) { const fish = addSphere(g, 0.035, mat(['#e58b3d', '#e6c04c', '#d9614d', '#f2a35a'][i % 4], 0.6), -W * 0.28 + i * W * 0.14, gy + gh * 0.38 + (i % 3) * 0.05, (i % 2 ? -0.06 : 0.07), 1.3, 0.65, 0.45); fish.rotation.y = i * 0.7; }
      for (let i = 0; i < 3; i++) addTube(g, -W * 0.25 + i * W * 0.2, gy + 0.08, 0.02, -W * 0.22 + i * W * 0.2, gy + gh * 0.55, 0.03, 0.012, mat('#4f8f5a', 0.8), 6);
    } else {
      addBox(g, W * 0.88, 0.07, L * 0.78, mat('#8a6a4a', 0.95), 0, gy + 0.06, 0);
      for (let i = 0; i < 4; i++) addSphere(g, 0.1, mat('#6f8a55', 0.8), -W * 0.28 + i * W * 0.18, gy + 0.18 + (i % 2) * 0.06, (i % 2 ? 0.06 : -0.05), 1, 0.7, 1);
      const br = addTube(g, 0.1, gy + 0.1, 0.02, 0.08, gy + gh * 0.55, -0.04, 0.025, wd); addSphere(g, 0.1, mat('#6f8a55', 0.8), 0.08, gy + gh * 0.62, -0.04, 0.7, 1.2, 0.7);
    }
  } else if (kind.startsWith('int_art_')) {
    if (idx === 1) {
      addCyl(g, 0.025, 0.03, H * 0.86, wd, -W * 0.26, H * 0.43, 0, 10); addCyl(g, 0.025, 0.03, H * 0.86, wd, W * 0.26, H * 0.43, 0, 10);
      addTube(g, -W * 0.26, H * 0.07, 0.02, 0, H * 0.5, -0.12, 0.022, wd); addTube(g, W * 0.26, H * 0.07, 0.02, 0, H * 0.5, -0.12, 0.022, wd);
      addBox(g, W * 0.82, H * 0.58, 0.035, mat('#f1ece2', 0.9), 0, H * 0.58, 0.04);
      const art = mat(['#c96b52', '#4f7a8a', '#d6a94b', '#6d8b6a'][idx % 4], 0.85);
      addSphere(g, 0.12, art, -W * 0.12, H * 0.62, 0.062, 1.2, 1, 0.15); addBox(g, W * 0.44, 0.035, 0.02, art, W * 0.08, H * 0.44, 0.062);
      addBox(g, W * 0.9, 0.035, 0.09, wd, 0, H * 0.3, 0.02);
    } else if (idx === 3) {
      addBox(g, W, H * 0.9, 0.06, wd, 0, H * 0.47, 0);
      const art = mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.12).getStyle(), 0.84);
      addBox(g, W * 0.86, H * 0.76, 0.025, art, 0, H * 0.47, 0.04);
      addSphere(g, W * 0.24, mat(new THREE.Color(main.color.getStyle()).offsetHSL(0.08, 0.1, -0.12).getStyle(), 0.8), -W * 0.12, H * 0.58, 0.06, 1, 1, 0.18);
      addBox(g, W * 0.5, 0.05, 0.03, mat('#e8dcc8', 0.85), W * 0.1, H * 0.36, 0.06);
      addBox(g, W * 1.03, 0.06, L, wd, 0, 0.03, 0);
    } else if (idx === 4) {
      addBox(g, W * 0.75, H * 0.34, L * 0.75, mat('#d8d2c8', 0.85), 0, H * 0.17, 0);
      addBox(g, W * 0.88, 0.045, L * 0.85, mat('#bfb8ac', 0.82), 0, H * 0.35, 0);
      const ring = new THREE.Mesh(new THREE.TorusKnotGeometry(W * 0.24, 0.055, 48, 9), main); ring.position.set(0, H * 0.69, 0); ring.rotation.x = 0.35; ring.castShadow = true; g.add(ring);
    } else {
      addBox(g, W * 0.9, H * 0.92, 0.045, idx === 2 ? mat('#b48a47', 0.32, 0.72) : darkWood, 0, H * 0.46, 0);
      addBox(g, W * 0.76, H * 0.8, 0.018, mat('#e9e4da', 0.88), 0, H * 0.46, 0.032);
      const art = mat(main.color.getStyle(), 0.82);
      addSphere(g, W * 0.22, art, -W * 0.1, H * 0.55, 0.05, 1.1, 1.1, 0.12);
      addBox(g, W * 0.42, 0.055, 0.02, art, W * 0.1, H * 0.38, 0.05);
      addBox(g, W * 1.06, 0.06, 0.2, idx === 2 ? mat('#b48a47', 0.32, 0.76) : darkWood, 0, 0.03, 0);
    }
  } else if (kind.startsWith('int_fire_')) {
    const surround = idx === 2 ? blackM : woodify(mat('#d9d2c6', 0.7));
    addBox(g, W, H * 0.92, L, surround, 0, H * 0.46, 0);
    addBox(g, W * 0.72, H * 0.48, 0.06, blackM, 0, H * 0.38, L / 2 + 0.025);
    const fireM = new THREE.MeshStandardMaterial({ color: 0xff9a3c, emissive: 0xff7a1a, emissiveIntensity: 2.2, roughness: 0.5 });
    const emberM = new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb347, emissiveIntensity: 2.6, roughness: 0.5 });
    if (idx === 2) {
      addBox(g, W * 0.5, H * 0.55, L * 0.6, glassM, 0, H * 0.5, 0);
      for (let i = 0; i < 4; i++) addSphere(g, 0.1, fireM, -W * 0.15 + i * W * 0.1, H * 0.34 + (i % 2) * 0.12, 0, 0.7, 1.4, 0.45);
      addBox(g, W * 0.8, H * 0.25, L * 0.8, blackM, 0, H * 0.14, 0);
    } else {
      for (let i = 0; i < 5; i++) { const lg = addCyl(g, 0.055, 0.06, W * 0.3, mat('#4a3525', 0.9), -W * 0.14 + (i % 3) * W * 0.14, H * 0.16, L / 2 + 0.06, 9); lg.rotation.z = Math.PI / 2; lg.rotation.y = (i - 2) * 0.16; }
      for (let i = 0; i < 5; i++) addSphere(g, 0.075, fireM, -W * 0.18 + i * W * 0.09, H * 0.27 + (i % 2) * 0.06, L / 2 + 0.075, 0.8, 1.5, 0.35);
      addBox(g, W * 0.76, 0.025, 0.08, emberM, 0, H * 0.14, L / 2 + 0.065);
      addBox(g, W * 1.08, 0.06, L * 1.1, mat('#6b5c4c', 0.8), 0, H * 0.95, 0);
    }
  } else {
    if (idx === 1) {
      addBox(g, W, H * 0.05, L, wd, 0, H * 0.025, 0);
      [0.38, 0.72, 1.08].forEach((y, i) => { addBox(g, W * (0.72 + i * 0.1), 0.035, L * 0.72, wd, 0, y, 0); addCyl(g, 0.07, 0.085, 0.14, i % 2 ? mat('#c6b39a', 0.75) : mat('#a9b6a0', 0.75), -W * 0.2 + i * W * 0.2, y + 0.1, 0, 12); const lf = addSphere(g, 0.11, mat('#4f8557', 0.72), -W * 0.2 + i * W * 0.2, y + 0.24, 0, 0.8, 1.1, 0.8); lf.rotation.z = i * 0.4; });
      [-1, 1].forEach(s => addCyl(g, 0.02, 0.025, H * 0.9, wd, s * W * 0.38, H * 0.45, 0, 10));
    } else if (idx === 2) {
      addCyl(g, W * 0.36, W * 0.42, 0.04, wd, 0, 0.02, 0, 22);
      addCyl(g, W * 0.34, W * 0.35, H * 0.62, metal, 0, H * 0.34, 0, 22);
      const tor = new THREE.Mesh(new THREE.TorusGeometry(W * 0.35, 0.018, 8, 26), metal); tor.rotation.x = Math.PI / 2; tor.position.set(0, H * 0.65, 0); g.add(tor);
      [[-0.16, 0.12, '#3d4b5c'], [0.13, 0.1, '#7d3d43'], [0.0, -0.14, '#3f5c48']].forEach(([x, z, c], i) => { const u = addCyl(g, 0.028, 0.036, H * 0.55, mat(c, 0.86), x, H * 0.5, z, 10); u.rotation.z = i % 2 ? 0.08 : -0.07; addCyl(g, 0.01, 0.01, 0.18, mat('#b58a49', 0.4, 0.65), x + 0.02, H * 0.8, z, 8); });
    } else if (idx === 3) {
      addCyl(g, W * 0.3, W * 0.36, 0.045, wd, 0, 0.022, 0, 22);
      addCyl(g, 0.045, 0.06, H * 0.42, wd, 0, H * 0.25, 0, 12);
      const globe = addSphere(g, W * 0.36, mat('#c9b28a', 0.82), 0, H * 0.64, 0);
      [[0.12, 0.65, 0.24], [-0.16, 0.72, 0.12], [0.05, 0.54, -0.22], [-0.18, 0.58, -0.08]].forEach(([x, y, z]) => addSphere(g, 0.1, mat('#5f8b63', 0.84), x * W, y * H, z * W, 1.2, 0.9, 0.35));
      const arc = new THREE.Mesh(new THREE.TorusGeometry(W * 0.43, 0.018, 8, 26), mat('#b58a49', 0.36, 0.7)); arc.position.set(0, H * 0.64, 0); arc.rotation.x = 0.3; g.add(arc);
    } else {
      addCyl(g, W * 0.36, W * 0.4, 0.06, wd, 0, 0.03, 0, 22);
      const domeMat = new THREE.MeshStandardMaterial({ color: 0xd9e4e3, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.25, depthWrite: false });
      addCyl(g, W * 0.34, W * 0.38, H * 0.62, domeMat, 0, H * 0.36, 0, 22);
      const top = addSphere(g, W * 0.34, domeMat, 0, H * 0.67, 0, 1, 0.35, 1);
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; addTube(g, Math.cos(a) * W * 0.34, 0.06, Math.sin(a) * W * 0.34, Math.cos(a) * W * 0.3, H * 0.68, Math.sin(a) * W * 0.3, 0.006, mat('#b58a49', 0.4, 0.65), 6); }
      addCyl(g, 0.025, 0.03, 0.08, mat('#b58a49', 0.4, 0.65), 0, H * 0.78, 0, 10);
      addTube(g, -W * 0.18, 0.12, 0, 0, H * 0.48, 0, 0.014, wd); addCyl(g, W * 0.2, W * 0.2, 0.02, wd, 0, 0.14, 0, 16);
    }
  }
}

function buildRoomCabinet(g, kind, main, darkWood, metal, white, dark) {
  const spec = OBJECT_BY_KIND[kind] || {};
  const W = spec.baseW || 1.2, L = spec.baseL || 0.58, H = spec.baseH || 2.1;
  const idx = parseInt(kind.split('_').pop(), 10) || 1;
  const body = woodify(main);
  const front = woodify(mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.05).getStyle(), 0.7));
  const panel = woodify(mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, -0.06).getStyle(), 0.74));
  const handle = mat('#c8b48d', 0.34, 0.65), darkM = mat('#1d1f22', 0.5, 0.2), glassC = new THREE.MeshStandardMaterial({ color: 0xcfe0e4, roughness: 0.1, metalness: 0.25, transparent: true, opacity: 0.35 });
  const yy = 0.08;
  addBox(g, W, H - 0.08, L, body, 0, yy + (H - 0.08) / 2, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => addBox(g, 0.055, 0.08, 0.055, darkM, sx * (W / 2 - 0.07), 0.04, sz * (L / 2 - 0.07)));
  addBox(g, W + 0.02, 0.055, L + 0.02, panel, 0, H - 0.025, 0);
  const zf = L / 2 + 0.012;
  if (idx === 1) {
    addBox(g, W * 0.46, H * 0.88, 0.025, front, -W * 0.24, 0.1 + H * 0.46, zf);
    addBox(g, W * 0.46, H * 0.88, 0.025, front, W * 0.24, 0.1 + H * 0.46, zf);
    addBox(g, W * 0.34, H * 0.55, 0.015, new THREE.MeshStandardMaterial({ color: 0xdce8ed, roughness: 0.08, metalness: 0.4 }), W * 0.24, 0.35 + H * 0.45, zf + 0.018);
    [-0.07, 0.07].forEach(dx => addBox(g, 0.022, 0.22, 0.03, handle, dx, H * 0.52, zf + 0.03));
  } else if (idx === 2 || idx === 3) {
    const n = idx === 2 ? 2 : 3;
    for (let i = 0; i < n; i++) {
      const dw = W * 0.44 / n * 1.02, x = -W * 0.44 + (i + 0.5) * (W * 0.94 / n);
      addBox(g, dw, H * 0.88, 0.028, i % 2 ? panel : front, x, 0.1 + H * 0.46, zf + (i % 2 ? 0.018 : 0));
      addBox(g, 0.018, H * 0.22, 0.03, handle, x + (i === 0 ? dw * 0.35 : -dw * 0.35), H * 0.52, zf + 0.04);
    }
  } else if (idx === 4) {
    addBox(g, W * 0.92, H * 0.62, 0.025, front, 0, 0.55 + H * 0.3, zf);
    addBox(g, 0.05, H * 0.16, 0.035, handle, W * 0.28, H * 0.56, zf + 0.03);
    addBox(g, W * 0.42, H * 0.2, 0.02, panel, -W * 0.24, 0.36, zf + 0.03);
    addBox(g, W * 0.42, H * 0.2, 0.02, panel, W * 0.24, 0.36, zf + 0.03);
    addBox(g, W * 0.04, H * 0.9, 0.035, darkM, 0, 0.1 + H * 0.46, zf + 0.02);
  } else if (idx === 5) {
    addBox(g, W * 0.58, H * 0.7, 0.03, front, -W * 0.18, 0.1 + H * 0.35, zf);
    addBox(g, 0.03, H * 0.3, 0.05, handle, -W * 0.1, H * 0.45, zf + 0.04);
    addBox(g, W * 0.24, H * 0.42, 0.03, panel, W * 0.32, 0.1 + H * 0.22, zf);
    for (let i = 0; i < 4; i++) addCyl(g, 0.022, 0.022, 0.09, handle, W * 0.18 + i * W * 0.09, H * 0.58, zf + 0.06, 10);
    addBox(g, W * 0.92, 0.04, 0.22, woodify(mat('#8a6a4a', 0.7)), 0, H * 0.36, zf + 0.1);
  } else if (idx === 6) {
    for (let i = 0; i < 5; i++) {
      const dh = H * 0.155, y = 0.1 + dh * 0.5 + i * dh;
      addBox(g, W * 0.9, dh * 0.86, 0.03, i % 2 ? front : panel, 0, y, zf);
      addBox(g, W * 0.24, 0.022, 0.03, handle, 0, y + dh * 0.2, zf + 0.035);
    }
  } else if (idx === 7) {
    addBox(g, W * 0.46, H * 0.42, 0.03, front, -W * 0.24, 0.1 + H * 0.21, zf);
    addBox(g, W * 0.46, H * 0.42, 0.03, front, W * 0.24, 0.1 + H * 0.21, zf);
    for (let i = 0; i < 3; i++) { const y = 0.52 + H * 0.12 + i * H * 0.14; addBox(g, W * 0.9, H * 0.12, 0.03, panel, 0, y, zf); addBox(g, W * 0.18, 0.022, 0.03, handle, 0, y, zf + 0.035); }
  } else if (idx === 8) {
    addBox(g, W * 0.94, H * 0.16, 0.03, front, 0, H - 0.16, zf);
    addBox(g, W * 0.46, H * 0.66, 0.03, panel, -W * 0.24, 0.12 + H * 0.33, zf);
    addBox(g, W * 0.46, H * 0.66, 0.03, panel, W * 0.24, 0.12 + H * 0.33, zf);
    [-0.07, 0.07].forEach(dx => addBox(g, 0.022, 0.22, 0.03, handle, dx, H * 0.52, zf + 0.04));
  } else if (idx === 9) {
    addBox(g, W * 0.88, H * 0.72, 0.02, glassC, 0, H * 0.47, zf + 0.015);
    for (let i = 0; i < 4; i++) addBox(g, W * 0.86, 0.022, 0.03, front, 0, 0.18 + i * H * 0.17, zf + 0.03);
    addBox(g, 0.02, H * 0.74, 0.035, handle, W * 0.44, H * 0.47, zf + 0.03);
    for (let i = 0; i < 3; i++) addBox(g, W * 0.62, 0.018, 0.02, mat('#fff2cf', 0.35), 0, 0.33 + i * H * 0.17, zf + 0.04);
    addBox(g, W * 0.94, H * 0.14, 0.03, front, 0, 0.1 + H * 0.07 + 0.02, zf);
  } else if (idx === 10) {
    const cA = mat('#8fb4c9', 0.72), cB = mat('#e8c477', 0.72);
    addBox(g, W * 0.46, H * 0.62, 0.03, cA, -W * 0.24, 0.1 + H * 0.36, zf);
    addBox(g, W * 0.46, H * 0.62, 0.03, cB, W * 0.24, 0.1 + H * 0.36, zf);
    for (let i = 0; i < 2; i++) { addBox(g, W * 0.9, H * 0.14, 0.03, front, 0, 0.14 + i * H * 0.2, zf); addBox(g, W * 0.18, 0.03, 0.035, handle, 0, 0.14 + i * H * 0.2, zf + 0.04); }
    [-0.1, 0.1].forEach(dx => addSphere(g, 0.05, mat('#e9d7b2', 0.6), dx, H * 0.47, zf + 0.04));
  } else if (idx === 11) {
    addBox(g, W * 0.9, H * 0.94, 0.028, front, 0, 0.1 + H * 0.47, zf);
    addBox(g, 0.03, H * 0.22, 0.035, handle, W * 0.34, H * 0.55, zf + 0.03);
    addBox(g, W * 0.86, 0.025, 0.03, panel, 0, H * 0.72, zf + 0.025);
  } else {
    addBox(g, W * 0.47, H * 0.9, 0.028, panel, -W * 0.245, 0.1 + H * 0.46, zf + 0.02); addBox(g, W * 0.47, H * 0.9, 0.028, panel, W * 0.245, 0.1 + H * 0.46, zf + 0.02);
    addBox(g, W * 0.78, 0.02, 0.02, handle, 0, H * 0.78, zf - 0.04); addBox(g, W * 0.78, 0.02, 0.02, handle, 0, H * 0.42, zf - 0.04);
    for (let i = 0; i < 5; i++) addBox(g, W * 0.1, H * 0.45, 0.035, mat(['#7a4b45', '#33485a', '#c9a45b', '#485845', '#e2d8c6'][i], 0.88), -W * 0.34 + i * W * 0.12, H * 0.55, -0.03);
    addBox(g, W * 0.9, 0.06, 0.06, darkM, 0, H * 0.78, -0.04);
  }
}

function buildKitchenSet(g, kind, main, darkWood, metal, white, dark) {
  const spec = OBJECT_BY_KIND[kind] || {};
  const W = spec.baseW || 2.6, L = spec.baseL || 1.4, H = spec.baseH || 2.2;
  const idx = parseInt(kind.split('_').pop(), 10) || 1;
  const body = mat(main.color.getStyle(), 0.62), front = mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, idx === 7 ? -0.14 : 0.04).getStyle(), 0.58), darkM = mat('#25282c', 0.5, 0.2), steel = mat('#b9bec2', 0.32, 0.7), topM = idx === 7 ? woodify(mat('#7a5a3c', 0.65)) : mat('#d6d2c9', 0.34, 0.06), glassM = new THREE.MeshStandardMaterial({ color: 0xcfe2e6, roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.3 });
  const hb = 0.86, dBase = 0.56, db = L * 0.5 - 0.05;
  // стеновая панель за гарнитуром — к ней крепятся навесные шкафы (верх панели заподлицо с верхом шкафов)
  addBox(g, W * 0.94, H - 0.08, 0.04, mat(idx === 7 ? '#6d5b48' : '#e2ded4', 0.8), 0, (H - 0.08) / 2, -db - 0.27);
  const drawRun = (x, z, w, d, alongX = true) => {
    addBox(g, alongX ? w : d, hb, alongX ? d : w, body, x, hb / 2, z);
    addBox(g, alongX ? w + 0.03 : d + 0.03, 0.055, alongX ? d + 0.03 : w + 0.03, topM, x, hb + 0.027, z);
    const n = Math.max(2, Math.round((alongX ? w : d) / 0.55));
    for (let i = 0; i < n; i++) {
      if (alongX) {
        const dw = w / n, dx = x - w / 2 + dw * (i + 0.5);
        addBox(g, dw * 0.9, hb * 0.82, 0.025, i % 2 ? front : body, dx, hb * 0.48, z + d / 2 + 0.012);
        addBox(g, 0.018, 0.14, 0.03, steel, dx + (i % 2 ? -dw * 0.32 : dw * 0.32), hb * 0.6, z + d / 2 + 0.035);
      } else {
        const dw = w / n, dz = z - w / 2 + dw * (i + 0.5);
        addBox(g, 0.025, hb * 0.82, dw * 0.9, i % 2 ? front : body, x + d / 2 + 0.012, hb * 0.48, dz);
        addBox(g, 0.03, 0.14, 0.018, steel, x + d / 2 + 0.035, hb * 0.6, dz + (i % 2 ? -dw * 0.32 : dw * 0.32));
      }
    }
  };
  const sinkAt = (x, z) => {
    addBox(g, 0.46, 0.03, 0.34, steel, x, hb + 0.065, z);
    addBox(g, 0.38, 0.025, 0.26, darkM, x, hb + 0.05, z);
    const f = addCyl(g, 0.014, 0.014, 0.22, steel, x, hb + 0.18, z - 0.15, 10); addTube(g, x, hb + 0.29, z - 0.15, x, hb + 0.3, z - 0.03, 0.014, steel, 8);
  };
  const stoveAt = (x, z) => {
    addBox(g, 0.55, 0.025, 0.46, darkM, x, hb + 0.065, z);
    [-0.14, 0.14].forEach(dx => [-0.11, 0.11].forEach(dz => { const b = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 7, 18), steel); b.rotation.x = Math.PI / 2; b.position.set(x + dx, hb + 0.085, z + dz); g.add(b); }));
    addBox(g, 0.45, 0.35, 0.03, darkM, x, hb * 0.5, z + dBase / 2 + 0.025);
    addBox(g, 0.36, 0.24, 0.015, glassM, x, hb * 0.55, z + dBase / 2 + 0.045);
  };
  const upper = (x, y, z, w, d, alongX = true) => {
    addBox(g, alongX ? w : d, 0.68, alongX ? d : w, body, x, y, z);
    const n = Math.max(2, Math.round((alongX ? w : d) / 0.5));
    for (let i = 0; i < n; i++) {
      if (alongX) addBox(g, (w / n) * 0.92, 0.62, 0.025, front, x - w / 2 + (w / n) * (i + 0.5), y, z + d / 2 + 0.012);
      else addBox(g, 0.025, 0.62, (w / n) * 0.92, front, x + d / 2 + 0.012, y, z - w / 2 + (w / n) * (i + 0.5));
    }
  };
  if (idx === 1) {
    drawRun(0, -db, W * 0.94, dBase);
    sinkAt(-W * 0.2, -db); stoveAt(W * 0.22, -db);
    upper(-W * 0.18, H - 0.42, -db - 0.08, W * 0.42, 0.34); upper(W * 0.22, H - 0.42, -db - 0.08, W * 0.4, 0.34);
    addBox(g, W * 0.2, H - 0.75, 0.06, steel, W * 0.38, (H - 0.75) / 2 + 0.1, -db + 0.06);
  } else if (idx === 2) {
    drawRun(0, -db, W * 0.9, dBase);
    drawRun(-W * 0.5 + dBase / 2, 0, L * 0.86, dBase, false);
    sinkAt(-W * 0.15, -db); stoveAt(W * 0.25, -db);
    upper(-W * 0.15, H - 0.42, -db - 0.08, W * 0.44, 0.34); upper(-W * 0.5 + 0.22, H - 0.42, 0.1, L * 0.5, 0.34, false);
  } else if (idx === 3) {
    drawRun(0, -db, W * 0.92, dBase);
    drawRun(-W * 0.5 + dBase / 2, 0, L * 0.9, dBase, false); drawRun(W * 0.5 - dBase / 2, 0, L * 0.9, dBase, false);
    sinkAt(0, -db); stoveAt(-W * 0.28, -db);
    upper(0, H - 0.42, -db - 0.08, W * 0.46, 0.34); upper(-W * 0.5 + 0.22, H - 0.42, 0.05, L * 0.5, 0.34, false); upper(W * 0.5 - 0.22, H - 0.42, 0.05, L * 0.5, 0.34, false);
  } else if (idx === 4) {
    drawRun(0, -db, W * 0.92, dBase); sinkAt(-W * 0.25, -db); stoveAt(W * 0.28, -db);
    upper(-W * 0.25, H - 0.42, -db - 0.08, W * 0.42, 0.34);
    const iw = W * 0.62, id = Math.min(0.9, L * 0.48);
    addBox(g, iw, hb, id, body, 0, hb / 2, 0.15); addBox(g, iw + 0.04, 0.06, id + 0.04, topM, 0, hb + 0.03, 0.15);
    for (let i = 0; i < 4; i++) addBox(g, iw / 4 * 0.88, hb * 0.8, 0.025, i % 2 ? front : body, -iw / 2 + iw / 4 * (i + 0.5), hb * 0.48, 0.15 + id / 2 + 0.012);
    addBox(g, iw * 0.32, 0.01, id * 0.5, darkM, 0.12, hb + 0.065, 0.15);
    [-1, 1].forEach(s => addBox(g, iw * 0.92, 0.035, 0.05, steel, 0, 0.02 + (s > 0 ? 0 : 0), 0.15 + s * (id / 2 - 0.02))); // plinth hints
  } else if (idx === 5) {
    drawRun(-W * 0.08, -db, W * 0.78, dBase); sinkAt(-W * 0.12, -db); stoveAt(W * 0.16, -db);
    upper(-W * 0.08, H - 0.42, -db - 0.08, W * 0.62, 0.34);
    addBox(g, W * 0.2, H - 0.12, dBase, steel, W * 0.38, (H - 0.12) / 2, -db);
    addBox(g, W * 0.18, H * 0.34, 0.03, mat('#d7dbde', 0.35, 0.3), W * 0.38, H * 0.55, -db + dBase / 2 + 0.02);
    addBox(g, W * 0.18, H * 0.38, 0.03, mat('#d7dbde', 0.35, 0.3), W * 0.38, H * 0.2, -db + dBase / 2 + 0.02);
  } else if (idx === 6) {
    drawRun(0, -db, W * 0.9, dBase); sinkAt(-W * 0.18, -db); stoveAt(W * 0.22, -db);
    upper(-W * 0.18, H - 0.42, -db - 0.08, W * 0.4, 0.34);
    addBox(g, W * 0.96, 0.1, 0.42, topM, 0, 1.06, 0.1);
    addBox(g, W * 0.9, 0.06, 0.3, body, 0, 0.98, 0.12);
    [-W * 0.3, 0, W * 0.3].forEach((x, i) => { addCyl(g, 0.18, 0.16, 0.06, front, x, 0.76, 0.28, 18); addCyl(g, 0.03, 0.03, 0.72, steel, x, 0.38, 0.28, 10); addCyl(g, 0.018, 0.018, 0.42, steel, x, 0.32, 0.28, 8).rotation.z = Math.PI / 2; addBox(g, 0.3, 0.05, 0.04, steel, x, 0.76, 0.42); });
  } else if (idx === 7) {
    // Лофт: тёмный корпус, деревянная столешница и опрятные открытые полки на боковинах (без торчащих стоек)
    drawRun(0, -db, W * 0.94, dBase);
    const sw = W * 0.62, sd = 0.3, sy0 = hb + 0.46, sy1 = H - 0.06;
    [-1, 1].forEach(s => addBox(g, 0.035, sy1 - sy0, sd, body, s * (sw / 2 - 0.0175), (sy0 + sy1) / 2, -db - 0.1));
    [0, 1, 2].forEach(i => addBox(g, sw, 0.035, sd, topM, 0, sy0 + (sy1 - sy0) * (i / 2), -db - 0.1));
    addBox(g, sw * 0.3, 0.14, sd * 0.7, mat('#c9a45b', 0.86), -sw * 0.22, sy0 + (sy1 - sy0) * 0.5 + 0.09, -db - 0.1);
    addBox(g, sw * 0.24, 0.12, sd * 0.7, mat('#6d7a6a', 0.86), sw * 0.16, sy0 + 0.065, -db - 0.1);
    stoveAt(W * 0.2, -db); sinkAt(-W * 0.22, -db);
  } else {
    addBox(g, W * 0.94, hb, dBase, body, 0, hb / 2, -db);
    addBox(g, W * 1.02, 0.065, dBase + 0.08, topM, 0, hb + 0.032, -db);
    addBox(g, W * 1.04, 0.09, 0.34, body, 0, H - 0.05, -db - 0.13);
    addBox(g, W * 0.98, 0.05, 0.34, mat('#e9e4da', 0.55), 0, H - 0.12, -db - 0.13);
    const n = 4;
    for (let i = 0; i < n; i++) {
      const dw = W * 0.94 / n, x = -W * 0.47 + dw * (i + 0.5);
      addBox(g, dw * 0.9, hb * 0.8, 0.03, front, x, hb * 0.48, -db + dBase / 2 + 0.015);
      addBox(g, dw * 0.68, hb * 0.62, 0.02, body, x, hb * 0.48, -db + dBase / 2 + 0.032);
      addBox(g, 0.022, 0.13, 0.03, mat('#b58a49', 0.36, 0.7), x + dw * 0.3, hb * 0.56, -db + dBase / 2 + 0.05);
      addBox(g, dw * 0.9, 0.62, 0.03, front, x, H - 0.55, -db - 0.13 + 0.17 + 0.02);
      addBox(g, dw * 0.68, 0.48, 0.02, body, x, H - 0.55, -db - 0.13 + 0.17 + 0.036);
    }
    sinkAt(-W * 0.2, -db); stoveAt(W * 0.22, -db);
  }
}

function buildBathDesign(g, kind, main, darkWood, metal, white, dark) {
  const spec = OBJECT_BY_KIND[kind] || {};
  const W = spec.baseW || 0.9, L = spec.baseL || 0.6, H = spec.baseH || 1.0;
  const idx = parseInt(kind.split('_').pop(), 10) || 1;
  const cer = mat('#f4f2ed', 0.28, 0.02), chrome = mat('#c3c9cd', 0.22, 0.86), darkM = mat('#343a3f', 0.5, 0.3), glassM = new THREE.MeshStandardMaterial({ color: 0xcfe4e8, roughness: 0.06, metalness: 0.2, transparent: true, opacity: 0.24, depthWrite: false }), mainM = mat(main.color.getStyle(), 0.5, 0.25);
  const water = new THREE.MeshStandardMaterial({ color: 0x8fcfe0, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.42 });
  if (idx <= 4) {
    const tw = idx === 3 ? W * 0.92 : W, tl = idx === 3 ? L * 0.92 : L;
    if (idx === 3) { addBox(g, tw, 0.52, 0.12, cer, -tl * 0.1, 0.34, -tw * 0.36); addBox(g, 0.12, 0.52, tw, cer, -tl * 0.55, 0.34, 0); addBox(g, tw, 0.52, 0.12, cer, -tl * 0.1, 0.34, 0); }
    const tub = addBox(g, tw, 0.54, tl, cer, 0, 0.33, 0);
    if (idx === 2) tub.scale.z = 0.92;
    addBox(g, tw - 0.14, 0.03, tl - 0.14, water, 0, 0.612, 0);
    addCyl(g, 0.035, 0.035, 0.012, darkM, 0, 0.632, tl / 2 - 0.18, 16);
    ['#c9c3b8', '#b9b2a5'].forEach((c, i) => { const rim = addBox(g, tw + 0.02, 0.06, 0.07, mat(c, 0.55), 0, 0.63, (i ? 1 : -1) * (tl / 2 - 0.035)); const rim2 = addBox(g, 0.06, 0.06, tl, mat(c, 0.55), (i ? 1 : -1) * (tw / 2 - 0.03), 0.63, 0); });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => addCyl(g, 0.045, 0.055, 0.09, chrome, sx * (tw / 2 - 0.12), 0.045, sz * (tl / 2 - 0.14), 12));
    addTube(g, 0, 0.64, -tl / 2 + 0.05, 0, 0.95, -tl / 2 + 0.05, 0.018, chrome); addTube(g, 0, 0.95, -tl / 2 + 0.05, 0, 0.96, -tl / 2 + 0.22, 0.018, chrome);
    if (idx === 4) { for (let i = 0; i < 6; i++) { const x = -tw * 0.34 + i * tw * 0.14; addCyl(g, 0.018, 0.018, 0.05, chrome, x, 0.45, tl / 2 - 0.09, 10).rotation.x = Math.PI / 2; addCyl(g, 0.018, 0.018, 0.05, chrome, x, 0.45, -tl / 2 + 0.09, 10).rotation.x = Math.PI / 2; addSphere(g, 0.03, mat('#eef6f8', 0.4), x, 0.52, tl / 2 - 0.12); } }
    if (idx === 1) { addCyl(g, 0.16, 0.16, 0.04, wdMat(), 0, 0.63, tl / 2 - 0.1, 16); }
  } else if (idx <= 7) {
    if (idx === 7) {
      addBox(g, W * 0.96, 0.86, 0.2, mat('#e5e1d9', 0.55), 0, 0.58, -L / 2 + 0.12);
      addBox(g, W * 0.7, 0.02, 0.03, chrome, 0, 0.78, -L / 2 + 0.235);
    } else if (idx === 5) {
      addBox(g, W * 0.55, 0.22, 0.02, chrome, 0, H - 0.16, -L / 2 + 0.02);
    } else {
      addBox(g, W * 0.62, H * 0.78, L * 0.34, cer, 0, 0.04 + H * 0.39, -L / 2 + 0.17);
    }
    addBox(g, W * 0.62, 0.34, L * 0.65, cer, 0, 0.19, -L * 0.12);
    const bowl = addCyl(g, W * 0.3, W * 0.24, 0.14, cer, 0, 0.39, 0.02, 28); bowl.scale.z = L / (W * 1.35);
    addCyl(g, W * 0.28, W * 0.28, 0.025, mat('#e9e7e1', 0.3), 0, 0.475, 0.02, 28).scale.z = L / (W * 1.35);
    addBox(g, 0.05, 0.03, 0.08, chrome, 0, 0.5, -L * 0.08);
    addBox(g, W * 0.28, 0.05, L * 0.4, mat('#e6e3dc', 0.5), 0, 0.035, 0);
  } else if (idx === 8) {
    addCyl(g, 0.09, 0.13, 0.58, cer, 0, 0.3, 0, 18);
    const basin = addLathe(g, [[0.001, 0.56], [0.16, 0.58], [0.3, 0.68], [0.34, 0.74], [0.31, 0.78], [0.16, 0.72], [0.001, 0.71]], cer, 28);
    addTube(g, 0, 0.74, -0.12, 0, 0.92, -0.12, 0.016, chrome); addTube(g, 0, 0.92, -0.12, 0, 0.93, 0.02, 0.016, chrome);
    addCyl(g, 0.012, 0.012, 0.09, chrome, -0.12, 0.79, -0.05, 8); addCyl(g, 0.012, 0.012, 0.09, chrome, 0.12, 0.79, -0.05, 8);
  } else if (idx === 9) {
    addBox(g, W, 0.78, L * 0.9, woodify(main), 0, 0.45, 0);
    addBox(g, W, 0.05, L * 0.92, mat('#d6d0c4', 0.32, 0.05), 0, 0.86, 0);
    addBox(g, W * 0.5, 0.12, L * 0.6, cer, -W * 0.18, 0.92, 0);
    addBox(g, W * 0.46, 0.06, L * 0.56, new THREE.MeshStandardMaterial({ color: 0xbfe0e7, roughness: 0.12, transparent: true, opacity: 0.55 }), -W * 0.18, 0.95, 0);
    addTube(g, -W * 0.18, 0.98, -L * 0.16, -W * 0.18, 1.16, -L * 0.16, 0.015, chrome); addTube(g, -W * 0.18, 1.16, -L * 0.16, -W * 0.18, 1.17, 0.0, 0.015, chrome);
    [-1, 1].forEach(s => addBox(g, 0.022, 0.18, 0.03, chrome, s * W * 0.06, 0.56, L * 0.45 + 0.02));
    addBox(g, W * 0.44, 0.16, 0.025, woodify(mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.04).getStyle(), 0.68)), W * 0.24, 0.3, L * 0.45 + 0.02);
    addBox(g, W * 0.44, 0.16, 0.025, woodify(mat(new THREE.Color(main.color.getStyle()).offsetHSL(0, 0, 0.04).getStyle(), 0.68)), W * 0.24, 0.58, L * 0.45 + 0.02);
  } else {
    addBox(g, W, 0.08, L, cer, 0, 0.06, 0);
    addBox(g, W - 0.1, 0.02, L - 0.1, mat('#d2d8da', 0.4), 0, 0.105, 0);
    const gh = H - 0.12;
    if (idx === 10) {
      addBox(g, W * 0.95, gh, 0.022, glassM, 0, 0.1 + gh / 2, -L / 2 + 0.02); addBox(g, 0.022, gh, L * 0.95, glassM, -W / 2 + 0.02, 0.1 + gh / 2, 0); addBox(g, W * 0.95, gh, 0.022, glassM, 0, 0.1 + gh / 2, L / 2 - 0.02);
      addBox(g, W * 0.04, gh, 0.035, chrome, -W / 2 + 0.02, 0.1 + gh / 2, -L / 2 + 0.02); addBox(g, 0.035, gh, 0.04, chrome, W / 2 - 0.02, 0.1 + gh / 2, L / 2 - 0.03);
      addBox(g, 0.03, 0.5, 0.035, chrome, 0.02, 0.95, L / 2 - 0.06);
    } else if (idx === 11) {
      addBox(g, 0.022, gh, L * 0.9, glassM, -W / 2 + 0.03, 0.1 + gh / 2, 0); addBox(g, 0.035, gh, 0.035, chrome, -W / 2 + 0.03, 0.1 + gh / 2, L * 0.45);
      addBox(g, W * 0.94, gh, 0.022, glassM, 0, 0.1 + gh / 2, -L / 2 + 0.02);
    } else {
      addBox(g, W * 0.96, gh, 0.022, glassM, 0, 0.1 + gh / 2, -L / 2 + 0.02); addBox(g, 0.022, gh, L * 0.94, glassM, W / 2 - 0.02, 0.1 + gh / 2, 0);
      addBox(g, W * 0.94, gh, 0.022, glassM, 0, 0.1 + gh / 2, L / 2 - 0.02);
      const head = addCyl(g, 0.16, 0.16, 0.025, chrome, 0.08, 2.08, -0.03, 26); head.rotation.x = Math.PI / 2;
      addTube(g, W / 2 - 0.04, 1.98, 0, 0.08, 2.12, -0.03, 0.02, chrome, 10);
      addBox(g, 0.04, 0.38, 0.06, chrome, W / 2 - 0.06, 1.72, 0);
      addCyl(g, 0.05, 0.05, 0.02, chrome, W / 2 - 0.06, 1.86, 0.045, 16).rotation.x = Math.PI / 2;
    }
    addTube(g, 0, 0.12, 0, 0, 0.3, 0, 0.02, chrome, 8); addCyl(g, 0.07, 0.07, 0.025, chrome, 0, 0.3, 0, 18);
    addBox(g, 0.2, 0.02, 0.2, steelMat(), 0, 0.11, 0);
  }
}
function wdMat() { return woodify(mat('#8a6748', 0.7)); }
function steelMat() { return mat('#aeb4b9', 0.4, 0.55); }

function buildSconce(g, style, w, h, base, col, ghost) {
  const wallFace = WALL_T / 2;
  const redGhost = new THREE.MeshBasicMaterial({ color: 0xE9001C, transparent: true, opacity: 0.35 });
  const mainM = mat(col || '#f2d9a6', 0.4, 0.15);
  if (ghost) { addBox(g, w, h, 0.12, redGhost, 0, base + h / 2, wallFace + 0.06); return; }
  const idx = parseInt((style || 'sc_1').split('_').pop(), 10) || 1;
  const metalM = mat(idx === 6 ? '#b58a49' : (idx === 7 ? '#2a2c30' : '#c3c7cb'), idx === 6 ? 0.3 : 0.3, idx === 6 ? 0.72 : 0.78);
  const glow = new THREE.MeshStandardMaterial({ color: new THREE.Color(col || '#f2d9a6'), emissive: new THREE.Color(col || '#f2d9a6'), emissiveIntensity: 1.9, roughness: 0.55 });
  const cy = base + h * 0.55;
  addCyl(g, 0.055, 0.06, 0.03, metalM, 0, cy, wallFace + 0.015, 18).rotation.x = Math.PI / 2;
  if (idx === 10) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(w * 0.32, 0.022, 10, 32), glow); ring.position.set(0, cy + 0.06, wallFace + 0.12); ring.castShadow = true; g.add(ring);
    addBox(g, 0.035, 0.03, 0.12, metalM, 0, cy + 0.06, wallFace + 0.06);
  } else if (idx === 7) {
    addTube(g, 0, cy, wallFace, 0, cy, wallFace + 0.18, 0.022, metalM, 8); addTube(g, 0, cy, wallFace + 0.18, 0, cy + 0.18, wallFace + 0.18, 0.022, metalM, 8);
    addCyl(g, 0.075, 0.075, 0.22, glow, 0, cy - 0.02, wallFace + 0.28, 18);
    for (let i = 0; i < 4; i++) { const cg = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.008, 6, 16), metalM); cg.position.set(0, cy - 0.11 + i * 0.06, wallFace + 0.28); cg.rotation.x = Math.PI / 2; g.add(cg); }
  } else if (idx === 12) {
    addBox(g, 0.045, 0.045, 0.3, metalM, 0, cy + 0.04, wallFace + 0.15); addBox(g, 0.045, 0.22, 0.045, metalM, 0, cy - 0.06, wallFace + 0.3);
    addCyl(g, 0.085, 0.1, 0.17, glow, 0, cy - 0.2, wallFace + 0.3, 18);
  } else if (idx === 5) {
    [-1, 1].forEach(s => { addTube(g, 0, cy, wallFace, s * 0.14, cy + 0.02, wallFace + 0.16, 0.018, metalM, 8); const sh = addCyl(g, 0.075, 0.095, 0.16, glow, s * 0.15, cy - 0.06, wallFace + 0.16, 18); });
  } else {
    addTube(g, 0, cy, wallFace + 0.02, 0, cy, wallFace + 0.16, 0.02, metalM, 8);
    if (idx === 1) addCyl(g, 0.09, 0.1, 0.2, glow, 0, cy, wallFace + 0.16, 20);
    else if (idx === 2) addSphere(g, 0.12, glow, 0, cy, wallFace + 0.16, 1, 1, 1);
    else if (idx === 3) { const cone = addCyl(g, 0.06, 0.14, 0.2, glow, 0, cy, wallFace + 0.16, 20); cone.rotation.x = 0; }
    else if (idx === 4) for (let i = 0; i < 5; i++) addCyl(g, 0.11 - i * 0.01, 0.11 - i * 0.01, 0.035, i % 2 ? glow : mat(new THREE.Color(col || '#f2d9a6').offsetHSL(0, 0, -0.08).getStyle(), 0.7), 0, cy - 0.07 + i * 0.035, wallFace + 0.16, 20);
    else if (idx === 6) { addSphere(g, 0.075, glow, 0, cy + 0.02, wallFace + 0.17); addCyl(g, 0.04, 0.045, 0.08, metalM, 0, cy - 0.08, wallFace + 0.16, 14); }
    else if (idx === 8) addBox(g, w * 0.8, 0.055, 0.09, glow, 0, cy, wallFace + 0.15);
    else if (idx === 9) { addCyl(g, 0.045, 0.055, 0.22, glow, 0, cy + 0.02, wallFace + 0.15, 16); addCyl(g, 0.02, 0.02, 0.05, metalM, 0, cy - 0.12, wallFace + 0.15, 10); }
    else { addCyl(g, 0.1, 0.13, 0.18, glow, 0, cy, wallFace + 0.16, 20); }
  }
  const sd = clamp(Math.max(w, h) * 9 + 1.4, 2.4, 8);
  const pl = new THREE.PointLight(new THREE.Color(col || '#f2d9a6'), 1.0 + Math.max(w, h) * 1.4, sd, 2); pl.position.set(0, cy, wallFace + 0.34); g.add(pl);
}

function buildObject(kindRaw, color, opt = null) {
  const itemDef = OBJECT_BY_KIND[kindRaw];
  const kind = KIND_ALIAS[kindRaw] || (itemDef && itemDef.baseKind) || kindRaw;
  const g = new THREE.Group();
  const main = mat(color, 0.74);
  const darkWood = mat('#3a2f25', 0.78);
  const metal = mat('#a7abb0', 0.35, 0.75);
  const white = mat('#ebe7df', 0.85);
  const dark = mat('#1f1f23', 0.55);
  const EXTRA_KINDS = new Set(['table_conf_oval', 'table_conf_long', 'table_coffee_glass', 'chair_conf', 'reception_desk', 'tribune', 'screen_office', 'proj_office', 'speaker_conf', 'water_cooler', 'coffee_machine', 'kettle', 'microwave', 'fridge_mini', 'laptop', 'scanner', 'phone_office', 'speaker_bt', 'trash_bin', 'fire_extinguisher', 'safe', 'coat_rack', 'umbrella_stand', 'file_cabinet4', 'doc_cabinet', 'archive_shelf', 'doc_trays', 'folders', 'archive_box', 'kitchen_set', 'dining_table', 'fridge', 'sink_basin', 'toilet']);
  const NEW_KINDS = new Set(['bath_tub', 'bath_shower', 'bath_shower_walk', 'bath_bidet', 'bath_washer', 'bath_cabinet', 'bath_sink_cabinet', 'kitchen_island', 'kitchen_stove', 'kitchen_pantry', 'kitchen_bar_counter', 'home_fireplace', 'home_console', 'home_shoe_cabinet', 'home_armchair_wing', 'home_tv_console', 'office_pedestal_3', 'office_pedestal_2', 'office_pedestal_door', 'printer_stand', 'office_locker_low', 'office_nightstand', 'office_file_low', 'brand_mug', 'brand_notebook', 'brand_folder', 'brand_desk_flag', 'brand_calendar', 'brand_pen', 'brand_banner', 'brand_sign_floor', 'brand_doormat', 'brand_box', 'brand_umbrella']);
  if (kind.startsWith('roof_')) buildRoof(g, kind, main, darkWood, metal, white, dark, opt || itemDef || {});
  else if (kind === 'led_loop' || kind === 'led_seg') buildLedStrip(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('int_')) buildInterior50(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('cabx_')) buildRoomCabinet(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('kx_')) buildKitchenSet(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('bathx_')) buildBathDesign(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('wh_')) buildWarehouse(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('column_') || kind.startsWith('beam_')) buildStructure(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('stair_')) buildStairs(g, kind, main, darkWood, metal, white, dark);
  else if (EXTRA_KINDS.has(kind)) buildExtra(g, kind, main, darkWood, metal, white, dark);
  else if (NEW_KINDS.has(kind)) buildNewItems(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('table_')) buildTable(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('bed_') || kind === 'daybed') buildBed(g, kind, main, darkWood, metal, white, dark);
  else if (['chair', 'chair_soft', 'chair_arm', 'chair_director', 'chair_office', 'chair_ergo', 'chair_operator', 'chair_visitor', 'stool_round', 'stool_square', 'bar_stool', 'armchair', 'lounge', 'bench', 'pouf', 'sofa2', 'sofa3', 'sofa_l', 'sofa_bed'].includes(kind)) buildSeat(g, kind, main, darkWood, metal, white, dark);
  else if (['wardrobe', 'wardrobe_wide', 'dresser', 'shelf', 'bookshelf', 'cabinet', 'sideboard', 'tv_stand', 'rack', 'chest'].includes(kind)) buildStorage(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('flower_') || ['rug_rect', 'rug_round', 'plant_fig', 'plant_slim', 'tree', 'bush', 'plant_cactus', 'plant_orchid', 'vase', 'vase_floor', 'mirror', 'sculpture', 'basket', 'floor_clock', 'decor_books'].includes(kind)) buildDecor(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('g3_')) buildGen3(g, kind, main, darkWood, metal, white, dark);
  else if (kind === 'printer_office' || kind === 'system_unit' || kind.startsWith('monitor_')) buildEquipment(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('ceil_')) buildCeilingLamp(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('lamp')) buildLamp(g, kind, main, darkWood, metal, white, dark);
  else if (kind.startsWith('vitrine_') || ['shelf_tall', 'shelf_low', 'shelf_open', 'shelf_glass', 'shelf_corner'].includes(kind)) buildShowcase(g, kind, main, darkWood, metal, white, dark);
  else if (['moto_classic', 'moto_sport', 'moto_cruiser', 'atv', 'atv_sport', 'snowmobile', 'snowmobile_touring', 'buggy', 'buggy_sport'].includes(kind)) buildTransport(g, kind, main, darkWood, metal, white, dark);
  else addBox(g, 0.8, 0.8, 0.8, main, 0, 0.4, 0);
  const meta = OBJECT_META[kindRaw] || OBJECT_META[kind];
  if (meta && !['rug_rect', 'rug_round'].includes(kind) && !(OBJECT_BY_KIND[kindRaw] && OBJECT_BY_KIND[kindRaw].ceil)) addBlobShadow(g, meta.radius || 0.4);
  return g;
}

/* ---------- scene rebuild ---------- */
function subtractYIntervals(base, holes) {
  let segs = [[base[0], base[1]]];
  for (const [h1, h2] of holes) {
    const next = [];
    for (const [a, b] of segs) {
      if (h2 <= a || h1 >= b) { next.push([a, b]); continue; }
      if (h1 > a) next.push([a, Math.min(h1, b)]);
      if (h2 < b) next.push([Math.max(h2, a), b]);
    }
    segs = next;
  }
  return segs;
}
function rebuildWalls() {
  shadowDirty = true;
  disposeGroup(wallsGroup);
  wallFadeItems = [];
  let cx = 0, cz = 0, cN = 0;
  let c0x = 0, c0z = 0, c0n = 0;
  for (const w0 of state.walls) { if (!itemShown(w0) || w0.hide) continue; c0x += (w0.x1 + w0.x2) / 2; c0z += (w0.z1 + w0.z2) / 2; c0n++; }
  const center0 = c0n ? { x: c0x / c0n, z: c0z / c0n } : { x: 0, z: 0 };
  for (const w of state.walls) {
    if (!itemShown(w) || w.hide) continue;
    const x1 = w.x1, z1 = w.z1, x2 = w.x2, z2 = w.z2;
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.01) continue;
    // сшивка углов: продлеваем торец на (WALL_T/2)/tan(phi/2), где phi — угол между стенами в этом узле
    const uxw = dx / len, uzw = dz / len;
    const miterExt = (px, pz, vx, vz) => {
      let best = 0;
      for (const w2 of state.walls) {
        if (w2.id === w.id || w2.hide || !itemShown(w2) || levelOf(w2) !== levelOf(w)) continue;
        let ox = null, oz = null;
        if (Math.hypot(w2.x1 - px, w2.z1 - pz) < 0.035) { ox = w2.x2 - w2.x1; oz = w2.z2 - w2.z1; }
        else if (Math.hypot(w2.x2 - px, w2.z2 - pz) < 0.035) { ox = w2.x1 - w2.x2; oz = w2.z1 - w2.z2; }
        if (ox === null) continue;
        const ol = Math.hypot(ox, oz); if (ol < 0.02) continue;
        const cosphi = clamp((vx * ox + vz * oz) / ol, -1, 1);
        const phi = Math.acos(cosphi);
        if (phi < 0.2 || phi > Math.PI - 0.02) continue;
        const e = (WALL_T / 2) / Math.tan(phi / 2);
        if (e > best) best = Math.min(e, 2.0);
      }
      return best;
    };
    const eL = miterExt(x1, z1, uxw, uzw);
    const eR = miterExt(x2, z2, -uxw, -uzw);
    const H = wallHeightOf(w);
    const rotY = Math.atan2(-dz, dx);
    const material = wallMaterialFor(w, len, H);
    // фасад: отдельная отделка на внутреннюю и наружную сторону стены
    const midWx = (x1 + x2) / 2, midWz = (z1 + z2) / 2;
    const localZx = Math.sin(rotY), localZz = Math.cos(rotY);
    const insidePlus = (center0.x - midWx) * localZx + (center0.z - midWz) * localZz >= 0;
    const faceMatFor = (spec) => {
      if (!spec) return material;
      if (spec[0] === '#') return new THREE.MeshStandardMaterial({ color: new THREE.Color(spec), roughness: 0.86, transparent: true, opacity: 1 });
      return wallMaterialFor(Object.assign({}, w, { finish: spec }), len, H);
    };
    const matIn = faceMatFor(w.inFinish || null), matOut = faceMatFor(w.outFinish || null);
    const hasFaces = !!(w.inFinish || w.outFinish) && (matIn !== matOut || matIn !== material);
    const faceMats = hasFaces ? [material, material, material, material, insidePlus ? matIn : matOut, insidePlus ? matOut : matIn] : null;
    const faceExtras = hasFaces ? Array.from(new Set([matIn, matOut].filter(m2 => m2 !== material))) : [];
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8f5ef, roughness: 0.82, transparent: true, opacity: 1 });
    const group = new THREE.Group();
    group.position.set((x1 + x2) / 2, levelBaseY(w.level), (z1 + z2) / 2);
    group.rotation.y = rotY;
    group.userData.wallId = w.id;
    wallsGroup.add(group);
    // проёмы на этой стене — режем стену на куски вокруг них
    const holes = [];
    const roundMasks = [];
    for (const o of state.openings) {
      if (o.wallId !== w.id) continue;
      if (o.type === 'walldecor' || o.cat === 'decor') continue;
      const wid = Math.min(o.width || 0.9, Math.max(0.25, len - 0.06));
      const halfT = (wid / 2 + 0.02) / len;
      const tt = halfT >= 0.5 ? 0.5 : clamp(o.t ?? 0.5, halfT, 1 - halfT);
      const s1 = clamp(tt * len - wid / 2, 0, len), s2 = clamp(tt * len + wid / 2, 0, len);
      const y1 = clamp(o.sill || 0, 0, Math.max(0.1, H - 0.1));
      const y2 = clamp(y1 + (o.height || 2.1), y1 + 0.15, H);
      if (s2 - s1 > 0.03 && y2 - y1 > 0.03) {
        holes.push({ s1, s2, y1, y2 });
        if (o.style === 'round') roundMasks.push({ s: tt * len, wid: s2 - s1, y1, hh: y2 - y1 });
      }
    }
    const xsRaw = [0, len];
    holes.forEach(h => { xsRaw.push(h.s1, h.s2); });
    xsRaw.sort((a, b) => a - b);
    const xs = [];
    for (const v of xsRaw) if (!xs.length || v - xs[xs.length - 1] > 0.004) xs.push(v);
    const addPiece = (xa, xb, ya, yb, matW, depth, cast = true) => {
      const kd = depth / WALL_T;
      const extL = xa <= 0.002 ? eL * kd : 0;
      const extR = xb >= len - 0.002 ? eR * kd : 0;
      const left = xa - extL, right = xb + extR;
      const pw = right - left; if (pw < 0.01) return;
      const mm2 = (faceMats && matW === material) ? faceMats : matW;
      const m = new THREE.Mesh(new THREE.BoxGeometry(pw, yb - ya, depth), mm2);
      m.position.set((left + right) / 2 - len / 2, (ya + yb) / 2, 0);
      m.castShadow = cast; m.receiveShadow = true; m.userData.wallId = w.id;
      group.add(m);
    };
    for (let i = 0; i < xs.length - 1; i++) {
      const xa = xs[i], xb = xs[i + 1]; if (xb - xa < 0.006) continue;
      const mid = (xa + xb) / 2;
      const cover = holes.filter(h => h.s1 <= xa + 0.004 && h.s2 >= xb - 0.004);
      const ys = subtractYIntervals([0, H], cover.map(h => [h.y1, h.y2]));
      for (const [ya, yb] of ys) addPiece(xa, xb, ya, yb, material, WALL_T, true);
      // плинтус: не ставить в проёме двери (проём от пола)
      const doorGap = cover.some(h => h.y1 <= 0.08);
      if (!doorGap) addPiece(xa, xb, 0, 0.1, trimMat, WALL_T + 0.035, true);
    }
    // круглые окна: маскируем углы прямоугольного проёма, оставляя настоящее круглое отверстие
    for (const rm of roundMasks) {
      const hw = rm.wid / 2, hh = rm.hh / 2, erx = hw * 0.996, ery = hh * 0.996;
      const shp = new THREE.Shape();
      shp.moveTo(-hw, 0); shp.lineTo(hw, 0); shp.lineTo(hw, rm.hh); shp.lineTo(-hw, rm.hh); shp.closePath();
      const hole = new THREE.Path(); hole.absellipse(0, hh, erx, ery, 0, Math.PI * 2, true, 0); shp.holes.push(hole);
      const geo = new THREE.ExtrudeGeometry(shp, { depth: WALL_T, bevelEnabled: false, curveSegments: 56 }); geo.translate(0, 0, -WALL_T / 2);
      const mask = new THREE.Mesh(geo, material); mask.position.set(rm.s - len / 2, rm.y1, 0); mask.castShadow = true; mask.receiveShadow = true; mask.userData.wallId = w.id; group.add(mask);
    }
    wallFadeItems.push({ group, wallMaterial: material, trimMaterial: trimMat, w, faces: faceExtras });
    cx += (x1 + x2) / 2; cz += (z1 + z2) / 2; cN++;
  }
  wallsCenter = cN ? { x: cx / cN, z: cz / cN } : { x: 0, z: 0 };
  rebuildRoomLighting();
}


const wallFinishTexCache = new Map();
function makeWallFinishTexture(finish, baseColor) {
  const key = finish + '|' + baseColor;
  if (wallFinishTexCache.has(key)) return wallFinishTexCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = baseColor || '#d9cfc0'; x.fillRect(0, 0, 256, 256);
  const rgba = (a, r = 0, g = 0, b = 0) => `rgba(${r},${g},${b},${a})`;
  if (finish && finish.startsWith('wm_gen_')) {
    const n = Math.max(1, parseInt(finish.slice(7), 10) || 1);
    const fi = (n - 1) % 10, vr = Math.floor((n - 1) / 10);
    const bg = (baseColor || '#e8e4dc').replace('#', '');
    const hx = bg.length === 3 ? bg.split('').map(ch => ch + ch).join('') : bg;
    const cr = parseInt(hx.slice(0, 2), 16) || 232, cg = parseInt(hx.slice(2, 4), 16) || 228, cb = parseInt(hx.slice(4, 6), 16) || 220;
    const sh = (p) => { const t = p < 0 ? 0 : 255, a = Math.abs(p); return `rgb(${Math.round(cr + (t - cr) * a)},${Math.round(cg + (t - cg) * a)},${Math.round(cb + (t - cb) * a)})`; };
    const ink = sh(-0.5), ink2 = sh(-0.28), lite = sh(0.5), mid = sh(0.18);
    const step = [42, 54, 66, 56, 64][vr % 5];
    x.save();
    if (fi === 0) { // плитка
      x.strokeStyle = ink2; x.globalAlpha = 0.55; x.lineWidth = 2;
      for (let i = 0; i <= 256; i += step) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); }
      for (let gy = 0; gy < 256; gy += step) for (let gx = 0; gx < 256; gx += step) { x.fillStyle = (Math.round(gx / step) + Math.round(gy / step)) % 2 ? lite : ink; x.globalAlpha = 0.10; x.fillRect(gx + 2, gy + 2, step - 4, step - 4); }
    } else if (fi === 1) { // кирпич
      x.globalAlpha = 0.6; x.fillStyle = ink2; const bh = step / 2;
      for (let row = 0, y0 = 0; y0 < 256; y0 += bh, row++) { x.fillRect(0, y0, 256, 2); for (let x0 = (row % 2) * step / 2; x0 < 256; x0 += step) x.fillRect(x0, y0, 2, bh); }
      x.globalAlpha = 0.12; for (let i = 0; i < 40; i++) { x.fillStyle = i % 2 ? mid : lite; x.fillRect((i * 53) % 250, ((i * 37) % 250), 30, 14); }
    } else if (fi === 2) { // рейки
      for (let i = 0; i < 256; i += step / 2) { x.globalAlpha = 0.5; x.fillStyle = ink2; x.fillRect(i, 0, 2, 256); x.globalAlpha = 0.16; x.fillStyle = lite; x.fillRect(i + 3, 0, 4, 256); }
    } else if (fi === 3) { // штукатурка
      for (let i = 0; i < 900; i++) { x.globalAlpha = 0.05 + (i % 3) * 0.02; x.fillStyle = i % 2 ? ink : lite; x.fillRect((i * 41) % 256, (i * 73) % 256, 3, 3); }
    } else if (fi === 4) { // бетон
      for (let i = 0; i < 26; i++) { x.globalAlpha = 0.06; x.fillStyle = i % 2 ? ink : lite; x.beginPath(); x.ellipse((i * 61) % 256, (i * 29) % 256, 20 + i % 14, 10 + i % 7, i, 0, 6.283); x.fill(); }
      x.globalAlpha = 0.3; x.fillStyle = ink2; x.fillRect(0, 0, 256, 1); x.fillRect(0, 128, 256, 1);
    } else if (fi === 5) { // мрамор
      for (let k = 0; k < 14; k++) { x.strokeStyle = k % 2 ? lite : ink2; x.globalAlpha = 0.5; x.lineWidth = 1 + (k % 3) * 0.7; x.beginPath(); const x0 = (k * 47) % 256, y0 = (k * 83) % 256; x.moveTo(x0, y0); x.bezierCurveTo(x0 + 40, y0 - 30, x0 + 78, y0 + 40, x0 + 130, y0 + 8); x.stroke(); }
    } else if (fi === 6) { // дерево-рейки
      for (let i = 0; i < 256; i += step) { x.globalAlpha = 0.45; x.fillStyle = ink2; x.fillRect(i, 0, 2, 256); x.globalAlpha = 0.1; x.fillStyle = lite; x.fillRect(i + 4, 0, step - 8, 256); }
      x.globalAlpha = 0.12; x.strokeStyle = ink; x.lineWidth = 1;
      for (let i = 0; i < 20; i++) { const x0 = (i * 37) % 256; x.beginPath(); x.moveTo(x0, 0); x.bezierCurveTo(x0 + 8, 70, x0 - 6, 170, x0 + 4, 256); x.stroke(); }
    } else if (fi === 7) { // микроцемент
      for (let i = 0; i < 18; i++) { x.globalAlpha = 0.08; x.fillStyle = i % 2 ? ink : lite; x.beginPath(); x.ellipse((i * 57) % 256, (i * 91) % 256, 40 + i % 20, 18 + i % 12, i * 0.6, 0, 6.283); x.fill(); }
    } else if (fi === 8) { // клетка
      x.globalAlpha = 0.4; x.fillStyle = ink2; for (let i = 0; i < 256; i += step) { x.fillRect(i, 0, 3, 256); x.fillRect(0, i, 256, 3); }
      x.globalAlpha = 0.14; x.fillStyle = lite; for (let i = step / 2; i < 256; i += step) { x.fillRect(i, 0, 6, 256); x.fillRect(0, i, 256, 6); }
    } else { // панели-квадраты
      x.globalAlpha = 0.4; x.fillStyle = ink2; for (let i = 0; i <= 256; i += 128) { x.fillRect(i, 0, 3, 256); x.fillRect(0, i, 256, 3); }
      x.globalAlpha = 0.1; x.fillStyle = lite; for (let gy = 0; gy < 2; gy++) for (let gx = 0; gx < 2; gx++) x.fillRect(gx * 128 + 8, gy * 128 + 8, 112, 6);
    }
    x.restore(); x.globalAlpha = 1;
  } else if (finish && finish.startsWith('wp_gen_')) {
    const n = Math.max(1, parseInt(finish.slice(7), 10) || 1);
    const fi = (n - 1) % 10, vr = Math.floor((n - 1) / 10);
    const bg = (baseColor || '#d9cfc0').replace('#', '');
    const hx = bg.length === 3 ? bg.split('').map(ch => ch + ch).join('') : bg;
    const cr = parseInt(hx.slice(0, 2), 16) || 210, cg = parseInt(hx.slice(2, 4), 16) || 200, cb = parseInt(hx.slice(4, 6), 16) || 190;
    const sh = (p) => { const t = p < 0 ? 0 : 255, a = Math.abs(p); return `rgb(${Math.round(cr + (t - cr) * a)},${Math.round(cg + (t - cg) * a)},${Math.round(cb + (t - cb) * a)})`; };
    const ink = sh(-0.42), ink2 = sh(-0.24), lite = sh(0.42), mid = sh(0.2);
    const step = [32, 40, 48, 56, 64][vr % 5];
    x.save();
    if (fi === 0) {
      for (let i = -step; i < 256 + step; i += step) { x.globalAlpha = 0.30; x.fillStyle = ink; x.fillRect(i, 0, step * 0.22, 256); x.globalAlpha = 0.25; x.fillStyle = lite; x.fillRect(i + step * 0.32, 0, step * 0.08, 256); if (vr % 2) { x.globalAlpha = 0.4; x.fillStyle = ink2; x.fillRect(i + step * 0.6, 0, 2, 256); } }
    } else if (fi === 1) {
      const r = 4 + vr * 0.6;
      for (let row = 0, y0 = 0; y0 < 256; y0 += step, row++) for (let x0 = (row % 2) * step / 2; x0 < 256 + step; x0 += step) { x.globalAlpha = 0.36; x.fillStyle = ink; x.beginPath(); x.arc(x0, y0, r, 0, 6.283); x.fill(); x.globalAlpha = 0.3; x.fillStyle = lite; x.beginPath(); x.arc(x0 + step / 2, y0 + step / 2, r * 0.55, 0, 6.283); x.fill(); }
    } else if (fi === 2) {
      x.strokeStyle = ink; x.globalAlpha = 0.32; x.lineWidth = 1.5 + vr * 0.25;
      for (let i = -256; i < 512; i += step) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.stroke(); x.beginPath(); x.moveTo(i, 0); x.lineTo(i - 256, 256); x.stroke(); }
      x.fillStyle = lite; x.globalAlpha = 0.55;
      for (let y0 = 0; y0 < 256; y0 += step) for (let x0 = 0; x0 < 256; x0 += step) { x.beginPath(); x.moveTo(x0, y0 - step * 0.22); x.lineTo(x0 + step * 0.22, y0); x.lineTo(x0, y0 + step * 0.22); x.lineTo(x0 - step * 0.22, y0); x.closePath(); x.fill(); }
    } else if (fi === 3) {
      x.strokeStyle = ink; x.lineWidth = 3 + vr; x.globalAlpha = 0.34; const hh = step * 0.55;
      for (let y0 = -hh; y0 < 256 + hh; y0 += hh * 2) { x.beginPath(); for (let x0 = 0; x0 <= 256; x0 += step) { const yy = y0 + ((x0 / step) % 2 ? hh : 0); if (x0 === 0) x.moveTo(x0, yy); else x.lineTo(x0, yy); } x.stroke(); x.strokeStyle = lite; x.beginPath(); for (let x0 = 0; x0 <= 256; x0 += step) { const yy = y0 + hh + ((x0 / step) % 2 ? hh : 0); if (x0 === 0) x.moveTo(x0, yy); else x.lineTo(x0, yy); } x.stroke(); x.strokeStyle = ink; }
    } else if (fi === 4) {
      x.strokeStyle = ink; x.globalAlpha = 0.28; x.lineWidth = 2 + vr * 0.3;
      for (let i = -256; i < 512; i += step) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.stroke(); x.beginPath(); x.moveTo(i, 0); x.lineTo(i - 256, 256); x.stroke(); }
      x.fillStyle = mid; x.globalAlpha = 0.45;
      for (let y0 = 0; y0 < 256; y0 += step) for (let x0 = 0; x0 < 256; x0 += step) { x.beginPath(); x.arc(x0, y0, 2.2 + vr * 0.4, 0, 6.283); x.fill(); }
    } else if (fi === 5) {
      x.strokeStyle = ink; x.lineWidth = 2.2 + vr * 0.3; x.globalAlpha = 0.3;
      for (let row = 0, y0 = 0; y0 < 256 + step; y0 += step * 0.75, row++) {
        const off = (row % 2) * step / 2;
        for (let x0 = -step + off; x0 < 256 + step; x0 += step) { x.beginPath(); x.arc(x0, y0, step / 2, 0, Math.PI); x.stroke(); }
      }
    } else if (fi === 6) {
      for (let k = 0; k < 5 + vr; k++) {
        const y0 = k * 256 / (5 + vr);
        x.strokeStyle = k % 2 ? lite : ink; x.globalAlpha = 0.32; x.lineWidth = 2 + vr * 0.4;
        x.beginPath(); for (let x0 = 0; x0 <= 256; x0 += 4) { const yy = y0 + Math.sin(x0 * 0.055 + k) * 10; if (x0 === 0) x.moveTo(x0, yy); else x.lineTo(x0, yy); } x.stroke();
      }
    } else if (fi === 7) {
      x.fillStyle = ink; x.globalAlpha = 0.32;
      for (let y0 = step / 2; y0 < 256 + step; y0 += step) for (let x0 = (Math.round(y0 / step) % 2) * step / 2; x0 < 256 + step; x0 += step) {
        x.save(); x.translate(x0, y0); x.rotate(Math.PI / 4 + vr * 0.08);
        x.beginPath(); x.ellipse(0, 0, step * 0.34, step * 0.14, 0, 0, 6.283); x.fill();
        x.fillStyle = lite; x.globalAlpha = 0.35; x.beginPath(); x.ellipse(0, 0, step * 0.22, step * 0.06, 0, 0, 6.283); x.fill();
        x.fillStyle = ink; x.globalAlpha = 0.32; x.restore();
      }
    } else if (fi === 8) {
      const rr = step * 0.28;
      for (let y0 = step / 2; y0 < 256 + step; y0 += step) for (let x0 = (Math.round(y0 / step) % 2) * step / 2; x0 < 256 + step; x0 += step) {
        x.fillStyle = ink; x.globalAlpha = 0.32;
        for (let p = 0; p < 5 + (vr % 2); p++) { const a = p * Math.PI * 2 / (5 + (vr % 2)); x.beginPath(); x.ellipse(x0 + Math.cos(a) * rr * 0.7, y0 + Math.sin(a) * rr * 0.7, rr * 0.62, rr * 0.32, a, 0, 6.283); x.fill(); }
        x.fillStyle = lite; x.globalAlpha = 0.75; x.beginPath(); x.arc(x0, y0, rr * 0.34, 0, 6.283); x.fill();
      }
    } else {
      x.globalAlpha = 0.22; x.fillStyle = ink;
      for (let i = 0; i < 256; i += step * 1.6) { x.fillRect(i, 0, step * 0.55, 256); x.fillRect(0, i, 256, step * 0.55); }
      x.globalAlpha = 0.4; x.fillStyle = lite;
      for (let i = step * 0.7; i < 256; i += step * 1.6) { x.fillRect(i, 0, 2, 256); x.fillRect(0, i, 256, 2); }
      if (vr % 2) { x.globalAlpha = 0.32; x.strokeStyle = ink; x.lineWidth = 1.5; for (let i = 0; i < 256; i += step) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + step, 256); x.stroke(); } }
    }
    x.restore(); x.globalAlpha = 1;
  } else if (finish === 'wp_stripe') {
    for (let i = 0; i < 256; i += 32) {
      x.fillStyle = rgba(0.10, 255, 255, 255); x.fillRect(i, 0, 16, 256);
      x.fillStyle = rgba(0.06, 30, 22, 14); x.fillRect(i + 16, 0, 2, 256);
    }
  } else if (finish === 'wp_damask') {
    for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 4; gx++) {
      const cx = 32 + gx * 64 + (gy % 2) * 32, cy = 32 + gy * 64;
      x.save(); x.translate(cx, cy); x.rotate(Math.PI / 4);
      x.strokeStyle = rgba(0.34, 65, 45, 25); x.lineWidth = 2.6;
      x.strokeRect(-11, -11, 22, 22); x.strokeRect(-5, -5, 10, 10);
      x.fillStyle = rgba(0.28, 255, 250, 235); x.beginPath(); x.arc(0, 0, 4, 0, Math.PI * 2); x.fill();
      x.restore();
    }
  } else if (finish === 'wp_geo') {
    x.strokeStyle = rgba(0.22, 40, 48, 44); x.lineWidth = 3;
    for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 4; gx++) {
      const ox = gx * 64, oy = gy * 64;
      x.beginPath(); x.moveTo(ox, oy + 64); x.lineTo(ox + 32, oy); x.lineTo(ox + 64, oy + 64); x.closePath(); x.stroke();
    }
  } else if (finish === 'wp_loft') {
    for (let i = 0; i < 240; i++) {
      x.fillStyle = i % 3 ? rgba(0.05, 255, 255, 255) : rgba(0.05, 30, 25, 18);
      x.fillRect((i * 53) % 256, (i * 97) % 256, 12 + (i * 7) % 34, 5 + (i * 3) % 16);
    }
    x.strokeStyle = rgba(0.08, 40, 30, 20); x.lineWidth = 1;
    for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(0, i * 32 + 12); x.bezierCurveTo(80, i * 32, 170, i * 32 + 24, 256, i * 32 + 8); x.stroke(); }
  } else if (finish === 'wp_linen') {
    for (let i = 0; i < 256; i += 4) { x.fillStyle = rgba(0.05, 255, 255, 255); x.fillRect(i, 0, 1, 256); x.fillStyle = rgba(0.04, 30, 20, 12); x.fillRect(0, i, 256, 1); }
  } else if (finish === 'wp_floral') {
    for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 4; gx++) {
      const cx = 32 + gx * 64 + (gy % 2) * 32, cy = 32 + gy * 64;
      x.strokeStyle = rgba(0.25, 60, 95, 60); x.lineWidth = 2;
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4; x.beginPath(); x.ellipse(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, 5, 3, a, 0, Math.PI * 2); x.stroke(); }
      x.fillStyle = rgba(0.45, 190, 150, 120); x.beginPath(); x.arc(cx, cy, 3, 0, Math.PI * 2); x.fill();
      x.strokeStyle = rgba(0.18, 50, 110, 70); x.beginPath(); x.moveTo(cx, cy + 12); x.quadraticCurveTo(cx + 12, cy + 26, cx, cy + 40); x.stroke();
    }
  } else if (finish === 'tile_subway') {
    const th = 32, tw = 64;
    for (let row = 0; row < 8; row++) {
      const y = row * th, off = row % 2 ? tw / 2 : 0;
      for (let col = -1; col < 5; col++) {
        x.fillStyle = row % 2 ? rgba(0.05, 255, 255, 255) : rgba(0.04, 40, 40, 40);
        x.fillRect(off + col * tw + 2, y + 2, tw - 4, th - 4);
      }
      x.strokeStyle = rgba(0.32, 88, 88, 82); x.lineWidth = 2.6;
      x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke();
      for (let col = -1; col < 5; col++) { const px = off + col * tw; x.beginPath(); x.moveTo(px, y); x.lineTo(px, y + th); x.stroke(); }
    }
  } else if (finish === 'tile_square' || finish === 'tile_marble' || finish === 'tile_wood' || finish === 'tile_brick' || finish === 'tile_mosaic') {
    if (finish === 'tile_mosaic') {
      for (let gy = 0; gy < 16; gy++) for (let gx = 0; gx < 16; gx++) {
        x.fillStyle = ['#b7c8cb', '#8fa9b0', '#d7dfdd', '#6d8b93', '#c5d2d1', '#a1b6b7'][(gx * 7 + gy * 11) % 6];
        x.globalAlpha = 0.55; x.fillRect(gx * 16 + 1, gy * 16 + 1, 14, 14);
      }
      x.globalAlpha = 1;
      x.strokeStyle = rgba(0.3, 240, 240, 235); x.lineWidth = 1;
      for (let i = 0; i <= 256; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); }
    } else if (finish === 'tile_brick') {
      x.strokeStyle = rgba(0.42, 235, 230, 220); x.lineWidth = 3.4;
      for (let row = 0; row < 10; row++) {
        const y = row * 32, off = row % 2 ? 32 : 0;
        x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke();
        for (let col = -1; col < 5; col++) { const px = off + col * 64; x.beginPath(); x.moveTo(px, y); x.lineTo(px, y + 32); x.stroke(); }
      }
      for (let i = 0; i < 80; i++) { x.fillStyle = i % 2 ? rgba(0.08, 255, 230, 210) : rgba(0.06, 40, 15, 10); x.fillRect((i * 71) % 256, (i * 43) % 256, 18, 4); }
    } else if (finish === 'tile_wood') {
      for (let i = 0; i < 256; i += 48) {
        x.fillStyle = rgba(0.05, 238, 210, 170); x.fillRect(i, 0, 42, 256);
        x.strokeStyle = rgba(0.26, 55, 32, 18); x.lineWidth = 2; x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke();
        for (let k = 0; k < 5; k++) { x.strokeStyle = rgba(0.07, 45, 25, 12); x.lineWidth = 1; x.beginPath(); x.moveTo(i + 8 + k * 7, 0); x.bezierCurveTo(i + 14 + k * 6, 80, i + 4 + k * 8, 170, i + 10 + k * 7, 256); x.stroke(); }
      }
    } else {
      const tiles = finish === 'tile_marble' ? 4 : 4;
      x.strokeStyle = rgba(0.30, 110, 110, 105); x.lineWidth = 2.6;
      for (let i = 0; i <= tiles; i++) { const p = i * 256 / tiles; x.beginPath(); x.moveTo(p, 0); x.lineTo(p, 256); x.stroke(); x.beginPath(); x.moveTo(0, p); x.lineTo(256, p); x.stroke(); }
      if (finish === 'tile_marble') {
        x.strokeStyle = rgba(0.18, 115, 120, 125); x.lineWidth = 2;
        for (let k = 0; k < 9; k++) { x.beginPath(); const x0 = (k * 61) % 256, y0 = (k * 37) % 256; x.moveTo(x0, y0); x.bezierCurveTo(x0 + 40, y0 - 30, x0 + 80, y0 + 50, x0 + 130, y0 + 8); x.stroke(); }
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);
  wallFinishTexCache.set(key, tex);
  return tex;
}
function wallMaterialFor(w, len, H = WALL_H) {
  const item = w.finish ? CATALOG.find(x => x.id === w.finish || x.finish === w.finish) : null;
  const finish = w.finish || (item && item.finish) || null;
  if (finish) {
    const base = w.color || (item && item.color) || '#d9cfc0';
    const tex = makeWallFinishTexture(finish, base).clone();
    tex.needsUpdate = true;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(Math.max(1, len / (finish.startsWith('tile') ? 1.0 : 1.2)), Math.max(1, H / (finish.startsWith('tile') ? 1.0 : 1.2)));
    return new THREE.MeshStandardMaterial({ map: tex, color: 0xffffff, roughness: finish.startsWith('tile') ? 0.35 : 0.86, metalness: finish.startsWith('tile') ? 0.04 : 0, transparent: true, opacity: 1 });
  }
  return new THREE.MeshStandardMaterial({ color: new THREE.Color(w.color || '#e8e3d9'), roughness: 0.88, transparent: true, opacity: 1 });
}
function makeFloorTexture(item) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = item.color; x.fillRect(0, 0, 256, 256);
  const pat = item.pattern || (/floor_(gray|slate|concrete|terracotta)/.test(item.id) ? 'tile' : 'planks');
  if (pat === 'plain') {
    x.fillStyle = 'rgba(255,255,255,0.05)'; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = 'rgba(0,0,0,0.07)'; x.lineWidth = 2;
    for (let i = 0; i <= 256; i += 64) { x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); }
    x.fillStyle = 'rgba(0,0,0,0.045)';
    for (let yy = 0; yy < 256; yy += 16) for (let xx = (yy / 16 % 2) * 8; xx < 256; xx += 16) x.fillRect(xx, yy, 2, 2);
  } else if (pat === 'tile') {
    x.strokeStyle = 'rgba(0,0,0,0.14)'; x.lineWidth = 2;
    for (let i = 0; i <= 256; i += 128) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); }
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},0.025)`; x.fillRect((i * 37) % 256, (i * 67) % 256, 10, 3); }
  } else if (pat === 'checker') {
    for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 4; gx++) {
      if ((gx + gy) % 2 === 0) { x.fillStyle = '#33363a'; x.fillRect(gx * 64, gy * 64, 64, 64); }
    }
    x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 1.5;
    for (let i = 0; i <= 256; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); }
  } else if (pat === 'marble') {
    for (let k = 0; k < 16; k++) {
      x.strokeStyle = k % 2 ? 'rgba(255,255,255,.22)' : 'rgba(55,58,64,.10)'; x.lineWidth = 1 + (k % 3);
      x.beginPath(); const x0 = (k * 47) % 256, y0 = (k * 83) % 256;
      x.moveTo(x0, y0); x.bezierCurveTo(x0 + 50, y0 - 35, x0 + 80, y0 + 45, x0 + 140, y0 + 10); x.stroke();
    }
    x.strokeStyle = 'rgba(0,0,0,.10)'; x.lineWidth = 2; x.strokeRect(1, 1, 254, 254);
    x.beginPath(); x.moveTo(128, 0); x.lineTo(128, 256); x.moveTo(0, 128); x.lineTo(256, 128); x.stroke();
  } else if (pat === 'herringbone') {
    for (let gy = 0; gy < 8; gy++) for (let gx = 0; gx < 8; gx++) {
      const ox = gx * 32, oy = gy * 32, flip = (gx + gy) % 2;
      x.save(); x.translate(ox + 16, oy + 16); x.rotate(flip ? Math.PI / 4 : -Math.PI / 4);
      x.fillStyle = flip ? 'rgba(255,230,195,.10)' : 'rgba(40,20,5,.10)';
      x.fillRect(-22, -7, 44, 14);
      x.strokeStyle = 'rgba(40,22,8,.18)'; x.lineWidth = 1; x.strokeRect(-22, -7, 44, 14);
      x.restore();
    }
  } else if (pat === 'terrazzo') {
    for (let i = 0; i < 160; i++) {
      const cols = ['rgba(233,72,60,.36)', 'rgba(45,93,143,.30)', 'rgba(230,183,60,.36)', 'rgba(255,255,255,.42)', 'rgba(40,42,45,.24)'];
      x.fillStyle = cols[i % cols.length]; x.beginPath();
      x.ellipse((i * 53) % 256, (i * 89) % 256, 2 + (i % 5), 1 + (i % 3), i, 0, Math.PI * 2); x.fill();
    }
  } else if (pat === 'carpet') {
    for (let i = 0; i < 900; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.055)' : 'rgba(0,0,0,.06)'; x.fillRect((i * 37) % 256, (i * 67) % 256, 2, 5); }
  } else if (pat === 'stone') {
    for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 4; gx++) {
      x.fillStyle = (gx + gy) % 2 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.06)';
      x.fillRect(gx * 64, gy * 64, 64, 64);
    }
    x.strokeStyle = 'rgba(0,0,0,.17)'; x.lineWidth = 2;
    for (let i = 0; i <= 256; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); }
  } else {
    // planks / паркетная доска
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
function floorRectsWithHoles(x1, z1, x2, z2, holes) {
  const xs = [x1, x2], zs = [z1, z2];
  const hs = [];
  for (const h of holes) {
    const hx1 = Math.max(x1, Math.min(h.x1, h.x2)), hx2 = Math.min(x2, Math.max(h.x1, h.x2));
    const hz1 = Math.max(z1, Math.min(h.z1, h.z2)), hz2 = Math.min(z2, Math.max(h.z1, h.z2));
    if (hx2 - hx1 < 0.01 || hz2 - hz1 < 0.01) continue;
    hs.push({ x1: hx1, x2: hx2, z1: hz1, z2: hz2 });
    xs.push(hx1, hx2); zs.push(hz1, hz2);
  }
  if (!hs.length) return [{ x1, z1, x2, z2 }];
  const uniq = (arr) => { arr.sort((a, b) => a - b); const out = []; for (const v of arr) if (!out.length || v - out[out.length - 1] > 0.004) out.push(v); return out; };
  const ux = uniq(xs), uz = uniq(zs), rects = [];
  for (let i = 0; i < ux.length - 1; i++) for (let j = 0; j < uz.length - 1; j++) {
    const ax1 = ux[i], ax2 = ux[i + 1], az1 = uz[j], az2 = uz[j + 1];
    if (ax2 - ax1 < 0.02 || az2 - az1 < 0.02) continue;
    const mx = (ax1 + ax2) / 2, mz = (az1 + az2) / 2;
    let cut = false;
    for (const h of hs) if (mx > h.x1 && mx < h.x2 && mz > h.z1 && mz < h.z2) { cut = true; break; }
    if (!cut) rects.push({ x1: ax1, z1: az1, x2: ax2, z2: az2 });
  }
  return rects;
}
function rebuildFloors() {
  shadowDirty = true;
  disposeGroup(floorsGroup);
  for (const f of state.floors) {
    if (!itemShown(f)) continue;
    const lv = levelOf(f);
    const base = levelBaseY(lv);
    const thick = lv === 0 ? 0.04 : SLAB_T;
    const cy = lv === 0 ? base + 0.02 : base - thick / 2;
    const x1 = Math.min(f.x1, f.x2), x2 = Math.max(f.x1, f.x2);
    const z1 = Math.min(f.z1, f.z2), z2 = Math.max(f.z1, f.z2);
    if (x2 - x1 < 0.05 || z2 - z1 < 0.05) continue;
    const lvHoles = (state.holes || []).filter(h => levelOf(h) === lv);
    for (const r of floorRectsWithHoles(x1, z1, x2, z2, lvHoles)) {
      const w = r.x2 - r.x1, d = r.z2 - r.z1;
      if (w < 0.02 || d < 0.02) continue;
      const tile = new THREE.Mesh(new THREE.BoxGeometry(w, thick, d), floorMaterialFor(f.mat, w, d));
      tile.position.set((r.x1 + r.x2) / 2, cy, (r.z1 + r.z2) / 2);
      tile.receiveShadow = true; tile.castShadow = false;
      tile.userData.floorId = f.id;
      floorsGroup.add(tile);
    }
  }
  rebuildRoomLighting();
}
function updateOneFloorTile() { rebuildFloors(); }
/* ---------- фундамент: плита по контуру; всё на уровне поднимается на её высоту ---------- */
function clearFndPreview() { if (fndPreview) { scene.remove(fndPreview); disposeGroup(fndPreview); fndPreview = null; } }
function drawFndPreview(pts, cur) {
  clearFndPreview();
  if (!pts || !pts.length) return;
  const h = 0.5;
  const base = levelBaseY(activeLevel) - foundLift(activeLevel);
  const mat = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.95 });
  const grp = new THREE.Group();
  const addSeg = (a, b) => {
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const len = Math.hypot(dx, dz); if (len < 0.02) return;
    const m = new THREE.Mesh(new THREE.BoxGeometry(len + 0.2, h, 0.2), mat);
    m.position.set((a[0] + b[0]) / 2, base + h / 2, (a[1] + b[1]) / 2);
    m.rotation.y = Math.atan2(-dz, dx);
    m.castShadow = true; m.receiveShadow = true;
    grp.add(m);
  };
  for (let i = 0; i < pts.length - 1; i++) addSeg(pts[i], pts[i + 1]);
  if (cur) addSeg(pts[pts.length - 1], [cur.x, cur.z]);
  fndPreview = grp;
  scene.add(grp);
}
function rebuildFoundations() {
  shadowDirty = true;
  disposeGroup(foundationsGroup);
  for (const f of (state.foundations || [])) {
    if (!itemShown(f)) continue;
    const lv = levelOf(f);
    const h = Math.max(0.05, Number(f.h) || 0.5);
    const base = levelBaseY(lv) - foundLift(lv);
    const pts = f.pts || [];
    if (pts.length < 3) continue;
    const shape = new THREE.Shape();
    pts.forEach((p, i) => { const sx = Number(p[0]), sy = -Number(p[1]); if (i) shape.lineTo(sx, sy); else shape.moveTo(sx, sy); });
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshStandardMaterial({ color: f.color || '#9aa0a6', roughness: 0.95, metalness: 0.02, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = base;
    mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.userData.fndId = f.id;
    foundationsGroup.add(mesh);
  }
}
/* ---------- терраса (веранда): пристройка к стене, пол на уровне фундамента, лестницы ---------- */
let currentTerrace = null, terraceGhost = null;
function tcDeckColor(mat) { return mat === 'tile' ? '#b9b2a6' : (mat === 'concrete' ? '#a7abad' : '#b0895f'); }
function terraceTopY(level) { const f = foundLift(level); return f > 0.05 ? Math.max(0.16, levelBaseY(level)) : 0.4; }
function buildTerraceMesh(t) {
  const g = new THREE.Group();
  const topY = terraceTopY(t.level);
  const th = 0.14;
  const deckMat = new THREE.MeshStandardMaterial({ color: tcDeckColor(t.mat), roughness: 0.85 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(t.w, th, t.d), deckMat);
  deck.position.set(0, topY - th / 2, 0);
  deck.castShadow = true; deck.receiveShadow = true; g.add(deck);
  const postMat = new THREE.MeshStandardMaterial({ color: '#7a6a58', roughness: 0.9 });
  const py0 = 0.02, py1 = topY - th;
  if (py1 - py0 > 0.05) {
    for (const x of [-t.w / 2 + 0.12, t.w / 2 - 0.12]) for (const z of [-t.d / 2 + 0.12, t.d / 2 - 0.12]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, py1 - py0, 0.1), postMat);
      p.position.set(x, (py0 + py1) / 2, z); p.castShadow = true; g.add(p);
    }
  }
  if (t.stairs && t.stairs !== 'none' && topY >= 0.28) {
    const n = 3, stepH = topY / (n + 1), stepD = 0.3;
    const stepMat = new THREE.MeshStandardMaterial({ color: tcDeckColor(t.mat), roughness: 0.85 });
    const addStep = (wBox, dBox, hgt, posX, posZ) => {
      const s = new THREE.Mesh(new THREE.BoxGeometry(wBox, hgt, dBox), stepMat);
      s.position.set(posX, hgt / 2, posZ); s.castShadow = true; s.receiveShadow = true; g.add(s);
    };
    if (t.stairs === 'front') {
      const sw = Math.min(1.6, t.w - 0.6);
      for (let i = 1; i <= n; i++) { const hgt = topY - i * stepH; if (hgt > 0.03) addStep(sw, stepD, hgt, 0, t.d / 2 + stepD * (i - 0.5)); }
    }
    const sides = t.stairs === 'both' ? [1, -1] : (t.stairs === 'side' ? [1] : []);
    for (const sx of sides) {
      const sd = Math.min(1.4, t.d - 0.4);
      for (let i = 1; i <= n; i++) { const hgt = topY - i * stepH; if (hgt > 0.03) addStep(stepD, sd, hgt, sx * (t.w / 2 + stepD * (i - 0.5)), 0); }
    }
  }
  return g;
}
function rebuildTerraces() {
  shadowDirty = true;
  disposeGroup(terracesGroup);
  for (const t of (state.terraces || [])) {
    if (!itemShown(t)) continue;
    const g = buildTerraceMesh(t);
    g.position.set(t.x, 0, t.z);
    g.rotation.y = deg(t.rot || 0);
    g.userData.terraceId = t.id;
    terracesGroup.add(g);
  }
}
function clearTerraceGhost() { if (terraceGhost) { scene.remove(terraceGhost); disposeGroup(terraceGhost); terraceGhost = null; } }
function terraceSnapAt(gx, gz) {
  let best = null, bd = 2.0;
  for (const w of activeWalls()) {
    const dx = w.x2 - w.x1, dz = w.z2 - w.z1; const l2 = dx * dx + dz * dz; if (l2 < 0.01) continue;
    let tt = ((gx - w.x1) * dx + (gz - w.z1) * dz) / l2; tt = Math.max(0, Math.min(1, tt));
    const px = w.x1 + dx * tt, pz = w.z1 + dz * tt;
    const d = Math.hypot(gx - px, gz - pz);
    if (d < bd) { bd = d; best = { px, pz, dx, dz, len: Math.sqrt(l2) }; }
  }
  if (!best) return null;
  const ux = best.dx / best.len, uz = best.dz / best.len;
  let nx = -uz, nz = ux;
  const side = (gx - best.px) * nx + (gz - best.pz) * nz;
  let rot = Math.atan2(-uz, ux) * 180 / Math.PI; // local +z смотрит в (nx,nz)
  if (side < 0) { nx = -nx; nz = -nz; rot += 180; }
  return { px: best.px, pz: best.pz, nx, nz, rot };
}
function terracePlacementAt(g) {
  const w = currentTerrace ? (currentTerrace.tw || 4) : 4, d = currentTerrace ? (currentTerrace.td || 2.4) : 2.4;
  const snap = terraceSnapAt(g.x, g.z);
  if (snap) return { x: snap.px + snap.nx * (d / 2), z: snap.pz + snap.nz * (d / 2), rot: snap.rot, w, d, snapped: true };
  return { x: g.x, z: g.z, rot: 0, w, d, snapped: false };
}
function updateTerraceGhost(e) {
  const g = groundHit(e); if (!g) return;
  const pl = terracePlacementAt(g);
  clearTerraceGhost();
  const box = new THREE.Mesh(new THREE.BoxGeometry(pl.w, 0.14, pl.d), new THREE.MeshBasicMaterial({ color: currentTerrace ? tcDeckColor(currentTerrace.tmat) : '#b0895f', transparent: true, opacity: 0.55, depthWrite: false }));
  box.position.set(pl.x, terraceTopY(activeLevel) - 0.07, pl.z);
  box.rotation.y = deg(pl.rot);
  terraceGhost = box; scene.add(box);
}
function placeTerraceFromEvent(e) {
  const g = groundHit(e); if (!g || !currentTerrace) return;
  const pl = terracePlacementAt(g);
  state.terraces = Array.isArray(state.terraces) ? state.terraces : [];
  state.terraces.push({ id: state.nextId++, level: activeLevel, x: pl.x, z: pl.z, rot: pl.rot, w: pl.w, d: pl.d, mat: currentTerrace.tmat, stairs: currentTerrace.tstairs });
  rebuildTerraces(); record(); updateStats();
  showToast(pl.snapped ? 'Терраса пристроена к стене и встала на уровень пола (верх фундамента)' : 'Терраса поставлена', 'ok');
}
let groundGrid = null, gridVisible = true;
function updateGroundGrid() {
  if (!groundGrid) {
    const g = new THREE.GridHelper(50, 50, CARGO_MODE ? 0x4a5160 : 0x8f9dad, CARGO_MODE ? 0x4a5160 : 0x8f9dad);
    g.material.transparent = true; g.material.opacity = CARGO_MODE ? 0.3 : 0.18; g.material.depthWrite = false;
    g.renderOrder = 1;
    groundGrid = g; scene.add(g);
  }
  groundGrid.position.y = 0.012; // сетка всегда лежит на земле (не на полу кузова/террасы/фундамента)
  groundGrid.visible = gridVisible && !walkMode;
}
function foundationEndPoint(start, v) {
  // как у стен: привязка к углу контура (замкнуть/вернуться) или к углам/линиям стен, иначе сетка
  if (fndPts && fndPts.length) {
    let best = null, bd = 0.48;
    for (const p of fndPts) { const d = Math.hypot(p[0] - v.x, p[1] - v.z); if (d < bd) { bd = d; best = p; } }
    if (best) return { x: best[0], z: best[1] };
  }
  return constrainWallEnd(start, v);
}
function wallPanelTitle(isFnd) { const t = document.querySelector('#wallPanel .wp-title'); if (t) t.textContent = isFnd ? 'Фундамент · точный размер' : 'Стена · точный размер'; }
function handleFoundationTap(e) {
  const v = vertexHit(e);
  if (!v || !v.inside) return;
  if (!wallStart) {
    // клик по первой точке — замкнуть контур
    if (fndPts && fndPts.length >= 3 && Math.hypot(v.x - fndPts[0][0], v.z - fndPts[0][1]) < 0.48) { finishFoundation(); return; }
    // клик рядом с концом контура — продолжить от него
    if (fndPts && fndPts.length >= 1) {
      const last = fndPts[fndPts.length - 1];
      if (Math.hypot(v.x - last[0], v.z - last[1]) < 0.48) {
        wallStart = { x: last[0], z: last[1] }; wallExact = null;
        $('wallPanel').hidden = false; wallPanelTitle(true); setWallPanelValues(0, 0);
        syncToolButtons(); return;
      }
      fndPts = null; // начат новый контур — старый черновик сбрасываем
    }
    const sp = snapWallStart(v);
    wallStart = { x: sp.x, z: sp.z }; wallExact = null; fndPts = [[sp.x, sp.z]];
    $('wallPanel').hidden = false; wallPanelTitle(true); setWallPanelValues(0, 0);
    drawFndPreview(fndPts, null);
    showToast(sp.snapped ? 'Фундамент: старт привязан к углу. Кликните конец участка' : 'Фундамент: кликните конец участка или задайте длину в панели');
    syncToolButtons(); return;
  }
  const end = wallExact ? wallEndFromExact(wallStart) : foundationEndPoint(wallStart, v);
  foundationStep(end);
}
function foundationStep(end) {
  if (!wallStart) return;
  if (!fndPts || !fndPts.length) fndPts = [[wallStart.x, wallStart.z]];
  const first = fndPts[0];
  if (fndPts.length >= 3 && Math.hypot(end.x - first[0], end.z - first[1]) < 0.45) { finishFoundation(); return; }
  const last = fndPts[fndPts.length - 1];
  if (Math.hypot(end.x - last[0], end.z - last[1]) < 0.05) return;
  fndPts.push([end.x, end.z]);
  wallStart = null; wallExact = null; // участок завершён — как у стены
  hideWallPanel(); clearWallHelpers();
  drawFndPreview(fndPts, null);
  if (fndPts.length >= 3) showToast('Кликните в первую точку, чтобы замкнуть контур и получить плиту');
  syncToolButtons();
}
function finishFoundation() {
  if (!fndPts || fndPts.length < 3) { fndPts = null; wallStart = null; wallExact = null; clearFndPreview(); hideWallPanel(); syncToolButtons(); return; }
  const pts = fndPts.map(p => [p[0], p[1]]);
  state.foundations = Array.isArray(state.foundations) ? state.foundations : [];
  state.foundations.push({ id: state.nextId++, level: activeLevel, pts, h: 0.5, color: (currentFoundation && currentFoundation.color) || '#9aa0a6' });
  fndPts = null; wallStart = null; wallExact = null; clearFndPreview(); hideWallPanel();
  rebuildAll(); record(); syncToolButtons();
  showToast('Фундамент 0,50 м готов: стены и пол подняты на фундамент. Кликните по плите — измените высоту, длину и ширину', 'ok');
}
function rebuildOpenings() {
  shadowDirty = true;
  disposeGroup(openingsGroup);
  openingAnims.clear(); openingPose.clear(); planSymList.length = 0;
  for (const o of state.openings) {
    if (!itemShown(o)) continue;
    const w = state.walls.find(w => w.id === o.wallId); if (!w) continue;
    const dx = w.x2 - w.x1, dz = w.z2 - w.z1, len = Math.hypot(dx, dz); if (len < 0.08) continue;
    const effW = Math.min(o.width || 0.9, Math.max(0.25, len - 0.06));
    const halfT = (effW / 2 + 0.02) / len;
    const tt = halfT >= 0.5 ? 0.5 : clamp(o.t ?? 0.5, halfT, 1 - halfT);
    o.t = tt;
    const g = buildOpening({ ...o, width: effW, hinge: o.hinge === 'r' ? 'r' : 'l' });
    g.position.set(w.x1 + dx * tt, levelBaseY(o.level), w.z1 + dz * tt);
    g.rotation.y = openingRotY(w, o);
    g.userData.openingId = o.id;
    g.userData.baseSill = o.sill || 0;
    openingsGroup.add(g);
    applyOpeningPose(g, o.open ? 1 : 0, openingSwingSign(o));
    const sym = buildOpeningPlanSymbols(g, o);
    if (sym) { g.add(sym); planSymList.push(sym); }
  }
  planSymVisible = null;
  updatePlanSymbols();
  rebuildRoomLighting();
}
function refreshOpeningGroup(o) {
  const w = state.walls.find(x => x.id === o.wallId); if (!w) return null;
  const g = openingsGroup.children.find(c => c.userData.openingId === o.id); if (!g) return null;
  const dx = w.x2 - w.x1, dz = w.z2 - w.z1;
  const yShift = levelBaseY(o.level) + (o.sill || 0) - (g.userData.baseSill || 0);
  g.position.set(w.x1 + dx * (o.t ?? 0.5), yShift, w.z1 + dz * (o.t ?? 0.5));
  g.rotation.y = openingRotY(w, o);
  return g;
}
/* ---------- двери и окна: открывание створок ---------- */
const openingAnims = new Map();
const openingPose = new Map();
const planSymList = [];
let planSymVisible = null, planSymLock = false;

function openingOperable(o) {
  if (!o) return false;
  const door = o.type === 'door' || o.cat === 'doors';
  const style = o.style || '';
  if (door) {
    if (style === 'sliding') return 'slide';
    if (['office_glass', 'glass', 'full_glass', 'metal_glass', 'solid', 'double', 'loft'].includes(style)) return 'swing';
    return false;
  }
  if (o.type === 'window' || o.cat === 'windows') {
    if (style === 'office' || style === 'wide' || style === 'narrow') return 'swing';
  }
  return false;
}
function wallRoomInsideSign(wall) {
  if (!wall || wall.roomId == null) return 0;
  const f = state.floors.find(fl => fl.roomId === wall.roomId);
  if (!f) return 0;
  const cx = (Math.min(f.x1, f.x2) + Math.max(f.x1, f.x2)) / 2, cz = (Math.min(f.z1, f.z2) + Math.max(f.z1, f.z2)) / 2;
  return wallSideForPoint(wall, cx, cz);
}
function openingInSign(o, wall) {
  if (o && (o.inSign === 1 || o.inSign === -1)) return o.inSign;
  const w = wall || state.walls.find(x => x.id === (o && o.wallId));
  return wallRoomInsideSign(w) || 1;
}
function openingSwingSign(o) {
  const inS = openingInSign(o);
  return o.opensIn === false ? -inS : inS;
}
function applyOpeningPose(g, t, swingSign) {
  const piv = g && g.userData && g.userData.pivots; if (!piv || !piv.length) return;
  const k = clamp(t, 0, 1);
  for (const p of piv) {
    if (p.kind === 'slide') p.g.position.x = p.x0 + (p.dir || 1) * (p.shift || 0) * k;
    else p.g.rotation.y = p.hingeSign * swingSign * (Math.PI / 2) * k;
  }
  if (g.userData && g.userData.openingId != null) openingPose.set(g.userData.openingId, k);
}
function openingGroupById(id) { return openingsGroup.children.find(c => c.userData.openingId === id) || null; }
function toggleOpeningOpen(id) {
  const o = state.openings.find(x => x.id === id); if (!o) return;
  if (!openingOperable(o)) { showToast('Этот элемент не открывается', 'warn'); return; }
  const g = openingGroupById(id); if (!g) return;
  o.open = !o.open;
  const to = o.open ? 1 : 0;
  const from = openingPose.has(id) ? openingPose.get(id) : (to ? 0 : 1);
  openingAnims.set(id, { g, from, to, start: performance.now(), dur: 420, swing: openingSwingSign(o) });
  dirty = true;
  updateInspector();
}
function setOpeningSwing(opensIn) {
  const o = state.openings.find(x => x.id === selectedOpeningId); if (!o) return;
  if (openingOperable(o) !== 'swing') return;
  const wall = state.walls.find(w => w.id === o.wallId);
  if (o.inSign !== 1 && o.inSign !== -1) o.inSign = openingInSign(o, wall);
  o.opensIn = !!opensIn;
  rebuildOpenings(); updateSelectionVisual(); updateInspector(); record();
}
function setOpeningHinge(side) {
  const o = state.openings.find(x => x.id === selectedOpeningId); if (!o) return;
  if (!openingOperable(o)) return;
  const h = side === 'r' ? 'r' : 'l';
  if ((o.hinge === 'r' ? 'r' : 'l') === h) return;
  o.hinge = h;
  rebuildOpenings(); updateSelectionVisual(); updateInspector(); record();
}
function planSymbolMaterial() {
  return new THREE.MeshBasicMaterial({ color: 0xe9001c, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide });
}
function buildOpeningPlanSymbols(g, o) {
  const piv = g && g.userData && g.userData.pivots;
  if (!piv || !piv.length) return null;
  const swing = openingSwingSign(o);
  const sg = new THREE.Group();
  sg.userData.planSym = true;
  const m = planSymbolMaterial();
  const ySym = (o.level || 0) === 0 ? 0.045 : 0.012;
  let any = false;
  for (const p of piv) {
    if (p.kind !== 'swing') continue;
    any = true;
    const len = Math.max(0.25, p.len || 0.8);
    const hs = p.hingeSign;
    const a0 = hs < 0 ? (swing > 0 ? 0 : -Math.PI / 2) : (swing > 0 ? Math.PI / 2 : Math.PI);
    const ring = new THREE.Mesh(new THREE.RingGeometry(Math.max(0.05, len - 0.03), len, 28, 1, a0, Math.PI / 2), m);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(p.x0, ySym, 0);
    sg.add(ring);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, len), m);
    bar.position.set(p.x0, ySym, swing * len / 2);
    sg.add(bar);
  }
  return any ? sg : null;
}
function setPlanSymbolsVisible(v) {
  planSymVisible = v;
  for (const sg of planSymList) { if (sg && sg.visible !== v) sg.visible = v; }
}
function planSymbolsShouldShow() {
  if (walkMode) return false;
  const dx = camera.position.x - controls.target.x, dz = camera.position.z - controls.target.z;
  const dy = camera.position.y - controls.target.y;
  return dy > 1 && dy > Math.hypot(dx, dz) * 2.2;
}
function updatePlanSymbols() {
  if (planSymLock) return;
  const v = planSymbolsShouldShow();
  if (v === planSymVisible) return;
  setPlanSymbolsVisible(v);
}
function safePosNum(v, def = 1) {
  const n = Number(v);
  return (isFinite(n) && n > 0) ? n : def;
}
function objectScaleFor(o) {
  const meta = OBJECT_BY_KIND[o.kind] || {};
  const baseScale = safePosNum(o.scale, 1);
  if (meta.baseH) {
    const bw = safePosNum(meta.baseW, 1), bh = safePosNum(meta.baseH, 1), bl = safePosNum(meta.baseL, 1);
    return {
      x: meta.baseW ? (o.w != null ? safePosNum(o.w, bw) / bw : baseScale) : baseScale,
      y: o.h != null ? safePosNum(o.h, bh) / bh : baseScale,
      z: meta.baseL ? (o.l != null ? safePosNum(o.l, bl) / bl : baseScale) : baseScale
    };
  }
  if (meta.baseW && meta.baseL) {
    return { x: (o.w != null ? safePosNum(o.w, meta.baseW) : meta.baseW) / meta.baseW, y: baseScale, z: (o.l != null ? safePosNum(o.l, meta.baseL) : meta.baseL) / meta.baseL };
  }
  return { x: baseScale, y: baseScale, z: baseScale };
}
function isCeilingKind(kind) { const m = OBJECT_BY_KIND[kind]; return !!(m && m.ceil); }
function isRoofKind(kind) { const m = OBJECT_BY_KIND[kind]; return !!(m && m.cat === 'roofs'); }
function roofSpanFactor(W, kind) { return kind === 'roof_shed' ? W : W / 2; }
function roofPitchFor(obj) {
  const m = OBJECT_BY_KIND[obj.kind] || {};
  const W = Number(obj.w) || m.baseW || 6;
  const H = Number(obj.h) || m.baseH || 1;
  return Math.atan2(H, roofSpanFactor(W, obj.kind)) * 180 / Math.PI;
}
function isElevKind(kind) { const m = OBJECT_BY_KIND[kind]; return !!(m && m.elev); }
function objectBaseY(o) {
  const base = levelBaseY(o.level);
  if (isCeilingKind(o.kind)) return base + WALL_H;
  if (isElevKind(o.kind)) return base + clamp(Number(o.y) || 0, 0, WALL_H - 0.08);
  return base + clamp(Number(o.y) || 0, 0, WALL_H);
}
function findTableTopAt(x, z, ignoreId = null) {
  let best = null;
  for (const o of state.objects) {
    if (o.id === ignoreId) continue;
    if (levelOf(o) !== activeLevel) continue;
    const meta = OBJECT_BY_KIND[o.kind];
    const isTable = meta && (meta.cat === 'tables' || o.kind === 'dining_table');
    if (!isTable) continue;
    const bw = o.w || meta.baseW || 1.2, bl = o.l || meta.baseL || 0.7;
    const a = deg(o.rot || 0), dx = x - o.x, dz = z - o.z;
    const lx = dx * Math.cos(a) - dz * Math.sin(a);
    const lz = dx * Math.sin(a) + dz * Math.cos(a);
    if (Math.abs(lx) <= bw / 2 + 0.04 && Math.abs(lz) <= bl / 2 + 0.04) {
      const top = (o.kind === 'dining_table' ? 0.775 : 0.795) * (o.scale ?? 1);
      if (best === null || top > best) best = top;
    }
  }
  return best;
}
function getRoomBounds() {
  const boundsWalls = state.walls.filter(itemShown);
  if (!boundsWalls.length) return null;
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const w of boundsWalls) {
    for (const [x, z] of [[w.x1, w.z1], [w.x2, w.z2]]) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z); }
  }
  if (!isFinite(minX) || maxX - minX < 0.3 || maxZ - minZ < 0.3) return null;
  return { minX, maxX, minZ, maxZ };
}
/* реальный габарит модели (половина ширины/глубины в базовых координатах) — чтобы предметы
   прижимались к стене вплотную по фактической геометрии, а не по приблизительным размерам из каталога */
const _footCache = new Map();
function objectFootprintHalf(kind, color) {
  if (!kind) return null;
  if (_footCache.has(kind)) return _footCache.get(kind);
  let res = null;
  try {
    if (isRoofKind(kind) || /^(led_|stair_)/.test(kind)) { _footCache.set(kind, null); return null; }
    const g = buildObject(kind, color || '#c8c2b8', null);
    g.updateMatrixWorld(true);
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, n = 0;
    g.traverse(m => {
      if (!m.isMesh || m.visible === false || !m.geometry || !m.geometry.attributes || !m.geometry.attributes.position) return;
      if (m.userData && (m.userData.isBlob || m.userData.noExtent || m.userData.ghost)) return;
      const pos = m.geometry.attributes.position; const e = m.matrixWorld.elements;
      n++;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const wx = e[0] * x + e[4] * y + e[8] * z + e[12];
        const wz = e[2] * x + e[6] * y + e[10] * z + e[14];
        if (wx < minX) minX = wx; if (wx > maxX) maxX = wx;
        if (wz < minZ) minZ = wz; if (wz > maxZ) maxZ = wz;
      }
    });
    if (n > 0 && isFinite(minX) && isFinite(maxX) && maxX > minX && maxZ > minZ) {
      res = { hw: Math.max(Math.abs(minX), Math.abs(maxX)), hl: Math.max(Math.abs(minZ), Math.abs(maxZ)) };
    }
    try { disposeGroup(g); } catch (e2) {}
  } catch (e) { res = null; }
  _footCache.set(kind, res);
  return res;
}
function footprintScaleOf(spec) {
  const meta = OBJECT_BY_KIND[spec.kind] || {};
  const baseScale = safePosNum(spec.scale, 1);
  let sx = meta.baseW ? (spec.w != null ? safePosNum(spec.w, meta.baseW) / meta.baseW : baseScale) : baseScale;
  let sz = meta.baseL && meta.baseW ? (spec.l != null ? safePosNum(spec.l, meta.baseL) / meta.baseL : baseScale) : (meta.baseW ? baseScale : sx);
  return { sx: Math.max(0.05, sx), sz: Math.max(0.05, sz) };
}
function objectExtents(spec) {
  const meta = OBJECT_BY_KIND[spec.kind] || {};
  const a = deg(spec.rot || 0), c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  const real = objectFootprintHalf(spec.kind, spec.color);
  if (real) {
    const { sx, sz } = footprintScaleOf(spec);
    const hw = real.hw * sx, hl = real.hl * sz;
    return { ex: hw * c + hl * s, ez: hw * s + hl * c };
  }
  const explicitW = spec.w || meta.baseW, explicitL = spec.l || meta.baseL;
  const bw = explicitW || meta.footW, bl = explicitL || meta.footL;
  if (bw && bl) {
    const k = (explicitW && explicitL) ? 1 : (spec.scale ?? 1);
    return { ex: (bw * c + bl * s) / 2 * k, ez: (bw * s + bl * c) / 2 * k };
  }
  const r = (OBJECT_META[spec.kind]?.radius || 0.4) * (spec.scale ?? 1);
  return { ex: r, ez: r };
}
function clampToRoom(x, z, spec, prev = null) {
  const { ex, ez } = objectExtents(spec);
  const limX = Math.max(0.05, HALF - ex), limZ = Math.max(0.05, HALF - ez);
  x = clamp(x, -limX, limX); z = clamp(z, -limZ, limZ);
  if (isRoofKind(spec.kind)) return { x, z };
  const lvlWalls = activeWalls();
  if (!lvlWalls.length) return { x, z };
  // Предмет можно ставить в любом месте участка (в т.ч. вне комнаты), но его габарит
  // не должен пересекать стены: выталкиваем footprint из толщины каждой стены.
  // Если задана предыдущая позиция prev — не даём случайно «перепрыгнуть» стену:
  // для перехода на другую сторону нужно утянуть предмет за стену дальше порога.
  const CROSS_T = 0.45;
  for (let iter = 0; iter < 6; iter++) {
    let moved = false;
    for (const w of lvlWalls) {
      const dx = w.x2 - w.x1, dz = w.z2 - w.z1, len = Math.hypot(dx, dz);
      if (len < 0.02) continue;
      const ux = dx / len, uz = dz / len, nx = -uz, nz = ux;
      const eu = ex * Math.abs(ux) + ez * Math.abs(uz);
      const en = ex * Math.abs(nx) + ez * Math.abs(nz);
      const cx = (w.x1 + w.x2) / 2, cz = (w.z1 + w.z2) / 2;
      const rx = x - cx, rz = z - cz;
      const along = rx * ux + rz * uz;
      const normal = rx * nx + rz * nz;
      if (Math.abs(along) >= len / 2 + eu) continue;
      const want = WALL_T / 2 + 0.018 + en + 0.001; // + плинтус (выступает на ~1.8 см внутрь)
      if (Math.abs(normal) >= want) continue;
      let dir = normal >= 0 ? 1 : -1;
      if (prev) {
        const pn = (prev.x - cx) * nx + (prev.z - cz) * nz;
        const ps = pn > 0.001 ? 1 : (pn < -0.001 ? -1 : dir);
        if (ps !== dir) {
          const across = -ps * normal; // насколько цель ушла на чужую сторону от оси стены
          if (across < CROSS_T) dir = ps;
        }
      }
      const delta = dir * want - normal;
      x += nx * delta; z += nz * delta; moved = true;
    }
    x = clamp(x, -limX, limX); z = clamp(z, -limZ, limZ);
    if (!moved) break;
  }
  return { x, z };
}
/* ---------- грузовой кузов: предметы не проходят друг сквозь друга и не вылетают за борт ---------- */
function cargoModeActive() { return !!(state.truck && activeLevel === 0 && !displayAllLevels); }
function cargoSolid(kind) {
  if (isRoofKind(kind) || isCeilingKind(kind) || isElevKind(kind)) return false;
  return !/^(rug_|led_)/.test(String(kind || ''));
}
function cargoOBB(o) {
  const meta = OBJECT_BY_KIND[o.kind] || {};
  const real = objectFootprintHalf(o.kind, o.color);
  let hx, hz;
  if (real) {
    const { sx, sz } = footprintScaleOf(o);
    hx = real.hw * sx; hz = real.hl * sz;
  } else {
    const ew = o.w || meta.baseW || meta.footW, el = o.l || meta.baseL || meta.footL;
    if (ew && el) { const k = (o.w && o.l) ? 1 : (o.scale ?? 1); hx = ew * k / 2; hz = el * k / 2; }
    else { const r = (OBJECT_META[o.kind]?.radius || 0.4) * (o.scale ?? 1); hx = hz = r; }
  }
  const y0 = Math.max(0, Number(o.y) || 0);
  return { cx: Number(o.x) || 0, cz: Number(o.z) || 0, hx, hz, ang: deg(o.rot || 0), y0, y1: y0 + objectApproxHeight(o) };
}
function cargoStackable(o) { const m = OBJECT_BY_KIND[o.kind] || {}; return m.cat === 'warehouse'; }
function pointInCargoOBB(x, z, ob) {
  const c = Math.cos(ob.ang), s = Math.sin(ob.ang);
  const dx = x - ob.cx, dz = z - ob.cz;
  const lx = dx * c - dz * s, lz = dx * s + dz * c;
  return Math.abs(lx) <= ob.hx && Math.abs(lz) <= ob.hz;
}
function cargoSupportY(probe, x, z) {
  // верхняя поверхность под точкой: паллеты и ящики, на которые встаёт предмет
  if (!cargoModeActive()) return 0;
  let top = 0;
  for (const o of state.objects) {
    if (o.id === probe.id || levelOf(o) !== activeLevel || !cargoSolid(o.kind)) continue;
    const ob = cargoOBB(o);
    if (!pointInCargoOBB(x, z, ob)) continue;
    if (ob.y1 > top) top = ob.y1;
  }
  const spec = currentTruckSpec();
  const maxY = Math.max(0, (spec ? spec.H : WALL_H) - objectApproxHeight(probe) - 0.02);
  return Math.min(top, maxY);
}
function cargoStackTargetY(obj, x, z) {
  // складские предметы (паллеты, коробки) сами встают на опору под собой; поднятые высоко в воздух — сохраняют высоту
  const support = cargoSupportY(obj, x, z);
  const cur = Math.max(0, Number(obj.y) || 0);
  if (cur <= 0.05 || Math.abs(cur - support) <= 0.16) return support;
  return cur;
}
function obbMTV(a, b) {
  // 2D SAT: минимальный вектор выталкивания A из B (или null, если не пересекаются)
  const ac = Math.cos(a.ang), as = Math.sin(a.ang), bc = Math.cos(b.ang), bs = Math.sin(b.ang);
  const axes = [[ac, -as], [as, ac], [bc, -bs], [bs, bc]];
  const dx = a.cx - b.cx, dz = a.cz - b.cz;
  let best = null;
  for (const [ux, uz] of axes) {
    const ra = a.hx * Math.abs(ac * ux - as * uz) + a.hz * Math.abs(as * ux + ac * uz);
    const rb = b.hx * Math.abs(bc * ux - bs * uz) + b.hz * Math.abs(bs * ux + bc * uz);
    const dist = dx * ux + dz * uz;
    const depth = ra + rb - Math.abs(dist);
    if (depth <= 0) return null;
    if (!best || depth < best.depth) best = { nx: ux * (dist >= 0 ? 1 : -1), nz: uz * (dist >= 0 ? 1 : -1), depth };
  }
  return best;
}
function resolveCargoPosition(obj, x, z, yOverride) {
  if (!cargoModeActive()) return null;
  const spec = currentTruckSpec(); if (!spec) return null;
  const y = (yOverride != null) ? yOverride : (Number(obj.y) || 0);
  const probe = { id: obj.id ?? null, kind: obj.kind, rot: obj.rot || 0, scale: obj.scale, w: obj.w, l: obj.l, y };
  const fit = (px, pz) => {
    const ext = objectExtents({ ...probe, x: px, z: pz });
    const limX = Math.max(0.02, spec.L / 2 - ext.ex), limZ = Math.max(0.02, spec.W / 2 - ext.ez);
    const cp = clampToRoom(clamp(px, -limX, limX), clamp(pz, -limZ, limZ), probe);
    return { x: clamp(cp.x, -limX, limX), z: clamp(cp.z, -limZ, limZ) };
  };
  let p = fit(x, z);
  if (!cargoSolid(probe.kind)) return p;
  for (let iter = 0; iter < 4; iter++) {
    const a = cargoOBB({ ...probe, x: p.x, z: p.z });
    let moved = false;
    for (const o of state.objects) {
      if (o.id === probe.id || levelOf(o) !== activeLevel || !cargoSolid(o.kind)) continue;
      const oo = cargoOBB(o);
      // предметы на разной высоте (один стоит на другом или висит выше) друг другу не мешают
      if (Math.min(a.y1, oo.y1) - Math.max(a.y0, oo.y0) <= 0.06) continue;
      const mtv = obbMTV(a, oo);
      if (!mtv) continue;
      a.cx += mtv.nx * (mtv.depth + 0.0006);
      a.cz += mtv.nz * (mtv.depth + 0.0006);
      moved = true;
    }
    if (!moved) break;
    p = fit(a.cx, a.cz);
  }
  return p;
}
function clampObjectToCargo(obj) {
  const p = resolveCargoPosition(obj, obj.x, obj.z);
  if (!p) return false;
  const changed = Math.abs(p.x - obj.x) > 1e-6 || Math.abs(p.z - obj.z) > 1e-6;
  obj.x = p.x; obj.z = p.z;
  return changed;
}
function segsIntersect(x1, z1, x2, z2, x3, z3, x4, z4) {
  const d = (x2 - x1) * (z4 - z3) - (z2 - z1) * (x4 - x3);
  if (Math.abs(d) < 1e-9) return false;
  const t = ((x3 - x1) * (z4 - z3) - (z3 - z1) * (x4 - x3)) / d;
  const u = ((x3 - x1) * (z2 - z1) - (z3 - z1) * (x2 - x1)) / d;
  return t > 0.02 && t < 0.98 && u > 0.02 && u < 0.98;
}
function pathCrossesWall(x1, z1, x2, z2) {
  if (Math.hypot(x2 - x1, z2 - z1) < 1e-4) return false;
  for (const w of activeWalls()) if (segsIntersect(x1, z1, x2, z2, w.x1, w.z1, w.x2, w.z2)) return true;
  return false;
}
function rebuildObjects() {
  shadowDirty = true;
  disposeGroup(objectsGroup);
  for (const o of state.objects) {
    if (!itemShown(o)) continue;
    const g = buildObject(o.kind, o.color, o);
    g.position.set(o.x, objectBaseY(o), o.z);
    g.rotation.y = deg(o.rot || 0);
    const sc = isRoofKind(o.kind) ? { x: 1, y: 1, z: 1 } : objectScaleFor(o);
    g.scale.set(safePosNum(sc.x, 1), safePosNum(sc.y, 1), safePosNum(sc.z, 1));
    let lightDim = 0.8;
    try {
      g.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(g); const sz = bb.getSize(new THREE.Vector3());
      lightDim = Math.max(sz.x || 0, sz.y || 0, sz.z || 0, 0.3);
    } catch (e) { lightDim = 0.8; }
    g.traverse(m => {
      if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; }
      if (m.isLight) {
        const fDist = 0.55 + lightDim * 0.75, fInt = 0.5 + lightDim * 0.38;
        m.distance = clamp((m.distance || 4.6) * fDist, 2.0, 14);
        m.intensity = clamp((m.intensity || 3) * fInt, 0.6, 60);
      }
    });
    g.userData.itemId = o.id;
    objectsGroup.add(g);
  }
  updateSelectionVisual();
  rebuildRoomLighting();
}

function truckModelFor(id) { return TRUCK_MODELS.find(x => x.id === id) || null; }
function currentTruckSpec() {
  if (!state.truck) return null;
  const base = truckModelFor(state.truck.id);
  if (!base) return state.truck;
  const t = state.truck;
  const L = t.L || base.L, W = t.W || base.W, H = t.H || base.H;
  return { ...base, L, W, H, vol: t.vol || Math.round(L * W * H * 100) / 100, pallets: t.pallets || base.pallets, payload: t.payload != null ? t.payload : base.payload };
}
/* ---------- текстуры и материалы для грузовиков ---------- */
const _truckTexCache = {};
function truckCanvasTex(key, w, h, draw) {
  if (_truckTexCache[key]) return _truckTexCache[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const cx = c.getContext('2d');
  draw(cx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  _truckTexCache[key] = t; return t;
}
function truckBrandTexture(light = false) {
  return truckCanvasTex(light ? 'um_brand_l' : 'um_brand', 1024, 160, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.fillStyle = light ? '#f4f6f7' : '#2c3238';
    x.font = '900 84px Impact, "Arial Black", Arial, sans-serif';
    x.textBaseline = 'middle';
    x.fillText('ЮНИВЕРСАЛ МОТОРС', 10, 60);
    x.fillStyle = '#B08D4F'; x.fillRect(10, 110, 300, 10);
    x.fillStyle = light ? '#dfe4e8' : '#4d545c';
    x.font = '700 34px Arial, sans-serif';
    x.fillText('ЛОГИСТИКА · ПЕРЕВОЗКИ · СКЛАД', 10, 140);
  });
}
function truckReflectTexture() {
  return truckCanvasTex('um_refl', 256, 32, (x, w, h) => {
    x.fillStyle = '#f3f4f5'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#B08D4F';
    for (let i = -1; i < 8; i++) { x.beginPath(); x.moveTo(i * 48, 0); x.lineTo(i * 48 + 24, 0); x.lineTo(i * 48 + 56, h); x.lineTo(i * 48 + 32, h); x.closePath(); x.fill(); }
  });
}
function truckPlateTexture(text) {
  return truckCanvasTex('um_plate_' + text, 256, 64, (x, w, h) => {
    x.fillStyle = '#f4f4f2'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#1c1c1c'; x.lineWidth = 6; x.strokeRect(4, 4, w - 8, h - 8);
    x.fillStyle = '#111'; x.font = '900 38px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, w / 2, h / 2 + 2);
  });
}

function buildTruckVisual(spec, lift = 0) {
  const g = new THREE.Group(); g.userData.truckPart = 'body';
  const cabG = new THREE.Group(); cabG.userData.truckPart = 'cab'; g.add(cabG);
  const CAB_GAP = 0.13; cabG.position.x = -CAB_GAP;
  const L = spec.L, W = spec.W, H = spec.H, cabLen = spec.cabLen || 1.9;
  const bt = spec.bodyType || (spec.van ? 'van' : 'box');
  const bodyColor = spec.bodyColor || '#e6e9ec';
  const darken = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
  const bodyMat = mat(bodyColor, bt === 'tent' ? 0.88 : 0.58, bt === 'container' ? 0.28 : 0.18);
  const sideMat = bt === 'tent' ? mat(bodyColor, 0.9, 0) : bodyMat;
  const cabMat = mat(spec.color || '#f1f2f3', 0.52, 0.15);
  const darkMat = mat('#25282c', 0.78, 0.15);
  const tire = mat('#1d1f22', 0.92, 0.02);
  const hub = mat('#aeb4b9', 0.38, 0.6);
  const chrome = mat('#dfe3e6', 0.22, 0.85);
  const glass = new THREE.MeshStandardMaterial({ color: 0x26343d, roughness: 0.16, metalness: 0.35, transparent: true, opacity: 0.9 });
  const rib = mat(darken(bodyColor, bt === 'tent' ? 0.9 : 0.85), 0.55, 0.22);
  const trimMat = bt === 'container' ? mat(darken(bodyColor, 0.8), 0.45, 0.45) : mat('#c3c9ce', 0.42, 0.55);
  const lampAmber = new THREE.MeshStandardMaterial({ color: 0xffa42e, emissive: 0xff8a00, emissiveIntensity: 0.55, roughness: 0.35 });
  const lampRed = new THREE.MeshStandardMaterial({ color: 0xd42a22, emissive: 0xb01208, emissiveIntensity: 0.55, roughness: 0.35 });
  const lampLens = new THREE.MeshStandardMaterial({ color: 0xf6f1da, emissive: 0xfff3c4, emissiveIntensity: 0.3, roughness: 0.2, metalness: 0.1 });
  const bx = (parent, w, h, d, m, x, y, z) => addBoxSharp(parent, w, h, d, m, x, y, z);
  // chassis only under the cab — keep the cargo floor clean
  addBox(cabG, cabLen + 0.10, 0.24, Math.min(W * 0.72, 1.9), darkMat, -L / 2 - cabLen / 2 - 0.08, 0.42, 0);
  // wheels (детализированные: шина, диск, ступица, 5 гаек, брызговик)
  const wr = spec.wheelR || 0.42, ww = spec.van ? 0.24 : 0.30;
  const axleFront = -L / 2 - cabLen * 0.55;
  const archLen = spec.archLen || 0.70;
  const axleRear = spec.archFrom ? (-L / 2 + spec.archFrom + archLen / 2) : (spec.van ? L / 2 - 1.05 : L / 2 - 1.30);
  const wheelZ = (s) => s * (W / 2 + ww / 2 + 0.01);
  const rimDark = mat('#43484d', 0.5, 0.5);
  const nutMat = mat('#c8cdd2', 0.35, 0.7);
  const addWheelD = (parent, x, s) => {
    const z = wheelZ(s);
    const t = addCyl(parent, wr, wr, ww, tire, x, wr, z, 26); t.rotation.x = Math.PI / 2;
    const rg = addCyl(parent, wr * 0.60, wr * 0.60, ww - 0.012, hub, x, wr, z, 22); rg.rotation.x = Math.PI / 2;
    const dish = addCyl(parent, wr * 0.44, wr * 0.50, ww + 0.014, rimDark, x, wr, z, 18); dish.rotation.x = Math.PI / 2;
    const cap = addCyl(parent, wr * 0.15, wr * 0.15, ww + 0.03, hub, x, wr, z, 12); cap.rotation.x = Math.PI / 2;
    const zo = z + s * (ww / 2 + 0.018);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5 + 0.3;
      const nut = addCyl(parent, 0.026, 0.026, 0.028, nutMat, x + Math.cos(a) * wr * 0.30, wr + Math.sin(a) * wr * 0.30, zo, 8);
      nut.rotation.x = Math.PI / 2;
    }
  };
  // колёса живут в «наземной» системе координат: при подъёме кузова на lift они остаются на земле
  const wheelsG = new THREE.Group(); wheelsG.position.y = -lift; g.add(wheelsG);
  [-1, 1].forEach(s => { addWheelD(wheelsG, axleFront - CAB_GAP, s); addWheelD(wheelsG, axleRear, s); });
  // ---------- ходовая часть (мосты, рама, подвеска, подножки, бак) — заполняет пространство между кузовом и колёсами ----------
  if (lift > 0) {
    const ch = wheelsG;
    const chMat = mat('#26292d', 0.82, 0.22);
    const chMat2 = mat('#383d42', 0.6, 0.4);
    const axF = axleFront - CAB_GAP, axR = axleRear;
    const wheelZabs = W / 2 + ww / 2 + 0.01;
    // днище кузова (тёмная плита под полом)
    bx(ch, L, 0.08, W, chMat, 0, lift - 0.055, 0);
    // продольные балки рамы + поперечины
    const fx0 = -L / 2 - cabLen + 0.30, fx1 = L / 2 - 0.30;
    [-1, 1].forEach(s => bx(ch, fx1 - fx0, 0.22, 0.10, chMat, (fx0 + fx1) / 2, lift - 0.13, s * 0.42));
    for (let i = 0; i <= 4; i++) {
      const cxr = fx0 + (fx1 - fx0) * (i / 4);
      bx(ch, 0.10, 0.15, 0.84, chMat, cxr, lift - 0.15, 0);
    }
    // передний и задний мосты + картер редуктора + карданный вал
    const axBronze = mat('#33373c', 0.55, 0.45);
    addCyl(ch, 0.065, 0.065, W + ww, axBronze, axF, wr, 0, 14).rotation.x = Math.PI / 2;
    addCyl(ch, 0.075, 0.075, W + ww, axBronze, axR, wr, 0, 14).rotation.x = Math.PI / 2;
    const diff = addSphere(ch, 0.16, chMat, axR, wr, 0); diff.scale.set(0.9, 0.9, 0.85);
    const shaftLen = Math.max(0.4, axR - axF - 0.35);
    const shaft = addCyl(ch, 0.035, 0.035, shaftLen, chMat2, axR - shaftLen / 2 - 0.05, wr + 0.03, 0, 8); shaft.rotation.z = Math.PI / 2;
    // подвеска: стойки от рамы к мостам + пневмоподушки + рычаги
    [-1, 1].forEach(s => {
      [axF, axR].forEach(ax => {
        const topY = lift - 0.24, botY = wr + 0.05;
        if (topY > botY + 0.05) bx(ch, 0.10, topY - botY, 0.11, chMat, ax, (topY + botY) / 2, s * (W / 2 - 0.17));
        addCyl(ch, 0.10, 0.12, 0.16, mat('#1d1f22', 0.85), ax, topY + 0.02, s * (W / 2 - 0.17), 10);
        bx(ch, wr * 1.9, 0.06, 0.08, chMat2, ax, wr + 0.02, s * (W / 2 - 0.17));
      });
    });
    // крылья над колёсами и брызговики (крепятся к раме, а не к колёсам)
    [-1, 1].forEach(s => {
      [axF, axR].forEach(ax => {
        bx(ch, wr * 2.16, 0.055, ww + 0.30, chMat, ax, 2 * wr + 0.055, s * wheelZabs);
        bx(ch, 0.02, 0.34, ww + 0.08, mat('#1b1d20', 0.85), ax - wr - 0.10, 2 * wr + 0.055 - 0.20, s * wheelZabs);
      });
    });
    // боковая защита (продольные брусья между колёсами) + стойки
    const guardX0 = axF + wr + 0.25, guardX1 = axR - wr - 0.20;
    if (guardX1 - guardX0 > 0.8) {
      [-1, 1].forEach(s => {
        [0.56, 0.74].forEach(gy => bx(ch, guardX1 - guardX0, 0.11, 0.055, chMat2, (guardX0 + guardX1) / 2, gy, s * (W / 2 + 0.01)));
        [guardX0 + 0.25, (guardX0 + guardX1) / 2, guardX1 - 0.25].forEach(gx => bx(ch, 0.07, 0.42, 0.06, chMat, gx, 0.76, s * (W / 2 + 0.005)));
      });
    }
    // топливный бак, аккумуляторный ящик, глушитель и выхлопная труба
    if (!spec.van) {
      [-1, 1].forEach(s => {
        const tkX = axF + wr + 0.60;
        if (tkX + 0.45 < axR - wr) {
          const tk = addCyl(ch, 0.19, 0.19, 0.78, chrome, tkX, 0.63, s * (W / 2 - 0.26), 18); tk.rotation.z = Math.PI / 2;
          [-0.28, 0.28].forEach(o => bx(ch, 0.05, 0.40, 0.40, chMat, tkX + o, 0.63, s * (W / 2 - 0.26)));
        }
      });
      bx(ch, 0.62, 0.34, 0.34, chMat, axR - wr - 0.55, 0.64, -(W / 2 - 0.27)); // АКБ
    }
    const exL = Math.max(0.8, (L - 1.8));
    const ex = addCyl(ch, 0.045, 0.045, exL, chMat2, 0.2, 0.55, W / 2 - 0.24, 10); ex.rotation.z = Math.PI / 2;
    const muf = addCyl(ch, 0.11, 0.11, 0.55, chMat2, -L / 2 + 1.4, 0.55, W / 2 - 0.24, 12); muf.rotation.z = Math.PI / 2;
    // подножки кабины (спускаются от кабины вниз)
    const cabHalfW = Math.min(W + 0.02, 2.46) / 2;
    [-1, 1].forEach(s => {
      const sx = -L / 2 - cabLen * 0.42;
      [0.48, 0.80].forEach(sy => bx(ch, 0.46, 0.05, 0.15, chMat, sx, sy, s * (cabHalfW + 0.05)));
      bx(ch, 0.05, 0.90, 0.05, chMat, sx - 0.2, 0.93, s * (cabHalfW + 0.05));
      bx(ch, 0.05, 0.90, 0.05, chMat, sx + 0.2, 0.93, s * (cabHalfW + 0.05));
    });
  }
  // cargo body panels (no roof, so cargo stays visible from above)
  const lowBody = bt === 'open' || bt === 'flatbed';
  const bodyH = bt === 'open' ? Math.min(H, 0.75) : (bt === 'flatbed' ? Math.min(H, 0.24) : H);
  const wallT = 0.07;
  // панели кузова
  bx(g, L, bodyH, wallT, sideMat, 0, bodyH / 2, -W / 2 - wallT / 2);
  bx(g, L, bodyH, wallT, sideMat, 0, bodyH / 2, W / 2 + wallT / 2);
  bx(g, wallT, bodyH, W + wallT * 2, bodyMat, -L / 2 - wallT / 2, bodyH / 2, 0);
  // угловые стойки (передние и задние)
  [-1, 1].forEach(s => {
    bx(g, 0.09, bodyH, 0.09, trimMat, -L / 2 - 0.045, bodyH / 2, s * (W / 2 + 0.0));
    bx(g, 0.09, bodyH, 0.09, trimMat, L / 2 + 0.03, bodyH / 2, s * (W / 2 - 0.01));
  });
  bx(g, 0.09, 0.1, W + 0.16, trimMat, L / 2 + 0.03, bodyH - 0.05, 0);
  // рёбра жёсткости / детали по типу кузова
  if (!lowBody) {
    if (bt === 'container') {
      for (let x = -L / 2 + 0.30; x < L / 2 - 0.22; x += 0.26) {
        [-1, 1].forEach(s => bx(g, 0.075, bodyH - 0.16, 0.035, rib, x, bodyH / 2, s * (W / 2 + wallT + 0.018)));
      }
      [-1, 1].forEach(s => {
        bx(g, L + 0.06, 0.12, 0.10, trimMat, 0, bodyH - 0.06, s * (W / 2 + wallT + 0.02));
        bx(g, L + 0.06, 0.10, 0.10, trimMat, 0, 0.10, s * (W / 2 + wallT + 0.02));
      });
    } else if (bt === 'tent') {
      // каркас тента: вертикальные рёбра-дуги и верхний рельс
      for (let x = -L / 2 + 0.45; x < L / 2 - 0.2; x += 0.55) {
        [-1, 1].forEach(s => bx(g, 0.035, bodyH - 0.05, 0.03, rib, x, bodyH / 2, s * (W / 2 + wallT + 0.012)));
      }
      [-1, 1].forEach(s => bx(g, L, 0.055, 0.04, trimMat, 0, bodyH - 0.025, s * (W / 2 + wallT + 0.018)));
    } else {
      const ribStep = 0.72;
      for (let x = -L / 2 + 0.45; x < L / 2 - 0.2; x += ribStep) {
        [-1, 1].forEach(s => bx(g, 0.05, bodyH - 0.14, 0.03, rib, x, bodyH / 2, s * (W / 2 + wallT + 0.012)));
      }
    }
  }
  // верхний рельс, нижний тёмный бампер-юбка и светоотражающая лента
  [-1, 1].forEach(s => {
    if (bt !== 'container') bx(g, L + 0.04, 0.055, 0.05, trimMat, 0, bodyH - 0.02, s * (W / 2 + wallT + 0.01));
    bx(g, L, 0.30, 0.07, darkMat, 0, 0.20, s * (W / 2 + wallT - 0.025));
  });
  if (!lowBody && bt !== 'tent') {
    // светоотражающие ленты по бортам
    const reflBase = truckReflectTexture();
    const rt = reflBase.clone(); rt.needsUpdate = true; rt.wrapS = THREE.RepeatWrapping; rt.repeat.set(Math.max(4, Math.round(L * 1.6)), 1);
    const reflMat = new THREE.MeshStandardMaterial({ map: rt, roughness: 0.45, metalness: 0.1 });
    [-1, 1].forEach(s => bx(g, L - 0.9, 0.085, 0.012, reflMat, 0, 0.475, s * (W / 2 + wallT + 0.012)));
    // боковые маркеры (спереди — жёлтые, сзади — красные)
    [-1, 1].forEach(s => {
      [0.16, 0.40, 0.64].forEach(fx => bx(g, 0.055, 0.035, 0.016, lampAmber, -L / 2 + (L - 0.9) * fx, 0.60, s * (W / 2 + wallT + 0.014)));
      bx(g, 0.055, 0.035, 0.016, lampRed, L / 2 - 0.46, 0.60, s * (W / 2 + wallT + 0.014));
    });
    // фирменная надпись на бортах
    if (bodyH > 1.6) {
      const hslB = {}; new THREE.Color(bodyColor).getHSL(hslB);
      const lightBody = hslB.l > 0.52;
      const brandMat = new THREE.MeshStandardMaterial({ map: truckBrandTexture(lightBody), transparent: true, roughness: 0.6, metalness: 0, depthWrite: false });
      const bw = Math.min(3.2, L * 0.50), bh = bw * 160 / 1024;
      [-1, 1].forEach(s => {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), brandMat);
        p.position.set(-0.25, bodyH * 0.60, s * (W / 2 + wallT + 0.052));
        p.rotation.y = s > 0 ? 0 : Math.PI;
        p.userData.noCast = true; g.add(p);
      });
    }
  }
  // задние двери: снаружи прозрачные (груз виден, как будто дверей нет), изнутри — непрозрачные створки
  if (!lowBody && bt !== 'tent') {
    const doorInMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(darken(bodyColor, 0.94)), roughness: 0.55, metalness: 0.18, side: THREE.FrontSide });
    const dW = (W - 0.18) / 2, dH = bodyH - 0.2;
    [-1, 1].forEach(s => {
      const leaf = new THREE.Mesh(new THREE.PlaneGeometry(dW, dH), doorInMat);
      leaf.position.set(L / 2 + 0.02, 0.1 + dH / 2, s * (W / 2 - 0.09 - dW / 2));
      leaf.rotation.y = -Math.PI / 2;      // нормаль смотрит внутрь кузова: изнутри видна, снаружи отсекается
      leaf.userData.noCast = true;
      g.add(leaf);
    });
  }
  // задний отбойник, фонари, подножка
  if (!lowBody) {
    bx(g, 0.10, 0.075, W * 0.88, darkMat, L / 2 + 0.13, 0.26, 0);
    [-1, 1].forEach(s => bx(g, 0.04, 0.11, 0.06, darkMat, L / 2 + 0.07, 0.26, s * (W * 0.30)));
    [-1, 1].forEach(s => {
      bx(g, 0.022, 0.10, 0.12, lampRed, L / 2 + 0.085, 0.36, s * (W / 2 - 0.20));
      bx(g, 0.022, 0.10, 0.12, lampAmber, L / 2 + 0.085, 0.36, s * (W / 2 - 0.34));
    });
  }
  if (bt === 'flatbed') {
    [-1, 1].forEach(s => {
      bx(g, L + 0.02, 0.12, 0.06, rib, 0, 0.28, s * (W / 2 + 0.06));
      for (let x = -L / 2 + 0.35; x < L / 2 - 0.2; x += 1.5) bx(g, 0.08, 0.26, 0.055, trimMat, x, 0.24 + 0.13, s * (W / 2 + 0.055));
    });
  }
  if (bt === 'open') {
    // стойки бортов и задний борт
    for (let x = -L / 2 + 0.3; x < L / 2 - 0.1; x += 1.15) [-1, 1].forEach(s => bx(g, 0.07, bodyH + 0.02, 0.045, trimMat, x, bodyH / 2, s * (W / 2 + wallT + 0.01)));
    bx(g, 0.05, bodyH - 0.06, W - 0.12, sideMat, L / 2 + 0.03, bodyH / 2 - 0.02, 0);
  }
  if (bt === 'reefer') {
    addBox(g, 0.55, 0.85, 1.35, mat('#e3e9ec', 0.5, 0.2), -L / 2 - 0.32, H - 0.58, 0);
    addBox(g, 0.05, 0.5, 0.95, mat('#394148', 0.6), -L / 2 - 0.60, H - 0.62, 0);
    const fan = addCyl(g, 0.21, 0.21, 0.03, mat('#22262a', 0.5, 0.4), -L / 2 - 0.625, H - 0.60, 0, 18); fan.rotation.z = Math.PI / 2;
    const fanCap = addCyl(g, 0.06, 0.06, 0.035, mat('#9aa2a8', 0.4, 0.7), -L / 2 - 0.632, H - 0.60, 0, 12); fanCap.rotation.z = Math.PI / 2;
    bx(g, 0.03, 0.05, 1.20, mat('#B08D4F', 0.5, 0.2), -L / 2 - 0.61, H - 0.22, 0);
  }
  if (bt === 'container') {
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => addBox(g, 0.14, 0.14, 0.14, mat('#5d6a73', 0.5, 0.4), sx * (L / 2 + 0.02), bodyH - 0.07, sz * (W / 2 + 0.02)));
  }
  // Sprinter wheel arches inside cargo: full width up to archFrom, then narrowed to archWidth
  if (spec.arches && spec.archFrom && spec.archWidth) {
    const archM = mat('#3a3e42', 0.85);
    const archDepth = Math.max(0.02, (W - spec.archWidth) / 2);
    const archX = -L / 2 + spec.archFrom + archLen / 2;
    const archZ = spec.archWidth / 2 + archDepth / 2;
    [-1, 1].forEach(s => {
      addBox(g, archLen, 0.30, archDepth, archM, archX, 0.15, s * archZ);
      addBox(g, archLen, 0.05, archDepth + 0.03, mat('#575d63', 0.7), archX, 0.315, s * archZ);
      addBox(g, 0.05, 0.36, archDepth + 0.03, mat('#575d63', 0.7), archX - archLen / 2 + 0.025, 0.18, s * archZ);
      addBox(g, 0.05, 0.36, archDepth + 0.03, mat('#575d63', 0.7), archX + archLen / 2 - 0.025, 0.18, s * archZ);
    });
  }
  // cab — детализированная кабина
  const cabW = Math.min(W + 0.02, 2.46);
  const cabTop = spec.van ? 2.18 : Math.min(2.65, Math.max(H + 0.04, 2.2));
  const cabBase = 0.55, cabH = cabTop - cabBase, cabX = -L / 2 - cabLen / 2;
  const xf = -L / 2 - cabLen;                      // «морда» кабины (локально в cabG)
  addBox(cabG, cabLen, cabH, cabW, cabMat, cabX, cabBase + cabH / 2, 0);
  addBox(cabG, cabLen * 0.86, 0.22, cabW * 0.94, cabMat, cabX - cabLen * 0.08, cabTop + 0.08, 0);
  // лобовое стекло в тёмной рамке, дворники, козырёк
  const wsY = cabBase + cabH * 0.685;
  bx(cabG, 0.03, 0.71, cabW * 0.83, darkMat, xf - 0.004, wsY, 0);
  bx(cabG, 0.025, 0.62, cabW * 0.78, glass, xf - 0.022, wsY + 0.005, 0);
  [-1, 1].forEach(s => { const wip = bx(cabG, 0.022, 0.024, 0.36, darkMat, xf - 0.04, wsY - 0.31, s * 0.28); wip.rotation.x = -s * 0.22; });
  const visor = addBox(cabG, 0.19, 0.028, cabW * 0.87, darkMat, xf - 0.055, cabTop - 0.05, 0); visor.rotation.z = -0.20;
  // боковые окна, швы дверей, ручки, подножки, зеркала
  [-1, 1].forEach(s => {
    bx(cabG, cabLen * 0.42, 0.66, 0.022, darkMat, cabX - cabLen * 0.06, cabBase + cabH * 0.72, s * (cabW / 2 + 0.004));
    bx(cabG, cabLen * 0.36, 0.57, 0.022, glass, cabX - cabLen * 0.06, cabBase + cabH * 0.72, s * (cabW / 2 + 0.014));
    bx(cabG, 0.016, cabH * 0.86, 0.014, darkMat, cabX - cabLen * 0.34, cabBase + cabH * 0.46, s * (cabW / 2 + 0.008));
    bx(cabG, 0.016, cabH * 0.86, 0.014, darkMat, cabX + cabLen * 0.31, cabBase + cabH * 0.46, s * (cabW / 2 + 0.008));
    bx(cabG, 0.17, 0.035, 0.024, trimMat, cabX + cabLen * 0.15, cabBase + cabH * 0.30, s * (cabW / 2 + 0.012));
    bx(cabG, 0.48, 0.05, 0.15, darkMat, cabX + cabLen * 0.02, cabBase - 0.16, s * (cabW / 2 + 0.02));
    // зеркало: кронштейн, корпус, полотно
    bx(cabG, 0.05, 0.05, 0.20, darkMat, xf + 0.10, cabBase + cabH * 0.62, s * (cabW / 2 + 0.10));
    addBox(cabG, 0.07, 0.30, 0.14, darkMat, xf + 0.10, cabBase + cabH * 0.62, s * (cabW / 2 + 0.22));
    bx(cabG, 0.014, 0.24, 0.10, chrome, xf + 0.135, cabBase + cabH * 0.62, s * (cabW / 2 + 0.22));
  });
  // решётка радиатора: тёмная вставка, хром-ламели, эмблема
  bx(cabG, 0.03, 0.34, cabW * 0.52, darkMat, xf - 0.012, cabBase + 0.47, 0);
  for (let i = 0; i < 3; i++) bx(cabG, 0.014, 0.03, cabW * 0.47, chrome, xf - 0.03, cabBase + 0.36 + i * 0.11, 0);
  const embl = addCyl(cabG, 0.055, 0.055, 0.02, mat('#B08D4F', 0.4, 0.2), xf - 0.045, cabBase + 0.49, 0, 18); embl.rotation.z = Math.PI / 2;
  // бампер, номер, фары, поворотники, противотуманки
  addBox(cabG, 0.14, 0.24, cabW + 0.04, darkMat, xf - 0.02, cabBase + 0.10, 0);
  bx(cabG, 0.02, 0.16, cabW * 0.86, mat('#33383d', 0.7), xf - 0.095, cabBase - 0.04, 0);
  const plate = bx(cabG, 0.02, 0.115, 0.42, new THREE.MeshStandardMaterial({ map: truckPlateTexture('У 137 УМ 77'), roughness: 0.5, metalness: 0.1 }), xf - 0.105, cabBase + 0.10, 0);
  plate.userData.noCast = true;
  [-1, 1].forEach(s => {
    bx(cabG, 0.035, 0.21, 0.30, darkMat, xf - 0.015, cabBase + 0.46, s * (cabW / 2 - 0.24));
    bx(cabG, 0.026, 0.15, 0.22, lampLens, xf - 0.036, cabBase + 0.47, s * (cabW / 2 - 0.24));
    bx(cabG, 0.026, 0.07, 0.12, lampAmber, xf - 0.034, cabBase + 0.355, s * (cabW / 2 - 0.40));
    const fog = addCyl(cabG, 0.055, 0.055, 0.03, lampLens, xf - 0.095, cabBase - 0.02, s * 0.52, 14); fog.rotation.z = Math.PI / 2; fog.userData.noCast = true;
  });
  // маркеры на крыше, антенна, топливный бак
  [-0.36, 0, 0.36].forEach(z => bx(cabG, 0.05, 0.035, 0.06, lampAmber, xf + cabLen * 0.12, cabTop + 0.20, z));
  addCyl(cabG, 0.007, 0.007, 0.5, darkMat, cabX - cabLen * 0.30, cabTop + 0.45, cabW / 2 - 0.12, 8);
  return g;
}
function rebuildTruck() {
  shadowDirty = true;
  disposeGroup(truckGroup);
  if (!state.truck) { truckGroup.position.y = 0; return; }
  const spec = currentTruckSpec(); if (!spec) return;
  truckGroup.visible = activeLevel === 0 || displayAllLevels;
  truckGroup.position.y = TRUCK_LIFT;
  const g = buildTruckVisual(spec, TRUCK_LIFT);
  g.traverse(o => { if (o.isMesh) { const nc = o.userData && o.userData.noCast; o.castShadow = !nc; o.receiveShadow = !nc; } });
  truckGroup.add(g);
}
function applyTruckTemplate(item) {
  if (readOnly) return;
  const spec = truckModelFor(item.truckId); if (!spec) return;
  if (walkMode) exitWalk();
  if (selectedId || selectedWallId || selectedFloorKey || selectedOpeningId) clearSelection();
  activeLevel = 0; displayAllLevels = false; viewFloorFilter = 0;
  currentWall = null; currentFloor = null; currentHole = null; currentOpening = null; currentObject = null;
  state.walls = []; state.openings = []; state.objects = []; state.holes = []; state.floors = [];
  state.nextId = 1; truckOverloadNotified = false;
  state.truck = { id: spec.id, name: spec.name, L: spec.L, W: spec.W, H: spec.H, vol: spec.vol, payload: spec.payload, pallets: spec.pallets, adjustable: !!spec.adjustable };
  syncTruckRoomGeometry(spec);
  let id = state.nextId;
  setTool('select');
  rebuildAll(); record(); updateLevelButtons(); updateInspector();
  const camX = Math.max(8.6, spec.L * 0.82 + 3.2);
  camera.position.set(camX, Math.max(7.3, spec.L * 0.5 + 3.2) + TRUCK_LIFT, 8.4); controls.target.set(-0.3, 0.9 + TRUCK_LIFT, 0); controls.update();
  showToast(`Кузов ${spec.name}: ${fmtRu(spec.L, 2)} × ${fmtRu(spec.W, 2)} × ${fmtRu(spec.H, 2)} м · ставьте грузы из каталога`, 'ok');
}
function syncTruckRoomGeometry(spec) {
  // rebuild hidden collision walls of the cargo room (perimeter + wheel-arch narrowing for Sprinter)
  state.walls = state.walls.filter(w => !(w.hide && levelOf(w) === 0));
  const bx = spec.L / 2 + WALL_T / 2, bz = spec.W / 2 + WALL_T / 2;
  const addHW = (x1, z1, x2, z2) => state.walls.push({ id: state.nextId++, x1, z1, x2, z2, color: '#dfe2e5', level: 0, hide: true });
  addHW(-bx, -bz, bx, -bz); addHW(bx, -bz, bx, bz); addHW(bx, bz, -bx, bz); addHW(-bx, bz, -bx, -bz);
  if (spec.arches && spec.archFrom && spec.archWidth) {
    const archLen = spec.archLen || 0.70;
    const ax = -spec.L / 2 + spec.archFrom;
    const xEnd = Math.min(bx, ax + archLen);
    const halfCorr = spec.archWidth / 2 + WALL_T / 2;
    addHW(ax, -halfCorr, xEnd, -halfCorr);
    addHW(ax, halfCorr, xEnd, halfCorr);
  }
  const fl = state.floors.find(f => levelOf(f) === 0 && f.mat === 'floor_truck') || state.floors.find(f => levelOf(f) === 0);
  if (fl) { fl.x1 = -spec.L / 2; fl.z1 = -spec.W / 2; fl.x2 = spec.L / 2; fl.z2 = spec.W / 2; }
  else state.floors.push({ id: state.nextId++, x1: -spec.L / 2, z1: -spec.W / 2, x2: spec.L / 2, z2: spec.W / 2, mat: 'floor_truck', level: 0 });
}
function resizeTruckPayload(v) {
  if (!state.truck || !state.truck.adjustable) return;
  const p = clamp(Number(v) || 5, 0.5, 40);
  state.truck.payload = Math.round(p * 10) / 10;
  rebuildAll(); record(); updateInspector();
  showToast(`Грузоподъёмность кузова: ${fmtRu(state.truck.payload, 1)} т`, 'ok');
}
function resizeTruckDimensions(L, W, H) {
  if (!state.truck || !state.truck.adjustable) return;
  L = clamp(Number(L) || 6, 3, 12); W = clamp(Number(W) || 2.45, 1.6, 2.6); H = clamp(Number(H) || 2.5, 1.7, 3.0);
  state.truck.L = Math.round(L * 100) / 100; state.truck.W = Math.round(W * 100) / 100; state.truck.H = Math.round(H * 100) / 100;
  state.truck.vol = Math.round(L * W * H * 100) / 100;
  state.truck.pallets = Math.max(1, Math.floor(L * W / 0.96));
  const spec = currentTruckSpec();
  syncTruckRoomGeometry(spec);
  for (const o of state.objects) {
    if (levelOf(o) !== 0) continue;
    const ex = objectExtents(o);
    const limX = Math.max(0, spec.L / 2 - ex.ex), limZ = Math.max(0, spec.W / 2 - ex.ez);
    o.x = clamp(o.x, -limX, limX); o.z = clamp(o.z, -limZ, limZ);
  }
  rebuildAll(); record(); updateInspector();
  showToast(`Универсальный кузов: ${fmtRu(spec.L, 2)} × ${fmtRu(spec.W, 2)} × ${fmtRu(spec.H, 2)} м · ${fmtRu(spec.vol, 1)} м³`, 'ok');
}
function objectApproxHeight(o) {
  const meta = OBJECT_BY_KIND[o.kind] || {};
  const sc = o.scale ?? 1;
  if (o.h != null) return safePosNum(o.h, 1);
  if (meta.baseH) return meta.baseH * sc;
  if (meta.cat === 'tables' || o.kind === 'dining_table') return 0.78 * sc;
  if (['chair', 'chair_soft', 'chair_arm', 'chair_director', 'chair_office', 'chair_ergo', 'chair_operator', 'chair_visitor', 'chair_conf', 'armchair', 'lounge', 'pouf', 'bench'].includes(o.kind)) return 0.92 * sc;
  if (o.kind.startsWith('sofa') || o.kind.startsWith('bed') || o.kind === 'daybed') return 0.88 * sc;
  if (o.kind.startsWith('lamp')) return 1.65 * sc;
  if (['archive_box', 'folders', 'doc_trays', 'doc_cabinet'].includes(o.kind)) return 0.35 * sc;
  if (o.kind.startsWith('plant_') || o.kind === 'tree' || o.kind === 'bush') return 1.3 * sc;
  return 0.9 * sc;
}
function objectWeight(o) {
  const w = o.weight != null ? Number(o.weight) : Number((OBJECT_BY_KIND[o.kind] || {}).weight);
  return (isFinite(w) && w > 0) ? w : 0;
}
function fmtKg(kg) {
  const v = Math.max(0, Number(kg) || 0);
  if (v >= 1000) return fmtRu(v / 1000, 2) + ' т';
  return fmtRu(v, 0) + ' кг';
}
function computeTruckLoad(spec) {
  const objs = state.objects.filter(o => levelOf(o) === 0 && o.kind !== 'floorhole');
  const blockedArch = (spec.arches && spec.archFrom && spec.archWidth) ? Math.max(0, spec.archLen || 0.70) * Math.max(0, spec.W - spec.archWidth) : 0;
  const area = Math.max(0.1, spec.L * spec.W - blockedArch), vol = spec.vol || (spec.L * spec.W) * spec.H;
  let usedArea = 0, usedVol = 0, usedWeight = 0, outside = 0, overHeight = 0;
  for (const o of objs) {
    const ex = objectExtents(o);
    const inside = (o.x - ex.ex >= -spec.L / 2 - 0.08) && (o.x + ex.ex <= spec.L / 2 + 0.08) && (o.z - ex.ez >= -spec.W / 2 - 0.08) && (o.z + ex.ez <= spec.W / 2 + 0.08);
    if (!inside) { outside++; continue; }
    const h = objectApproxHeight(o);
    const baseY = clamp(Number(o.y) || 0, 0, spec.H);
    const w = Math.min(spec.L, ex.ex * 2), d = Math.min(spec.W, ex.ez * 2);
    const a = Math.min(area, w * d);
    if (baseY < 0.08) usedArea += a;
    usedVol += a * Math.min(h, spec.H);
    usedWeight += objectWeight(o);
    if (baseY + h > spec.H + 0.03) overHeight++;
  }
  usedArea = Math.min(usedArea, area); usedVol = Math.min(usedVol, vol);
  const palletsUsed = Math.min(spec.pallets, Math.ceil(usedArea / 0.96 - 1e-6));
  const payloadKg = Math.max(0, (Number(spec.payload) || 0) * 1000);
  return {
    area, vol, usedArea, freeArea: Math.max(0, area - usedArea), usedVol, freeVol: Math.max(0, vol - usedVol),
    palletsUsed, freePallets: Math.max(0, spec.pallets - palletsUsed), outside, overHeight, count: objs.length,
    usedWeight, payloadKg, overweight: usedWeight > payloadKg + 0.5, freeWeight: Math.max(0, payloadKg - usedWeight)
  };
}
function updateTruckHud() {
  const el = $('truckHud'); if (!el) return;
  if (!state.truck || activeLevel !== 0 || displayAllLevels) { el.hidden = true; return; }
  const spec = currentTruckSpec(); if (!spec) { el.hidden = true; return; }
  const m = computeTruckLoad(spec);
  const pctA = m.area ? Math.min(100, Math.round(m.usedArea / m.area * 100)) : 0;
  const pctV = m.vol ? Math.min(100, Math.round(m.usedVol / m.vol * 100)) : 0;
  const pctW = m.payloadKg ? Math.min(100, Math.round(m.usedWeight / m.payloadKg * 100)) : 0;
  el.hidden = false;
  const controls = spec.adjustable ? `<div class="th-controls">
      <label>Длина, м <input type="number" data-truck-dim="L" min="3" max="12" step="0.05" value="${spec.L.toFixed(2)}"></label>
      <label>Ширина, м <input type="number" data-truck-dim="W" min="1.6" max="2.6" step="0.05" value="${spec.W.toFixed(2)}"></label>
      <label>Высота, м <input type="number" data-truck-dim="H" min="1.7" max="3" step="0.05" value="${spec.H.toFixed(2)}"></label>
      <label>Грузоподъёмность, т <input type="number" data-truck-dim="P" min="0.5" max="40" step="0.5" value="${spec.payload}"></label>
      <span class="th-hint">размеры кузова</span>
    </div>` : '';
  el.innerHTML = `<div class="th-head"><span class="th-name">⛟ ${spec.name}</span><span class="th-dim">Кузов ${fmtRu(spec.L, 2)} × ${fmtRu(spec.W, 2)} × ${fmtRu(spec.H, 2)} м · ${fmtRu(m.vol, 1)} м³ · ${String(spec.payload).replace('.', ',')} т · ${spec.pallets} паллет${spec.arches && spec.archFrom ? ` · до арок ${fmtRu(spec.archFrom, 2)} м, арки ~${fmtRu(spec.archLen || 0.70, 2)} м, между арками ${fmtRu(spec.archWidth, 2)} м, после арок ${fmtRu(Math.max(0, spec.L - spec.archFrom - (spec.archLen || 0.70)), 2)} м` : ''}</span></div>
    ${controls}
    <div class="th-row"><span class="th-lab">Пол</span><div class="th-bar"><i style="width:${pctA}%;background:#B08D4F"></i></div><b>${fmtRu(m.usedArea, 1)} / ${fmtRu(m.area, 1)} м²</b><span class="th-free">свободно ${fmtRu(m.freeArea, 1)} м²</span></div>
    <div class="th-row"><span class="th-lab">Объём</span><div class="th-bar"><i style="width:${pctV}%;background:#2f6fa5"></i></div><b>${fmtRu(m.usedVol, 1)} / ${fmtRu(m.vol, 1)} м³</b><span class="th-free">свободно ${fmtRu(m.freeVol, 1)} м³</span></div>
    <div class="th-row"><span class="th-lab">Вес</span><div class="th-bar"><i style="width:${pctW}%;background:${m.overweight ? '#b42318' : '#2f8f5b'}"></i></div><b>${fmtKg(m.usedWeight)} / ${fmtKg(m.payloadKg)}</b>${m.overweight ? `<span class="th-warn">перегруз +${fmtKg(m.usedWeight - m.payloadKg)}</span>` : `<span class="th-free">осталось ${fmtKg(m.freeWeight)}</span>`}</div>
    <div class="th-foot">Паллетомест: <b>≈ ${m.palletsUsed} из ${spec.pallets}</b> · осталось <b>${m.freePallets}</b>${m.outside ? ` · <span class="th-warn">вне кузова: ${m.outside}</span>` : ''}${m.overHeight ? ` · <span class="th-warn">выше кузова: ${m.overHeight}</span>` : ''}</div>`;
  if (m.overweight) {
    if (!truckOverloadNotified && !restoring) { truckOverloadNotified = true; showToast(`Перегруз: общий вес груза ${fmtKg(m.usedWeight)} превышает грузоподъёмность ${fmtKg(m.payloadKg)}`, 'error'); }
  } else truckOverloadNotified = false;
}

if ($('truckHud')) $('truckHud').addEventListener('change', (e) => {
  const el = e.target.closest && e.target.closest('[data-truck-dim]');
  if (!el || !state.truck || !state.truck.adjustable) return;
  const spec = currentTruckSpec(); if (!spec) return;
  const v = Number(String(el.value).replace(',', '.'));
  if (!isFinite(v)) return;
  if (el.dataset.truckDim === 'P') { resizeTruckPayload(v); return; }
  const dims = { L: spec.L, W: spec.W, H: spec.H };
  dims[el.dataset.truckDim] = v;
  resizeTruckDimensions(dims.L, dims.W, dims.H);
});
function makeLabelSprite(text, opts = {}) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 84;
  const x = c.getContext('2d');
  const rr = (rx, ry, rw, rh, r) => { x.beginPath(); x.moveTo(rx + r, ry); x.lineTo(rx + rw - r, ry); x.quadraticCurveTo(rx + rw, ry, rx + rw, ry + r); x.lineTo(rx + rw, ry + rh - r); x.quadraticCurveTo(rx + rw, ry + rh, rx + rw - r, ry + rh); x.lineTo(rx + r, ry + rh); x.quadraticCurveTo(rx, ry + rh, rx, ry + rh - r); x.lineTo(rx, ry + r); x.quadraticCurveTo(rx, ry, rx + r, ry); x.closePath(); };
  x.fillStyle = opts.bg || 'rgba(255,253,247,0.98)'; rr(8, 12, 304, 60, 16); x.fill();
  x.strokeStyle = opts.border || 'rgba(45,38,28,0.7)'; x.lineWidth = 4; rr(8, 12, 304, 60, 16); x.stroke();
  x.fillStyle = opts.color || '#1c1915'; x.font = `700 ${opts.font || 38}px Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, 160, 44);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
  const sp = new THREE.Sprite(m); sp.scale.set((opts.scaleX || 1.45) * 1.25, (opts.scaleY || 0.38) * 1.25, 1); sp.renderOrder = 40;
  return sp;
}
function rebuildDimensions() {
  disposeGroup(dimsGroup);
  dimsGroup.visible = showDimensions && !walkMode;
  if (!showDimensions) return;
  const fmt = (v) => v.toFixed(2).replace('.', ',');
  for (const w of state.walls) {
    if (w.hide) continue;
    if (!displayAllLevels && levelOf(w) !== activeLevel) continue;
    const len = Math.hypot(w.x2 - w.x1, w.z2 - w.z1); if (len < 0.25) continue;
    const sp = makeLabelSprite(`${fmt(len)} м`, { scaleX: Math.min(1.55, 0.74 + len * 0.065), scaleY: 0.4 });
    sp.position.set((w.x1 + w.x2) / 2, levelBaseY(w.level) + wallHeightOf(w) + 0.18, (w.z1 + w.z2) / 2);
    dimsGroup.add(sp);
  }
  for (const f of state.floors) {
    if (state.truck && activeLevel === 0 && !displayAllLevels) continue;
    if (!displayAllLevels && levelOf(f) !== activeLevel) continue;
    const x1 = Math.min(f.x1, f.x2), x2 = Math.max(f.x1, f.x2), z1 = Math.min(f.z1, f.z2), z2 = Math.max(f.z1, f.z2);
    const fw = x2 - x1, fd = z2 - z1; if (fw < 0.2 || fd < 0.2) continue;
    // подпись только для пола, если комната одна/этаж активен — не перегружаем сцену
    const sp = makeLabelSprite(`${fmt(fw)} × ${fmt(fd)} м`, { scaleX: 1.9, scaleY: 0.46, font: 34, bg: 'rgba(255,251,244,0.95)' });
    sp.position.set((x1 + x2) / 2, levelBaseY(f.level) + 0.16, (z1 + z2) / 2);
    dimsGroup.add(sp);
  }
  if (state.truck && activeLevel === 0 && !displayAllLevels) {
    const spec = currentTruckSpec();
    const base = levelBaseY(0);
    // floor-to-roof height dimension from truck specs
    const hx = -spec.L / 2 - 0.12, hz = -spec.W / 2 - 0.12;
    const hMat = new THREE.LineBasicMaterial({ color: 0x2f6fa5, depthTest: false });
    const hLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(hx, base + 0.02, hz), new THREE.Vector3(hx, base + spec.H, hz)
    ]), hMat);
    hLine.renderOrder = 41; dimsGroup.add(hLine);
    const tick = (y) => {
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(hx - 0.10, base + y, hz), new THREE.Vector3(hx + 0.10, base + y, hz)
      ]), hMat);
      l.renderOrder = 41; dimsGroup.add(l);
    };
    tick(0.02); tick(spec.H);
    const hSp = makeLabelSprite(`Высота ${fmt(spec.H)} м`, { scaleX: 1.75, scaleY: 0.42, font: 32, bg: 'rgba(255,251,244,0.95)' });
    hSp.position.set(hx, base + spec.H / 2, hz); hSp.renderOrder = 42; dimsGroup.add(hSp);
    const cSp = makeLabelSprite(`${fmt(spec.L)} × ${fmt(spec.W)} × ${fmt(spec.H)} м`, { scaleX: 2.5, scaleY: 0.5, font: 30, bg: 'rgba(255,251,244,0.96)' });
    cSp.position.set(0, base + 0.14, 0); cSp.renderOrder = 42; dimsGroup.add(cSp);
    // interior length and width labels (do not use wall centerlines with wall thickness)
    const lSp = makeLabelSprite(`${fmt(spec.L)} м`, { scaleX: Math.min(1.55, 0.74 + spec.L * 0.065), scaleY: 0.4 });
    lSp.position.set(0, base + spec.H + 0.16, spec.W / 2 + 0.28); dimsGroup.add(lSp);
    const wSp = makeLabelSprite(`${fmt(spec.W)} м`, { scaleX: Math.min(1.55, 0.74 + spec.W * 0.065), scaleY: 0.4 });
    wSp.position.set(spec.L / 2 + 0.28, base + spec.H + 0.16, 0); dimsGroup.add(wSp);
  }
}
function objectRoomTop() {
  if (state.truck && activeLevel === 0 && !displayAllLevels) {
    const s = currentTruckSpec(); if (s) return s.H;
  }
  return WALL_H;
}
function raiseSelectedObject(dir, step = 0.1) {
  const obj = objectById(selectedId);
  if (!obj) { showToast('Выберите предмет, затем ↑ / ↓ — поднять или опустить', 'warn'); return; }
  if (isCeilingKind(obj.kind)) { showToast('Потолочный светильник не двигается по высоте', 'warn'); return; }
  const top = objectRoomTop();
  const h = objectApproxHeight(obj);
  const maxY = Math.max(0, top - h - 0.02);
  const cur = clamp(Number(obj.y) || 0, 0, maxY);
  const ny = clamp(cur + dir * step, 0, maxY);
  if (Math.abs(ny - cur) < 1e-4) {
    showToast(dir > 0 ? 'Выше нельзя: не хватает высоты до потолка/крыши' : 'Предмет уже на полу', 'warn');
    return;
  }
  obj.y = Math.round(ny * 1000) / 1000;
  updateInspectorObject(o => {}, true); updateInspector();
  showToast(`Высота: ${fmtRu(ny, 2)} м` + (state.truck && activeLevel === 0 ? ` · крыша кузова ${fmtRu(top, 2)} м` : ''));
}
function duplicateSelected() {
  const obj = objectById(selectedId); if (!obj) { showToast('Выберите объект для дублирования', 'warn'); return; }
  const copy = JSON.parse(JSON.stringify(obj));
  copy.id = state.nextId++;
  copy.x = obj.x + 0.35; copy.z = obj.z + 0.35;
  const cp = clampToRoom(copy.x, copy.z, copy, { x: obj.x, z: obj.z });
  copy.x = cp.x; copy.z = cp.z;
  state.objects.push(copy);
  rebuildObjects(); selectObject(copy.id); updateInspector(); record(); updateStats();
  showToast('Объект продублирован');
}
function rebuildUnderlay() {
  disposeGroup(underlayGroup);
  if (readOnly || displayAllLevels || activeLevel <= 0 || !showUnderlay) return;
  const src = activeLevel - 1;
  const y = levelBaseY(activeLevel) + 0.012;
  const lineMat = new THREE.LineBasicMaterial({ color: 0x2f6fa5, transparent: true, opacity: 0.72, depthWrite: false });
  const fillMat = new THREE.MeshBasicMaterial({ color: 0x9db9d1, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  const wallMat = new THREE.MeshBasicMaterial({ color: 0x2f6fa5, transparent: true, opacity: 0.46, depthWrite: false });
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0x1f4f7a, transparent: true, opacity: 0.8, depthWrite: false });
  let any = false;
  for (const f of state.floors) {
    if (levelOf(f) !== src) continue;
    const x1 = Math.min(f.x1, f.x2), x2 = Math.max(f.x1, f.x2), z1 = Math.min(f.z1, f.z2), z2 = Math.max(f.z1, f.z2);
    const w = x2 - x1, d = z2 - z1; if (w < 0.05 || d < 0.05) continue;
    any = true;
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(w, d), fillMat);
    fill.rotation.x = -Math.PI / 2; fill.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); fill.renderOrder = 2; underlayGroup.add(fill);
    const pts = [new THREE.Vector3(x1, y + 0.002, z1), new THREE.Vector3(x2, y + 0.002, z1), new THREE.Vector3(x2, y + 0.002, z2), new THREE.Vector3(x1, y + 0.002, z2)];
    const loop = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), lineMat); loop.renderOrder = 3; underlayGroup.add(loop);
    const ew = 0.05, eh = 0.01;
    [[(x1+x2)/2, z1, w, ew], [(x1+x2)/2, z2, w, ew], [x1, (z1+z2)/2, ew, d], [x2, (z1+z2)/2, ew, d]].forEach(([ex, ez, sx, sz]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(sx, eh, sz), edgeMat); b.position.set(ex, y + 0.005, ez); b.renderOrder = 3; underlayGroup.add(b);
    });
  }
  for (const w of state.walls) {
    if (levelOf(w) !== src) continue;
    const dx = w.x2 - w.x1, dz = w.z2 - w.z1, len = Math.hypot(dx, dz); if (len < 0.02) continue;
    any = true;
    const strip = new THREE.Mesh(new THREE.BoxGeometry(len, 0.012, WALL_T), wallMat);
    strip.position.set((w.x1 + w.x2) / 2, y + 0.004, (w.z1 + w.z2) / 2);
    strip.rotation.y = Math.atan2(-dz, dx); strip.renderOrder = 3; underlayGroup.add(strip);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(w.x1, y + 0.012, w.z1), new THREE.Vector3(w.x2, y + 0.012, w.z2)]), new THREE.LineBasicMaterial({ color: 0x1f4f7a, transparent: true, opacity: 0.85, depthWrite: false }));
    line.renderOrder = 4; underlayGroup.add(line);
    [[w.x1, w.z1], [w.x2, w.z2]].forEach(([px, pz]) => {
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.045, 14), new THREE.MeshBasicMaterial({ color: 0x1f4f7a, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }));
      dot.rotation.x = -Math.PI / 2; dot.position.set(px, y + 0.014, pz); dot.renderOrder = 4; underlayGroup.add(dot);
    });
  }
  if (!any) {
    // если внизу пока пусто — показываем только лёгкую сетку-ориентир 1×1 м на плоскости этажа
    const mat = new THREE.LineBasicMaterial({ color: 0x2f6fa5, transparent: true, opacity: 0.18, depthWrite: false });
    for (let k = -HALF; k <= HALF; k++) {
      const l1 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(k, y, -HALF), new THREE.Vector3(k, y, HALF)]), mat);
      const l2 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-HALF, y, k), new THREE.Vector3(HALF, y, k)]), mat);
      l1.renderOrder = 1; l2.renderOrder = 1; underlayGroup.add(l1); underlayGroup.add(l2);
    }
  }
}
function rebuildRoomLighting() {
  disposeGroup(roomShadowGroup);
  const isActive = (it) => levelOf(it) === activeLevel;
  const rooms = [];
  const byRoom = {};
  for (const w of state.walls) {
    if (w.hide || !isActive(w) || !w.roomId) continue;
    (byRoom[w.roomId] = byRoom[w.roomId] || []).push(w);
  }
  for (const rid of Object.keys(byRoom)) {
    const ws = byRoom[rid]; if (ws.length < 3) continue;
    let x1 = Infinity, x2 = -Infinity, z1 = Infinity, z2 = -Infinity, h = WALL_H;
    ws.forEach(w => { x1 = Math.min(x1, w.x1, w.x2); x2 = Math.max(x2, w.x1, w.x2); z1 = Math.min(z1, w.z1, w.z2); z2 = Math.max(z2, w.z1, w.z2); h = Math.max(h, wallHeightOf(w)); });
    if (x2 - x1 > 0.4 && z2 - z1 > 0.4) rooms.push({ x1, x2, z1, z2, h });
  }
  const wsAll = state.walls.filter(w => !w.hide && isActive(w));
  for (const f of state.floors) {
    if (!isActive(f) || f.roomId) continue;
    const x1 = Math.min(f.x1, f.x2), x2 = Math.max(f.x1, f.x2), z1 = Math.min(f.z1, f.z2), z2 = Math.max(f.z1, f.z2);
    if (x2 - x1 < 0.5 || z2 - z1 < 0.5) continue;
    const tol = 0.45;
    const sideCover = (horiz, val) => wsAll.some(w => {
      const az1 = Math.min(w.z1, w.z2), az2 = Math.max(w.z1, w.z2), ax1 = Math.min(w.x1, w.x2), ax2 = Math.max(w.x1, w.x2);
      if (horiz) return Math.abs(az1 - val) < tol && Math.abs(az2 - val) < tol && ax1 <= x1 + 0.5 && ax2 >= x2 - 0.5;
      return Math.abs(ax1 - val) < tol && Math.abs(ax2 - val) < tol && az1 <= z1 + 0.5 && az2 >= z2 - 0.5;
    });
    if (!(sideCover(true, z1) && sideCover(true, z2) && sideCover(false, x1) && sideCover(false, x2))) continue;
    let h = WALL_H;
    wsAll.forEach(w => { const near = Math.abs(w.z1 - z1) < tol || Math.abs(w.z2 - z1) < tol || Math.abs(w.z1 - z2) < tol || Math.abs(w.z2 - z2) < tol || Math.abs(w.x1 - x1) < tol || Math.abs(w.x2 - x1) < tol || Math.abs(w.x1 - x2) < tol || Math.abs(w.x2 - x2) < tol; if (near) h = Math.max(h, wallHeightOf(w)); });
    rooms.push({ x1, x2, z1, z2, h });
  }
  // собираем источники света активного этажа: напольные/настольные лампы, потолочные, LED и настенные бра
  const lights2D = [];
  for (const o of state.objects) {
    if (levelOf(o) !== activeLevel) continue;
    if (o.kind === 'led_loop' || o.kind === 'led_seg') lights2D.push({ x: o.x, z: o.z, led: true });
    else if (/^lamp/.test(o.kind) || /^ceil_/.test(o.kind)) lights2D.push({ x: o.x, z: o.z, led: false });
  }
  for (const o of state.openings) {
    if (levelOf(o) !== activeLevel) continue;
    if (o.cat === 'light' || String(o.style || '').startsWith('sc_')) {
      const w = state.walls.find(w => w.id === o.wallId);
      if (w) { const t = o.t ?? 0.5; lights2D.push({ x: w.x1 + (w.x2 - w.x1) * t, z: w.z1 + (w.z2 - w.z1) * t, led: false }); }
    }
  }
  const base = levelBaseY(activeLevel);
  rooms.forEach(r => {
    const inRoom = lights2D.filter(p => p.x >= r.x1 - 0.35 && p.x <= r.x2 + 0.35 && p.z >= r.z1 - 0.35 && p.z <= r.z2 + 0.35);
    const hasLamp = inRoom.some(p => !p.led), hasLed = inRoom.some(p => p.led);
    const op = hasLamp ? (hasLed ? 0.36 : 0.26) : (hasLed ? 0.58 : 0.80);
    const mat = new THREE.MeshBasicMaterial({ color: 0x03060b, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide });
    const w = Math.max(0.2, r.x2 - r.x1 - 0.14), d = Math.max(0.2, r.z2 - r.z1 - 0.14), h = Math.max(0.2, r.h - 0.1);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set((r.x1 + r.x2) / 2, base + h / 2 + 0.03, (r.z1 + r.z2) / 2);
    m.castShadow = false; m.receiveShadow = false; m.renderOrder = 4;
    roomShadowGroup.add(m);
  });
}
function rebuildAll() {
  rebuildWalls(); rebuildFloors(); rebuildFoundations(); rebuildTerraces(); rebuildOpenings(); rebuildObjects(); rebuildTruck(); rebuildUnderlay(); rebuildDimensions(); rebuildRoomLighting();
  updateGroundGrid();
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
  } else if (selectedOpeningId) {
    target = openingsGroup.children.find(c => c.userData.openingId === selectedOpeningId) || null;
    if (!target) { selectedOpeningId = null; }
  } else if (selectedFoundationId) {
    target = foundationsGroup.children.find(c => c.userData.fndId === selectedFoundationId) || null;
    if (!target) { selectedFoundationId = null; }
  } else if (selectedTerraceId) {
    target = terracesGroup.children.find(c => c.userData.terraceId === selectedTerraceId) || null;
    if (!target) { selectedTerraceId = null; }
  }
  if (!target) { const w = $('rotWheel'); if (w) w.hidden = true; return; }
  target.updateWorldMatrix(true, true);
  const tight = new THREE.Box3();
  target.traverse(o => {
    if (!o.isMesh || o.userData.isBlob || !o.geometry) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    if (o.geometry.boundingBox) tight.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
  });
  if (tight.isEmpty()) tight.setFromObject(target);
  selectionBox = new THREE.Box3Helper(tight, 0xE9001C);
  selectionBox.material.depthTest = false; selectionBox.material.transparent = true; selectionBox.material.opacity = 0.98;
  selectionBox.renderOrder = 50; scene.add(selectionBox);
  positionRotationWheel();
}

/* ---------- catalog ---------- */
function iconSvg(item) {
  const c = item.color;
  if (item.cat === 'rooms') {
    return `<svg viewBox="0 0 64 64"><rect x="7" y="10" width="50" height="44" fill="rgba(255,255,255,.65)" stroke="${c}" stroke-width="3"/><path d="M22 10 V54 M7 31 H57" stroke="${c}" stroke-width="2.2"/><rect x="10" y="37" width="9" height="12" fill="${c}" opacity=".55"/><rect x="26" y="15" width="14" height="10" fill="${c}" opacity=".45"/><circle cx="48" cy="42" r="5" fill="${c}" opacity=".35"/><rect x="1" y="1" width="62" height="62" fill="none" stroke="rgba(0,0,0,.18)"/></svg>`;
  }
  if (item.cat === 'warehouse') {
    if (item.kind.includes('pallet')) {
      return `<svg viewBox="0 0 64 64"><g fill="${c}" stroke="rgba(60,35,10,.35)"><rect x="8" y="16" width="48" height="7" rx="1"/><rect x="8" y="27" width="48" height="7" rx="1"/><rect x="18" y="16" width="7" height="25"/><rect x="39" y="16" width="7" height="25"/><rect x="8" y="41" width="48" height="7" rx="1"/><rect x="8" y="48" width="12" height="6"/><rect x="26" y="48" width="12" height="6"/><rect x="44" y="48" width="12" height="6"/></g><rect x="1" y="1" width="62" height="62" fill="none" stroke="rgba(0,0,0,.18)"/></svg>`;
    }
    return `<svg viewBox="0 0 64 64"><rect x="12" y="18" width="40" height="34" rx="1" fill="${c}" stroke="rgba(60,35,10,.35)" stroke-width="1.5"/><rect x="12" y="18" width="40" height="34" fill="none" stroke="rgba(255,255,255,.22)"/><rect x="30" y="18" width="4" height="34" fill="rgba(240,225,190,.75)"/><rect x="15" y="22" width="10" height="8" fill="rgba(255,252,245,.8)"/><path d="M16 35 H24 M16 39 H22" stroke="rgba(70,45,20,.5)" stroke-width="1.6"/><path d="M12 24 L52 46 M52 24 L12 46" stroke="rgba(60,35,10,.14)" stroke-width="1.5"/><rect x="1" y="1" width="62" height="62" fill="none" stroke="rgba(0,0,0,.18)"/></svg>`;
  }
  if (item.cat === 'roofs') {
    return `<svg viewBox="0 0 64 64"><path d="M6 34 L32 12 L58 34 L58 39 L32 18 L6 39 Z" fill="${c}" stroke="rgba(0,0,0,.28)" stroke-width="1.5"/><rect x="14" y="38" width="36" height="14" fill="rgba(255,255,255,.45)" stroke="rgba(0,0,0,.18)"/></svg>`;
  }
  if (item.cat === 'trucks') {
    return `<svg viewBox="0 0 64 64"><rect x="4" y="26" width="36" height="22" rx="2" fill="${c}" stroke="rgba(0,0,0,.22)"/><path d="M9 31 H35 M9 36 H35" stroke="rgba(0,0,0,.12)" stroke-width="1.6"/><path d="M40 30 H50 L57 40 V48 H40 Z" fill="#5b6a78"/><rect x="45" y="32" width="9" height="8" rx="1.5" fill="rgba(170,215,232,.7)"/><circle cx="17" cy="49" r="5.5" fill="#22262b"/><circle cx="48" cy="49" r="5.5" fill="#22262b"/><circle cx="17" cy="49" r="2" fill="#b9bdc2"/><circle cx="48" cy="49" r="2" fill="#b9bdc2"/></svg>`;
  }
  if (item.cat === 'holes') {
    return `<svg viewBox="0 0 64 64"><rect x="10" y="14" width="44" height="36" fill="#ddd6cb" stroke="rgba(0,0,0,.15)"/><rect x="20" y="23" width="24" height="18" fill="#3a3d42" stroke="#B08D4F" stroke-width="2.5" stroke-dasharray="5 3"/><path d="M20 23 L44 41 M44 23 L20 41" stroke="rgba(255,255,255,.45)" stroke-width="2"/><rect x="1" y="1" width="62" height="62" fill="none" stroke="rgba(0,0,0,.18)"/></svg>`;
  }
  if (item.cat === 'structure') {
    if (item.kind.startsWith('beam_')) {
      return `<svg viewBox="0 0 64 64"><line x1="4" y1="10" x2="60" y2="10" stroke="#b9b2a7" stroke-width="2"/><rect x="7" y="17" width="50" height="12" rx="2" fill="${c}" stroke="rgba(0,0,0,.22)"/><rect x="11" y="36" width="42" height="6" rx="2" fill="${c}" stroke="rgba(0,0,0,.15)"/><line x1="10" y1="23.5" x2="54" y2="23.5" stroke="rgba(255,255,255,.25)" stroke-width="2"/></svg>`;
    }
    return `<svg viewBox="0 0 64 64"><rect x="22" y="14" width="20" height="36" fill="${c}" stroke="rgba(0,0,0,.22)"/><rect x="16" y="48" width="32" height="6" fill="${c}" stroke="rgba(0,0,0,.22)"/><rect x="16" y="10" width="32" height="5" fill="${c}" stroke="rgba(0,0,0,.18)"/><line x1="32" y1="20" x2="32" y2="46" stroke="rgba(255,255,255,.22)" stroke-width="2"/></svg>`;
  }
  if (item.cat === 'walls' || item.cat === 'floors') {
    let pat = '';
    const fin = item.finish || '';
    if (fin.startsWith('wp_gen_')) {
      const wi = (parseInt(fin.slice(7), 10) - 1) % 10;
      if (wi === 0 || wi === 9) pat = `<path d="M8 0 V64 M20 0 V64 M32 0 V64 M44 0 V64 M56 0 V64" stroke="rgba(255,255,255,.38)" stroke-width="5"/>` + (wi === 9 ? `<path d="M0 12 H64 M0 30 H64 M0 48 H64" stroke="rgba(0,0,0,.16)" stroke-width="5"/>` : '');
      else if (wi === 1) pat = `<g fill="rgba(255,255,255,.4)"><circle cx="12" cy="12" r="3"/><circle cx="36" cy="12" r="3"/><circle cx="24" cy="28" r="3"/><circle cx="52" cy="28" r="3"/><circle cx="12" cy="44" r="3"/><circle cx="36" cy="44" r="3"/></g>`;
      else if (wi === 2) pat = `<path d="M0 0 L64 64 M64 0 L0 64 M0 32 L32 0 L64 32 L32 64 Z" stroke="rgba(255,255,255,.36)" stroke-width="2" fill="none"/>`;
      else if (wi === 3) pat = `<path d="M0 16 L16 4 L32 16 L48 4 L64 16 M0 40 L16 28 L32 40 L48 28 L64 40" stroke="rgba(255,255,255,.4)" stroke-width="3" fill="none"/>`;
      else if (wi === 4) pat = `<path d="M0 0 L64 64 M64 0 L0 64 M32 0 V64 M0 32 H64" stroke="rgba(255,255,255,.3)" stroke-width="2"/>`;
      else if (wi === 5) pat = `<path d="M0 10 Q8 22 16 10 Q24 22 32 10 Q40 22 48 10 Q56 22 64 10 M0 28 Q8 40 16 28 Q24 40 32 28 Q40 40 48 28 Q56 40 64 28 M0 46 Q8 58 16 46 Q24 58 32 46 Q40 58 48 46 Q56 58 64 46" stroke="rgba(255,255,255,.38)" stroke-width="2.5" fill="none"/>`;
      else if (wi === 6) pat = `<path d="M0 16 Q16 4 32 16 T64 16 M0 36 Q16 24 32 36 T64 36 M0 56 Q16 44 32 56 T64 56" stroke="rgba(255,255,255,.36)" stroke-width="2.5" fill="none"/>`;
      else if (wi === 7) pat = `<g fill="rgba(255,255,255,.34)"><ellipse cx="16" cy="16" rx="1.8" ry="1"/><ellipse cx="32" cy="28" rx="1.8" ry="1"/><ellipse cx="48" cy="14" rx="1.8" ry="1"/><ellipse cx="14" cy="44" rx="1.8" ry="1"/><ellipse cx="40" cy="50" rx="1.8" ry="1"/></g>`;
      else pat = `<g fill="rgba(255,255,255,.36)"><circle cx="16" cy="16" r="3"/><circle cx="48" cy="16" r="3"/><circle cx="32" cy="32" r="3"/><circle cx="16" cy="48" r="3"/><circle cx="48" cy="48" r="3"/></g>`;
    } else if (fin === 'wp_stripe') pat = `<path d="M10 0 V64 M26 0 V64 M42 0 V64 M58 0 V64" stroke="rgba(255,255,255,.35)" stroke-width="6"/>`;
    else if (fin === 'wp_damask' || fin === 'wp_floral') pat = `<g stroke="rgba(90,60,30,.35)" fill="none" stroke-width="1.8"><path d="M16 16 L24 24 L16 32 L8 24 Z M40 16 L48 24 L40 32 L32 24 Z M28 40 L36 48 L28 56 L20 48 Z M52 40 L60 48 L52 56 L44 48 Z"/></g>`;
    else if (fin === 'wp_geo') pat = `<path d="M0 64 L32 0 L64 64 M0 32 L32 64 L64 32" stroke="rgba(50,90,80,.3)" stroke-width="2" fill="none"/>`;
    else if (fin === 'wp_linen' || fin === 'wp_loft') pat = `<path d="M0 8 H64 M0 20 H64 M0 32 H64 M0 44 H64 M0 56 H64 M8 0 V64 M20 0 V64 M32 0 V64 M44 0 V64 M56 0 V64" stroke="rgba(80,60,40,.16)" stroke-width="1.2"/>`;
    else if (fin.startsWith('tile')) pat = fin === 'tile_mosaic' ? `<path d="M0 8 H64 M0 16 H64 M0 24 H64 M0 32 H64 M0 40 H64 M0 48 H64 M0 56 H64 M8 0 V64 M16 0 V64 M24 0 V64 M32 0 V64 M40 0 V64 M48 0 V64 M56 0 V64" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>` : `<path d="M0 20 H64 M0 42 H64 M20 0 V64 M44 0 V64" stroke="rgba(255,255,255,.55)" stroke-width="2"/>`;
    else if (item.cat === 'floors') {
      const fp = item.pattern || 'planks';
      if (fp === 'tile' || fp === 'stone') pat = `<path d="M0 21 H64 M0 43 H64 M21 0 V64 M43 0 V64" stroke="rgba(0,0,0,.17)" stroke-width="1.5"/>`;
      else if (fp === 'checker') pat = `<rect x="0" y="0" width="32" height="32" fill="rgba(0,0,0,.25)"/><rect x="32" y="32" width="32" height="32" fill="rgba(0,0,0,.25)"/>`;
      else if (fp === 'herringbone') pat = `<path d="M0 16 L16 0 M16 32 L32 16 M32 48 L48 32 M48 64 L64 48 M16 32 L0 48 M32 48 L16 64 M48 0 L64 16" stroke="rgba(55,30,10,.25)" stroke-width="2"/>`;
      else if (fp === 'marble') pat = `<path d="M6 54 C18 30 28 46 40 22 S56 30 62 8" stroke="rgba(80,85,95,.28)" stroke-width="2" fill="none"/>`;
      else if (fp === 'carpet') pat = `<path d="M4 8 H60 M4 16 H60 M4 24 H60 M4 32 H60 M4 40 H60 M4 48 H60 M4 56 H60" stroke="rgba(0,0,0,.10)" stroke-width="2" stroke-dasharray="2 3"/>`;
      else if (fp === 'terrazzo') pat = `<g fill="rgba(80,60,40,.3)"><circle cx="12" cy="14" r="3"/><circle cx="40" cy="22" r="2"/><circle cx="24" cy="42" r="3.5"/><circle cx="50" cy="50" r="2.5"/></g>`;
      else pat = `<path d="M0 32 H64 M0 48 H64 M18 24 V64 M42 24 V64" stroke="rgba(0,0,0,.16)" stroke-width="1.5"/>`;
    }
    return `<svg viewBox="0 0 64 64" preserveAspectRatio="none"><rect width="64" height="64" fill="${c}"/>${pat}<rect x="1" y="1" width="62" height="62" fill="none" stroke="rgba(0,0,0,.12)"/></svg>`;
  }
  const k = KIND_ALIAS[item.kind] || (OBJECT_BY_KIND[item.kind] && OBJECT_BY_KIND[item.kind].baseKind) || item.kind;
  const stroke = 'rgba(0,0,0,.18)';
  if (item.cat === 'doors') {
    const glassy = /glass|office|sliding|full|metal/.test(item.style || '');
    const dark = item.color === '#2b2d31' || item.color === '#3c4045' || item.color === '#5b6066';
    const frame = dark ? '#3a3d42' : item.color;
    const panel = glassy ? `<rect x="19" y="13" width="26" height="40" fill="rgba(170,215,232,.55)" stroke="${frame}" stroke-width="3"/>` : `<rect x="18" y="12" width="28" height="42" fill="${item.color}" stroke="${frame}" stroke-width="2"/><rect x="22" y="17" width="20" height="14" fill="rgba(255,255,255,.16)"/><rect x="22" y="34" width="20" height="14" fill="rgba(255,255,255,.16)"/>`;
    return `<svg viewBox="0 0 64 64">${panel}<circle cx="40" cy="34" r="1.7" fill="${dark ? '#d0d4d6' : '#e5d7ae'}"/><rect x="1" y="1" width="62" height="62" fill="none" stroke="${stroke}"/></svg>`;
  }
  if (item.cat === 'windows') {
    const frame = item.color === '#f2f0ea' ? '#e9e5dc' : item.color;
    if (item.style === 'round') return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="21" fill="rgba(170,215,232,.55)" stroke="${frame}" stroke-width="4"/><path d="M11 32 H53 M32 11 V53" stroke="${frame}" stroke-width="2.5"/><rect x="1" y="1" width="62" height="62" fill="none" stroke="${stroke}"/></svg>`;
    const bars = item.style === 'strip' ? 4 : (item.style === 'vitrage' ? 3 : 1);
    let lines = ''; for (let i = 1; i <= bars; i++) { const x = 12 + 40 * i / (bars + 1); lines += `<path d="M${x} 12 V52" stroke="${frame}" stroke-width="2.2"/>`; }
    return `<svg viewBox="0 0 64 64"><rect x="10" y="12" width="44" height="40" fill="rgba(170,215,232,.5)" stroke="${frame}" stroke-width="4"/>${lines}<rect x="1" y="1" width="62" height="62" fill="none" stroke="${stroke}"/></svg>`;
  }
  let art = '';
  if (k.startsWith('table_')) {
    if (k === 'table_round' || k === 'table_semi') art = `<ellipse cx="32" cy="27" rx="18" ry="8" fill="${c}"/><path d="M32 35 V50 M24 52 H40" stroke="${c}" stroke-width="3"/>`;
    else if (k === 'table_oval' || k === 'table_conf_oval') art = `<ellipse cx="32" cy="27" rx="22" ry="7" fill="${c}"/><path d="M32 34 V50 M24 52 H40" stroke="${c}" stroke-width="3"/>`;
    else if (k === 'table_conf_long') art = `<rect x="6" y="24" width="52" height="6" fill="${c}"/><path d="M14 30 V48 M50 30 V48" stroke="${c}" stroke-width="4"/>`;
    else if (k === 'table_coffee_glass') art = `<rect x="12" y="26" width="40" height="4" fill="rgba(150,205,225,.7)" stroke="${c}" stroke-width="2"/><path d="M17 30 V48 M47 30 V48" stroke="${c}" stroke-width="3"/><rect x="18" y="40" width="28" height="3" fill="rgba(150,205,225,.6)"/>`;
    else if (k.startsWith('table_corner')) art = `<path d="M12 22 H44 V29 H19 V46 H12 Z" fill="${c}"/><path d="M15 29 V46 M41 29 V46" stroke="${c}" stroke-width="3"/>`;
    else art = `<rect x="11" y="23" width="42" height="7" fill="${c}"/><path d="M17 30 V48 M47 30 V48" stroke="${c}" stroke-width="3"/>`;
  } else if (k.startsWith('sofa') || ['armchair', 'lounge', 'pouf'].includes(k)) {
    art = `<rect x="10" y="31" width="44" height="14" rx="3" fill="${c}"/><rect x="10" y="22" width="44" height="13" rx="4" fill="${c}" opacity=".82"/><rect x="8" y="28" width="6" height="18" rx="2" fill="${c}"/><rect x="50" y="28" width="6" height="18" rx="2" fill="${c}"/>`;
  } else if (k.startsWith('bed') || k === 'daybed') {
    if (k === 'bed_round') art = `<ellipse cx="32" cy="38" rx="22" ry="14" fill="${c}"/><rect x="17" y="20" width="30" height="10" rx="3" fill="${c}" opacity=".8"/><circle cx="25" cy="26" r="5" fill="#f1efe9"/><circle cx="39" cy="26" r="5" fill="#f1efe9"/>`;
    else art = `<rect x="14" y="27" width="36" height="23" rx="2" fill="${c}"/><rect x="14" y="18" width="36" height="10" rx="2" fill="${c}" opacity=".8"/><rect x="19" y="22" width="11" height="6" rx="2" fill="#f1efe9"/><rect x="35" y="22" width="11" height="6" rx="2" fill="#f1efe9"/>`;
  } else if (['chair', 'chair_soft', 'chair_arm', 'chair_director', 'chair_office', 'chair_ergo', 'chair_operator', 'chair_visitor', 'chair_conf', 'stool_round', 'stool_square', 'bar_stool', 'bench'].includes(k)) {
    if (k === 'stool_round' || k === 'stool_square' || k === 'bar_stool') art = `<ellipse cx="32" cy="27" rx="12" ry="5" fill="${c}"/><path d="M22 29 L18 51 M42 29 L46 51 M32 32 V51" stroke="${c}" stroke-width="3"/>`;
    else art = `<rect x="21" y="29" width="22" height="6" fill="${c}"/><path d="M21 26 V19 H43 V26 M24 35 V49 M40 35 V49" fill="none" stroke="${c}" stroke-width="3"/>`;
  } else if (k.startsWith('vitrine_')) {
    art = `<rect x="18" y="8" width="28" height="48" rx="2" fill="rgba(185,220,232,.45)" stroke="${c}" stroke-width="3"/><path d="M18 22 H46 M18 34 H46 M18 46 H46" stroke="${c}" stroke-width="2"/><rect x="22" y="12" width="7" height="7" fill="#b46a57"/><rect x="33" y="26" width="8" height="6" fill="#c9a45b"/><rect x="23" y="37" width="6" height="7" fill="#4c7a58"/>`;
  } else if (['shelf_tall', 'shelf_low', 'shelf_open', 'shelf_glass', 'shelf_corner'].includes(k)) {
    art = `<rect x="17" y="10" width="30" height="45" fill="${c}"/><path d="M17 21 H47 M17 32 H47 M17 43 H47" stroke="rgba(255,255,255,.55)" stroke-width="2.5"/><rect x="21" y="13" width="5" height="7" fill="#c9a45b"/><rect x="30" y="23" width="7" height="8" fill="#b46a57"/><rect x="22" y="35" width="6" height="7" fill="#5c7b63"/>`;
  } else if (['wardrobe', 'wardrobe_wide', 'dresser', 'shelf', 'bookshelf', 'cabinet', 'sideboard', 'tv_stand', 'rack', 'chest', 'reception_desk', 'tribune', 'screen_office', 'file_cabinet4', 'doc_cabinet', 'archive_shelf', 'safe', 'archive_box', 'doc_trays', 'folders'].includes(k)) {
    if (k === 'reception_desk') art = `<rect x="8" y="24" width="48" height="8" fill="${c}"/><rect x="11" y="32" width="42" height="19" fill="${c}" opacity=".78"/><circle cx="22" cy="40" r="6" fill="#B08D4F"/><text x="22" y="43" font-size="7" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="bold">UM</text><rect x="32" y="36" width="16" height="3" fill="rgba(0,0,0,.28)"/><rect x="32" y="42" width="11" height="3" fill="rgba(0,0,0,.2)"/>`;
    else if (k === 'tribune') art = `<path d="M22 23 H42 L46 27 H18 Z" fill="${c}"/><rect x="25" y="27" width="14" height="26" fill="${c}"/><rect x="17" y="51" width="30" height="4" fill="${c}"/><path d="M39 22 V13" stroke="#2a2d32" stroke-width="2"/><circle cx="39" cy="12" r="3" fill="#2a2d32"/>`;
    else if (k === 'screen_office') art = `<rect x="9" y="19" width="32" height="34" rx="1" fill="${c}" opacity=".85"/><path d="M14 19 V53 M40 19 V53 M9 18 H57" stroke="#2a2d32" stroke-width="2"/><path d="M9 53 L6 57 M57 53 L60 57" stroke="#2a2d32" stroke-width="2"/>`;
    else if (k === 'file_cabinet4') art = `<rect x="20" y="12" width="24" height="42" fill="${c}"/><path d="M20 22 H44 M20 32 H44 M20 42 H44" stroke="rgba(0,0,0,.28)" stroke-width="1.5"/><path d="M28 17 H36 M28 27 H36 M28 37 H36 M28 47 H36" stroke="rgba(255,255,255,.75)" stroke-width="2"/>`;
    else if (k === 'doc_cabinet') art = `<rect x="16" y="10" width="32" height="46" fill="${c}"/><rect x="20" y="14" width="11" height="17" fill="rgba(185,220,232,.55)"/><rect x="33" y="14" width="11" height="17" fill="rgba(185,220,232,.55)"/><path d="M16 34 H48 M32 34 V56" stroke="rgba(0,0,0,.28)" stroke-width="2"/><rect x="21" y="38" width="9" height="12" fill="rgba(255,255,255,.18)"/><rect x="34" y="38" width="9" height="12" fill="rgba(255,255,255,.18)"/>`;
    else if (k === 'archive_shelf') art = `<rect x="14" y="9" width="36" height="47" fill="none" stroke="${c}" stroke-width="3"/><path d="M14 21 H50 M14 33 H50 M14 45 H50" stroke="${c}" stroke-width="2.5"/><rect x="18" y="12" width="7" height="8" fill="#c2a579"/><rect x="27" y="24" width="9" height="8" fill="#b68f63"/><rect x="20" y="36" width="8" height="8" fill="#c2a579"/><rect x="34" y="47" width="8" height="7" fill="#b68f63"/>`;
    else if (k === 'safe') art = `<rect x="16" y="15" width="32" height="37" rx="2" fill="${c}"/><rect x="21" y="20" width="22" height="27" fill="#2c3035"/><circle cx="34" cy="33" r="4" fill="${c}"/><path d="M36 33 H39" stroke="#d8dbdd" stroke-width="3"/><path d="M16 51 V54 M48 51 V54" stroke="#222" stroke-width="3"/>`;
    else if (k === 'archive_box') art = `<rect x="14" y="28" width="36" height="23" fill="${c}"/><rect x="14" y="24" width="36" height="5" fill="${c}" opacity=".8"/><rect x="14" y="10" width="36" height="16" fill="${c}" opacity=".9"/><rect x="29" y="10" width="6" height="41" fill="rgba(255,255,255,.35)"/><rect x="34" y="33" width="10" height="7" fill="#f4f1e9"/>`;
    else if (k === 'doc_trays') art = `<rect x="18" y="16" width="28" height="6" fill="${c}"/><rect x="18" y="25" width="28" height="6" fill="${c}"/><rect x="18" y="34" width="28" height="6" fill="${c}"/><rect x="18" y="43" width="28" height="6" fill="${c}"/><rect x="22" y="12" width="20" height="4" fill="#f4f2eb"/>`;
    else if (k === 'folders') art = `<rect x="17" y="18" width="7" height="34" fill="${c}"/><rect x="25" y="18" width="7" height="34" fill="#3f5f7f"/><rect x="33" y="18" width="7" height="34" fill="#3f6b4d"/><rect x="41" y="18" width="7" height="34" fill="#8b6b46"/><path d="M19 24 H22 M27 24 H30 M35 24 H38 M43 24 H46" stroke="#f4f1e9" stroke-width="2"/>`;
    else if (k === 'rack') art = `<path d="M32 18 V53 M23 53 H41 M24 24 L22 32 M40 24 L42 32 M22 38 L20 44 M42 38 L44 44" stroke="${c}" stroke-width="3" fill="none"/>`;
    else if (k === 'dresser' || k === 'chest') art = `<rect x="14" y="22" width="36" height="28" rx="2" fill="${c}"/><path d="M14 31 H50 M14 40 H50" stroke="rgba(0,0,0,.22)" stroke-width="1.5"/><circle cx="29" cy="27" r="1.3" fill="rgba(255,255,255,.8)"/><circle cx="35" cy="27" r="1.3" fill="rgba(255,255,255,.8)"/>`;
    else art = `<rect x="20" y="12" width="24" height="40" rx="1" fill="${c}"/><path d="M32 14 V50 M20 35 H44" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/><circle cx="29" cy="33" r="1.5" fill="rgba(255,255,255,.8)"/><circle cx="35" cy="33" r="1.5" fill="rgba(255,255,255,.8)"/>`;
  } else if (k === 'rug_rect' || k === 'rug_round') {
    art = k === 'rug_round' ? `<ellipse cx="32" cy="32" rx="20" ry="16" fill="${c}"/><ellipse cx="32" cy="32" rx="12" ry="9" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2"/>` : `<rect x="13" y="20" width="38" height="26" rx="2" fill="${c}"/><rect x="19" y="25" width="26" height="16" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2"/>`;
  } else if (['plant_fig', 'plant_slim', 'tree', 'bush', 'plant_cactus', 'plant_orchid'].includes(k)) {
    if (k === 'bush') art = `<circle cx="25" cy="39" r="10" fill="${c}"/><circle cx="39" cy="39" r="10" fill="${c}"/><circle cx="32" cy="29" r="9" fill="${c}" opacity=".9"/>`;
    else if (k === 'plant_slim') art = `<path d="M32 52 V20 M32 28 C24 26 20 20 21 14 C28 15 32 21 32 28 M32 35 C40 33 44 27 43 21 C36 22 32 28 32 35 M32 42 C24 40 20 35 21 29 C28 30 32 35 32 42" stroke="${c}" fill="none" stroke-width="3"/><path d="M24 52 H40" stroke="#8a7a66" stroke-width="5"/>`;
    else art = `<rect x="30" y="36" width="5" height="17" fill="#5b4330"/><circle cx="32" cy="27" r="14" fill="${c}"/><circle cx="23" cy="33" r="8" fill="${c}" opacity=".85"/><circle cx="41" cy="32" r="7" fill="${c}" opacity=".8"/>`;
  } else if (k === 'vase' || k === 'vase_floor') {
    art = `<path d="M26 20 C30 24 30 30 26 35 C20 42 24 52 32 52 C40 52 44 42 38 35 C34 30 34 24 38 20 Z" fill="${c}"/>`;
  } else if (k === 'mirror') art = `<ellipse cx="32" cy="32" rx="13" ry="20" fill="#dbe6ea" stroke="${c}" stroke-width="4"/><path d="M26 25 L38 39" stroke="#fff" stroke-width="2" opacity=".8"/>`;
  else if (k === 'sculpture') art = `<rect x="22" y="42" width="20" height="10" fill="#cfc8bc"/><circle cx="32" cy="28" r="11" fill="none" stroke="${c}" stroke-width="6"/><circle cx="39" cy="20" r="5" fill="${c}"/>`;
  else if (k === 'basket') art = `<path d="M18 26 H46 L42 50 H22 Z" fill="${c}"/><ellipse cx="32" cy="26" rx="14" ry="4" fill="none" stroke="${c}" stroke-width="3"/>`;
  else if (k === 'floor_clock') art = `<rect x="22" y="12" width="20" height="42" rx="2" fill="${c}"/><circle cx="32" cy="24" r="7" fill="#f4f0e7"/><path d="M32 19 V24 L36 26" stroke="#222" stroke-width="1.5" fill="none"/>`;
  else if (k.startsWith('monitor')) {
    const curved = /curve|_uw/.test(k);
    art = `<rect x="9" y="14" width="46" height="28" rx="2" fill="#2a2d33"/><rect x="12" y="17" width="40" height="22" fill="${curved ? 'url(#g)' : '#3c7fa3'}"/><path d="M28 42 H36 V49 H28 Z M22 50 H42" stroke="#2a2d33" stroke-width="4" fill="none"/><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#2a6a91"/><stop offset=".5" stop-color="#57b7e8"/><stop offset="1" stop-color="#2a6a91"/></linearGradient></defs>`;
  } else if (k === 'printer_office') {
    art = `<rect x="14" y="25" width="36" height="23" rx="2" fill="${c}"/><rect x="19" y="13" width="26" height="13" fill="#c7c3ba"/><rect x="21" y="15" width="22" height="2.5" fill="#f4f1ea"/><rect x="19" y="42" width="26" height="5" fill="#f4f1ea"/><circle cx="43" cy="48" r="2" fill="#4de08a"/><rect x="20" y="33" width="12" height="4" rx="1" fill="#3a8fb5"/>`;
  } else if (k === 'system_unit') {
    art = `<rect x="20" y="9" width="24" height="46" rx="2" fill="${c}"/><circle cx="32" cy="21" r="7" fill="#23343f" stroke="#3dbbff" stroke-width="2"/><circle cx="32" cy="37" r="7" fill="#2c2338" stroke="#c35bff" stroke-width="2"/><circle cx="32" cy="49" r="2" fill="#62e6a1"/>`;
  } else if (item.style && String(item.style).startsWith('wb_')) {
    const led = item.style === 'wb_led';
    art = led ? `<rect x="9" y="15" width="46" height="30" rx="2" fill="#1f2125"/><rect x="13" y="19" width="38" height="22" fill="#0d2b3c"/><path d="M17 36 V28 M23 36 V24 M29 36 V31 M35 36 V22 M41 36 V26 M47 36 V20" stroke="#6fe3ff" stroke-width="2.5"/><rect x="17" y="19" width="22" height="3" fill="#f2c14e"/>` : `<rect x="8" y="14" width="48" height="34" rx="2" fill="#f7f6f1" stroke="${c}" stroke-width="4"/><path d="M14 24 H30 M14 30 H42 M14 36 H35" stroke="#2f6fa5" stroke-width="2" opacity=".55"/><rect x="36" y="22" width="12" height="10" fill="#fff3a8"/><circle cx="42" cy="27" r="1.6" fill="#d6312b"/><path d="M18 49 H46" stroke="${c}" stroke-width="3"/>`;
  } else if (item.style && /^(scr_|ac_|san_|bd_|kc_|med_|doc_)/.test(String(item.style))) {
    const st = String(item.style);
    if (st === 'bd_clock') art = `<circle cx="32" cy="32" r="20" fill="#f6f3ec" stroke="${c}" stroke-width="4"/><path d="M32 32 L32 19 M32 32 L42 37" stroke="#26282c" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="32" r="2.5" fill="#B08D4F"/>`;
    else if (st.startsWith('bd_poster')) art = `<rect x="15" y="9" width="34" height="46" fill="#f7f4ee" stroke="#3f3830" stroke-width="4"/><rect x="15" y="9" width="34" height="10" fill="${c}"/><circle cx="32" cy="31" r="8" fill="${st === 'bd_poster_logo' ? '#B08D4F' : c}"/><path d="M22 44 H42 M24 49 H40" stroke="rgba(0,0,0,.28)" stroke-width="2"/>`;
    else if (st === 'bd_blinds') art = `<rect x="11" y="12" width="42" height="6" fill="${c}"/><path d="M13 23 H51 M13 30 H51 M13 37 H51 M13 44 H51 M13 51 H51" stroke="${c}" stroke-width="3"/><path d="M22 18 V55 M42 18 V55" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>`;
    else if (st === 'bd_curtain') art = `<path d="M10 14 H54" stroke="#aeb3b8" stroke-width="3"/><path d="M14 16 Q10 34 14 54 H26 Q22 34 26 16 Z M38 16 Q34 34 38 54 H50 Q46 34 50 16 Z" fill="${c}"/><path d="M18 16 V54 M22 16 V54 M42 16 V54 M46 16 V54" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/>`;
    else if (st === 'bd_stand') art = `<rect x="10" y="14" width="44" height="34" rx="2" fill="#fbfaf6" stroke="#B08D4F" stroke-width="4"/><circle cx="22" cy="31" r="7" fill="#B08D4F"/><text x="22" y="34" font-size="7" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="bold">UM</text><path d="M36 38 V28 M41 38 V23 M46 38 V32" stroke="#2d5d8f" stroke-width="4"/><path d="M18 52 H46" stroke="#B08D4F" stroke-width="3"/>`;
    else if (st === 'bd_plate' || st === 'bd_plate_office') art = `<rect x="7" y="23" width="50" height="18" rx="2" fill="#f7f5ef" stroke="${c}" stroke-width="2"/><circle cx="18" cy="32" r="6" fill="#B08D4F"/><text x="18" y="35" font-size="6" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="bold">UM</text><path d="M27 29 H48 M27 35 H43" stroke="#333" stroke-width="2.5"/>`;
    else if (st === 'med_box') art = `<rect x="16" y="14" width="32" height="36" rx="3" fill="#f7f7f3" stroke="${c}" stroke-width="2"/><rect x="28" y="20" width="8" height="24" fill="#d42b2b"/><rect x="20" y="28" width="24" height="8" fill="#d42b2b"/><rect x="43" y="30" width="4" height="3" fill="#aeb3b8"/>`;
    else if (st === 'ac_split') art = `<rect x="8" y="21" width="48" height="18" rx="5" fill="#f1f2f1" stroke="${c}" stroke-width="2"/><path d="M13 35 H51" stroke="#646b71" stroke-width="3"/><circle cx="49" cy="26" r="1.4" fill="#45d67f"/><path d="M54 27 Q59 32 58 40" stroke="#aeb3b8" stroke-width="2.5" fill="none"/>`;
    else if (st === 'san_dryer') art = `<rect x="18" y="12" width="28" height="38" rx="5" fill="${c}"/><rect x="23" y="18" width="18" height="9" rx="2" fill="#e2e5e7"/><path d="M24 35 H40 M24 39 H40 M24 43 H40" stroke="#2c3035" stroke-width="2"/><circle cx="40" cy="20" r="1.4" fill="#45d67f"/>`;
    else if (st === 'san_mirror') art = `<rect x="20" y="9" width="24" height="38" rx="3" fill="#cbdde5" stroke="#c2c6ca" stroke-width="4"/><path d="M25 39 L38 15" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M15 48 H49" stroke="#aeb3b8" stroke-width="4"/>`;
    else if (st === 'san_mirror_led') art = `<rect x="19" y="8" width="26" height="40" rx="3" fill="#cbdde5" stroke="#fff7dd" stroke-width="4"/><path d="M24 39 L38 15" stroke="#fff" stroke-width="3" opacity=".7"/><rect x="19" y="8" width="26" height="40" rx="3" fill="none" stroke="#ffd56a" stroke-width="1.5" stroke-dasharray="3 2"/><path d="M15 50 H49" stroke="#aeb3b8" stroke-width="3"/>`;
    else if (st === 'san_towel') art = `<path d="M22 12 V52 M42 12 V52" stroke="#aeb3b8" stroke-width="3"/><path d="M22 18 H42 M22 28 H42 M22 38 H42 M22 48 H42" stroke="#c3c7cb" stroke-width="2.5"/><rect x="24" y="24" width="11" height="20" rx="2" fill="#d8c5c8"/>`;
    else if (st === 'san_shelf') art = `<path d="M12 30 H52 M12 47 H52" stroke="#e5e1d8" stroke-width="5"/><path d="M16 30 V50 M48 30 V50" stroke="#c3c7cb" stroke-width="2"/><rect x="21" y="20" width="7" height="10" rx="2" fill="#d9e6e8"/><rect x="36" y="22" width="6" height="8" rx="2" fill="#e8c4b8"/>`;
    else if (st === 'bd_logo_um') art = `<rect x="6" y="18" width="52" height="28" rx="2" fill="#fbfaf6" stroke="#B08D4F" stroke-width="3"/><circle cx="21" cy="32" r="8" fill="#B08D4F"/><text x="21" y="35" font-size="7" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="bold">UM</text><path d="M34 27 H50 M34 33 H46 M34 39 H43" stroke="#23262b" stroke-width="3"/>`;
    else if (st === 'bd_slogan_um') art = `<rect x="4" y="24" width="56" height="16" rx="2" fill="#fbfaf6" stroke="#B08D4F" stroke-width="2"/><path d="M10 32 H54" stroke="#23262b" stroke-width="4" stroke-dasharray="7 3"/>`;
    else if (st === 'bd_glass_logo') art = `<circle cx="32" cy="32" r="22" fill="rgba(233,0,28,.16)" stroke="#B08D4F" stroke-width="3"/><circle cx="32" cy="32" r="13" fill="#B08D4F"/><text x="32" y="36" font-size="11" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="bold">UM</text>`;
    else if (st === 'doc_keybox') art = `<rect x="19" y="10" width="26" height="40" rx="2" fill="${c}"/><rect x="22" y="14" width="20" height="32" fill="#3c3127"/><path d="M26 20 V27 M30 20 V27 M34 20 V27 M38 20 V27 M26 30 V37 M30 30 V37 M34 30 V37 M38 30 V37" stroke="#c9a45b" stroke-width="2"/><circle cx="38" cy="47" r="1.6" fill="#c3c7cb"/>`;
    else if (st === 'kc_cabs') art = `<rect x="8" y="16" width="48" height="32" rx="1" fill="${c}" stroke="#8b6a45" stroke-width="3"/><path d="M24 18 V46 M40 18 V46" stroke="rgba(0,0,0,.25)" stroke-width="2"/><path d="M20 29 V37 M28 29 V37 M36 29 V37 M44 29 V37" stroke="#c3c7cb" stroke-width="2"/>`;
    else if (st === 'scr_screen') art = `<rect x="8" y="13" width="48" height="6" rx="2" fill="#e7e5df"/><rect x="11" y="19" width="42" height="30" fill="#f6f4ee" stroke="#d2cfc8" stroke-width="3"/><circle cx="32" cy="32" r="7" fill="#B08D4F"/><text x="32" y="35" font-size="7" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="bold">UM</text><rect x="11" y="49" width="42" height="4" fill="#2a2d32"/>`;
    else if (st === 'scr_panel') art = `<rect x="11" y="14" width="42" height="28" rx="2" fill="#1d2024"/><rect x="14" y="17" width="36" height="21" fill="#1c2b3a"/><path d="M18 33 V26 M23 33 V22 M28 33 V28 M33 33 V24 M38 33 V29 M43 33 V25" stroke="#6fc3ef" stroke-width="2.5"/><rect x="17" y="45" width="30" height="4" rx="1" fill="#2a2d32"/>`;
    else art = `<rect x="14" y="14" width="36" height="36" fill="${c}"/>`;
  } else if (k.startsWith('flower_') || k === 'walldecor') {
    art = `<path d="M32 48 V28 M32 34 C24 33 20 28 20 22 C27 22 32 27 32 34 M32 39 C40 38 44 33 44 27 C37 27 32 32 32 39" stroke="${c}" stroke-width="3" fill="none"/><rect x="23" y="46" width="18" height="12" rx="2" fill="#c6b39a"/>${k === 'walldecor' ? `<rect x="12" y="14" width="6" height="36" rx="2" fill="#6d4c35"/>` : ''}${k.startsWith('flower_sun') ? `<circle cx="32" cy="20" r="9" fill="#e6b83c"/><circle cx="32" cy="20" r="4" fill="#5a3d24"/>` : `<circle cx="32" cy="21" r="7" fill="${c}"/><circle cx="32" cy="21" r="2.5" fill="#e6b84a"/>`}`;
  } else if (k.startsWith('ceil_')) {
    art = `<rect x="10" y="14" width="44" height="12" rx="2" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="2"/><rect x="14" y="24" width="36" height="7" fill="#fff3cf"/><path d="M20 31 V38 M44 31 V38 M15 41 H49" stroke="#ffe4a8" stroke-width="2" opacity=".8"/>`;
  } else if (k.startsWith('moto')) {
    art = `<circle cx="18" cy="43" r="8" fill="none" stroke="${c}" stroke-width="4"/><circle cx="47" cy="43" r="8" fill="none" stroke="${c}" stroke-width="4"/><path d="M18 43 L26 29 H38 L47 43 M26 29 L23 19 H16 M38 29 L42 20 H49 M29 27 H36" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  } else if (k.startsWith('atv')) {
    art = `<circle cx="17" cy="42" r="7" fill="${c}"/><circle cx="47" cy="42" r="7" fill="${c}"/><path d="M15 35 H49 L45 25 H24 Z" fill="${c}"/><path d="M27 25 V18 H38 V25" fill="none" stroke="${c}" stroke-width="3"/>`;
  } else if (k.startsWith('snowmobile')) {
    art = `<path d="M11 45 H38 L46 35 L41 26 H30 L24 33 H13 Z" fill="${c}"/><path d="M15 45 L11 52 H20 M36 45 L33 52 H46" stroke="${c}" stroke-width="3" fill="none"/><path d="M34 26 L39 17 H44" stroke="${c}" stroke-width="2.5" fill="none"/>`;
  } else if (k.startsWith('buggy')) {
    art = `<circle cx="16" cy="43" r="8" fill="none" stroke="${c}" stroke-width="4"/><circle cx="48" cy="43" r="8" fill="none" stroke="${c}" stroke-width="4"/><path d="M17 38 H31 V24 H40 V38 H47 M27 38 V24 M23 24 H43 L47 38" stroke="${c}" stroke-width="3" fill="${c}" fill-opacity=".2"/>`;
  } else if (k.startsWith('lamp')) {
    art = `<path d="M22 23 H42 L47 36 H17 Z" fill="${c}"/><path d="M32 36 V52 M25 52 H39" stroke="${c}" stroke-width="3"/>`;
    if (k === 'lamp_arc') art = `<path d="M18 52 V36 C18 22 30 16 42 20" stroke="${c}" fill="none" stroke-width="3"/><path d="M38 22 H50 L47 34 H41 Z" fill="${c}"/>`;
    else if (k === 'lamp_globe') art = `<circle cx="32" cy="26" r="12" fill="${c}"/><path d="M32 38 V52 M26 52 H38" stroke="${c}" stroke-width="3"/>`;
    else if (k === 'lamp_lantern') art = `<rect x="22" y="18" width="20" height="26" rx="2" fill="${c}"/><path d="M22 14 H42 M22 48 H42 M26 52 H38" stroke="${c}" stroke-width="2"/>`;
  } else if (['kitchen_set', 'dining_table'].includes(k)) {
    if (k === 'kitchen_set') art = `<rect x="7" y="30" width="50" height="18" rx="1" fill="${c}"/><rect x="5" y="28" width="54" height="4" fill="#3c4045"/><rect x="34" y="27" width="16" height="4" fill="#aeb3b8"/><path d="M42 27 V18 Q42 13 37 14" stroke="#aeb3b8" stroke-width="3" fill="none"/><path d="M7 39 H57 M20 30 V48 M33 30 V48 M46 30 V48" stroke="rgba(0,0,0,.22)" stroke-width="1.5"/><rect x="15" y="30" width="13" height="3" fill="#22262b"/>`;
    else art = `<rect x="10" y="23" width="44" height="6" fill="${c}"/><path d="M16 29 V52 M48 29 V52 M10 27 H54" stroke="${c}" stroke-width="3"/>`;
  } else if (['fridge', 'fridge_mini'].includes(k)) {
    const tall = k === 'fridge' ? 12 : 24;
    art = `<rect x="19" y="${tall}" width="26" height="${58 - tall}" rx="2" fill="${c}"/><path d="M19 ${tall + (58 - tall) * 0.36} H45" stroke="rgba(0,0,0,.3)" stroke-width="2"/><path d="M41 ${tall + 6} V${tall + (58 - tall) * 0.3} M41 ${tall + (58 - tall) * 0.44} V${tall + (58 - tall) * 0.62}" stroke="#777" stroke-width="2"/>`;
  } else if (k === 'water_cooler') art = `<rect x="23" y="26" width="18" height="29" rx="2" fill="${c}"/><rect x="26" y="10" width="12" height="17" rx="4" fill="rgba(120,185,230,.65)"/><path d="M28 41 H36 M28 46 H36" stroke="#2d70c7" stroke-width="2.5"/><rect x="28" y="48" width="8" height="3" fill="#555"/>`;
  else if (k === 'coffee_machine' || k === 'kettle') art = k === 'kettle' ? `<path d="M21 28 H40 L44 47 H18 Z" fill="${c}"/><path d="M40 31 Q48 34 43 42" stroke="${c}" stroke-width="3" fill="none"/><path d="M25 28 Q31 22 37 28" stroke="#333" stroke-width="3" fill="none"/><rect x="18" y="48" width="26" height="4" rx="2" fill="#333"/>` : `<rect x="19" y="14" width="26" height="38" rx="3" fill="${c}"/><rect x="23" y="28" width="18" height="16" fill="#23262b"/><rect x="23" y="45" width="18" height="3" fill="#aeb3b8"/><rect x="26" y="48" width="9" height="6" rx="1" fill="#f4f1e9"/><circle cx="40" cy="21" r="2" fill="#45d67f"/>`;
  else if (k === 'microwave') art = `<rect x="9" y="20" width="46" height="26" rx="2" fill="${c}"/><rect x="13" y="24" width="28" height="18" fill="#15181c"/><rect x="45" y="25" width="6" height="16" fill="#2f3338"/><circle cx="48" cy="29" r="1.3" fill="#58c7ee"/><path d="M20 33 L27 27" stroke="${c}" stroke-width="1.5" opacity=".6"/>`;
  else if (k === 'laptop') art = `<rect x="10" y="38" width="44" height="5" rx="1" fill="${c}"/><rect x="16" y="17" width="32" height="22" rx="1" fill="#2b3036"/><rect x="19" y="20" width="26" height="16" fill="#3f8fc0"/><path d="M10 43 H54 L57 48 H7 Z" fill="${c}"/>`;
  else if (k === 'scanner') art = `<rect x="10" y="32" width="44" height="14" rx="2" fill="${c}"/><rect x="15" y="14" width="34" height="12" rx="2" fill="#b7bcc0"/><rect x="13" y="27" width="38" height="4" fill="#23262b"/><path d="M16 49 H20 M44 49 H48" stroke="#45d67f" stroke-width="3"/>`;
  else if (k === 'phone_office') art = `<rect x="15" y="26" width="34" height="20" rx="3" fill="${c}"/><rect x="19" y="21" width="12" height="24" rx="3" fill="#202327"/><rect x="22" y="30" width="10" height="5" fill="#4a6060"/><circle cx="27" cy="39" r="2.2" fill="#c3c7cb"/><circle cx="33" cy="39" r="2.2" fill="#c3c7cb"/><circle cx="39" cy="39" r="2.2" fill="#c3c7cb"/>`;
  else if (k === 'speaker_bt' || k === 'speaker_conf') art = `<rect x="21" y="15" width="22" height="36" rx="6" fill="${c}"/><circle cx="32" cy="27" r="7" fill="#3a3e43"/><circle cx="32" cy="41" r="5" fill="#3a3e43"/><circle cx="32" cy="20" r="1.5" fill="#58c7ee"/>`;
  else if (k === 'proj_office') art = `<rect x="11" y="25" width="42" height="18" rx="4" fill="${c}"/><circle cx="25" cy="34" r="6" fill="#23262b"/><circle cx="25" cy="34" r="2.5" fill="#4f9ee8"/><path d="M36 30 H46 M36 35 H44" stroke="rgba(0,0,0,.3)" stroke-width="2"/><path d="M18 43 V48 M46 43 V48" stroke="#333" stroke-width="3"/>`;
  else if (k === 'trash_bin') art = `<path d="M20 20 H44 L41 52 H23 Z" fill="${c}"/><ellipse cx="32" cy="20" rx="12" ry="4" fill="${c}" opacity=".72"/><path d="M23 28 H41" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>`;
  else if (k === 'fire_extinguisher') art = `<rect x="25" y="20" width="14" height="32" rx="6" fill="${c}"/><rect x="29" y="13" width="6" height="7" fill="#2a2d32"/><path d="M35 15 H43 V19 M39 19 V35 Q39 40 42 44" stroke="#2a2d32" stroke-width="3" fill="none"/><rect x="28" y="29" width="8" height="11" fill="#f4f1e9"/>`;
  else if (k === 'coat_rack') art = `<path d="M32 52 V15" stroke="${c}" stroke-width="4"/><path d="M18 52 H46 M24 52 L20 57 M40 52 L44 57" stroke="${c}" stroke-width="3"/><path d="M32 18 L22 25 M32 22 L42 29 M32 27 L24 33 M32 30 L40 36" stroke="${c}" stroke-width="3" fill="none"/><circle cx="32" cy="14" r="3" fill="${c}"/>`;
  else if (k === 'umbrella_stand') art = `<path d="M21 23 H43 L40 53 H24 Z" fill="${c}"/><ellipse cx="32" cy="23" rx="11" ry="3.5" fill="#2a2d32"/><path d="M28 23 V12 Q28 8 24 10 M35 23 V14 Q35 10 39 12 M41 16 V8" stroke="#2a2d32" stroke-width="2.5" fill="none"/>`;
  else if (k === 'sink_basin') art = `<rect x="19" y="34" width="26" height="21" fill="${c}"/><rect x="14" y="27" width="36" height="7" rx="2" fill="#e8e5de"/><ellipse cx="32" cy="30" rx="11" ry="3" fill="#aeb3b8"/><path d="M32 27 V15 Q32 11 38 13 V21" stroke="#aeb3b8" stroke-width="3" fill="none"/><path d="M28 44 H36 M28 48 H36" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>`;
  else if (k === 'toilet') art = `<rect x="23" y="12" width="18" height="16" rx="2" fill="${c}"/><ellipse cx="32" cy="38" rx="11" ry="14" fill="${c}"/><ellipse cx="32" cy="36" rx="8" ry="10" fill="#d9d7d1"/><path d="M24 52 H40" stroke="${c}" stroke-width="4"/><circle cx="32" cy="16" r="2" fill="#aeb3b8"/>`;
  else if (k.startsWith('stair_')) {
    if (k === 'stair_spiral') art = `<ellipse cx="32" cy="52" rx="18" ry="6" fill="none" stroke="${c}" stroke-width="3"/><path d="M32 52 V14 M32 14 L18 24 M32 22 L46 32 M32 32 L18 42 M32 42 L46 50" stroke="${c}" stroke-width="3" fill="none"/><circle cx="32" cy="12" r="3" fill="${c}"/>`;
    else art = `<path d="M15 50 H25 V43 H35 V36 H45 V29 H53 V52 H15 Z" fill="${c}"/><path d="M15 50 L53 22" stroke="#c3c7cb" stroke-width="2.5"/><path d="M19 50 V38 M26 43 V31 M33 36 V24 M40 29 V18" stroke="#c3c7cb" stroke-width="2"/>`;
  }
  else if (k === 'bath_tub') art = `<rect x="7" y="24" width="50" height="26" rx="6" fill="#f1efea" stroke="#c9c3b8" stroke-width="2"/><rect x="12" y="28" width="40" height="14" rx="5" fill="#cfe3e7"/><path d="M50 22 V16 H44" stroke="#aeb3b8" stroke-width="3" fill="none"/>`;
  else if (k === 'bath_shower' || k === 'bath_shower_walk') art = `<rect x="14" y="52" width="36" height="6" rx="2" fill="#e9ecec"/><rect x="16" y="10" width="32" height="42" fill="rgba(170,215,232,.4)" stroke="#aeb3b8" stroke-width="3"/><path d="M24 20 V36 M24 20 H31" stroke="#aeb3b8" stroke-width="3"/><circle cx="33" cy="20" r="4" fill="#c3c7cb"/>`;
  else if (k === 'bath_bidet') art = `<rect x="24" y="14" width="16" height="20" rx="3" fill="${c}"/><ellipse cx="32" cy="40" rx="13" ry="10" fill="${c}"/><ellipse cx="32" cy="38" rx="9" ry="6" fill="#d9d7d1"/><path d="M25 53 H39" stroke="${c}" stroke-width="4"/>`;
  else if (k === 'bath_washer') art = `<rect x="16" y="10" width="32" height="44" rx="3" fill="${c}"/><circle cx="32" cy="36" r="12" fill="#8d949a"/><circle cx="32" cy="36" r="8" fill="#39424a"/><rect x="21" y="15" width="12" height="4" fill="#2c3035"/><circle cx="42" cy="17" r="2" fill="#c3c7cb"/>`;
  else if (k === 'bath_cabinet' || k === 'kitchen_pantry' || k.startsWith('office_') || k === 'printer_stand') art = `<rect x="18" y="10" width="28" height="46" rx="2" fill="${c}"/><path d="M32 12 V54 M28 30 V38 M36 30 V38" stroke="rgba(0,0,0,.32)" stroke-width="2"/><path d="M20 54 H44" stroke="rgba(0,0,0,.25)" stroke-width="2"/>`;
  else if (k === 'bath_sink_cabinet') art = `<rect x="15" y="30" width="34" height="24" fill="${c}"/><rect x="11" y="25" width="42" height="7" rx="2" fill="#eae6dd"/><ellipse cx="32" cy="28" rx="11" ry="3" fill="#aeb3b8"/><path d="M32 24 V12 Q32 8 38 10" stroke="#aeb3b8" stroke-width="3" fill="none"/><path d="M32 32 V54" stroke="rgba(0,0,0,.28)" stroke-width="2"/>`;
  else if (k === 'kitchen_island' || k === 'kitchen_bar_counter') art = `<rect x="6" y="27" width="52" height="22" rx="2" fill="${c}"/><rect x="4" y="24" width="56" height="5" fill="#3c4045"/><path d="M6 36 H58 M22 29 V49 M38 29 V49" stroke="rgba(0,0,0,.24)" stroke-width="2"/>`;
  else if (k === 'kitchen_stove') art = `<rect x="15" y="16" width="34" height="40" rx="2" fill="${c}"/><rect x="15" y="14" width="34" height="5" fill="#17191c"/><rect x="20" y="25" width="24" height="18" fill="#1a1d21"/><path d="M20 47 H44" stroke="#aeb3b8" stroke-width="3"/><circle cx="24" cy="18" r="1.2" fill="#c3c7cb"/><circle cx="30" cy="18" r="1.2" fill="#c3c7cb"/>`;
  else if (k === 'home_fireplace') art = `<rect x="10" y="14" width="44" height="40" rx="2" fill="${c}"/><rect x="21" y="26" width="22" height="20" fill="#1f1a17"/><path d="M25 44 Q32 32 39 44 Z" fill="#ff8a3d"/><rect x="6" y="10" width="52" height="6" rx="2" fill="#8f765c"/>`;
  else if (k === 'home_console' || k === 'home_shoe_cabinet' || k === 'home_tv_console') art = `<rect x="8" y="24" width="48" height="18" rx="2" fill="${c}"/><rect x="6" y="20" width="52" height="5" fill="#3c3027"/><path d="M24 26 V40 M40 26 V40" stroke="rgba(0,0,0,.25)" stroke-width="2"/><path d="M14 42 V54 M50 42 V54" stroke="#6b5642" stroke-width="3"/>`;
  else if (k === 'home_armchair_wing') art = `<rect x="16" y="28" width="32" height="20" rx="4" fill="${c}"/><rect x="14" y="14" width="36" height="22" rx="6" fill="${c}"/><rect x="10" y="24" width="8" height="26" rx="3" fill="${c}"/><rect x="46" y="24" width="8" height="26" rx="3" fill="${c}"/><path d="M18 48 V54 M46 48 V54" stroke="#4a3a2a" stroke-width="3"/>`;
  else if (k.startsWith('brand_')) {
    if (k === 'brand_mug') art = `<rect x="20" y="22" width="23" height="28" rx="4" fill="${c}"/><path d="M43 28 Q53 30 48 40 Q45 44 43 44" stroke="${c}" stroke-width="3" fill="none"/><circle cx="31" cy="36" r="7" fill="#fff"/><text x="31" y="39" font-size="6" text-anchor="middle" fill="#B08D4F" font-family="Arial" font-weight="bold">UM</text>`;
    else if (k === 'brand_banner') art = `<rect x="20" y="8" width="24" height="46" fill="#fbfaf6" stroke="#B08D4F" stroke-width="3"/><circle cx="32" cy="24" r="7" fill="#B08D4F"/><text x="32" y="27" font-size="7" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="bold">UM</text><path d="M24 38 H40 M26 44 H38" stroke="#23262b" stroke-width="2.5"/><rect x="16" y="54" width="32" height="4" rx="1" fill="#22262b"/>`;
    else if (k === 'brand_doormat') art = `<rect x="8" y="18" width="48" height="30" rx="2" fill="#26282c" stroke="#B08D4F" stroke-width="3"/><circle cx="24" cy="33" r="7" fill="#B08D4F"/><text x="24" y="36" font-size="7" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="bold">UM</text><path d="M36 29 H50 M36 35 H46" stroke="#f7f4ee" stroke-width="3"/>`;
    else if (k === 'brand_sign_floor') art = `<circle cx="32" cy="24" r="16" fill="#fbfaf6" stroke="#B08D4F" stroke-width="3"/><circle cx="32" cy="24" r="9" fill="#B08D4F"/><text x="32" y="27" font-size="8" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="bold">UM</text><path d="M32 40 V52 M20 54 H44" stroke="#3c4045" stroke-width="4"/>`;
    else if (k === 'brand_desk_flag') art = `<path d="M27 52 H37 M32 52 V16" stroke="#aeb3b8" stroke-width="3"/><path d="M32 16 H49 V30 H32 Z" fill="${c}"/><text x="40" y="26" font-size="8" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="bold">UM</text>`;
    else if (k === 'brand_pen') art = `<path d="M14 48 L48 14 L52 18 L18 52 Z" fill="${c}"/><path d="M46 16 L50 20" stroke="#B08D4F" stroke-width="4"/><path d="M14 48 L11 54 L17 51 Z" fill="#c3c7cb"/>`;
    else if (k === 'brand_umbrella') art = `<rect x="24" y="14" width="16" height="36" rx="8" fill="${c}"/><path d="M32 14 V8 Q32 4 37 6" stroke="#22262b" stroke-width="3" fill="none"/><circle cx="32" cy="32" r="5" fill="#fff"/><text x="32" y="35" font-size="5" text-anchor="middle" fill="#B08D4F" font-family="Arial" font-weight="bold">UM</text>`;
    else art = `<rect x="14" y="12" width="36" height="44" rx="2" fill="${c}" stroke="#B08D4F" stroke-width="2"/><circle cx="32" cy="28" r="8" fill="#fff"/><circle cx="32" cy="28" r="6" fill="#B08D4F"/><text x="32" y="31" font-size="6" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="bold">UM</text><path d="M24 44 H40 M26 49 H38" stroke="rgba(255,255,255,.7)" stroke-width="2.5"/>`;
  }
  else art = `<rect x="18" y="18" width="28" height="28" fill="${c}"/>`;
  return `<svg viewBox="0 0 64 64">${art}<rect x="1" y="1" width="62" height="62" fill="none" stroke="${stroke}"/></svg>`;
}
function catalogMatches(item, q) {
  if (!q) return true;
  return item.name.toLowerCase().includes(q.toLowerCase());
}
const CATALOG_SECTIONS = [
  { cat: 'foundation', label: 'Фундамент', icon: '▦', desc: 'Плита по контуру: обведите точки периметра и замкните контур; стены и всё остальное поднимаются на фундамент, высота меняется кликом по плите' },
  { cat: 'terrace', label: 'Терраса', icon: '▤', desc: 'Веранда к дому: при наведении сама пристраивается к стене и встаёт на уровень фундамента; 3 материала и 3 варианта лестниц' },
  { cat: 'rooms',     label: 'Дома',      icon: '⌂', desc: 'Готовые дома разной площади: 1–2 этажа, стены с перегородками, окна, двери, лестница и крыша — редактируются по стене' },
  { cat: 'walls',     label: 'Стены',        icon: '▥', desc: 'Материалы и цвета стен' },
  { cat: 'floors',    label: 'Полы',         icon: '▦', desc: 'Паркет, плитка, ковролин' },
  { cat: 'doors',     label: 'Двери',        icon: '▯', desc: 'Офисные, цельные, стеклянные' },
  { cat: 'windows',   label: 'Окна',         icon: '▢', desc: 'Панорамные, офисные, витражи' },
  { cat: 'tables',    label: 'Столы',        icon: '▰', desc: '17 столов: офисные, переговорные, угловые, овальные' },
  { cat: 'chairs',    label: 'Стулья и кресла', icon: '♟', desc: '16: офисные кресла, переговорные, стулья, пуфы' },
  { cat: 'soft',      label: 'Мягкая мебель', icon: '▬', desc: 'Диваны, кровати, кушетки' },
  { cat: 'storage',   label: 'Хранение и витрины', icon: '▤', desc: 'Шкафы для комнат, купе, угловые, прихожие, комоды, витрины, архив, ресепшн' },
  { cat: 'warehouse', label: 'Склад', icon: '▩', desc: 'Европаллет, американский паллет и 10 квадратных коробок от 10×10×10 до 100×100×100 см — размеры редактируются' },
  { cat: 'trucks',    label: 'Грузовики · макеты', icon: '⛟', desc: '13 кузовов: фургоны, тент, рефрижератор, изотермический, открытый борт, трал, контейнеры 20′ и 40′ High Cube' },
  { cat: 'transport', label: 'Транспорт',    icon: '⛭', desc: 'Мотоциклы, квадроциклы, снегоходы, багги' },
  { cat: 'equipment', label: 'Техника и быт', icon: '▣', desc: 'Оргтехника, переговорная техника, бытовая техника, безопасность' },
  { cat: 'home',      label: 'Кухня и санузел', icon: '⌂', desc: 'Кухни разных форм, гарнитуры, острова, барные стойки, ванны и душевые разных дизайнов' },
  { cat: 'decor',     label: 'Декор, цветы и доски', icon: '❦', desc: 'Цветы, растения, шторы, телевизоры, зеркала, ширмы, камины, аквариумы, бренд-декор' },
  { cat: 'stairs',    label: 'Лестницы',     icon: '◩', desc: 'Прямые, Г- и П-образные, лофт, винтовые — размеры меняются' },
  { cat: 'structure', label: 'Колонны и балки', icon: '⌸', desc: '10 колонн и 10 балок: бетон, дерево, металл, белые и тёмные' },
  { cat: 'roofs', label: 'Крыши', icon: '△', desc: '6 форм крыш: плоская, односкатная, двускатная, вальмовая, шатровая, арочная' },
  { cat: 'holes',     label: 'Проёмы в полу', icon: '◫', desc: 'Проёмы в перекрытии под лестницу' },
  { cat: 'light',     label: 'Освещение',    icon: '✦', desc: 'Торшеры, потолочные, 12 настенных бра и LED-лента по периметру/точечно' }
];
const CATALOG_HINTS = {
  rooms: 'Готовые дома разной площади: одно- и двухэтажные. Нажмите на дом — он добавится на план (этажи 1 и 2, перегородки, окна, двери, лестница и крыша). Каждая стена редактируется как обычная: длина, угол, высота — дом при этом не разваливается.',
  walls: 'Выберите цвет, обои (100+ рисунков) или плитку и кликните начало и конец стены — или введите точную длину. Для готовой стены: выберите её на плане и выберите обои в инспекторе или кликните материал.',
  floors: 'Паркет, ламинат, плитка, мрамор, ковролин и др. Протяните мышь по диагонали — края пола притягиваются к стенам. Для смены покрытия выберите пол и кликните материал.',
  doors: 'Выберите дверь, затем кликните по стене — дверь встанет в это место. Ширину и высоту можно менять в инспекторе.',
  windows: 'Выберите окно, затем кликните по стене. Размер окна настраивается в метрах и сантиметрах.',
  tables: 'Столы руководителя и сотрудника, полукруглый офисный стол, угловые, круглые, овальные и другие. Ширина и длина настраиваются в м/см.',
  foundation: 'Фундамент строится как стены: клик — начало участка, клик — конец (или точная длина и угол в панели). Обойдите периметр и кликните в первую точку — контур замкнётся в единую плиту. Высота, длина и ширина — в инспекторе; стены при постройке сами притягиваются к границе фундамента. Сетка на плане: клавиша G — скрыть/показать.',
  chairs: 'Офисные кресла руководителя, сотрудника, эргономичное, оператора, посетителя, а также стулья, кресла и пуфы.',
  terrace: 'Терраса (веранда): выберите материал и вариант лестницы, наведите на стену дома — терраса сама пристроится к стене и встанет на уровень пола (верх фундамента). Клик — поставить. Удалить — кувалдой (K).',
  soft: 'Диваны, кресла-кровати и кровати: односпальные, двуспальные, king-size, с ящиками, балдахином и круглые.',
  storage: 'Шкафы для комнат (купе, угловые, прихожие, гардеробные, комоды, витрины), стеллажи, картотеки и офисные тумбы.',
  warehouse: 'Паллеты и 10 квадратных коробок 10×10×10 … 100×100×100 см для загрузки кузова. Длина, ширина и высота меняются в инспекторе; коробки можно ставить друг на друга стрелками ↑/↓.',
  trucks: 'Выберите кузов — он загрузится как готовая комната: кабина декоративная, внутрь кузова ставьте грузы из каталога. У универсального кузова длина, ширина и высота регулируются прямо в верхней панели. Кнопка «Размеры» показывает точные Д×Ш×В.',
  transport: 'Мотоциклы, квадроциклы, снегоходы и багги. Длину и ширину можно задать в метрах и сантиметрах.',
  equipment: 'Оргтехника, переговорная техника, бытовая техника, гаджеты, безопасность и уборка. Настольные предметы сами встают на стол; настенные — кликом по стене.',
  home: 'Кухни разных форм (прямые, угловые, П-образные, с островом, баром, лофт, классика) и 12 дизайнов ванной: ванны, унитазы, раковины, душевые. Настенные — кликом по стене.',
  decor: 'Растения, цветы, доски, постеры, часы, 50 новых предметов интерьера (шторы, телевизоры, зеркала, ширмы, вешалки, пуфы, аквариумы, камины), а также бренд ЮМ. Настенные — кликом по стене.',
  stairs: 'Лестницы для второго этажа: выберите тип и поставьте на плане. Ширина и длина меняются в инспекторе; высота — 2,7 м до уровня второго этажа.',
  structure: 'Колонны стоят от пола до потолка (2,5 м) и держат перекрытие. Балки крепятся под потолком: «длина» — пролёт, «ширина сечения» и «высота балки» настраиваются в инспекторе. Колесо или R — поворот на любой угол.',
  roofs: 'Выберите форму крыши и поставьте её на плане этажа — крыша автоматически встанет на верх стен этого этажа. Длина, ширина и высота конька меняются в инспекторе; наклон в градусах пересчитывает высоту конька.',
  holes: 'Проём в перекрытии: выберите инструмент и протяните мышь по диагонали на этаже — пол в этом месте будет вырезан (например, под лестницу).',
  light: 'Торшеры, потолочные светильники, 12 настенных бра (ставятся кликом по стене) и LED-лента: по периметру комнаты или точечно отрезками. Цвет свечения LED меняется в инспекторе.'
};
function renderCatalogMenu() {
  const el = $('catalogMenu'); if (!el) return;
  el.innerHTML = CATALOG_SECTIONS.filter(sec => !CARGO_MODE || CARGO_CATS.includes(sec.cat))
    .sort((a, b) => CARGO_MODE ? CARGO_CATS.indexOf(a.cat) - CARGO_CATS.indexOf(b.cat) : 0)
    .map(sec => {
    const items = CATALOG.filter(x => x.cat === sec.cat);
    return `<button type="button" class="menu-item${sec.cat === currentCat ? ' active' : ''}" data-cat="${sec.cat}">
      <span class="menu-ico">${sec.icon}</span>
      <span class="menu-text"><span class="menu-name">${sec.label}</span><span class="menu-desc">${sec.desc}${items.length ? ' · ' + items.length : ''}</span></span>
      <span class="menu-arrow">›</span>
    </button>`;
  }).join('');
  el.querySelectorAll('.menu-item').forEach(btn => btn.addEventListener('click', () => openCatalogSection(btn.dataset.cat)));
}
function openCatalogSection(cat) {
  currentCat = cat; searchQuery = ''; $('catalogSearch').value = '';
  $('catalogMenu').hidden = true; $('catalogMenu').style.display = '';
  $('catalogSub').hidden = false; $('catalogSub').style.display = '';
  $('catBack').hidden = false;
  const sec = CATALOG_SECTIONS.find(s => s.cat === cat);
  $('catalogTitle').textContent = sec ? sec.label : 'Каталог';
  $('catHint').textContent = CATALOG_HINTS[cat] || '';
  renderCatalogMenu();
  renderCatalog();
}
function showCatalogMenu() {
  $('catalogMenu').hidden = false;
  $('catalogSub').hidden = true;
  $('catBack').hidden = true;
  $('catalogTitle').textContent = 'Разделы';
  $('catalogSub').style.display = 'none';
  $('catalogMenu').style.display = '';
  renderCatalogMenu();
}
function setCatalogVisible(v) {
  $('catalogPanel').classList.toggle('collapsed', !v);
  $('catalogToggle').classList.toggle('active', v);
  if (v) { $('catalogSub').style.display = ''; $('catalogMenu').style.display = ''; }
}
function renderCatalog() {
  const gridEl = $('catalogGrid');
  const q = searchQuery.trim();
  const items = q ? CATALOG.filter(x => catalogMatches(x, q) && (!CARGO_MODE || CARGO_CATS.includes(x.cat))) : CATALOG.filter(x => x.cat === currentCat);
  if (!items.length) { gridEl.innerHTML = '<div class="catalog-empty">Ничего не найдено. Измените запрос.</div>'; return; }
  gridEl.innerHTML = items.map(item => {
    const isOpening = item.cat === 'doors' || item.cat === 'windows' || item.mount === 'wall';
    const active = (item.cat === 'walls' && tool === 'wall' && currentWall && currentWall.id === item.id)
      || (item.cat === 'floors' && tool === 'floor' && currentFloor && currentFloor.id === item.id)
      || (item.cat === 'holes' && tool === 'floorHole' && currentHole && currentHole.id === item.id)
      || (item.cat === 'trucks' && state.truck && state.truck.id === item.truckId && activeLevel === 0)
      || (isOpening && tool === 'opening' && currentOpening && currentOpening.id === item.id)
      || (!isOpening && item.cat !== 'walls' && item.cat !== 'floors' && tool === 'place' && currentObject && currentObject.catalogId === item.id);
    const sub = item.group || (item.cat === 'walls' ? 'Стены' : item.cat === 'floors' ? 'Полы' : 'Предмет');
    return `<button type="button" class="cat-card${active ? ' active' : ''}" data-id="${item.id}">
      <span class="thumb">${iconSvg(item)}</span>
      <span class="card-name">${item.name}</span>
      <span class="card-price">${sub}</span>
    </button>`;
  }).join('');
  gridEl.querySelectorAll('.cat-card').forEach(btn => btn.addEventListener('click', () => chooseCatalog(btn.dataset.id)));
}
const HOUSE_TEMPLATES = {
  house_48: { name: 'Дом 6×8 м', W: 6, D: 8, levels: 1, H: 2.7, roof: 'roof_gable', parts: { 0: [['x', 3.8]] }, door: { side: 's', t: 0.3 }, win: { 0: { n: 2, e: 1, w: 1 } } },
  house_72: { name: 'Дом 8×9 м', W: 8, D: 9, levels: 1, H: 2.7, roof: 'roof_gable', parts: { 0: [['x', 5.0], ['z', 4.6]] }, door: { side: 's', t: 0.25 }, win: { 0: { n: 2, e: 2, w: 1 } } },
  house_117: { name: 'Дом 9,5×12,3 м', W: 9.5, D: 12.3, levels: 2, H: 2.8, roof: 'roof_hip', stair: [3.2, 6.4], parts: { 0: [['x', 5.6], ['z', 7.6]], 1: [['x', 4.8], ['z', 6.2]] }, door: { side: 's', t: 0.5 }, win: { 0: { n: 2, e: 2, w: 2, s: 1 }, 1: { n: 2, e: 2, w: 2, s: 2 } } },
  house_240: { name: 'Дом 10×12 м', W: 10, D: 12, levels: 2, H: 2.8, roof: 'roof_gable', stair: [3.4, 6.2], parts: { 0: [['x', 6.0], ['z', 6.4]], 1: [['x', 4.6], ['z', 6.6]] }, door: { side: 's', t: 0.35 }, win: { 0: { n: 2, e: 2, w: 2, s: 2 }, 1: { n: 2, e: 2, w: 2, s: 2 } } },
  house_336: { name: 'Дом 12×14 м', W: 12, D: 14, levels: 2, H: 2.9, roof: 'roof_hip', stair: [3.6, 7.0], parts: { 0: [['x', 7.0], ['z', 7.2], ['x', 2.2]], 1: [['x', 5.4], ['z', 7.6]] }, door: { side: 's', t: 0.4 }, win: { 0: { n: 2, e: 2, w: 2, s: 2 }, 1: { n: 2, e: 2, w: 2, s: 2 } } }
};
function placeHouseTemplate(item) {
  const tpl = HOUSE_TEMPLATES[item.roomKey]; if (!tpl || readOnly) return;
  const W = tpl.W, D = tpl.D, HV = clamp(tpl.H || 2.7, 1.8, 5);
  const levels = tpl.levels || 1;
  const candidates = [[0, 0], [W / 2 + 3, 0], [-W / 2 - 3, 0], [0, D / 2 + 3], [0, -D / 2 - 3], [W / 2 + 3, D / 2 + 3], [-W / 2 - 3, D / 2 + 3], [W / 2 + 3, -D / 2 - 3], [-W / 2 - 3, -D / 2 - 3], [12, 0], [-12, 0], [0, 12], [0, -12]];
  let cx = 0, cz = 0, found = false;
  for (const [tx, tz] of candidates) {
    const ax0 = tx - W / 2, ax1 = tx + W / 2, az0 = tz - D / 2, az1 = tz + D / 2;
    if (ax0 < -HALF + 0.5 || ax1 > HALF - 0.5 || az0 < -HALF + 0.5 || az1 > HALF - 0.5) continue;
    let hit = false;
    for (const w of state.walls) {
      if (levelOf(w) !== activeLevel) continue;
      const wx1 = Math.min(w.x1, w.x2), wx2 = Math.max(w.x1, w.x2), wz1 = Math.min(w.z1, w.z2), wz2 = Math.max(w.z1, w.z2);
      if (!(ax1 + 0.45 < wx1 || ax0 - 0.45 > wx2 || az1 + 0.45 < wz1 || az0 - 0.45 > wz2)) { hit = true; break; }
    }
    if (!hit) { cx = tx; cz = tz; found = true; break; }
  }
  if (!found) { cx = 0; cz = 0; }
  cx = clamp(cx, -HALF + W / 2 + 0.2, HALF - W / 2 - 0.2);
  cz = clamp(cz, -HALF + D / 2 + 0.2, HALF - D / 2 - 0.2);
  const x0 = cx - W / 2, x1 = cx + W / 2, z0 = cz - D / 2, z1 = cz + D / 2;
  const defByKind = {};
  CATALOG.forEach(x => { if (!['rooms', 'walls', 'floors', 'doors', 'windows', 'trucks'].includes(x.cat) && !defByKind[x.kind]) defByKind[x.kind] = x; });
  const addWin = (w, t) => state.openings.push({ id: state.nextId++, level: w.level, cat: 'windows', type: 'window', style: 'office', name: 'Окно', color: '#2b2d31', width: 1.3, height: Math.min(1.35, HV - 0.96), sill: 0.9, wallId: w.id, t });
  const addDoor = (w, t) => state.openings.push({ id: state.nextId++, level: w.level, cat: 'doors', type: 'door', style: 'solid', name: 'Дверь', color: '#2b2d31', width: 0.9, height: Math.min(2.1, HV - 0.06), sill: 0, wallId: w.id, t });
  for (let lv = 0; lv < levels; lv++) {
    const mk = (ax1, az1, ax2, az2) => { const w = { id: state.nextId++, level: lv, x1: ax1, z1: az1, x2: ax2, z2: az2, color: '#eee9df', finish: null, h: HV }; state.walls.push(w); return w; };
    const wn = mk(x0, z0, x1, z0), ws = mk(x0, z1, x1, z1), ww = mk(x0, z0, x0, z1), we = mk(x1, z0, x1, z1);
    state.floors.push({ id: state.nextId++, level: lv, x1: x0, z1: z0, x2: x1, z2: z1, mat: lv === 0 ? 'floor_oak' : 'floor_lam_light' });
    const spec = (tpl.win && tpl.win[lv]) || {};
    const putWins = (w, n) => { for (let i = 0; i < (n || 0); i++) addWin(w, (i + 1) / ((n || 0) + 1)); };
    putWins(wn, spec.n); putWins(ws, spec.s); putWins(ww, spec.w); putWins(we, spec.e);
    if (lv === 0 && tpl.door) addDoor({ n: wn, s: ws, w: ww, e: we }[tpl.door.side] || ws, tpl.door.t ?? 0.5);
    for (const [dir, at] of ((tpl.parts && tpl.parts[lv]) || [])) {
      const pw = dir === 'x' ? mk(x0 + at, z0, x0 + at, z1) : mk(x0, z0 + at, x1, z0 + at);
      addDoor(pw, dir === 'x' ? 0.5 : 0.45);
    }
  }
  const addObj = (kind, ox, oz, lv, rot = 0, size = null) => {
    const def = defByKind[kind] || {}; const meta = OBJECT_BY_KIND[kind] || def || {};
    const obj = { id: state.nextId++, level: lv, kind, x: ox, z: oz, rot, scale: 1, color: def.color || '#8b6a45' };
    if (meta.baseW && meta.baseL) { obj.w = meta.baseW; obj.l = meta.baseL; if (meta.baseH) obj.h = meta.baseH; }
    if (size) { obj.w = size.w; obj.l = size.l; }
    if (def.weight != null) obj.weight = def.weight;
    if (def.pitch != null) obj.pitch = def.pitch;
    if (meta.elev) obj.y = 0;
    state.objects.push(obj);
  };
  if (tpl.stair) addObj('stair_straight', x0 + tpl.stair[0], z0 + tpl.stair[1], 0, 0);
  if (tpl.roof) addObj(tpl.roof, cx, cz, levels - 1, 0, { w: W + 0.3, l: D + 0.3 });
  activeLevel = 0;
  clearSelection(); setTool('select');
  rebuildAll();
  updateStats(); record(); if (typeof updateLevelButtons === 'function') updateLevelButtons();
  showToast('Дом «' + tpl.name + '» добавлен: ' + levels + (levels > 1 ? ' этажа' : ' этаж') + ', ' + Math.round(W * D * levels) + ' м² — выбирайте стену и правьте', 'ok');
}
function placeRoomTemplate(item) {
  if (HOUSE_TEMPLATES[item.roomKey]) { placeHouseTemplate(item); return; }
  const tpl = ROOM_TEMPLATES[item.roomKey]; if (!tpl || readOnly) return;
  const W = tpl.W, D = tpl.D, HV = clamp(tpl.H || WALL_H, 1.8, 5);
  const candidates = [[0, 0], [W / 2 + 2, 0], [-W / 2 - 2, 0], [0, D / 2 + 2], [0, -D / 2 - 2], [W / 2 + 2, D / 2 + 2], [-W / 2 - 2, D / 2 + 2], [W / 2 + 2, -D / 2 - 2], [-W / 2 - 2, -D / 2 - 2], [8, 0], [-8, 0], [0, 8], [0, -8]];
  let cx = 0, cz = 0, found = false;
  for (const [tx, tz] of candidates) {
    const ax0 = tx - W / 2, ax1 = tx + W / 2, az0 = tz - D / 2, az1 = tz + D / 2;
    if (ax0 < -HALF + 0.5 || ax1 > HALF - 0.5 || az0 < -HALF + 0.5 || az1 > HALF - 0.5) continue;
    let hit = false;
    for (const w of state.walls) {
      if (levelOf(w) !== activeLevel) continue;
      const wx1 = Math.min(w.x1, w.x2), wx2 = Math.max(w.x1, w.x2), wz1 = Math.min(w.z1, w.z2), wz2 = Math.max(w.z1, w.z2);
      if (!(ax1 + 0.45 < wx1 || ax0 - 0.45 > wx2 || az1 + 0.45 < wz1 || az0 - 0.45 > wz2)) { hit = true; break; }
    }
    if (!hit) { cx = tx; cz = tz; found = true; break; }
  }
  if (!found) { cx = 0; cz = 0; }
  cx = clamp(cx, -HALF + W / 2 + 0.2, HALF - W / 2 - 0.2);
  cz = clamp(cz, -HALF + D / 2 + 0.2, HALF - D / 2 - 0.2);
  const x0 = cx - W / 2, x1 = cx + W / 2, z0 = cz - D / 2, z1 = cz + D / 2;
  const roomId = state.nextId++;
  const wallBySide = {};
  const mkWall = (side, ax1, az1, ax2, az2) => {
    const w = { id: state.nextId++, level: activeLevel, x1: ax1, z1: az1, x2: ax2, z2: az2, color: tpl.wall || '#eee9df', finish: tpl.wallFinish || null, h: HV, roomId, roomSide: side, roomName: tpl.name };
    state.walls.push(w); wallBySide[side] = w;
  };
  mkWall('n', x0, z0, x1, z0);
  mkWall('s', x0, z1, x1, z1);
  mkWall('w', x0, z0, x0, z1);
  mkWall('e', x1, z0, x1, z1);
  state.floors.push({ id: state.nextId++, level: activeLevel, x1: x0, z1: z0, x2: x1, z2: z1, mat: tpl.floor || 'floor_oak', roomId, roomName: tpl.name });
  const addOpening = (op, type) => {
    if (!op) return;
    const w = wallBySide[op.side]; if (!w) return;
    const cat = type === 'door' ? 'doors' : 'windows';
    const def = CATALOG.find(x => x.cat === cat && (op.id ? x.id === op.id : (op.style && x.style === op.style))) || {};
    const baseH = op.height || def.height || (type === 'door' ? 2.1 : 1.4);
    const hh = Math.min(baseH, Math.max(0.6, HV - (op.sill || 0) - 0.06));
    let sill = op.sill ?? def.sill ?? 0;
    if (type === 'window') sill = Math.min(sill, Math.max(0.04, HV - hh - 0.04));
    const o = { id: state.nextId++, level: activeLevel, cat, type, style: op.style || def.style || (type === 'door' ? 'solid' : 'office'), name: op.name || def.name || (type === 'door' ? 'Дверь' : 'Окно'), color: op.color || def.color || '#2b2d31', width: op.width || def.width || (type === 'door' ? 0.9 : 1.4), height: hh, sill, wallId: w.id, t: op.t ?? 0.5, roomId };
    state.openings.push(o);
  };
  addOpening(tpl.door, 'door');
  (tpl.windows || []).forEach(w => addOpening(w, 'window'));
  const defByKind = {};
  CATALOG.forEach(x => { if (x.cat !== 'rooms' && x.cat !== 'walls' && x.cat !== 'floors' && x.cat !== 'doors' && x.cat !== 'windows' && x.cat !== 'trucks' && !defByKind[x.kind]) defByKind[x.kind] = x; });
  (tpl.objects || []).forEach(([kind, ox, oz, rot = 0, color]) => {
    const def = defByKind[kind] || {};
    const meta = OBJECT_BY_KIND[kind] || {};
    const obj = { id: state.nextId++, level: activeLevel, kind, x: x0 + ox, z: z0 + oz, rot: ((Number(rot) || 0) % 360 + 360) % 360, scale: 1, color: color || def.color || '#8b6a45', roomId };
    if (meta.baseW && meta.baseL) {
      obj.w = meta.baseW; obj.l = meta.baseL;
      if (meta.baseH) obj.h = meta.baseH;
    }
    if (def.weight != null) obj.weight = def.weight;
    if (def.pitch != null) obj.pitch = def.pitch;
    if (meta.elev) obj.y = 0;
    state.objects.push(obj);
  });
  clearSelection();
  setTool('select');
  rebuildWalls(); rebuildOpenings(); rebuildFloors(); rebuildObjects();
  selectWall(wallBySide.n.id);
  updateStats(); record();
  showToast(`Комната «${tpl.name}» добавлена — выберите любую стену и меняйте длину, ширину и высоту`, 'ok');
}
function chooseCatalog(id) {
  const item = CATALOG.find(x => x.id === id); if (!item) return;
  if (item.id === 'led_perimeter' || item.id === 'led_points') { startLedMode(item.id === 'led_perimeter' ? 'perimeter' : 'points', item); renderCatalog(); closeMobilePanels(); return; }
  if (item.cat === 'foundation') {
    currentFoundation = item; setTool('foundation');
    showToast('Фундамент: кликните начало и конец участка (как стена); обойдите периметр и замкните на первой точке — получится плита');
    renderCatalog(); closeMobilePanels(); return;
  }
  if (item.cat === 'rooms') { placeRoomTemplate(item); renderCatalog(); closeMobilePanels(); return; }
  if (item.cat === 'terrace') {
    currentTerrace = item; setTool('terrace');
    showToast(item.name + ': наведите на стену дома — терраса сама пристроится к ней и встанет на уровень фундамента');
    renderCatalog(); closeMobilePanels(); return;
  }
  if (item.cat === 'walls' && selectedWallId) {
    const w = state.walls.find(x => x.id === selectedWallId);
    if (w) { w.color = item.color; w.finish = item.finish || null; currentWall = item; rebuildWalls(); updateSelectionVisual(); updateInspector(); record(); renderCatalog(); showToast('Стена: ' + item.name); return; }
  }
  if (item.cat === 'floors' && selectedFloorKey) {
    const f = state.floors.find(x => x.id === selectedFloorKey);
    if (f) { f.mat = item.id; currentFloor = item; rebuildFloors(); updateSelectionVisual(); updateInspector(); record(); renderCatalog(); showToast('Пол: ' + item.name); return; }
  }
  if (item.cat === 'trucks') { applyTruckTemplate(item); renderCatalog(); closeMobilePanels(); return; }
  if (selectedId || selectedWallId || selectedFloorKey || selectedOpeningId) clearSelection();
  if (item.cat === 'walls') {
    const wasFnd = currentWall && currentWall.cat === 'foundation';
    currentWall = item; setTool('wall');
    if (wasFnd) { $('buildWallHM').value = 2; $('buildWallHCm').value = 50; }
    showToast('Стена: ' + item.name + '. Кликните начало и конец стены.');
  } else if (item.cat === 'holes') {
    currentHole = item; currentObject = null; setTool('floorHole');
    showToast('Проём в полу: протяните мышь по диагонали на плане');
  } else if (item.cat === 'floors') {
    currentFloor = item; setTool('floor'); showToast('Пол: ' + item.name + '. Протяните мышь по диагонали.');
  } else if (item.cat === 'doors' || item.cat === 'windows' || item.mount === 'wall') {
    currentOpening = item; currentObject = null; setTool('opening');
    showToast(item.name + ': кликните по стене, чтобы установить');
  } else {
    currentObject = { catalogId: item.id, kind: item.kind, color: item.color, baseW: item.baseW || null, baseL: item.baseL || null, baseH: item.baseH || null };
    ghostRot = 0; ghostScale = 1; setTool('place');
    showToast(item.name + ': кликните по плану, чтобы поставить');
  }
  renderCatalog();
  closeMobilePanels();
}
$('catalogSearch').addEventListener('input', (e) => { searchQuery = e.target.value; renderCatalog(); });
$('catBack').addEventListener('click', showCatalogMenu);
$('catalogClose').addEventListener('click', () => setCatalogVisible(false));
$('catalogToggle').addEventListener('click', () => setCatalogVisible($('catalogPanel').classList.contains('collapsed')));
$('mobCatalog').addEventListener('click', () => { setCatalogVisible(true); showCatalogMenu(); openCatalog(); });
if ($('mobInspector')) $('mobInspector').addEventListener('click', openInspector);
/* мобильные: постоянная кнопка «Выбор» и выдвижное боковое меню инструментов */
function setToolsDrawer(open) {
  const w = document.querySelector('.toolbar-wrap'), f = $('toolsFab');
  if (w) w.classList.toggle('open', !!open);
  document.body.classList.toggle('tools-open', !!open);
  if (f) { f.classList.toggle('active', !!open); f.setAttribute('aria-expanded', open ? 'true' : 'false'); }
}
if ($('toolsFab')) $('toolsFab').addEventListener('click', () => {
  const w = document.querySelector('.toolbar-wrap');
  setToolsDrawer(!(w && w.classList.contains('open')));
});
document.querySelectorAll('.toolbar .tool').forEach(btn => btn.addEventListener('click', () => { if (window.innerWidth <= 900) setToolsDrawer(false); }));
if ($('mobSelect')) $('mobSelect').addEventListener('click', () => { setToolsDrawer(false); clearSelection(); setTool('select'); });

/* ---------- ghost previews ---------- */
function clearGhost() {
  if (ghostGroup) { scene.remove(ghostGroup); disposeGroup(ghostGroup); ghostGroup = null; }
}
function buildGhostForCurrent() {
  clearGhost();
  if (!currentObject) return;
  const g = buildObject(currentObject.kind, currentObject.color, currentObject);
  const c = new THREE.Color(currentObject.color);
  g.traverse(o => {
    if (o.isLight || o.userData.isBlob) { o.visible = false; return; }
    if (o.isMesh) {
      o.material = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.5, depthWrite: false });
      o.castShadow = false; o.receiveShadow = false;
    }
  });
  if (isRoofKind(currentObject.kind)) {
    g.scale.set(1, 1, 1);
  } else if (currentObject.baseW && currentObject.baseL) {
    const gy = currentObject.baseH ? ((currentObject.h || currentObject.baseH) / currentObject.baseH) : ghostScale;
    g.scale.set((currentObject.w || currentObject.baseW) / currentObject.baseW, gy, (currentObject.l || currentObject.baseL) / currentObject.baseL);
  }
  else g.scale.setScalar(ghostScale);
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
  { const a360 = ((angle % 360) + 360) % 360; $('buildWallAngle').value = Math.round(a360 * 10) / 10; }
}
function drawWallGhost(end) {
  if (wallGhost) { scene.remove(wallGhost); wallGhost.geometry.dispose(); wallGhost.material.dispose(); wallGhost = null; }
  if (!wallStart || !end) return;
  const dx = end.x - wallStart.x, dz = end.z - wallStart.z;
  const len = Math.hypot(dx, dz);
  if (len < 0.03) return;
  const H = wallExact?.h || readBuildWallExact().h || WALL_H;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, H, WALL_T), new THREE.MeshBasicMaterial({ color: 0xE9001C, transparent: true, opacity: 0.3, depthWrite: false }));
  mesh.position.set((wallStart.x + end.x) / 2, levelBaseY(activeLevel) + H / 2, (wallStart.z + end.z) / 2);
  mesh.rotation.y = Math.atan2(-dz, dx);
  wallGhost = mesh; scene.add(mesh);
}
function updateWallPreview(vertex) {
  if (tool !== 'wall' && tool !== 'foundation') { clearWallHelpers(); hideWallPanel(); return; }
  if (!wallStart) { if (tool === 'wall') drawWallGhost(null); return; }
  const end = wallExact ? wallEndFromExact(wallStart) : constrainWallEnd(wallStart, vertex || wallStart);
  if (tool === 'foundation') {
    drawFndPreview((fndPts && fndPts.length) ? fndPts : [[wallStart.x, wallStart.z]], { x: end.x, z: end.z });
    if (!wallExact) {
      const len = Math.hypot(end.x - wallStart.x, end.z - wallStart.z);
      let angle = Math.atan2(end.z - wallStart.z, end.x - wallStart.x) * 180 / Math.PI;
      setWallPanelValues(len, angle);
    }
    return;
  }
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
  const hm = Number(String($('buildWallHM').value).replace(',', '.')) || 0;
  const hc = Number(String($('buildWallHCm').value).replace(',', '.')) || 0;
  return { len: Math.max(0.05, m + cm / 100), angleDeg: ((ang % 360) + 360) % 360, h: clamp(hm + hc / 100, 0.15, 8) };
}
function checkClosedContourRoom() {
  const ws = state.walls.filter(w => levelOf(w) === activeLevel && !w.hide && !w.roomId);
  if (ws.length < 3) return false;
  const keyOf = (x, z) => Math.round(x * 50) + '|' + Math.round(z * 50);
  const deg = new Map();
  for (const w of ws) {
    const a = keyOf(w.x1, w.z1), b = keyOf(w.x2, w.z2);
    if (a === b) return false;
    deg.set(a, (deg.get(a) || 0) + 1); deg.set(b, (deg.get(b) || 0) + 1);
  }
  for (const [, d] of deg) if (d !== 2) return false;
  let x1 = Infinity, x2 = -Infinity, z1 = Infinity, z2 = -Infinity;
  ws.forEach(w => { x1 = Math.min(x1, w.x1, w.x2); x2 = Math.max(x2, w.x1, w.x2); z1 = Math.min(z1, w.z1, w.z2); z2 = Math.max(z2, w.z1, w.z2); });
  if (x2 - x1 < 0.3 || z2 - z1 < 0.3) return false;
  const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
  const done = state.floors.some(f => levelOf(f) === activeLevel && cx >= Math.min(f.x1, f.x2) && cx <= Math.max(f.x1, f.x2) && cz >= Math.min(f.z1, f.z2) && cz <= Math.max(f.z1, f.z2));
  if (done) return false;
  state.floors.push({ id: state.nextId++, level: activeLevel, x1, z1, x2, z2, mat: 'floor_oak' });
  showToast('Контур замкнут — комната готова: пол добавлен', 'ok');
  return true;
}
function finishWall(end) {
  if (!wallStart) return false;
  const start = wallStart;
  const nearEnd = nearestWallVertex(end.x, end.z, 0.25);
  if (nearEnd && Math.hypot(nearEnd.x - start.x, nearEnd.z - start.z) > 0.05) end = nearEnd;
  const len = Math.hypot(end.x - start.x, end.z - start.z);
  if (len < 0.05) { showToast('Слишком короткая стена', 'warn'); return false; }
  const bh = clamp(wallExact ? wallExact.h : readBuildWallExact().h, 0.15, 8);
  const ok = addWallSegment(start, end, bh);
  wallStart = null; wallExact = null; wallLastPoint = null;
  clearWallHelpers(); hideWallPanel();
  if (ok) {
    rebuildWalls();
    const roomMade = checkClosedContourRoom();
    if (roomMade) { rebuildFloors(); rebuildDimensions(); }
    record(); updateStats(); updateInspector(); syncToolButtons();
    showToast(roomMade ? ('Контур замкнут — комната готова: пол добавлен · ' + len.toFixed(2).replace('.', ',') + ' м') : ('Стена добавлена: ' + len.toFixed(2).replace('.', ',') + ' м · высота ' + bh.toFixed(2).replace('.', ',') + ' м'), 'ok');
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
  groundPlane.constant = -levelBaseY(activeLevel);
  updateNdc(e);
  const p = new THREE.Vector3();
  if (!raycaster.ray.intersectPlane(groundPlane, p)) return null;
  const inside = p.x >= -HALF && p.x <= HALF && p.z >= -HALF && p.z <= HALF;
  return { x: p.x, z: p.z, cx: Math.floor(p.x + HALF), cz: Math.floor(p.z + HALF), inside };
}
function tableHitPoint(e) {
  updateNdc(e);
  const hits = raycaster.intersectObjects(objectsGroup.children, true);
  for (const h of hits) {
    let o = h.object, oid = null;
    while (o) { if (o.userData && o.userData.itemId) { oid = o.userData.itemId; break; } o = o.parent; }
    if (oid === null) continue;
    const obj = objectById(oid); const meta = obj && OBJECT_BY_KIND[obj.kind];
    if (meta && meta.cat === 'tables') return { x: h.point.x, z: h.point.z };
  }
  return null;
}
function placementPoint(e) {
  if (currentObject && isElevKind(currentObject.kind)) {
    const tp = tableHitPoint(e);
    if (tp) return { x: tp.x, z: tp.z, inside: true, onTable: true };
  }
  return groundHit(e);
}
function vertexHit(e) {
  const g = groundHit(e); if (!g) return null;
  const x = clamp(snapFree(g.x), -HALF, HALF), z = clamp(snapFree(g.z), -HALF, HALF);
  return { x, z, inside: g.inside };
}
function elevOBBHit(g, ray) {
  // Точный габаритный бокс предмета в его локальных осях (с запасом 3.5 см):
  // тонкие вертикальные модели (мониторы, ПК, ноутбуки) плохо ловятся лучом между деталями.
  g.updateWorldMatrix(true, true);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert();
  const bb = new THREE.Box3(); let any = false;
  g.traverse(m => {
    if (!m.isMesh || !m.geometry || m.visible === false) return;
    if (m.userData && m.userData.isBlob) return;              // тень-пятно не часть габарита
    if (m.material && m.material.opacity === 0) return;
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld).applyMatrix4(inv);
    if (!any) { bb.copy(b); any = true; } else bb.union(b);
  });
  if (!any || bb.isEmpty()) return null;
  bb.expandByVector(new THREE.Vector3(0.035, 0.02, 0.035));
  const localRay = ray.clone().applyMatrix4(inv);
  const p = localRay.intersectBox(bb, new THREE.Vector3());
  if (!p) return null;
  const wp = p.applyMatrix4(g.matrixWorld);
  return { point: wp, dist: wp.distanceTo(ray.origin) };
}
function pickObject(e) {
  updateNdc(e);
  const hits = raycaster.intersectObjects(objectsGroup.children, true);
  let direct = null;
  for (const h of hits) {
    let o = h.object;
    while (o) { if (o.userData && o.userData.itemId) { direct = { id: o.userData.itemId, point: h.point, dist: h.distance, elev: isElevKind((objectById(o.userData.itemId) || {}).kind) }; break; } o = o.parent; }
    if (direct) break;
  }
  if (direct && direct.elev) return { id: direct.id, point: direct.point };
  // Предметы на столах (мониторы, ПК, ноутбуки, настольный декор) — тонкие модели: луч часто
  // проскакивает между деталями и попадает в стол. Проверяем их габарит с запасом и берём
  // ближайший к курсору, но только если он ближе прямого попадания.
  let elev = null;
  for (const g of objectsGroup.children) {
    const id = g.userData.itemId; if (!id) continue;
    const ob = objectById(id); if (!ob || !isElevKind(ob.kind) || !g.visible) continue;
    const hb = elevOBBHit(g, raycaster.ray);
    if (hb && (!elev || hb.dist < elev.dist)) elev = { id, dist: hb.dist, point: hb.point };
  }
  if (elev && (!direct || elev.dist <= direct.dist + 0.05)) return { id: elev.id, point: elev.point };
  if (direct) return { id: direct.id, point: direct.point };
  return null;
}
function pickOpening(e) {
  updateNdc(e);
  const hits = raycaster.intersectObjects(openingsGroup.children, true);
  for (const h of hits) {
    let o = h.object;
    while (o) { if (o.userData && o.userData.openingId) return { id: o.userData.openingId }; o = o.parent; }
  }
  return null;
}
function wallPointAtClient(e) {
  updateNdc(e);
  const ray = raycaster.ray;
  let best = null;
  for (const w of activeWalls()) {
    const dx = w.x2 - w.x1, dz = w.z2 - w.z1, len = Math.hypot(dx, dz); if (len < 0.05) continue;
    const nx = -dz / len, nz = dx / len;
    const denom = ray.direction.x * nx + ray.direction.z * nz;
    if (Math.abs(denom) < 1e-6) continue;
    const tt0 = ((w.x1 - ray.origin.x) * nx + (w.z1 - ray.origin.z) * nz) / denom;
    if (tt0 <= 0.01) continue;
    const px = ray.origin.x + ray.direction.x * tt0, py = ray.origin.y + ray.direction.y * tt0, pz = ray.origin.z + ray.direction.z * tt0;
    const wb = levelBaseY(w.level);
    if (py < wb || py > wb + wallHeightOf(w)) continue;
    const tt = ((px - w.x1) * dx + (pz - w.z1) * dz) / (len * len);
    if (tt < 0 || tt > 1) continue;
    if (!best || tt0 < best.dist) best = { wall: w, point: new THREE.Vector3(px, py, pz), tt, dist: tt0 };
  }
  return best;
}
function pickAny(e) {
  updateNdc(e);
  const pickGroups = [objectsGroup, floorsGroup, foundationsGroup, terracesGroup];
  if (wallsGroup.visible) pickGroups.push(wallsGroup);
  if (openingsGroup.visible) pickGroups.push(openingsGroup);
  const hits = raycaster.intersectObjects(pickGroups, true);
  for (const h of hits) {
    let o = h.object;
    while (o) {
      if (o.userData && o.userData.openingId) return { type: 'opening', id: o.userData.openingId };
      if (o.userData && o.userData.itemId) return { type: 'object', id: o.userData.itemId };
      if (o.userData && o.userData.wallId) return { type: 'wall', id: o.userData.wallId };
      if (o.userData && o.userData.floorId) return { type: 'floor', id: o.userData.floorId };
      if (o.userData && o.userData.fndId) return { type: 'foundation', id: o.userData.fndId };
      if (o.userData && o.userData.terraceId) return { type: 'terrace', id: o.userData.terraceId };
      o = o.parent;
    }
  }
  return null;
}

/* ---------- walls ---------- */
function nearestWallVertex(x, z, maxDist = 0.48) {
  let best = null, bd = maxDist;
  for (const w of activeWalls()) {
    for (const [vx, vz] of [[w.x1, w.z1], [w.x2, w.z2]]) {
      const d = Math.hypot(vx - x, vz - z);
      if (d < bd) { bd = d; best = { x: vx, z: vz }; }
    }
  }
  return best;
}
function nearestFoundationSnap(x, z, maxDist = 0.45) {
  let best = null, bd = maxDist;
  for (const f of (state.foundations || [])) {
    if (levelOf(f) !== activeLevel) continue;
    const pts = f.pts || [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const l2 = dx * dx + dz * dz; if (l2 < 1e-6) continue;
      let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l2;
      t = Math.max(0, Math.min(1, t));
      const px = a[0] + dx * t, pz = a[1] + dz * t;
      const d = Math.hypot(x - px, z - pz);
      if (d < bd) { bd = d; best = { x: px, z: pz }; }
    }
  }
  return best;
}
function attachedWallsAt(x, z) {
  return activeWalls().filter(w => Math.hypot(w.x1 - x, w.z1 - z) < 0.06 || Math.hypot(w.x2 - x, w.z2 - z) < 0.06);
}
function snapWallStart(raw) {
  const v = nearestWallVertex(raw.x, raw.z, 0.48);
  if (v) return { x: v.x, z: v.z, snapped: true };
  const fs = nearestFoundationSnap(raw.x, raw.z, 0.45);
  if (fs) return { x: fs.x, z: fs.z, snapped: true };
  return { x: clamp(snapFree(raw.x), -HALF, HALF), z: clamp(snapFree(raw.z), -HALF, HALF), snapped: false };
}
function smartWallEnd(start, rawEnd) {
  const ev = nearestWallVertex(rawEnd.x, rawEnd.z, 0.48);
  if (ev) return { x: ev.x, z: ev.z, snapped: true, reason: 'corner' };
  const fnd = nearestFoundationSnap(rawEnd.x, rawEnd.z, 0.45);
  if (fnd) return { x: fnd.x, z: fnd.z, snapped: true, reason: 'foundation' };
  const attached = attachedWallsAt(start.x, start.z);
  if (attached.length) {
    const rawDx = rawEnd.x - start.x, rawDz = rawEnd.z - start.z;
    const rawLen = Math.hypot(rawDx, rawDz);
    if (rawLen > 0.05) {
      const w = attached[0];
      const wx = w.x2 - w.x1, wz = w.z2 - w.z1, wl = Math.hypot(wx, wz);
      if (wl > 0.05) {
        const ux = wx / wl, uz = wz / wl;
        const px = -uz, pz = ux;
        const dotP = Math.abs((rawDx * px + rawDz * pz) / rawLen);
        const dotU = Math.abs((rawDx * ux + rawDz * uz) / rawLen);
        const rad = Math.PI / 180;
        if (dotP >= Math.cos(24 * rad)) {
          const proj = rawDx * px + rawDz * pz;
          const sign = proj >= 0 ? 1 : -1;
          const L = Math.max(0.1, Math.abs(proj));
          return { x: clamp(start.x + px * sign * L, -HALF, HALF), z: clamp(start.z + pz * sign * L, -HALF, HALF), snapped: true, reason: '90' };
        }
        if (dotU >= Math.cos(18 * rad)) {
          const proj = rawDx * ux + rawDz * uz;
          const sign = proj >= 0 ? 1 : -1;
          const L = Math.max(0.1, Math.abs(proj));
          return { x: clamp(start.x + ux * sign * L, -HALF, HALF), z: clamp(start.z + uz * sign * L, -HALF, HALF), snapped: true, reason: 'line' };
        }
      }
    }
  }
  return { x: clamp(snapFree(rawEnd.x), -HALF, HALF), z: clamp(snapFree(rawEnd.z), -HALF, HALF), snapped: false };
}
function constrainWallEnd(start, vertex) {
  return smartWallEnd(start, { x: clamp(snapFree(vertex.x), -HALF, HALF), z: clamp(snapFree(vertex.z), -HALF, HALF) });
}
function wallExists(x1, z1, x2, z2) {
  return activeWalls().some(w => (Math.hypot(w.x1 - x1, w.z1 - z1) < 0.02 && Math.hypot(w.x2 - x2, w.z2 - z2) < 0.02)
    || (Math.hypot(w.x1 - x2, w.z1 - z2) < 0.02 && Math.hypot(w.x2 - x1, w.z2 - z1) < 0.02));
}
function addWallSegment(start, end, height = WALL_H) {
  const len = Math.hypot(end.x - start.x, end.z - start.z);
  if (len < 0.05) return false;
  if (wallExists(start.x, start.z, end.x, end.z)) { showToast('Такая стена уже есть', 'warn'); return false; }
  state.walls.push({ id: state.nextId++, level: activeLevel, x1: start.x, z1: start.z, x2: end.x, z2: end.z, color: currentWall.color, finish: currentWall.finish || null, h: clamp(Number(height) || WALL_H, 0.15, 8) });
  return true;
}
function wallHeightOf(w) {
  const h = Number(w && w.h);
  return Number.isFinite(h) && h > 0 ? clamp(h, 0.15, 8) : WALL_H;
}
function roomInfoForWall(wall) {
  if (!wall || !wall.roomId) return null;
  const walls = state.walls.filter(w => w.roomId === wall.roomId && levelOf(w) === levelOf(wall) && !w.hide);
  if (walls.length < 3) return null;
  let x1 = Infinity, x2 = -Infinity, z1 = Infinity, z2 = -Infinity;
  walls.forEach(w => { x1 = Math.min(x1, w.x1, w.x2); x2 = Math.max(x2, w.x1, w.x2); z1 = Math.min(z1, w.z1, w.z2); z2 = Math.max(z2, w.z1, w.z2); });
  return { walls, x1, x2, z1, z2, W: Math.max(0.1, x2 - x1), D: Math.max(0.1, z2 - z1), H: wallHeightOf(wall) };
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
function wallAxisLines() {
  const vx = [], hz = [];
  for (const w of activeWalls()) {
    const dx = w.x2 - w.x1, dz = w.z2 - w.z1;
    if (Math.abs(dx) < 0.03 && Math.abs(dz) > 0.03) vx.push((w.x1 + w.x2) / 2);
    if (Math.abs(dz) < 0.03 && Math.abs(dx) > 0.03) hz.push((w.z1 + w.z2) / 2);
  }
  return { vx, hz };
}
function snapFloorPoint(rawX, rawZ, threshold = 0.55) {
  const { vx, hz } = wallAxisLines();
  let x = rawX, z = rawZ;
  let bx = null, bdx = threshold, bz = null, bdz = threshold;
  for (const v of vx) { const d = Math.abs(rawX - v); if (d < bdx) { bdx = d; bx = v; } }
  for (const v of hz) { const d = Math.abs(rawZ - v); if (d < bdz) { bdz = d; bz = v; } }
  // угол комнаты: если точка рядом с концом стены — притягиваем к самому углу
  let corner = null, cd = threshold;
  for (const w of activeWalls()) {
    for (const [cx, cz] of [[w.x1, w.z1], [w.x2, w.z2]]) {
      const d = Math.hypot(rawX - cx, rawZ - cz);
      if (d < cd) { cd = d; corner = { x: cx, z: cz }; }
    }
  }
  if (corner) { x = corner.x; z = corner.z; }
  else {
    x = bx !== null ? bx : snapFree(rawX);
    z = bz !== null ? bz : snapFree(rawZ);
  }
  return { x: clamp(x, -HALF, HALF), z: clamp(z, -HALF, HALF) };
}
function snapExistingFloorsToWalls(threshold = 0.45) {
  const { vx, hz } = wallAxisLines();
  if (!vx.length && !hz.length) return false;
  const snapOne = (val, lines) => { let best = val, bd = threshold; for (const v of lines) { const d = Math.abs(val - v); if (d < bd) { bd = d; best = v; } } return best; };
  let changed = false;
  for (const f of state.floors) {
    if (levelOf(f) !== activeLevel) continue;
    const xs = [Math.min(f.x1, f.x2), Math.max(f.x1, f.x2)];
    const zs = [Math.min(f.z1, f.z2), Math.max(f.z1, f.z2)];
    const nx = xs.map(v => snapOne(v, vx)), nz = zs.map(v => snapOne(v, hz));
    if (Math.abs(nx[0] - xs[0]) > 1e-4 || Math.abs(nx[1] - xs[1]) > 1e-4 || Math.abs(nz[0] - zs[0]) > 1e-4 || Math.abs(nz[1] - zs[1]) > 1e-4) {
      f.x1 = nx[0]; f.x2 = nx[1]; f.z1 = nz[0]; f.z2 = nz[1]; changed = true;
    }
  }
  return changed;
}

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
  m.scale.set(w, 1, d); m.position.set((x1 + x2) / 2, levelBaseY(activeLevel) + 0.065, (z1 + z2) / 2);
  floorPreview = m; scene.add(m);
  $('statusPill').innerHTML = `Пол · ${w.toFixed(2).replace('.', ',')} × ${d.toFixed(2).replace('.', ',')} м`;
}
function clearHolePreview() {
  if (holePreview) { scene.remove(holePreview); holePreview.geometry.dispose(); holePreview.material.dispose(); holePreview = null; }
}
function updateHolePreview() {
  clearHolePreview();
  if (!holeDraw) return;
  const x1 = Math.min(holeDraw.x1, holeDraw.x2), x2 = Math.max(holeDraw.x1, holeDraw.x2);
  const z1 = Math.min(holeDraw.z1, holeDraw.z2), z2 = Math.max(holeDraw.z1, holeDraw.z2);
  const w = Math.max(0.02, x2 - x1), d = Math.max(0.02, z2 - z1);
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.025, 1), new THREE.MeshBasicMaterial({ color: 0x2a2d32, transparent: true, opacity: 0.55, depthWrite: false }));
  m.scale.set(w, 1, d); m.position.set((x1 + x2) / 2, levelBaseY(activeLevel) + 0.055, (z1 + z2) / 2);
  holePreview = m; scene.add(m);
  $('statusPill').innerHTML = `Проём в полу · ${w.toFixed(2).replace('.', ',')} × ${d.toFixed(2).replace('.', ',')} м`;
}
function holeAtPoint(x, z) {
  for (const h of (state.holes || [])) {
    if (levelOf(h) !== activeLevel) continue;
    const x1 = Math.min(h.x1, h.x2), x2 = Math.max(h.x1, h.x2);
    const z1 = Math.min(h.z1, h.z2), z2 = Math.max(h.z1, h.z2);
    if (x >= x1 && x <= x2 && z >= z1 && z <= z2) return h;
  }
  return null;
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
  for (const w of activeWalls()) {
    const d = pointSegDist(x, z, w.x1, w.z1, w.x2, w.z2);
    if (d < radius + WALL_T / 2 + 0.02) return true;
  }
  return false;
}
function overlapsAny(x, z, kind, scale, ignoreId = null) {
  if (isCeilingKind(kind)) return false;
  const r = (OBJECT_META[kind]?.radius || 0.4) * scale;
  const targetElev = isElevKind(kind);
  for (const o of state.objects) {
    if (o.id === ignoreId) continue;
    if (levelOf(o) !== activeLevel) continue;
    if (isCeilingKind(o.kind)) continue;
    if (targetElev && (OBJECT_BY_KIND[o.kind]?.cat === 'tables')) continue;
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
  const roomPos = clampToRoom(x, z, { kind: currentObject.kind, rot: ghostRot, scale, w: currentObject.w, l: currentObject.l });
  x = roomPos.x; z = roomPos.z;
  let cargoY = null;
  if (cargoModeActive()) {
    const probeC = { id: null, kind: currentObject.kind, rot: ghostRot, scale, w: currentObject.w, l: currentObject.l };
    if (cargoStackable(probeC) && !isElevKind(probeC.kind)) cargoY = cargoStackTargetY({ ...probeC, y: 0 }, x, z);
    const cargoPos = resolveCargoPosition({ ...probeC, y: cargoY || 0 }, x, z, cargoY || 0);
    if (cargoPos) { x = cargoPos.x; z = cargoPos.z; }
  }
  const overlap = cargoModeActive() ? false : overlapsAny(x, z, currentObject.kind, scale);
  const item = OBJECT_BY_KIND[currentObject.kind];
  const obj = { id: state.nextId++, level: activeLevel, kind: currentObject.kind, x, z, rot: ghostRot, scale, color: currentObject.color };
  if (item && item.baseW && item.baseL) { obj.w = currentObject.w || item.baseW; obj.l = currentObject.l || item.baseL; if (item.baseH) obj.h = currentObject.h || item.baseH; }
  if (currentObject.weight != null) obj.weight = currentObject.weight;
  if (currentObject.pitch != null) obj.pitch = currentObject.pitch;
  if (item && item.elev) obj.y = findTableTopAt(x, z) ?? 0;
  else if (cargoY != null) obj.y = cargoY;
  state.objects.push(obj);
  if (String(obj.kind || '').startsWith('g3_km_')) { try { if (snapKitchenModule(obj)) showToast('Тумба состыкована в гарнитур', 'ok'); } catch (_) {} }
  rebuildObjects(); record(); updateStats();
  // Continuous placement: keep the same item and placement tool active until Esc / another tool.
  const _spec = currentTruckSpec();
  const _load = (state.truck && _spec) ? computeTruckLoad(_spec) : null;
  if (_load && _load.overweight) showToast(`Установлено. Перегруз: вес груза ${fmtKg(_load.usedWeight)} при лимите ${fmtKg(_load.payloadKg)}`, 'error');
  else showToast((overlap ? 'Объекты пересекаются. ' : '') + (OBJECT_META[obj.kind]?.name || 'Объект') + ' установлен — ставьте ещё или Esc, чтобы завершить', overlap ? 'warn' : 'ok');
  return true;
}

/* ---------- ghost positioning ---------- */
let ghostCell = { x: 0.5, z: 0.5 };
let ghostCargoY = 0;
function updateGhostPositionFromCell(x, z) {
  if (ghostGroup) {
    let gy = 0.03;
    const base = levelBaseY(activeLevel);
    if (isCeilingKind(currentObject.kind)) gy = base + WALL_H;
    else if (isElevKind(currentObject.kind)) { const top = findTableTopAt(x, z); gy = base + (top === null ? (currentObject.y || 0) : top) + 0.03; }
    else gy = base + (ghostCargoY || 0) + 0.03;
    ghostGroup.position.set(x, gy, z);
    ghostGroup.rotation.y = deg(ghostRot);
    ghostGroup.scale.setScalar(ghostScale);
  }
}
function updateGhostFromEvent(e) {
  if (tool !== 'place' || !currentObject) return;
  const g = placementPoint(e); if (!g) return;
  if (!g.inside) { if (ghostGroup) ghostGroup.visible = false; updateOutsideHint(0, 0, true); return; }
  if (ghostGroup) ghostGroup.visible = true;
  let cp = clampToRoom(g.x, g.z, { kind: currentObject.kind, rot: ghostRot, scale: ghostScale, w: currentObject.w, l: currentObject.l });
  if (cargoModeActive()) {
    const probeG = { id: null, kind: currentObject.kind, rot: ghostRot, scale: ghostScale, w: currentObject.w, l: currentObject.l };
    ghostCargoY = (cargoStackable(probeG) && !isElevKind(probeG.kind)) ? cargoStackTargetY({ ...probeG, y: 0 }, cp.x, cp.z) : 0;
    const cargoCp = resolveCargoPosition({ ...probeG, y: ghostCargoY }, cp.x, cp.z, ghostCargoY);
    if (cargoCp) cp = cargoCp;
  } else ghostCargoY = 0;
  ghostCell = { x: cp.x, z: cp.z };
  updateGhostPositionFromCell(cp.x, cp.z);
  updateOutsideHint(cp.x, cp.z);
}

/* ---------- tool management ---------- */
function syncToolButtons() {
  const map = { select: 'toolSelect', wall: 'toolWall', floor: 'toolFloor', place: 'toolObject', eyedropper: 'toolEyedropper', hammer: 'toolHammer', tape: 'toolTape' };
  document.querySelectorAll('.toolbar .tool[data-tool]').forEach(b => b.classList.toggle('active', b.id === map[tool]));
  const labels = {
    select: 'Выбор · кликните объект или пустое место',
    wall: wallStart ? 'Стена · задайте длину или кликните конец' : 'Стена · кликните начало стены',
    foundation: wallStart ? 'Фундамент · кликните конец участка или задайте длину в панели' : ((fndPts && fndPts.length >= 3) ? 'Фундамент · кликните в первую точку, чтобы замкнуть контур' : 'Фундамент · кликните начало участка'),
    floor: 'Пол · ' + (currentFloor ? currentFloor.name : 'выберите покрытие') + ' · протяните мышь по площади пола',
    floorHole: 'Проём в полу · протяните мышь по диагонали',
    place: (currentObject ? (OBJECT_META[currentObject.kind]?.name || 'Объект') + ' · кликните для установки (можно несколько; Esc — завершить)' : 'Объект · выберите в каталоге'),
    eyedropper: 'Пипетка · кликните объект, чтобы скопировать тип и цвет',
    hammer: 'Кувалда · кликните объект, стену или пол, чтобы удалить',
    tape: tapeStart ? (tapeEnd ? 'Рулетка · ' + (Math.hypot(tapeEnd.x - tapeStart.x, tapeEnd.z - tapeStart.z)).toFixed(2).replace('.', ',') + ' м · кликните для нового замера' : 'Рулетка · кликните вторую точку (Esc — завершить)') : 'Рулетка · кликните первую точку, затем вторую (Esc — завершить)',
    opening: (currentOpening ? currentOpening.name + ' · кликните по стене' : 'Дверь или окно · выберите в каталоге'),
    moveOpening: 'Переместить · кликните новое место на стене, Esc — отмена',
    led: (ledMode === 'perimeter' ? 'LED-лента · кликните по комнате/полу' : 'LED-лента · кликните точки по очереди (Esc — завершить)')
  };
  $('statusPill').innerHTML = labels[tool] || 'Выбор';
  syncInspectorButtons();
}
function isDrawTool(t = tool) { return t === 'floor' || t === 'floorHole'; }
/* ---------- сворачиваемая верхняя панель ---------- */
const topbarEl = document.querySelector('.topbar');
const topbarTab = $('topbarTab');
let topbarCloseTimer = null;
const topbarCollapsible = () => window.matchMedia('(min-width: 1000px)').matches;
function topbarHeightPx() {
  const h = topbarEl ? topbarEl.getBoundingClientRect().height : 80;
  document.documentElement.style.setProperty('--topbar-h', Math.round(h) + 'px');
  return h;
}
function openTopbar() {
  if (!topbarCollapsible()) return;
  if (topbarCloseTimer) { clearTimeout(topbarCloseTimer); topbarCloseTimer = null; }
  if (document.body.classList.contains('topbar-open')) return;
  document.body.classList.remove('topbar-collapsed');
  document.body.classList.add('topbar-open');
  topbarHeightPx();
}
function closeTopbar() {
  if (topbarCloseTimer) { clearTimeout(topbarCloseTimer); topbarCloseTimer = null; }
  document.body.classList.remove('topbar-open');
  document.body.classList.add('topbar-collapsed');
}
function scheduleCloseTopbar(e) {
  if (!document.body.classList.contains('topbar-open')) return;
  if (topbarCloseTimer) return;
  const h = topbarHeightPx();
  const y = e && e.clientY != null ? e.clientY : 0;
  if (y <= h + 8) return;
  topbarCloseTimer = setTimeout(closeTopbar, 420);
}
if (topbarEl) {
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || !topbarCollapsible()) return;
    if (e.clientY <= 18) openTopbar(); else scheduleCloseTopbar(e);
  }, { passive: true });
  topbarEl.addEventListener('pointerenter', () => { if (topbarCollapsible()) openTopbar(); });
  topbarEl.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch' && document.body.classList.contains('topbar-open')) { if (topbarCloseTimer) clearTimeout(topbarCloseTimer); topbarCloseTimer = setTimeout(closeTopbar, 420); } });
  document.addEventListener('mouseleave', () => { if (document.body.classList.contains('topbar-open')) closeTopbar(); });
  window.addEventListener('resize', () => { if (document.body.classList.contains('topbar-open')) topbarHeightPx(); });
  // тач: тап у верхней кромки открывает, тап мимо панели — закрывает
  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    if (e.clientY <= 34) { openTopbar(); return; }
    if (document.body.classList.contains('topbar-open')) {
      const tg = e.target; const isNode = tg && typeof tg.nodeType === 'number';
      const insideBar = isNode && topbarEl.contains(tg);
      const insideTab = isNode && topbarTab && topbarTab.contains(tg);
      if (!insideBar && !insideTab) closeTopbar();
    }
  }, true);
}
if (topbarTab) {
  topbarTab.addEventListener('click', (e) => { e.preventDefault(); openTopbar(); });
  topbarTab.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') openTopbar(); });
}
/* ---------- сдвиг всей постройки целиком ---------- */
let shiftAllMode = false, shiftAllDrag = null;
function buildShiftSnapshot() {
  const maps = { walls: new Map(), floors: new Map(), holes: new Map(), objects: new Map() };
  const snap = {
    walls: state.walls.map(w => { maps.walls.set(w.id, w); return { id: w.id, x1: w.x1, z1: w.z1, x2: w.x2, z2: w.z2 }; }),
    floors: state.floors.map(f => { maps.floors.set(f.id, f); return { id: f.id, x1: f.x1, z1: f.z1, x2: f.x2, z2: f.z2 }; }),
    holes: (state.holes || []).map(h => { maps.holes.set(h.id, h); return { id: h.id, x1: h.x1, z1: h.z1, x2: h.x2, z2: h.z2 }; }),
    objects: state.objects.map(o => { maps.objects.set(o.id, o); return { id: o.id, x: o.x, z: o.z }; }),
    maps,
  };
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  const add = (x, z) => { if (x < minX) minX = x; if (x > maxX) maxX = x; if (z < minZ) minZ = z; if (z > maxZ) maxZ = z; };
  for (const w of snap.walls) { add(w.x1, w.z1); add(w.x2, w.z2); }
  for (const f of snap.floors) { add(f.x1, f.z1); add(f.x2, f.z2); }
  for (const h of snap.holes) { add(h.x1, h.z1); add(h.x2, h.z2); }
  for (const o of snap.objects) add(o.x, o.z);
  const m = 0.35;
  snap.lim = isFinite(minX)
    ? { minDx: (-HALF + m) - minX, maxDx: (HALF - m) - maxX, minDz: (-HALF + m) - minZ, maxDz: (HALF - m) - maxZ }
    : { minDx: -HALF, maxDx: HALF, minDz: -HALF, maxDz: HALF };
  return snap;
}
function applyShiftDelta(snap, dx, dz) {
  for (const s of snap.walls) { const w = snap.maps.walls.get(s.id); if (w) { w.x1 = s.x1 + dx; w.z1 = s.z1 + dz; w.x2 = s.x2 + dx; w.z2 = s.z2 + dz; } }
  for (const s of snap.floors) { const f = snap.maps.floors.get(s.id); if (f) { f.x1 = s.x1 + dx; f.z1 = s.z1 + dz; f.x2 = s.x2 + dx; f.z2 = s.z2 + dz; } }
  for (const s of snap.holes) { const h = snap.maps.holes.get(s.id); if (h) { h.x1 = s.x1 + dx; h.z1 = s.z1 + dz; h.x2 = s.x2 + dx; h.z2 = s.z2 + dz; } }
  for (const s of snap.objects) { const o = snap.maps.objects.get(s.id); if (o) { o.x = s.x + dx; o.z = s.z + dz; } }
}
function exitShiftAll(silent = true) {
  if (!shiftAllMode) return;
  shiftAllMode = false; shiftAllDrag = null;
  document.body.classList.remove('shift-all'); document.body.classList.remove('shift-drag');
  const b = $('btnShiftAll'); if (b) b.classList.remove('active');
  controls.enabled = !isDrawTool();
  const sp = $('statusPill'); if (sp) sp.textContent = 'Выбор';
  if (!silent) showToast('Сдвиг плана выключен');
}
function toggleShiftAllMode() {
  if (readOnly) return;
  if (shiftAllMode) { exitShiftAll(false); return; }
  if (state.truck && activeLevel === 0) { showToast('Сдвиг всей постройки недоступен, когда загружен кузов: кузов стоит на месте, а постройка уедет от него', 'warn'); return; }
  if (tool !== 'select') setTool('select');
  if (selectedId || selectedWallId || selectedFloorKey || selectedOpeningId) clearSelection();
  shiftAllMode = true;
  document.body.classList.add('shift-all');
  const b = $('btnShiftAll'); if (b) b.classList.add('active');
  const sp = $('statusPill'); if (sp) sp.textContent = 'Сдвиг всей постройки: тяните мышь по плану · Esc — выход';
  showToast('Сдвиг всей постройки: зажмите ЛКМ и тяните по плану. Esc — выход');
}

function setTool(next) {
  if (shiftAllMode) exitShiftAll(true);
  if (next === 'catalog') { openCatalog(); return; }
  if (CARGO_MODE && !CARGO_ALLOWED_TOOLS.includes(next)) return;
  if (!['select', 'wall', 'floor', 'floorHole', 'place', 'eyedropper', 'hammer', 'opening', 'moveOpening', 'tape', 'led', 'foundation', 'terrace'].includes(next)) return;
  if (readOnly && next !== 'select') return;
  updateOutsideHint(0, 0, true);
  if (next !== tool) clearTapeMeasure();
  if (next !== 'led') { ledMode = null; ledStart = null; clearLedPreview(); }
  tool = next;
  wallStart = null; wallExact = null; clearWallHelpers(); hideWallPanel();
  fndPts = null; clearFndPreview();
  floorDraw = null; clearFloorPreview();
  holeDraw = null; clearHolePreview();
  if (floorHover) { scene.remove(floorHover); floorHover.geometry.dispose(); floorHover.material.dispose(); floorHover = null; }
  clearGhost(); clearOpeningGhost(); clearTerraceGhost();
  if (next !== 'moveOpening') movingOpening = null;
  controls.enabled = !(tool === 'floor' || tool === 'floorHole');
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
function clearOpeningGhost() {
  if (openingGhost) { scene.remove(openingGhost); disposeGroup(openingGhost); openingGhost = null; }
}
function wallHitAtClient(e) {
  updateNdc(e);
  const hits = raycaster.intersectObjects(wallsGroup.children, true);
  let fallback = null;
  for (const h of hits) {
    let o = h.object, wid = null;
    while (o) { if (o.userData && o.userData.wallId) { wid = o.userData.wallId; break; } o = o.parent; }
    const w = wid ? state.walls.find(x => x.id === wid) : null; if (!w) continue;
    const res = { wall: w, point: h.point };
    if (!fallback) fallback = res;
    const dx = w.x2 - w.x1, dz = w.z2 - w.z1, mx = (w.x1 + w.x2) / 2, mz = (w.z1 + w.z2) / 2;
    const sideCam = dx * (camera.position.z - mz) - dz * (camera.position.x - mx);
    const sideCenter = dx * (wallsCenter.z - mz) - dz * (wallsCenter.x - mx);
    const blocking = Math.abs(sideCenter) > 0.01 && sideCam * sideCenter < 0;
    if (!blocking) return res;
  }
  if (fallback) return fallback;
  // если луч попал в проём/мимо тонкой стены — ищем ближайшую стену к точке на полу
  const g = groundHit(e);
  if (g) {
    let best = null, bd = 0.65;
    for (const w of activeWalls()) {
      const dx = w.x2 - w.x1, dz = w.z2 - w.z1, l2 = dx * dx + dz * dz; if (l2 < 0.001) continue;
      const tt = clamp(((g.x - w.x1) * dx + (g.z - w.z1) * dz) / l2, 0, 1);
      const px = w.x1 + dx * tt, pz = w.z1 + dz * tt;
      const d = Math.hypot(g.x - px, g.z - pz);
      if (d < bd) { bd = d; best = { wall: w, point: new THREE.Vector3(px, levelBaseY(activeLevel) + 1.0, pz) }; }
    }
    if (best) return best;
  }
  return null;
}
function wallSideForPoint(wall, px, pz) {
  const dx = wall.x2 - wall.x1, dz = wall.z2 - wall.z1, len = Math.hypot(dx, dz);
  if (len < 0.02) return 0;
  const nx = -dz / len, nz = dx / len;
  const d = (px - (wall.x1 + wall.x2) / 2) * nx + (pz - (wall.z1 + wall.z2) / 2) * nz;
  return Math.abs(d) < 1e-4 ? 0 : (d > 0 ? 1 : -1);
}
function wallSideFromCamera(wall) {
  return wallSideForPoint(wall, camera.position.x, camera.position.z) || 1;
}
function openingRotY(wall, o) {
  const dx = wall.x2 - wall.x1, dz = wall.z2 - wall.z1;
  return Math.atan2(-dz, dx) + ((o && o.type === 'walldecor' && (o.side || 1) < 0) ? Math.PI : 0);
}
function openingPlacement(item, wall, point) {
  const dx = wall.x2 - wall.x1, dz = wall.z2 - wall.z1, len = Math.hypot(dx, dz);
  if (len < 0.1) return null;
  const width = Math.min(item.width || 0.9, Math.max(0.25, len - 0.06));
  let tt = ((point.x - wall.x1) * dx + (point.z - wall.z1) * dz) / (len * len);
  const half = (width / 2 + 0.02) / len;
  tt = half >= 0.5 ? 0.5 : clamp(tt, half, 1 - half);
  return { wall, t: tt, width };
}
function updateOpeningGhost(e) {
  clearOpeningGhost();
  if (tool !== 'opening' || !currentOpening) return;
  const hit = wallHitAtClient(e); if (!hit) return;
  const pl = openingPlacement(currentOpening, hit.wall, hit.point); if (!pl) return;
  const dx = hit.wall.x2 - hit.wall.x1, dz = hit.wall.z2 - hit.wall.z1;
  const g = buildOpening({ ...currentOpening, width: pl.width }, true);
  const side = currentOpening.mount === 'wall' ? (wallSideForPoint(hit.wall, hit.point.x, hit.point.z) || wallSideFromCamera(hit.wall)) : 1;
  g.position.set(hit.wall.x1 + dx * pl.t, levelBaseY(hit.wall.level), hit.wall.z1 + dz * pl.t);
  g.rotation.y = Math.atan2(-dz, dx) + (currentOpening.mount === 'wall' && side < 0 ? Math.PI : 0);
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  openingGhost = g; scene.add(g);
}
function placeOpeningFromEvent(e) {
  if (!currentOpening) return false;
  const hit = wallHitAtClient(e);
  if (!hit) { showToast('Кликните по стене, чтобы установить дверь или окно', 'warn'); return false; }
  const pl = openingPlacement(currentOpening, hit.wall, hit.point); if (!pl) return false;
  const item = currentOpening;
  const side = item.mount === 'wall' ? (wallSideForPoint(hit.wall, hit.point.x, hit.point.z) || wallSideFromCamera(hit.wall)) : 1;
  const o = { id: state.nextId++, level: levelOf(pl.wall), cat: item.cat, type: item.kind, style: item.style, name: item.name, color: item.color, width: pl.width, height: Math.min(item.height || 2.1, wallHeightOf(pl.wall) - (item.sill || 0)), sill: item.sill || 0, wallId: pl.wall.id, t: pl.t };
  o.hinge = 'l'; o.inSign = wallRoomInsideSign(pl.wall) || side; o.opensIn = true; o.open = false;
  if (item.mount === 'wall') o.side = side;
  state.openings.push(o);
  rebuildWalls(); rebuildOpenings(); clearOpeningGhost(); record(); updateStats(); selectOpening(o.id); setTool('select');
  showToast(item.name + ' установлен: ' + o.width.toFixed(2).replace('.', ',') + ' × ' + o.height.toFixed(2).replace('.', ',') + ' м', 'ok');
  return true;
}

function startOpeningMove(id) {
  const o = state.openings.find(x => x.id === id); if (!o) return;
  if (!state.walls.some(w => w.id === o.wallId)) { showToast('Проём не привязан к стене', 'warn'); return; }
  movingOpening = { id, pending: null, origSill: o.sill || 0 };
  setTool('moveOpening');
  controls.enabled = false;
  const ghost = buildOpening({ ...o, color: o.color || '#24262a' }, true);
  ghost.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } });
  const w = state.walls.find(x => x.id === o.wallId);
  if (w) { const dx = w.x2 - w.x1, dz = w.z2 - w.z1; ghost.position.set(w.x1 + dx * (o.t ?? 0.5), levelBaseY(o.level), w.z1 + dz * (o.t ?? 0.5)); ghost.rotation.y = openingRotY(w, o); }
  openingGhost = ghost; scene.add(ghost);
  syncToolButtons();
  $('statusPill').innerHTML = 'Переместить · кликните новое место на стене, Esc — отмена';
  showToast('Перемещение: наведите на стену и кликните в нужном месте');
}
function updateOpeningMoveGhost(e) {
  if (!movingOpening) return;
  const o = state.openings.find(x => x.id === movingOpening.id); if (!o) return;
  const hit = wallPointAtClient(e);
  if (!hit) { if (openingGhost) openingGhost.visible = false; return; }
  if (openingGhost) openingGhost.visible = true;
  const pl = openingPlacement({ width: o.width || 0.9, height: o.height, sill: o.sill }, hit.wall, hit.point); if (!pl) return;
  let ns = o.sill || 0;
  if (o.cat !== 'doors') { const wh = wallHeightOf(hit.wall); const hh = Math.min(o.height || 2.1, wh - 0.06); ns = clamp(hit.point.y - hh / 2, 0.04, Math.max(0.04, wh - hh - 0.03)); }
  const side = o.type === 'walldecor' ? wallSideFromCamera(hit.wall) : 1;
  movingOpening.pending = { wallId: hit.wall.id, t: pl.t, sill: ns, side };
  if (openingGhost) {
    const w = hit.wall, dx = w.x2 - w.x1, dz = w.z2 - w.z1;
    openingGhost.position.set(w.x1 + dx * pl.t, levelBaseY(w.level) + ns - movingOpening.origSill, w.z1 + dz * pl.t);
    openingGhost.rotation.y = Math.atan2(-dz, dx) + (o.type === 'walldecor' && side < 0 ? Math.PI : 0);
  }
  $('statusPill').innerHTML = 'Переместить · кликните, чтобы поставить здесь · Esc — отмена';
}
function finishOpeningMove() {
  if (!movingOpening) return;
  const o = state.openings.find(x => x.id === movingOpening.id); const p = movingOpening.pending;
  if (!o || !p) { showToast('Наведите на стену и кликните в нужном месте', 'warn'); return; }
  o.wallId = p.wallId; o.t = p.t; if (o.cat !== 'doors' && p.sill != null) o.sill = p.sill; if (o.type === 'walldecor' && p.side) o.side = p.side;
  clearOpeningGhost(); movingOpening = null;
  rebuildWalls(); rebuildOpenings(); record(); updateStats();
  setTool('select'); selectOpening(o.id); updateInspector();
  showToast((o.name || 'Проём') + ' перемещён');
}
$('insOpeningMove').addEventListener('click', () => { if (selectedOpeningId) startOpeningMove(selectedOpeningId); });
$('insOpeningFlip').addEventListener('click', () => {
  const o = state.openings.find(x => x.id === selectedOpeningId);
  if (!o || o.type !== 'walldecor') return;
  o.side = -(o.side || 1);
  rebuildOpenings(); updateSelectionVisual(); updateInspector(); record();
  showToast('Декор перенесён на другую сторону стены');
});
$('insOpenIn').addEventListener('click', () => setOpeningSwing(true));
$('insOpenOut').addEventListener('click', () => setOpeningSwing(false));
$('insHingeL').addEventListener('click', () => setOpeningHinge('l'));
$('insHingeR').addEventListener('click', () => setOpeningHinge('r'));
$('insOpenToggle').addEventListener('click', () => { if (selectedOpeningId) toggleOpeningOpen(selectedOpeningId); });

/* ---------- selection / inspector ---------- */
function clearSelection() {
  selectedId = null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = null; selectedFoundationId = null; selectedTerraceId = null;
  updateSelectionVisual(); updateInspector(); syncInspectorButtons();
}
function selectObject(id) {
  selectedId = id || null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = null; selectedFoundationId = null; selectedTerraceId = null;
  updateSelectionVisual(); updateInspector(); syncInspectorButtons();
}
function selectWall(id) {
  selectedId = null; selectedWallId = id || null; selectedFloorKey = null; selectedOpeningId = null; selectedFoundationId = null; selectedTerraceId = null;
  updateSelectionVisual(); updateInspector(); syncInspectorButtons();
}
function selectFloor(key) {
  selectedId = null; selectedWallId = null; selectedFloorKey = key || null; selectedOpeningId = null; selectedFoundationId = null; selectedTerraceId = null;
  updateSelectionVisual(); updateInspector(); syncInspectorButtons();
}
function selectOpening(id) {
  selectedId = null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = id || null; selectedFoundationId = null; selectedTerraceId = null;
  updateSelectionVisual(); updateInspector(); syncInspectorButtons();
}
function selectFoundation(id) {
  selectedId = null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = null; selectedFoundationId = id || null; selectedTerraceId = null;
  updateSelectionVisual(); updateInspector(); syncInspectorButtons();
}
function selectTerrace(id) {
  selectedId = null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = null; selectedFoundationId = null; selectedTerraceId = id || null;
  updateSelectionVisual(); updateInspector(); syncInspectorButtons();
}
function applyTerraceDims() {
  if (inspectorSync) return;
  const t = (state.terraces || []).find(x => x.id === selectedTerraceId); if (!t) return;
  const rd = (mId, cId) => (Number(String($(mId).value).replace(',', '.')) || 0) + (Number(String($(cId).value).replace(',', '.')) || 0) / 100;
  const nW = clamp(rd('insTerrWM', 'insTerrWCm'), 0.8, 20), nD = clamp(rd('insTerrDM', 'insTerrDCm'), 0.8, 12);
  if (Math.abs(nW - t.w) < 0.005 && Math.abs(nD - t.d) < 0.005) { updateInspector(); return; }
  t.w = nW; t.d = nD;
  rebuildTerraces(); updateSelectionVisual(); updateInspector(); record();
  showToast('Терраса: ' + nW.toFixed(2).replace('.', ',') + ' × ' + nD.toFixed(2).replace('.', ',') + ' м', 'ok');
}
function setTerraceStairs(v) {
  const t = (state.terraces || []).find(x => x.id === selectedTerraceId); if (!t) return;
  t.stairs = v; rebuildTerraces(); updateSelectionVisual(); updateInspector(); record();
  showToast('Лестница террасы: ' + ({ front: 'спереди', side: 'сбоку', both: 'с двух сторон', none: 'без лестницы' }[v] || v));
}
function setTerraceMat(m) {
  const t = (state.terraces || []).find(x => x.id === selectedTerraceId); if (!t) return;
  t.mat = m; rebuildTerraces(); updateSelectionVisual(); updateInspector(); record();
  showToast('Материал террасы: ' + ({ wood: 'доска', tile: 'плитка', concrete: 'бетон' }[m] || m));
}
function foundationBBox(f) {
  let x1 = Infinity, x2 = -Infinity, z1 = Infinity, z2 = -Infinity;
  for (const p of (f.pts || [])) { x1 = Math.min(x1, p[0]); x2 = Math.max(x2, p[0]); z1 = Math.min(z1, p[1]); z2 = Math.max(z2, p[1]); }
  if (!isFinite(x1)) return { x1: 0, x2: 0, z1: 0, z2: 0, W: 0, D: 0 };
  return { x1, x2, z1, z2, W: x2 - x1, D: z2 - z1 };
}
function foundationArea(f) {
  const pts = f.pts || []; let s = 0;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; }
  return Math.abs(s) / 2;
}
function applyFoundationDims() {
  if (inspectorSync) return;
  const f = (state.foundations || []).find(x => x.id === selectedFoundationId); if (!f) return;
  const rd = (mId, cId) => (Number(String($(mId).value).replace(',', '.')) || 0) + (Number(String($(cId).value).replace(',', '.')) || 0) / 100;
  const bb = foundationBBox(f);
  if (bb.W < 0.05 || bb.D < 0.05) return;
  const nW = clamp(rd('insFndWM', 'insFndWCm'), 0.5, 45);
  const nD = clamp(rd('insFndDM', 'insFndDCm'), 0.5, 45);
  const cx = (bb.x1 + bb.x2) / 2, cz = (bb.z1 + bb.z2) / 2;
  const kx = nW / bb.W, kz = nD / bb.D;
  const sx = (v) => clamp(cx + (v - cx) * kx, -HALF, HALF);
  const sz = (v) => clamp(cz + (v - cz) * kz, -HALF, HALF);
  f.pts = (f.pts || []).map(p => [sx(p[0]), sz(p[1])]);
  const lv = levelOf(f);
  // вместе с фундаментом тянется всё, что на этом этаже: стены, полы, проёмы (через стены), предметы
  for (const w of state.walls) { if (levelOf(w) !== lv) continue; w.x1 = sx(w.x1); w.z1 = sz(w.z1); w.x2 = sx(w.x2); w.z2 = sz(w.z2); }
  for (const fl of state.floors) { if (levelOf(fl) !== lv) continue; fl.x1 = sx(fl.x1); fl.z1 = sz(fl.z1); fl.x2 = sx(fl.x2); fl.z2 = sz(fl.z2); }
  for (const h of (state.holes || [])) { if (levelOf(h) !== lv) continue; if (h.x1 != null) { h.x1 = sx(h.x1); h.x2 = sx(h.x2); h.z1 = sz(h.z1); h.z2 = sz(h.z2); } }
  for (const o of state.objects) { if (levelOf(o) !== lv) continue; o.x = sx(o.x); o.z = sz(o.z); }
  rebuildAll(); updateInspector(); record();
  showToast('Фундамент: ' + nW.toFixed(2).replace('.', ',') + ' × ' + nD.toFixed(2).replace('.', ',') + ' м · ' + foundationArea(f).toFixed(1).replace('.', ',') + ' м²', 'ok');
}
function applyFoundationHeight() {
  if (inspectorSync) return;
  const f = (state.foundations || []).find(x => x.id === selectedFoundationId); if (!f) return;
  const v = (Number(String($('insFndHM').value).replace(',', '.')) || 0) + (Number(String($('insFndHCm').value).replace(',', '.')) || 0) / 100;
  const nh = clamp(v, 0.05, 5);
  if (Math.abs(nh - (Number(f.h) || 0.5)) < 0.001) { updateInspector(); return; }
  f.h = nh;
  rebuildAll(); updateInspector(); record();
  showToast('Высота фундамента: ' + nh.toFixed(2).replace('.', ',') + ' м — конструкция поднята', 'ok');
}
function ensureWallFinishOptions() {
  const sel = $('insWallFinish'); if (!sel) return;
  if (sel.options.length > 1) return;
  const opts = ['<option value="">Без обоев — цвет стены</option>'];
  CATALOG.filter(x => x.cat === 'walls' && x.finish).forEach(x => opts.push(`<option value="${x.finish}">${x.name}</option>`));
  sel.innerHTML = opts.join('');
}
function syncWallFinishSelect(wall) {
  ensureWallFinishOptions();
  const sel = $('insWallFinish'); if (!sel) return;
  const f = (wall && wall.finish) || '';
  sel.value = Array.from(sel.options).some(o => o.value === f) ? f : '';
  ensureWallFaceOptions();
  for (const id of ['insWallIn', 'insWallOut']) {
    const s = $(id); if (!s) continue;
    const v = (id === 'insWallIn' ? (wall && wall.inFinish) : (wall && wall.outFinish)) || '';
    s.value = Array.from(s.options).some(o => o.value === v) ? v : '';
  }
}
function ensureWallFaceOptions() {
  const paints = [['белая', '#f4f2ee'], ['кремовая', '#e9e2d6'], ['бежевая', '#d9cfc0'], ['песочная', '#c8bfae'], ['светло-серая', '#b7b3aa'], ['серо-голубая', '#9aa7a8'], ['серо-синяя', '#8d97a3'], ['серая', '#7c8794'], ['тёмно-серая', '#5b6269'], ['графит', '#3c3f44'], ['чёрная', '#24262a'], ['тёплая', '#e2c9b0'], ['карамель', '#d3b18b'], ['орех', '#9c7a5b'], ['венге', '#4a3423'], ['шалфей', '#aebfa6'], ['олива', '#7a9172'], ['небо', '#a9bacd'], ['синяя', '#8fa3bc'], ['пудра', '#e3c7c7'], ['роза', '#d3a7a7'], ['бордо', '#8c4a4a'], ['терракота', '#b3302f'], ['горчица', '#d8b765'], ['серебро', '#c3c7cb'], ['бетон', '#8a8d91']];
  for (const [id, def] of [['insWallIn', 'Как у стены (цвет + обои)'], ['insWallOut', 'Как у стены (цвет + обои)']]) {
    const sel = $(id); if (!sel || sel.options.length > 1) continue;
    const opts = [`<option value="">${def}</option>`];
    const cg = document.createElement('optgroup'); cg.label = 'Краска';
    paints.forEach(([nm, col]) => opts.push(`<option value="${col}">Краска · ${nm}</option>`));
    opts.push('<option value="__sep" disabled>— материалы (плитка, кирпич, панели, штукатурка…) —</option>');
    CATALOG.filter(x => x.cat === 'walls' && x.finish).forEach(x => opts.push(`<option value="${x.finish}">${x.group ? x.group.replace(/ · .*/, '') + ' · ' : ''}${x.name}</option>`));
    sel.innerHTML = opts.join('');
  }
}
function updateInspector() {
  const obj = objectById(selectedId);
  const wall = state.walls.find(w => w.id === selectedWallId);
  const floor = selectedFloorKey ? state.floors.find(f => f.id === selectedFloorKey) : null;
  const floorItem = floor ? FLOOR_BY_ID[floor.mat] : null;
  const opening = selectedOpeningId ? state.openings.find(o => o.id === selectedOpeningId) : null;
  const fnd = selectedFoundationId ? (state.foundations || []).find(f => f.id === selectedFoundationId) : null;
  const terr = selectedTerraceId ? (state.terraces || []).find(t => t.id === selectedTerraceId) : null;
  inspectorSync = true;
  const show = (id, v) => { const el = $(id); if (el) el.hidden = !v; };
  show('insRoomBlock', false); show('insWallFinishBlock', false); show('insFndBlock', false); show('insTerrBlock', false);
  if (!obj && !wall && !floor && !opening && !fnd && !terr) {
    $('inspectorEmpty').hidden = false; $('inspectorBody').hidden = true;
    $('inspectorTitle').textContent = 'Объект';
    $('insDelete').textContent = 'Удалить объект'; show('insWallBlock', false); show('insOpeningBlock', false); show('insTransportBlock', false); show('insStorageBlock', false); show('insElevBlock', false); show('insWeightBlock', false); show('insRoofBlock', false);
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
    const itemMeta = OBJECT_BY_KIND[obj.kind] || meta;
    $('insWeightKg').value = Math.round(Number(obj.weight != null ? obj.weight : (itemMeta.weight || 0)));
    const hasStoreDims = !!(itemMeta.baseW && itemMeta.baseL && itemMeta.baseH);
    const hasSize = !!(itemMeta.baseW && itemMeta.baseL && !itemMeta.baseH);
    const hasElev = !!itemMeta.elev;
    show('insPosFields', true); show('insRotBlock', true); show('insScaleBlock', !hasSize && !hasStoreDims); show('insColorBlock', true); show('insWallBlock', false); show('insOpeningBlock', false); const isRoof = itemMeta.cat === 'roofs'; show('insTransportBlock', hasSize); show('insStorageBlock', hasStoreDims); show('insElevBlock', hasElev); show('insWeightBlock', !isRoof); show('insRoofBlock', isRoof);
    const fillMC = (mId, cId, v) => { $(mId).value = Math.floor(v + 1e-6); $(cId).value = Math.min(99, Math.max(0, Math.round((v - Math.floor(v + 1e-6)) * 100))); };
    if (hasElev) {
      const oy = obj.y || 0;
      $('insElevM').value = Math.floor(oy + 1e-6); $('insElevCm').value = Math.min(99, Math.max(0, Math.round((oy - Math.floor(oy + 1e-6)) * 100)));
    }
    if (hasSize) {
      const ow = obj.w || itemMeta.baseW, ol = obj.l || itemMeta.baseL;
      fillMC('insObjWM', 'insObjWCm', ow); fillMC('insObjLM', 'insObjLCm', ol);
    }
    if (hasStoreDims) {
      const sm = obj.scale ?? 1;
      fillMC('insStorWM', 'insStorWCm', obj.w || itemMeta.baseW * sm);
      fillMC('insStorDM', 'insStorDCm', obj.l || itemMeta.baseL * sm);
      fillMC('insStorHM', 'insStorHCm', obj.h || itemMeta.baseH * sm);
    }
    if (isRoof) $('insRoofPitch').value = (Math.round(roofPitchFor(obj) * 10) / 10).toFixed(1);
    const isStruct = itemMeta.cat === 'structure';
    $('insStorWLabel').textContent = (isStruct && obj.kind.startsWith('beam_')) ? 'Длина (пролёт)' : 'Длина';
    $('insStorDLabel').textContent = (isStruct && obj.kind.startsWith('beam_')) ? 'Ширина сечения' : 'Ширина';
    $('insStorHLabel').textContent = isRoof ? 'Высота конька' : (isStruct ? (obj.kind.startsWith('beam_') ? 'Высота балки' : 'Высота до потолка') : 'Высота');
    $('insDelete').textContent = 'Удалить объект';
    $('insNote').textContent = isStruct ? (obj.kind.startsWith('beam_') ? 'Балка крепится под потолком: длина — пролёт, ширина и высота — сечение. Перетаскивайте мышью, колесо или R — поворот.' : 'Колонна стоит от пола до потолка. Длина, ширина и высота настраиваются отдельно; колесо или R — поворот.') : (hasElev && itemMeta.cat === 'decor') ? 'Настольные цветы: при установке на стол сами встают на столешницу; высоту над полом можно задать точно в метрах и сантиметрах.' : (hasElev ? 'Оргтехника: перетащите на стол — предмет сам встанет на столешницу. Высоту над полом можно точно задать в метрах и сантиметрах.' : (hasStoreDims ? (itemMeta.cat === 'warehouse' ? 'Склад: длина, ширина и высота меняются отдельно. Коробки можно ставить друг на друга стрелками ↑/↓.' : 'Мебель: длина, ширина и высота меняются отдельно; предмет прижимается к стенам и не ломается.') : (hasSize ? 'Длина и ширина задаются точно в метрах и сантиметрах — удобно проверить, встанет ли предмет в комнату. Перетаскивайте мышью, колесо — поворот. ↑ / ↓ — поднять или опустить предмет.' : 'Перетаскивайте объект мышью или пальцем свободно. Колесо под предметом — поворот на любой угол, R — на 90°. ↑ / ↓ — поднять или опустить предмет по высоте.')));
    if (isRoof) $('insNote').textContent = 'Крыша стоит сверху стен выбранного этажа. Длина, ширина и высота конька меняются в инспекторе; наклон в градусах пересчитывает высоту конька.';
  } else if (terr) {
    $('inspectorTitle').textContent = 'Терраса';
    const tTop = terraceTopY(terr.level);
    $('insKind').textContent = 'Терраса · ' + terr.w.toFixed(2).replace('.', ',') + ' × ' + terr.d.toFixed(2).replace('.', ',') + ' м · высота пола ' + tTop.toFixed(2).replace('.', ',') + ' м';
    const fillT = (mid, cid, val) => { $(mid).value = Math.floor(val + 1e-6); $(cid).value = Math.min(99, Math.max(0, Math.round((val - Math.floor(val + 1e-6)) * 100))); };
    fillT('insTerrWM', 'insTerrWCm', terr.w); fillT('insTerrDM', 'insTerrDCm', terr.d);
    const st = terr.stairs || 'front';
    $('insTerrStF').classList.toggle('active', st === 'front');
    $('insTerrStS').classList.toggle('active', st === 'side');
    $('insTerrStB').classList.toggle('active', st === 'both');
    $('insTerrMatW').classList.toggle('active', (terr.mat || 'wood') === 'wood');
    $('insTerrMatT').classList.toggle('active', terr.mat === 'tile');
    $('insTerrMatC').classList.toggle('active', terr.mat === 'concrete');
    show('insPosFields', false); show('insRotBlock', false); show('insScaleBlock', false); show('insColorBlock', false); show('insWallBlock', false); show('insOpeningBlock', false); show('insTransportBlock', false); show('insStorageBlock', false); show('insElevBlock', false); show('insWeightBlock', false); show('insRoofBlock', false); show('insTerrBlock', true);
    $('insDelete').textContent = 'Удалить террасу';
    $('insNote').textContent = 'Терраса: тяните её мышью, чтобы переместить. Ширина и глубина меняются здесь; высота пола сама равна верху фундамента (или 0,4 м без него).';
  } else if (fnd) {
    $('inspectorTitle').textContent = 'Фундамент';
    const fbb = foundationBBox(fnd);
    const fillF = (mid, cid, val) => { $(mid).value = Math.floor(val + 1e-6); $(cid).value = Math.min(99, Math.max(0, Math.round((val - Math.floor(val + 1e-6)) * 100))); };
    fillF('insFndWM', 'insFndWCm', fbb.W); fillF('insFndDM', 'insFndDCm', fbb.D);
    $('insKind').textContent = 'Плита фундамента · ' + fbb.W.toFixed(2).replace('.', ',') + ' × ' + fbb.D.toFixed(2).replace('.', ',') + ' м · ' + foundationArea(fnd).toFixed(1).replace('.', ',') + ' м²';
    const fh = Math.max(0.05, Number(fnd.h) || 0.5);
    $('insFndHM').value = Math.floor(fh + 1e-6); $('insFndHCm').value = Math.min(99, Math.max(0, Math.round((fh - Math.floor(fh + 1e-6)) * 100)));
    show('insPosFields', false); show('insRotBlock', false); show('insScaleBlock', false); show('insColorBlock', false); show('insWallBlock', false); show('insOpeningBlock', false); show('insTransportBlock', false); show('insStorageBlock', false); show('insElevBlock', false); show('insWeightBlock', false); show('insRoofBlock', false); show('insFndBlock', true);
    $('insDelete').textContent = 'Удалить фундамент';
    $('insNote').textContent = 'Длина и ширина растягивают фундамент вместе со всем, что на нём стоит (стены, пол, проёмы, предметы). Высота поднимает всю конструкцию. Площадь фундамента — в заголовке.';
  } else if (wall) {
    const wItem = wall.finish ? CATALOG.find(x => x.cat === 'walls' && (x.id === wall.finish || x.finish === wall.finish)) : CATALOG.find(x => x.cat === 'walls' && x.color === wall.color && !x.finish);
    const ri = roomInfoForWall(wall);
    $('insColor').value = wall.color || '#eee9df'; $('insColorText').textContent = String(wall.color || '#eee9df').toUpperCase();
    if (ri) {
      $('inspectorTitle').textContent = 'Комната';
      $('insKind').textContent = (wall.roomName || 'Готовая комната') + ' · ' + ri.W.toFixed(2).replace('.', ',') + ' × ' + ri.D.toFixed(2).replace('.', ',') + ' × ' + ri.H.toFixed(2).replace('.', ',') + ' м';
      const fillR = (mid, cid, val) => { $(mid).value = Math.floor(val + 1e-6); $(cid).value = Math.min(99, Math.max(0, Math.round((val - Math.floor(val + 1e-6)) * 100))); };
      fillR('insRoomWM', 'insRoomWCm', ri.W);
      fillR('insRoomDM', 'insRoomDCm', ri.D);
      fillR('insRoomHM', 'insRoomHCm', ri.H);
      show('insPosFields', false); show('insRotBlock', false); show('insScaleBlock', false); show('insColorBlock', true); show('insWallBlock', false); show('insRoomBlock', true); show('insWallFinishBlock', true); syncWallFinishSelect(wall); show('insOpeningBlock', false); show('insTransportBlock', false); show('insStorageBlock', false); show('insElevBlock', false); show('insWeightBlock', false); show('insRoofBlock', false);
      $('insDelete').textContent = 'Удалить стену';
      $('insNote').textContent = 'Длина, ширина и высота меняют всю комнату целиком: смежные стены, углы, пол, проёмы и расстановка подстраиваются автоматически, соединения не разрываются.';
    } else {
      const { len, angle } = wallLengthAngle(wall);
      $('inspectorTitle').textContent = 'Стена';
      $('insKind').textContent = 'Стена' + (wItem ? ' · ' + wItem.name : '');
      $('insWallM').value = Math.floor(len + 1e-6);
      $('insWallCm').value = Math.min(99, Math.max(0, Math.round((len - Math.floor(len + 1e-6)) * 100)));
      $('insWallAngle').value = Math.round(angle * 10) / 10;
      const whv = wallHeightOf(wall);
      $('insWallHM').value = Math.floor(whv + 1e-6);
      $('insWallHCm').value = Math.min(99, Math.max(0, Math.round((whv - Math.floor(whv + 1e-6)) * 100)));
      show('insPosFields', false); show('insRotBlock', false); show('insScaleBlock', false); show('insColorBlock', true); show('insWallBlock', true); show('insRoomBlock', false); show('insWallFinishBlock', true); syncWallFinishSelect(wall); show('insOpeningBlock', false); show('insTransportBlock', false); show('insStorageBlock', false); show('insElevBlock', false); show('insWeightBlock', false); show('insRoofBlock', false);
      $('insDelete').textContent = 'Удалить стену';
      $('insNote').textContent = 'Длина, угол и высота стены задаются точно в метрах и сантиметрах — можно проверить масштаб 1:1.';
    }
  } else if (opening) {
    const isDoor = opening.type === 'door';
    const isWallDec = opening.type === 'walldecor';
    const isSconce = opening.cat === 'light' && opening.type === 'walldecor';
    $('inspectorTitle').textContent = isSconce ? 'Светильник на стене' : (isWallDec ? 'Декор на стене' : (isDoor ? 'Дверь' : 'Окно'));
    $('insKind').textContent = opening.name || (isSconce ? 'Светильник на стене' : (isWallDec ? 'Декор на стене' : (isDoor ? 'Дверь' : 'Окно')));
    $('insOpeningWM').value = Math.floor(opening.width + 1e-6); $('insOpeningWCm').value = Math.min(99, Math.max(0, Math.round((opening.width - Math.floor(opening.width + 1e-6)) * 100)));
    $('insOpeningHM').value = Math.floor(opening.height + 1e-6); $('insOpeningHCm').value = Math.min(99, Math.max(0, Math.round((opening.height - Math.floor(opening.height + 1e-6)) * 100)));
    $('insColor').value = opening.color || '#2b2d31'; $('insColorText').textContent = String(opening.color || '#2b2d31').toUpperCase();
    show('insPosFields', false); show('insRotBlock', false); show('insScaleBlock', false); show('insColorBlock', true); show('insWallBlock', false); show('insOpeningBlock', true); show('insTransportBlock', false); show('insStorageBlock', false); show('insElevBlock', false); show('insWeightBlock', false); show('insRoofBlock', false);
    $('insOpeningFlip').hidden = !isWallDec;
    const opType = openingOperable(opening);
    show('insOpenSwingBlock', opType === 'swing');
    show('insOpenHingeBlock', opType === 'swing');
    show('insOpenToggle', !!opType);
    if (opType) {
      const openIn = opening.opensIn !== false;
      $('insOpenIn').classList.toggle('active', openIn);
      $('insOpenOut').classList.toggle('active', !openIn);
      $('insHingeL').classList.toggle('active', opening.hinge !== 'r');
      $('insHingeR').classList.toggle('active', opening.hinge === 'r');
      $('insOpenToggle').textContent = opening.open ? (isDoor ? 'Закрыть дверь' : 'Закрыть окно') : (isDoor ? 'Открыть дверь' : 'Открыть окно');
    }
    $('insDelete').textContent = isSconce ? 'Удалить светильник' : (isWallDec ? 'Удалить декор' : (isDoor ? 'Удалить дверь' : 'Удалить окно'));
    $('insNote').textContent = isSconce ? 'Настенный светильник: перетаскивается по стене, цвет свечения меняется здесь.' : (isWallDec ? 'Настенный декор перетаскивается мышью свободно по всей плоскости стены: и вдоль, и вверх-вниз. Ширина, высота и цвет меняются здесь.' : 'Ширина и высота проёма задаются точно в метрах и сантиметрах. Окно можно двигать по стене и вдоль, и вверх-вниз; дверь — вдоль стены или на другую стену.');
  } else {
    const w = Math.abs(floor.x2 - floor.x1), d = Math.abs(floor.z2 - floor.z1);
    $('inspectorTitle').textContent = 'Пол';
    $('insKind').textContent = floorItem ? `Пол · ${floorItem.name} · ${w.toFixed(2).replace('.', ',')}×${d.toFixed(2).replace('.', ',')} м` : 'Пол';
    show('insPosFields', false); show('insRotBlock', false); show('insScaleBlock', false); show('insColorBlock', false); show('insWallBlock', false); show('insOpeningBlock', false); show('insTransportBlock', false); show('insStorageBlock', false); show('insElevBlock', false); show('insWeightBlock', false); show('insRoofBlock', false);
    $('insDelete').textContent = 'Удалить пол';
    $('insNote').textContent = 'Пол — свободная прямоугольная зона без привязки к клеткам. Размер и материал указаны в типе.';
  }
  inspectorSync = false;
}
function updateInspectorObject(mutator, rec = true) {
  const obj = objectById(selectedId); if (!obj) return false;
  const prevX = obj.x, prevZ = obj.z;
  mutator(obj);
  // защита от «поломанных» значений после правок размеров/масштаба
  obj.x = isFinite(Number(obj.x)) ? Number(obj.x) : prevX;
  obj.z = isFinite(Number(obj.z)) ? Number(obj.z) : prevZ;
  obj.rot = ((isFinite(Number(obj.rot)) ? Number(obj.rot) : 0) % 360 + 360) % 360;
  obj.scale = clamp(safePosNum(obj.scale, 1), 0.2, 4);
  if (obj.w != null) obj.w = clamp(safePosNum(obj.w, 0.3), 0.05, 30);
  if (obj.l != null) obj.l = clamp(safePosNum(obj.l, 0.3), 0.05, 30);
  const isRoofObj = isRoofKind(obj.kind);
  if (obj.h != null) obj.h = clamp(safePosNum(obj.h, 1), 0.03, isRoofObj ? 12 : WALL_H);
  if (cargoModeActive()) {
    if (clampObjectToCargo(obj)) updateInspector();
  } else {
    const cp = clampToRoom(obj.x, obj.z, obj, { x: prevX, z: prevZ });
    if (cp.x !== obj.x || cp.z !== obj.z) { obj.x = cp.x; obj.z = cp.z; updateInspector(); }
  }
  if (isRoofObj) {
    rebuildObjects();
  } else {
    const g = objectsGroup.children.find(c => c.userData.itemId === obj.id);
    if (g) {
      g.position.set(obj.x, objectBaseY(obj), obj.z);
      g.rotation.y = deg(obj.rot || 0);
      const sc = objectScaleFor(obj); g.scale.set(safePosNum(sc.x, 1), safePosNum(sc.y, 1), safePosNum(sc.z, 1));
    }
  }
  updateOutsideHint(obj.x, obj.z);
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
  const cp = cargoModeActive() ? { x: v, z: obj.z } : clampToRoom(v, obj.z, obj);
  updateInspectorObject(o => { o.x = cp.x; }); updateInspector();
});
$('insZ').addEventListener('change', () => {
  if (inspectorSync) return;
  const obj = objectById(selectedId); if (!obj) return;
  let v = Number(String($('insZ').value).replace(',', '.'));
  if (!isFinite(v)) { updateInspector(); return; }
  v = clamp(v, -HALF + 0.25, HALF - 0.25);
  const cp = cargoModeActive() ? { x: obj.x, z: v } : clampToRoom(obj.x, v, obj);
  updateInspectorObject(o => { o.z = cp.z; }); updateInspector();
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
  const hm = Number(String($('insWallHM').value).replace(',', '.')) || 0;
  const hc = Number(String($('insWallHCm').value).replace(',', '.')) || 0;
  const len = m + cm / 100;
  if (!(len > 0.05)) { updateInspector(); return; }
  const a = deg(ang);
  const nx = clamp(wall.x1 + Math.cos(a) * len, -HALF, HALF);
  const nz = clamp(wall.z1 + Math.sin(a) * len, -HALF, HALF);
  if (Math.hypot(nx - wall.x1, nz - wall.z1) < 0.05) { updateInspector(); return; }
  const oldX2 = wall.x2, oldZ2 = wall.z2;
  wall.x2 = nx; wall.z2 = nz;
  // тянем за собой концы соседних стен, пристыкованных к этому углу (<= 3 см) — соединение не рвётся
  for (const w2 of state.walls) {
    if (w2.id === wall.id || levelOf(w2) !== levelOf(wall)) continue;
    if (Math.hypot(w2.x1 - oldX2, w2.z1 - oldZ2) < 0.03) { w2.x1 = nx; w2.z1 = nz; }
    if (Math.hypot(w2.x2 - oldX2, w2.z2 - oldZ2) < 0.03) { w2.x2 = nx; w2.z2 = nz; }
  }
  const nh = clamp(hm + hc / 100, 0.15, 8);
  const oldH = wallHeightOf(wall);
  wall.h = nh;
  if (Math.abs(nh - oldH) > 0.001) {
    for (const o of state.openings) {
      if (o.wallId !== wall.id) continue;
      if (o.height != null) o.height = Math.min(o.height, Math.max(0.4, nh - (o.sill || 0) - 0.06));
      if (o.type === 'window' || (o.cat === 'windows' && o.type !== 'walldecor')) {
        o.sill = clamp(Number(o.sill) || 0, 0.04, Math.max(0.04, nh - (o.height || 1.4) - 0.04));
      }
    }
  }
  rebuildWalls(); rebuildOpenings(); updateSelectionVisual(); updateStats(); updateInspector(); record();
  showToast('Размер стены изменён');
}
$('insWallM').addEventListener('change', () => { if (!inspectorSync) $('insWallCm').value = 0; applyInspectorWallDims(); });
function applyInspectorRoomDims() {
  if (inspectorSync) return;
  const wall = state.walls.find(w => w.id === selectedWallId); if (!wall || !wall.roomId) return;
  const ri = roomInfoForWall(wall); if (!ri) return;
  const read = (mid, cid) => (Number(String($(mid).value).replace(',', '.')) || 0) + (Number(String($(cid).value).replace(',', '.')) || 0) / 100;
  const newW = clamp(read('insRoomWM', 'insRoomWCm'), 1.2, 45);
  const newD = clamp(read('insRoomDM', 'insRoomDCm'), 1.2, 45);
  const newH = clamp(read('insRoomHM', 'insRoomHCm'), 1.8, 5);
  const oldW = ri.W, oldD = ri.D;
  if (Math.abs(newW - oldW) < 0.002 && Math.abs(newD - oldD) < 0.002 && Math.abs(newH - ri.H) < 0.002) return;
  let cx = (ri.x1 + ri.x2) / 2, cz = (ri.z1 + ri.z2) / 2;
  cx = clamp(cx, -HALF + newW / 2 + 0.15, HALF - newW / 2 - 0.15);
  cz = clamp(cz, -HALF + newD / 2 + 0.15, HALF - newD / 2 - 0.15);
  const nx1 = cx - newW / 2, nx2 = cx + newW / 2, nz1 = cz - newD / 2, nz2 = cz + newD / 2;
  const rid = wall.roomId;
  ri.walls.forEach(w => {
    const side = w.roomSide || (Math.abs(w.z1 - w.z2) < 1e-4 ? (w.z1 < cz ? 'n' : 's') : (w.x1 < cx ? 'w' : 'e'));
    if (side === 'n') { w.x1 = nx1; w.z1 = nz1; w.x2 = nx2; w.z2 = nz1; }
    else if (side === 's') { w.x1 = nx1; w.z1 = nz2; w.x2 = nx2; w.z2 = nz2; }
    else if (side === 'w') { w.x1 = nx1; w.z1 = nz1; w.x2 = nx1; w.z2 = nz2; }
    else { w.x1 = nx2; w.z1 = nz1; w.x2 = nx2; w.z2 = nz2; }
    w.roomSide = side;
    w.h = newH;
  });
  for (const f of state.floors) {
    if (f.roomId !== rid) continue;
    f.x1 = nx1; f.z1 = nz1; f.x2 = nx2; f.z2 = nz2;
  }
  for (const o of state.objects) {
    if (o.roomId !== rid) continue;
    const nx = nx1 + (o.x - ri.x1) / oldW * newW;
    const nz = nz1 + (o.z - ri.z1) / oldD * newD;
    o.x = clamp(nx, nx1 + 0.16, nx2 - 0.16);
    o.z = clamp(nz, nz1 + 0.16, nz2 - 0.16);
  }
  const wallIds = new Set(ri.walls.map(w => w.id));
  for (const o of state.openings) {
    if (!wallIds.has(o.wallId)) continue;
    if (o.height != null) o.height = Math.min(o.height, Math.max(0.4, newH - (o.sill || 0) - 0.06));
    if (o.type === 'window' || (o.cat === 'windows' && o.type !== 'walldecor')) {
      o.sill = clamp(Number(o.sill) || 0, 0.04, Math.max(0.04, newH - (o.height || 1.4) - 0.04));
    }
  }
  rebuildWalls(); rebuildOpenings(); rebuildFloors(); rebuildObjects(); updateSelectionVisual(); updateStats(); updateInspector(); record();
  showToast('Комната: ' + newW.toFixed(2).replace('.', ',') + ' × ' + newD.toFixed(2).replace('.', ',') + ' × ' + newH.toFixed(2).replace('.', ',') + ' м');
}
$('insRoomWM').addEventListener('change', () => { if (!inspectorSync) $('insRoomWCm').value = 0; applyInspectorRoomDims(); });
$('insRoomWCm').addEventListener('change', applyInspectorRoomDims);
$('insRoomDM').addEventListener('change', () => { if (!inspectorSync) $('insRoomDCm').value = 0; applyInspectorRoomDims(); });
$('insRoomDCm').addEventListener('change', applyInspectorRoomDims);
$('insRoomHM').addEventListener('change', () => { if (!inspectorSync) $('insRoomHCm').value = 0; applyInspectorRoomDims(); });
$('insRoomHCm').addEventListener('change', applyInspectorRoomDims);

$('insWallCm').addEventListener('change', applyInspectorWallDims);
$('insWallAngle').addEventListener('change', applyInspectorWallDims);

$('insWallFinish').addEventListener('change', () => {
  if (inspectorSync) return;
  const wall = state.walls.find(w => w.id === selectedWallId); if (!wall) return;
  const val = $('insWallFinish').value || null;
  wall.finish = val;
  const item = val ? CATALOG.find(x => x.cat === 'walls' && x.finish === val) : null;
  if (item) wall.color = item.color;
  rebuildWalls(); rebuildOpenings(); updateSelectionVisual(); updateInspector(); record();
  showToast(item ? ('Обои: ' + item.name) : 'Обои сняты — цвет стены');
});
[['insWallIn', 'inFinish', 'внутренняя'], ['insWallOut', 'outFinish', 'наружная']].forEach(([id, field, label]) => {
  const el = $(id); if (!el) return;
  el.addEventListener('change', () => {
    if (inspectorSync) return;
    const wall = state.walls.find(w => w.id === selectedWallId); if (!wall) return;
    const val = el.value || null;
    if (val === '__sep') { el.value = ''; return; }
    wall[field] = val;
    rebuildWalls(); rebuildOpenings(); updateSelectionVisual(); updateInspector(); record();
    const item = val && val[0] !== '#' ? CATALOG.find(x => x.cat === 'walls' && x.finish === val) : null;
    const paint = val && val[0] === '#' ? val : null;
    showToast('Фасад, ' + label + ' сторона: ' + (item ? item.name : paint ? 'краска ' + paint : 'как у стены'), 'ok');
  });
});
[['wallApplyFinish', 'finish', 'Цвет и обои'], ['wallApplyIn', 'inFinish', 'Внутренняя отделка'], ['wallApplyOut', 'outFinish', 'Наружная отделка']].forEach(([id, field, label]) => {
  const btn = $(id); if (!btn) return;
  btn.addEventListener('click', () => {
    const wall = state.walls.find(w => w.id === selectedWallId); if (!wall) return;
    const lvl = levelOf(wall);
    let n = 0;
    for (const w of state.walls) {
      if (w.id === wall.id || levelOf(w) !== lvl) continue;
      if (field === 'finish') { w.finish = wall.finish || null; w.color = wall.color; }
      else w[field] = wall[field] || null;
      n++;
    }
    rebuildWalls(); rebuildOpenings(); updateSelectionVisual(); updateInspector(); record();
    showToast(label + ' применена ко всем стенам этого этажа' + (n ? ' (+' + n + ')' : ''), 'ok');
  });
});
$('insWallHM').addEventListener('change', () => { if (!inspectorSync) $('insWallHCm').value = 0; applyInspectorWallDims(); });
$('insWallHCm').addEventListener('change', applyInspectorWallDims);
if ($('insFndHM')) $('insFndHM').addEventListener('change', applyFoundationHeight);
if ($('insFndHCm')) $('insFndHCm').addEventListener('change', applyFoundationHeight);
if ($('insFndWM')) $('insFndWM').addEventListener('change', () => { if (!inspectorSync) $('insFndWCm').value = 0; applyFoundationDims(); });
if ($('insFndWCm')) $('insFndWCm').addEventListener('change', applyFoundationDims);
if ($('insFndDM')) $('insFndDM').addEventListener('change', () => { if (!inspectorSync) $('insFndDCm').value = 0; applyFoundationDims(); });
if ($('insFndDCm')) $('insFndDCm').addEventListener('change', applyFoundationDims);
if ($('insTerrWM')) $('insTerrWM').addEventListener('change', () => { if (!inspectorSync) $('insTerrWCm').value = 0; applyTerraceDims(); });
if ($('insTerrWCm')) $('insTerrWCm').addEventListener('change', applyTerraceDims);
if ($('insTerrDM')) $('insTerrDM').addEventListener('change', () => { if (!inspectorSync) $('insTerrDCm').value = 0; applyTerraceDims(); });
if ($('insTerrDCm')) $('insTerrDCm').addEventListener('change', applyTerraceDims);
if ($('insTerrStF')) $('insTerrStF').addEventListener('click', () => setTerraceStairs('front'));
if ($('insTerrStS')) $('insTerrStS').addEventListener('click', () => setTerraceStairs('side'));
if ($('insTerrStB')) $('insTerrStB').addEventListener('click', () => setTerraceStairs('both'));
if ($('insTerrMatW')) $('insTerrMatW').addEventListener('click', () => setTerraceMat('wood'));
if ($('insTerrMatT')) $('insTerrMatT').addEventListener('click', () => setTerraceMat('tile'));
if ($('insTerrMatC')) $('insTerrMatC').addEventListener('click', () => setTerraceMat('concrete'));
$('insColor').addEventListener('input', () => {
  if (inspectorSync) return;
  const color = $('insColor').value;
  const obj = objectById(selectedId);
  if (obj) { obj.color = color; $('insColorText').textContent = color.toUpperCase(); rebuildObjects(); }
  else if (selectedWallId) {
    const wall = state.walls.find(w => w.id === selectedWallId);
    if (wall) { wall.color = color; wall.finish = null; $('insColorText').textContent = color.toUpperCase(); rebuildWalls(); updateSelectionVisual(); }
  } else if (selectedOpeningId) {
    const o = state.openings.find(x => x.id === selectedOpeningId);
    if (o) { o.color = color; $('insColorText').textContent = color.toUpperCase(); rebuildOpenings(); updateSelectionVisual(); }
  }
});
$('insColor').addEventListener('change', () => { if (!inspectorSync) { record(); showToast('Цвет изменён'); } });
function applyOpeningDims() {
  if (inspectorSync) return;
  const o = state.openings.find(x => x.id === selectedOpeningId); if (!o) return;
  const wm = Number(String($('insOpeningWM').value).replace(',', '.')) || 0;
  const wc = Number(String($('insOpeningWCm').value).replace(',', '.')) || 0;
  const hm = Number(String($('insOpeningHM').value).replace(',', '.')) || 0;
  const hc = Number(String($('insOpeningHCm').value).replace(',', '.')) || 0;
  const w = state.walls.find(x => x.id === o.wallId);
  const len = w ? Math.hypot(w.x2 - w.x1, w.z2 - w.z1) : 10;
  const nw = clamp(wm + wc / 100, 0.3, Math.max(0.3, len - 0.06));
  const nh = clamp(hm + hc / 100, 0.4, Math.max(0.4, wallHeightOf(w) - (o.sill || 0)));
  o.width = nw; o.height = nh;
  rebuildWalls(); rebuildOpenings(); updateSelectionVisual(); updateStats(); updateInspector(); record();
  showToast('Размер проёма изменён');
}
$('insOpeningWM').addEventListener('change', () => { if (!inspectorSync) $('insOpeningWCm').value = 0; applyOpeningDims(); });
$('insOpeningWCm').addEventListener('change', applyOpeningDims);
$('insOpeningHM').addEventListener('change', () => { if (!inspectorSync) $('insOpeningHCm').value = 0; applyOpeningDims(); });
$('insOpeningHCm').addEventListener('change', applyOpeningDims);
function applyObjectHeight() {
  if (inspectorSync) return;
  const obj = objectById(selectedId); if (!obj) return;
  const m = Number(String($('insElevM').value).replace(',', '.')) || 0;
  const cm = Number(String($('insElevCm').value).replace(',', '.')) || 0;
  obj.y = clamp(m + cm / 100, 0, WALL_H - 0.08);
  updateInspectorObject(o => {}, true); updateInspector();
  showToast('Высота: ' + (obj.y).toFixed(2).replace('.', ',') + ' м');
}
$('insElevM').addEventListener('change', () => { if (!inspectorSync) $('insElevCm').value = 0; applyObjectHeight(); });
$('insElevCm').addEventListener('change', applyObjectHeight);
function applyObjectSize() {
  if (inspectorSync) return;
  const obj = objectById(selectedId); if (!obj) return;
  const wm = Number(String($('insObjWM').value).replace(',', '.')) || 0;
  const wc = Number(String($('insObjWCm').value).replace(',', '.')) || 0;
  const lm = Number(String($('insObjLM').value).replace(',', '.')) || 0;
  const lc = Number(String($('insObjLCm').value).replace(',', '.')) || 0;
  obj.w = clamp(wm + wc / 100, 0.3, 15);
  obj.l = clamp(lm + lc / 100, 0.3, 20);
  const cp = clampToRoom(obj.x, obj.z, obj); obj.x = cp.x; obj.z = cp.z;
  updateInspectorObject(o => {}, true); updateInspector();
  showToast('Размеры: длина ' + obj.l.toFixed(2).replace('.', ',') + ' × ширина ' + obj.w.toFixed(2).replace('.', ',') + ' м');
}
$('insObjWM').addEventListener('change', () => { if (!inspectorSync) $('insObjWCm').value = 0; applyObjectSize(); });
$('insObjWCm').addEventListener('change', applyObjectSize);
$('insObjLM').addEventListener('change', () => { if (!inspectorSync) $('insObjLCm').value = 0; applyObjectSize(); });
$('insObjLCm').addEventListener('change', applyObjectSize);
function applyStorageSize() {
  if (inspectorSync) return;
  const obj = objectById(selectedId); if (!obj) return;
  const meta = OBJECT_BY_KIND[obj.kind] || {};
  if (!meta.baseH) return;
  const readM = (mId, cId) => (Number(String($(mId).value).replace(',', '.')) || 0) + (Number(String($(cId).value).replace(',', '.')) || 0) / 100;
  const isRoof = meta.cat === 'roofs';
  const nw = clamp(readM('insStorWM', 'insStorWCm'), isRoof ? 1 : 0.2, isRoof ? 40 : 15);
  const nd = clamp(readM('insStorDM', 'insStorDCm'), isRoof ? 1 : 0.08, isRoof ? 40 : 5);
  const nh = clamp(readM('insStorHM', 'insStorHCm'), isRoof ? 0.03 : 0.1, isRoof ? 12 : WALL_H);
  obj.w = nw; obj.l = nd; obj.h = nh;
  const cp = clampToRoom(obj.x, obj.z, obj); obj.x = cp.x; obj.z = cp.z;
  updateInspectorObject(o => {}, true); updateInspector();
  showToast('Размеры: длина ' + nw.toFixed(2).replace('.', ',') + ' × ширина ' + nd.toFixed(2).replace('.', ',') + ' × высота ' + nh.toFixed(2).replace('.', ',') + ' м');
}
[['insStorWM','insStorWCm'],['insStorDM','insStorDCm'],['insStorHM','insStorHCm']].forEach(([mId, cId]) => {
  $(mId).addEventListener('change', () => { if (!inspectorSync) $(cId).value = 0; applyStorageSize(); });
  $(cId).addEventListener('change', applyStorageSize);
});
$('insRoofPitch').addEventListener('change', () => {
  if (inspectorSync) return;
  const obj = objectById(selectedId); if (!obj || !isRoofKind(obj.kind)) return;
  const p = Number(String($('insRoofPitch').value).replace(',', '.'));
  if (!isFinite(p)) { updateInspector(); return; }
  const pp = clamp(p, 0, 60);
  const m = OBJECT_BY_KIND[obj.kind] || {};
  const W = Number(obj.w) || m.baseW || 6;
  const nh = clamp(roofSpanFactor(W, obj.kind) * Math.tan(pp * Math.PI / 180), 0.03, 12);
  updateInspectorObject(o => { o.h = nh; o.pitch = pp; }, true); updateInspector();
  showToast('Наклон крыши: ' + fmtRu(pp, 1) + '° · высота конька ' + fmtRu(nh, 2) + ' м');
});
$('insWeightKg').addEventListener('change', () => {
  if (inspectorSync) return;
  const obj = objectById(selectedId); if (!obj) return;
  const v = Number(String($('insWeightKg').value).replace(',', '.'));
  if (!isFinite(v)) return;
  obj.weight = clamp(v, 0, 50000);
  updateInspectorObject(() => {}, true); updateInspector();
  const _spec = currentTruckSpec();
  const _load = (state.truck && _spec) ? computeTruckLoad(_spec) : null;
  if (_load && _load.overweight) showToast(`Перегруз: вес груза ${fmtKg(_load.usedWeight)} при лимите ${fmtKg(_load.payloadKg)}`, 'error');
  else showToast('Вес: ' + (obj.weight >= 1000 ? (obj.weight / 1000).toFixed(2).replace('.', ',') + ' т' : Math.round(obj.weight) + ' кг'));
});
$('insDelete').addEventListener('click', deleteSelected);
$('insDuplicate').addEventListener('click', duplicateSelected);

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
    const delId = selectedWallId;
    const delWall = state.walls.find(w => w.id === delId);
    const delRoom = delWall && delWall.roomId;
    state.walls = state.walls.filter(w => w.id !== delId);
    state.openings = state.openings.filter(o => o.wallId !== delId);
    if (delRoom) {
      state.walls.forEach(w => { if (w.roomId === delRoom) { delete w.roomId; delete w.roomSide; delete w.roomName; } });
      state.floors.forEach(f => { if (f.roomId === delRoom) { delete f.roomId; delete f.roomName; } });
      state.objects.forEach(o => { if (o.roomId === delRoom) delete o.roomId; });
    }
    selectedWallId = null;
    rebuildWalls(); rebuildOpenings(); updateSelectionVisual(); updateInspector();
  } else if (selectedOpeningId) {
    state.openings = state.openings.filter(o => o.id !== selectedOpeningId); selectedOpeningId = null;
    rebuildWalls(); rebuildOpenings(); updateSelectionVisual(); updateInspector();
  } else if (selectedFloorKey) {
    state.floors = state.floors.filter(f => f.id !== selectedFloorKey); selectedFloorKey = null;
    rebuildFloors(); updateSelectionVisual(); updateInspector();
  } else if (selectedFoundationId) {
    state.foundations = (state.foundations || []).filter(f => f.id !== selectedFoundationId);
    selectedFoundationId = null;
    rebuildAll(); updateSelectionVisual(); updateInspector();
  } else if (selectedTerraceId) {
    state.terraces = (state.terraces || []).filter(t => t.id !== selectedTerraceId);
    selectedTerraceId = null;
    rebuildTerraces(); updateSelectionVisual(); updateInspector();
  } else return;
  record(); updateStats(); syncInspectorButtons(); showToast('Удалено');
}
function syncInspectorButtons() {
  const hasObj = !!objectById(selectedId);
  const hasWall = !!state.walls.find(w => w.id === selectedWallId);
  const hasFloor = !!(selectedFloorKey && state.floors.some(f => f.id === selectedFloorKey));
  const hasOpening = !!(selectedOpeningId && state.openings.some(o => o.id === selectedOpeningId));
  const hasFnd = !!(selectedFoundationId && (state.foundations || []).some(f => f.id === selectedFoundationId));
  const hasTerr = !!(selectedTerraceId && (state.terraces || []).some(t => t.id === selectedTerraceId));
  $('insDelete').disabled = !(hasObj || hasWall || hasFloor || hasOpening || hasFnd || hasTerr);
  $('btnRotate').disabled = !hasObj && !(tool === 'place' && currentObject);
  $('btnColor').disabled = !hasObj && !hasWall && !hasOpening && !(tool === 'place' && currentObject);
}

/* ---------- history ---------- */
function snapshot() {
  return JSON.stringify({ walls: state.walls, floors: state.floors, openings: state.openings, objects: state.objects, holes: state.holes || [], foundations: state.foundations || [], terraces: state.terraces || [], truck: state.truck || null, activeLevel, nextId: state.nextId });
}
function setStateFromData(data) {
  state.walls = Array.isArray(data.walls) ? data.walls : [];
  state.floors = Array.isArray(data.floors) ? data.floors : [];
  state.openings = Array.isArray(data.openings) ? data.openings : [];
  state.holes = Array.isArray(data.holes) ? data.holes : [];
  state.foundations = Array.isArray(data.foundations) ? data.foundations : [];
  state.terraces = Array.isArray(data.terraces) ? data.terraces : [];
  state.truck = data.truck && typeof data.truck === 'object' ? data.truck : null;
  state.objects = (Array.isArray(data.objects) ? data.objects : []).map(o => {
    const x = Number.isFinite(Number(o.x)) ? Number(o.x) : cellCenter(o.cx ?? 25);
    const z = Number.isFinite(Number(o.z)) ? Number(o.z) : cellCenter(o.cz ?? 25);
    const out = { ...o, x, z, rot: ((Number.isFinite(Number(o.rot)) ? Number(o.rot) : 0) % 360 + 360) % 360, scale: safePosNum(o.scale, 1) };
    if (o.w != null) out.w = safePosNum(o.w, 1);
    if (o.l != null) out.l = safePosNum(o.l, 1);
    if (o.h != null) out.h = clamp(safePosNum(o.h, 1), 0.05, WALL_H);
    if (out.y != null) out.y = clamp(Number(out.y) || 0, 0, WALL_H);
    if (out.color == null) out.color = (OBJECT_BY_KIND[out.kind] || OBJECT_META[out.kind] || {}).color || '#8b6a45';
    return out;
  });
  activeLevel = Math.max(0, Math.min(MAX_LEVEL, Number(data.activeLevel) || 0));
  state.nextId = data.nextId || computeNextId();
}
function computeNextId() {
  let max = 0;
  state.walls.forEach(w => max = Math.max(max, w.id || 0));
  state.floors.forEach(f => max = Math.max(max, f.id || 0));
  state.openings.forEach(o => max = Math.max(max, o.id || 0));
  state.objects.forEach(o => max = Math.max(max, o.id || 0));
  (state.holes || []).forEach(h => max = Math.max(max, h.id || 0));
  (state.foundations || []).forEach(f => max = Math.max(max, f.id || 0));
  (state.terraces || []).forEach(t => max = Math.max(max, t.id || 0));
  return max + 1;
}
function restoreSnapshot(snapStr) {
  restoring = true;
  try { setStateFromData(JSON.parse(snapStr)); } catch (e) { console.warn(e); }
  if (selectedId && !objectById(selectedId)) selectedId = null;
  if (selectedWallId && !state.walls.find(w => w.id === selectedWallId)) selectedWallId = null;
  if (selectedFloorKey && !state.floors.some(f => f.id === selectedFloorKey)) selectedFloorKey = null;
  if (selectedOpeningId && !state.openings.some(o => o.id === selectedOpeningId)) selectedOpeningId = null;
  if (selectedFoundationId && !(state.foundations || []).some(f => f.id === selectedFoundationId)) selectedFoundationId = null;
  if (selectedTerraceId && !(state.terraces || []).some(t => t.id === selectedTerraceId)) selectedTerraceId = null;
  rebuildAll(); updateInspector(); syncInspectorButtons(); syncToolButtons(); updateLevelButtons();
  if (ghostGroup) { buildGhostForCurrent(); updateGhostPositionFromCell(ghostCell.x, ghostCell.z); }
  restoring = false;
}
function initHistory() {
  history = [snapshot()]; histIndex = 0; updateUndoUI();
}
function record() {
  if (restoring || readOnly) return;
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
  if (readOnly) return;
  dirty = true;
  const el = $('autosave');
  el.textContent = 'Есть изменения · сохранение через 10 с';
  el.classList.remove('ok');
}
function saveLocal(silent = false) {
  if (readOnly) return;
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
  if (readOnly) return false;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) { if (!silent) showToast('Сохранённого проекта пока нет', 'warn'); return false; }
  try {
    const data = JSON.parse(raw);
    setStateFromData(data);
    selectedId = null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = null;
    snapExistingFloorsToWalls();
    rebuildAll(); updateInspector(); initHistory(); updateLevelButtons(); resetCamera();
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
      setStateFromData(data); selectedId = null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = null;
      snapExistingFloorsToWalls();
      rebuildAll(); updateInspector(); initHistory(); updateLevelButtons(); resetCamera(); markDirty();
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
  if (readOnly) return;
  const lvl = activeLevel;
  const removedWallIds = new Set(state.walls.filter(w => levelOf(w) === lvl).map(w => w.id));
  state.walls = state.walls.filter(w => levelOf(w) !== lvl);
  state.openings = state.openings.filter(o => levelOf(o) !== lvl && !removedWallIds.has(o.wallId));
  state.floors = state.floors.filter(f => levelOf(f) !== lvl);
  state.objects = state.objects.filter(o => levelOf(o) !== lvl);
  state.holes = (state.holes || []).filter(h => levelOf(h) !== lvl);
  if (lvl === 0) state.truck = null;
  selectedId = null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = null; wallStart = null; clearWallHelpers();
  rebuildAll(); record(); updateInspector();
  showToast(`Этаж ${lvl + 1} очищен`);
}

/* ---------- stats / toast ---------- */
function computeRoomMetrics(level = activeLevel) {
  const walls = (state.walls || []).filter(w => levelOf(w) === level);
  if (walls.length) {
    const rnd = v => Math.round(v * 1000) / 1000;
    const key = (x, z) => rnd(x) + '|' + rnd(z);
    const pts = new Map(), edges = [];
    for (const w of walls) {
      const dx = w.x2 - w.x1, dz = w.z2 - w.z1, len = Math.hypot(dx, dz); if (len < 0.02) continue;
      const a = key(w.x1, w.z1), b = key(w.x2, w.z2); if (a === b) continue;
      pts.set(a, [w.x1, w.z1]); pts.set(b, [w.x2, w.z2]);
      edges.push({ a, b, len });
    }
    const adj = new Map();
    edges.forEach((e, i) => { if (!adj.has(e.a)) adj.set(e.a, []); if (!adj.has(e.b)) adj.set(e.b, []); adj.get(e.a).push(i); adj.get(e.b).push(i); });
    const used = new Set(); let best = null;
    for (let ei = 0; ei < edges.length; ei++) {
      if (used.has(ei)) continue;
      const localUsed = new Set([ei]); used.add(ei);
      const start = edges[ei].a; let cur = edges[ei].b;
      const poly = [pts.get(start).slice(), pts.get(cur).slice()];
      let perim = edges[ei].len, closed = (cur === start), steps = 0;
      while (!closed && steps < edges.length + 2) {
        steps++;
        const cand = (adj.get(cur) || []).filter(id => !localUsed.has(id));
        if (!cand.length) break;
        const ne = cand[0]; localUsed.add(ne); used.add(ne);
        const e = edges[ne]; const next = e.a === cur ? e.b : e.a; perim += e.len;
        if (next === start) { closed = true; break; }
        poly.push(pts.get(next).slice()); cur = next;
      }
      if (closed && poly.length >= 3) {
        let area2 = 0;
        for (let i = 0; i < poly.length; i++) { const p1 = poly[i], p2 = poly[(i + 1) % poly.length]; area2 += p1[0] * p2[1] - p2[0] * p1[1]; }
        const area = Math.abs(area2) / 2;
        if (area > 0.01 && (!best || area > best.area)) {
          const xs = poly.map(v => v[0]), zs = poly.map(v => v[1]);
          best = { area, perimeter: perim, bounds: { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) } };
        }
      }
    }
    if (best) return best;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const w of walls) { minX = Math.min(minX, w.x1, w.x2); maxX = Math.max(maxX, w.x1, w.x2); minZ = Math.min(minZ, w.z1, w.z2); maxZ = Math.max(maxZ, w.z1, w.z2); }
    if (isFinite(minX)) { const ww = Math.max(0, maxX - minX), dd = Math.max(0, maxZ - minZ); return { area: ww * dd, perimeter: 2 * (ww + dd), bounds: { minX, maxX, minZ, maxZ } }; }
  }
  if (state.floors && state.floors.length) {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, area = 0;
    for (const f of state.floors.filter(f => levelOf(f) === level)) {
      const x1 = Math.min(f.x1, f.x2), x2 = Math.max(f.x1, f.x2), z1 = Math.min(f.z1, f.z2), z2 = Math.max(f.z1, f.z2);
      minX = Math.min(minX, x1); maxX = Math.max(maxX, x2); minZ = Math.min(minZ, z1); maxZ = Math.max(maxZ, z2); area += (x2 - x1) * (z2 - z1);
    }
    if (isFinite(minX)) { return { area, perimeter: 2 * ((maxX - minX) + (maxZ - minZ)), bounds: { minX, maxX, minZ, maxZ } }; }
  }
  return { area: 0, perimeter: 0, bounds: null };
}
function fmtRu(n, digits = 1) { return Number(n || 0).toFixed(digits).replace('.', ','); }
function updateStats() {
  updateTruckHud();
  const onLvl = (x) => displayAllLevels || levelOf(x) === activeLevel;
  const floors = state.floors.filter(onLvl);
  let floorArea = floors.reduce((s, f) => s + Math.max(0, Math.abs((f.x2 - f.x1) * (f.z2 - f.z1))), 0);
  const holeArea = (state.holes || []).filter(onLvl).reduce((s, h) => s + Math.abs((h.x2 - h.x1) * (h.z2 - h.z1)), 0);
  floorArea = Math.max(0, floorArea - Math.min(floorArea, holeArea));
  const nWalls = state.walls.filter(onLvl).length, nOpen = state.openings.filter(onLvl).length, nObj = state.objects.filter(onLvl).length;
  const pl = (n, a, b, c) => { const m = Math.abs(n) % 100, k = m % 10; return n + ' ' + (m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c); };
  const lvlLabel = displayAllLevels ? 'Все этажи' : `Этаж ${activeLevel + 1}`;
  $('inspectorStats').textContent = `${lvlLabel} · Участок ${GRID}×${GRID} · ${pl(nWalls, 'стена', 'стены', 'стен')} · ${pl(nOpen, 'проём', 'проёма', 'проёмов')} · пол ${floorArea.toFixed(1).replace('.', ',')} м² · ${pl(nObj, 'объект', 'объекта', 'объектов')}`;
  let rm;
  if (displayAllLevels) { const a = computeRoomMetrics(0), b = computeRoomMetrics(1); rm = { area: a.area + b.area, perimeter: a.perimeter + b.perimeter }; }
  else rm = computeRoomMetrics(activeLevel);
  const el = $('roomMetrics');
  if (state.truck && activeLevel === 0 && !displayAllLevels) {
    const spec = currentTruckSpec();
    const tm = computeTruckLoad(spec);
    $('inspectorStats').textContent = `${lvlLabel} · Кузов ${spec.name} · ${fmtRu(spec.L, 2)}×${fmtRu(spec.W, 2)}×${fmtRu(spec.H, 2)} м · свободно ${fmtRu(tm.freeArea, 1)} м²`;
    if (el) el.innerHTML = `Кузов ${spec.name} · Площадь: <b>${fmtRu(tm.area, 1)} м²</b> · Свободно: <b>${fmtRu(tm.freeArea, 1)} м²</b> · Объём: <b>${fmtRu(tm.freeVol, 1)} / ${fmtRu(tm.vol, 1)} м³</b>`;
    return;
  }
  if (el) el.innerHTML = `${lvlLabel} · Площадь: <b>${fmtRu(rm.area, 1)} м²</b> · Периметр: <b>${fmtRu(rm.perimeter, 1)} м</b>`;
}
function showToast(msg, type = '') {
  const el = $('toast');
  el.textContent = msg;
  el.className = 'toast show' + (type ? ' ' + type : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = 'toast' + (type ? ' ' + type : ''); }, 2400);
}

/* ---------- калькулятор материалов ---------- */
let calcMaterial = 'wallpaper';
function pluralWord(n, one, few, many) { const m = Math.abs(Math.round(n)) % 100, k = m % 10; return m > 10 && m < 20 ? many : k === 1 ? one : k > 1 && k < 5 ? few : many; }
function calcVal(id) { const v = Number(String($(id).value).replace(',', '.')); return isFinite(v) ? v : 0; }
function calcRoomInfo() {
  const L = calcVal('calcLen'), W = calcVal('calcWid'), H = calcVal('calcHeight');
  const el = $('calcRoomInfo');
  if (!(L > 0 && W > 0 && H > 0)) { el.textContent = 'Укажите длину, ширину и высоту помещения.'; return null; }
  const floor = L * W, per = 2 * (L + W), walls = per * H;
  el.innerHTML = `Пол: <b>${fmtRu(floor, 2)} м²</b> · Потолок: <b>${fmtRu(floor, 2)} м²</b> · Стены: <b>${fmtRu(walls, 2)} м²</b> · Периметр: <b>${fmtRu(per, 2)} м</b>`;
  return { L, W, H, floor, per, walls };
}
function calculateMaterials() {
  const dims = calcRoomInfo(); const res = $('calcResult');
  if (!dims) { res.className = 'calc-result error'; res.innerHTML = '<div class="calc-breakdown">Укажите корректные размеры помещения: длина, ширина и высота должны быть больше нуля.</div>'; return; }
  const { L, W, H, floor, per, walls } = dims;
  const stock = clamp(calcVal('calcStock'), 0, 50);
  let packs = 0, totalUnits = 0, note = '', breakdown = '';
  try {
    if (calcMaterial === 'wallpaper') {
      const rw = calcVal('calcWpW') / 100, rl = calcVal('calcWpL') / 100, pack = Math.max(1, Math.floor(calcVal('calcWpPack')));
      if (!(rw > 0 && rl > 0)) throw new Error('Укажите ширину и длину рулона обоев.');
      const stripsPerRoll = Math.floor(rl / H + 1e-9);
      if (stripsPerRoll < 1) throw new Error(`Длина рулона (${fmtRu(rl, 2)} м) меньше высоты помещения (${fmtRu(H, 2)} м). Выберите рулон длиннее.`);
      const strips = Math.ceil(per * (1 + stock / 100) / rw - 1e-9);
      const rolls = Math.ceil(strips / stripsPerRoll);
      packs = Math.ceil(rolls / pack); totalUnits = packs * pack;
      note = `${totalUnits} ${pluralWord(totalUnits, 'рулон', 'рулона', 'рулонов')} · по ${pack} шт в упаковке · с запасом ${stock}%`;
      breakdown = `Площадь стен: <b>${fmtRu(walls, 2)} м²</b> (периметр ${fmtRu(per, 2)} м × высота ${fmtRu(H, 2)} м)<br>Полос обоев: <b>${strips} шт</b> · из одного рулона: <b>${stripsPerRoll} полос</b><br>Нужно рулонов с запасом ${stock}%: <b>${rolls} шт</b> · в упаковке: <b>${pack} шт</b><br>Размер рулона: <b>${fmtRu(rw * 100, 0)} × ${fmtRu(rl * 100, 0)} см</b>`;
    } else if (calcMaterial === 'tile') {
      const surf = $('calcTileSurface').value;
      const sw = calcVal('calcTileW') / 100, sh = calcVal('calcTileH') / 100, pack = Math.max(1, Math.floor(calcVal('calcTilePack')));
      if (!(sw > 0 && sh > 0)) throw new Error('Укажите ширину и высоту плитки.');
      const area = surf === 'walls' ? walls : (surf === 'both' ? floor + walls : floor);
      const surfLabel = surf === 'walls' ? 'стен' : (surf === 'both' ? 'пола и стен' : 'пола');
      const tileArea = sw * sh;
      const pieces = Math.ceil(area * (1 + stock / 100) / tileArea - 1e-9);
      packs = Math.ceil(pieces / pack); totalUnits = packs * pack;
      note = `${totalUnits} ${pluralWord(totalUnits, 'плитка', 'плитки', 'плиток')} · по ${pack} шт в упаковке · с запасом ${stock}%`;
      breakdown = `Площадь ${surfLabel}: <b>${fmtRu(area, 2)} м²</b>${surf === 'both' ? ` (пол ${fmtRu(floor, 2)} м² + стены ${fmtRu(walls, 2)} м²)` : ''}<br>Площадь одной плитки: <b>${fmtRu(tileArea, 3)} м²</b> (${fmtRu(sw * 100, 0)} × ${fmtRu(sh * 100, 0)} см)<br>Нужно плиток с запасом ${stock}%: <b>${pieces} шт</b> · в упаковке: <b>${pack} шт</b>`;
    } else {
      const dl = calcVal('calcLamL') / 100, dw = calcVal('calcLamW') / 100, pack = Math.max(1, Math.floor(calcVal('calcLamPack')));
      if (!(dl > 0 && dw > 0)) throw new Error('Укажите длину и ширину доски ламината.');
      const boardArea = dl * dw;
      const pieces = Math.ceil(floor * (1 + stock / 100) / boardArea - 1e-9);
      packs = Math.ceil(pieces / pack); totalUnits = packs * pack;
      note = `${totalUnits} ${pluralWord(totalUnits, 'доска', 'доски', 'досок')} · по ${pack} шт в упаковке · с запасом ${stock}%`;
      breakdown = `Площадь пола: <b>${fmtRu(floor, 2)} м²</b> · периметр <b>${fmtRu(per, 2)} м</b><br>Площадь одной доски: <b>${fmtRu(boardArea, 3)} м²</b> (${fmtRu(dl * 100, 0)} × ${fmtRu(dw * 100, 0)} см)<br>Нужно досок с запасом ${stock}%: <b>${pieces} шт</b> · в упаковке: <b>${pack} шт</b>`;
    }
    res.className = 'calc-result';
    res.innerHTML = `<div class="buy-box"><div class="buy-label">Рекомендуется купить</div><div class="buy-main"><b>${packs}</b> ${pluralWord(packs, 'упаковка', 'упаковки', 'упаковок')}</div><div class="buy-note">${note}</div></div><div class="calc-breakdown">${breakdown}</div>`;
  } catch (err) {
    res.className = 'calc-result error';
    res.innerHTML = `<div class="calc-breakdown">${err.message}</div>`;
  }
}
function openCalc() { $('calcModal').hidden = false; calculateMaterials(); setTimeout(() => { try { $('calcLen').focus(); $('calcLen').select(); } catch (_) {} }, 40); }
function closeCalc() { $('calcModal').hidden = true; }
function resetCalc() {
  const vals = { calcLen: 4, calcWid: 3, calcHeight: 2.5, calcWpW: 53, calcWpL: 1005, calcWpPack: 1, calcTileW: 30, calcTileH: 60, calcTilePack: 8, calcLamL: 138, calcLamW: 19, calcLamPack: 8, calcStock: 10 };
  for (const k in vals) $(k).value = vals[k];
  $('calcTileSurface').value = 'floor';
  calcMaterial = 'wallpaper';
  document.querySelectorAll('.calc-mat').forEach(b => b.classList.toggle('active', b.dataset.mat === 'wallpaper'));
  $('calcFieldsWallpaper').hidden = false; $('calcFieldsTile').hidden = true; $('calcFieldsLaminate').hidden = true;
  calculateMaterials();
}
$('btnCalc').addEventListener('click', openCalc);
$('calcClose').addEventListener('click', closeCalc);
$('calcModal').addEventListener('click', (e) => { if (e.target === $('calcModal')) closeCalc(); });
$('calcGo').addEventListener('click', () => { calculateMaterials(); });
$('calcReset').addEventListener('click', resetCalc);
$('calcModal').addEventListener('input', () => calculateMaterials());
document.querySelectorAll('.calc-mat').forEach(btn => btn.addEventListener('click', () => {
  calcMaterial = btn.dataset.mat;
  document.querySelectorAll('.calc-mat').forEach(b => b.classList.toggle('active', b === btn));
  $('calcFieldsWallpaper').hidden = calcMaterial !== 'wallpaper';
  $('calcFieldsTile').hidden = calcMaterial !== 'tile';
  $('calcFieldsLaminate').hidden = calcMaterial !== 'laminate';
  calculateMaterials();
}));
$('calcFromPlan').addEventListener('click', () => {
  const m = computeRoomMetrics();
  if (!m.bounds) { showToast('Сначала постройте стены или пол на плане', 'warn'); return; }
  const w = m.bounds.maxX - m.bounds.minX, d = m.bounds.maxZ - m.bounds.minZ;
  if (!(w > 0.05 && d > 0.05)) { showToast('Не удалось определить размеры помещения', 'warn'); return; }
  $('calcLen').value = Number(Math.max(w, d).toFixed(2));
  $('calcWid').value = Number(Math.min(w, d).toFixed(2));
  calculateMaterials();
  showToast('Размеры помещения взяты из плана', 'ok');
});

/* ---------- экспорт проекта в PDF (вид сверху) ---------- */
let pdfBusy = false;
function loadImageSafe(src) { return new Promise((res, rej) => { const img = new Image(); img.onload = () => res(img); img.onerror = () => rej(new Error('Не удалось загрузить изображение')); img.src = src; }); }
function getExportBounds() {
  const m = computeRoomMetrics();
  if (m.bounds) return m.bounds;
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const o of state.objects) {
    const r = (OBJECT_META[o.kind]?.radius || 0.5) * (o.scale ?? 1);
    minX = Math.min(minX, o.x - r); maxX = Math.max(maxX, o.x + r); minZ = Math.min(minZ, o.z - r); maxZ = Math.max(maxZ, o.z + r);
  }
  if (isFinite(minX)) return { minX, maxX, minZ, maxZ };
  return { minX: -3, maxX: 3, minZ: -3, maxZ: 3 };
}
function buildPdfBytes(pagesIn, imgW, imgH) {
  // pagesIn: массив { bytes, w, h } (JPEG на страницу) или один JPEG + размеры
  const pages = Array.isArray(pagesIn) ? pagesIn : [{ bytes: pagesIn, w: imgW, h: imgH }];
  const enc = new TextEncoder(); const parts = []; let total = 0; const offsets = [];
  const push = (s) => { const b = typeof s === 'string' ? enc.encode(s) : s; parts.push(b); total += b.length; };
  const addObj = (n, body) => { offsets[n] = total; push(n + ' 0 obj\n' + body + '\nendobj\n'); };
  const pageW = 841.89, pageH = 595.28;
  const n = Math.max(1, pages.length);
  push('%PDF-1.4\n');
  const kids = []; for (let i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
  addObj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  addObj(2, `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${n} >>`);
  for (let i = 0; i < n; i++) {
    const p = pages[i];
    const pageObj = 3 + i * 3, imgObj = 4 + i * 3, contObj = 5 + i * 3;
    addObj(pageObj, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 ${imgObj} 0 R >> >> /Contents ${contObj} 0 R >>`);
    offsets[imgObj] = total;
    push(`${imgObj} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.length} >>\nstream\n`);
    push(p.bytes);
    push('\nendstream\nendobj\n');
    const content = `q ${pageW} 0 0 ${pageH} 0 0 cm /Im0 Do Q\n`;
    offsets[contObj] = total;
    push(`${contObj} 0 obj\n<< /Length ${enc.encode(content).length} >>\nstream\n${content}endstream\nendobj\n`);
  }
  const xref = total;
  const size = 2 + n * 3;
  let x = `xref\n0 ${size + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= size; i++) x += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  push(x);
  push(`trailer\n<< /Size ${size + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const out = new Uint8Array(total); let pos = 0;
  for (const part of parts) { out.set(part, pos); pos += part.length; }
  return out;
}
function canvasToJpegBytes(cv, q = 0.93) {
  const dataUrl = cv.toDataURL('image/jpeg', q);
  const b64 = dataUrl.split(',')[1]; const binStr = atob(b64); const out = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) out[i] = binStr.charCodeAt(i);
  return out;
}
function buildHeightExtent() {
  // полная высота постройки: стены + предметы (с учётом этажей и кузова)
  let top = WALL_H;
  for (const w of state.walls) { if (itemShown(w)) top = Math.max(top, levelBaseY(levelOf(w)) + wallHeightOf(w)); }
  for (const o of state.objects) { if (itemShown(o)) top = Math.max(top, objectBaseY(o) + objectApproxHeight(o)); }
  if (state.truck && activeLevel === 0) { const s = currentTruckSpec(); if (s) top = Math.max(top, TRUCK_LIFT + Math.max(s.H + 0.3, s.van ? 2.55 : 2.95)); }
  return Math.max(1.2, top);
}
function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
async function makePlanPDF() {
  const logo = await loadImageSafe('assets/logo-logistics.png').catch(() => null);
  const metrics = computeRoomMetrics();
  const bounds = getExportBounds();
  const PAGE_W = 1600, PAGE_H = 1131;
  const spanX = Math.max(1.5, bounds.maxX - bounds.minX), spanZ = Math.max(1.5, bounds.maxZ - bounds.minZ);
  const roomAspect = clamp(spanX / spanZ, 0.42, 2.25);
  let EXP_H = Math.round(Math.sqrt(1750000 / roomAspect)); let EXP_W = Math.round(EXP_H * roomAspect);
  if (EXP_H > 1750) { EXP_H = 1750; EXP_W = Math.round(EXP_H * roomAspect); }
  if (EXP_W > 1800) { EXP_W = 1800; EXP_H = Math.round(EXP_W / roomAspect); }
  const oldPos = camera.position.clone(), oldUp = camera.up.clone(), oldTarget = controls.target.clone();
  const oldPR = renderer.getPixelRatio();
  const oldShadow = renderer.shadowMap.enabled;
  const oldFov = camera.fov;
  const hidden = [];
  const hideTmp = (o) => { if (o && o.visible) { hidden.push(o); o.visible = false; } };
  hideTmp(selectionBox); hideTmp(ghostGroup); hideTmp(openingGhost); hideTmp(wallGhost); hideTmp(wallStartMarker); hideTmp(wallHoverMarker); hideTmp(floorHover);
  try {
    renderer.shadowMap.enabled = false;
    renderer.setPixelRatio(1);
    renderer.setSize(EXP_W, EXP_H, false);
    camera.aspect = EXP_W / EXP_H; camera.updateProjectionMatrix();
    const cx = (bounds.minX + bounds.maxX) / 2, cz = (bounds.minZ + bounds.maxZ) / 2;
    const margin = 0.55;
    const halfW = spanX / 2 + margin, halfD = spanZ / 2 + margin;
    const vf = camera.fov * Math.PI / 180;
    const dist = Math.max(halfD / Math.tan(vf / 2), halfW / (Math.tan(vf / 2) * roomAspect)) * 1.06 + 0.8;
    camera.position.set(cx, Math.max(8, dist), cz + 0.012); camera.up.set(0, 1, 0); camera.lookAt(cx, 0, cz);
    for (const it of wallFadeItems) { it.wallMaterial.opacity = 1; it.wallMaterial.transparent = true; it.wallMaterial.depthWrite = true; it.trimMaterial.opacity = 1; it.trimMaterial.transparent = true; it.trimMaterial.depthWrite = true; for (const fm of (it.faces || [])) { fm.opacity = 1; fm.transparent = true; fm.depthWrite = true; } }
    planSymLock = true; setPlanSymbolsVisible(true);
    renderer.render(scene, camera);
    setPlanSymbolsVisible(false);
    // декоративная композиция страницы
    const cv = document.createElement('canvas'); cv.width = PAGE_W; cv.height = PAGE_H;
    const ctx = cv.getContext('2d');
    const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); };
    ctx.fillStyle = '#f6f3ec'; ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    ctx.fillStyle = '#B08D4F'; ctx.fillRect(0, 0, PAGE_W, 9);
    if (logo) { ctx.save(); ctx.beginPath(); ctx.arc(82, 65, 38, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(40, 22, 84, 84); ctx.drawImage(logo, 42, 24, 80, 80); ctx.restore(); }
    ctx.fillStyle = '#1f1e1c'; ctx.font = '700 31px Arial, sans-serif'; ctx.fillText('ЮНИВЕРСАЛ МОТОРС', 136, 60);
    ctx.fillStyle = '#6d6559'; ctx.font = '16px Arial, sans-serif'; ctx.fillText('Планировщик пространства · план помещения (вид сверху)', 136, 88);
    const now = new Date();
    const dateStr = now.toLocaleDateString('ru-RU') + ', ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    ctx.textAlign = 'right'; ctx.fillStyle = '#6d6559'; ctx.font = '14px Arial, sans-serif'; ctx.fillText('Сформировано: ' + dateStr, PAGE_W - 40, 48);
    const availX = 40, availY = 132, availW = 1520, availH = 905;
    let imgW = availW, imgH = imgW / roomAspect;
    if (imgH > availH) { imgH = availH; imgW = imgH * roomAspect; }
    const panelGap = 24; let panelW = availW - imgW - panelGap; if (panelW < 250) panelW = 0;
    const sidePanel = panelW > 0;
    if (sidePanel) { ctx.textAlign = 'left'; ctx.fillStyle = '#B08D4F'; ctx.font = '700 18px Arial, sans-serif'; ctx.fillText(`Площадь помещения: ${fmtRu(metrics.area, 1)} м² · Периметр: ${fmtRu(metrics.perimeter, 1)} м`, 136, 113); }
    else { ctx.textAlign = 'right'; ctx.fillStyle = '#B08D4F'; ctx.font = '700 18px Arial, sans-serif'; ctx.fillText(`Площадь помещения: ${fmtRu(metrics.area, 1)} м² · Периметр: ${fmtRu(metrics.perimeter, 1)} м`, PAGE_W - 40, 80); }
    ctx.textAlign = 'left';
    ctx.strokeStyle = '#ddd6cb'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(40, 122); ctx.lineTo(PAGE_W - 40, 122); ctx.stroke();
    const imgX = availX, imgY = availY + (sidePanel ? 0 : Math.round((availH - imgH) / 2));
    ctx.fillStyle = '#ece7df'; ctx.fillRect(imgX, imgY, imgW, imgH);
    ctx.drawImage(renderer.domElement, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#cfc6b8'; ctx.lineWidth = 2; ctx.strokeRect(imgX + 1, imgY + 1, imgW - 2, imgH - 2);
    if (sidePanel) {
      const sx = imgX + imgW + panelGap, sy = availY, sw = panelW, sh = availH;
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#ddd6cb'; ctx.lineWidth = 2; rr(sx, sy, sw, sh, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#B08D4F'; ctx.font = '700 13px Arial, sans-serif'; ctx.fillText('ПАСПОРТ ПОМЕЩЕНИЯ', sx + 24, sy + 40);
      const card = (y, label, value, accent) => {
        ctx.fillStyle = '#9a9388'; ctx.font = '700 11px Arial, sans-serif'; ctx.fillText(label, sx + 24, y);
        ctx.fillStyle = accent ? '#B08D4F' : '#1f1e1c'; ctx.font = '700 34px Arial, sans-serif'; ctx.fillText(value, sx + 24, y + 40);
      };
      card(sy + 84, 'ПЛОЩАДЬ ПОМЕЩЕНИЯ', `${fmtRu(metrics.area, 1)} м²`, true);
      ctx.strokeStyle = '#e9e3d9'; ctx.beginPath(); ctx.moveTo(sx + 24, sy + 142); ctx.lineTo(sx + sw - 24, sy + 142); ctx.stroke();
      card(sy + 184, 'ПЕРИМЕТР', `${fmtRu(metrics.perimeter, 1)} м`, false);
      ctx.strokeStyle = '#e9e3d9'; ctx.beginPath(); ctx.moveTo(sx + 24, sy + 242); ctx.lineTo(sx + sw - 24, sy + 242); ctx.stroke();
      card(sy + 284, 'ГАБАРИТЫ ПОМЕЩЕНИЯ', `${fmtRu(spanX, 1)} × ${fmtRu(spanZ, 1)} м`, false);
      ctx.strokeStyle = '#e9e3d9'; ctx.beginPath(); ctx.moveTo(sx + 24, sy + 342); ctx.lineTo(sx + sw - 24, sy + 342); ctx.stroke();
      ctx.fillStyle = '#9a9388'; ctx.font = '700 11px Arial, sans-serif'; ctx.fillText('СОСТАВ ПРОЕКТА', sx + 24, sy + 382);
      const rows = [['Объектов', state.objects.length], ['Проёмов', state.openings.length], ['Стен', state.walls.length]];
      rows.forEach(([k, v], idx) => {
        const ry = sy + 410 + idx * 52; ctx.fillStyle = '#f7f4ee'; rr(sx + 22, ry - 26, sw - 44, 42, 10); ctx.fill();
        ctx.fillStyle = '#6d6559'; ctx.font = '14px Arial, sans-serif'; ctx.fillText(k, sx + 36, ry);
        ctx.textAlign = 'right'; ctx.fillStyle = '#1f1e1c'; ctx.font = '700 18px Arial, sans-serif'; ctx.fillText(String(v), sx + sw - 36, ry); ctx.textAlign = 'left';
      });
      // ведомость предметов (кратко, по типам)
      const counts = {};
      for (const o of state.objects) {
        if (displayAllLevels || levelOf(o) === activeLevel) {
          const nm = (OBJECT_META[o.kind] && OBJECT_META[o.kind].name) || o.kind;
          counts[nm] = (counts[nm] || 0) + 1;
        }
      }
      const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 7);
      if (entries.length) {
        ctx.fillStyle = '#9a9388'; ctx.font = '700 11px Arial, sans-serif'; ctx.fillText('ВЕДОМОСТЬ ПРЕДМЕТОВ', sx + 24, sy + 602);
        entries.forEach(([nm, cnt], i) => {
          const ly = sy + 628 + i * 24;
          let label = nm.length > 29 ? nm.slice(0, 28) + '…' : nm;
          ctx.fillStyle = '#4d4840'; ctx.font = '13px Arial, sans-serif'; ctx.fillText(label, sx + 24, ly);
          ctx.textAlign = 'right'; ctx.fillStyle = '#1f1e1c'; ctx.font = '700 13px Arial, sans-serif'; ctx.fillText(String(cnt) + ' шт.', sx + sw - 24, ly); ctx.textAlign = 'left';
        });
      }
      ctx.strokeStyle = '#e9e3d9'; ctx.beginPath(); ctx.moveTo(sx + 24, sy + sh - 112); ctx.lineTo(sx + sw - 24, sy + sh - 112); ctx.stroke();
      ctx.fillStyle = '#6d6559'; ctx.font = 'bold 13px Arial, sans-serif'; ctx.fillText('Вид сверху', sx + 24, sy + sh - 80);
      ctx.fillStyle = '#9a9388'; ctx.font = '13px Arial, sans-serif'; ctx.fillText('План сформирован автоматически', sx + 24, sy + sh - 58);
      ctx.fillText('в планировщике пространства', sx + 24, sy + sh - 38);
    }
    const footY = availY + availH + 36;
    ctx.fillStyle = '#1f1e1c'; ctx.font = '700 16px Arial, sans-serif';
    ctx.fillText(`Объектов: ${state.objects.length} · Проёмов: ${state.openings.length} · Стен: ${state.walls.length}`, 40, footY);
    ctx.textAlign = 'right'; ctx.fillStyle = '#6d6559'; ctx.font = '14px Arial, sans-serif';
    ctx.fillText('ПЛАНЕР 3Д · Планировщик пространства · universalmotors.ru', PAGE_W - 40, footY);
    ctx.textAlign = 'left';
    const pages = [{ bytes: canvasToJpegBytes(cv), w: PAGE_W, h: PAGE_H }];
    // ----- фасады: виды со всех четырёх сторон -----
    const heightTop = buildHeightExtent();
    const midY = Math.max(0.6, heightTop / 2);
    const sideViews = state.truck ? [
      { label: 'Вид спереди', sub: 'со стороны −X · кабина', dir: [-1, 0], span: spanZ, depth: spanX },
      { label: 'Вид сзади',   sub: 'со стороны +X · задний борт', dir: [1, 0], span: spanZ, depth: spanX },
      { label: 'Вид сбоку',   sub: 'со стороны +Z', dir: [0, 1], span: spanX, depth: spanZ },
      { label: 'Вид сбоку',   sub: 'со стороны −Z', dir: [0, -1], span: spanX, depth: spanZ },
    ] : [
      { label: 'Вид спереди', sub: 'со стороны +Z', dir: [0, 1], span: spanX, depth: spanZ },
      { label: 'Вид сзади',   sub: 'со стороны −Z', dir: [0, -1], span: spanX, depth: spanZ },
      { label: 'Вид слева',   sub: 'со стороны −X', dir: [-1, 0], span: spanZ, depth: spanX },
      { label: 'Вид справа',  sub: 'со стороны +X', dir: [1, 0], span: spanZ, depth: spanX },
    ];
    for (const sv of sideViews) {
      const mm = 0.6;
      const wExt = sv.span + mm * 2, hExt = heightTop + mm * 2;
      const aspect = clamp(wExt / hExt, 0.5, 2.4);
      let SW = 1500, SH = Math.round(SW / aspect);
      if (SH > 760) { SH = 760; SW = Math.round(SH * aspect); }
      renderer.setSize(SW, SH, false);
      camera.aspect = SW / SH; camera.fov = 26; camera.updateProjectionMatrix();
      const vf2 = camera.fov * Math.PI / 180;
      const distFit = Math.max((hExt / 2) / Math.tan(vf2 / 2), (wExt / 2) / (Math.tan(vf2 / 2) * (SW / SH))) * 1.1;
      const distSide = Math.max(distFit, sv.depth / 2 + 0.7);
      camera.position.set(cx + sv.dir[0] * distSide, midY, cz + sv.dir[1] * distSide);
      camera.up.set(0, 1, 0); camera.lookAt(cx, midY, cz);
      renderer.render(scene, camera);
      const cv2 = document.createElement('canvas'); cv2.width = PAGE_W; cv2.height = PAGE_H;
      const c2 = cv2.getContext('2d');
      c2.fillStyle = '#f6f3ec'; c2.fillRect(0, 0, PAGE_W, PAGE_H);
      c2.fillStyle = '#B08D4F'; c2.fillRect(0, 0, PAGE_W, 9);
      if (logo) { c2.save(); c2.beginPath(); c2.arc(82, 65, 38, 0, Math.PI * 2); c2.clip(); c2.fillStyle = '#fff'; c2.fillRect(40, 22, 84, 84); c2.drawImage(logo, 42, 24, 80, 80); c2.restore(); }
      c2.fillStyle = '#1f1e1c'; c2.font = '700 31px Arial, sans-serif'; c2.fillText('ЮНИВЕРСАЛ МОТОРС', 136, 60);
      c2.fillStyle = '#6d6559'; c2.font = '16px Arial, sans-serif'; c2.fillText('Планировщик пространства · фасад · ' + sv.label.toLowerCase(), 136, 88);
      c2.textAlign = 'right'; c2.fillStyle = '#6d6559'; c2.font = '14px Arial, sans-serif'; c2.fillText('Сформировано: ' + dateStr, PAGE_W - 40, 48); c2.textAlign = 'left';
      c2.fillStyle = '#B08D4F'; c2.font = '700 18px Arial, sans-serif';
      c2.fillText(`${sv.label} (${sv.sub}) · габарит ${fmtRu(sv.span, 1)} × ${fmtRu(heightTop, 1)} м`, 136, 112);
      c2.strokeStyle = '#ddd6cb'; c2.lineWidth = 2; c2.beginPath(); c2.moveTo(40, 124); c2.lineTo(PAGE_W - 40, 124); c2.stroke();
      const availX = 40, availY = 142, availW = 1520, availH = 890;
      const ia = SW / SH;
      let imgW2 = availW, imgH2 = imgW2 / ia; if (imgH2 > availH) { imgH2 = availH; imgW2 = imgH2 * ia; }
      const imgX2 = availX + Math.round((availW - imgW2) / 2), imgY2 = availY + Math.round((availH - imgH2) / 2);
      c2.fillStyle = '#ece7df'; c2.fillRect(imgX2, imgY2, imgW2, imgH2);
      c2.drawImage(renderer.domElement, imgX2, imgY2, imgW2, imgH2);
      c2.strokeStyle = '#cfc6b8'; c2.lineWidth = 2; c2.strokeRect(imgX2 + 1, imgY2 + 1, imgW2 - 2, imgH2 - 2);
      const footY2 = PAGE_H - 34;
      c2.fillStyle = '#1f1e1c'; c2.font = '700 16px Arial, sans-serif';
      c2.fillText(`Объектов: ${state.objects.length} · Проёмов: ${state.openings.length} · Стен: ${state.walls.length}`, 40, footY2);
      c2.textAlign = 'right'; c2.fillStyle = '#6d6559'; c2.font = '14px Arial, sans-serif';
      c2.fillText('ПЛАНЕР 3Д · Планировщик пространства · universalmotors.ru', PAGE_W - 40, footY2);
      c2.textAlign = 'left';
      pages.push({ bytes: canvasToJpegBytes(cv2), w: PAGE_W, h: PAGE_H });
    }
    camera.fov = oldFov; camera.updateProjectionMatrix();
    const pdf = buildPdfBytes(pages);
    return new Blob([pdf], { type: 'application/pdf' });
  } finally {
    camera.fov = oldFov; camera.updateProjectionMatrix();
    renderer.shadowMap.enabled = oldShadow;
    for (const it of wallFadeItems) { it.wallMaterial.opacity = 1; it.trimMaterial.opacity = 1; it.wallMaterial.transparent = true; it.trimMaterial.transparent = true; it.wallMaterial.depthWrite = true; it.trimMaterial.depthWrite = true; }
    camera.position.copy(oldPos); camera.up.copy(oldUp); controls.target.copy(oldTarget);
    renderer.setPixelRatio(oldPR); resize();
    camera.position.copy(oldPos); controls.target.copy(oldTarget); controls.update();
    for (const o of hidden) o.visible = true;
    planSymLock = false; planSymVisible = null;
    updateWallTransparency();
    shadowDirty = true;
    renderer.render(scene, camera);
  }
}
async function exportPDF() {
  if (pdfBusy) return;
  pdfBusy = true;
  showToast('Готовим PDF: план и виды с четырёх сторон…');
  try {
    const blob = await makePlanPDF();
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    triggerDownload(blob, `um-plan-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}.pdf`);
    showToast('PDF сохранён: план (вид сверху) + 4 фасада', 'ok');
  } catch (e) { console.error(e); showToast('Не удалось создать PDF: ' + e.message, 'error'); }
  finally { pdfBusy = false; }
}


/* ---------- share link (snapshot in URL, read-only view) ---------- */
let lastShareLink = '';
function bytesToBase64Url(bytes) {
  let bin = ''; const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}
function base64UrlToBytes(str) {
  let s = String(str).replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function encodeSharePayload(json) {
  const bytes = new TextEncoder().encode(json);
  if (typeof CompressionStream !== 'undefined') {
    try {
      const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
      const buf = new Uint8Array(await new Response(stream).arrayBuffer());
      return 'gz.' + bytesToBase64Url(buf);
    } catch (_) { /* fallback ниже */ }
  }
  return 'b.' + bytesToBase64Url(bytes);
}
async function decodeSharePayload(payload) {
  let bytes;
  if (payload.startsWith('gz.')) {
    if (typeof DecompressionStream === 'undefined') throw new Error('Браузер не поддерживает сжатые ссылки');
    const comp = base64UrlToBytes(payload.slice(3));
    const stream = new Blob([comp]).stream().pipeThrough(new DecompressionStream('gzip'));
    bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  } else if (payload.startsWith('b.')) {
    bytes = base64UrlToBytes(payload.slice(2));
  } else {
    bytes = base64UrlToBytes(payload);
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}
function getSharePayloadFromHash() {
  const m = String(location.hash || '').match(/^#view=(.+)$/);
  return m ? m[1] : null;
}
async function buildShareLink() {
  const payload = await encodeSharePayload(snapshot());
  return location.origin + location.pathname + '#view=' + payload;
}
function closeShareModal() { const m = $('shareModal'); if (m) m.hidden = true; }
async function openShareModal() {
  if (readOnly) return;
  showToast('Формируем ссылку на проект…');
  let link;
  try { link = await buildShareLink(); }
  catch (e) { console.error(e); showToast('Не удалось сформировать ссылку: ' + e.message, 'error'); return; }
  lastShareLink = link;
  const ta = $('shareLink'); ta.value = link;
  const info = $('shareInfo');
  info.classList.remove('warn');
  const len = link.length;
  if (len > 30000) {
    info.classList.add('warn');
    info.textContent = `Ссылка длинная — ${len.toLocaleString('ru-RU')} символов. Некоторые мессенджеры могут её обрезать: лучше отправить по email, файлом или разбить проект.`;
  } else if (len > 12000) {
    info.textContent = `Длина ссылки: ${len.toLocaleString('ru-RU')} символов. Для мессенджеров лучше проверить, что ссылка не обрезалась.`;
  } else {
    info.textContent = `Длина ссылки: ${len.toLocaleString('ru-RU')} символов. Это снимок проекта: получатель увидит его в режиме просмотра без права редактирования.`;
  }
  $('shareModal').hidden = false;
  setTimeout(() => { try { ta.focus(); ta.select(); } catch (_) {} }, 30);
  showToast('Ссылка готова');
}
async function copyShareLink() {
  const ta = $('shareLink'); if (!ta || !ta.value) return;
  ta.focus(); ta.select();
  let ok = false;
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(ta.value); ok = true; } } catch (_) {}
  if (!ok) { try { ok = document.execCommand('copy'); } catch (_) {} }
  showToast(ok ? 'Ссылка скопирована' : 'Не удалось скопировать — выделите ссылку и скопируйте вручную', ok ? 'ok' : 'warn');
}
/* ---------- мои проекты ---------- */
function getSavedProjects() {
  try { const list = JSON.parse(localStorage.getItem(WALK_STORAGE_NAME) || '[]'); return Array.isArray(list) ? list : []; } catch (_) { return []; }
}
function writeSavedProjects(list) { try { localStorage.setItem(WALK_STORAGE_NAME, JSON.stringify(list)); } catch (_) { showToast('Не удалось сохранить проект: переполнено хранилище браузера', 'error'); } }
function fmtProjectDate(iso) {
  try { const d = new Date(iso); return d.toLocaleDateString('ru-RU') + ', ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); } catch (_) { return ''; }
}
function renderProjects() {
  const list = getSavedProjects();
  const el = $('projectList'); if (!el) return;
  if (!list.length) { el.innerHTML = '<div class="project-empty">Сохранённых проектов пока нет.<br>Введите название и нажмите «Сохранить текущий».</div>'; return; }
  el.innerHTML = list.map(p => `<div class="project-row" data-id="${p.id}">
    <div class="project-row-main"><div class="project-row-name">${(p.name || 'Без названия').replace(/[<>&]/g, ch => ({'<':'&lt;','>':'&gt;','&':'&amp;'}[ch]))}</div>
    <div class="project-row-meta">${fmtProjectDate(p.date)} · ${p.walls || 0} стен · ${p.objects || 0} объектов · ${p.floors || 0} полов${p.levels > 1 ? ' · 2 этажа' : ''}</div></div>
    <button type="button" class="open" data-proj-action="open">Открыть</button>
    <button type="button" class="del" data-proj-action="delete">Удалить</button>
  </div>`).join('');
}
function openProjects() { if (readOnly) return; $('projectsModal').hidden = false; renderProjects(); setTimeout(() => { try { $('projectName').focus(); } catch (_) {} }, 60); }
function closeProjects() { const m = $('projectsModal'); if (m) m.hidden = true; }
function saveProjectCurrent() {
  if (readOnly) return;
  let name = String($('projectName').value || '').trim();
  if (!name) { const d = new Date(); name = 'Проект ' + d.toLocaleDateString('ru-RU') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  const list = getSavedProjects();
  const data = JSON.parse(snapshot());
  const item = {
    id: Date.now(), name, date: new Date().toISOString(), snapshot: data,
    walls: state.walls.length, objects: state.objects.length, floors: state.floors.length,
    levels: new Set([...state.walls, ...state.floors, ...state.objects].map(x => levelOf(x))).size
  };
  list.unshift(item);
  writeSavedProjects(list.slice(0, 40));
  saveLocal(true);
  renderProjects();
  $('projectName').value = '';
  showToast('Проект «' + name + '» сохранён', 'ok');
}
function loadSavedProject(id) {
  const p = getSavedProjects().find(x => String(x.id) === String(id)); if (!p || !p.snapshot) return;
  displayAllLevels = false;
  setStateFromData(p.snapshot);
  selectedId = null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = null;
  displayAllLevels = false;
  rebuildAll(); updateLevelButtons(); resetCamera(); initHistory();
  dirty = false; updateInspector();
  closeProjects();
  showToast('Открыт проект «' + (p.name || 'Без названия') + '»', 'ok');
}
function deleteSavedProject(id) {
  writeSavedProjects(getSavedProjects().filter(x => String(x.id) !== String(id)));
  renderProjects();
  showToast('Проект удалён');
}
function newBlankProject() {
  const d = demoState();
  d.objects = []; d.openings = [];
  d.nextId = Math.max(1, ...d.walls.map(w => w.id), ...d.floors.map(f => f.id)) + 1;
  d.truck = null;
  d.floors = d.floors.map(f => ({ ...f, level: 0 }));
  d.walls = d.walls.map(w => ({ ...w, level: 0 }));
  displayAllLevels = false;
  setStateFromData(d);
  selectedId = null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = null;
  rebuildAll(); updateLevelButtons(); resetCamera(); initHistory();
  dirty = true; updateInspector();
  closeProjects();
  showToast('Новый проект: чистая комната 7×7 — можно расставлять мебель');
}
$('projectsClose') && $('projectsClose').addEventListener('click', closeProjects);
$('projectsClose2') && $('projectsClose2').addEventListener('click', closeProjects);
$('projectsModal') && $('projectsModal').addEventListener('click', (e) => { if (e.target === $('projectsModal')) closeProjects(); });
$('projectSave') && $('projectSave').addEventListener('click', saveProjectCurrent);
$('projectNew') && $('projectNew').addEventListener('click', newBlankProject);
$('projectName') && $('projectName').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); saveProjectCurrent(); } });
$('projectList') && $('projectList').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-proj-action]'); if (!btn) return;
  const row = btn.closest('.project-row'); if (!row) return;
  const id = row.dataset.id;
  if (btn.dataset.projAction === 'open') loadSavedProject(id);
  else if (btn.dataset.projAction === 'delete') deleteSavedProject(id);
});


function updatePreviewButton() {
  const b = $('btnPreview'); if (!b) return;
  b.classList.toggle('active', previewMode);
  const lab = b.querySelector('span:last-child');
  if (lab) lab.textContent = previewMode ? 'Выйти' : 'Просмотр';
  b.title = previewMode ? 'Выйти из режима просмотра' : 'Режим просмотра: все этажи, без редактирования';
}
function enterPreview() {
  if (previewMode || (readOnly && !previewMode)) return;
  if (walkMode) exitWalk();
  previewSaved = {
    activeLevel, displayAllLevels,
    cam: camera.position.clone(), target: controls.target.clone(),
    catOpen: $('catalogPanel').classList.contains('open'),
    catCollapsed: $('catalogPanel').classList.contains('collapsed'),
    inspOpen: $('inspectorPanel').classList.contains('open')
  };
  previewMode = true; readOnly = true;
  applyViewModeUI();
  updatePreviewButton();
  showToast('Режим просмотра: все этажи, без редактирования. Выход — «Выйти» или Esc');
}
function exitPreview() {
  if (!previewMode) return;
  if (walkMode) exitWalk();
  previewMode = false; readOnly = false;
  document.body.classList.remove('view-only');
  const badge = $('viewBadge'); if (badge) badge.hidden = true;
  const sub = $('brandSub'); if (sub) sub.textContent = 'Планировщик пространства · Build Mode';
  document.title = 'ПЛАНЕР 3Д — Планировщик пространства';
  const au = $('autosave'); if (au) { au.textContent = 'Автосохранение включено'; au.classList.remove('ok'); }
  if ($('btnProjects')) $('btnProjects').hidden = false;
  const ps = previewSaved || { activeLevel, displayAllLevels: false, cam: null, target: null, catOpen: true, inspOpen: false };
  displayAllLevels = false; activeLevel = Math.max(0, Math.min(MAX_LEVEL, Number(ps.activeLevel) || 0)); viewFloorFilter = activeLevel;
  $('catalogPanel').classList.toggle('open', !!ps.catOpen);
  $('catalogPanel').classList.toggle('collapsed', !!ps.catCollapsed);
  $('inspectorPanel').classList.toggle('open', !!ps.inspOpen);
  rebuildAll(); updateLevelButtons(); updateStats(); updateInspector();
  if (ps.cam && ps.target) { camera.position.copy(ps.cam); controls.target.copy(ps.target); controls.update(); } else resetCamera();
  setTool('select');
  updatePreviewButton();
  previewSaved = null;
  showToast('Режим редактирования');
}

function applyViewModeUI() {
  if (walkMode) exitWalk();
  document.body.classList.add('view-only');
  if ($('btnProjects')) $('btnProjects').hidden = true;
  if ($('btnPreview')) { $('btnPreview').hidden = !previewMode; }
  updatePreviewButton();
  const badge = $('viewBadge'); if (badge) badge.hidden = false;
  const sub = $('brandSub'); if (sub) sub.textContent = 'Просмотр проекта · только чтение';
  document.title = 'ПЛАНЕР 3Д — Просмотр проекта';
  const au = $('autosave'); if (au) { au.textContent = 'Только просмотр'; au.classList.remove('ok'); }
  $('catalogPanel').classList.remove('open'); $('inspectorPanel').classList.remove('open');
  const rw = $('rotWheel'); if (rw) rw.hidden = true;
  displayAllLevels = true; viewFloorFilter = 'all';
  rebuildAll(); updateLevelButtons(); resetCamera();
  setTool('select');
  const sp = $('statusPill'); if (sp) sp.textContent = 'Просмотр проекта · все этажи · вращайте камеру';
}
async function loadSharedFromUrl(payload) {
  const data = await decodeSharePayload(payload);
  if (!data || typeof data !== 'object') throw new Error('Некорректный файл проекта');
  if (!Array.isArray(data.walls) && !Array.isArray(data.floors) && !Array.isArray(data.openings) && !Array.isArray(data.objects)) throw new Error('В ссылке нет данных проекта');
  readOnly = true;
  displayAllLevels = true; viewFloorFilter = 'all';
  setStateFromData(data);
  selectedId = null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = null;
  rebuildAll(); updateInspector(); initHistory();
  dirty = false;
  applyViewModeUI();
  return true;
}
$('shareLink') && $('shareLink').addEventListener('focus', (e) => { try { e.target.select(); } catch (_) {} });
$('shareClose') && $('shareClose').addEventListener('click', closeShareModal);
$('shareClose2') && $('shareClose2').addEventListener('click', closeShareModal);
$('shareCopy') && $('shareCopy').addEventListener('click', copyShareLink);
$('shareOpen') && $('shareOpen').addEventListener('click', () => { if (lastShareLink) window.open(lastShareLink, '_blank', 'noopener'); });
$('shareModal') && $('shareModal').addEventListener('click', (e) => { if (e.target === $('shareModal')) closeShareModal(); });

/* ---------- toolbar actions ---------- */
$('toolbar').addEventListener('click', (e) => {
  const btn = e.target.closest('button'); if (!btn) return;
  if (btn.dataset.tool) { setTool(btn.dataset.tool); return; }
  const action = btn.dataset.action;
  if (action === 'rotate') rotateSelected(90);
  else if (action === 'shiftall') toggleShiftAllMode();
  else if (action === 'color') {
    const obj = objectById(selectedId);
    const wall = state.walls.find(w => w.id === selectedWallId);
    if (obj) { $('globalColor').value = obj.color; $('globalColor').click(); }
    else if (wall) { $('globalColor').value = wall.color; $('globalColor').click(); }
    else if (selectedOpeningId) { const o = state.openings.find(x => x.id === selectedOpeningId); if (o) { $('globalColor').value = o.color || '#2b2d31'; $('globalColor').click(); } }
    else if (tool === 'place' && currentObject) { $('globalColor').value = currentObject.color; $('globalColor').click(); }
    else showToast('Сначала выберите объект или стену', 'warn');
  }
  else if (action === 'undo') undo();
  else if (action === 'redo') redo();
  else if (action === 'save') { saveLocal(false); openShareModal(); }
  else if (action === 'share') openShareModal();
  else if (action === 'load') loadLocal(false);
  else if (action === 'export') exportPDF();
  else if (action === 'import') $('importFile').click();
  else if (action === 'camera') resetCamera();
  else if (action === 'top') topView();
  else if (action === 'clear') clearPlot();
  else if (action === 'dims') { showDimensions = !showDimensions; rebuildDimensions(); updateLevelButtons(); showToast(showDimensions ? 'Размеры включены' : 'Размеры скрыты'); }
  else if (action === 'wallsMode') { wallViewMode = (wallViewMode + 1) % 3; updateWallsModeUi(); updateWallTransparency(); showToast(wallViewMode === 0 ? 'Стены: авто — стена перед камерой прозрачная' : wallViewMode === 1 ? 'Стены скрыты — виден интерьер' : 'Стены: все непрозрачные', 'ok'); }
  else if (action === 'walk') { if (walkMode) exitWalk(); else enterWalk(); }
  else if (action === 'projects') openProjects();
  else if (action === 'preview') { if (previewMode) exitPreview(); else enterPreview(); }
});
$('globalColor').addEventListener('input', (e) => {
  const color = e.target.value;
  if (selectedOpeningId) { const o = state.openings.find(x => x.id === selectedOpeningId); if (o) { o.color = color; rebuildOpenings(); updateSelectionVisual(); updateInspector(); } return; }
  if (selectedId) {
    const obj = objectById(selectedId); if (!obj) return;
    obj.color = color; rebuildObjects(); updateInspector();
  } else if (selectedWallId) {
    const wall = state.walls.find(w => w.id === selectedWallId); if (!wall) return;
    wall.color = color; wall.finish = null; rebuildWalls(); updateSelectionVisual(); updateInspector();
  } else if (tool === 'place' && currentObject) {
    currentObject.color = color; buildGhostForCurrent(); updateGhostPositionFromCell(ghostCell.x, ghostCell.z);
  }
});
$('globalColor').addEventListener('change', () => { if (selectedId || selectedWallId || selectedOpeningId || (tool === 'place' && currentObject)) record(); });

/* ---------- camera ---------- */

/* ---------- вид от первого лица ---------- */
function walkFloorRects() {
  return state.floors.filter(f => levelOf(f) === activeLevel).map(f => ({ x1: Math.min(f.x1, f.x2), x2: Math.max(f.x1, f.x2), z1: Math.min(f.z1, f.z2), z2: Math.max(f.z1, f.z2) }));
}
function walkHoleContains(x, z) {
  for (const h of (state.holes || [])) {
    if (levelOf(h) !== activeLevel) continue;
    const x1 = Math.min(h.x1, h.x2), x2 = Math.max(h.x1, h.x2), z1 = Math.min(h.z1, h.z2), z2 = Math.max(h.z1, h.z2);
    if (x > x1 + 0.02 && x < x2 - 0.02 && z > z1 + 0.02 && z < z2 - 0.02) return true;
  }
  return false;
}
function walkIsWalkable(x, z) {
  const lim = HALF - 0.35;
  if (x < -lim || x > lim || z < -lim || z > lim) return false;
  if (walkHoleContains(x, z)) return false;
  const fr = walkFloorRects();
  if (fr.length && !fr.some(r => x >= r.x1 + 0.02 && x <= r.x2 - 0.02 && z >= r.z1 + 0.02 && z <= r.z2 - 0.02)) return false;
  const eyeH = 1.62;
  for (const w of state.walls) {
    if (levelOf(w) !== activeLevel) continue;
    const dx = w.x2 - w.x1, dz = w.z2 - w.z1, len = Math.hypot(dx, dz); if (len < 0.03) continue;
    const t = clamp(((x - w.x1) * dx + (z - w.z1) * dz) / (len * len), 0, 1);
    const px = w.x1 + dx * t, pz = w.z1 + dz * t;
    const d = Math.hypot(x - px, z - pz);
    if (d < 0.3 + WALL_T / 2) {
      // проходы через двери (проём от пола) не блокируют движение
      let through = false;
      for (const o of state.openings) {
        if (o.wallId !== w.id) continue;
        const isDoor = o.type === 'door' || o.cat === 'doors';
        if (!isDoor || (o.sill || 0) > 0.15) continue;
        if ((o.height || 2.1) < eyeH * 0.8) continue;
        const ow = Math.min(o.width || 0.9, len - 0.06);
        const dt = Math.abs((t - (o.t ?? 0.5)) * len);
        if (dt <= Math.max(0.1, ow / 2 - 0.04)) { through = true; break; }
      }
      if (!through) return false;
    }
  }
  return true;
}
function enterWalk() {
  if (walkMode) return;
  if (tool !== 'select') setTool('select');
  clearSelection();
  walkSaved = { pos: camera.position.clone(), quat: camera.quaternion.clone(), fov: camera.fov, near: camera.near, target: controls.target.clone(), up: camera.up.clone(), enabled: controls.enabled, order: camera.rotation.order };
  let sx = controls.target.x, sz = controls.target.z;
  if (!walkIsWalkable(sx, sz)) {
    const fr = walkFloorRects();
    const tries = [];
    if (fr.length) for (const r of fr) tries.push([(r.x1 + r.x2) / 2, (r.z1 + r.z2) / 2]);
    tries.push([0, 0], [1, 1], [-1, -1]);
    for (const [tx, tz] of tries) { if (walkIsWalkable(tx, tz)) { sx = tx; sz = tz; break; } }
  }
  walkPos.set(sx, levelBaseY(activeLevel) + 1.62, sz);
  const dx = controls.target.x - sx, dz = controls.target.z - sz;
  walkYaw = Math.hypot(dx, dz) > 0.05 ? Math.atan2(-dx, -dz) : Math.PI;
  walkPitch = 0; walkKeys = {}; walkTime = 0;
  walkMode = true;
  renderer.shadowMap.autoUpdate = true; // в прогулке стены «проявляются» и меняют тени — пусть пересчитываются
  document.body.classList.add('walk-active');
  if (window.matchMedia && matchMedia('(pointer: coarse)').matches) { document.body.classList.add('walk-touch'); const wt = document.getElementById('walkTip'); if (wt) wt.innerHTML = '<b>Джойстик слева</b> — идти · <b>свайп по экрану</b> — смотреть'; const ws = document.getElementById('walkStick'); if (ws) { ws.style.display = 'block'; ws.style.zIndex = '70'; } }
  if ($('walkHud')) $('walkHud').hidden = false;
  if ($('btnWalk')) $('btnWalk').classList.add('active');
  controls.enabled = false;
  camera.fov = 68; camera.near = 0.05; camera.updateProjectionMatrix();
  camera.rotation.order = 'YXZ';
  camera.position.copy(walkPos); camera.rotation.set(walkPitch, walkYaw, 0, 'YXZ');
  dimsGroup.visible = false; underlayGroup.visible = false;
  updateWallTransparency();
  showToast('3D-прогулка: WASD — идти, мышь — смотреть, Esc — выйти');
  try { const pl = renderer.domElement.requestPointerLock && renderer.domElement.requestPointerLock(); if (pl && pl.catch) pl.catch(() => {}); } catch (_) {}
}
function exitWalk() {
  if (!walkMode) return;
  walkMode = false; walkKeys = {}; walkDragging = false;
  renderer.shadowMap.autoUpdate = false; shadowDirty = true;
  document.body.classList.remove('walk-active');
  document.body.classList.remove('walk-touch');
  { const ep = document.getElementById('walkTip'); if (ep) ep.innerHTML = '<b>WASD</b> — идти · <b>Мышь</b> — смотреть · <b>Shift</b> — быстрее · <b>Esc</b> — выйти'; const kn = document.getElementById('walkStickKnob'); if (kn) kn.style.transform = ''; const wsk = document.getElementById('walkStick'); if (wsk) { wsk.style.display = ''; wsk.style.zIndex = ''; } for (const k of ['w', 's', 'a', 'd', 'shift']) delete walkKeys[k]; }
  if ($('walkHud')) $('walkHud').hidden = true;
  if ($('btnWalk')) $('btnWalk').classList.remove('active');
  if (document.pointerLockElement === renderer.domElement && document.exitPointerLock) { try { document.exitPointerLock(); } catch (_) {} }
  if (walkSaved) {
    camera.position.copy(walkSaved.pos); camera.quaternion.copy(walkSaved.quat); camera.up.copy(walkSaved.up);
    camera.fov = walkSaved.fov; camera.near = walkSaved.near; camera.rotation.order = walkSaved.order || 'XYZ';
    camera.updateProjectionMatrix();
    controls.target.copy(walkSaved.target);
    controls.enabled = walkSaved.enabled !== false && !isDrawTool();
    controls.update();
    walkSaved = null;
  }
  dimsGroup.visible = showDimensions; underlayGroup.visible = true;
  updateWallTransparency();
  showToast('Выход из 3D-прогулки');
}
function updateWalk(dt) {
  walkTime += dt;
  const run = !!walkKeys['shift'];
  const speed = (run ? 4.1 : 2.25) * dt;
  const f = (walkKeys['w'] || walkKeys['arrowup'] || walkKeys['ц'] ? 1 : 0) - (walkKeys['s'] || walkKeys['arrowdown'] || walkKeys['ы'] ? 1 : 0);
  const s = (walkKeys['d'] || walkKeys['arrowright'] || walkKeys['в'] ? 1 : 0) - (walkKeys['a'] || walkKeys['arrowleft'] || walkKeys['ф'] ? 1 : 0);
  let moving = false;
  if (f || s) {
    const inv = 1 / Math.hypot(f, s);
    const fn = f * inv, sn = s * inv;
    const sin = Math.sin(walkYaw), cos = Math.cos(walkYaw);
    const vx = (-sin * fn + cos * sn) * speed;
    const vz = (-cos * fn - sin * sn) * speed;
    const nx = walkPos.x + vx, nz = walkPos.z + vz;
    if (walkIsWalkable(nx, walkPos.z)) walkPos.x = nx;
    if (walkIsWalkable(walkPos.x, nz)) walkPos.z = nz;
    moving = true;
  }
  walkPos.y = levelBaseY(activeLevel) + 1.62 + (moving ? Math.sin(walkTime * 9) * 0.014 : 0);
  camera.position.copy(walkPos);
  camera.rotation.set(walkPitch, walkYaw, 0, 'YXZ');
}
renderer.domElement.addEventListener('pointerdown', (e) => {
  if (!walkMode) return;
  if (document.pointerLockElement !== renderer.domElement) {
    try { const pl = renderer.domElement.requestPointerLock && renderer.domElement.requestPointerLock(); if (pl && pl.catch) pl.catch(() => {}); } catch (_) {}
    walkDragging = true; walkLastX = e.clientX; walkLastY = e.clientY;
    e.preventDefault();
  }
});
window.addEventListener('pointerup', () => { walkDragging = false; });
document.addEventListener('mousemove', (e) => {
  if (!walkMode) return;
  if (document.pointerLockElement === renderer.domElement) {
    walkYaw -= e.movementX * 0.0022;
    walkPitch = clamp(walkPitch - e.movementY * 0.0022, -1.15, 1.15);
  } else if (walkDragging) {
    const dx = e.clientX - walkLastX, dy = e.clientY - walkLastY;
    walkLastX = e.clientX; walkLastY = e.clientY;
    walkYaw -= dx * 0.004;
    walkPitch = clamp(walkPitch - dy * 0.004, -1.15, 1.15);
  }
});
window.addEventListener('keyup', (e) => { if (walkMode) { const k = e.key.toLowerCase(); delete walkKeys[k]; } });
$('walkExit') && $('walkExit').addEventListener('click', exitWalk);
/* ---- сенсорное управление прогулкой (мобильные): джойстик + свайп-обзор ---- */
(() => {
  const stick = document.getElementById('walkStick'), knob = document.getElementById('walkStickKnob');
  let sid = null, cx = 0, cy = 0;
  const key = (k, on) => { if (on) walkKeys[k] = true; else delete walkKeys[k]; };
  const apply = (e) => {
    const dx = e.clientX - cx, dy = e.clientY - cy, R = 46, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / R);
    const ox = dx / l * k * R, oy = dy / l * k * R;
    if (knob) knob.style.transform = 'translate(' + ox.toFixed(1) + 'px,' + oy.toFixed(1) + 'px)';
    const nx = ox / R, ny = oy / R;
    key('w', ny < -0.3); key('s', ny > 0.3); key('a', nx < -0.3); key('d', nx > 0.3); key('shift', k > 0.92 && ny < -0.5);
  };
  if (stick) {
    stick.addEventListener('pointerdown', (e) => { if (!walkMode) return; sid = e.pointerId; const r = stick.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; try { stick.setPointerCapture(e.pointerId); } catch (_) {} apply(e); e.preventDefault(); e.stopPropagation(); });
    stick.addEventListener('pointermove', (e) => { if (sid !== e.pointerId) return; apply(e); e.preventDefault(); e.stopPropagation(); });
    const end = (e) => { if (sid !== e.pointerId) return; sid = null; if (knob) knob.style.transform = ''; for (const k of ['w', 's', 'a', 'd', 'shift']) delete walkKeys[k]; };
    stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
  }
  // обзор свайпом (палец по сцене)
  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (!walkMode || e.pointerType !== 'touch') return;
    walkDragging = true; walkLastX = e.clientX; walkLastY = e.clientY;
    document.body.classList.add('walk-touch');
  });
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (!walkMode || e.pointerType !== 'touch' || !walkDragging) return;
    const dx = e.clientX - walkLastX, dy = e.clientY - walkLastY; walkLastX = e.clientX; walkLastY = e.clientY;
    walkYaw -= dx * 0.005; walkPitch = clamp(walkPitch - dy * 0.005, -1.15, 1.15);
    e.preventDefault();
  }, { passive: false });
})();
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && previewMode && !walkMode) { e.preventDefault(); exitPreview(); } });

function updateLevelButtons() {
  const all = $('lvlAll'), l0 = $('lvl0'), l1 = $('lvl1');
  if (!all || !l0 || !l1) return;
  all.hidden = !readOnly;
  all.classList.toggle('active', readOnly && displayAllLevels);
  l0.classList.toggle('active', !displayAllLevels && activeLevel === 0);
  l1.classList.toggle('active', !displayAllLevels && activeLevel === 1);
  const ub = $('btnUnderlay');
  if (ub) {
    ub.hidden = readOnly || activeLevel === 0;
    ub.classList.toggle('active', showUnderlay);
  }
  const db = $('btnDims'); if (db) db.classList.toggle('active', showDimensions);
}
function setActiveLevel(lv, silent = false) {
  if (walkMode) exitWalk();
  if (lv === 'all') {
    if (!readOnly) return;
    viewFloorFilter = 'all'; displayAllLevels = true;
    selectedId = null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = null;
    rebuildAll(); updateLevelButtons(); resetCamera(); updateStats();
    const rm = $('roomMetrics'); if (rm) {}
    if ($('statusPill')) $('statusPill').textContent = 'Просмотр проекта · все этажи · вращайте камеру';
    return;
  }
  lv = Math.max(0, Math.min(MAX_LEVEL, Number(lv) || 0));
  const oldBase = displayAllLevels ? LEVEL_ELEV / 2 : levelBaseY(activeLevel);
  const wasAll = displayAllLevels;
  if (!wasAll && lv === activeLevel) return;
  displayAllLevels = false; viewFloorFilter = lv; activeLevel = lv;
  selectedId = null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = null;
  wallStart = null; wallExact = null; clearWallHelpers(); hideWallPanel();
  if (floorDraw || holeDraw) { floorDraw = null; holeDraw = null; clearFloorPreview(); clearHolePreview(); }
  clearGhost(); clearOpeningGhost();
  if (!readOnly) {
    const delta = levelBaseY(lv) - oldBase;
    camera.position.y += delta; controls.target.y += delta; controls.update();
    setTool('select');
  } else {
    setTool('select');
    $('statusPill').textContent = `Просмотр проекта · ${lv + 1} этаж · вращайте камеру`;
  }
  rebuildAll(); updateLevelButtons(); updateStats(); updateInspector();
  if (!silent && !readOnly) showToast(lv > 0 ? `Активен ${lv + 1} этаж · голубая подложка ${lv} этажа` : `Активен ${lv + 1} этаж`);
}
$('levelSwitch') && $('levelSwitch').addEventListener('click', (e) => {
  const btn = e.target.closest('.level-btn'); if (!btn || !btn.dataset.level) return;
  const val = btn.dataset.level;
  if (val === 'all') { if (readOnly) setActiveLevel('all'); return; }
  if (readOnly && displayAllLevels) {
    // из режима «все этажи» переходим к показу одного этажа
    displayAllLevels = false; activeLevel = Number(val); viewFloorFilter = activeLevel;
    selectedId = null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = null;
    rebuildAll(); updateLevelButtons(); updateStats();
    $('statusPill').textContent = `Просмотр проекта · ${activeLevel + 1} этаж · вращайте камеру`;
    return;
  }
  setActiveLevel(Number(val));
});
$('btnUnderlay') && $('btnUnderlay').addEventListener('click', () => {
  if (readOnly || activeLevel === 0) return;
  showUnderlay = !showUnderlay;
  rebuildUnderlay();
  updateLevelButtons();
  showToast(showUnderlay ? 'Подложка нижнего этажа включена' : 'Подложка нижнего этажа скрыта');
});
function resetCamera() {
  const mobile = window.innerWidth <= 900;
  const base = displayAllLevels ? LEVEL_ELEV / 2 : levelBaseY(activeLevel);
  const extra = displayAllLevels ? 2.6 : 0;
  camera.position.set(mobile ? 15 + extra : 6.8 + extra, (mobile ? 17 : 8.2) + base, (mobile ? 20 : 9.2) + extra);
  controls.target.set(0.5, 0.55 + base, 0.5);
  controls.update();
}
function topView() {
  const base = displayAllLevels ? LEVEL_ELEV / 2 : levelBaseY(activeLevel);
  camera.position.set(0, 52 + (displayAllLevels ? LEVEL_ELEV : 0), 0.01);
  controls.target.set(0, base, 0);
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
  const ws = workspaceRectCache || (workspaceRectCache = (() => { const r = $('workspace').getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; })());
  const p = projectToClient(obj.x, objectBaseY(obj) + 0.02, obj.z);
  let left = p.x - ws.left;
  let top = p.y - ws.top + 24;
  left = clamp(left, 52, Math.max(52, ws.width - 96));
  top = clamp(top, 52, Math.max(52, ws.height - 116));
  el.style.left = left + 'px';
  el.style.top = top + 'px';
  el.hidden = false;
}
function applyObjectRotation(obj) {
  if (cargoModeActive()) clampObjectToCargo(obj);
  else { const cp = clampToRoom(obj.x, obj.z, obj); obj.x = cp.x; obj.z = cp.z; }
  const g = objectsGroup.children.find(c => c.userData.itemId === obj.id);
  if (g) { g.position.set(obj.x, objectBaseY(obj), obj.z); g.rotation.y = deg(obj.rot || 0); }
  shadowDirty = true;
  updateSelectionVisual(); updateInspector(); positionRotationWheel();
}
(function initRotWheel() {
  const el = $('rotWheel'); if (!el) return;
  el.addEventListener('pointerdown', (e) => {
    if (e.target && e.target.closest && e.target.closest('.rot-elev')) return;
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
    const changed = wheelDrag.changed; wheelDrag = null; controls.enabled = !isDrawTool();
    try { el.releasePointerCapture(e.pointerId); } catch (_) {}
    if (changed) { record(); const o = objectById(selectedId); showToast('Поворот: ' + Math.round(o ? (o.rot || 0) : 0) + '°'); }
    positionRotationWheel();
  };
  el.addEventListener('pointerup', finish);
  el.addEventListener('pointercancel', finish);
  const upBtn = $('rotUp'), downBtn = $('rotDown');
  if (upBtn) upBtn.addEventListener('click', (e) => { e.stopPropagation(); raiseSelectedObject(1, 0.1); positionRotationWheel(); });
  if (downBtn) downBtn.addEventListener('click', (e) => { e.stopPropagation(); raiseSelectedObject(-1, 0.1); positionRotationWheel(); });
})();

function pickTruck(e) {
  if (!state.truck || activeLevel !== 0 || !truckGroup.visible) return null;
  updateNdc(e);
  const hits = raycaster.intersectObjects(truckGroup.children, true);
  if (!hits.length) return null;
  let o = hits[0].object, part = 'body';
  while (o) { if (o.userData && o.userData.truckPart) { part = o.userData.truckPart; break; } o = o.parent; }
  return { hit: hits[0], part };
}
function deleteTruckTemplate() {
  if (!state.truck) return false;
  state.truck = null; truckOverloadNotified = false;
  state.walls = state.walls.filter(w => levelOf(w) !== 0);
  state.floors = state.floors.filter(f => levelOf(f) !== 0);
  state.objects = state.objects.filter(o => levelOf(o) !== 0);
  state.openings = state.openings.filter(o => levelOf(o) !== 0);
  state.holes = (state.holes || []).filter(h => levelOf(h) !== 0);
  selectedId = null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = null;
  rebuildAll(); updateInspector(); updateLevelButtons();
  showToast('Грузовик удалён целиком');
  return true;
}
function deleteAtClient(e, allowStructure = true) {
  const hit = pickAny(e);
  if (state.truck && activeLevel === 0) {
    const th = pickTruck(e);
    if (th && th.part === 'cab' && (!hit || hit.type !== 'object')) {
      hammerDeleted++; hammerChanged = true;
      return deleteTruckTemplate();
    }
    if (hit && hit.type === 'object') { /* delete cargo item individually below */ }
    else if (hit && hit.type === 'floor') {
      if (allowStructure) showToast('Грузовик удаляется кувалдой по кабине', 'warn');
      return false;
    } else if (th) {
      if (allowStructure) showToast('Грузовик удаляется кувалдой по кабине', 'warn');
      return false;
    }
  }
  if (!hit) {
    if (!allowStructure) return false;
    const g = groundHit(e);
    if (g) {
      const h = holeAtPoint(g.x, g.z);
      if (h) {
        state.holes = state.holes.filter(x => x.id !== h.id);
        rebuildFloors(); hammerDeleted++; hammerChanged = true; updateStats();
        return true;
      }
    }
    return false;
  }
  if (hit.type === 'object') {
    const idx = state.objects.findIndex(o => o.id === hit.id); if (idx < 0) return false;
    state.objects.splice(idx, 1);
    const grp = objectsGroup.children.find(c => c.userData.itemId === hit.id);
    if (grp) { objectsGroup.remove(grp); disposeGroup(grp); }
    if (selectedId === hit.id) { selectedId = null; updateInspector(); }
    hammerDeleted++; hammerChanged = true; updateSelectionVisual(); updateStats(); return true;
  }
  if (!allowStructure) return false;
  if (hit.type === 'opening') {
    const idx = state.openings.findIndex(o => o.id === hit.id); if (idx < 0) return false;
    state.openings.splice(idx, 1);
    if (selectedOpeningId === hit.id) { selectedOpeningId = null; updateInspector(); }
    rebuildWalls(); rebuildOpenings(); hammerDeleted++; hammerChanged = true; updateSelectionVisual(); updateStats(); return true;
  }
  if (hit.type === 'wall') {
    const idx = state.walls.findIndex(w => w.id === hit.id); if (idx < 0) return false;
    state.walls.splice(idx, 1);
    state.openings = state.openings.filter(o => o.wallId !== hit.id);
    if (selectedWallId === hit.id) { selectedWallId = null; updateInspector(); }
    rebuildWalls(); rebuildOpenings(); hammerDeleted++; hammerChanged = true; updateSelectionVisual(); updateStats(); return true;
  }
  if (hit.type === 'floor') {
    const idx = state.floors.findIndex(f => f.id === hit.id); if (idx < 0) return false;
    state.floors.splice(idx, 1);
    if (selectedFloorKey === hit.id) { selectedFloorKey = null; updateInspector(); }
    rebuildFloors(); hammerDeleted++; hammerChanged = true; updateSelectionVisual(); updateStats(); return true;
  }
  if (hit.type === 'terrace') {
    const idx = (state.terraces || []).findIndex(t => t.id === hit.id); if (idx < 0) return false;
    state.terraces.splice(idx, 1);
    if (selectedTerraceId === hit.id) { selectedTerraceId = null; updateInspector(); }
    rebuildTerraces(); hammerDeleted++; hammerChanged = true; updateSelectionVisual(); updateStats(); return true;
  }
  return false;
}

function updateWallTransparency() {
  const hidden = wallViewMode === 1 && !walkMode;
  const solid = wallViewMode === 2 && !walkMode;
  wallsGroup.visible = !hidden;
  if (typeof openingsGroup !== 'undefined' && openingsGroup) openingsGroup.visible = !hidden;
  if (typeof roomShadowGroup !== 'undefined' && roomShadowGroup) roomShadowGroup.visible = !hidden;
  if (walkMode || solid || hidden) {
    if (!hidden) { wallsGroup.visible = true; if (typeof openingsGroup !== 'undefined' && openingsGroup) openingsGroup.visible = true; if (typeof roomShadowGroup !== 'undefined' && roomShadowGroup) roomShadowGroup.visible = true; }
    for (const it of wallFadeItems) { it.wallMaterial.opacity = 1; it.trimMaterial.opacity = 1; it.wallMaterial.depthWrite = true; it.trimMaterial.depthWrite = true; it.wallMaterial.transparent = false; it.trimMaterial.transparent = false; for (const fm of (it.faces || [])) { fm.opacity = 1; fm.depthWrite = true; fm.transparent = false; } it.group.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
    return;
  }
  const camX = camera.position.x, camZ = camera.position.z;
  for (const it of wallFadeItems) {
    const w = it.w;
    const dx = w.x2 - w.x1, dz = w.z2 - w.z1;
    const mx = (w.x1 + w.x2) / 2, mz = (w.z1 + w.z2) / 2;
    const sideCam = dx * (camZ - mz) - dz * (camX - mx);
    const sideCenter = dx * (wallsCenter.z - mz) - dz * (wallsCenter.x - mx);
    const blocking = Math.abs(sideCenter) > 0.01 && sideCam * sideCenter < 0;
    const target = blocking ? 0.13 : 1;
    const tm = it.wallMaterial, tr = it.trimMaterial;
    tm.opacity += (target - tm.opacity) * 0.28;
    tr.opacity += ((blocking ? 0.18 : 1) - tr.opacity) * 0.28;
    const faded = tm.opacity < 0.92;
    tm.depthWrite = !faded; tm.transparent = true;
    tr.depthWrite = !faded; tr.transparent = true;
    for (const fm of (it.faces || [])) { fm.opacity += (target - fm.opacity) * 0.28; fm.depthWrite = !faded; fm.transparent = true; }
    it.group.traverse(o => { if (o.isMesh) o.castShadow = !faded; });
  }
}


/* ---------- LED strip drawing ---------- */
let ledMode = null, ledStart = null, ledPreviewGroup = null, ledColor = '#ffd27a';
function clearLedPreview() { if (ledPreviewGroup) { scene.remove(ledPreviewGroup); disposeGroup(ledPreviewGroup); ledPreviewGroup = null; } }
function drawLedPreview(a, b) {
  clearLedPreview();
  const d = Math.hypot(b.x - a.x, b.z - a.z); if (d < 0.02) return;
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(d, 0.03, 0.05), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.75, depthTest: false, depthWrite: false }));
  g.add(m); m.position.set((a.x + b.x) / 2, levelBaseY(activeLevel) + 2.42, (a.z + b.z) / 2); m.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x); m.renderOrder = 60;
  ledPreviewGroup = g; scene.add(g);
}
function startLedMode(mode, item) {
  clearTapeMeasure(); currentObject = null; currentOpening = null;
  ledMode = mode; ledStart = null; ledColor = (item && item.color) || '#ffd27a';
  clearLedPreview(); setTool('led');
  showToast(mode === 'perimeter' ? 'LED-лента: кликните по комнате или полу — лента пройдёт по периметру' : 'LED-лента: кликайте точки по очереди (Esc — завершить)', 'ok');
}
function handleLedClick(e) {
  if (!ledMode) return;
  const g = groundHit(e); if (!g || !g.inside) { showToast('Кликните внутри участка', 'warn'); return; }
  if (ledMode === 'perimeter') {
    const x = g.x, z = g.z;
    const f = state.floors.filter(fl => levelOf(fl) === activeLevel).find(fl => {
      const x1 = Math.min(fl.x1, fl.x2), x2 = Math.max(fl.x1, fl.x2), z1 = Math.min(fl.z1, fl.z2), z2 = Math.max(fl.z1, fl.z2);
      return x >= x1 && x <= x2 && z >= z1 && z <= z2;
    });
    if (!f) { showToast('Нет пола/комнаты в этой точке — кликните внутри комнаты', 'warn'); return; }
    const fw = Math.abs(f.x2 - f.x1), fd = Math.abs(f.z2 - f.z1);
    const obj = { id: state.nextId++, level: activeLevel, kind: 'led_loop', x: (f.x1 + f.x2) / 2, z: (f.z1 + f.z2) / 2, rot: 0, scale: 1, w: Math.max(0.3, fw - 0.28), l: Math.max(0.3, fd - 0.28), color: ledColor };
    state.objects.push(obj);
    rebuildObjects(); record(); updateStats(); selectObject(obj.id); setTool('select');
    showToast('LED-лента по периметру добавлена — выберите цвет свечения в инспекторе', 'ok');
    return;
  }
  const p = { x: g.x, z: g.z };
  if (!ledStart) { ledStart = p; showToast('LED-лента: кликните следующую точку'); return; }
  const dx = p.x - ledStart.x, dz = p.z - ledStart.z, len = Math.hypot(dx, dz);
  if (len < 0.05) { showToast('Слишком короткий отрезок', 'warn'); return; }
  const obj = { id: state.nextId++, level: activeLevel, kind: 'led_seg', x: (ledStart.x + p.x) / 2, z: (ledStart.z + p.z) / 2, rot: Math.atan2(-dz, dx) * 180 / Math.PI, scale: 1, w: len, l: 0.045, color: ledColor };
  state.objects.push(obj); ledStart = p;
  clearLedPreview(); rebuildObjects(); record(); updateStats();
  showToast('LED-отрезок ' + len.toFixed(2).replace('.', ',') + ' м — продолжайте или Esc', 'ok'); syncToolButtons();
}

/* ---------- tape measure ---------- */
let tapeStart = null, tapeEnd = null, tapeGroup = null;
function snapTapePoint(x, z) { return { x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100 }; }
function tapeVertexSnap(x, z, maxDist = 0.4) {
  let best = null, bd = maxDist;
  for (const w of activeWalls()) {
    if (w.hide) continue;
    for (const [vx, vz] of [[w.x1, w.z1], [w.x2, w.z2]]) {
      const d = Math.hypot(x - vx, z - vz);
      if (d < bd) { bd = d; best = { x: vx, z: vz }; }
    }
  }
  return best;
}
function tapeHit(e) {
  updateNdc(e);
  // сначала измеряем по стене: точка попадания на плоскости стены, а не проекция на пол за стеной
  const wh = raycaster.intersectObjects(wallsGroup.children, true);
  if (wh.length) {
    const pt = wh[0].point;
    const sn = tapeVertexSnap(pt.x, pt.z, 0.45);
    const p = sn || { x: pt.x, z: pt.z };
    return { x: p.x, z: p.z, inside: true, onWall: true };
  }
  const g = groundHit(e);
  if (!g || !g.inside) return null;
  const sn = tapeVertexSnap(g.x, g.z, 0.35);
  return sn ? { x: sn.x, z: sn.z, inside: true } : g;
}
function clearTapeVisual() { if (tapeGroup) { scene.remove(tapeGroup); disposeGroup(tapeGroup); tapeGroup = null; } }
function clearTapeMeasure() { clearTapeVisual(); tapeStart = null; tapeEnd = null; }
function drawTapeMeasure(a, b, preview = false, distOverride = null) {
  clearTapeVisual();
  const d = distOverride != null ? distOverride : Math.hypot(b.x - a.x, b.z - a.z);
  const y = levelBaseY(activeLevel) + 0.06;
  const grp = new THREE.Group(); grp.renderOrder = 60;
  const color = preview ? 0xd97706 : 0xe9001c;
  const lineMat = new THREE.MeshBasicMaterial({ color, depthTest: false, depthWrite: false });
  const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
  const line = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.02, d), 0.018, 0.045), lineMat);
  line.position.set(mx, y, mz); line.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); line.renderOrder = 60; grp.add(line);
  const pointMat = new THREE.MeshBasicMaterial({ color, depthTest: false, depthWrite: false });
  [a, b].forEach(p => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.10, 18), pointMat);
    cap.position.set(p.x, y + 0.03, p.z); cap.renderOrder = 61; grp.add(cap);
  });
  const sp = makeLabelSprite(fmtRu(d, 2) + ' м', { scaleX: 1.55, scaleY: 0.44, font: 36, bg: preview ? 'rgba(255,247,230,0.97)' : 'rgba(255,255,255,0.98)', border: preview ? 'rgba(199,119,0,0.85)' : 'rgba(233,0,28,0.8)' });
  sp.position.set(mx, y + 0.38, mz); sp.renderOrder = 62; grp.add(sp);
  tapeGroup = grp; scene.add(grp);
}
function handleTapeClick(e) {
  const g = tapeHit(e);
  if (!g || !g.inside) { showToast('Кликните внутри участка', 'warn'); return; }
  const p = snapTapePoint(g.x, g.z);
  if (!tapeStart || tapeEnd) {
    clearTapeVisual(); tapeStart = p; tapeEnd = null;
    drawTapeMeasure(p, p, true, 0);
    showToast('Рулетка: первая точка поставлена — кликните вторую');
    syncToolButtons();
    return;
  }
  const d = Math.hypot(p.x - tapeStart.x, p.z - tapeStart.z);
  if (d < 0.02) { showToast('Выберите вторую точку подальше', 'warn'); return; }
  tapeEnd = p;
  drawTapeMeasure(tapeStart, tapeEnd, false, d);
  showToast('Расстояние: ' + fmtRu(d, 2) + ' м');
  syncToolButtons();
}

/* ---------- pointer interaction ---------- */
function isUiTarget(target) {
  return !!(target && target.closest && target.closest('.panel, .topbar, .bottombar, .mobile-tabs, .toast, .wall-panel, .rot-wheel, input, button, select'));
}
function onPointerDown(e) {
  if (walkMode) return;
  if (readOnly) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (isUiTarget(e.target)) return;
  pointerDown = { x: e.clientX, y: e.clientY, moved: false, pointerType: e.pointerType };
  if (shiftAllMode) {
    const gs = groundHit(e);
    if (gs) {
      shiftAllDrag = { sx: gs.x, sz: gs.z, snap: buildShiftSnapshot(), dx: 0, dz: 0, moved: false };
      controls.enabled = false;
      document.body.classList.add('shift-drag');
    }
    e.preventDefault();
    return;
  }
  if (tool === 'hammer') {
    controls.enabled = false; hammering = true; hammerDeleted = 0; hammerChanged = false;
    deleteAtClient(e, true);
    if (hammerDeleted) $('statusPill').innerHTML = 'Кувалда · удалено: ' + hammerDeleted;
    e.preventDefault();
    return;
  }
  if (tool === 'tape') {
    controls.enabled = false;
    e.preventDefault();
    return;
  }
  if (tool === 'led') {
    controls.enabled = false;
    e.preventDefault();
    return;
  }
  if (tool === 'opening') {
    controls.enabled = false;
    updateOpeningGhost(e);
    e.preventDefault();
    return;
  }
  if (tool === 'moveOpening') {
    controls.enabled = false;
    e.preventDefault();
    return;
  }
  if (tool === 'floor') {
    controls.enabled = false;
    const g = groundHit(e);
    if (g && g.inside) {
      const sp = snapFloorPoint(g.x, g.z);
      floorDraw = { x1: sp.x, z1: sp.z, x2: sp.x, z2: sp.z };
      updateFloorPreview();
    }
    e.preventDefault();
    return;
  }
  if (tool === 'floorHole') {
    controls.enabled = false;
    const g = groundHit(e);
    if (g && g.inside) {
      const sp = snapFloorPoint(g.x, g.z);
      holeDraw = { x1: sp.x, z1: sp.z, x2: sp.x, z2: sp.z };
      updateHolePreview();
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
    } else {
      const ho = pickOpening(e);
      const h = ho ? { type: 'opening', id: ho.id } : pickAny(e);
      if (h && h.type === 'opening') {
        selectOpening(h.id);
        const o = state.openings.find(x => x.id === h.id);
        let startY = null, startCursorT = null;
        const hp = wallPointAtClient(e);
        if (o && hp) {
          startY = hp.point.y;
          const pl0 = openingPlacement({ width: o.width || 0.9, height: o.height, sill: o.sill || 0 }, hp.wall, hp.point);
          if (pl0) startCursorT = pl0.t;
        }
        draggingOpening = { id: h.id, moved: false, startSill: o ? (o.sill || 0) : 0, startY, startT: o ? (o.t ?? 0.5) : 0.5, startWallId: o ? o.wallId : null, startCursorT };
        controls.enabled = false;
        e.preventDefault();
        return;
      }
      else if (h && h.type === 'terrace') {
        const t = (state.terraces || []).find(x => x.id === h.id);
        if (t) {
          selectTerrace(t.id);
          const g = groundHit(e);
          dragging = { id: t.id, terr: true, startX: t.x, startZ: t.z, grabX: g ? g.x : t.x, grabZ: g ? g.z : t.z, moved: false };
          controls.enabled = false;
        }
      }
    }
  }
  if (tool === 'place') { updateGhostFromEvent(e); }
  if (tool === 'terrace') { updateTerraceGhost(e); }
  if (tool === 'wall' || tool === 'foundation') { if (wallStart) updateWallPreview(vertexHit(e)); }
}
function onPointerMove(e) {
  if (walkMode) return;
  if (shiftAllDrag) {
    const gs = groundHit(e); if (!gs) return;
    const snap = shiftAllDrag.snap, lim = snap.lim;
    const dx = clamp(gs.x - shiftAllDrag.sx, lim.minDx, lim.maxDx);
    const dz = clamp(gs.z - shiftAllDrag.sz, lim.minDz, lim.maxDz);
    if (Math.abs(dx - shiftAllDrag.dx) > 0.0005 || Math.abs(dz - shiftAllDrag.dz) > 0.0005) {
      shiftAllDrag.dx = dx; shiftAllDrag.dz = dz; shiftAllDrag.moved = true;
      applyShiftDelta(snap, dx, dz);
      rebuildAll(); updateStats();
      const f = (v) => (v >= 0 ? '+' : '') + v.toFixed(2).replace('.', ',');
      const sp = $('statusPill'); if (sp) sp.textContent = `Сдвиг плана: ${f(dx)} / ${f(dz)} м · Esc — выход`;
    }
    if (pointerDown) pointerDown.moved = true;
    return;
  }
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
  if (tool === 'tape' && tapeStart && !tapeEnd && !pointerDown) {
    const g = tapeHit(e);
    if (g && g.inside) drawTapeMeasure(tapeStart, snapTapePoint(g.x, g.z), true);
  }
  if (tool === 'led' && ledMode === 'points' && ledStart && !pointerDown) {
    const g = groundHit(e);
    if (g && g.inside) drawLedPreview(ledStart, { x: g.x, z: g.z });
  }
  if (floorDraw) {
    const g = groundHit(e); if (!g) return;
    const sp = snapFloorPoint(g.x, g.z);
    floorDraw.x2 = sp.x; floorDraw.z2 = sp.z;
    if (pointerDown) pointerDown.moved = true;
    updateFloorPreview();
    return;
  }
  if (holeDraw) {
    const g = groundHit(e); if (!g) return;
    const sp = snapFloorPoint(g.x, g.z);
    holeDraw.x2 = sp.x; holeDraw.z2 = sp.z;
    if (pointerDown) pointerDown.moved = true;
    updateHolePreview();
    return;
  }
  if (draggingOpening) {
    if (!pointerDown || !pointerDown.moved) return;
    draggingOpening.moved = true;
    const d = draggingOpening;
    const o = state.openings.find(x => x.id === d.id); if (!o) return;
    const hit = wallPointAtClient(e);
    let wall = null, point = null;
    if (hit) { wall = hit.wall; point = hit.point; }
    else {
      const h2 = wallHitAtClient(e);
      if (h2) { wall = h2.wall; point = h2.point; }
    }
    if (!wall || !point) return;
    const pl = openingPlacement({ width: o.width || 0.9, height: o.height, sill: o.sill || 0 }, wall, point);
    if (!pl) return;
    let nt = pl.t;
    if (d.startCursorT != null && d.startWallId === wall.id) {
      const len = Math.hypot(wall.x2 - wall.x1, wall.z2 - wall.z1);
      const effW = Math.min(o.width || 0.9, Math.max(0.25, len - 0.06));
      const half = (effW / 2 + 0.02) / len;
      nt = half >= 0.5 ? 0.5 : clamp(d.startT + (pl.t - d.startCursorT), half, 1 - half);
    }
    const isDoor = o.type === 'door' || o.cat === 'doors';
    let ns = o.sill || 0;
    if (!isDoor && d.startY != null) {
      const wh = wallHeightOf(wall); const hh = Math.min(o.height || 2.1, wh - 0.06);
      ns = clamp(d.startSill + (point.y - d.startY), 0.04, Math.max(0.04, wh - hh - 0.03));
    }
    if (o.wallId === wall.id && Math.abs((o.t ?? 0.5) - nt) < 0.0004 && Math.abs((o.sill || 0) - ns) < 0.0004) return;
    if (o.type === 'walldecor') {
      if (o.wallId !== wall.id) o.side = wallSideFromCamera(wall);
      else if (!o.side) o.side = 1;
    }
    o.wallId = wall.id; o.t = nt;
    if (!isDoor) o.sill = ns;
    refreshOpeningGroup(o);
    updateSelectionVisual();
    return;
  }
  if (dragging) {
    if (dragging.terr) {
      if (!pointerDown || !pointerDown.moved) return;
      dragging.moved = true;
      const g = groundHit(e); if (!g) return;
      const t = (state.terraces || []).find(x => x.id === dragging.id); if (!t) return;
      t.x = clamp(dragging.startX + (g.x - dragging.grabX), -HALF, HALF);
      t.z = clamp(dragging.startZ + (g.z - dragging.grabZ), -HALF, HALF);
      rebuildTerraces(); updateSelectionVisual(); return;
    }
    if (!pointerDown || !pointerDown.moved) return;
    dragging.moved = true;
    const g = groundHit(e); if (!g) return;
    const obj = objectById(dragging.id); if (!obj) return;
    const wantX = dragging.startX + (g.x - dragging.grabX), wantZ = dragging.startZ + (g.z - dragging.grabZ);
    let c = null, stackY = null;
    if (cargoModeActive() && dragging.cargo !== false) {
      // в кузове: предмет остаётся внутри борта и упирается в соседние предметы (вплотную, без наложения)
      const tr = currentTruckSpec();
      if (dragging.cargo == null && tr) dragging.cargo = Math.abs(dragging.startX) <= tr.L / 2 && Math.abs(dragging.startZ) <= tr.W / 2;
      if (dragging.cargo) {
        // складские предметы (паллеты, коробки) сами встают на опору под собой
        if (cargoStackable(obj) && !isElevKind(obj.kind)) { const sy = cargoStackTargetY(obj, wantX, wantZ); if (Math.abs(sy - (Number(obj.y) || 0)) > 1e-6) { stackY = sy; } }
        const r = resolveCargoPosition(obj, wantX, wantZ, stackY != null ? stackY : undefined);
        if (r) {
          const back = Math.hypot(r.x - obj.x, r.z - obj.z), want = Math.hypot(wantX - obj.x, wantZ - obj.z);
          c = back > want + 0.02 ? { x: obj.x, z: obj.z } : r; // не «перепрыгиваем» сквозь соседний предмет
          if (c !== r) stackY = null; // откатились — высоту тоже не меняем
        }
      }
    }
    if (!c) c = clampToRoom(wantX, wantZ, obj, { x: obj.x, z: obj.z });
    let nx = c.x, nz = c.z;
    const elev = isElevKind(obj.kind);
    const newY = elev ? (findTableTopAt(nx, nz, obj.id) ?? 0) : (stackY != null ? stackY : (Number(obj.y) || 0));
    if (Math.abs(nx - obj.x) < 0.0001 && Math.abs(nz - obj.z) < 0.0001 && Math.abs(newY - (Number(obj.y) || 0)) < 0.0001) return;
    obj.x = nx; obj.z = nz; obj.y = newY;
    const grp = objectsGroup.children.find(c2 => c2.userData.itemId === obj.id);
    if (grp) grp.position.set(nx, objectBaseY(obj), nz);
    { const nowMs = performance.now(); if (nowMs - lastShadowMark > 110) { lastShadowMark = nowMs; shadowDirty = true; } } // тень при перетаскивании обновляем не чаще 9 раз/с
    updateOutsideHint(nx, nz);
    updateSelectionVisual(); updateInspector(); positionRotationWheel();
    return;
  }
  if (e.pointerType === 'mouse') {
    if (tool === 'place') updateGhostFromEvent(e);
    else if (tool === 'opening') updateOpeningGhost(e);
    else if (tool === 'moveOpening') updateOpeningMoveGhost(e);
    else if (tool === 'wall' && wallStart) {
      const v = vertexHit(e); wallLastPoint = v;
      if (!wallExact) updateWallPreview(v);
    }
  }
}
function onPointerUp(e) {
  if (walkMode) return;
  if (shiftAllDrag) {
    const d = shiftAllDrag; shiftAllDrag = null;
    document.body.classList.remove('shift-drag');
    controls.enabled = true; pointerDown = null;
    if (d.moved && (Math.abs(d.dx) > 0.0005 || Math.abs(d.dz) > 0.0005)) {
      record(); updateInspector();
      const f = (v) => (v >= 0 ? '+' : '') + v.toFixed(2).replace('.', ',');
      showToast(`Вся постройка сдвинута: ${f(d.dx)} / ${f(d.dz)} м`, 'ok');
      const sp = $('statusPill'); if (sp) sp.textContent = 'Сдвиг всей постройки: тяните мышь по плану · Esc — выход';
    }
    return;
  }
  if (hammering) {
    hammering = false; controls.enabled = !isDrawTool(); pointerDown = null;
    if (hammerChanged) { record(); updateStats(); syncInspectorButtons(); showToast('Удалено: ' + hammerDeleted); }
    syncToolButtons();
    return;
  }
  if (holeDraw) {
    const d = holeDraw; holeDraw = null; clearHolePreview();
    controls.enabled = !isDrawTool(); pointerDown = null;
    const x1 = Math.min(d.x1, d.x2), x2 = Math.max(d.x1, d.x2);
    const z1 = Math.min(d.z1, d.z2), z2 = Math.max(d.z1, d.z2);
    const w = x2 - x1, dep = z2 - z1;
    if (w >= 0.1 && dep >= 0.1) {
      state.holes.push({ id: state.nextId++, level: activeLevel, x1, z1, x2, z2 });
      rebuildFloors(); record(); updateStats();
      showToast(`Проём в полу: ${w.toFixed(2).replace('.', ',')} × ${dep.toFixed(2).replace('.', ',')} м`, 'ok');
    } else showToast('Протяните мышь, чтобы задать проём', 'warn');
    syncToolButtons();
    return;
  }
  if (floorDraw) {
    const d = floorDraw; floorDraw = null; clearFloorPreview();
    controls.enabled = !isDrawTool(); pointerDown = null;
    const x1 = Math.min(d.x1, d.x2), x2 = Math.max(d.x1, d.x2);
    const z1 = Math.min(d.z1, d.z2), z2 = Math.max(d.z1, d.z2);
    const w = x2 - x1, dep = z2 - z1;
    if (w >= 0.1 && dep >= 0.1) {
      state.floors.push({ id: state.nextId++, level: activeLevel, x1, z1, x2, z2, mat: currentFloor.id });
      rebuildFloors(); record(); updateStats();
      showToast(`Пол добавлен: ${w.toFixed(2).replace('.', ',')} × ${dep.toFixed(2).replace('.', ',')} м`, 'ok');
    } else showToast('Протяните мышь, чтобы задать площадь пола', 'warn');
    syncToolButtons();
    return;
  }
  if (draggingOpening) {
    const d = draggingOpening; draggingOpening = null; controls.enabled = !isDrawTool(); pointerDown = null;
    if (d.moved) {
      const o = state.openings.find(x => x.id === d.id);
      rebuildWalls();
      rebuildOpenings();
      updateSelectionVisual(); updateInspector(); record();
      showToast((o && o.name ? o.name : 'Проём') + ' перемещён');
    }
    return;
  }
  if (dragging) {
    const d = dragging; dragging = null; controls.enabled = !isDrawTool();
    shadowDirty = true;
    updateOutsideHint(0, 0, true);
    if (d.moved) {
      if (d.terr) { record(); updateInspector(); showToast('Терраса перемещена'); pointerDown = null; return; }
      record();
      const obj = objectById(d.id);
      rebuildRoomLighting();
      if (obj) {
        if (overlapsAny(obj.x, obj.z, obj.kind, obj.scale ?? 1, obj.id)) showToast('Объекты пересекаются', 'warn');
        else showToast((OBJECT_META[obj.kind]?.name || 'Объект') + ' перемещён');
      }
    } else if (!objectById(d.id)) { /* deleted */ }
    pointerDown = null;
    return;
  }
  const wasDown = pointerDown; pointerDown = null;
  if (tool === 'opening' || tool === 'tape' || tool === 'led') controls.enabled = true;
  if (!wasDown || wasDown.moved) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  handleTap(e);
}
function handleTap(e) {
  if (isUiTarget(e.target)) return;
  if (tool === 'tape') { handleTapeClick(e); return; }
  if (tool === 'led') { handleLedClick(e); return; }
  if (tool === 'foundation') { handleFoundationTap(e); return; }
  if (tool === 'terrace') { placeTerraceFromEvent(e); return; }
  if (tool === 'wall') {
    const v = vertexHit(e);
    if (!v || !v.inside) return;
    if (!wallStart) {
      const sp = snapWallStart(v);
      wallStart = { x: sp.x, z: sp.z }; wallExact = null; wallLastPoint = sp;
      $('wallPanel').hidden = false; wallPanelTitle(false); setWallPanelValues(0, 0);
      updateWallPreview({ x: sp.x, z: sp.z }); syncToolButtons();
      showToast(sp.snapped ? 'Начало привязано к углу стены' : 'Начало стены: кликните конец или введите длину в панели');
      return;
    }
    const end = wallExact ? wallEndFromExact(wallStart) : constrainWallEnd(wallStart, v);
    finishWall(end);
    return;
  }
  if (tool === 'opening') {
    placeOpeningFromEvent(e);
    return;
  }
  if (tool === 'moveOpening') {
    if (movingOpening && !movingOpening.pending) updateOpeningMoveGhost(e);
    finishOpeningMove();
    return;
  }
  if (tool === 'place') {
    const g = placementPoint(e);
    if (!g || !g.inside) { showToast('Кликните внутри участка', 'warn'); return; }
    placeObjectAt(g.x, g.z);
    return;
  }
  if (tool === 'eyedropper') {
    const copyObject = (hitObj) => {
      const obj = objectById(hitObj.id); if (!obj) return false;
      const meta = OBJECT_BY_KIND[obj.kind] || (OBJECT_META[obj.kind] ? { id: null, baseW: null, baseL: null } : null);
      const sc = obj.scale ?? 1;
      const hasBase = !!(meta && meta.baseW && meta.baseL);
      const ew = obj.w != null ? obj.w : (hasBase ? meta.baseW * sc : null);
      const el = obj.l != null ? obj.l : (hasBase ? meta.baseL * sc : null);
      const eh = obj.h != null ? obj.h : (hasBase && meta.baseH ? meta.baseH * sc : null);
      currentObject = {
        catalogId: meta ? meta.id : null, kind: obj.kind, color: obj.color,
        w: ew, l: el, h: eh,
        baseW: meta ? meta.baseW : null, baseL: meta ? meta.baseL : null, baseH: meta ? meta.baseH : null,
        weight: obj.weight != null ? obj.weight : (meta && meta.weight != null ? meta.weight : null),
        pitch: obj.pitch != null ? obj.pitch : null,
        scale: hasBase ? 1 : sc
      };
      ghostRot = obj.rot || 0; ghostScale = hasBase ? 1 : sc;
      clearSelection(); setTool('place');
      showToast('Скопирован предмет: ' + (OBJECT_META[obj.kind]?.name || 'объект') + ' · цвет, габариты и вес — ставьте сколько нужно, Esc — завершить');
      return true;
    };
    const directHit = pickObject(e);
    if (directHit && copyObject(directHit)) return;
    const h = pickAny(e);
    if (!h) { showToast('Кликните по любому предмету, стене, полу, двери или окну', 'warn'); return; }
    if (h.type === 'object') { if (copyObject(h)) return; }
    if (h.type === 'opening') {
      const o = state.openings.find(x => x.id === h.id);
      const item = o ? CATALOG.find(x => (x.cat === 'doors' || x.cat === 'windows') && x.style === o.style) : null;
      if (item) { currentOpening = item; clearSelection(); setTool('opening'); showToast('Скопирован проём: ' + item.name); return; }
    }
    if (h.type === 'floor') {
      const f = state.floors.find(x => x.id === h.id);
      const fid = f ? f.mat : null;
      if (fid && FLOOR_BY_ID[fid]) { currentFloor = FLOOR_BY_ID[fid]; clearSelection(); setTool('floor'); showToast('Скопирован пол: ' + currentFloor.name); return; }
    }
    if (h.type === 'wall') {
      const w = state.walls.find(x => x.id === h.id);
      const wc = w?.finish ? CATALOG.find(x => x.cat === 'walls' && (x.id === w.finish || x.finish === w.finish)) : CATALOG.find(x => x.cat === 'walls' && x.color === w?.color && !x.finish);
      if (wc) { currentWall = wc; clearSelection(); setTool('wall'); showToast('Скопирована стена: ' + wc.name); return; }
    }
    showToast('Кликните по предмету, полу, стене, двери или окну', 'warn');
    return;
  }
  if (tool === 'hammer') {
    const hit = pickAny(e);
    if (!hit) { showToast('Кликните по объекту, стене или полу', 'warn'); return; }
    if (hit.type === 'object') {
      state.objects = state.objects.filter(o => o.id !== hit.id);
      if (selectedId === hit.id) selectedId = null;
      rebuildObjects(); updateSelectionVisual(); record(); updateStats(); updateInspector(); showToast('Объект удалён');
    } else if (hit.type === 'opening') {
      state.openings = state.openings.filter(o => o.id !== hit.id);
      if (selectedOpeningId === hit.id) selectedOpeningId = null;
      rebuildWalls(); rebuildOpenings(); updateSelectionVisual(); record(); updateStats(); updateInspector(); showToast('Проём удалён');
    } else if (hit.type === 'wall') {
      state.walls = state.walls.filter(w => w.id !== hit.id);
      state.openings = state.openings.filter(o => o.wallId !== hit.id);
      if (selectedWallId === hit.id) selectedWallId = null;
      rebuildWalls(); rebuildOpenings(); updateSelectionVisual(); record(); updateStats(); updateInspector(); showToast('Стена удалена');
    } else if (hit.type === 'floor') {
      state.floors = state.floors.filter(f => f.id !== hit.id); if (selectedFloorKey === hit.id) selectedFloorKey = null;
      rebuildFloors(); updateSelectionVisual(); record(); updateStats(); updateInspector(); showToast('Пол удалён');
    } else if (hit.type === 'terrace') {
      state.terraces = (state.terraces || []).filter(t => t.id !== hit.id);
      rebuildTerraces(); record(); updateStats(); updateInspector(); showToast('Терраса удалена');
    }
    return;
  }
  if (tool === 'select') {
    const hit = pickAny(e);
    if (!hit) clearSelection();
    else if (hit.type === 'object') selectObject(hit.id);
    else if (hit.type === 'wall') selectWall(hit.id);
    else if (hit.type === 'floor') selectFloor(hit.id);
    else if (hit.type === 'opening') selectOpening(hit.id);
    else if (hit.type === 'foundation') selectFoundation(hit.id);
    else if (hit.type === 'terrace') selectTerrace(hit.id);
  }
}

renderer.domElement.addEventListener('pointerdown', onPointerDown, true);
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('pointerup', onPointerUp);
window.addEventListener('pointercancel', () => { pointerDown = null; dragging = null; draggingOpening = null; floorDraw = null; holeDraw = null; shiftAllDrag = null; document.body.classList.remove('shift-drag'); clearFloorPreview(); clearHolePreview(); hammering = false; controls.enabled = !isDrawTool(); });
renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
renderer.domElement.addEventListener('dblclick', (e) => {
  if (walkMode || readOnly || tool !== 'select') return;
  const ho = pickOpening(e);
  let id = ho ? ho.id : null;
  if (id == null) { const h = pickAny(e); if (h && h.type === 'opening') id = h.id; }
  if (id == null) return;
  const o = state.openings.find(x => x.id === id); if (!o || !openingOperable(o)) return;
  selectOpening(o.id);
  toggleOpeningOpen(o.id);
});

['buildWallM', 'buildWallCm', 'buildWallAngle', 'buildWallHM', 'buildWallHCm'].forEach(id => {
  $(id).addEventListener('input', () => {
    if (!wallStart) return;
    wallExact = readBuildWallExact();
    if (tool === 'foundation') {
      const e2 = wallEndFromExact(wallStart);
      drawFndPreview((fndPts && fndPts.length) ? fndPts : [[wallStart.x, wallStart.z]], { x: e2.x, z: e2.z });
      return;
    }
    drawWallGhost(wallEndFromExact(wallStart));
  });
  $(id).addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && wallStart) {
      e.preventDefault(); wallExact = readBuildWallExact();
      if (tool === 'foundation') foundationStep(wallEndFromExact(wallStart)); else finishWall(wallEndFromExact(wallStart));
    }
  });
});
$('buildWallBtn').addEventListener('click', () => {
  if (!wallStart) return;
  wallExact = readBuildWallExact();
  if (tool === 'foundation') { foundationStep(wallEndFromExact(wallStart)); return; }
  finishWall(wallEndFromExact(wallStart));
});

/* ---------- keyboard ---------- */
window.addEventListener('keydown', (e) => {
  if (welcomeIsOpen()) {
    if (e.key === 'Escape') { e.preventDefault(); closeWelcome(true); }
    else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); $('wlNext').click(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); if (welcomeIndex > 0) { welcomeIndex--; renderWelcome(); } }
    return;
  }
  if (walkMode) {
    if (e.key === 'Escape') { e.preventDefault(); exitWalk(); return; }
    const wk = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift', 'ц', 'ф', 'ы', 'в'].includes(wk)) { walkKeys[wk] = true; e.preventDefault(); }
    return;
  }
  const tag = (e.target && e.target.tagName || '').toLowerCase();
  if (!$('shareModal').hidden) {
    if (e.key === 'Escape') { e.preventDefault(); closeShareModal(); }
    return;
  }
  if (!$('calcModal').hidden) {
    if (e.key === 'Escape') { e.preventDefault(); closeCalc(); }
    return;
  }
  if (!$('projectsModal').hidden) {
    if (e.key === 'Escape') { e.preventDefault(); closeProjects(); }
    return;
  }
  if (readOnly) return;
  if (tag === 'input' || tag === 'textarea' || tag === 'select') {
    if (e.key === 'Escape') e.target.blur();
    return;
  }
  const k = e.key.toLowerCase();
  if (shiftAllMode) {
    if (k === 'escape') { e.preventDefault(); exitShiftAll(false); return; }
    if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
    if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); redo(); return; }
    return;
  }
  if (k === 'arrowup' || k === 'arrowdown') {
    e.preventDefault();
    raiseSelectedObject(k === 'arrowup' ? 1 : -1, e.shiftKey ? 0.5 : 0.1);
    return;
  }
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
  if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); redo(); return; }
  if ((e.ctrlKey || e.metaKey) && k === 'd') { e.preventDefault(); duplicateSelected(); return; }
  if (k === 'escape') {
    if (tool === 'moveOpening') { clearOpeningGhost(); movingOpening = null; setTool('select'); if (selectedOpeningId) selectOpening(selectedOpeningId); showToast('Перемещение отменено'); return; }
    if (tool === 'foundation' && (fndPts || wallStart)) { fndPts = null; wallStart = null; wallExact = null; clearFndPreview(); clearWallHelpers(); hideWallPanel(); syncToolButtons(); showToast('Построение фундамента отменено'); return; }
    if (wallStart) { wallStart = null; wallExact = null; clearWallHelpers(); hideWallPanel(); syncToolButtons(); showToast('Построение стены отменено'); return; }
    if (document.querySelector('.panel.open')) { closeMobilePanels(); return; }
    if (tool !== 'select') { setTool('select'); return; }
    selectObject(null); return;
  }
  if (k === 'h' || k === 'р') { setTool('select'); return; }
  if (k === 'g' || k === 'п') { gridVisible = !gridVisible; updateGroundGrid(); showToast(gridVisible ? 'Сетка показана' : 'Сетка скрыта (G — вернуть)'); return; }
  if (k === 'b' || k === 'и') { setTool('wall'); return; }
  if (k === 'f' || k === 'а') { setTool('floor'); return; }
  if (k === 'e' || k === 'у') { setTool('eyedropper'); return; }
  if (k === 'k' || k === 'л') { setTool('hammer'); return; }
  if (k === 'm' || k === 'ь') { setTool('tape'); return; }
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


/* ---------- demo / init ---------- */
function demoState() {
  if (CARGO_MODE) return { walls: [], floors: [], openings: [], objects: [], nextId: 1 };
  const walls = [], floors = [], objects = [];
  let id = 1;
  const wallColor = '#e4dac8';
  const rect = [[-3, -3, 4, -3], [4, -3, 4, 4], [4, 4, -3, 4], [-3, 4, -3, -3]];
  rect.forEach(([x1, z1, x2, z2]) => walls.push({ id: id++, x1, z1, x2, z2, color: wallColor }));
  floors.push({ id: id++, x1: -3, z1: -3, x2: 4, z2: 4, mat: 'floor_oak' });
  const openings = [
    { id: id++, cat: 'doors', type: 'door', style: 'office_glass', name: 'Дверь офисная стеклянная', color: '#2b2d31', width: 0.9, height: 2.1, sill: 0, wallId: 1, t: 0.28 },
    { id: id++, cat: 'windows', type: 'window', style: 'panoramic', name: 'Окно панорамное', color: '#34383d', width: 2.0, height: 1.45, sill: 0.85, wallId: 4, t: 0.5 }
  ];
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
  objects.push({ id: id++, kind: 'monitor_27', x: cellCenter(25) + 0.02, z: cellCenter(24) - 0.06, rot: 0, scale: 1, y: 0.795, color: OBJECT_META.monitor_27.color });
  return { walls, floors, openings, objects, nextId: id };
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
  selectedId = null; selectedWallId = null; selectedFloorKey = null; selectedOpeningId = null;
  displayAllLevels = false;
  const alignedFloors = snapExistingFloorsToWalls();
  rebuildAll(); updateInspector(); initHistory();
  if (alignedFloors) dirty = true;
  if (window.innerWidth > 900) {
    $('catalogPanel').classList.remove('open'); $('inspectorPanel').classList.remove('open');
  }
  updateLevelButtons();
  resetCamera();
  setTool('select');
  renderCatalog();
  if (CARGO_MODE && !state.truck) {
    const tplTruck = CATALOG.find(x => x.id === 'truck_universal');
    if (tplTruck) { applyTruckTemplate(tplTruck); dirty = false; initHistory(); }
  }
}

/* ---------- resize / render ---------- */
let lastMobileLayout = window.innerWidth <= 900;
function resize() {
  workspaceRectCache = null;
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
  if (walkMode) {
    updateWalk(dt);
  } else {
    controls.update();
    if (ghostGroup && tool === 'place') {
      ghostGroup.rotation.y = deg(ghostRot);
      ghostGroup.scale.setScalar(ghostScale);
    }
    positionRotationWheel();
    updateWallTransparency();
  }
  if (openingAnims.size) {
    const now = performance.now();
    for (const [id, an] of openingAnims) {
      const k = Math.min(1, (now - an.start) / an.dur);
      const e = k * k * (3 - 2 * k);
      applyOpeningPose(an.g, an.from + (an.to - an.from) * e, an.swing);
      if (k >= 1) openingAnims.delete(id);
    }
    shadowDirty = true;
  }
  updatePlanSymbols();
  if (shadowDirty) { shadowDirty = false; renderer.shadowMap.needsUpdate = true; }
  renderer.render(scene, camera);
}

/* ---------- autosave ---------- */
autosaveTimer = setInterval(() => {
  if (dirty && !readOnly) {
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
  if (dirty && !readOnly) { try { localStorage.setItem(STORAGE_KEY, snapshot()); } catch (_) {} }
});

/* ---------- приветственный экран / обучение ---------- */
const WELCOME_SEEN_KEY = 'um_welcome_v1_seen';
const WELCOME_STEPS = [
  {
    kicker: 'Добро пожаловать',
    title: 'Планировщик пространства',
    text: 'Это бесплатный 3D-планировщик: расставьте мебель в офисе или кабинете, постройте этажи и даже загрузите кузов грузовика. Всё работает прямо в браузере — без регистрации и установки, а работа сохраняется автоматически.',
    tips: ['3D-сцена обновляется мгновенно', 'Работает на компьютере, планшете и телефоне', 'Проект можно отправить ссылкой или сохранить в PDF'],
  },
  {
    kicker: 'Шаг 1 из 8',
    title: 'Слева — каталог',
    text: 'В каталоге 18 разделов и более 470 предметов: готовые комнаты, стены, полы, двери, окна, мебель, кузова грузовиков, склад, свет, декор и другое. Щёлкните раздел, чтобы открыть его, выберите предмет и кликните по плану.',
    tips: ['Поиск работает внутри раздела', 'Кнопка «☰ Каталог» скрывает и показывает панель'],
  },
  {
    kicker: 'Шаг 2 из 8',
    title: 'Комната в один клик',
    text: 'Раздел «Комнаты» — 10 готовых шаблонов: кабинет руководителя, спальня, гостиная, кухня, ванная, детская, переговорная, приёмная, склад, гардеробная. Выберите комнату — на плане сразу появятся стены, пол, дверь, окна и мебель.',
    tips: ['Выберите стену комнаты — в инспекторе можно изменить длину, ширину и высоту, а стены, пол и расстановка подстроятся сами'],
  },
  {
    kicker: 'Шаг 3 из 8',
    title: 'Стены, полы, двери, окна',
    text: '«Стена» (B): клик — начало, второй клик — конец; или введите точную длину и угол в панели сверху. «Пол» (F): протяните прямоугольник по диагонали. Дверь или окно: выберите в каталоге и кликните по стене — проём встанет точно в это место.',
    keys: [['B', 'Стена'], ['F', 'Пол'], ['Esc', 'Отменить инструмент']],
  },
  {
    kicker: 'Шаг 4 из 8',
    title: 'Мебель и декор',
    text: 'Выберите предмет в каталоге и кликните по плану — он появится в этой точке. Перетаскивайте мышью, поворачивайте колесом «ВРАЩАЙТЕ» под предметом или клавишей R. Настольные предметы (мониторы, лампы, декор) сами встанут на стол, настенные — на стену.',
    tips: ['После установки режим остаётся активным — ставьте несколько подряд, пока не нажмёте Esc'],
    keys: [['R', 'Поворот 90°'], ['Ctrl+D', 'Копия'], ['↑ ↓', 'Поднять / опустить'], ['Delete', 'Удалить']],
  },
  {
    kicker: 'Шаг 5 из 8',
    title: 'Инспектор справа',
    text: 'Кликните по объекту — справа откроются его параметры: точные размеры в метрах и сантиметрах, координаты X/Z, поворот, масштаб, цвет и вес. Для стены — длина, угол, высота и обои (100 рисунков).',
    tips: ['Размеры вводятся в метрах и сантиметрах — как в жизни', 'Кнопка «Дублировать» или Ctrl+D создаёт копию объекта'],
  },
  {
    kicker: 'Шаг 6 из 8',
    title: 'Этажи, крыши и кузова',
    text: 'Переключатель «1 этаж / 2 этаж» — второй уровень с перекрытием; «Подложка» показывает контуры нижнего этажа, лестницы соединяют уровни, «Крыши» ставятся на стены. Раздел «Грузовики» загружает кузов: грузите внутрь мебель и паллеты — система следит за паллетоместами и весом, а предметы не проходят друг сквозь друга.',
    tips: ['В кузове предметы останавливаются вплотную друг к другу и к бортам'],
  },
  {
    kicker: 'Шаг 7 из 8',
    title: 'Сохранить и поделиться',
    text: 'Работа автосохраняется в этом браузере. «Сохранить» и «Проекты» — именные проекты; «Ссылка» — отправить проект на просмотр (получатель сможет только смотреть и вращать камеру); «Экспорт» — скачать PDF-план, «Импорт» — загрузить JSON. «3D-прогулка» — вид от первого лица, «Сверху» — план сверху, «Калькулятор» считает обои, плитку и ламинат.',
    keys: [['Сохранить', 'проект в браузере'], ['Ссылка', 'просмотр по ссылке'], ['Экспорт', 'PDF-план']],
  },
  {
    kicker: 'Шаг 8 из 8',
    title: 'Горячие клавиши',
    text: 'Всё как в 3D-редакторах — мышь и клавиатура работают вместе. Подсказка всегда видна в нижней строке, а этот экран можно открыть заново кнопкой «Помощь» вверху.',
    keys: [['H', 'Выбор'], ['B', 'Стена'], ['F', 'Пол'], ['M', 'Рулетка'], ['E', 'Пипетка'], ['K', 'Кувалда'], ['R', 'Поворот 90°'], ['Ctrl+Z', 'Отменить'], ['Ctrl+Y', 'Повторить'], ['Ctrl+D', 'Дублировать'], ['↑ ↓', 'Поднять / опустить'], ['Shift', 'Шаг 0.5 м'], ['Delete', 'Удалить'], ['Esc', 'Снять инструмент'], ['Alt+ЛКМ / СКМ', 'Вращать камеру'], ['ПКМ', 'Сдвиг'], ['Колесо', 'Зум']],
  }
];
if (CARGO_MODE) {
  WELCOME_STEPS.length = 0;
  WELCOME_STEPS.push(
    { kicker: 'Добро пожаловать', title: '3D-загрузка кузова', text: 'Это 3D-схема загрузки грузовика: выберите кузов и расставьте в нём грузы — паллеты, коробки, мотоциклы, технику и вещи. Всё работает прямо в браузере без регистрации, работа сохраняется автоматически.', tips: ['Сцена обновляется мгновенно', 'Работает на компьютере, планшете и телефоне', 'Расстановку можно сохранить ссылкой или выгрузить в PDF'] },
    { kicker: 'Шаг 1 из 3', title: 'Выберите кузов', text: 'Слева — каталог. Раздел «Грузовики · макеты»: фургоны Atego, ISUZU, MAN, Sprinter, тент, рефрижератор, изотермический, открытый борт, трал, контейнеры 20′ и 40′. Внизу — «Универсальный кузов»: он уже открыт на сцене, его длину, ширину и высоту можно менять в инспекторе справа.', tips: ['Сверху показывается загрузка: объём, вес и паллетоместа'], keys: [['ЛКМ', 'выбрать'], ['ПКМ', 'вращать камеру']] },
    { kicker: 'Шаг 2 из 3', title: 'Расставьте груз в кузове', text: 'Откройте «Склад» — евро- и американские паллеты, квадратные коробки; «Транспорт» — мотоциклы, квадроциклы, снегоходы, багги; «Техника и быт», «Мебель», «Декор» — тоже груз. Выберите предмет и кликните по полу кузова — он встанет в эту точку. Предметы можно перетаскивать мышью.', tips: ['После установки режим остаётся активным — ставьте несколько подряд, пока не нажмёте Esc', 'Колесо мыши — зум, ПКМ — вращение камеры'], keys: [['R', 'поворот на 90°'], ['K', 'кувалда — удалить'], ['Esc', 'отмена инструмента']] },
    { kicker: 'Шаг 3 из 3', title: 'Проверка и сохранение', text: 'Выберите предмет на плане — справа появятся его размеры, вес и поворот. Следите за счётчиком «Паллетомест» и весом над сценой. «Сохранить» даёт ссылку на расстановку, «Экспорт» — PDF.', tips: ['«Очистить» — начать загрузку заново'] }
  );
  try {
    const sb = document.querySelector('.wl-side-brand'); if (sb) sb.innerHTML = '<b>ПЛАНЕР 3Д</b><br>3D-загрузка кузова';
    const lg = document.querySelector('.wl-logo span'); if (lg) lg.textContent = 'ПЛАНЕР 3Д · 3D планирование';
    const bsub = document.querySelector('.brand-sub'); if (bsub) bsub.textContent = 'Логистика · 3D планирование';
  } catch (_) {}
}
let welcomeIndex = 0;
function welcomeIsOpen() { return !!$('welcomeScreen') && !$('welcomeScreen').hidden; }
function renderWelcome() {
  const step = WELCOME_STEPS[welcomeIndex];
  $('wlKicker').textContent = step.kicker;
  $('wlTitle').textContent = step.title;
  $('wlText').textContent = step.text;
  const tipsEl = $('wlTips');
  tipsEl.innerHTML = '';
  (step.tips || []).forEach(t => { const li = document.createElement('li'); li.textContent = t; tipsEl.appendChild(li); });
  tipsEl.hidden = !(step.tips && step.tips.length);
  const keysEl = $('wlKeys');
  keysEl.innerHTML = '';
  (step.keys || []).forEach(([k, label]) => {
    const span = document.createElement('span'); span.className = 'wl-key';
    const kb = document.createElement('kbd'); kb.textContent = k;
    span.appendChild(kb); span.appendChild(document.createTextNode(label));
    keysEl.appendChild(span);
  });
  keysEl.hidden = !(step.keys && step.keys.length);
  const dots = $('wlDots');
  dots.innerHTML = '';
  WELCOME_STEPS.forEach((_, i) => {
    const d = document.createElement('button'); d.type = 'button';
    d.className = 'wl-dot' + (i === welcomeIndex ? ' active' : '');
    d.setAttribute('role', 'tab');
    d.setAttribute('aria-label', 'Шаг ' + (i + 1));
    d.setAttribute('aria-selected', i === welcomeIndex ? 'true' : 'false');
    d.addEventListener('click', () => { welcomeIndex = i; renderWelcome(); });
    dots.appendChild(d);
  });
  $('wlPrev').hidden = welcomeIndex === 0;
  $('wlNext').textContent = welcomeIndex === WELCOME_STEPS.length - 1 ? 'Начать работу ✓' : 'Далее →';
  const body = $('wlBody');
  body.classList.remove('wl-in'); void body.offsetWidth; body.classList.add('wl-in');
  body.scrollTop = 0;
}
function openWelcome(index = 0) {
  welcomeIndex = Math.max(0, Math.min(WELCOME_STEPS.length - 1, index));
  $('welcomeScreen').hidden = false;
  renderWelcome();
  setTimeout(() => { try { $('wlNext').focus({ preventScroll: true }); } catch (_) {} }, 90);
}
function closeWelcome(markSeen = true) {
  $('welcomeScreen').hidden = true;
  if (markSeen) { try { localStorage.setItem(WELCOME_SEEN_KEY, '1'); } catch (_) {} }
  try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (_) {}
}
function maybeShowWelcome() {
  if (readOnly) return;
  let seen = false;
  try { seen = !!localStorage.getItem(WELCOME_SEEN_KEY); } catch (_) {}
  if (!seen) setTimeout(() => { if (!welcomeIsOpen()) openWelcome(0); }, 650);
}
$('wlNext').addEventListener('click', () => {
  if (welcomeIndex >= WELCOME_STEPS.length - 1) {
    closeWelcome(true);
    showToast('Приятной работы! Подсказку можно открыть кнопкой «Помощь»');
    return;
  }
  welcomeIndex++; renderWelcome();
});
$('wlPrev').addEventListener('click', () => { if (welcomeIndex > 0) { welcomeIndex--; renderWelcome(); } });
$('wlSkip').addEventListener('click', () => closeWelcome(true));
$('btnHelp').addEventListener('click', () => openWelcome(0));

/* ---------- start ---------- */
renderCatalogMenu();
updateWallsModeUi();
(async () => {
  let shared = false;
  const payload = getSharePayloadFromHash();
  if (payload) {
    try { shared = await loadSharedFromUrl(payload); }
    catch (err) { console.error(err); setTimeout(() => showToast('Не удалось открыть проект по ссылке: ' + (err && err.message ? err.message : 'ошибка'), 'error'), 700); }
  }
  if (!shared) { setCatalogVisible(true); initState(); maybeShowWelcome(); }
  animate();
})();

/* ================== ИМПОРТ ПЛАНА: загрузка чертежа → распознавание стен → индикатор готовности ================== */
const PlanImport = (() => {
  const el = id => document.getElementById(id);
  let img = null, segs = [], maxLen = 1, busy = false, baseCv = null, editDrag = null, detOpenings = [], detBBox = null, manRooms = [], manOps = [], planTool = 'wall';
  const tick = (ms = 30) => new Promise(r => setTimeout(r, ms));
  function setProg(p, text) {
    const w = el('planProgressWrap'); if (w) w.hidden = false;
    const b = el('planBar'), pc = el('planPct'), st = el('planSteps');
    if (b) b.style.width = Math.max(0, Math.min(100, p)) + '%';
    if (pc) pc.textContent = Math.round(p) + '%';
    if (st && text) st.textContent = text;
  }
  function open() {
    const m = el('planModal'); if (!m) return; m.hidden = false;
    if (activeLevel !== 0) { showToast('План строится на 1 этаже — переключил на 1 этаж', 'warn'); }
    el('planProgressWrap').hidden = true; el('planCanvas').style.display = 'none'; { const pt0 = el('planTools'); if (pt0) pt0.hidden = true; }
    el('planScaleRow').hidden = true; el('planBuild').hidden = true;
    el('planFileName').textContent = ''; el('planFile').value = '';
    img = null; segs = []; maxLen = 1; baseCv = null; manRooms = []; manOps = []; planTool = 'wall'; editDrag = null;
  }
  function close() { const m = el('planModal'); if (m) m.hidden = true; }
  function loadFile(file) {
    if (!file) return;
    el('planFileName').textContent = file.name || 'план';
    setProg(2, 'Читаем файл…');
    const fr = new FileReader();
    fr.onload = () => {
      const im = new Image();
      im.onload = () => { img = im; analyze(); };
      im.onerror = () => setProg(0, 'Не удалось прочитать изображение');
      im.src = fr.result;
    };
    fr.onerror = () => setProg(0, 'Не удалось открыть файл');
    fr.readAsDataURL(file);
  }
  function components(mark, W, H, horiz, maxThick, minRun) {
    const seen = new Uint8Array(W * H), out = [], stack = [];
    for (let i = 0; i < W * H; i++) {
      if (!mark[i] || seen[i]) continue;
      stack.length = 0; stack.push(i); seen[i] = 1;
      let x0 = W, x1 = 0, y0 = H, y1 = 0, cnt = 0;
      while (stack.length) {
        const p = stack.pop(), px = p % W, py = (p - px) / W; cnt++;
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
        if (px > 0 && mark[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; stack.push(p - 1); }
        if (px < W - 1 && mark[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; stack.push(p + 1); }
        if (py > 0 && mark[p - W] && !seen[p - W]) { seen[p - W] = 1; stack.push(p - W); }
        if (py < H - 1 && mark[p + W] && !seen[p + W]) { seen[p + W] = 1; stack.push(p + W); }
      }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      const thickness = horiz ? bh : bw, length = horiz ? bw : bh;
      if (thickness < 3 || thickness > maxThick) continue;
      if (length < minRun) continue;
      if (cnt / (bw * bh) < 0.5) continue;
      if (horiz) out.push({ x1: x0, y1: (y0 + y1) / 2, x2: x1, y2: (y0 + y1) / 2, t: thickness });
      else out.push({ x1: (x0 + x1) / 2, y1: y0, x2: (x0 + x1) / 2, y2: y1, t: thickness });
    }
    return out;
  }
  function mergeCollinear(list, horiz, gapMax) {
    list.sort((a, b) => (horiz ? a.y1 - b.y1 : a.x1 - b.x1));
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j];
        const pa = horiz ? a.y1 : a.x1, pb = horiz ? b.y1 : b.x1;
        if (Math.abs(pa - pb) > 8) continue;
        const a0 = horiz ? a.x1 : a.y1, a1 = horiz ? a.x2 : a.y2, b0 = horiz ? b.x1 : b.y1, b1 = horiz ? b.x2 : b.y2;
        const gap = Math.max(a0, b0) - Math.min(a1, b1);
        if (gap > gapMax) continue;
        const s = Math.min(a0, b0), e = Math.max(a1, b1), pos = (pa + pb) / 2;
        list[i] = horiz ? { x1: s, y1: pos, x2: e, y2: pos, t: Math.max(a.t, b.t) } : { x1: pos, y1: s, x2: pos, y2: e, t: Math.max(a.t, b.t) };
        list.splice(j, 1); changed = true; j = i;
      }
    }
    return list;
  }
  function scanDir(mask, W, H, horiz, minRun, maxThick, fillMin) {
    const n = horiz ? H : W, len = horiz ? W : H;
    let active = [], clusters = [];
    for (let a = 0; a < n; a++) {
      const runs = []; let st = -1;
      for (let b = 0; b <= len; b++) {
        const on = b < len && (horiz ? mask[a * W + b] : mask[b * W + a]);
        if (on && st < 0) st = b;
        else if (!on && st >= 0) { if (b - st >= minRun) runs.push([st, b - 1]); st = -1; }
      }
      const next = [], used = new Set();
      for (const c of active) {
        let best = -1, bestOv = 0;
        for (let r = 0; r < runs.length; r++) {
          if (used.has(r)) continue;
          const ov = Math.min(c.a1, runs[r][1]) - Math.max(c.a0, runs[r][0]) + 1;
          if (ov > bestOv) { bestOv = ov; best = r; }
        }
        if (best >= 0 && bestOv >= Math.min(minRun * 0.5, c.a1 - c.a0 + 1)) {
          used.add(best); c.a0 = Math.min(c.a0, runs[best][0]); c.a1 = Math.max(c.a1, runs[best][1]); c.y1 = a; next.push(c);
        }
      }
      for (let r = 0; r < runs.length; r++) if (!used.has(r)) { const c = { a0: runs[r][0], a1: runs[r][1], y0: a, y1: a }; clusters.push(c); next.push(c); }
      active = next;
    }
    const out = [];
    for (const c of clusters) {
      const t = c.y1 - c.y0 + 1, L = c.a1 - c.a0 + 1;
      if (t < 3 || t > maxThick || L < minRun) continue;
      // проверка плотности тёмных пикселей в полосе: отсекает текст, размерные линии, мебель
      if (fillMin) {
        let darkN = 0, tot = 0;
        if (horiz) { for (let y = c.y0; y <= c.y1; y++) for (let x = c.a0; x <= c.a1; x++) { tot++; if (mask[y * W + x]) darkN++; } }
        else { for (let y = c.a0; y <= c.a1; y++) for (let x = c.y0; x <= c.y1; x++) { tot++; if (mask[y * W + x]) darkN++; } }
        if (tot && darkN / tot < fillMin) continue;
      }
      const pos = (c.y0 + c.y1) / 2;
      if (horiz) out.push({ x1: c.a0, y1: pos, x2: c.a1, y2: pos, t });
      else out.push({ x1: pos, y1: c.a0, x2: pos, y2: c.a1, t });
    }
    return out;
  }
  // морфологическое закрытие вдоль вертикали/горизонтали: склеивает двойные тонкие линии стен (контурные планы) в полосу
  function closeDir(mask, W, H, vert, k) {
    const out = new Uint8Array(W * H);
    const n = vert ? W : H, len = vert ? H : W, win = 2 * k + 1;
    const pre = new Int32Array(len + 1);
    for (let a = 0; a < n; a++) {
      // префиксные суммы по линии a
      pre[0] = 0;
      for (let b = 0; b < len; b++) {
        const v = vert ? mask[b * W + a] : mask[a * W + b];
        pre[b + 1] = pre[b] + v;
      }
      // дилатация: есть ли тёмное в окне ±k
      const dil = new Uint8Array(len);
      for (let b = 0; b < len; b++) { const l = Math.max(0, b - k), r = Math.min(len - 1, b + k); dil[b] = pre[r + 1] - pre[l] > 0 ? 1 : 0; }
      // префикс дилатации для эрозии
      const pd = new Int32Array(len + 1);
      for (let b = 0; b < len; b++) pd[b + 1] = pd[b] + dil[b];
      for (let b = 0; b < len; b++) {
        const l = Math.max(0, b - k), r = Math.min(len - 1, b + k);
        if (pd[r + 1] - pd[l] === r - l + 1) { if (vert) out[b * W + a] = 1; else out[a * W + b] = 1; }
      }
    }
    return out;
  }
  function closeGaps(mask, W, H, horiz, k) {
    const out = new Uint8Array(W * H);
    const n = horiz ? H : W, len = horiz ? W : H, pre = new Int32Array(len + 1);
    for (let a = 0; a < n; a++) {
      pre[0] = 0;
      for (let b = 0; b < len; b++) { const v = horiz ? mask[a * W + b] : mask[b * W + a]; pre[b + 1] = pre[b] + v; }
      const dil = new Uint8Array(len);
      for (let b = 0; b < len; b++) { const l = Math.max(0, b - k), r = Math.min(len - 1, b + k); dil[b] = (pre[r + 1] - pre[l]) > 0 ? 1 : 0; }
      const pd = new Int32Array(len + 1);
      for (let b = 0; b < len; b++) pd[b + 1] = pd[b] + dil[b];
      for (let b = 0; b < len; b++) { const l = Math.max(0, b - k), r = Math.min(len - 1, b + k); if (pd[r + 1] - pd[l] === r - l + 1) { if (horiz) out[a * W + b] = 1; else out[b * W + a] = 1; } }
    }
    return out;
  }
  // Помещения: заделываем проёмы → заливаем замкнутые светлые области → комнаты (габариты) + найденные проёмы
  function detectRooms(mask, W, H) {
    const kGap = Math.max(12, Math.round(W * 0.05));
    const ch = closeGaps(mask, W, H, true, kGap), cv = closeGaps(mask, W, H, false, kGap);
    const barrier = new Uint8Array(W * H), added = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) { barrier[i] = (mask[i] || ch[i] || cv[i]) ? 1 : 0; if ((ch[i] || cv[i]) && !mask[i]) added[i] = 1; }
    // проёмы = компоненты добавленных пикселей (заделанные разрывы)
    const gaps = [];
    { const seen = new Uint8Array(W * H), stack = new Int32Array(W * H);
      for (let i = 0; i < W * H; i++) {
        if (!added[i] || seen[i]) continue;
        let top = 0; stack[top++] = i; seen[i] = 1;
        let x0 = W, x1 = 0, y0 = H, y1 = 0, cnt = 0;
        while (top) {
          const p = stack[--top]; const x = p % W, y = (p - x) / W; cnt++;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          if (x > 0 && added[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; stack[top++] = p - 1; }
          if (x < W - 1 && added[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; stack[top++] = p + 1; }
          if (y > 0 && added[p - W] && !seen[p - W]) { seen[p - W] = 1; stack[top++] = p - W; }
          if (y < H - 1 && added[p + W] && !seen[p + W]) { seen[p + W] = 1; stack[top++] = p + W; }
        }
        const bw = x1 - x0 + 1, bh = y1 - y0 + 1, minW = W * 0.02, maxW = W * 0.22;
        if (bw >= bh && bw >= minW && bw <= maxW && bh <= H * 0.08) gaps.push({ axis: 'h', pos: (y0 + y1) / 2, c: (x0 + x1) / 2, width: bw });
        else if (bh > bw && bh >= minW && bh <= maxW && bw <= W * 0.08) gaps.push({ axis: 'v', pos: (x0 + x1) / 2, c: (y0 + y1) / 2, width: bh });
      }
    }
    const seen = new Uint8Array(W * H), stack = new Int32Array(W * H), rooms = [];
    const minArea = W * H * 0.010;
    for (let i = 0; i < W * H; i++) {
      if (barrier[i] || seen[i]) continue;
      let top = 0; stack[top++] = i; seen[i] = 1;
      let minx = W, miny = H, maxx = 0, maxy = 0, cnt = 0, touch = false;
      const limit = W * H; let guard = 0;
      while (top && guard++ < limit * 4) {
        const p = stack[--top]; const x = p % W, y = (p - x) / W; cnt++;
        if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y;
        if (x === 0 || y === 0 || x === W - 1 || y === H - 1) touch = true;
        if (x > 0 && !barrier[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; stack[top++] = p - 1; }
        if (x < W - 1 && !barrier[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; stack[top++] = p + 1; }
        if (y > 0 && !barrier[p - W] && !seen[p - W]) { seen[p - W] = 1; stack[top++] = p - W; }
        if (y < H - 1 && !barrier[p + W] && !seen[p + W]) { seen[p + W] = 1; stack[top++] = p + W; }
      }
      if (touch) continue;
      const rw = maxx - minx + 1, rh = maxy - miny + 1;
      if (cnt < minArea || rw < W * 0.04 || rh < H * 0.04) continue;
      rooms.push({ x0: minx, x1: maxx, y0: miny, y1: maxy });
    }
    return { rooms, gaps };
  }
  // Комнаты → единая сетка стен: координаты граней выравниваются, общие стены комнат склеиваются в одну сплошную стену
  function roomsToSegsGrid(rooms, W, H) {
    const g = Math.max(4, Math.round(Math.min(W, H) * 0.008));
    const cl = (arr, tol) => { arr.sort((a, b) => a - b); const out = []; for (const v of arr) { const c = out.find(o => Math.abs(o.s - v) <= tol); if (c) c.v.push(v); else out.push({ s: v, v: [v] }); } return out.map(c => ({ pos: c.v.reduce((p, q) => p + q, 0) / c.v.length, members: c.v })); };
    const tol = Math.max(8, g * 2);
    const snapAll = (vals) => { const cs = cl(vals.slice(), tol); return vals.map(v => { let best = cs[0].pos, bd = 1e9; for (const c of cs) { const d = Math.abs(c.pos - v); if (d < bd) { bd = d; best = c.pos; } } return best; }); };
    const xsAll = [], ysAll = [];
    for (const r of rooms) { xsAll.push(r.x0 - g, r.x1 + g); ysAll.push(r.y0 - g, r.y1 + g); }
    const xs = snapAll(xsAll), ys = snapAll(ysAll);
    const sm = rooms.map((r, i) => ({ x0: xs[i * 2], x1: xs[i * 2 + 1], y0: ys[i * 2], y1: ys[i * 2 + 1] }));
    const lines = (edges, horiz) => {
      const map = new Map();
      for (const r of sm) {
        const a = r.x0, b = r.x1;
        if (horiz) { for (const y of [r.y0, r.y1]) { const k = Math.round(y * 2) / 2; if (!map.has(k)) map.set(k, []); map.get(k).push([a, b]); } }
        else { for (const x of [r.x0, r.x1]) { const k = Math.round(x * 2) / 2; if (!map.has(k)) map.set(k, []); map.get(k).push([r.y0, r.y1]); } }
      }
      const out = [];
      for (const [k, iv] of map) {
        iv.sort((p, q) => p[0] - q[0]);
        let cur = null;
        for (const [a, b] of iv) {
          if (!cur) { cur = [a, b]; continue; }
          if (a <= cur[1] + tol * 1.5) cur[1] = Math.max(cur[1], b);
          else { out.push(cur); cur = [a, b]; }
        }
        if (cur) out.push(cur);
        for (const [a, b] of out.slice(out.length - (cur ? 1 : 0))) { /* уже добавлено */ }
        // перезапись: собрать заново
      }
      // аккуратно: собрать сегменты по карте
      const segsOut = [];
      for (const [k, iv2] of map) {
        iv2.sort((p, q) => p[0] - q[0]);
        let cur = null;
        for (const [a, b] of iv2) { if (!cur) { cur = [a, b]; continue; } if (a <= cur[1] + tol * 1.5) cur[1] = Math.max(cur[1], b); else { segsOut.push([k, cur[0], cur[1]]); cur = [a, b]; } }
        if (cur) segsOut.push([k, cur[0], cur[1]]);
      }
      return segsOut.map(([k, a, b]) => horiz ? { x1: a, y1: k, x2: b, y2: k, t: 1 } : { x1: k, y1: a, x2: k, y2: b, t: 1 });
    };
    const hs = lines(true, true), vs = lines(false, false);
    // внешний контур: замыкаем периметр — если по краю здания стены нет, добавляем её
    const minx = Math.min(...sm.map(r => r.x0)), maxx = Math.max(...sm.map(r => r.x1)), miny = Math.min(...sm.map(r => r.y0)), maxy = Math.max(...sm.map(r => r.y1));
    const cov = (list, horiz, key, a, b) => {
      let s = 0;
      for (const g of list) {
        if (horiz) { if (Math.abs(g.y1 - key) > Math.max(6, g2)) continue; s += Math.max(0, Math.min(g.x2, b) - Math.max(g.x1, a)); }
        else { if (Math.abs(g.x1 - key) > Math.max(6, g2)) continue; s += Math.max(0, Math.min(g.y2, b) - Math.max(g.y1, a)); }
      }
      return (b - a) > 0 ? s / (b - a) : 1;
    };
    const g2 = g * 1.5;
    if (cov(hs, true, miny, minx, maxx) < 0.6) hs.push({ x1: minx, y1: miny, x2: maxx, y2: miny, t: 1 });
    if (cov(hs, true, maxy, minx, maxx) < 0.6) hs.push({ x1: minx, y1: maxy, x2: maxx, y2: maxy, t: 1 });
    if (cov(vs, false, minx, miny, maxy) < 0.6) vs.push({ x1: minx, y1: miny, x2: minx, y2: maxy, t: 1 });
    if (cov(vs, false, maxx, miny, maxy) < 0.6) vs.push({ x1: maxx, y1: miny, x2: maxx, y2: maxy, t: 1 });
    return [...hs, ...vs];
  }
  function detect(mask, W, H) {
    // 1) основной режим: единая конструкция из помещений (сетка стен по граням комнат)
    const rr = detectRooms(mask, W, H);
    if (rr.rooms.length >= 2) {
      const segsR = roomsToSegsGrid(rr.rooms, W, H);
      if (segsR.length) {
        let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
        for (const s of segsR) { minx = Math.min(minx, s.x1, s.x2); maxx = Math.max(maxx, s.x1, s.x2); miny = Math.min(miny, s.y1, s.y2); maxy = Math.max(maxy, s.y1, s.y2); }
        return { segs: segsR, maxLen: Math.max(maxx - minx, maxy - miny, 1), openings: rr.gaps, bbox: [minx, miny, maxx, maxy], rooms: rr.rooms.length };
      }
    }
    return { segs: [], maxLen: 1, openings: [], bbox: [0, 0, 0, 0], rooms: 0 };
  }
  async function analyze() {
    if (!img || busy) return; busy = true;
    try {
      setProg(5, '1 из 5 · Загружаем план…'); await tick(40);
      const MAXD = 1200, nw = img.naturalWidth || img.width, nh = img.naturalHeight || img.height;
      if (!nw || !nh) { setProg(0, 'Изображение пустое'); return; }
      const k = Math.min(1, MAXD / Math.max(nw, nh));
      const W = Math.max(50, Math.round(nw * k)), H = Math.max(50, Math.round(nh * k));
      const cv = el('planCanvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, W, H);
      setProg(18, '2 из 5 · Анализируем изображение…'); await tick(40);
      const data = ctx.getImageData(0, 0, W, H).data;
      const lum = new Uint8Array(W * H), hist = new Uint32Array(256);
      for (let i = 0, p = 0; i < data.length; i += 4, p++) {
        const g = data[i + 3] < 128 ? 255 : Math.round(data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114);
        lum[p] = g; hist[g]++;
      }
      let total = W * H, sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
      let sumB = 0, wB = 0, best = -1, thr = 128;
      for (let t = 0; t < 256; t++) { wB += hist[t]; if (!wB) continue; const wF = total - wB; if (!wF) break; sumB += t * hist[t]; const mB = sumB / wB, mF = (sum - sumB) / wF; const v = wB * wF * (mB - mF) * (mB - mF); if (v > best) { best = v; thr = t; } }
      thr = Math.max(35, Math.min(175, thr));
      const mask = new Uint8Array(W * H); for (let p = 0; p < W * H; p++) mask[p] = lum[p] < thr ? 1 : 0;
      setProg(36, '3 из 5 · Ищем линии стен…'); await tick(50);
      const res = detect(mask, W, H);
      setProg(64, '4 из 5 · Собираем стены и проёмы…'); await tick(50);
      segs = res.segs; maxLen = res.maxLen; detOpenings = res.openings || []; detBBox = res.bbox || null;
      // снимок плана без разметки — по нему перерисовываем превью после правок
      baseCv = document.createElement('canvas'); baseCv.width = W; baseCv.height = H;
      baseCv.getContext('2d').drawImage(img, 0, 0, W, H);
      redrawPreview();
      cv.style.display = 'block';
      { const pt = el('planTools'); if (pt) pt.hidden = false; setPlanTool('wall'); }
      el('planScaleRow').hidden = false; el('planBuild').hidden = false;
      if (!segs.length) { setProg(100, 'Стены не найдены — попробуйте другой план (ч/б чертёж или обмерный)'); el('planBuild').hidden = true; return; }
      setProg(100, '5 из 5 · Распознано ' + segs.length + ' стен. Правьте превью (клик по линии — удалить, протяните по пустому месту — добавить), задайте масштаб и нажмите «Построить модель»');
      await tick(20);
    } catch (err) {
      setProg(0, 'Ошибка распознавания: ' + (err && err.message ? err.message : err));
    } finally { busy = false; }
  }
  async function build() {
    if (busy || !segs.length) return;
    if (readOnly) { close(); return; }
    busy = true;
    try {
      const lenM = Math.max(1, parseFloat(el('planScaleLen').value) || 10);
      const sc = lenM / Math.max(1, maxLen);
      const conv = segs.map(s => ({ x1: s.x1 * sc, z1: s.y1 * sc, x2: s.x2 * sc, z2: s.y2 * sc }));
      let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
      for (const c of conv) { minX = Math.min(minX, c.x1, c.x2); maxX = Math.max(maxX, c.x1, c.x2); minZ = Math.min(minZ, c.z1, c.z2); maxZ = Math.max(maxZ, c.z1, c.z2); }
      const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
      const lvl = 0;
      // очищаем стены 1 этажа и строим по одной — с индикатором «строительства»
      state.walls = state.walls.filter(w => levelOf(w) !== lvl);
      state.floors = state.floors.filter(f => levelOf(f) !== lvl);
      rebuildWalls(); rebuildFloors && rebuildFloors();
      const r2 = v => Math.round(v * 100) / 100;
      const walls = [];
      for (const c of conv) {
        const w = { id: state.nextId++, level: lvl, x1: r2(c.x1 - cx), z1: r2(c.z1 - cz), x2: r2(c.x2 - cx), z2: r2(c.z2 - cz), color: '#e4dac8', finish: null, h: 2.7 };
        if (Math.hypot(w.x2 - w.x1, w.z2 - w.z1) >= 0.3) walls.push(w);
      }
      const total = walls.length;
      setProg(8, 'Строим стены… 0 из ' + total); await tick(40);
      const chunk = Math.max(1, Math.ceil(total / 3));
      for (let i = 0; i < total; i++) state.walls.push(walls[i]);
      for (let done = 0; done < total; done += chunk) {
        // «строительство»: показываем прогресс, стены появляются крупными партиями
        const shown = Math.min(total, done + chunk);
        state.walls = state.walls.filter(w => levelOf(w) !== lvl);
        for (let k = 0; k < shown; k++) state.walls.push(walls[k]);
        setProg(12 + Math.round(78 * shown / total), 'Строим стены… ' + shown + ' из ' + total);
        await tick(60);
        rebuildWalls();
        await tick(120);
      }
      rebuildWalls();
      // проёмы: окна/двери в стенах по разрывам плана
      try {
        const bb = detBBox || [0, 0, 0, 0]; const pcx = (bb[0] + bb[2]) / 2, pcy = (bb[1] + bb[3]) / 2;
        let nOp = 0;
        for (const op of (manOps.length ? manOps : detOpenings)) {
          const widthM = Math.min(2.6, Math.max(0.55, op.width * sc));
          const kind = op.kind || (widthM <= 1.25 ? 'door' : 'window');
          const px = op.c * sc - pcx * sc, py = op.pos * sc - pcy * sc; // относительно центра (совпадает с cx,cz)
          let bestW = null, bestD = 1e9;
          for (let i = 0; i < walls.length; i++) {
            const w = walls[i];
            if (op.axis === 'h') {
              if (Math.abs(w.z1 - py) > 0.09 || Math.abs(w.z1 - w.z2) > 0.01) continue;
              const a = Math.min(w.x1, w.x2), b2 = Math.max(w.x1, w.x2);
              if (px < a + 0.05 || px > b2 - 0.05) continue;
              const d = Math.min(px - a, b2 - px); if (d < bestD) { bestD = d; bestW = { w, a, b2 }; }
            } else {
              if (Math.abs(w.x1 - px) > 0.09 || Math.abs(w.x1 - w.x2) > 0.01) continue;
              const a = Math.min(w.z1, w.z2), b2 = Math.max(w.z1, w.z2);
              if (py < a + 0.05 || py > b2 - 0.05) continue;
              const d = Math.min(py - a, b2 - py); if (d < bestD) { bestD = d; bestW = { w, a, b2 }; }
            }
          }
          if (!bestW) continue;
          const w = bestW.w;
          const startX = op.axis === 'h' ? Math.min(w.x1, w.x2) : w.x1, startZ = op.axis === 'h' ? w.z1 : Math.min(w.z1, w.z2);
          const t = op.axis === 'h' ? px - startX : py - startZ;
          if (t - widthM / 2 < -0.02 || t + widthM / 2 > Math.abs(op.axis === 'h' ? w.x2 - w.x1 : w.z2 - w.z1) + 0.02) continue;
          if (kind === 'door') state.openings.push({ id: state.nextId++, level: w.level, cat: 'doors', type: 'door', style: 'solid', name: 'Дверь', color: '#2b2d31', width: widthM, height: 2.1, sill: 0, wallId: w.id, t });
          else state.openings.push({ id: state.nextId++, level: w.level, cat: 'windows', type: 'window', style: 'office', name: 'Окно', color: '#2b2d31', width: widthM, height: 1.35, sill: 0.9, wallId: w.id, t });
          nOp++;
        }
        if (nOp) { rebuildWalls(); if (typeof rebuildOpenings === 'function') rebuildOpenings(); }
      } catch (_) {}
      try { addPerimeterFoundation(true); } catch (_) {}
      try { resetCamera(); } catch (_) {}
      record(); updateStats();
      setProg(100, 'Готово: построено стен — ' + total); await tick(500);
      close();
      showToast('План распознан: построено стен ' + total + '. Стены можно двигать, ставить двери, окна и мебель.', 'ok');
    } catch (err) {
      setProg(0, 'Ошибка построения: ' + (err && err.message ? err.message : err));
    } finally { busy = false; }
  }
  function recomputeMaxLen() {
    if (!segs.length) { maxLen = 1; return; }
    let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
    for (const s of segs) { minx = Math.min(minx, s.x1, s.x2); maxx = Math.max(maxx, s.x1, s.x2); miny = Math.min(miny, s.y1, s.y2); maxy = Math.max(maxy, s.y1, s.y2); }
    maxLen = Math.max(maxx - minx, maxy - miny, 1);
    detBBox = [minx, miny, maxx, maxy];
  }
  function redrawPreview() {
    const cv = el('planCanvas'); if (!cv || !baseCv) return;
    const W = cv.width, H = cv.height, ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(baseCv, 0, 0);
    ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#B08D4F'; ctx.lineWidth = Math.max(2, Math.round(W / 420)); ctx.lineCap = 'round';
    ctx.beginPath(); for (const s of segs) { ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); } ctx.stroke();
    // маркеры концов
    ctx.fillStyle = '#B08D4F';
    for (const s of segs) { for (const [x, y] of [[s.x1, s.y1], [s.x2, s.y2]]) { ctx.beginPath(); ctx.arc(x, y, Math.max(2.5, W / 330), 0, 6.283); ctx.fill(); } }
    for (const r of manRooms) {
      ctx.fillStyle = 'rgba(46,125,50,0.10)'; ctx.fillRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0);
      ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = Math.max(2, Math.round(W / 460)); ctx.strokeRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0);
    }
    for (const o of manOps) {
      ctx.strokeStyle = o.kind === 'door' ? '#e07b00' : '#0a84ff'; ctx.lineWidth = Math.max(5, Math.round(W / 210));
      ctx.beginPath();
      if (o.axis === 'h') { ctx.moveTo(o.c - o.width / 2, o.pos); ctx.lineTo(o.c + o.width / 2, o.pos); }
      else { ctx.moveTo(o.pos, o.c - o.width / 2); ctx.lineTo(o.pos, o.c + o.width / 2); }
      ctx.stroke();
    }
    if (editDrag && editDrag.type === 'add' && editDrag.moved) {
      ctx.strokeStyle = '#0a84ff'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(editDrag.x0, editDrag.y0); ctx.lineTo(editDrag.x, editDrag.y); ctx.stroke(); ctx.setLineDash([]);
    }
    const meta = el('planDetMeta');
    if (meta) meta.textContent = 'Стен: ' + segs.length + (manRooms.length ? ' · комнат вручную: ' + manRooms.length : '') + (manOps.length ? ' · проёмов вручную: ' + manOps.length : '') + ' · «Стены»: протяни по пустому — добавить стену, клик по линии — удалить, тяни за точку — поправить конец. «Комната»: протяни прямоугольник (стены пересоберутся). «Дверь»/«Окно»: протяни по стене. «Стёрка»: клик по объекту.';
  }
  function distToSeg(px, py, s) {
    const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L2 = dx * dx + dy * dy || 1;
    let t = ((px - s.x1) * dx + (py - s.y1) * dy) / L2; t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (s.x1 + dx * t), py - (s.y1 + dy * t));
  }
  function canvasPt(e) {
    const cv = el('planCanvas'); const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (cv.width / r.width), y: (e.clientY - r.top) * (cv.height / r.height) };
  }
  function bindEdit() {
    const cv = el('planCanvas'); if (!cv) return;
    cv.addEventListener('pointerdown', (e) => {
      if (planTool !== 'wall') return;
      if (busy || !segs.length) return;
      const p = canvasPt(e);
      let bestEnd = null, bd = 14;
      for (const s of segs) for (const [ex, ey, en] of [[s.x1, s.y1, 1], [s.x2, s.y2, 2]]) { const d = Math.hypot(ex - p.x, ey - p.y); if (d < bd) { bd = d; bestEnd = { s, en }; } }
      if (bestEnd) { editDrag = { type: 'end', s: bestEnd.s, en: bestEnd.en, x0: p.x, y0: p.y, x: p.x, y: p.y, moved: false }; }
      else {
        let near = null, nd = 10;
        for (const s of segs) { const d = distToSeg(p.x, p.y, s); if (d < nd) { nd = d; near = s; } }
        editDrag = { type: near ? 'del' : 'add', s: near, x0: p.x, y0: p.y, x: p.x, y: p.y, moved: false };
      }
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault();
    });
    cv.addEventListener('pointermove', (e) => {
      if (!editDrag) return;
      const p = canvasPt(e); editDrag.x = p.x; editDrag.y = p.y;
      if (Math.hypot(p.x - editDrag.x0, p.y - editDrag.y0) > 8) editDrag.moved = true;
      if (editDrag.type === 'end' && editDrag.moved) {
        const s = editDrag.s;
        if (editDrag.en === 1) { s.x1 = p.x; s.y1 = p.y; } else { s.x2 = p.x; s.y2 = p.y; }
        redrawPreview();
      } else if (editDrag.type === 'add' && editDrag.moved) redrawPreview();
      e.preventDefault();
    });
    const finish = (e) => {
      if (!editDrag) return;
      const d = editDrag; editDrag = null;
      if (d.type === 'del' && !d.moved) { const i = segs.indexOf(d.s); if (i >= 0) segs.splice(i, 1); }
      else if (d.type === 'add' && d.moved) {
        let x1 = d.x0, y1 = d.y0, x2 = d.x, y2 = d.y;
        if (Math.abs(x2 - x1) >= Math.abs(y2 - y1)) y2 = y1; else x2 = x1; // привязка к осям
        if (Math.hypot(x2 - x1, y2 - y1) >= 16) segs.push({ x1, y1, x2, y2, t: 8 });
      }
      recomputeMaxLen(); redrawPreview();
      if (e) e.preventDefault();
    };
    cv.addEventListener('pointerup', finish);
    cv.addEventListener('pointercancel', finish);
  }
  function bind() {
    const b = el('btnPlanImport'); if (b) b.addEventListener('click', open);
    const pick = el('planPick'); if (pick) pick.addEventListener('click', () => el('planFile').click());
    const f = el('planFile'); if (f) f.addEventListener('change', () => loadFile(f.files && f.files[0]));
    const cl = el('planClose'); if (cl) cl.addEventListener('click', close);
    const ca = el('planCancel'); if (ca) ca.addEventListener('click', close);
    const bd = el('planBuild'); if (bd) bd.addEventListener('click', build);
    const drop = el('planDrop'); if (drop) drop.addEventListener('click', () => el('planFile').click());
    bindEdit(); bindManualTools();
  }
  function setPlanTool(t) {
    planTool = t;
    for (const [id, key] of [['planToolWall', 'wall'], ['planToolRoom', 'room'], ['planToolDoor', 'door'], ['planToolWin', 'win'], ['planToolDel', 'del']]) {
      const b = el(id); if (!b) continue;
      const on = key === planTool;
      b.style.background = on ? '#B08D4F' : '#fff'; b.style.color = on ? '#fff' : 'var(--ink)'; b.style.borderColor = on ? '#B08D4F' : 'var(--line,#ddd)';
    }
    redrawPreview();
  }
  function rebuildManual() {
    if (!manRooms.length || !baseCv) return;
    segs = roomsToSegsGrid(manRooms, baseCv.width, baseCv.height);
    recomputeMaxLen(); redrawPreview();
  }
  function snapOp(o) {
    if (!baseCv) return o;
    const tol = Math.max(10, baseCv.width * 0.014);
    let best = null, bd = 1e9;
    for (const s of segs) {
      if (o.axis === 'h' && Math.abs(s.y1 - s.y2) < 2 && Math.abs(s.y1 - o.pos) < tol) { const a = Math.min(s.x1, s.x2), b = Math.max(s.x1, s.x2); if (o.c >= a - tol && o.c <= b + tol) { const d = Math.abs(s.y1 - o.pos); if (d < bd) { bd = d; best = s; } } }
      if (o.axis === 'v' && Math.abs(s.x1 - s.x2) < 2 && Math.abs(s.x1 - o.pos) < tol) { const a = Math.min(s.y1, s.y2), b = Math.max(s.y1, s.y2); if (o.c >= a - tol && o.c <= b + tol) { const d = Math.abs(s.x1 - o.pos); if (d < bd) { bd = d; best = s; } } }
    }
    if (best) o.pos = o.axis === 'h' ? best.y1 : best.x1;
    return o;
  }
  function bindManualTools() {
    for (const [id, key] of [['planToolWall', 'wall'], ['planToolRoom', 'room'], ['planToolDoor', 'door'], ['planToolWin', 'win'], ['planToolDel', 'del']]) {
      const b = el(id); if (b) b.addEventListener('click', () => setPlanTool(key));
    }
    const cv = el('planCanvas'); if (!cv) return;
    let mdrag = null;
    cv.addEventListener('pointerdown', (e) => {
      if (busy || !baseCv || planTool === 'wall') return;
      e.stopImmediatePropagation(); e.preventDefault();
      const p = canvasPt(e);
      if (planTool === 'del') {
        for (let i = manOps.length - 1; i >= 0; i--) { const o = manOps[i]; const d = o.axis === 'h' ? Math.hypot(Math.max(0, Math.abs(p.x - o.c) - o.width / 2), p.y - o.pos) : Math.hypot(p.x - o.pos, Math.max(0, Math.abs(p.y - o.c) - o.width / 2)); if (d < 20) { manOps.splice(i, 1); redrawPreview(); return; } }
        for (let i = manRooms.length - 1; i >= 0; i--) { const r = manRooms[i]; if (p.x >= r.x0 - 14 && p.x <= r.x1 + 14 && p.y >= r.y0 - 14 && p.y <= r.y1 + 14) { manRooms.splice(i, 1); if (manRooms.length) rebuildManual(); else { segs = []; recomputeMaxLen(); redrawPreview(); } return; } }
        for (let i = segs.length - 1; i >= 0; i--) { if (distToSeg(p.x, p.y, segs[i]) < 14) { segs.splice(i, 1); recomputeMaxLen(); redrawPreview(); return; } }
        return;
      }
      mdrag = { tool: planTool, x0: p.x, y0: p.y, x: p.x, y: p.y };
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    }, true);
    cv.addEventListener('pointermove', (e) => {
      if (!mdrag) return;
      e.stopImmediatePropagation();
      const p = canvasPt(e); mdrag.x = p.x; mdrag.y = p.y;
      redrawPreview();
      const ctx = cv.getContext('2d');
      if (mdrag.tool === 'room') { ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 3; ctx.setLineDash([8, 5]); ctx.strokeRect(Math.min(mdrag.x0, mdrag.x), Math.min(mdrag.y0, mdrag.y), Math.abs(mdrag.x - mdrag.x0), Math.abs(mdrag.y - mdrag.y0)); ctx.setLineDash([]); }
      else { ctx.strokeStyle = mdrag.tool === 'door' ? '#e07b00' : '#0a84ff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(mdrag.x0, mdrag.y0); ctx.lineTo(mdrag.x, mdrag.y); ctx.stroke(); }
    }, true);
    cv.addEventListener('pointerup', (e) => {
      if (!mdrag) return;
      e.stopImmediatePropagation();
      const p = canvasPt(e); const d = mdrag; mdrag = null;
      const dx = Math.abs(p.x - d.x0), dy = Math.abs(p.y - d.y0);
      if (d.tool === 'room') {
        if (dx > 25 && dy > 25) { manRooms.push({ x0: Math.min(d.x0, p.x), y0: Math.min(d.y0, p.y), x1: Math.max(d.x0, p.x), y1: Math.max(d.y0, p.y) }); rebuildManual(); }
      } else {
        if (Math.max(dx, dy) > 12) {
          const axis = dx >= dy ? 'h' : 'v';
          const kind = d.tool === 'door' ? 'door' : 'window';
          const o = axis === 'h' ? { axis, pos: (d.y0 + p.y) / 2, c: (d.x0 + p.x) / 2, width: dx, kind } : { axis, pos: (d.x0 + p.x) / 2, c: (d.y0 + p.y) / 2, width: dy, kind };
          manOps.push(snapOp(o));
        }
        redrawPreview();
      }
    }, true);
    cv.addEventListener('pointercancel', () => { mdrag = null; }, true);
    setPlanTool('wall');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind); else bind();
  return { open, close, analyze, build, detect, loadFile, get segs() { return segs; } };
})();
window.__planImport = PlanImport;
/* ---- Фундамент по периметру конструкции (кнопка «Добавить фундамент») ---- */
function addPerimeterFoundation(silent) {
  if (readOnly) return false;
  const lvl = activeLevel;
  const ws = state.walls.filter(w => levelOf(w) === lvl && !w.hide);
  if (!ws.length) { if (!silent) showToast('Сначала постройте стены или загрузите план', 'warn'); return false; }
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (const w of ws) { x0 = Math.min(x0, w.x1, w.x2); x1 = Math.max(x1, w.x1, w.x2); z0 = Math.min(z0, w.z1, w.z2); z1 = Math.max(z1, w.z1, w.z2); }
  const pad = 0.25;
  const bx0 = Math.round((x0 - pad) * 100) / 100, bz0 = Math.round((z0 - pad) * 100) / 100, bx1 = Math.round((x1 + pad) * 100) / 100, bz1 = Math.round((z1 + pad) * 100) / 100;
  state.foundations = Array.isArray(state.foundations) ? state.foundations : [];
  const same = state.foundations.some(f => levelOf(f) === lvl && f.pts && f.pts.length >= 4 &&
    Math.abs(Math.min(...f.pts.map(p => p[0])) - bx0) < 0.06 && Math.abs(Math.max(...f.pts.map(p => p[0])) - bx1) < 0.06 &&
    Math.abs(Math.min(...f.pts.map(p => p[1])) - bz0) < 0.06 && Math.abs(Math.max(...f.pts.map(p => p[1])) - bz1) < 0.06);
  if (same) { if (!silent) showToast('Фундамент по периметру уже есть', 'ok'); return false; }
  state.foundations.push({ id: state.nextId++, level: lvl, pts: [[bx0, bz0], [bx1, bz0], [bx1, bz1], [bx0, bz1]], h: 0.5, color: '#9aa0a6' });
  rebuildFoundations();
  if (typeof rebuildWalls === 'function') rebuildWalls();
  record(); if (typeof updateStats === 'function') updateStats();
  if (!silent) showToast('Фундамент добавлен по периметру конструкции: ' + (bx1 - bx0).toFixed(1) + ' × ' + (bz1 - bz0).toFixed(1) + ' м', 'ok');
  return true;
}
window.__addPerimeterFoundation = addPerimeterFoundation;
(() => { const b = document.getElementById('btnAddFoundation'); if (b) b.addEventListener('click', () => addPerimeterFoundation(false)); })();

// debugging / test hook
window.__build = {
  get state() { return state; },
  get tool() { return tool; },
  get activeLevel() { return activeLevel; },
  get previewMode() { return previewMode; },
  enterPreview, exitPreview,
  get displayAllLevels() { return displayAllLevels; },
  setActiveLevel, updateLevelButtons,
  setTool, selectObject, chooseCatalog, placeObjectAt, addWallSegment, setTool,
  undo, redo, saveLocal, loadLocal, exportJSON, clearPlot, rotateSelected,
  pickObject, pickAny, groundHit, vertexHit, renderCatalog, demoState, setStateFromData, buildObject,
  selectWall, selectFloor, selectOpening, clearSelection, updateInspector, syncInspectorButtons, placeOpeningFromEvent, rebuildOpenings,
  toggleOpeningOpen, setOpeningSwing, setOpeningHinge, openingOperable, openingSwingSign, openingInSign,
  get planSymList() { return planSymList; },
  get openingPose() { return openingPose; },
  get planSymbolsShown() { return planSymbolsShouldShow(); },
  get OBJECT_META() { return OBJECT_META; },
  get wallFadeItems() { return wallFadeItems; },
  get openingsGroup() { return openingsGroup; },
  get wallsGroup() { return wallsGroup; },
  get floorsGroup() { return floorsGroup; },
  get objectsGroup() { return objectsGroup; },
  openCatalogSection, showCatalogMenu, placeOpeningFromEvent,
  get CATALOG() { return CATALOG; },
  get camera() { return camera; }, get controls() { return controls; }, get renderer() { return renderer; }, get scene() { return scene; },
  rebuildAll, record, initHistory, resetCamera, topView, computeRoomMetrics, makePlanPDF, exportPDF, openCalc, closeCalc, calculateMaterials, exportJSON, snapFloorPoint, snapExistingFloorsToWalls,
  buildShareLink, encodeSharePayload, decodeSharePayload, openShareModal, closeShareModal, get readOnly() { return readOnly; },
  snapKitchenModule, buildGen3,
  openWelcome, closeWelcome, get welcomeIsOpen() { return welcomeIsOpen(); },
  toggleShiftAllMode, exitShiftAll, get shiftAllMode() { return shiftAllMode; },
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
