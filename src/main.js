import "./style.css";
import {
  scene,
  camera,
  renderer,
  labelRenderer,
  controls,
  setupResizeHandler,
} from "./scene/setup.js";
import { createStarfield } from "./scene/starfield.js";
import { interactableObjects } from "./earth/earthGroup.js";
import { initInfoPanel } from "./ui/infoPanel.js";
import { setupClickHandler } from "./interaction/raycaster.js";
import { startAnimation } from "./interaction/animation.js";
import { layerExplanations } from "./earth/layers.js";
import {
  crustLabelObject,
  crustLine,
  layerLabels,
} from "./earth/earthGroup.js";
import { setExpanded, isExpanded } from "./interaction/raycaster.js";
import gsap from "gsap";

// Fungsi untuk menutup Crust
function collapseCrust() {
  if (!isExpanded) return;

  crustLabelObject.visible = false;
  crustLine.visible = false;

  layerLabels.forEach((item) => {
    item.label.visible = false;
    item.line.visible = false;
  });

  setExpanded(false);
}

//  NAVBAR — Generate Layer Menu
const menuContainer = document.getElementById("layer-menu");

Object.keys(layerExplanations).forEach((key) => {
  const li = document.createElement("li");

  li.textContent = layerExplanations[key].name.split(" (")[0];
  li.dataset.layer = key;

  li.addEventListener("click", () => {
    console.log("[NAVBAR] clicked:", key);

    const targetObject = interactableObjects.find(
      (obj) => obj.userData.layerName === key
    );

    console.log("[NAVBAR] targetObject found:", targetObject);

    if (targetObject) {
      window.dispatchEvent(
        new CustomEvent("layer-clicked", {
          detail: { object: targetObject },
        })
      );
    } else {
      console.warn("[NAVBAR] Mesh NOT FOUND for:", key);
    }
  });

  menuContainer.appendChild(li);
});

// Tambahkan starfield ke scene
scene.add(createStarfield());

// Inisialisasi UI
initInfoPanel();

// Setup interaksi klik
setupClickHandler(camera, interactableObjects);

// Setup resize handler
setupResizeHandler();

// Mulai animasi
startAnimation(scene, camera, renderer, labelRenderer, controls);

// Tombol reset view
const resetBtn = document.getElementById("reset-view");

resetBtn.addEventListener("click", () => {
  // Tutup Crust jika sedang terbuka
  collapseCrust();

  controls.enabled = false;

  const tl = gsap.timeline({
    onComplete: () => {
      controls.reset();
      controls.enabled = true;
    },
  });

  tl.to(camera.position, {
    x: 0,
    y: 0,
    z: 6,
    duration: 2,
    ease: "power2.out",
    onUpdate: () => controls.update(),
  });

  tl.to(
    controls.target,
    {
      x: 0,
      y: 0,
      z: 0,
      duration: 2,
      ease: "power2.out",
      onUpdate: () => controls.update(),
    },
    "<"
  );
});
