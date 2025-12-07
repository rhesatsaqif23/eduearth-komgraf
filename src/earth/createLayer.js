import * as THREE from "three";
import { layerExplanations } from "./layers.js";

// LOAD TEXTURES
const textureLoader = new THREE.TextureLoader();
export const earthTexture = textureLoader.load("/textures/earth_map.jpg");
export const mantleTexture = textureLoader.load("/textures/mantle_map.jpg");
export const outerCoreTexture = textureLoader.load(
  "/textures/outer_core_map.webp"
);

// FUNCTION PENCIPTAAN GEOMETRI LAYER
export function createLayer(
  radius,
  color,
  isFullSphere = false,
  isRightHalfCrust = false,
  innerRadiusForCap = 0 // <-- radius layer di bawahnya (untuk cekungan)
) {
  let sphereGeo;
  if (isFullSphere && !isRightHalfCrust) {
    sphereGeo = new THREE.SphereGeometry(radius, 32, 32);
  } else if (isRightHalfCrust) {
    sphereGeo = new THREE.SphereGeometry(radius, 32, 32, 0, Math.PI);
  } else {
    sphereGeo = new THREE.SphereGeometry(radius, 32, 32, 0, Math.PI);
  }

  let mat;
  if (color === layerExplanations["Crust"].color) {
    // CRUST → gunakan texture bumi
    mat = new THREE.MeshStandardMaterial({
      map: earthTexture,
      side: THREE.DoubleSide,
    });
  } else if (color === layerExplanations["Mantle"].color) {
    // MANTLE → gunakan texture mantle dengan sedikit emissive
    mat = new THREE.MeshStandardMaterial({
      map: mantleTexture,
      emissive: 0x442200,
      emissiveIntensity: 0.3,
      side: THREE.DoubleSide,
    });
  } else if (color === layerExplanations["Outer Core"].color) {
    // OUTER CORE → gunakan texture dengan emissive untuk efek panas
    mat = new THREE.MeshStandardMaterial({
      map: outerCoreTexture,
      emissive: 0xff6600,
      emissiveIntensity: 0.5,
      side: THREE.DoubleSide,
    });
  } else {
    // INNER CORE → material yang memancarkan cahaya terang (seperti matahari)
    mat = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      side: THREE.DoubleSide,
    });
  }

  const mesh = new THREE.Mesh(sphereGeo, mat);

  // --- ROTASI UNTUK LEFT/RIGHT HALF ---
  if (!isFullSphere) {
    if (isRightHalfCrust) {
      mesh.rotation.y = Math.PI / 2;
    } else {
      mesh.rotation.y = -Math.PI / 2;
    }
  }

  // TAMBAHKAN PENUTUP ALAS (CAP)
  // Sekarang berbentuk RING (ada cekungan), bukan circle biasa
  if (!isFullSphere) {
    let innerR = innerRadiusForCap;

    // --- PERTEGAS CEKUNGAN CRUST ---
    if (color === layerExplanations["Crust"].color) {
      innerR = radius * 0.8;
    }

    const capGeo =
      innerR > 0
        ? new THREE.RingGeometry(innerR, radius, 32)
        : new THREE.CircleGeometry(radius, 32);

    const capMat = mat.clone();
    const cap = new THREE.Mesh(capGeo, capMat);

    // Tempatkan cap di sisi potongan sphere
    cap.rotation.y = mesh.rotation.y + Math.PI / 2;
    cap.position.copy(mesh.position);

    mesh.add(cap);
  }

  return mesh;
}
