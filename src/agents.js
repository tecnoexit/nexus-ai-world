// agents.js — personajes autónomos con una IA de utilidad simple.
// Cada agente tiene necesidades (socializar, explorar, descansar) y elige
// su próxima acción según cuál está más "alta". Es un prototipo de comportamiento
// autónomo; la capa de diálogo vive en dialogue.js.
import * as THREE from 'three';

const NAMES = ['Samantha', 'Theo', 'Isla', 'Ren', 'Amara'];
const COLORS = [0xe8604c, 0xf2a48d, 0x8fb8a8, 0xd9a05b, 0xb0766f];

export class Agent {
  constructor(scene, index) {
    this.name = NAMES[index % NAMES.length];
    this.color = COLORS[index % COLORS.length];
    this.state = 'wander';
    this.target = new THREE.Vector3();
    this.needs = { social: Math.random(), explore: Math.random(), rest: Math.random() };
    this.speed = 1.2 + Math.random() * 0.8;
    this.talkTimer = 0;

    this.group = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.35, 0.7, 6, 12),
      new THREE.MeshStandardMaterial({ color: this.color, roughness: 0.6 })
    );
    body.position.y = 0.85;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 20, 20),
      new THREE.MeshStandardMaterial({ color: 0xf6ead8, roughness: 0.5 })
    );
    head.position.y = 1.65;
    this.group.add(body, head);

    // Etiqueta con el nombre (sprite de canvas).
    this.label = makeLabel(this.name);
    this.label.position.y = 2.2;
    this.group.add(this.label);

    const a = (index / NAMES.length) * Math.PI * 2;
    this.group.position.set(Math.cos(a) * 6, 0, Math.sin(a) * 6);
    this.pickTarget();
    scene.add(this.group);
  }

  pickTarget() {
    const r = 4 + Math.random() * 12;
    const a = Math.random() * Math.PI * 2;
    this.target.set(Math.cos(a) * r, 0, Math.sin(a) * r);
  }

  // IA de utilidad: sube la necesidad más alta y decide el estado.
  think(dt) {
    this.needs.social += dt * 0.02;
    this.needs.explore += dt * 0.03;
    this.needs.rest += dt * 0.012;
    if (this.state === 'talk') return; // en conversación no cambia de estado
    const max = Math.max(this.needs.social, this.needs.explore, this.needs.rest);
    if (max === this.needs.rest && max > 0.8) this.state = 'rest';
    else if (max === this.needs.social && max > 0.7) this.state = 'social';
    else this.state = 'wander';
  }

  startTalk() { this.state = 'talk'; this.needs.social = 0; }
  endTalk() { this.state = 'wander'; this.needs.explore = 0; this.pickTarget(); }

  update(dt, t, camera) {
    this.think(dt);
    const pos = this.group.position;

    if (this.state === 'talk') {
      // Mirar hacia la cámara mientras habla.
      const look = new THREE.Vector3(camera.position.x, pos.y, camera.position.z);
      this.group.lookAt(look);
    } else if (this.state === 'rest') {
      // Quieto, respirando suave.
      this.group.scale.y = 1 + Math.sin(t * 1.5) * 0.02;
    } else {
      // wander / social: moverse hacia el objetivo.
      const dir = this.target.clone().sub(pos); dir.y = 0;
      const dist = dir.length();
      if (dist < 0.4) {
        this.pickTarget();
        if (this.state === 'social') this.needs.social = 0;
        if (this.state === 'wander') this.needs.explore = 0;
      } else {
        dir.normalize();
        pos.addScaledVector(dir, this.speed * dt);
        this.group.lookAt(pos.clone().add(dir));
      }
      this.group.scale.y = 1;
    }

    // Bob sutil al caminar.
    const moving = this.state === 'wander' || this.state === 'social';
    this.group.position.y = moving ? Math.abs(Math.sin(t * 6)) * 0.06 : 0;
    this.label.material.opacity = 0.85;
  }
}

function makeLabel(text) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.font = '600 32px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(246,234,216,0.95)';
  ctx.fillText(text, 128, 32);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.4, 0.6, 1);
  return sprite;
}

export function spawnAgents(scene, count = 5) {
  return Array.from({ length: count }, (_, i) => new Agent(scene, i));
}
