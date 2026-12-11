import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { goldenBeats, goldenChapters, goldenObjects, goldenPreviewEvent, membershipDetailsLinks, type GoldenBeat } from './golden-journey';
import { createGoldenParticles, goldenCanvasSize } from './golden-particles';
import { refreshSequences } from './pinned-scroll';
import { clampProgress } from './sequence-timing';

type GoldenScene = { chapter: number; beat: number; orbit: number };

// Each pose follows the last movement in its scene and precedes the next entrance.
const settledFrames: Record<GoldenBeat, number> = {
  gateway: .8,
  assembly: 1.98,
  monument: 2.96,
  activation: 3.94,
  orbit: 4.98,
  business: 5.97,
  convergence: 6.99,
  paths: 7.97,
  finale: 9,
};

const headingEntrances: Record<string, gsap.TweenVars> = {
  arrival: { y: 24, opacity: .66 },
  benefits: { clipPath: 'inset(0% 34% 0% 0%)', x: -12, opacity: .68 },
  orbit: { x: -12, opacity: .7 },
  business: { y: 36, scale: .93, rotationX: 12, opacity: .62 },
  opportunity: { x: 18, rotation: 1, opacity: .64 },
  paths: { y: 20, scale: .96, opacity: .68 },
  finale: { scale: .9, opacity: .66 },
};

function makeHeadingEntrances(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>('[data-golden-reveal]')].map((heading) => ({
    heading,
    tween: gsap.fromTo(heading, headingEntrances[heading.dataset.goldenReveal!], {
      x: 0, y: 0, scale: 1, rotation: 0, rotationX: 0, opacity: 1, clipPath: 'inset(-12% -2% -18% -2%)',
      duration: .52, paused: true, immediateRender: false, ease: 'power2.out', clearProps: 'transform,opacity,clipPath',
    }),
    top: 0,
    entered: false,
  }));
}

function layoutTop(element: HTMLElement) {
  let top = 0;
  for (let box: HTMLElement | null = element; box; box = box.offsetParent as HTMLElement | null) top += box.offsetTop;
  return top;
}

