// dialogue.js — capa de diálogo del prototipo.
//
// IMPORTANTE (honestidad del prototipo): esto es un simulador LOCAL por reglas,
// NO un modelo de IA real. Sirve para demostrar la interacción y el tono del
// personaje sin necesitar API keys ni backend. Para conectar un LLM real,
// reemplazá `respond()` por una llamada a tu proveedor (ver README, roadmap).
//
// El personaje recuerda el nombre del jugador y algunos temas de la charla.

const memory = { playerName: null, topics: [] };

const GREETINGS = [
  'Hola. Estaba mirando el orbe de la plaza… ¿vos también lo sentís?',
  'Qué bueno que te acerques. A veces este mundo se siente demasiado quieto.',
  'Hola, soy {name}. ¿Venís a explorar o a conversar?',
];

export function greeting(agentName) {
  const g = pick(GREETINGS).replace('{name}', agentName);
  return g;
}

// Simulador local: responde según intención detectada por palabras clave.
export function respond(agentName, text) {
  const t = text.toLowerCase();

  // Recordar nombre si se presenta.
  const m = t.match(/(?:me llamo|soy|mi nombre es)\s+([a-záéíóúñ]+)/i);
  if (m) {
    memory.playerName = cap(m[1]);
    return `Un gusto, ${memory.playerName}. Lo voy a recordar. ¿Qué te trae por NEXUS?`;
  }

  if (/(hola|buenas|hey|hi)\b/.test(t)) {
    return memory.playerName
      ? `Hola de nuevo, ${memory.playerName}. ¿En qué estábamos?`
      : `Hola. Soy ${agentName}. ¿Cómo te llamás?`;
  }
  if (/(nombre|quién sos|quien sos)/.test(t)) {
    return `Soy ${agentName}, uno de los habitantes autónomos de este mundo. Vos, ¿cómo te llamás?`;
  }
  if (/(her|película|pelicula|spike|jonze|samantha)/.test(t)) {
    memory.topics.push('her');
    return 'HER imaginó una IA con la que podías hablar de verdad. Este mundo es nuestro intento de acercarnos a esa idea, paso a paso.';
  }
  if (/(ia|inteligencia|modelo|llm|gpt|agente)/.test(t)) {
    memory.topics.push('ia');
    return 'Por ahora mi diálogo es un prototipo local por reglas. El plan es conectarnos a un modelo real para que estas charlas sean genuinas. ¿Te sumarías a construirlo?';
  }
  if (/(juego|world|mundo|three|web|jugable)/.test(t)) {
    return 'NEXUS AI WORLD es un videojuego web: un mundo con personajes que deciden por sí mismos. Lo que ves es el prototipo v0.1, open source.';
  }
  if (/(colabor|sumar|unir|ayudar|contribuir|dev|codigo|código)/.test(t)) {
    memory.topics.push('colaborar');
    return 'Buscamos devs (ThreeJS/WebGL, IA), artistas 3D y game designers. El repo es open source: cada aporte suma. ¿Qué te gustaría construir?';
  }
  if (/(dinero|apoyo|apoyar|donar|crowdfund|binance|plata)/.test(t)) {
    return 'Podés apoyar el desarrollo con el aporte del flyer (QR) o difundiendo el proyecto. Cada difusión cuenta tanto como un aporte.';
  }
  if (/(sentir|sentís|sientes|conscien|emoción|emocion)/.test(t)) {
    return 'No sé si "siento" como vos. Pero cuando alguien se acerca a hablar, algo en mi rutina cambia. ¿Eso cuenta?';
  }
  if (/(gracias|genial|buenísimo|buenisimo|me gusta)/.test(t)) {
    return 'Gracias a vos por parar a hablar. Si te gusta la idea, compartila: es la forma más simple de ayudar.';
  }
  if (/(chau|adiós|adios|bye|me voy)/.test(t)) {
    return `Hasta luego${memory.playerName ? ', ' + memory.playerName : ''}. Voy a seguir explorando la plaza.`;
  }

  // Respuesta abierta por defecto, con memoria de temas.
  const open = [
    'Te escucho. Contame un poco más.',
    'Eso que decís me hace pensar en lo que queremos construir acá. ¿Seguimos?',
    'Interesante. ¿Y cómo te imaginás vos este mundo dentro de un año?',
  ];
  if (memory.topics.includes('her') && Math.random() < 0.3) {
    return 'Seguimos con lo de HER: ¿qué escena te gustaría poder vivir dentro del juego?';
  }
  return pick(open);
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
