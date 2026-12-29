import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const UP = new THREE.Vector3(0, 1, 0);

function material(color, roughness = 0.78, metalness = 0.08) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function box(parent, size, position, surface, rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), surface);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function sphere(parent, radius, position, surface, scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 10, 8), surface);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinderBetween(parent, from, to, radius, surface, sides = 8) {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  const direction = new THREE.Vector3().subVectors(end, start);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.86, radius, direction.length(), sides),
    surface
  );
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP, direction.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createArm(side, fabric, armor, glove) {
  const pivot = new THREE.Group();
  pivot.position.set(side * 0.29, 1.36, 0);
  const elbow = [side * 0.08, -0.23, 0.035];
  const wrist = [side * 0.1, -0.49, 0.08];

  cylinderBetween(pivot, [0, 0, 0], elbow, 0.105, fabric);
  sphere(pivot, 0.105, elbow, armor, [1, 1.05, 0.95]);
  cylinderBetween(pivot, elbow, wrist, 0.082, fabric);
  box(pivot, [0.13, 0.1, 0.12], [wrist[0], wrist[1] - 0.055, wrist[2] + 0.015], glove);
  box(pivot, [0.19, 0.1, 0.16], [side * 0.04, -0.17, 0.015], armor, [0, 0, side * -0.08]);
  return pivot;
}

function createLeg(side, trousers, armor, boot) {
  const pivot = new THREE.Group();
  pivot.position.set(side * 0.13, 0.86, 0);
  const knee = [side * 0.015, -0.34, 0.015];
  const ankle = [side * 0.025, -0.68, 0.025];

  cylinderBetween(pivot, [0, 0, 0], knee, 0.115, trousers);
  sphere(pivot, 0.105, knee, armor, [1.05, 0.9, 0.72]);
  box(pivot, [0.14, 0.14, 0.045], [side * 0.015, -0.34, 0.09], armor);
  cylinderBetween(pivot, knee, ankle, 0.09, trousers);
  box(pivot, [0.17, 0.13, 0.25], [ankle[0], -0.68, 0.075], boot);
  box(pivot, [0.18, 0.045, 0.26], [ankle[0], -0.735, 0.085], boot);
  return pivot;
}

function createProceduralSoldier(team = 0) {
  const soldier = new THREE.Group();
  const palette = team
    ? { armor: "#56636a", fabric: "#303a3e", accent: "#8b9a9d" }
    : { armor: "#75634b", fabric: "#42463a", accent: "#b18a43" };
  const armor = material(palette.armor, 0.7, 0.16);
  const fabric = material(palette.fabric, 0.96);
  const dark = material("#202729", 0.76, 0.24);
  const accent = material(palette.accent, 0.68, 0.18);
  const rubber = material("#171d1e", 0.95);
  const skin = material("#806b59", 0.95);
  const visor = new THREE.MeshStandardMaterial({
    color: "#172326",
    roughness: 0.24,
    metalness: 0.5
  });

  // Torso and layered plate carrier.
  box(soldier, [0.48, 0.57, 0.28], [0, 1.12, 0], fabric);
  box(soldier, [0.46, 0.4, 0.31], [0, 1.19, 0.035], armor);
  box(soldier, [0.34, 0.27, 0.035], [0, 1.2, 0.205], dark);
  box(soldier, [0.13, 0.18, 0.045], [-0.105, 1.2, 0.232], accent);
  box(soldier, [0.13, 0.18, 0.045], [0.105, 1.2, 0.232], accent);

  // Pouches, radio and utility belt.
  for (const side of [-1, 1]) {
    box(soldier, [0.13, 0.16, 0.12], [side * 0.17, 1.02, 0.19], dark);
    box(soldier, [0.11, 0.12, 0.1], [side * 0.18, 1.35, 0.16], armor);
    box(soldier, [0.055, 0.12, 0.025], [side * 0.18, 1.35, 0.22], accent);
  }
  box(soldier, [0.5, 0.11, 0.31], [0, 0.84, 0], dark);
  box(soldier, [0.1, 0.1, 0.035], [0, 0.84, 0.17], accent);

  // Neck, head, helmet and communications headset.
  cylinderBetween(soldier, [0, 1.4, 0], [0, 1.53, 0], 0.09, skin);
  sphere(soldier, 0.13, [0, 1.65, 0.015], skin, [0.88, 1.15, 0.82]);
  sphere(soldier, 0.155, [0, 1.72, -0.005], dark, [1.08, 0.82, 1.02]);
  box(soldier, [0.31, 0.105, 0.31], [0, 1.79, -0.005], armor);
  box(soldier, [0.35, 0.045, 0.34], [0, 1.75, 0.015], dark);
  box(soldier, [0.23, 0.035, 0.07], [0, 1.69, 0.14], visor);
  for (const side of [-1, 1]) {
    sphere(soldier, 0.055, [side * 0.145, 1.66, 0], dark, [0.75, 1.2, 1]);
    cylinderBetween(soldier, [side * 0.17, 1.62, 0.01], [side * 0.12, 1.57, 0.12], 0.012, dark, 6);
  }
  box(soldier, [0.09, 0.035, 0.09], [0, 1.87, -0.01], accent);

  // Backpack with radio antenna and shoulder straps.
  box(soldier, [0.31, 0.42, 0.17], [0, 1.18, -0.22], dark);
  box(soldier, [0.22, 0.2, 0.06], [0, 1.27, -0.32], fabric);
  cylinderBetween(soldier, [0.12, 1.28, -0.24], [0.15, 1.68, -0.24], 0.012, dark, 6);
  for (const side of [-1, 1]) {
    box(soldier, [0.045, 0.48, 0.045], [side * 0.16, 1.17, 0.16], dark, [0, 0, side * -0.08]);
  }

  // Articulated arms and legs are exposed for lightweight movement animation.
  const arms = [-1, 1].map(side => createArm(side, fabric, armor, rubber));
  const legs = [-1, 1].map(side => createLeg(side, fabric, armor, rubber));
  arms.forEach(arm => soldier.add(arm));
  legs.forEach(leg => soldier.add(leg));

  soldier.userData.animation = { arms, legs, phase: Math.random() * Math.PI * 2 };
  return soldier;
}


