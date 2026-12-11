import { goldenBeats, goldenObjects } from './golden-journey';
import { clampProgress, ease } from './sequence-timing';

export const goldenCanvasSize = { width: 780, height: 610 };
const centerX = goldenCanvasSize.width / 2;
const centerY = goldenCanvasSize.height / 2;
const tau = Math.PI * 2;
const colors = ['#ffe5a1', '#e8b660', '#c58b43', '#79a9dd'];

const seeds = Array.from({ length: 138 }, (_, index) => ({
  angle: index * 2.399963,
  distance: (index * 83 % 139) / 139,
  depth: (index * 29 % 137) / 137,
  lane: index % goldenObjects.length,
  color: index % colors.length,
}));

export function createGoldenParticles(host: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return;
  host.append(canvas);
  let count = 0;

  function resize(scale: number, compact: boolean) {
    const ratio = Math.min(devicePixelRatio || 1, 1.6) * scale;
    canvas.width = Math.max(1, Math.round(goldenCanvasSize.width * ratio));
    canvas.height = Math.max(1, Math.round(goldenCanvasSize.height * ratio));
    context?.setTransform(ratio, 0, 0, ratio, 0, 0);
    count = compact ? 60 : seeds.length;
  }

  function draw(time: number, pulse = 0) {
    if (!context) return;
    const beat = Math.min(goldenBeats.length - 1, Math.floor(time));
    const local = clampProgress(time - beat);
    const move = ease(local);
    context.clearRect(0, 0, goldenCanvasSize.width, goldenCanvasSize.height);

    if (beat >= 3 && beat <= 6) {
      const town = beat === 5 ? move : beat === 6 ? 1 : 0;
      const length = beat === 3 ? move : beat === 6 ? 1 - move : 1;
      for (const [index, object] of goldenObjects.entries()) {
        const x = object.orbit[0] + (object.town[0] - object.orbit[0]) * town;
        const y = object.orbit[1] + (object.town[1] - object.orbit[1]) * town;
        context.beginPath();
        context.moveTo(centerX, centerY + 8 * town);
        context.quadraticCurveTo(centerX + x * .25, centerY + y * .88 - 34, centerX + x * length, centerY + y * length);
        context.globalAlpha = (.36 + Math.sin(pulse * Math.PI) * .38) * length;
        context.strokeStyle = index % 2 ? colors[0] : colors[3];
        context.lineWidth = 1.3;
        context.stroke();
      }
    }

    for (let index = 0; index < count; index++) {
      const seed = seeds[index];
      const object = goldenObjects[seed.lane];
      let angle = seed.angle + time * .68;
      let radius = 70 + seed.distance * 252;
      let depth = .67;
      let x = centerX;
      let y = centerY;
      let stretch = 2 + seed.depth * 2;
      let strength = .52 + seed.depth * .42;

      if (beat === 0) {
        const near = (seed.depth + local * .87) % 1;
        angle += near * .62;
        radius = (32 + seed.distance * 310) * (.42 + near * 1.27);
        depth = .83;
        stretch = 5 + near * 23 * move;
        strength *= .35 + move * near;
      } else if (beat === 1) {
        radius *= 1 - move * .62;
        stretch *= 2.6;
      } else if (beat >= 3 && beat <= 6) {
        const town = beat === 5 ? move : beat === 6 ? 1 : 0;
        const t = (seed.depth + time * .72) % 1;
        const spread = beat === 3 ? move : beat === 6 ? 1 - move : 1;
        x += (object.orbit[0] + (object.town[0] - object.orbit[0]) * town) * t * spread;
        y += (object.orbit[1] + (object.town[1] - object.orbit[1]) * town) * t * spread;
        radius *= .09 + (1 - spread) * .27;
        stretch = 3 + t * 8;
      } else if (beat === 7) {
        x += (seed.lane % 2 ? -1 : 1) * 194 * move;
        radius *= .36;
      } else if (beat === 8) {
        radius = 105 + seed.distance * (140 + 105 * move);
        depth = .78;
        stretch = 4 + 10 * Math.sin(local * Math.PI) * seed.depth;
      }

      radius += Math.sin(pulse * Math.PI) * 70 * seed.depth;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      x += dx * radius;
      y += dy * radius * depth;
      const glow = .4 + Math.sin(index + time * tau) * .25;
      context.globalAlpha = strength * glow;
      context.strokeStyle = colors[seed.color];
      context.lineWidth = .75 + seed.depth * 1.65;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x - dx * stretch, y - dy * stretch * depth);
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  return { resize, draw, destroy: () => canvas.remove() };
}
