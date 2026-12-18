import gsap from 'gsap';
import { foundingLimit, membershipProgramme } from './membership';
import { clampProgress, ease, fraction } from './sequence-timing';

// Sample the local typeface once. One luminous point for each founding place.
function community(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  const { width, height } = canvas;
  ctx.font = '800 290px "Manrope Variable", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(foundingLimit, width / 2, 310, width - 80);
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const targets: number[] = [];
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] > 128) targets.push(i / 4);
  }
  const stars = Array.from({ length: membershipProgramme.memberLimit }, (_, index) => {
    const point = targets[Math.floor(Math.random() * targets.length)];
    return {
      x: point % width, y: Math.floor(point / width),
      radius: 80 + Math.random() * 560, angle: Math.random() * Math.PI * 2,
      delay: Math.random() * .28, size: 1.65 + Math.random() * 2.55,
      color: ['#ffe7ac', '#e9a648', '#fff8dd', '#ffcb6a'][index % 4],
    };
  });
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 12);
  halo.addColorStop(0, '#ffce73a0');
  halo.addColorStop(1, '#ffb04300');
  canvas.parentElement!.dataset.drawn = '';
  return (progress: number) => {
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';
    stars.forEach((star, i) => {
      const t = i % 21 === 0 ? 0 : ease(fraction(progress, star.delay, star.delay + .72));
      const angle = star.angle + t * 1.5;
      const x = star.x * t + (540 + star.radius * Math.cos(angle)) * (1 - t);
      const y = star.y * t + (220 + star.radius * .45 * Math.sin(angle)) * (1 - t);
      ctx.globalAlpha = .21 + .78 * t;
      ctx.fillStyle = star.color;
      ctx.fillRect(x, y, star.size, star.size);
      if (i % 8 === 0) {
        ctx.translate(x, y);
        ctx.fillStyle = halo;
        ctx.fillRect(-12, -12, 24, 24);
        ctx.resetTransform();
      }
    });
  };
}

export function animateChapters(container: HTMLElement) {
  const find = (selector: string) => container.querySelector<HTMLElement>(selector)!;
  const atlas = find('.membership-atlas');
  const art = find('.community-art');
  const chapters = [...container.querySelectorAll<HTMLElement>('section')];
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 440;
  let draw: ReturnType<typeof community>;
  let frame = 0;
  let disposed = false;
  let sequences: gsap.core.Timeline[];
  const context = gsap.context(() => {
    const map = gsap.timeline({ paused: true })
      .from('.membership-atlas svg', { scale: 1.65, transformOrigin: '32% 69%', rotation: -8, duration: 1, ease: 'power2.out' }, 0)
      .from('.atlas-beacon', { scale: 2.2, transformOrigin: 'center', duration: .6 }, 0)
      .from('.atlas-routes path', { strokeDashoffset: 1, stagger: .035, duration: .39 }, .08)
      .from('.atlas-nodes g', { opacity: 0, stagger: .035, duration: .18 }, .34)
      .from('.atlas-labels text', { opacity: 0, y: 10, stagger: .07, duration: .2 }, .5);
    const roots = gsap.timeline({ paused: true })
      .from('.membership-local-copy > *', { y: 86, opacity: 0, stagger: .1, duration: .55 }, 0)
      .from('.membership-examples li', { x: -26, opacity: 0, stagger: .03, duration: .41 }, .28);
    const faq = gsap.timeline({ paused: true })
      .from('#faq-title', { y: 55, opacity: 0, duration: .55 }, 0);
    const interest = gsap.timeline({ paused: true })
      .from('.membership-interest-copy > :not(.community-art)', { y: 54, opacity: 0, duration: .48, stagger: .08 }, .03)
      .from('.membership-interest-form, .membership-registration', { y: 68, rotationX: -7, scale: .95, opacity: .12, duration: .55 }, .45);
    sequences = [roots, faq, interest, map];
  }, container);

  const questions = [...container.querySelectorAll<HTMLElement>('.membership-question')];
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.toggleAttribute('data-arrived', entry.isIntersecting);
  }, { rootMargin: '0px 0px -3% 0px' });
  questions.forEach(question => observer.observe(question));
  container.dataset.animated = '';

  const progress = [0, 0, 0, 0, 0];
  const footer = document.getElementById('site-footer');
  const elements = [...chapters, atlas, art];
  let previous = performance.now();
  function update(time: number) {
    frame = 0;
    const height = window.innerHeight;
    const footerHeight = Math.min(height * .6, footer?.offsetHeight || 1);
    const bounds = elements.map(element => element.getBoundingClientRect());
    const blend = 1 - Math.exp(-Math.max(0, time - previous) / 96);
    previous = time;
    bounds.forEach(({ top, bottom, height: size }, i) => {
      // On small screens the map and number arrive independently of their copy.
      const distance = i < 3 ? height * .72 : Math.min(height * .7, size * 1.08);
      const target = clampProgress((height - top) / distance);
      const delta = target - progress[i];
      progress[i] = Math.abs(delta) < .001 ? target : progress[i] + delta * blend;
      if (progress[i] !== target) schedule();
      if (i < 3) {
        const exit = i === 2 ? ease(clampProgress((height - bottom) / footerHeight))
          : ease(1 - clampProgress((bottom - 50) / (height * .65)));
        chapters[i].style.setProperty('--departure', exit.toFixed(3));
      }
      if (i === 4) {
        if (delta) draw?.(progress[i]);
      } else {
        sequences[i].progress(progress[i]);
      }
    });
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  const resize = new ResizeObserver(schedule);
  elements.forEach(element => resize.observe(element));
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  void document.fonts.ready.then(() => {
    if (disposed) return;
    art.append(canvas);
    draw = community(canvas);
    draw?.(progress[4]);
  });
  schedule();
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    resize.disconnect();
    observer.disconnect();
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    context.revert();
    canvas.remove();
    delete art.dataset.drawn;
    delete container.dataset.animated;
    questions.forEach(question => question.removeAttribute('data-arrived'));
    chapters.forEach(chapter => chapter.style.removeProperty('--departure'));
  };
}