const soldierLoader = new GLTFLoader();
let soldierAssetPromise;

function loadSoldierAsset() {
  if (!soldierAssetPromise) {
    soldierAssetPromise = soldierLoader.loadAsync(
      new URL("../../assets/3d/characters/soldier.glb", import.meta.url).href
    ).then(gltf => {
      const model = gltf.scene;
      const bounds = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      bounds.getSize(size);
      bounds.getCenter(center);
      const scale = size.y > 0 ? 1.6 / size.y : 1;
      model.scale.setScalar(scale);
      model.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
      model.traverse(object => {
        if (!object.isMesh) return;
        object.castShadow = true;
        object.receiveShadow = true;
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(surface => {
            if ("roughness" in surface) surface.roughness = Math.max(0.62, surface.roughness ?? 0.8);
            if ("metalness" in surface) surface.metalness = Math.min(0.22, surface.metalness ?? 0);
          });
        }
      });
      return model;
    });
  }
  return soldierAssetPromise;
}

export function createSoldier(team = 0) {
  const soldier = new THREE.Group();
  soldier.userData.assetPhase = Math.random() * Math.PI * 2;
  soldier.userData.walkBlend = 0;
  loadSoldierAsset().then(model => {
    const instance = model.clone(true);
    soldier.add(instance);
    soldier.userData.assetLoaded = true;
  }).catch(error => {
    console.error("BLACKOUT: failed to load soldier.glb; using procedural fallback.", error);
    const fallback = createProceduralSoldier(team);
    soldier.add(fallback);
    soldier.userData.fallback = fallback;
  });
  return soldier;
}

export function animateSoldier(soldier, speed, deltaSeconds) {
  const animation = soldier.userData.animation;
  const moving = Math.min(1, Math.max(0, speed) / 1.15);
  const blend = THREE.MathUtils.damp(soldier.userData.walkBlend ?? 0, moving, 9, deltaSeconds);
  soldier.userData.walkBlend = blend;

  if (animation) {
    animation.phase += deltaSeconds * (2.2 + moving * 8.5);
    const swing = Math.sin(animation.phase) * 0.62 * blend;
    animation.legs[0].rotation.x = swing;
    animation.legs[1].rotation.x = -swing;
    animation.arms[0].rotation.x = -swing * 0.72;
    animation.arms[1].rotation.x = swing * 0.72;
    soldier.position.y = Math.abs(Math.sin(animation.phase * 2)) * 0.045 * blend;
    return;
  }

  if (soldier.userData.fallback) {
    animateSoldier(soldier.userData.fallback, speed, deltaSeconds);
    return;
  }

  soldier.userData.assetPhase += deltaSeconds * (2.4 + moving * 9.5);
  const phase = soldier.userData.assetPhase;
  const bob = Math.abs(Math.sin(phase * 2)) * 0.055 * blend;
  const stride = Math.sin(phase) * 0.035 * blend;
  const sideSway = Math.sin(phase * 0.5) * 0.025 * blend;
  soldier.position.y = bob;
  soldier.rotation.x = -0.035 * blend + Math.cos(phase) * 0.012 * blend;
  soldier.rotation.z = sideSway;
  soldier.scale.y = 1 - Math.abs(Math.sin(phase * 2)) * 0.012 * blend;
  soldier.scale.z = 1 + Math.abs(stride) * 0.12;
}
export function createFirstPersonWeapon() {
  const weapon = new THREE.Group();
  const metal = material("#343b3d", 0.32, 0.72);
  const polymer = material("#202526", 0.86);
  const sight = material("#111819", 0.2, 0.5);
  const grip = material("#292d2b", 0.92);

  // Receiver, barrel, handguard, magazine and stock.
  box(weapon, [0.12, 0.12, 0.72], [0.02, -0.02, -0.44], metal);
  box(weapon, [0.055, 0.055, 0.35], [0.02, -0.015, -0.94], metal);
  box(weapon, [0.14, 0.16, 0.24], [0.02, -0.12, -0.24], polymer);
  box(weapon, [0.1, 0.25, 0.12], [0.02, -0.2, -0.28], grip, [-0.18, 0, 0]);
  box(weapon, [0.1, 0.28, 0.16], [0.02, -0.25, -0.5], polymer, [-0.12, 0, 0]);
  box(weapon, [0.07, 0.2, 0.16], [0.02, 0.11, -0.43], sight);
  box(weapon, [0.025, 0.035, 0.08], [0.02, 0.22, -0.43], metal);
  box(weapon, [0.16, 0.1, 0.18], [0.02, -0.015, -0.04], polymer);
  box(weapon, [0.035, 0.035, 0.28], [-0.065, 0.005, -0.52], sight);
  box(weapon, [0.035, 0.035, 0.28], [0.105, 0.005, -0.52], sight);

  weapon.position.set(0.34, -0.3, -0.52);
  weapon.rotation.set(-0.06, -0.12, -0.02);
  weapon.scale.setScalar(0.9);
  return weapon;
}
