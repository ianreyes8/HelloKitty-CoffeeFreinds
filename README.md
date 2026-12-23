# Kitty's Sweet Café

Juego kawaii de gestión de cafetería y amistad: prepara recetas combinando
ingredientes en la secuencia correcta, atiende a personajes clientes antes
de que se les acabe la paciencia, gana Lazos (la moneda del juego) y corazones,
sube la amistad con cada personaje y decora tu propia cafetería.

Es una aplicación 100% del lado del cliente: no tiene servidor, API ni base
de datos. Todo el progreso se guarda en el `localStorage` del dispositivo
donde se juega.

## Modos de juego

- **Relajado** — sin límite de tiempo, ideal para aprender las recetas.
- **Por niveles** — progresión por días; cada día desbloquea ingredientes y
  recetas nuevas.
- **Hora pico** — contrarreloj de 60 segundos con combo de entregas.
- **Infinito** — oleadas con dificultad creciente y vidas limitadas.

## Tecnologías

- **React 19 + TypeScript**, compilado con **Vite 8**.
- **Tailwind CSS 4** para los estilos.
- **Web Audio API** — toda la música y los efectos se sintetizan en vivo
  (sin archivos de audio).
- **PWA** instalable (`manifest.webmanifest` + service worker).
- **Capacitor** para empaquetar el juego como app Android.
- Pruebas con el corredor nativo de Node (`node:test`).

## Empezar

```bash
npm install
npm run dev       # servidor de desarrollo en http://localhost:3000
```

Otros scripts:

| Script | Qué hace |
| --- | --- |
| `npm run build` | Genera `dist/` para producción |
| `npm run preview` | Sirve el build de producción localmente |
| `npm run lint` | Chequeo de tipos con TypeScript |
| `npm test` | Corre las pruebas automáticas |
| `npm run clean` | Borra `dist/` y `server.js` |

## Empaquetar para Android

```bash
npm run build
npx cap add android   # solo la primera vez
npx cap sync
npx cap open android  # abre el proyecto en Android Studio
```

Después de cualquier cambio en el código, repite `npm run build` y
`npx cap sync` antes de recompilar en Android Studio.

> **Ícono de la app:** se genera desde Android Studio con *New > Image
> Asset* (tipo *Launcher Icons — Adaptive and Legacy*), no reemplazando a
> mano los `.png` de `mipmap-*`. Reemplazarlos directamente rompe el ícono
> adaptativo y suele mostrar un cuadrado negro.

## Estructura del proyecto

```
src/
  main.tsx            punto de entrada
  App.tsx             estado global y orquestación de pantallas
  game/
    types.ts           tipos del juego
    data.ts             recetas, personajes, decoración, temas, metas
    logic.ts             reglas puras del juego (crafteo, entregas, amistad...)
  audio/
    soundEngine.ts       motor de sonido (Web Audio API)
    tracks.ts             arreglos musicales por pista
  components/            pantallas y modales del juego
  utils/haptics.ts        vibración/hápticos
```
