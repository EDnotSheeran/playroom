import * as THREE from "three";

function makeConcreteTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  context.fillStyle = "#62645e";
  context.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const shade = 55 + Math.floor(Math.random() * 85);
    context.fillStyle = "rgba(" + shade + "," + shade + "," + shade + ",0.16)";
    context.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 1 + Math.random() * 2);
  }
  for (let y = 0; y < 256; y += 64) {
    context.strokeStyle = "rgba(20,22,21,0.22)";
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(256, y);
    context.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createArenaMaterials() {
  return {
    concrete: new THREE.MeshStandardMaterial({ map: makeConcreteTexture(), roughness: 0.96 }),
    wall: new THREE.MeshStandardMaterial({ color: "#555b58", roughness: 0.88 }),
    wallCap: new THREE.MeshStandardMaterial({ color: "#292f2e", roughness: 0.82 }),
    crate: new THREE.MeshStandardMaterial({ color: "#625542", roughness: 0.9 }),
    crateBand: new THREE.MeshStandardMaterial({ color: "#252b29", roughness: 0.78 })
  };
}
