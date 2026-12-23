# Kitty's Sweet Café

Juego kawaii de gestión de pastelería y amistad **100% offline**, diseñado para funcionar en navegador web, como PWA y compilado en APK para Android mediante Capacitor.

---

## Características principales

### Modos de juego
- **Por Niveles (Día 1+):** Avanza día a día cumpliendo la meta de pedidos y descubriendo nuevas recetas e ingredientes. Incluye selector para rejugar cualquier día desbloqueado.
- **Hora Pico (Día 5+):** Rondas de 60 segundos atendiendo hasta 4 clientes a la vez con multiplicadores por racha de entregas.
- **Infinito (Día 10+):** Oleadas continuas con 3 vidas y ritmo progresivo.
- **Relajado (Día 20+):** Sin reloj ni límite de tiempo, ideal para jugar a tu ritmo y personalizar el café.

### Cocina, ingredientes y clientes
- **16 recetas** y **8 ingredientes** desbloqueables progresivamente (incluye **Miel** en el Día 5 y **Arándanos** en el Día 10).
- **7 amigos adorables** (`My Melody`, `Cinnamoroll`, `Kuromi`, `Keroppi`, `Tuxedosam` y clientes VIP dobles `Pompompurin` y `Pochacco`).
- **Sistema de Amistad (Nv. 1 a 5):** **28 hitos de recompensa** (4 niveles por amigo) con notas personales al llegar a Nv. 4, títulos especiales en Nv. 5 y bonos pasivos de Lazos (`+3 Lazos` por pedido favorito desde Nv. 3 y `+2 Lazos` extra por entrega en Nv. 5).
- **Gran Premio 28/28:** Al completar todos los niveles de amistad de los 7 amigos se desbloquea el tema exclusivo **Corazón Dorado**, **+200 Lazos** y una foto recuerdo grupal ampliable y descargable.

### Progreso, metas y extras offline
- **57 metas y logros:** 38 metas de progreso + **19 logros especiales** de maestría con pestañas de filtro (`Todas`, `Especiales`, `Por cobrar`).
- **Cartas especiales:** **Carta Secreta** desbloqueable y **Carta Final Dorada** al completar la colección.
- **Racha diaria y Misiones Diarias:** Registro semanal de 7 días (con límite diario local antes de las 11:59 p. m.) y 3 misiones diarias renovables.
- **Menú Extras:**
  - **Especial de Hoy (+50% Lazos)** en una receta diaria rotativa.
  - **Galleta Dulce del Día** con fortuna y recompensa diaria.
  - **Postal del Café** descargable en PNG.
  - Guía **Cómo jugar** integrada.
- **Tienda con 75 artículos:** Temas estacionales con paleta completa (incluido el tema exclusivo *Corazón Dorado*), paredes, plantas, mesas, guirnaldas, atuendos para Kitty y **5 pistas musicales** sintetizadas con Web Audio API.

### Persistencia offline y respaldo
- Guardado automático en `localStorage`, fuentes locales (`@fontsource/fredoka`, `@fontsource/nunito`, `@fontsource/dancing-script`), íconos y audio sintetizado sin depender de conexión a internet.
- **Exportar e importar partida:** Respaldo en archivo `.json` o código portátil (`KSC1:...`) desde Ajustes para transferir el progreso entre la versión web (Vercel) y la APK Android.

---

## Tecnologías utilizadas

- **React 19** + **TypeScript**
- **Vite 8** + **Tailwind CSS v4**
- **Motion** (`motion/react`) + **Lucide React**
- **Web Audio API** (música y efectos de sonido generados localmente)
- **HTML5 Canvas** (partículas y exportación de postales)
- **Capacitor ready** (`capacitor.config.json` para Android WebView)

---

## Instalación y desarrollo local

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo en http://localhost:3000
npm run dev

# Verificar tipos con TypeScript
npm run lint

# Generar compilación de producción en dist/
npm run build

# Previsualizar compilación de producción
npm run preview
```

### Tests unitarios

```bash
npx tsx --test src/game/logic.test.ts src/game/particles.test.ts src/audio/tracks.test.ts
```

---

## Estructura del proyecto

```text
├── public/
│   ├── icons/                # Íconos PWA / App (192x192 y 512x512)
│   └── manifest.webmanifest  # Manifiesto PWA offline
├── scripts/                  # Service worker que se arma en cada build
├── src/
│   ├── assets/images/        # Ilustraciones (postal y foto recuerdo)
│   ├── audio/                # Motor Web Audio API, pistas y tests
│   ├── components/           # Escena del café, barra de cocina, modales y tienda
│   ├── game/                 # Estado, datos, reglas, partículas y tests
│   ├── utils/                # Utilidades de descarga y soporte
│   ├── App.tsx               # Controlador principal del juego
│   ├── index.css             # Estilos globales y fuentes locales
│   └── main.tsx              # Punto de entrada React
├── capacitor.config.json     # Configuración Android (com.kittysweetcafe.app)
├── vercel.json               # Configuración de despliegue SPA en Vercel
├── vite.config.ts            # Build con base './' para WebView y subpath hosting
└── package.json
```

---

## Despliegue Web (Vercel)

El repositorio incluye `vercel.json` listo para desplegar la aplicación estática generada con Vite:

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Rewrites SPA:** Todas las rutas redirigen a `/index.html` con caché inmutable para `/assets/*`.
- **Sin internet:** `npm run build` genera `dist/sw.js` (desde `scripts/`), que guarda el juego en el celular en la primera visita. Después abre sin conexión; con conexión siempre abre la versión más nueva. No toca la partida (`localStorage`) y la APK no lo usa.

---

## Compilación a APK Android (Capacitor)

El archivo `capacitor.config.json` ya está configurado con `appId: "com.kittysweetcafe.app"`, `webDir: "dist"` y `base: "./"` en Vite para carga local de recursos.

```bash
# 1. Compilar la versión web de producción
npm run build

# 2. Instalar Capacitor y la plataforma Android (solo la primera vez)
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android

# 3. Sincronizar los archivos compilados con Android
npx cap sync android

# 4. Abrir el proyecto en Android Studio para generar el APK / AAB
npx cap open android
```

> **Ícono de la app:** se genera desde Android Studio con *New > Image Asset*
> (tipo *Launcher Icons — Adaptive and Legacy*) sobre la carpeta `res`, no
> reemplazando a mano los `.png` de `mipmap-*`. Hacerlo a mano rompe el ícono
> adaptativo (API 26+) y suele mostrar un cuadrado negro en el launcher.
