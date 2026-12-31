export function createHud({ onPlay, onSelectPreset, initialPreset, detectedPreset, onToggleFps }) {
  const loadingScreen = document.getElementById('loading-screen');
  const loadingStatus = document.getElementById('loading-status');
  const loadingBarFill = document.getElementById('loading-bar-fill');

  const menuOverlay = document.getElementById('menu-overlay');
  const playBtn = document.getElementById('play-btn');
  const settingsOpenBtn = document.getElementById('settings-open-btn');

  const hud = document.getElementById('hud');
  const fpsBadge = document.getElementById('fps-badge');
  const hudPresetBtn = document.getElementById('hud-preset-btn');
  const hudMenuBtn = document.getElementById('hud-menu-btn');

  const settingsModal = document.getElementById('settings-modal');
  const settingsCloseBtn = document.getElementById('settings-close-btn');
  const presetButtons = Array.from(document.querySelectorAll('.preset-btn'));
  const detectedNote = document.getElementById('detected-preset-note');
  const physicsStatusLabel = document.getElementById('physics-status-label');
  const fpsToggle = document.getElementById('fps-toggle');

  const errorBanner = document.getElementById('error-banner');
  const errorMessage = document.getElementById('error-message');

  function setPresetUi(presetId) {
    hudPresetBtn.textContent = presetId.toUpperCase();
    for (const btn of presetButtons) {
      btn.classList.toggle('active', btn.dataset.preset === presetId);
    }
  }

  detectedNote.textContent = `Auto-detected preset for your device: ${detectedPreset.toUpperCase()}`;
  setPresetUi(initialPreset);

  playBtn.addEventListener('click', () => {
    menuOverlay.classList.add('hidden');
    hud.classList.remove('hidden');
    onPlay?.();
  });

  hudMenuBtn.addEventListener('click', () => {
    hud.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
  });

  const openSettings = () => settingsModal.classList.remove('hidden');
  const closeSettings = () => settingsModal.classList.add('hidden');

  settingsOpenBtn.addEventListener('click', openSettings);
  hudPresetBtn.addEventListener('click', openSettings);
  settingsCloseBtn.addEventListener('click', closeSettings);
  settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) closeSettings();
  });

  for (const btn of presetButtons) {
    btn.addEventListener('click', () => {
      const id = btn.dataset.preset;
      setPresetUi(id);
      onSelectPreset?.(id);
    });
  }

  fpsToggle.addEventListener('change', () => {
    const show = fpsToggle.checked;
    fpsBadge.classList.toggle('hidden', !show);
    onToggleFps?.(show);
  });

  return {
    setLoading(progress, text) {
      loadingBarFill.style.width = `${Math.round(progress * 100)}%`;
      if (text) loadingStatus.textContent = text;
    },
    finishLoading() {
      loadingScreen.classList.add('hidden');
      menuOverlay.classList.remove('hidden');
    },
    setPhysicsStatus(ready) {
      physicsStatusLabel.textContent = ready ? 'Rapier3D Ready' : 'Fallback (No WASM)';
    },
    updateFps(fps) {
      fpsBadge.textContent = `${Math.round(fps)} FPS`;
    },
    showError(err) {
      errorMessage.textContent = err?.message || String(err);
      errorBanner.classList.remove('hidden');
    },
  };
}
