import gsap from 'gsap';
import { goldenBeats, goldenObjects, type GoldenScene } from './golden-journey';
import { createGoldenParticles } from './golden-particles';
import { clampProgress } from './sequence-timing';

type SceneBeat = GoldenScene['beat'];

const settledFrames: Record<SceneBeat, number> = {
  monument: 2.96,
  orbit: 4.98,
  business: 5.97,
  convergence: 6.99,
  paths: 7.97,
  finale: 9,
};

function makeTimeline(stage: HTMLElement) {
  const find = (selector: string) => stage.querySelector<HTMLElement>(selector)!;
  const all = (selector: string) => [...stage.querySelectorAll<HTMLElement>(selector)];
  const card = find('.golden-card');
  const camera = find('.golden-camera');
  const gateway = find('.golden-gateway');
  const orbitRings = find('.golden-orbit-rings');
  const numeral = find('.golden-numeral');
  const burst = find('.golden-beam');
  const fragments = all('.golden-assembly-pieces i');
  const town = find('.golden-town');
  const phone = find('.golden-phone');
  const objects = all('.golden-object');
  const paths = all('.golden-path-object');
  const swing = 'power2.inOut';

  const track = gsap.timeline({ paused: true });
  goldenBeats.forEach((beat, index) => track.addLabel(beat, index));

  track.set(gateway, { scale: .26, opacity: .15, rotationX: 31, rotationZ: -33 }, 0)
    .set(camera, { scale: 1.07, rotationY: -13 }, 0)
    .set(numeral, { z: -84 }, 0)
    .set(card, { opacity: 0, scale: .7, rotationY: -42, rotationZ: -21, y: 24 }, 0)
    .set([orbitRings, numeral, burst, town, ...objects, ...paths, ...fragments], { opacity: 0 }, 0)
    .to(gateway, { scale: 1.62, opacity: .98, rotationZ: -14, rotationX: 8, duration: .78, ease: 'power3.in' }, 'gateway')
    .to(gateway, { scale: 2.5, opacity: 0, duration: .52, ease: 'power2.out' }, .82)
    .to(camera, { scale: 1, rotationY: 0, duration: .45, ease: swing }, .35);

  fragments.forEach((piece, index) => {
    const side = index % 2 ? 1 : -1;
    const row = index % 4;
    track.fromTo(piece, {
      x: side * (178 + row * 32), y: -108 + row * 65, z: -90 - row * 44,
      rotationY: side * 116, rotationZ: side * (42 + row * 18), opacity: 0,
    }, {
      x: 0, y: 0, z: 0, rotationY: 0, rotationZ: 0, opacity: 1,
      duration: .54, ease: 'power3.out', immediateRender: false,
    }, 1 + index * .022).to(piece, { opacity: 0, duration: .23 }, 1.62 + index * .013);
  });
  track.to(card, { opacity: 1, scale: .93, rotationY: -14, rotationZ: -7, y: 16, duration: .55, ease: swing }, 1.41)
    .fromTo(numeral, { y: 86, clipPath: 'inset(100% 0% 0%)', opacity: 0 }, {
      y: -118, clipPath: 'inset(0% 0% 0%)', opacity: .8, duration: .74, ease: 'power3.out', immediateRender: false,
    }, 'monument')
    .fromTo(burst, { x: -342, rotation: -22, opacity: 0 }, { x: 18, opacity: .9, duration: .26, immediateRender: false }, 2.13)
    .to(burst, { x: 306, opacity: 0, duration: .35 }, 2.39)
    .to(camera, { scale: .94, duration: .9, ease: swing }, 'monument')
    .fromTo(orbitRings, { scale: .55, rotationZ: -37, opacity: 0 }, { scale: .97, rotationZ: -10, opacity: .65, duration: .65, immediateRender: false }, 2.08);

  track.to(card, { scale: .64, y: -2, rotationY: 2, rotationZ: 0, duration: .7, ease: swing }, 'activation')
    .to(numeral, { y: -202, opacity: 0, duration: .52 }, 'activation')
    .to(orbitRings, { scale: 1.16, rotationZ: 9, opacity: 1, duration: .8, ease: 'power2.out' }, 'activation')
    .fromTo(burst, { x: -177, opacity: 0 }, { x: 52, opacity: .75, duration: .27, immediateRender: false }, 3.26)
    .to(burst, { x: 166, opacity: 0, duration: .28 }, 3.53);

  objects.forEach((object, index) => {
    const { orbit, town: position, turn } = goldenObjects[index];
    track.fromTo(object, { x: 0, y: 0, z: -82, opacity: 0, scale: .26, rotationY: -turn }, {
      x: orbit[0], y: orbit[1], z: 0, opacity: 1, scale: 1, rotationY: turn,
      duration: .73, ease: 'power3.out', immediateRender: false,
    }, 4 + index * .052)
      .to(object, { x: position[0], y: position[1], rotationY: turn * .55, scale: .92, duration: .72, ease: swing }, 5.04 + index * .032)
      .to(object, { x: 0, y: -15, z: -130, rotationY: turn * 3, scale: .12, opacity: 0, duration: .72, ease: swing }, 6.05 + index * .043);
  });
  track.to(camera, { rotationY: 13, scale: 1.02, duration: .52, ease: swing }, 'orbit')
    .to(camera, { rotationY: -8, scale: .98, duration: .44, ease: swing }, 4.52)
    .to(orbitRings, { scale: .84, rotationZ: 19, opacity: .55, duration: .94, ease: swing }, 'orbit')
    .to(card, { y: -135, scale: .29, rotationY: -17, rotationZ: 6, duration: .76, ease: swing }, 'business')
    .to(camera, { rotationY: -4, rotationX: 5, y: 5, duration: .84, ease: swing }, 'business')
    .fromTo(town, { scale: .44, y: 118, rotationX: 29, opacity: 0 }, {
      scale: 1, y: 0, rotationX: 0, opacity: 1, duration: .75, ease: 'power3.out', immediateRender: false,
    }, 'business')
    .fromTo(phone, { y: 110, rotationY: -34, opacity: 0 }, {
      y: 0, rotationY: -11, opacity: 1, duration: .58, ease: 'back.out(1.15)', immediateRender: false,
    }, 5.19)
    .to(orbitRings, { scale: .68, rotationZ: -19, opacity: .42, duration: .83, ease: swing }, 'business');

  track.to(town, { scale: .2, y: 11, rotationY: 44, opacity: 0, duration: .79, ease: 'power2.in' }, 'convergence')
    .to(camera, { scale: .96, rotationY: 0, rotationX: 0, y: 0, duration: .85, ease: swing }, 'convergence')
    .to(card, { scale: .91, y: 2, rotationZ: -5, rotationY: 0, duration: .67, ease: 'power3.out' }, 6.25)
    .to(orbitRings, { scale: 1.03, rotationZ: -6, opacity: .85, duration: .74, ease: swing }, 6.23)
    .to(card, { scale: .57, y: -123, rotationZ: 0, rotationY: 0, duration: .77, ease: swing }, 'paths');

  paths.forEach((panel, index) => {
    const side = index === 0 ? -1 : 1;
    track.fromTo(panel, { x: 0, y: -59, z: -100, scale: .27, rotationY: side * -78, opacity: 0 }, {
      x: side * 154, y: 104, z: 0, scale: 1, rotationY: side * 12, opacity: 1,
      duration: .72, ease: 'power3.out', immediateRender: false,
    }, 7.14 + index * .06).to(panel, { x: side * 176, y: 146, scale: .84, duration: .82, ease: swing }, 'finale');
  });
  track.fromTo(gateway, { scale: .42, opacity: 0, rotationX: 25, rotationZ: -31 }, {
    scale: 1.31, opacity: .88, rotationX: 9, rotationZ: -9, duration: .89, ease: 'power2.out', immediateRender: false,
  }, 'finale')
    .fromTo(numeral, { y: -80, clipPath: 'inset(100% 0% 0%)', opacity: 0 }, {
      y: -148, clipPath: 'inset(0% 0% 0%)', opacity: .65, duration: .65, ease: 'power3.out', immediateRender: false,
    }, 8.18)
    .to(card, { scale: .75, y: -31, rotationY: -9, rotationZ: -5, duration: .88, ease: swing }, 'finale')
    .fromTo(burst, { x: -308, opacity: 0 }, { x: 70, opacity: .88, duration: .28, immediateRender: false }, 8.49)
    .to(burst, { x: 307, opacity: 0, duration: .23 }, 8.77);
  return track;
}

