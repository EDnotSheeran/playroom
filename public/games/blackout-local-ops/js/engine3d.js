import * as THREE from "three";
import { createArenaMaterials } from "./3d/materials.js";
import { createSoldier, createFirstPersonWeapon, animateSoldier } from "./3d/models.js";

const VIEW_FOV = 74;
const WORLD_SCALE = 1;
const viewInstances = new WeakMap();
let sharedArena = null;
let sharedMapName = null;

function buildArena(map) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#89918d");
  scene.fog = new THREE.Fog("#89918d", 13, 31);

  const materials = createArenaMaterials();
  const ambient = new THREE.HemisphereLight("#e2ebee", "#68716c", 3.0);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight("#fff0d8", 3.2);
  sun.position.set(-7, 13, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -18;
  sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 18;
  sun.shadow.camera.bottom = -18;
  scene.add(sun);

  const fill = new THREE.DirectionalLight("#c7d9e8", 1.25);
  fill.position.set(8, 7, -9);
  scene.add(fill);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), materials.concrete);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.06;
  floor.receiveShadow = true;
  scene.add(floor);

  const grid = map.grid;
  const wallGeometry = new THREE.BoxGeometry(1, 2.8, 1);
  for (let z = 0; z < grid.length; z++) {
    for (let x = 0; x < grid[z].length; x++) {
      if (grid[z][x] !== "1") continue;
      const wall = new THREE.Mesh(wallGeometry, materials.wall);
      wall.position.set(x + 0.5, 1.34, z + 0.5);
      wall.castShadow = true;
      wall.receiveShadow = true;
      scene.add(wall);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.12, 1.02), materials.wallCap);
      cap.position.set(x + 0.5, 2.78, z + 0.5);
      cap.castShadow = true;
      scene.add(cap);
    }
  }

  // Industrial cover props add scale and readable silhouettes to the arena.
  const crateGeometry = new THREE.BoxGeometry(0.85, 0.9, 0.85);
  const cratePositions = [[3.5, 2.5], [8.5, 2.5], [5.5, 6.5], [2.5, 8.5], [9.5, 8.5]];
  for (const [x, z] of cratePositions) {
    if (map.grid[Math.floor(z)]?.[Math.floor(x)] !== "0") continue;
    const crate = new THREE.Mesh(crateGeometry, materials.crate);
    crate.position.set(x, 0.45, z);
    crate.castShadow = true;
    crate.receiveShadow = true;
    scene.add(crate);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.08, 0.88), materials.crateBand);
    band.position.set(x, 0.58, z);
    scene.add(band);
  }
  return scene;
}

function ensureInstance(canvas, mapName, map) {
  let instance = viewInstances.get(canvas);
  if (instance && instance.mapName === mapName) return instance;
  if (instance) {
    instance.renderer.dispose();
    canvas.replaceWith(instance.renderer.domElement);
  }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;

  if (!sharedArena || sharedMapName !== mapName) {
    sharedArena = buildArena(map);
    sharedMapName = mapName;
  }
  const scene = new THREE.Scene();
  scene.background = sharedArena.background;
  scene.fog = sharedArena.fog;
  for (const child of sharedArena.children) scene.add(child.clone(true));

  const camera = new THREE.PerspectiveCamera(VIEW_FOV, 1, 0.05, 60);
  const weapon = createFirstPersonWeapon();
  camera.add(weapon);
  scene.add(camera);
  instance = { renderer, scene, camera, mapName, actors: new Map() };
  viewInstances.set(canvas, instance);
  return instance;
}

function syncActors(instance, players, currentPlayer, deltaSeconds) {
  const activeIds = new Set();
  players.forEach((player, index) => {
    if (player === currentPlayer || !player.alive) return;
    activeIds.add(index);
    let actor = instance.actors.get(index);
    if (!actor) {
      actor = createSoldier(player.team);
      instance.scene.add(actor);
      instance.actors.set(index, actor);
    }
    const previous = actor.userData.lastPosition;
    const distance = previous ? Math.hypot(player.x - previous.x, player.y - previous.z) : 0;
    const speed = deltaSeconds > 0 ? distance / deltaSeconds : 0;
    actor.userData.lastPosition = { x: player.x, z: player.y };
    actor.position.x = player.x;
    actor.position.z = player.y;
    actor.rotation.y = -player.a + Math.PI / 2;
    animateSoldier(actor, speed, deltaSeconds);
    actor.visible = true;
  });
  for (const [index, actor] of instance.actors) {
    if (!activeIds.has(index)) actor.visible = false;
  }
}

export function renderViewport(canvas, player, players, mapName, map) {
  if (!canvas || !player) return;
  const instance = ensureInstance(canvas, mapName, map);
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.floor(rect.width));
  const height = Math.max(1, Math.floor(rect.height));
  if (canvas.width !== width * instance.renderer.getPixelRatio() ||
      canvas.height !== height * instance.renderer.getPixelRatio()) {
    instance.renderer.setSize(width, height, false);
  }

  instance.camera.aspect = width / height;
  instance.camera.position.set(player.x, 1.62, player.y);
  const look = new THREE.Vector3(
    player.x + Math.cos(player.a),
    1.52,
    player.y + Math.sin(player.a)
  );
  instance.camera.lookAt(look);
  const now = performance.now();
  const deltaSeconds = instance.lastFrameTime ? Math.min((now - instance.lastFrameTime) / 1000, 0.05) : 0;
  instance.lastFrameTime = now;
  syncActors(instance, players, player, deltaSeconds);
  instance.renderer.render(instance.scene, instance.camera);
}

export function disposeViewports() {
  for (const instance of viewInstances.values?.() || []) instance.renderer.dispose();
}

window.Blackout3D = { renderViewport };
