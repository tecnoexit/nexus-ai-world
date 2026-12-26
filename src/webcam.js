const VISION_VERSION = '0.10.20';
const VISION_CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VERSION}`;
const HAND_MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

export async function startHandTracking({ video, onMotion, onStatus }) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Este navegador no permite acceso a la cámara.');
  }

  onStatus('Solicitando permiso de cámara…');
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
  });
  video.srcObject = stream;
  video.muted = true;
  video.playsInline = true;
  await video.play();

  let landmarker;
  try {
    onStatus('Cargando el modelo de gestos…');
    const { FilesetResolver, HandLandmarker } = await import(`${VISION_CDN}/vision_bundle.mjs`);
    const fileset = await FilesetResolver.forVisionTasks(`${VISION_CDN}/wasm`);
    landmarker = await HandLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: HAND_MODEL, delegate: 'GPU' },
      runningMode: 'VIDEO',
      numHands: 1,
      minHandDetectionConfidence: 0.55,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5
    });
  } catch (error) {
    stream.getTracks().forEach(track => track.stop());
    video.srcObject = null;
    throw new Error(`No pude iniciar el seguimiento de manos: ${error.message}`);
  }

  onStatus('Cámara activa · poné una mano frente a la cámara');
  let active = true;
  let frame = 0;
  let lastRun = 0;

  function detect(now) {
    if (!active) return;
    frame = requestAnimationFrame(detect);
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || now - lastRun < 40) return;
    lastRun = now;

    const result = landmarker.detectForVideo(video, now);
    const hand = result.landmarks?.[0];
    if (!hand) {
      onMotion(0, 0);
      return;
    }

    // Palm center left/right steers; raising the hand moves forward.
    const palm = hand[9];
    const steer = Math.max(-1, Math.min(1, (palm.x - 0.5) * 2.5));
    const forward = Math.max(0, Math.min(1, (0.68 - palm.y) * 3.2));
    onMotion(forward, steer);
  }
  frame = requestAnimationFrame(detect);

  return {
    stop() {
      active = false;
      cancelAnimationFrame(frame);
      onMotion(0, 0);
      landmarker.close();
      stream.getTracks().forEach(track => track.stop());
      video.srcObject = null;
    }
  };
}
