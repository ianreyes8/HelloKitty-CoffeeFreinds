import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import {
  createRecipeBurstParticles,
  Particle,
  ParticleBurstVariant,
  stepParticles,
} from '../game/particles';

export interface ParticleOverlayHandle {
  burst: (variant: ParticleBurstVariant, xRatio?: number, yRatio?: number) => void;
  clear: () => void;
}

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  size: number,
  fill: string,
  stroke: string,
) {
  const outer = size * 0.72;
  const inner = size * 0.24;
  ctx.beginPath();
  ctx.moveTo(0, -outer);
  ctx.quadraticCurveTo(inner, -inner, outer, 0);
  ctx.quadraticCurveTo(inner, inner, 0, outer);
  ctx.quadraticCurveTo(-inner, inner, -outer, 0);
  ctx.quadraticCurveTo(-inner, -inner, 0, -outer);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  size: number,
  fill: string,
  stroke: string,
) {
  const s = size * 0.55;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.85);
  ctx.bezierCurveTo(-s * 1.2, s * 0.1, -s * 1.15, -s * 0.85, 0, -s * 0.35);
  ctx.bezierCurveTo(s * 1.15, -s * 0.85, s * 1.2, s * 0.1, 0, s * 0.85);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function drawConfetti(
  ctx: CanvasRenderingContext2D,
  size: number,
  fill: string,
  stroke: string,
) {
  const w = size * 1.05;
  const h = size * 0.62;
  const r = Math.min(2.5, h / 2);
  ctx.beginPath();
  ctx.moveTo(-w / 2 + r, -h / 2);
  ctx.lineTo(w / 2 - r, -h / 2);
  ctx.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  ctx.lineTo(w / 2, h / 2 - r);
  ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  ctx.lineTo(-w / 2 + r, h / 2);
  ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  ctx.lineTo(-w / 2, -h / 2 + r);
  ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

export const ParticleOverlay = forwardRef<ParticleOverlayHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const burstCountRef = useRef<number>(0);

  const stopLoop = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const renderFrame = (now: number) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      stopLoop();
      return;
    }

    const dtSec = lastTimeRef.current ? (now - lastTimeRef.current) / 1000 : 0.016;
    lastTimeRef.current = now;

    particlesRef.current = stepParticles(particlesRef.current, dtSec);

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = canvas.clientWidth || 390;
    const height = canvas.clientHeight || 844;
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      for (const p of particlesRef.current) {
        const lifeRatio = 1 - p.age / p.maxLife;
        const alpha = lifeRatio < 0.3 ? Math.max(0, lifeRatio / 0.3) : 1;
        const scale = 0.75 + 0.25 * Math.sin(Math.min(1, p.age * 8) * (Math.PI / 2));

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(scale, scale);

        if (p.shape === 'sparkle') {
          drawSparkle(ctx, p.size, p.color, p.strokeColor);
        } else if (p.shape === 'heart') {
          drawHeart(ctx, p.size, p.color, p.strokeColor);
        } else {
          drawConfetti(ctx, p.size, p.color, p.strokeColor);
        }

        ctx.restore();
      }
    }

    canvas.dataset.activeParticles = String(particlesRef.current.length);

    if (particlesRef.current.length > 0) {
      rafRef.current = window.requestAnimationFrame(renderFrame);
    } else {
      rafRef.current = null;
      lastTimeRef.current = 0;
    }
  };

  useImperativeHandle(ref, () => ({
    burst(variant: ParticleBurstVariant, xRatio = 0.5, yRatio = 0.58) {
      const canvas = canvasRef.current;
      if (!canvas) return;

      burstCountRef.current += 1;
      canvas.dataset.burstCount = String(burstCountRef.current);

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) return;

      const width = canvas.clientWidth || 390;
      const height = canvas.clientHeight || 844;
      const originX = width * xRatio;
      const originY = height * yRatio;

      const spawned = createRecipeBurstParticles(originX, originY, variant);
      // Cap total particles for guaranteed silky 60fps performance
      particlesRef.current = [...particlesRef.current.slice(-110), ...spawned];
      canvas.dataset.activeParticles = String(particlesRef.current.length);

      if (rafRef.current === null) {
        lastTimeRef.current = performance.now();
        rafRef.current = window.requestAnimationFrame(renderFrame);
      }
    },
    clear() {
      particlesRef.current = [];
      stopLoop();
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.dataset.activeParticles = '0';
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
    },
  }));

  useEffect(() => {
    return () => {
      stopLoop();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="particle-canvas"
      data-burst-count="0"
      data-active-particles="0"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 h-full w-full"
    />
  );
});

ParticleOverlay.displayName = 'ParticleOverlay';
