import * as THREE from 'three';
import { buildWorld } from './world.js';
import { createPlayer } from './player.js';
import { startHandTracking } from './webcam.js';

const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 260);
camera.position.set(0, 4.3, 13);

const world = buildWorld(scene);
const player = createPlayer(scene);

const status = document.getElementById('game-status');
const cameraButton = document.getElementById('camera-toggle');
const cameraVideo = document.getElementById('camera-preview');
const guideCard = document.getElementById('guide-card');
const guideText = document.getElementById('guide-text');
const cameraState = { forward: 0, turn: 0, controller: null, starting: false };
const keys = new Set();
let elapsed = 0;
let userHasTakenControl = false;
let sampleStatusUpdated = false;
let pointerDown = null;
let lastGuideLine = 0;

const guideLines = [
  'Ship. Tunnel. You walk. I supervise.',
  'That way is probably a way. Probably.',
  'I know the map. I just refuse to explain it.',
  'Keep moving, space-person. The scenery is being dramatic.'
];

function setStatus(message) {
  status.textContent = message;
}

cameraButton.addEventListener('click', async () => {
  if (cameraState.controller) {
    cameraState.controller.stop();
    cameraState.controller = null;
    cameraButton.textContent = 'Activar cámara';
    cameraVideo.hidden = true;
    setStatus('Control por teclado · W/A/S/D o flechas');
    return;
  }
  if (cameraState.starting) return;

  cameraState.starting = true;
  userHasTakenControl = true;
  cameraButton.disabled = true;
  cameraVideo.hidden = false;
  try {
    cameraState.controller = await startHandTracking({
      video: cameraVideo,
      onMotion: (forward, turn) => {
        cameraState.forward = forward;
        cameraState.turn = turn;
      },
      onStatus: setStatus
    });
    cameraButton.textContent = 'Desactivar cámara';
    setStatus('Cámara activa · mano arriba avanza · izquierda/derecha gira');
  } catch (error) {
    cameraVideo.hidden = true;
    setStatus(`${error.message} Podés jugar con W/A/S/D.`);
    cameraButton.textContent = 'Reintentar cámara';
  } finally {
    cameraState.starting = false;
    cameraButton.disabled = false;
  }
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
    event.preventDefault();
    userHasTakenControl = true;
    keys.add(key);
  }
});
document.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());

renderer.domElement.addEventListener('pointerdown', (event) => {
  pointerDown = { x: event.clientX, y: event.clientY, moved: false };
});
renderer.domElement.addEventListener('pointermove', (event) => {
  if (!pointerDown) return;
  const dx = event.clientX - pointerDown.x;
  if (Math.abs(dx) > 8) pointerDown.moved = true;
  if (pointerDown.moved && !cameraState.controller) {
    player.root.rotation.y -= dx * 0.004;
    pointerDown.x = event.clientX;
  }
});
renderer.domElement.addEventListener('pointerup', (event) => {
  if (!pointerDown || pointerDown.moved) {
    pointerDown = null;
    return;
  }
  const rect = renderer.domElement.getBoundingClientRect();
  const pointer = new THREE.Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1
  );
  const ray = new THREE.Raycaster();
  ray.setFromCamera(pointer, camera);
  const hits = ray.intersectObject(world.guide, true);
  if (hits.length) {
    lastGuideLine = (lastGuideLine + 1) % guideLines.length;
    guideText.textContent = guideLines[lastGuideLine];
    guideCard.hidden = false;
    window.setTimeout(() => { guideCard.hidden = true; }, 4200);
  }
  pointerDown = null;
});
renderer.domElement.addEventListener('pointercancel', () => { pointerDown = null; });

function getKeyboardMotion() {
  const forward = (keys.has('w') || keys.has('arrowup') ? 1 : 0)
    - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
  const turn = (keys.has('d') || keys.has('arrowright') ? 1 : 0)
    - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  return { forward, turn };
}

const clock = new THREE.Clock();
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;
  const keyboard = getKeyboardMotion();
  const sampleWalk = !userHasTakenControl && elapsed < 7 ? 0.58 : 0;
  if (!sampleStatusUpdated && !userHasTakenControl && elapsed >= 7) {
    sampleStatusUpdated = true;
    setStatus('Muestra terminada · probá la cámara o W/A/S/D');
  }
  const forward = cameraState.controller ? cameraState.forward : (keyboard.forward || sampleWalk);
  const turn = cameraState.controller ? cameraState.turn : keyboard.turn;

  player.update(dt, elapsed, turn, forward);
  world.guide.position.y = Math.sin(elapsed * 1.4) * 0.08;
  world.guide.rotation.y = Math.sin(elapsed * 0.45) * 0.18;

  const yaw = player.root.rotation.y;
  const offset = new THREE.Vector3(Math.sin(yaw) * 9, 4.1, Math.cos(yaw) * 9);
  const desired = player.root.position.clone().add(offset);
  camera.position.lerp(desired, 1 - Math.exp(-dt * 3.2));
  camera.lookAt(player.root.position.x, player.root.position.y + 1.25, player.root.position.z);

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
tick();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

window.addEventListener('beforeunload', () => {
  cameraState.controller?.stop();
});

window.NEXUS = { scene, camera, player, world, renderer };
