import * as THREE from 'three';
import { VRButton } from 'three/examples/jsm/webxr/VRButton.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { createForestTerrain } from './terrain.js';
import { createVegetation } from './vegetation.js';
import { createAtmosphere } from './atmosphere.js';
import { VRControls } from './vrControls.js';
import { ForestAudio } from './audio.js';
import { createInVRMenu } from './inVrMenu.js';

// Scene, Camera, Renderer
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb2c2c0);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  250
);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.xr.enabled = true;
document.getElementById('canvas-container').appendChild(renderer.domElement);

// VR Button
const vrBtn = VRButton.createButton(renderer);
vrBtn.id = 'vr-button-styled';
document.body.appendChild(vrBtn);

// Soundscape
const audio = new ForestAudio();

// Build World
const terrain = createForestTerrain();
scene.add(terrain.mesh);

const vegetation = createVegetation(terrain.getHeight, scene);
const atmosphere = createAtmosphere(scene);
const controls = new VRControls(renderer, camera, scene, terrain.getHeight);
const inVrMenu = createInVRMenu(scene, atmosphere, vegetation, audio);

// Position In-VR Menu right on the ground in front of the player
const menuX = 0;
const menuZ = 2.8;
const menuY = terrain.getHeight(menuX, menuZ);
inVrMenu.group.position.set(menuX, menuY + 1.2, menuZ);

// Raycaster for VR controller interaction with In-VR Menu
const raycaster = new THREE.Raycaster();
const tempMatrix = new THREE.Matrix4();

controls.controllers.forEach((controller) => {
  controller.addEventListener('selectstart', () => {
    audio.resume();
    tempMatrix.identity().extractRotation(controller.matrixWorld);
    raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
    raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMatrix);

    const hit = inVrMenu.checkIntersection(raycaster);
    if (hit && hit.userData.onClick) {
      hit.userData.onClick();
    }
  });
});

// Auto-start audio upon entering VR
renderer.xr.addEventListener('sessionstart', () => {
  audio.resume();
});

// Desktop UI Interaction Hooks
window.addEventListener('click', () => {
  audio.resume();
}, { once: true });

document.getElementById('btn-sound')?.addEventListener('click', () => {
  audio.resume();
});

document.getElementById('preset-morning')?.addEventListener('click', () => {
  atmosphere.setTimePreset('morning');
});
document.getElementById('preset-misty')?.addEventListener('click', () => {
  atmosphere.setTimePreset('misty');
});
document.getElementById('preset-golden')?.addEventListener('click', () => {
  atmosphere.setTimePreset('golden');
});
document.getElementById('preset-midday')?.addEventListener('click', () => {
  atmosphere.setTimePreset('midday');
});

// GLB Export handler
document.getElementById('btn-export-glb')?.addEventListener('click', () => {
  const btn = document.getElementById('btn-export-glb');
  const origText = btn.textContent;
  btn.textContent = '⏳ Exporting GLB...';
  btn.style.pointerEvents = 'none';

  const exporter = new GLTFExporter();
  exporter.parse(
    scene,
    (glb) => {
      const blob = new Blob([glb], { type: 'model/gltf-binary' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'toni_macaroni_forest_quest3.glb';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      btn.textContent = '✅ Downloaded GLB!';
      setTimeout(() => {
        btn.textContent = origText;
        btn.style.pointerEvents = 'auto';
      }, 2500);
    },
    (err) => {
      console.error('GLTF Export failed:', err);
      btn.textContent = '❌ Export Failed';
      setTimeout(() => {
        btn.textContent = origText;
        btn.style.pointerEvents = 'auto';
      }, 2500);
    },
    { binary: true }
  );
});

const windSlider = document.getElementById('slider-wind');
if (windSlider) {
  windSlider.addEventListener('input', (e) => {
    vegetation.setWindStrength(parseFloat(e.target.value));
  });
}

const fogSlider = document.getElementById('slider-fog');
if (fogSlider) {
  fogSlider.addEventListener('input', (e) => {
    atmosphere.setFogDensity(parseFloat(e.target.value));
  });
}

// Window resize handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Render & Animation Loop
const clock = new THREE.Clock();

renderer.setAnimationLoop(() => {
  const delta = clock.getDelta();
  const time = clock.getElapsedTime();

  // Animate foliage swaying in the wind
  vegetation.update(time);

  // Animate atmosphere (god rays pulsing, motes drifting)
  atmosphere.update(time, delta);

  // Update locomotion / VR controllers
  controls.update(delta);

  renderer.render(scene, camera);
});
