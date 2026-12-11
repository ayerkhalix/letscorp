export const motionQuery = '(prefers-reduced-motion: no-preference)';
export const desktopStoryQuery = '(min-width: 980px) and (min-height: 660px), (min-width: 560px) and (min-height: 940px)';
export const touchStoryQuery = '(hover: none), (pointer: coarse)';

export const introTiming = {
  cue: [0.014, 0.125],
  glintIn: [0.005, 0.035],
  glintOut: [0.068, 0.21],
  studio: [0.035, 0.48],
  pieceStart: 0.055,
  pieceStagger: 0.05,
  pieceDuration: 0.134,
  sphere: [0.31, 0.57],
  alignment: [0.45, 0.91],
  sphereDrop: [0.62, 0.915],
  goldFan: [0.53, 0.915],
  camera: [0.06, 0.93],
  staging: [0.43, 0.88],
  headline: [0.68, 0.87],
  supporting: [0.76, 0.91],
  actions: [0.83, 0.935],
  navigation: [0.86, 0.945],
} as const;

export const orbitTiming = { lead: 0.16, reveal: 0.83, hold: 0.48 } as const;

export const storyTiming = {
  runwayPerPixel: 0.58,
  startHold: 0.12,
  endHold: 0.22,
  move: [0.14, 0.86],
} as const;

export function clampProgress(value: number) {
  return Math.max(0, Math.min(1, value));
}

export function fraction(value: number, start: number, end: number) {
  return clampProgress((value - start) / (end - start));
}

export function ease(value: number) {
  return value * value * (3 - 2 * value);
}

export function reveal(value: number, range: readonly [number, number]) {
  return ease(fraction(value, ...range));
}

export function storyPosition(progress: number, transitions: number) {
  const length = transitions + storyTiming.startHold + storyTiming.endHold;
  const position = fraction(progress * length, storyTiming.startHold, transitions + storyTiming.startHold) * transitions;
  const scene = Math.min(Math.floor(position), transitions - 1);
  return transitions > 0 ? scene + reveal(position - scene, storyTiming.move) : 0;
}

export function storyStop(index: number, transitions: number) {
  if (index === 0 || transitions === 0) return 0;
  return (storyTiming.startHold + index) / (transitions + storyTiming.startHold + storyTiming.endHold);
}
