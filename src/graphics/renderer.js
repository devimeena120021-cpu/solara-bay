import * as THREE from 'three';

export function createRenderer(canvas, preset) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: preset.antialias,
    powerPreference: 'high-performance',
    stencil: false,
  });

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = preset.shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  applyRendererPreset(renderer, preset);
  return renderer;
}

export function applyRendererPreset(renderer, preset) {
  const dpr = Math.min(window.devicePixelRatio || 1, preset.maxPixelRatio) * preset.resolutionScale;
  renderer.setPixelRatio(Math.max(0.65, dpr));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.shadowMap.enabled = preset.shadows;
}
