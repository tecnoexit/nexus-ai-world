import * as THREE from 'three';

export function createPlayer(scene) {
  const root = new THREE.Group();
  const suit = new THREE.MeshStandardMaterial({
    color: 0xddd4c4,
    roughness: 0.72,
    flatShading: true
  });
  const dark = new THREE.MeshStandardMaterial({
    color: 0x26353c,
    roughness: 0.45,
    metalness: 0.18
  });
  const visor = new THREE.MeshStandardMaterial({
    color: 0x172a36,
    emissive: 0x102733,
    roughness: 0.16,
    metalness: 0.42
  });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.62, 5, 10), suit);
  torso.position.y = 1.12;
  root.add(torso);

  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.6, 0.28), dark);
  backpack.position.set(0, 1.24, -0.36);
  root.add(backpack);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.47, 20, 16), suit);
  helmet.position.y = 2.0;
  root.add(helmet);

  const faceplate = new THREE.Mesh(new THREE.SphereGeometry(0.35, 20, 16), visor);
  faceplate.position.set(0, 2.02, 0.23);
  faceplate.scale.set(0.83, 0.72, 0.42);
  root.add(faceplate);

  const limbPivots = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * 0.47, 1.4, 0);
    const armMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.46, 4, 8), suit);
    armMesh.position.y = -0.28;
    arm.add(armMesh);
    root.add(arm);
    limbPivots.push(arm);

    const leg = new THREE.Group();
    leg.position.set(side * 0.2, 0.73, 0);
    const legMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.42, 4, 8), dark);
    legMesh.position.y = -0.27;
    leg.add(legMesh);
    root.add(leg);
    limbPivots.push(leg);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.42), dark);
    boot.position.set(side * 0.2, 0.12, 0.08);
    root.add(boot);
  }

  const light = new THREE.PointLight(0x74d9e3, 1.7, 5);
  light.position.set(0, 2.2, 0);
  root.add(light);

  root.position.set(0, 0, 5);
  scene.add(root);

  let gait = 0;
  function update(dt, time, turn, forward) {
    root.rotation.y += turn * dt * 1.8;
    const moving = Math.abs(forward) > 0.05;
    if (moving) {
      const direction = new THREE.Vector3(Math.sin(root.rotation.y), 0, -Math.cos(root.rotation.y));
      root.position.addScaledVector(direction, forward * dt * 4.6);
      gait += dt * (5.5 + Math.abs(forward) * 5);
    }

    for (let i = 0; i < limbPivots.length; i++) {
      const phase = i < 2 ? i * Math.PI : (i - 2) * Math.PI + Math.PI;
      limbPivots[i].rotation.x = moving ? Math.sin(gait + phase) * 0.48 : Math.sin(time * 1.1 + i) * 0.025;
    }
    torso.position.y = 1.12 + (moving ? Math.abs(Math.sin(gait * 2)) * 0.045 : Math.sin(time * 1.4) * 0.018);
  }

  return { root, update };
}
