# NEXUS AI WORLD

> Un videojuego web inspirado en **HER** (2013, Spike Jonze): un mundo con personajes autónomos impulsados por IA, construido con **ThreeJS** y pensado como **open source**.

**Demo jugable:** https://tecnoexit.github.io/nexus-ai-world/
**Video demo:** [`docs/demo.mp4`](docs/demo.mp4)
**Prototipo:** v0.1 · estado inicial, buscando colaboradores

---

## Qué es esto

En 2013 la película *HER* imaginó una IA con la que podías hablar de verdad.
NEXUS AI WORLD es nuestro intento de acercarnos a esa idea en formato videojuego web:
un mundo 3D accesible desde el navegador donde los personajes **deciden por sí mismos**
qué hacer (explorar, socializar, descansar) y con los que podés **conversar**.

Este repositorio contiene el **prototipo v0.1**, jugable y sin build: HTML + ES modules + ThreeJS por CDN.

## Qué hace el prototipo (hoy)

- Mundo 3D cálido al atardecer (estética HER) con plaza, orbe pulsante y ciudad de fondo.
- **5 personajes autónomos** con una IA de utilidad simple (necesidades de socializar / explorar / descansar) que eligen su propia acción.
- **Click en un personaje** para abrir un panel de chat y conversar.
- Cámara orbital (arrastrar / zoom).
- Cero dependencias de build: se sirve como sitio estático (GitHub Pages).

## Honestidad del prototipo

El diálogo de los personajes es un **simulador local por reglas** (`src/dialogue.js`),
**no un modelo de IA real**. Existe para demostrar la interacción y el tono sin API keys ni backend.
Conectar un LLM real es el siguiente hito del roadmap (ver abajo). No prometemos más de lo que hay.

## Correrlo localmente

No hay build. Serví la carpeta con cualquier servidor estático:

```bash
# con Python
python -m http.server 8080
# o con Node
npx serve .
```

Abrí `http://localhost:8080`. (Necesita internet para el CDN de ThreeJS.)

## Estructura

```
index.html          entrada + HUD + panel de chat
src/main.js         bucle, cámara, interacción, chat
src/world.js        escenario (luces, plaza, orbe, ciudad)
src/agents.js       personajes autónomos (IA de utilidad)
src/dialogue.js     diálogo simulado local (punto para conectar un LLM)
src/style.css       UI cálida estilo HER
docs/demo.mp4       video demostrativo
```

## Roadmap

- [ ] Conectar un LLM real a `dialogue.js` (interfaz de proveedor intercambiable).
- [ ] Memoria persistente por personaje entre sesiones.
- [ ] Más comportamientos autónomos (relaciones entre agentes, rutinas).
- [ ] Mundo más grande y editable; guardado de progreso.
- [ ] Multijugador ligero / presencia compartida.
- [ ] Audio ambiental y voces.

## Contribuir

Buscamos **devs (ThreeJS / WebGL, IA), artistas 3D, game designers** y personas que quieran apoyar o difundir.
No hace falta ser experto: abrir issues, proponer ideas y compartir el proyecto también suma.

1. Hacé fork y creá una rama.
2. Abrí un issue describiendo qué querés construir o corregir.
3. Mandá un pull request.

## Apoyar el proyecto

- **Aporte:** el QR del flyer lleva al aporte vía Binance (`https://app.binance.com/uni-qr/AQC3ubqf`).
- **Difusión:** compartir el proyecto ayuda tanto como un aporte.
- **Contacto:** [@alvarop95837980 en X](https://x.com/alvarop95837980) · LinkedIn en el perfil de X.

## Licencia

[MIT](LICENSE) — usalo, modificalo y sumate.
