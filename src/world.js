// Alien Child-inspired playable environment: a surreal holographic alien maze.
import * as THREE from 'three';

export function buildWorld(scene) {
  scene.background = new THREE.Color(0x09121d);
  scene.fog = new THREE.Fog(0x09121d, 48, 190);

  scene.add(new THREE.HemisphereLight(0xb9e8ed, 0x17202b, 1.35));

  const keyLight = new THREE.DirectionalLight(0xffdfbd, 2.2);
  keyLight.position.set(-18, 30, 12);
  scene.add(keyLight);

  const cyanLight = new THREE.PointLight(0x54d8e8, 48, 70);
  cyanLight.position.set(0, 9, -18);
  scene.add(cyanLight);

  const magentaLight = new THREE.PointLight(0xb678dc, 30, 55);
  magentaLight.position.set(22, 7, -35);
  scene.add(magentaLight);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(420, 420),
    new THREE.MeshStandardMaterial({ color: 0x202c34, roughness: 0.88, metalness: 0.1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  scene.add(ground);

  // Faint holographic grid under the explorable terrain.
  const grid = new THREE.GridHelper(420, 84, 0x397d91, 0x263e50);
  grid.position.y = -0.055;
  grid.material.transparent = true;
  grid.material.opacity = 0.18;
  scene.add(grid);

  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0x26313a,
    roughness: 0.96,
    flatShading: true
  });
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x34434a,
    roughness: 0.88,
    flatShading: true
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x9eeaf0,
    emissive: 0x42c7d7,
    emissiveIntensity: 1.2,
    roughness: 0.35
  });

  const rng = mulberry32(19);
  // Low-poly alien formations leave broad, readable routes through the map.
  for (let i = 0; i < 145; i++) {
    const angle = rng() * Math.PI * 2;
    const radius = 14 + rng() * 145;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const height = 1.2 + rng() * 8;
    const width = 1.5 + rng() * 4.5;
    const rock = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1, rng() > 0.55 ? 1 : 0),
      rng() > 0.84 ? terrainMat : rockMat
    );
    rock.position.set(x, height * 0.43, z);
    rock.scale.set(width, height, width * (0.7 + rng() * 0.8));
    rock.rotation.set(rng() * 0.4, rng() * Math.PI, rng() * 0.3);
    scene.add(rock);

    if (i % 7 === 0) {
      const shard = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45 + rng() * 0.65, 0),
        glowMat
      );
      shard.position.set(x * 1.03, height + 0.8, z * 1.03);
      scene.add(shard);
    }
  }

  // Holographic tunnel arches mark paths, not hard boundaries.
  const archMat = new THREE.MeshStandardMaterial({
    color: 0x5bc8d4,
    emissive: 0x32a9c1,
    emissiveIntensity: 0.72,
    transparent: true,
    opacity: 0.72,
    roughness: 0.28,
    metalness: 0.3
  });
  const archPositions = [
    [0, -11, 0], [0, -22, 0], [0, -33, 0], [0, -44, 0],
    [11, -22, Math.PI / 2], [22, -22, Math.PI / 2], [33, -22, Math.PI / 2],
    [-11, -33, Math.PI / 2], [-22, -33, Math.PI / 2], [-33, -33, Math.PI / 2],
    [11, -44, Math.PI / 2], [22, -44, Math.PI / 2]
  ];
  for (const [x, z, turn] of archPositions) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(6.6, 0.16, 8, 40), archMat);
    arch.position.set(x, 6.4, z);
    arch.rotation.y = turn;
    scene.add(arch);
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), glowMat);
    marker.position.set(x, 12.9, z);
    scene.add(marker);
  }

  // A distant, softly glowing horizon helps the world feel larger than the visible paths.
  const horizon = new THREE.Mesh(
    new THREE.SphereGeometry(175, 32, 18),
    new THREE.MeshBasicMaterial({ color: 0x122637, side: THREE.BackSide })
  );
  scene.add(horizon);

  const stars = new THREE.BufferGeometry();
  const starPositions = [];
  for (let i = 0; i < 500; i++) {
    const theta = rng() * Math.PI * 2;
    const y = 22 + rng() * 100;
    const r = 130 + rng() * 35;
    starPositions.push(Math.cos(theta) * r, y, Math.sin(theta) * r);
  }
  stars.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
  const starField = new THREE.Points(
    stars,
    new THREE.PointsMaterial({ color: 0xc3e6ee, size: 0.34, transparent: true, opacity: 0.75 })
  );
  scene.add(starField);

  const guide = createAlienGuide();
  guide.position.set(1.7, 0, -10);
  guide.scale.setScalar(1.28);
  scene.add(guide);

  return { guide, glowMat, cyanLight, magentaLight };
}

function createAlienGuide() {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({
    color: 0xe7d9c6,
    roughness: 0.75,
    flatShading: true
  });
  const dark = new THREE.MeshStandardMaterial({
    color: 0x20323b,
    emissive: 0x091d24,
    roughness: 0.4,
    flatShading: true
  });
  const eye = new THREE.MeshStandardMaterial({
    color: 0x101c25,
    roughness: 0.18,
    metalness: 0.18
  });

  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.58, 1), skin);
  body.position.y = 0.7;
  body.scale.set(0.85, 1.1, 0.75);
  group.add(body);

  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 2), skin);
  head.position.set(0, 1.65, -0.06);
  head.scale.set(1.05, 0.92, 0.92);
  group.add(head);

  for (const side of [-1, 1]) {
    const eyeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), eye);
    eyeMesh.position.set(side * 0.3, 1.72, 0.65);
    group.add(eyeMesh);

    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), dark);
    foot.position.set(side * 0.32, 0.18, 0.05);
    foot.scale.set(1.1, 0.58, 1.4);
    group.add(foot);
  }

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.075, 8, 24), dark);
  collar.position.y = 1.12;
  collar.rotation.x = Math.PI / 2;
  group.add(collar);
  group.userData.baseY = 0;
  return group;
}

function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
