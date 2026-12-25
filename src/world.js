// world.js — el escenario: plaza cálida al atardecer, estética HER (2013).
import * as THREE from 'three';

export function buildWorld(scene) {
  // Cielo y niebla cálida de atardecer.
  scene.background = new THREE.Color(0x2a1a16);
  scene.fog = new THREE.Fog(0x2a1a16, 30, 90);

  // Luces: hemisférica suave + direccional cálida (sol bajo).
  const hemi = new THREE.HemisphereLight(0xf2a48d, 0x2b1d1a, 0.9);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffb08a, 1.4);
  sun.position.set(-18, 14, -10);
  scene.add(sun);

  // Suelo.
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(60, 48),
    new THREE.MeshStandardMaterial({ color: 0x3a2723, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // Plaza central: disco emisivo tenue.
  const plaza = new THREE.Mesh(
    new THREE.CircleGeometry(9, 40),
    new THREE.MeshStandardMaterial({ color: 0x4a332c, roughness: 0.9 })
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = 0.01;
  scene.add(plaza);

  // Orbe central pulsante (el "núcleo" del mundo).
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 32, 32),
    new THREE.MeshStandardMaterial({
      color: 0xe8604c, emissive: 0xe8604c, emissiveIntensity: 1.6, roughness: 0.3
    })
  );
  orb.position.set(0, 2.2, 0);
  scene.add(orb);
  const orbLight = new THREE.PointLight(0xe8604c, 30, 30);
  orbLight.position.copy(orb.position);
  scene.add(orbLight);

  // Bloques de ciudad alrededor, con ventanas emisivas.
  const blockMat = new THREE.MeshStandardMaterial({ color: 0x241a17, roughness: 0.95 });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xf2a48d, emissive: 0xf2a48d, emissiveIntensity: 0.9
  });
  const rng = mulberry32(7);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rng() * 0.2;
    const r = 22 + rng() * 22;
    const h = 4 + rng() * 14;
    const w = 3 + rng() * 4;
    const block = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), blockMat);
    block.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r);
    scene.add(block);
    // Unas pocas ventanas encendidas por bloque.
    for (let k = 0; k < 5; k++) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), winMat);
      const side = Math.floor(rng() * 4);
      const y = 1 + rng() * (h - 2);
      const off = (rng() - 0.5) * (w - 1);
      if (side === 0) win.position.set(off, y, w / 2 + 0.01);
      if (side === 1) { win.position.set(off, y, -w / 2 - 0.01); win.rotation.y = Math.PI; }
      if (side === 2) { win.position.set(w / 2 + 0.01, y, off); win.rotation.y = Math.PI / 2; }
      if (side === 3) { win.position.set(-w / 2 - 0.01, y, off); win.rotation.y = -Math.PI / 2; }
      win.position.add(block.position);
      win.position.y = y;
      scene.add(win);
    }
  }

  return { orb, orbLight };
}

// PRNG determinista para que el mundo sea igual en cada carga.
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
