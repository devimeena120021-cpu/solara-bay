import * as THREE from 'three';

function createSinglePalmTree(trunkMat, leafMat, seed) {
  const group = new THREE.Group();
  const height = 8.4 + ((seed * 17) % 10) * 0.22;
  const leanX = (((seed * 31) % 10) - 5) * 0.14;
  const leanZ = (((seed * 13) % 10) - 5) * 0.08;

  const segments = 7;
  let px = 0;
  let py = 0;
  let pz = 0;

  for (let i = 0; i < segments; i++) {
    const t = (i + 1) / segments;
    const rBot = THREE.MathUtils.lerp(0.32, 0.15, i / segments);
    const rTop = THREE.MathUtils.lerp(0.32, 0.15, t);
    const segH = height / segments;

    const segGeo = new THREE.CylinderGeometry(rTop, rBot, segH * 1.08, 7);
    const segMesh = new THREE.Mesh(segGeo, trunkMat);
    const nx = px + leanX * t * 0.35;
    const nz = pz + leanZ * t * 0.35;
    segMesh.position.set((px + nx) * 0.5, py + segH * 0.5, (pz + nz) * 0.5);
    segMesh.rotation.z = -leanX * t * 0.18;
    segMesh.rotation.x = leanZ * t * 0.18;
    segMesh.castShadow = true;
    segMesh.receiveShadow = true;
    group.add(segMesh);

    px = nx;
    py += segH;
    pz = nz;
  }

  // Swaying crown of curved palm fronds
  const crown = new THREE.Group();
  crown.position.set(px, py - 0.1, pz);
  crown.userData.swayPhase = seed * 1.37;

  const frondCount = 9;
  const frondGeo = new THREE.BoxGeometry(0.68, 0.06, 3.6);
  frondGeo.translate(0, 0, 1.8);

  for (let f = 0; f < frondCount; f++) {
    const angle = (f / frondCount) * Math.PI * 2 + (seed % 3) * 0.25;
    const frondPivot = new THREE.Group();
    frondPivot.rotation.y = angle;
    frondPivot.rotation.x = 0.22 + (f % 2) * 0.24;

    const frond = new THREE.Mesh(frondGeo, leafMat);
    frond.castShadow = true;
    frondPivot.add(frond);

    // Drooping tip segment
    const tipGeo = new THREE.BoxGeometry(0.46, 0.05, 1.9);
    tipGeo.translate(0, 0, 0.95);
    const tip = new THREE.Mesh(tipGeo, leafMat);
    tip.position.set(0, 0, 3.4);
    tip.rotation.x = 0.42;
    frondPivot.add(tip);

    crown.add(frondPivot);
  }

  group.add(crown);
  return { group, crown };
}

export function createPalmBoulevard(scene) {
  const trunkMat = new THREE.MeshStandardMaterial({
    color: '#6b4f3a',
    roughness: 0.92,
    metalness: 0.04,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: '#2b5e40',
    roughness: 0.72,
    metalness: 0.06,
  });

  const crowns = [];
  const parent = new THREE.Group();

  let seed = 1;
  for (let z = -110; z <= 110; z += 18) {
    // Ocean-side promenade palms
    const left = createSinglePalmTree(trunkMat, leafMat, seed++);
    left.group.position.set(-10.5 + (seed % 2) * 1.1, 0, z);
    parent.add(left.group);
    crowns.push(left.crown);

    // Hotel-side sidewalk palms
    const right = createSinglePalmTree(trunkMat, leafMat, seed++);
    right.group.position.set(10.5 - (seed % 2) * 0.8, 0, z + 9);
    parent.add(right.group);
    crowns.push(right.crown);
  }

  scene.add(parent);

  return {
    parent,
    update(elapsed) {
      for (let i = 0; i < crowns.length; i++) {
        const c = crowns[i];
        const phase = c.userData.swayPhase;
        c.rotation.z = Math.sin(elapsed * 1.1 + phase) * 0.055;
        c.rotation.x = Math.cos(elapsed * 0.85 + phase) * 0.035;
      }
    },
  };
}
