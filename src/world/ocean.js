import * as THREE from 'three';

export function createOcean(scene, sunDirection, segments = 96) {
  const oceanGeo = new THREE.PlaneGeometry(900, 900, segments, segments);
  oceanGeo.rotateX(-Math.PI / 2);

  const oceanMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: sunDirection.clone().normalize() },
      uFogColor: { value: new THREE.Color('#c96858') },
      uFogNear: { value: 75.0 },
      uFogFar: { value: 460.0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying float vWaveHeight;

      void main() {
        vec3 pos = position;
        float w1 = sin(pos.x * 0.08 + uTime * 1.15) * 0.22;
        float w2 = cos(pos.z * 0.11 - uTime * 0.92) * 0.18;
        float w3 = sin((pos.x + pos.z) * 0.16 + uTime * 1.6) * 0.09;
        pos.y += w1 + w2 + w3;
        vWaveHeight = w1 + w2 + w3;

        vec4 worldPos = modelMatrix * vec4(pos, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vWorldPos;
      varying float vWaveHeight;

      void main() {
        vec3 viewVec = normalize(cameraPosition - vWorldPos);

        // Animated ripples for fake normal without expensive RTT reflection passes on mobile
        float nx = cos(vWorldPos.x * 0.42 + uTime * 1.7) * 0.09
                 + sin(vWorldPos.z * 0.65 - uTime * 1.3) * 0.05;
        float nz = sin(vWorldPos.z * 0.39 - uTime * 1.4) * 0.09
                 + cos(vWorldPos.x * 0.58 + uTime * 1.1) * 0.05;
        vec3 normal = normalize(vec3(nx, 1.0, nz));

        float fresnel = pow(1.0 - max(dot(viewVec, normal), 0.0), 3.2);
        vec3 deepColor = vec3(0.03, 0.16, 0.28);
        vec3 shallowColor = vec3(0.06, 0.45, 0.52);
        vec3 skyReflect = vec3(0.84, 0.36, 0.36);

        vec3 color = mix(deepColor, shallowColor, smoothstep(-0.35, 0.35, vWaveHeight));
        color = mix(color, skyReflect, fresnel * 0.62);

        // Crisp shimmering sunset path on the water
        vec3 halfVec = normalize(normalize(uSunDir) + viewVec);
        float spec = pow(max(dot(normal, halfVec), 0.0), 140.0);
        float wideSpec = pow(max(dot(normal, halfVec), 0.0), 18.0);
        color += vec3(1.0, 0.80, 0.48) * (spec * 1.6 + wideSpec * 0.22);

        // Subtle shoreline foam along beach edge (x around -34 to -26)
        float shoreDist = abs(vWorldPos.x + 28.0);
        float foam = (1.0 - smoothstep(0.0, 3.8, shoreDist))
          * (0.55 + 0.45 * sin(vWorldPos.z * 0.45 + uTime * 2.1));
        color = mix(color, vec3(0.95, 0.92, 0.88), clamp(foam * 0.65, 0.0, 0.65));

        // Distance fog blend
        float dist = length(cameraPosition - vWorldPos);
        float fogFactor = smoothstep(uFogNear, uFogFar, dist);
        color = mix(color, uFogColor, fogFactor);

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(oceanGeo, oceanMat);
  mesh.position.set(-472, -0.58, 0);
  scene.add(mesh);

  return {
    mesh,
    update(elapsed) {
      oceanMat.uniforms.uTime.value = elapsed;
    },
    applyPreset(preset) {
      oceanMat.uniforms.uFogFar.value = preset.fogFar;
    },
  };
}
