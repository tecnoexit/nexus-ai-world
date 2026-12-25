// main.js — bucle principal, cámara, interacción y panel de chat.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildWorld } from './world.js';
import { spawnAgents } from './agents.js';
import { greeting, respond } from './dialogue.js';

const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(10, 7, 14);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.5, 0);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 5;
controls.maxDistance = 45;

const { orb, orbLight } = buildWorld(scene);
const agents = spawnAgents(scene, 5);

// --- Interacción: click en un personaje abre el chat ---
const ray = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let active = null;

const chat = document.getElementById('chat');
const chatName = document.getElementById('chat-name');
const chatLog = document.getElementById('chat-log');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  ray.setFromCamera(pointer, camera);
  const hits = ray.intersectObjects(agents.map(a => a.group), true);
  if (!hits.length) return;
  let obj = hits[0].object;
  while (obj && !agents.find(a => a.group === obj)) obj = obj.parent;
  const agent = agents.find(a => a.group === obj);
  if (agent) openChat(agent);
});

function openChat(agent) {
  if (active) active.endTalk();
  active = agent;
  agent.startTalk();
  chatName.textContent = agent.name;
  chatLog.innerHTML = '';
  chat.hidden = false;
  addMsg('them', greeting(agent.name));
  chatInput.focus();
}

document.getElementById('chat-close').addEventListener('click', () => {
  chat.hidden = true;
  if (active) active.endTalk();
  active = null;
});

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text || !active) return;
  chatInput.value = '';
  addMsg('me', text);
  const typing = addMsg('them typing', '…');
  const reply = respond(active.name, text);
  setTimeout(() => {
    typing.classList.remove('typing');
    typing.textContent = reply;
    chatLog.scrollTop = chatLog.scrollHeight;
  }, 500 + Math.random() * 500);
});

function addMsg(cls, text) {
  const div = document.createElement('div');
  div.className = 'msg ' + cls;
  div.textContent = text;
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
  return div;
}

// --- Bucle ---
const clock = new THREE.Clock();
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  orb.position.y = 2.2 + Math.sin(t * 0.8) * 0.25;
  orbLight.position.copy(orb.position);
  orbLight.intensity = 26 + Math.sin(t * 2) * 6;
  for (const a of agents) a.update(dt, t, camera);
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
tick();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Hook de depuración/tests: permite inspeccionar el estado del mundo desde consola.
window.NEXUS = { scene, camera, agents, renderer };
