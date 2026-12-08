export type ParticleShape = 'confetti' | 'sparkle' | 'heart';
export type ParticleBurstVariant = 'craft' | 'deliver' | 'favorite';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  strokeColor: string;
  shape: ParticleShape;
  age: number;
  maxLife: number;
  gravity: number;
}

const PASTEL_CONFETTI_COLORS = [
  '#FFD1DC', // pastel pink
  '#FF9EB5', // strawberry pink
  '#FFFDD0', // cream
  '#FFD166', // golden yellow
  '#A8E6B4', // matcha mint
  '#CBEAFE', // cinnamoroll sky blue
  '#E5D4FF', // pastel lavender
];

const GOLD_SPARKLE_COLORS = ['#FFD166', '#FFE699', '#FFFDD0', '#FFB5C8'];

export function createRecipeBurstParticles(
  originX: number,
  originY: number,
  variant: ParticleBurstVariant,
  rng: () => number = Math.random,
): Particle[] {
  const count = variant === 'favorite' ? 38 : variant === 'craft' ? 32 : 24;
  const particles: Particle[] = [];

  for (let i = 0; i < count; i++) {
    // Spread mostly upward & outward in a joyful fountain fan
    const angleSpread =
      variant === 'craft'
        ? -Math.PI / 2 + (rng() - 0.5) * Math.PI * 1.45
        : -Math.PI / 2 + (rng() - 0.5) * Math.PI * 1.7;
    const speed =
      variant === 'craft'
        ? 190 + rng() * 260
        : 150 + rng() * 230;

    let shape: ParticleShape = 'confetti';
    const roll = rng();
    if (variant === 'craft') {
      shape = roll < 0.45 ? 'confetti' : roll < 0.82 ? 'sparkle' : 'heart';
    } else if (variant === 'favorite') {
      shape = roll < 0.45 ? 'heart' : roll < 0.8 ? 'sparkle' : 'confetti';
    } else {
      shape = roll < 0.5 ? 'sparkle' : roll < 0.78 ? 'confetti' : 'heart';
    }

    const color =
      shape === 'sparkle'
        ? GOLD_SPARKLE_COLORS[Math.floor(rng() * GOLD_SPARKLE_COLORS.length)]
        : shape === 'heart'
          ? rng() < 0.55
            ? '#FF5C8A'
            : '#FF9EB5'
          : PASTEL_CONFETTI_COLORS[Math.floor(rng() * PASTEL_CONFETTI_COLORS.length)];

    particles.push({
      x: originX + (rng() - 0.5) * 32,
      y: originY + (rng() - 0.5) * 16,
      vx: Math.cos(angleSpread) * speed,
      vy: Math.sin(angleSpread) * speed - 40,
      size: shape === 'confetti' ? 6 + rng() * 5 : 7 + rng() * 5.5,
      rotation: rng() * Math.PI * 2,
      vRot: (rng() - 0.5) * 9,
      color,
      strokeColor: '#5C4033',
      shape,
      age: 0,
      maxLife: 0.75 + rng() * 0.55,
      gravity: shape === 'confetti' ? 380 : 280,
    });
  }

  return particles;
}

export function stepParticles(particles: Particle[], dtSec: number): Particle[] {
  const safeDt = Math.min(0.05, Math.max(0, dtSec));
  const drag = Math.pow(0.92, safeDt * 60);
  const alive: Particle[] = [];

  for (const p of particles) {
    const nextAge = p.age + safeDt;
    if (nextAge >= p.maxLife) continue;

    const nextVx = p.vx * drag;
    const nextVy = p.vy * drag + p.gravity * safeDt;
    alive.push({
      ...p,
      x: p.x + nextVx * safeDt,
      y: p.y + nextVy * safeDt,
      vx: nextVx,
      vy: nextVy,
      rotation: p.rotation + p.vRot * safeDt,
      age: nextAge,
    });
  }

  return alive;
}
