# Solara Bay

An original 1980s coastal open-world action-driving game built with **Three.js**, **Rapier3D**, **Vite**, and **Capacitor** (Android landscape fullscreen).

## Project Structure
- `src/core/` — Config, graphics presets, Rapier3D physics engine
- `src/graphics/` — WebGLRenderer setup, ACES filmic tone mapping, DPR scaling
- `src/weather/` — Sunset sky shader, lighting, fog (clouds, wind & rain in Phase 6)
- `src/world/` — Coastal boulevard, ocean shader, palm trees (chunk streaming in Phase 5)
- `src/ui/` — Loading screen, main menu, HUD, FPS counter, graphics settings
- `src/player/` — Hero character & touch controls (Phase 3)
- `src/vehicles/` — Drivable vehicles & suspension (Phase 4 & 8)
- `src/audio/` — Engine, SFX & radio (Phase 10)
- `src/missions/` — Story, races, police & save system (Phase 9)

## Local Testing
```bash
npm install
npm run dev
```

## Automatic Android APK Build (GitHub Actions)
Every push to `main` automatically builds a debug APK via `.github/workflows/build-apk.yml` and publishes it to:
- **Releases → Latest APK (`latest-apk`)** — Direct 1-click download link
- **Actions → Build Android APK → Artifacts**