function makeTimeline(root: HTMLElement, stage: HTMLElement) {
  const find = (selector: string) => stage.querySelector<HTMLElement>(selector)!;
  const all = (selector: string) => [...stage.querySelectorAll<HTMLElement>(selector)];
  const card = find('.golden-card');
  const camera = find('.golden-camera');
  const gateway = find('.golden-gateway');
  const orbitRings = find('.golden-orbit-rings');
  const numeral = find('.golden-numeral');
  const burst = find('.golden-beam');
  const fragments = all('.golden-assembly-pieces i');
  const price = root.querySelector('.membership-price');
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
    .fromTo(price, { '--golden-price-trace': '0%' }, { '--golden-price-trace': '100%', duration: .47, ease: swing, immediateRender: false }, 2.31)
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

export function startGoldenMotion(root: HTMLElement, stage: HTMLElement, notify: (scene: GoldenScene) => void) {
  gsap.registerPlugin(ScrollTrigger);
  const scene = stage.querySelector<HTMLElement>('.golden-scene')!;
  const world = stage.querySelector<HTMLElement>('.golden-world')!;
  const cues = [...root.querySelectorAll<HTMLElement>('[data-golden-cue]')];
  const progressRail = root.querySelector<HTMLElement>('.golden-progress')!;
  const lastBeat = goldenBeats.length - 1;
  const compact = matchMedia('(max-width: 760px)');
  const particles = createGoldenParticles(stage.querySelector<HTMLElement>('.golden-particle-host')!);
  const hash = window.location.hash;
  const anchor = document.getElementById(hash.slice(1));
  const alignAnchor = anchor && (root.contains(anchor) || membershipDetailsLinks.some(({ id }) => id === anchor.id))
    && Math.abs(anchor.getBoundingClientRect().top - parseFloat(getComputedStyle(anchor).scrollMarginTop)) < innerHeight * .15;
  root.dataset.goldenMotion = 'live';

  let timeline!: gsap.core.Timeline;
  let headings!: ReturnType<typeof makeHeadingEntrances>;
  const context = gsap.context(() => {
    timeline = makeTimeline(root, stage);
    headings = makeHeadingEntrances(root);
  }, root);
  let stops: number[] = [];
  let readingLine = 0;
  let shown = false;
  let beat = -1;
  let orbit = -1;
  let transition: gsap.core.Tween | undefined;
  let preview: { beat: number; scrollBeat: number; scroll: number } | undefined;
  let resizeFrame = 0;
  let routeFrame = 0;
  let pulseFrame = 0;

  function measure() {
    const header = parseFloat(getComputedStyle(stage).top);
    const top = header + progressRail.offsetHeight;
    readingLine = top + (innerHeight - top) * .39;
    const positions = cues.map(layoutTop);
    stops = positions.map((position, index) => {
      if (index < 2) return position - top - 42;
      if (index === 2) return position - (top + 42 + readingLine) / 2;
      if (goldenBeats[index] === 'orbit' || goldenBeats[index] === 'paths') {
        const intro = cues[index - 1];
        const introAnchor = positions[index - 1] - parseFloat(getComputedStyle(intro).scrollMarginTop);
        return Math.max(position - innerHeight * .62, introAnchor + 24);
      }
      return position - readingLine;
    });
    stops[0] -= compact.matches ? 90 : 200;
    for (let index = 1; index < stops.length; index++) {
      stops[index] = Math.max(stops[index - 1] + 60, stops[index]);
    }
    stops.push(Math.max(stops[lastBeat] + 160, layoutTop(root) + root.offsetHeight - header));
    headings.forEach((entry) => {
      entry.top = layoutTop(entry.heading);
    });
  }

  function readingBeat(scroll: number) {
    let current = 0;
    while (current < lastBeat && scroll >= stops[current + 1]) current++;
    return current;
  }

  function paint() {
    if (shown && !pulseFrame) particles?.draw(timeline.time());
  }

  function moveTo(current: number) {
    const frame = settledFrames[goldenBeats[current]];
    transition?.kill();
    if (beat === -1 || !shown) {
      timeline.time(frame, true);
      paint();
      return;
    }
    if (Math.abs(beat - current) > 1) timeline.time(current, true);
    transition = timeline.tweenTo(frame, { duration: .64, ease: 'none', onUpdate: paint });
  }

  function render(scroll: number) {
    const scrollBeat = readingBeat(scroll);
    // Keep a preview chosen by the visitor in view until they leave the reading position.
    if (preview && (preview.scrollBeat !== scrollBeat || Math.abs(preview.scroll - scroll) > innerHeight * .2)) preview = undefined;
    const current = preview?.beat ?? scrollBeat;
    const local = clampProgress((scroll - stops[scrollBeat]) / (stops[scrollBeat + 1] - stops[scrollBeat]));
    if (current !== beat) moveTo(current);

    headings.forEach((entry) => {
      if (!entry.entered && entry.top < scroll + innerHeight * .9) {
        entry.entered = true;
        if (beat === -1 || entry.top <= scroll + readingLine) entry.tween.progress(1, true).pause();
        else entry.tween.play(0);
      } else if (entry.entered && entry.top > scroll + innerHeight) {
        entry.entered = false;
        entry.tween.pause(0, true);
      }
    });
    root.style.setProperty('--journey-progress', `${(scrollBeat + local) / goldenBeats.length * 100}%`);

    const featured = goldenBeats[current] === 'orbit' && !preview && local > .25
      ? Math.min(goldenObjects.length - 1, Math.floor((local - .25) / .15))
      : -1;
    if (current !== beat || featured !== orbit) {
      beat = current;
      orbit = featured;
      root.dataset.goldenBeat = goldenBeats[current];
      const chapter = goldenChapters.findLastIndex(({ firstBeat }) => firstBeat <= current);
      notify({ chapter, beat, orbit });
    }
  }

  const visibility = new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting;
    paint();
  });
  visibility.observe(scene);

  function resize() {
    const scale = Math.max(.15, Math.min(scene.clientWidth / goldenCanvasSize.width, scene.clientHeight / goldenCanvasSize.height));
    world.style.setProperty('--golden-scale', scale.toFixed(4));
    particles?.resize(scale, compact.matches || scale < .64);
    measure();
    render(window.scrollY);
    paint();
  }

  resize();
  const trigger = ScrollTrigger.create({
    trigger: root,
    start: () => stops[0],
    end: () => stops[lastBeat + 1],
    onUpdate: () => render(window.scrollY),
    onRefreshInit: measure,
    onRefresh: () => render(window.scrollY),
  });
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      resize();
      refreshSequences();
    });
  });
  observer.observe(scene);
  observer.observe(root);

  if (alignAnchor) {
    routeFrame = requestAnimationFrame(() => {
      if (window.location.hash === hash) anchor.scrollIntoView({ block: 'start', behavior: 'instant' });
      render(window.scrollY);
    });
  }

  function previewCue(event: Event) {
    const requested = (event as CustomEvent<GoldenBeat | undefined>).detail;
    if (requested) {
      const scroll = window.scrollY;
      const requestedBeat = goldenBeats.indexOf(requested);
      const scrollBeat = readingBeat(scroll);
      preview = requestedBeat === scrollBeat ? undefined : { beat: requestedBeat, scrollBeat, scroll };
      render(scroll);
    }
    if (!particles || !shown) return;
    cancelAnimationFrame(pulseFrame);
    const start = performance.now();
    function animate(now: number) {
      const progress = clampProgress((now - start) / 660);
      if (shown) particles?.draw(timeline.time(), progress);
      pulseFrame = shown && progress < 1 ? requestAnimationFrame(animate) : 0;
    }
    pulseFrame = requestAnimationFrame(animate);
  }
  stage.addEventListener(goldenPreviewEvent, previewCue);

  return () => {
    cancelAnimationFrame(resizeFrame);
    cancelAnimationFrame(routeFrame);
    cancelAnimationFrame(pulseFrame);
    visibility.disconnect();
    observer.disconnect();
    trigger.kill();
    transition?.kill();
    context.revert();
    particles?.destroy();
    stage.removeEventListener(goldenPreviewEvent, previewCue);
    root.style.removeProperty('--journey-progress');
    root.removeAttribute('data-golden-beat');
    root.dataset.goldenMotion = 'static';
  };
}