export function createGoldenMotion(stage: HTMLElement) {
  const particles = createGoldenParticles(stage.querySelector<HTMLElement>('.golden-particle-host')!);
  let timeline!: gsap.core.Timeline;
  const context = gsap.context(() => { timeline = makeTimeline(stage); }, stage);
  let frame = 0;
  stage.dataset.goldenReady = '';

  function paint(time: number) {
    timeline.time(time, true);
    particles?.draw(time);
  }

  function show(beat: SceneBeat, { animate = false, arrival = false }: { animate?: boolean; arrival?: boolean } = {}) {
    cancelAnimationFrame(frame);
    const target = settledFrames[beat];
    const current = timeline.time();
    const { top, bottom } = stage.getBoundingClientRect();

    if (!animate || Math.abs(target - current) < .001 || bottom <= 0 || top >= innerHeight) {
      paint(target);
      delete stage.dataset.goldenTransition;
      return;
    }

    const start = arrival ? 0 : Math.abs(target - current) > 2.7 ? goldenBeats.indexOf(beat) : current;
    const duration = arrival ? 1370 : 690;
    const enteredAt = performance.now();
    stage.dataset.goldenTransition = '';
    paint(start);

    function step(now: number) {
      const progress = clampProgress((now - enteredAt) / duration);
      paint(start + (target - start) * progress);
      if (progress < 1) frame = requestAnimationFrame(step);
      else delete stage.dataset.goldenTransition;
    }

    frame = requestAnimationFrame(step);
  }

  return {
    show,
    resize(scale: number) {
      particles?.resize(scale, stage.clientWidth < 760 || scale < .64);
      particles?.draw(timeline.time());
    },
    destroy() {
      cancelAnimationFrame(frame);
      context.revert();
      particles?.destroy();
      delete stage.dataset.goldenTransition;
      delete stage.dataset.goldenReady;
    },
  };
}
