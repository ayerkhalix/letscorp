import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

function pinStart(section: HTMLElement, stage: HTMLElement) {
  const inset = parseFloat(getComputedStyle(stage).top) || 0;
  return Math.max(0, Math.round(window.scrollY + section.getBoundingClientRect().top - inset));
}

export function pinRunway(section: HTMLElement, stage: HTMLElement) {
  return Math.max(1, section.offsetHeight - stage.offsetHeight);
}

export function scrollToSequence(section: HTMLElement, stage: HTMLElement, progress: number, behavior: ScrollBehavior) {
  window.scrollTo({ top: pinStart(section, stage) + Math.round(pinRunway(section, stage) * progress), behavior });
}

export function followPinnedScroll(section: HTMLElement, stage: HTMLElement, render: (progress: number) => void) {
  gsap.registerPlugin(ScrollTrigger);
  const trigger = ScrollTrigger.create({
    trigger: section,
    start: () => pinStart(section, stage),
    end: () => `+=${pinRunway(section, stage)}`,
    onUpdate: ({ progress }) => render(progress),
    onRefresh: ({ progress }) => render(progress),
  });
  render(trigger.progress);
  return () => trigger.kill();
}

let refreshFrame = 0;
export function refreshSequences() {
  if (refreshFrame) return;
  refreshFrame = requestAnimationFrame(() => {
    refreshFrame = 0;
    ScrollTrigger.refresh();
  });
}
