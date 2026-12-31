import RAPIER from '@dimforge/rapier3d-compat';

let rapierWorld = null;
let initialized = false;

export async function initPhysics() {
  if (initialized && rapierWorld) {
    return rapierWorld;
  }

  await RAPIER.init();
  const gravity = { x: 0.0, y: -9.81, z: 0.0 };
  rapierWorld = new RAPIER.World(gravity);

  // Solid coastal boulevard ground plane collider for upcoming player & vehicles
  const groundBodyDesc = RAPIER.RigidBodyDesc.fixed();
  const groundBody = rapierWorld.createRigidBody(groundBodyDesc);
  const groundColliderDesc = RAPIER.ColliderDesc.cuboid(300, 0.5, 300).setTranslation(0, -0.5, 0);
  rapierWorld.createCollider(groundColliderDesc, groundBody);

  initialized = true;
  return rapierWorld;
}

export function stepPhysics(dt) {
  if (!rapierWorld) return;
  rapierWorld.timestep = Math.min(Math.max(dt, 1 / 120), 1 / 20);
  rapierWorld.step();
}

export function getPhysicsWorld() {
  return rapierWorld;
}

export function isPhysicsReady() {
  return initialized;
}
