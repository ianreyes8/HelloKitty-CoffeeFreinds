// Service worker: deja que la versión web abra sin internet.
// scripts/plugin-sin-internet.ts rellena VERSION y ARCHIVOS en cada build.
// Solo guarda archivos del juego: la partida vive en localStorage y aquí no se toca.
const VERSION = '__VERSION__';
const ARCHIVOS = ['__ARCHIVOS__'];

const PREFIJO = 'kitty-cafe-';
const CACHE = PREFIJO + VERSION;
const ESPERA_RED_MS = 4000;
const url = (ruta) => new URL(ruta, self.registration.scope).href;

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ARCHIVOS.map((a) => new Request(url(a), {cache: 'reload'}))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((claves) =>
        Promise.all(claves.filter((c) => c.startsWith(PREFIJO) && c !== CACHE).map((c) => caches.delete(c))),
      )
      .then(() => self.clients.claim()),
  );
});

// Con internet se abre siempre la versión más nueva; sin internet (o si la red
// tarda demasiado) se abre la guardada.
async function abrirJuego(evento) {
  const red = fetch(evento.request);
  red.catch(() => {});
  try {
    const respuesta = await Promise.race([
      red,
      new Promise((_, falla) => setTimeout(() => falla(new Error('red lenta')), ESPERA_RED_MS)),
    ]);
    if (respuesta.ok) return respuesta;
    throw new Error('respuesta ' + respuesta.status);
  } catch {
    const guardada = await caches.match(url('index.html'), {cacheName: CACHE});
    return guardada || red;
  }
}

async function archivoDelJuego(peticion) {
  const guardado = await caches.match(peticion, {cacheName: CACHE, ignoreVary: true});
  return guardado || fetch(peticion);
}

self.addEventListener('fetch', (evento) => {
  const {request} = evento;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    evento.respondWith(abrirJuego(evento));
  } else {
    evento.respondWith(archivoDelJuego(request));
  }
});
