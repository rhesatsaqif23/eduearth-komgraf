import * as THREE from "three";

import { updateInfoPanel } from "../ui/infoPanel.js";
import {
  crustLabelObject,
  crustLine,
  layerLabels,
} from "../earth/earthGroup.js";
import { camera, controls } from "../scene/setup.js";
import gsap from "gsap";

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// State expand/collapse
export let isExpanded = false;

export function setExpanded(value) {
  isExpanded = value;
}

/**
 * Fungsi pusat untuk menangani klik layer,
 * baik dari raycaster (klik objek 3D) maupun navbar.
 */
export function handleLayerClick(clickedObject) {
  if (!clickedObject || !clickedObject.userData) return;

  const layerName = clickedObject.userData.layerName;
  if (!layerName) return;

  // 1. Update panel info
  updateInfoPanel(layerName);

  // Auto Zoom ke layer selain Crust
  if (layerName !== "Crust") {
    const targetPos = new THREE.Vector3().copy(clickedObject.position);
    gsap.to(camera.position, {
      x: targetPos.x + 1.2,
      y: targetPos.y + 0.8,
      z: 2.8,
      duration: 1.2,
      ease: "power2.inOut",
      onUpdate: () => controls.update(),
    });
  }

  // 2. Expand/Collapse jika layer adalah "Crust"
  if (layerName === "Crust") {
    isExpanded = !isExpanded;

    crustLabelObject.visible = isExpanded;
    crustLine.visible = isExpanded;

    layerLabels.forEach((item) => {
      item.label.visible = isExpanded;
      item.line.visible = isExpanded;
    });

    // Animasi kamera saat Crust diklik
    if (isExpanded) {
      // Zoom sedikit dan miring ke kanan
      gsap.to(camera.position, {
        x: 2.5, // geser kamera ke kanan
        y: 0.5, // sedikit ke atas
        z: 4.0, // agak jauh biar tampak keseluruhan
        duration: 1.6,
        ease: "power2.inOut",
        onUpdate: () => controls.update(),
      });
    } else {
      // Jika Crust diklik lagi → kembalikan kamera ke posisi default
      gsap.to(camera.position, {
        x: 0,
        y: 0,
        z: 6, // pastikan sesuai dengan jarak default kamu
        duration: 1.6,
        ease: "power2.inOut",
        onUpdate: () => controls.update(),
      });

      gsap.to(controls.target, {
        x: 0,
        y: 0,
        z: 0,
        duration: 1.6,
        ease: "power2.inOut",
        onUpdate: () => controls.update(),
      });
    }
  }
}

/**
 * Setup interaksi klik raycaster pada objek 3D.
 */
export function setupClickHandler(camera, interactableObjects) {
  function onMouseClick(event) {
    // Hitung posisi mouse
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObjects(interactableObjects);

    if (intersects.length > 0) {
      const clickedObject = intersects[0].object;
      handleLayerClick(clickedObject); // pakai fungsi pusat
    }
  }

  window.addEventListener("click", onMouseClick, false);
}

// EVENT DARI NAVBAR
window.addEventListener("layer-clicked", (e) => {
  handleLayerClick(e.detail.object);
});

export function collapseCrust() {
  isExpanded = false;

  // Sembunyikan label Crust utama
  crustLabelObject.visible = false;
  crustLine.visible = false;

  // Sembunyikan label & garis setiap layer dalam
  layerLabels.forEach((item) => {
    item.label.visible = false;
    item.line.visible = false;
  });
}
