import './style.css';
import * as THREE from 'three';
import { GRAPHICS_PRESETS, detectBestPreset } from './core/config.js';
import { initPhysics, stepPhysics } from './core/physics.js';
import { createRenderer, applyRendererPreset } from './graphics/renderer.js';
import { createCoastalSky } from './weather/sky.js';
import { createOcean } from './world/ocean.js';
import { createPalmBoulevard } from './world/palmTrees.js';
import { createCoastalScene } from './world/coastalScene.js';
import { createHud } from './ui/hud.js';

async function bootstrap() {
  const detectedPresetId = detectBestPreset();
  const savedPreset = localStorage.getItem('solara_bay_preset');
  let currentPreset =
    (savedPreset && GRAPHICS_PRESETS[savedPreset]) ||
    GRAPHICS_PRESETS[detectedPresetId] ||
    GRAPHICS_PRESETS.medium;
  let isPlaying = false;

  const hud = createHud({
    initialPreset: currentPreset.id,
    detectedPreset: detectedPresetId,
    onPlay() {
      isPlaying = true;
    },
    onSelectPreset(presetId) {
      const next = GRAPHICS_PRESETS[presetId];
      if (!next) return;
      currentPreset = next;
      applyRendererPreset(renderer, currentPreset);
      sky.applyPreset(currentPreset);
      ocean.applyPreset(currentPreset);
      localStorage.setItem('solara_bay_preset', presetId);
    },
  });

  hud.setLoading(0.2, 'Creating WebGL renderer...');
  const canvas = document.getElementById('game-canvas');
  const renderer = createRenderer(canvas, currentPreset);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    56,
    window.innerWidth / window.innerHeight,
    0.2,
    800
  );

  hud.setLoading(0.42, 'Building coastal sunset sky & ocean...');
  const sky = createCoastalSky(scene);
  const ocean = createOcean(scene, sky.sunDirection, currentPreset.oceanSegments);

  hud.setLoading(0.62, 'Placing boulevard, palms & prototype car...');
  createCoastalScene(scene);
  const palms = createPalmBoulevard(scene);

  hud.setLoading(0.82, 'Starting Rapier3D physics engine...');
  let physicsOk = false;
  try {
    await initPhysics();
    physicsOk = true;
  } catch (err) {
    console.warn('Rapier physics init skipped:', err);
  }
  hud.setPhysicsStatus(physicsOk);

  // Camera orbit state around the parked 1980s coastal sports car
  const focusTarget = new THREE.Vector3(-2.6, 1.05, 1.8);
  let camYaw = 0.56;
  let camPitch = 0.14;
  let camDist = 9.6;

  // Touch & pointer drag + pinch-zoom controls
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  const activePointers = new Map();
  let lastPinchDist = null;

  canvas.addEventListener('pointerdown', (e) => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 1) {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    } else if (activePointers.size === 2) {
      isDragging = false;
      const pts = Array.from(activePointers.values());
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist !== null) {
        camDist = THREE.MathUtils.clamp(camDist - (dist - lastPinchDist) * 0.03, 5.2, 24);
      }
      lastPinchDist = dist;
      return;
    }

    if (!isDragging || !isPlaying) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    camYaw -= dx * 0.0058;
    camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.0042, 0.04, 0.65);
  });

  const endPointer = (e) => {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) lastPinchDist = null;
    if (activePointers.size === 0) isDragging = false;
  };
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);

  canvas.addEventListener(
    'wheel',
    (e) => {
      camDist = THREE.MathUtils.clamp(camDist + e.deltaY * 0.006, 5.2, 24);
    },
    { passive: true }
  );

  // Resize handling
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    applyRendererPreset(renderer, currentPreset);
  });

  // Initial preset sync
  sky.applyPreset(currentPreset);
  ocean.applyPreset(currentPreset);

  hud.setLoading(1.0, 'Welcome to Solara Bay!');
  setTimeout(() => hud.finishLoading(), 280);

  // Main animation loop with smooth FPS counter
  let lastTime = performance.now();
  let elapsed = 0;
  let fpsFrames = 0;
  let fpsAccum = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) * 0.001, 0.05);
    lastTime = now;
    elapsed += dt;

    if (physicsOk) {
      stepPhysics(dt);
    }

    // Gentle cinematic orbit while on menu screen
    if (!isPlaying && !isDragging) {
      camYaw += dt * 0.14;
    }

    const cx = focusTarget.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist;
    const cy = focusTarget.y + Math.sin(camPitch) * camDist + 0.55;
    const cz = focusTarget.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist;
    camera.position.set(cx, cy, cz);
    camera.lookAt(focusTarget);

    sky.update(elapsed);
    ocean.update(elapsed);
    palms.update(elapsed);

    renderer.render(scene, camera);

    // Update FPS badge every ~0.4s
    fpsFrames += 1;
    fpsAccum += dt;
    if (fpsAccum >= 0.4) {
      hud.updateFps(fpsFrames / fpsAccum);
      fpsFrames = 0;
      fpsAccum = 0;
    }
  }

  requestAnimationFrame(animate);
}

bootstrap().catch((err) => {
  console.error(err);
  const banner = document.getElementById('error-banner');
  const msg = document.getElementById('error-message');
  if (banner && msg) {
    msg.textContent = err?.message || String(err);
    banner.classList.remove('hidden');
  }
});
