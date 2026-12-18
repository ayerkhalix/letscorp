import { motionQuery } from './sequence-timing';

// Keep the real hotspot mounted for focus restoration. Only its inert artwork
// travels into the dialog's top layer, clear of the stage's clipping plane.
export function flipMilestone(dialog: HTMLDialogElement, trigger: HTMLElement, stage: HTMLElement) {
  const preference = matchMedia(motionQuery);
  if (!preference.matches) return;
  const source = trigger.matches('.golden-hotspot') ? trigger.parentElement! : trigger;
  const card = dialog.querySelector<HTMLElement>('.golden-flip')!;
  const face = dialog.querySelector<HTMLElement>('.golden-flip-front')!;
  const scene = stage.querySelector<HTMLElement>('.golden-scene')!;
  const artwork = source.cloneNode(true) as HTMLElement;
  artwork.querySelectorAll('button, [id]').forEach(node => node.remove());
  face.replaceChildren(artwork);
  const origin = source.getBoundingClientRect();
  const direction = origin.left + origin.width / 2 < innerWidth / 2 ? -1 : 1;
  const tilt = source.matches('.golden-town') ? 7 : source.matches('.golden-card') ? -5 : 3 * direction;

  function frames() {
    const rect = source.getBoundingClientRect();
    const width = card.offsetWidth;
    const height = card.offsetHeight;
    const x = rect.left + rect.width / 2 - innerWidth / 2;
    const y = rect.top + rect.height / 2 - innerHeight / 2;
    const sx = rect.width / width;
    const sy = rect.height / height;
    artwork.style.cssText = '';
    Object.assign(artwork.style, {
      position: 'absolute', inset: '0 auto auto 0', margin: '0', opacity: '1',
      width: source.offsetWidth + 'px', height: source.offsetHeight + 'px',
      transformOrigin: '0 0', transform: `scale(${width / source.offsetWidth}, ${height / source.offsetHeight})`,
      transition: 'none',
    });
    for (const property of ['--golden-scale', '--scenario-gold']) {
      artwork.style.setProperty(property, getComputedStyle(source).getPropertyValue(property));
    }
    // Translate in viewport space so the perspective pivot travels with the card.
    const pose = (travel: number, scaleX: number, scaleY: number, turn: number, pitch: number, roll: number) =>
      `translate3d(${x * travel}px,${y * travel}px,0) scale(${scaleX},${scaleY}) perspective(1700px) rotateY(${direction * turn}deg) rotateX(${pitch}deg) rotateZ(${roll}deg)`;
    return [
      { offset: 0, transform: pose(1, sx, sy, 180, 0, 0) },
      { offset: .16, transform: pose(.97, sx * 1.09, sy * 1.09, 166, tilt * .5, tilt * .45) },
      { offset: .44, transform: pose(.53, sx * .61 + .45, sy * .61 + .45, 90, tilt, tilt) },
      { offset: .78, transform: pose(.035, 1.006, 1.006, 7, tilt * .3, tilt * .2) },
      { offset: 1, transform: pose(0, 1, 1, 0, 0, 0) },
    ];
  }

  const duration = 780;
  const flight = card.animate(frames(), { duration, fill: 'backwards', easing: 'cubic-bezier(.32,0,.22,1)' });
  const backdrop = scene.animate([{ transform: 'scale(1)' }, { transform: 'scale(.93)' }],
    { duration, fill: 'forwards', easing: 'ease-out' });
  // Crossfade the projected original and the flat front over the first 12%
  // of the flight. The same frames play backwards on return.
  const fade = (element: HTMLElement, from: number, to: number) =>
    element.animate([{ opacity: from }, { opacity: to, offset: .12 }, { opacity: to }], { duration, fill: 'both' });
  const animations = [flight, backdrop, fade(source, 1, 0), fade(face, 0, 1)];
  const finishMotion = () => {
    if (!preference.matches) animations.forEach(animation => animation.finish());
  };
  preference.addEventListener('change', finishMotion);
  return {
    close(done: () => void) {
      if (!preference.matches) { done(); return; }
      if (dialog.hasAttribute('data-closing')) return;
      dialog.dataset.closing = '';
      if (flight.playState === 'finished') {
        // The viewport or content may have changed while the dialog was open.
        // Measure in the original stage space before reversing its recession.
        backdrop.currentTime = 0;
        const turn = artwork.querySelector<HTMLElement>('.golden-card-turn');
        if (turn) turn.dataset.reversed = source.querySelector<HTMLElement>('.golden-card-turn')!.dataset.reversed;
        (flight.effect as KeyframeEffect).setKeyframes(frames());
        backdrop.finish();
      }
      if (Number(flight.currentTime) < 16) { done(); return; }
      flight.onfinish = () => done();
      for (const animation of animations) {
        animation.playbackRate = -1.45;
        animation.play();
      }
    },
    destroy() {
      preference.removeEventListener('change', finishMotion);
      flight.onfinish = null;
      animations.forEach(animation => animation.cancel());
      face.replaceChildren();
      delete dialog.dataset.closing;
    },
  };
}
