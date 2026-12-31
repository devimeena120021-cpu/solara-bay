import * as THREE from 'three';

function createRoadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Asphalt base
  ctx.fillStyle = '#2c303a';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 35 + Math.floor(Math.random() * 32);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Crisp white shoulder lines
  ctx.fillStyle = '#e7e4dc';
  ctx.fillRect(22, 0, 10, 512);
  ctx.fillRect(480, 0, 10, 512);

  // Classic double warm-amber dashed center line
  ctx.fillStyle = '#f2b84b';
  for (let y = 16; y < 512; y += 96) {
    ctx.fillRect(246, y, 7, 52);
    ctx.fillRect(259, y, 7, 52);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 22);
  tex.anisotropy = 8;
  return tex;
}

function createPrototypeSportsCar() {
  const car = new THREE.Group();

  const bodyPaint = new THREE.MeshStandardMaterial({
    color: '#1b2640',
    metalness: 0.78,
    roughness: 0.22,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#11141c',
    metalness: 0.35,
    roughness: 0.65,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#162436',
    metalness: 0.9,
    roughness: 0.08,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: '#ff2b4a',
    emissive: '#ff1f45',
    emissiveIntensity: 3.2,
    roughness: 0.25,
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: '#fff2cf',
    emissive: '#ffdc96',
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: '#c9d1dc',
    metalness: 0.88,
    roughness: 0.2,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: '#14161b',
    roughness: 0.92,
  });

  // Lower chassis wedge
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.54, 4.48), bodyPaint);
  base.position.set(0, 0.56, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  car.add(base);

  // Sloped front nose
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.26, 1.15), bodyPaint);
  nose.position.set(0, 0.62, -1.78);
  nose.rotation.x = 0.22;
  nose.castShadow = true;
  car.add(nose);

  // Cabin canopy
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.44, 1.86), glassMat);
  cabin.position.set(0, 1.0, 0.16);
  cabin.castShadow = true;
  car.add(cabin);

  // Roof cap
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.1, 1.24), bodyPaint);
  roof.position.set(0, 1.24, 0.22);
  car.add(roof);

  // Rear louvers / deck
  const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.24, 1.05), trimMat);
  rearDeck.position.set(0, 0.9, 1.56);
  rearDeck.rotation.x = -0.1;
  car.add(rearDeck);

  // Signature 1980s taillight bar
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.14, 0.08), tailMat);
  tailBar.position.set(0, 0.64, 2.25);
  car.add(tailBar);

  // Pop-up style recessed headlights
  const hlLeft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.08), headMat);
  hlLeft.position.set(-0.62, 0.58, -2.26);
  car.add(hlLeft);
  const hlRight = hlLeft.clone();
  hlRight.position.x = 0.62;
  car.add(hlRight);

  // Soft ruby glow behind taillights
  const tailGlow = new THREE.PointLight('#ff2e55', 2.6, 8, 2);
  tailGlow.position.set(0, 0.7, 2.75);
  car.add(tailGlow);

  // Rear spoiler
  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.08, 0.34), bodyPaint);
  wing.position.set(0, 1.04, 2.02);
  wing.castShadow = true;
  car.add(wing);

  // Four wheels
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 20);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.3, 14);
  rimGeo.rotateZ(Math.PI / 2);

  const offsets = [
    [-0.98, 0.36, -1.36],
    [0.98, 0.36, -1.36],
    [-1.0, 0.36, 1.38],
    [1.0, 0.36, 1.38],
  ];
  for (const [wx, wy, wz] of offsets) {
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.position.set(wx, wy, wz);
    tire.castShadow = true;
    car.add(tire);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.position.set(wx, wy, wz);
    car.add(rim);
  }

  return car;
}

