export const GAME_NAME = 'Solara Bay';
export const GAME_PHASE = 1;

export const GRAPHICS_PRESETS = {
  low: {
    id: 'low',
    label: 'LOW',
    resolutionScale: 0.72,
    maxPixelRatio: 1.0,
    shadows: false,
    shadowMapSize: 512,
    antialias: false,
    fogFar: 260,
    oceanSegments: 36,
    targetFps: 30,
  },
  medium: {
    id: 'medium',
    label: 'MEDIUM',
    resolutionScale: 0.85,
    maxPixelRatio: 1.25,
    shadows: true,
    shadowMapSize: 1024,
    antialias: true,
    fogFar: 360,
    oceanSegments: 64,
    targetFps: 30,
  },
  high: {
    id: 'high',
    label: 'HIGH',
    resolutionScale: 1.0,
    maxPixelRatio: 1.75,
    shadows: true,
    shadowMapSize: 2048,
    antialias: true,
    fogFar: 480,
    oceanSegments: 96,
    targetFps: 60,
  },
  ultra: {
    id: 'ultra',
    label: 'ULTRA',
    resolutionScale: 1.0,
    maxPixelRatio: 2.0,
    shadows: true,
    shadowMapSize: 2048,
    antialias: true,
    fogFar: 620,
    oceanSegments: 128,
    targetFps: 60,
  },
};

export function detectBestPreset() {
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const memory = navigator.deviceMemory || 4;
  const cores = navigator.hardwareConcurrency || 4;

  if (!isMobile) {
    return cores >= 8 && memory >= 8 ? 'high' : 'medium';
  }
  if (memory <= 3 || cores <= 4) {
    return 'low';
  }
  if (memory >= 8 && cores >= 8) {
    return 'high';
  }
  return 'medium';
}
