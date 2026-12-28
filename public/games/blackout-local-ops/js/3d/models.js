import * as THREE from "three";

function makeArmorMaterial(color) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.18 });
}

function addBox(parent, size, position, material, rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addLimb(parent, from, to, radius, material) {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  const direction = new THREE.Vector3().subVectors(end, start);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.82, radius, direction.length(), 8),
    material
  );
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = true;
  parent.add(mesh);
}

export function createSoldier(team = 0) {
  const group = new THREE.Group();
  const armor = makeArmorMaterial(team ? "#4b5960" : "#6b5948");
  const dark = makeArmorMaterial("#202728");
  const fabric = new THREE.MeshStandardMaterial({ color: "#333a36", roughness: 1 });
  const skin = new THREE.MeshStandardMaterial({ color: "#8c725c", roughness: 0.9 });
  const helmet = makeArmorMaterial("#343c39");

  addBox(group, [0.48, 0.58, 0.28], [0, 1.12, 0], armor);
  addBox(group, [0.5, 0.2, 0.3], [0, 1.42, 0], dark);
  addBox(group, [0.16, 0.22, 0.3], [0, 1.1, 0.16], dark);
  addBox(group, [0.22, 0.25, 0.22], [0, 1.68, 0], skin);
  addBox(group, [0.29, 0.14, 0.29], [0, 1.82, 0], helmet);
  addBox(group, [0.34, 0.07, 0.34], [0, 1.75, 0.01], dark);

  addLimb(group, [-0.29, 1.35, 0], [-0.38, 0.92, 0.04], 0.105, fabric);
  addLimb(group, [0.29, 1.35, 0], [0.38, 0.92, 0.04], 0.105, fabric);
  addLimb(group, [-0.13, 0.88, 0], [-0.15, 0.25, 0], 0.12, dark);
  addLimb(group, [0.13, 0.88, 0], [0.15, 0.25, 0], 0.12, dark);
  addBox(group, [0.2, 0.12, 0.34], [-0.15, 0.12, 0.04], dark);
  addBox(group, [0.2, 0.12, 0.34], [0.15, 0.12, 0.04], dark);

  const pack = addBox(group, [0.3, 0.42, 0.16], [0, 1.18, -0.2], dark);
  pack.rotation.x = -0.08;
  addBox(group, [0.07, 0.22, 0.025], [0, 1.13, 0.31], makeArmorMaterial("#b18a43"));
  return group;
}

export function createFirstPersonWeapon() {
  const weapon = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: "#343b3d", metalness: 0.72, roughness: 0.32 });
  const polymer = new THREE.MeshStandardMaterial({ color: "#202526", roughness: 0.86 });
  const sight = new THREE.MeshStandardMaterial({ color: "#111819", metalness: 0.5, roughness: 0.2 });
  addBox(weapon, [0.12, 0.12, 0.72], [0.02, -0.02, -0.44], metal);
  addBox(weapon, [0.14, 0.16, 0.24], [0.02, -0.12, -0.24], polymer);
  addBox(weapon, [0.1, 0.25, 0.12], [0.02, -0.2, -0.28], polymer, [-0.18, 0, 0]);
  addBox(weapon, [0.07, 0.2, 0.16], [0.02, 0.11, -0.43], sight);
  addBox(weapon, [0.025, 0.035, 0.08], [0.02, 0.22, -0.43], metal);
  weapon.position.set(0.34, -0.3, -0.52);
  weapon.rotation.set(-0.06, -0.12, -0.02);
  weapon.scale.setScalar(0.9);
  return weapon;
}
