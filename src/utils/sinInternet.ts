/**
 * Registra el service worker para que la versión web (y la PWA) abra sin internet.
 * La APK ya trae los archivos dentro, así que ahí no se registra.
 */
export function activarSinInternet(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  if ('Capacitor' in window) return;
  window.addEventListener('load', () => {
    // Si falla (por ejemplo, en una ventana privada), el juego sigue igual pero con internet.
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