export function createCoastalScene(scene) {
  const worldGroup = new THREE.Group();

  // Coastal highway road strip
  const roadTex = createRoadTexture();
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.48,
    metalness: 0.14,
  });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(15, 280), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.y = 0.01;
  road.receiveShadow = true;
  worldGroup.add(road);

  // Sidewalks / boardwalk curb
  const curbMat = new THREE.MeshStandardMaterial({
    color: '#9b9690',
    roughness: 0.86,
  });
  const leftWalk = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.16, 280), curbMat);
  leftWalk.position.set(-10.25, 0.08, 0);
  leftWalk.receiveShadow = true;
  worldGroup.add(leftWalk);

  const rightWalk = new THREE.Mesh(new THREE.BoxGeometry(10, 0.16, 280), curbMat);
  rightWalk.position.set(12.5, 0.08, 0);
  rightWalk.receiveShadow = true;
  worldGroup.add(rightWalk);

  // Warm sandy beach sloping smoothly toward the ocean
  const beachMat = new THREE.MeshStandardMaterial({
    color: '#d8b288',
    roughness: 0.96,
  });
  const beach = new THREE.Mesh(new THREE.BoxGeometry(22, 0.5, 280), beachMat);
  beach.position.set(-23.5, -0.34, 0);
  beach.rotation.z = 0.04;
  beach.receiveShadow = true;
  worldGroup.add(beach);

  // Inland ground base under city strip
  const cityGroundMat = new THREE.MeshStandardMaterial({
    color: '#465446',
    roughness: 0.95,
  });
  const inland = new THREE.Mesh(new THREE.PlaneGeometry(240, 280), cityGroundMat);
  inland.rotation.x = -Math.PI / 2;
  inland.position.set(136, -0.02, 0);
  inland.receiveShadow = true;
  worldGroup.add(inland);

  // Retro pastel 1980s coastal art-deco hotel strip
  const pastelColors = ['#f4d9c6', '#f2b8b5', '#b8dfd8', '#f5e2a8', '#d7c8e8', '#f7cbb2'];
  const accentColors = ['#ff6e4a', '#26c6da', '#ff9e44', '#ff5c8a'];
  const windowMat = new THREE.MeshStandardMaterial({
    color: '#1d2d44',
    emissive: '#ffb86c',
    emissiveIntensity: 0.42,
    roughness: 0.28,
    metalness: 0.65,
  });

  for (let i = 0; i < 11; i++) {
    const z = -105 + i * 21;
    const width = 12 + (i % 3) * 3.5;
    const height = 11 + ((i * 7) % 5) * 4.2;
    const depth = 13 + (i % 2) * 3;

    const bldgMat = new THREE.MeshStandardMaterial({
      color: pastelColors[i % pastelColors.length],
      roughness: 0.78,
      metalness: 0.05,
    });
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), bldgMat);
    bldg.position.set(24 + width * 0.5, height * 0.5, z);
    bldg.castShadow = true;
    bldg.receiveShadow = true;
    worldGroup.add(bldg);

    // Subtle glowing roof accent bar (1980s coastal signage vibe)
    const signColor = accentColors[i % accentColors.length];
    const signMat = new THREE.MeshStandardMaterial({
      color: signColor,
      emissive: signColor,
      emissiveIntensity: 1.9,
      roughness: 0.3,
    });
    const signBar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, depth * 0.78), signMat);
    signBar.position.set(23.85, height - 1.1, z);
    worldGroup.add(signBar);

    // Horizontal window bands facing the beach
    const floors = Math.max(2, Math.floor(height / 3.4));
    for (let f = 1; f < floors; f++) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.15, depth * 0.72), windowMat);
      win.position.set(23.95, f * 3.1, z);
      worldGroup.add(win);
    }
  }

  // Coastal street lamps with warm dusk glow
  const poleMat = new THREE.MeshStandardMaterial({
    color: '#2c3340',
    metalness: 0.6,
    roughness: 0.45,
  });
  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: '#ffe0a8',
    emissive: '#ffbe6b',
    emissiveIntensity: 2.6,
    roughness: 0.2,
  });

  for (let z = -96; z <= 96; z += 24) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 6.4, 8), poleMat);
    pole.position.set(-8.1, 3.2, z);
    pole.castShadow = true;
    worldGroup.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), poleMat);
    arm.position.set(-7.3, 6.3, z);
    worldGroup.add(arm);

    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.26), lampBulbMat);
    bulb.position.set(-6.75, 6.18, z);
    worldGroup.add(bulb);
  }

  // Hero showcase car parked smoothly facing down the boulevard toward sunset
  const showcaseCar = createPrototypeSportsCar();
  showcaseCar.position.set(-2.6, 0.02, 2.5);
  showcaseCar.rotation.y = 0.08;
  worldGroup.add(showcaseCar);

  scene.add(worldGroup);

  return {
    worldGroup,
    showcaseCar,
  };
}
