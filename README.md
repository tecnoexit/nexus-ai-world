# NEXUS — Alien Child

> Simulador/teaser visual fan que recrea la fantasía del videojuego holográfico que juega Theodore en *HER* (2013): un avatar explora un entorno alienígena y el gancho es dirigirlo con gestos frente a la webcam.

**Demo:** https://tecnoexit.github.io/nexus-ai-world/

**Video:** [`docs/demo.mp4`](docs/demo.mp4)
**Estado:** primera pasada visual; no pretende ser un juego completo ni un mundo abierto terminado. La muestra automática busca comunicar el concepto en pocos segundos.

## Referencia

La secuencia del juego se conoce como **Alien Child**. En la película, Theodore recorre túneles holográficos y se encuentra con un personaje alienígena. El diseño original fue dirigido por David O’Reilly. En una entrevista, O’Reilly describe la navegación gestual como control de las extremidades del avatar y de la cámara; la escena se produjo con proyección y una perspectiva holográfica compuesta.

- [Entrevista a David O’Reilly y Kevin Dart — VICE](https://www.vice.com/en/article/meet-the-real-world-designers-behind-the-fictional-video-games-of-her/)
- [Secuencia Alien Child/Hologram — Motionographer](https://motionographer.com/2014/06/09/her-alien-child-hologram-sequences/)
- [Escena del videojuego — YouTube](https://www.youtube.com/watch?v=c8zDDPP3REE)

La película muestra solo fragmentos, no un juego comercial completo ni un mapa abierto navegable. Este prototipo expande el espacio explorable como homenaje, sin reutilizar modelos, audio ni otros archivos extraídos de la película. **No es un producto oficial ni está afiliado con los autores o titulares de *HER*.**

## Controles

- **Teclado:** `W/A/S/D` o flechas para moverte y girar.
- **Mouse:** arrastrar para girar la orientación.
- **Webcam (opcional):** pulsá **Activar cámara** y concedé permiso. Colocá una mano frente a la cámara: subirla avanza y moverla a los lados gira.
- **Interacción:** click en el personaje alienígena para ver una línea de diálogo local, preescrita.

El seguimiento de manos se ejecuta en el navegador usando MediaPipe Tasks Vision; las imágenes de cámara no se envían a un servidor. El navegador requiere un contexto seguro para conceder cámara (GitHub Pages o `localhost`). El control por teclado sigue disponible si no querés habilitar la cámara.

## Correr localmente

Serví la carpeta con cualquier servidor estático:

```bash
python -m http.server 8080
```

Abrí `http://localhost:8080`. Three.js y el modelo de seguimiento de manos se cargan desde CDN, por lo que necesitás conexión a internet.

## Roadmap

- [ ] Ajustar la silueta del avatar, el guía alienígena, la iluminación y las formas del entorno con más referencias de la escena.
- [ ] Expandir los túneles y rutas conectadas manteniendo navegación libre.
- [ ] Mejorar la animación procedural de caminar y las reacciones del guía.
- [ ] Afinar gestos, calibración y accesibilidad del control por webcam.
- [ ] Añadir audio propio, sin extraer voces ni música de la película.

## Contribuir

Buscamos colaboradores en Three.js/WebGL, animación, arte 3D, interacción por cámara y diseño de juegos. Abrí un issue con ideas o mejoras; también se aceptan pull requests.

## Licencia

Código bajo [MIT](LICENSE). Los nombres y la referencia a *HER* se usan para identificar el homenaje; el proyecto no es oficial.
