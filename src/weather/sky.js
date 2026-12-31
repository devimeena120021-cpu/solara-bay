import * as THREE from 'three';

export function createCoastalSky(scene) {
  const sunDirection = new THREE.Vector3(0.08, 0.145, -0.986).normalize();

  const skyGeo = new THREE.SphereGeometry(520, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: sunDirection.clone() },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir;
      uniform float uTime;
      varying vec3 vWorldDir;

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, -0.2, 1.0);

        // 1980s coastal sunset palette: deep twilight blue -> rose magenta -> warm peach gold
        vec3 colZenith = vec3(0.055, 0.095, 0.245);
        vec3 colMid = vec3(0.32, 0.175, 0.36);
        vec3 colHorizon = vec3(0.98, 0.45, 0.30);
        vec3 colLow = vec3(0.28, 0.14, 0.22);

        vec3 sky = mix(colHorizon, colMid, smoothstep(0.0, 0.28, h));
        sky = mix(sky, colZenith, smoothstep(0.22, 0.78, h));
        sky = mix(colLow, sky, smoothstep(-0.08, 0.04, h));

        // Subtle atmospheric horizon band around sunset direction
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        float wideGlow = pow(sunDot, 5.0);
        float coreHalo = pow(sunDot, 64.0);
        float sunDisc = smoothstep(0.9968, 0.9978, sunDot);

        sky += vec3(0.95, 0.42, 0.22) * wideGlow * 0.55;
        sky += vec3(1.0, 0.72, 0.38) * coreHalo * 0.85;
        sky = mix(sky, vec3(1.0, 0.93, 0.68), sunDisc);

        // Subtle layered retro sunset cloud streaks
        float cloudBand = smoothstep(0.04, 0.22, h) * (1.0 - smoothstep(0.22, 0.55, h));
        float streak = sin(dir.x * 16.0 + uTime * 0.04) * cos(dir.z * 9.0 + dir.y * 42.0);
        float wisp = smoothstep(0.35, 0.92, streak) * cloudBand * 0.16;
        sky = mix(sky, vec3(1.0, 0.58, 0.42), wisp * (0.45 + 0.55 * sunDot));

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });

  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.frustumCulled = false;
  scene.add(skyMesh);

  // Coastal dusk fog matching horizon
  scene.fog = new THREE.Fog('#c96858', 75, 460);

  // Warm sunset key directional light
  const sunLight = new THREE.DirectionalLight('#ffba88', 2.45);
  sunLight.position.copy(sunDirection).multiplyScalar(140);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 260;
  const d = 55;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // Cool twilight sky + warm sand bounce
  const hemiLight = new THREE.HemisphereLight('#6b88d6', '#7d4d42', 0.95);
  scene.add(hemiLight);

  // Subtle rim fill from ocean side so car body pops cleanly
  const rimLight = new THREE.DirectionalLight('#4ad0e8', 0.55);
  rimLight.position.set(-40, 22, 35);
  scene.add(rimLight);

  return {
    skyMesh,
    sunLight,
    sunDirection,
    update(elapsed) {
      skyMat.uniforms.uTime.value = elapsed;
    },
    applyPreset(preset) {
      if (scene.fog) {
        scene.fog.far = preset.fogFar;
      }
      sunLight.castShadow = preset.shadows;
      if (sunLight.shadow.mapSize.x !== preset.shadowMapSize) {
        sunLight.shadow.mapSize.set(preset.shadowMapSize, preset.shadowMapSize);
        if (sunLight.shadow.map) {
          sunLight.shadow.map.dispose();
          sunLight.shadow.map = null;
        }
      }
    },
  };
}
