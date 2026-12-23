import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {Plugin} from 'vite';

/**
 * Qué se guarda en el celular desde la primera visita: lo que el juego usa siempre.
 * Las demás fuentes (cirílico, vietnamita, .woff) no hacen falta en español.
 */
function seGuarda(ruta: string): boolean {
  if (ruta === 'index.html' || ruta === 'manifest.webmanifest') return true;
  if (/^icons\/[^/]+\.png$/.test(ruta)) return true;
  if (/^assets\/[^/]+\.(js|css|jpg|jpeg|png|webp|svg)$/.test(ruta)) return true;
  return /^assets\/[^/]+-latin(-ext)?-\d+-normal-[^/]+\.woff2$/.test(ruta);
}

function listar(dir: string, base = dir): string[] {
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap((entrada) => {
    const completa = path.join(dir, entrada.name);
    if (entrada.isDirectory()) return listar(completa, base);
    return [path.relative(base, completa).split(path.sep).join('/')];
  });
}

/**
 * Al terminar `vite build` escribe dist/sw.js con la lista de archivos de esa versión.
 * El nombre del caché sale del contenido, así cada versión nueva reemplaza a la anterior.
 */
export function pluginSinInternet(): Plugin {
  let distDir = '';
  let plantilla = '';
  return {
    name: 'sin-internet',
    apply: 'build',
    configResolved(config) {
      distDir = path.resolve(config.root, config.build.outDir);
      plantilla = path.resolve(config.root, 'scripts/sw-plantilla.js');
    },
    closeBundle(error?: Error) {
      if (error || !fs.existsSync(distDir)) return;
      const archivos = listar(distDir).filter(seGuarda).sort();
      const codigo = fs.readFileSync(plantilla, 'utf8');
      const hash = createHash('sha256').update(codigo);
      for (const archivo of archivos) {
        hash.update(archivo).update(fs.readFileSync(path.join(distDir, archivo)));
      }
      const salida = codigo
        .replace("'__VERSION__'", JSON.stringify(hash.digest('hex').slice(0, 12)))
        .replace("['__ARCHIVOS__']", JSON.stringify(archivos, null, 2));
      fs.writeFileSync(path.join(distDir, 'sw.js'), salida);
    },
  };
}
