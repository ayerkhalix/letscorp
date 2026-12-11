'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { PlatformSlug } from '@/lib/platforms';
import { followPinnedScroll, refreshSequences, scrollToSequence } from '@/lib/pinned-scroll';
import { desktopStoryQuery, fraction, motionQuery, storyPosition, storyStop, storyTiming, touchStoryQuery } from '@/lib/sequence-timing';
import { ChapterNavigation } from './chapter-navigation';

type StoryMode = 'stacked' | 'touch' | 'pinned';

export type PlatformCard = {
  slug: PlatformSlug;
  name: string;
  color: string;
  content: ReactNode;
};

export function PlatformStory({ cards }: { cards: PlatformCard[] }) {
  const sequenceRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const go = useRef<((index: number, behavior: ScrollBehavior, focusId?: string) => void) | null>(null);
  const [state, setState] = useState<{ mode: StoryMode; index: number }>({ mode: 'stacked', index: 0 });
  const end = cards.length - 1;
  const current = cards[state.index];

  useLayoutEffect(() => {
    const sequence = sequenceRef.current;
    const stage = stageRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!sequence || !stage || !viewport || !track) return;

    const panels = Array.from(track.querySelectorAll<HTMLElement>('[data-story-panel]'));
    const targets = new Map<string, number>();
    cards.forEach(({ slug }, index) => {
      targets.set(`#chapter-${slug}`, index);
      targets.set(`#demo-${slug}`, index);
    });
    const motion = window.matchMedia(motionQuery);
    const desktop = window.matchMedia(desktopStoryQuery);
    const touch = window.matchMedia(touchStoryQuery);
    let offsets = panels.map(() => 0);
    let mode: StoryMode = 'stacked';
    let index = 0;
    let stop: (() => void) | undefined;
    let scheduledRoute = 0;
    let previousRunway = 0;
    let configured = false;

    const update = (next: number) => {
      index = next;
      setState((current) => current.index === next && current.mode === mode ? current : { index: next, mode });
    };

    function measure() {
      const start = panels[0]?.offsetLeft ?? 0;
      offsets = panels.map((panel) => panel.offsetLeft - start);
      if (mode !== 'pinned') return;
      const runway = Math.max(1, Math.round(offsets[end] * storyTiming.runwayPerPixel));
      if (runway !== previousRunway) {
        previousRunway = runway;
        sequence?.style.setProperty('--story-runway', `${runway}px`);
        refreshSequences();
      }
    }

    function renderCards(position: number) {
      panels.forEach((panel, index) => {
        const offset = index - position;
        const distance = Math.min(1.5, Math.abs(offset));
        const turn = Math.sign(offset) * distance * 17;
        panel.style.setProperty('--card-transform',
          `perspective(1100px) translate3d(0, ${7 * distance}px, ${-64 * distance}px) rotateY(${turn}deg)`);
        panel.style.zIndex = String(Math.round(100 - 30 * distance));
      });
      update(Math.round(position));
    }

    function renderScroll(progress: number) {
      if (!track || !sequence) return;
      const position = storyPosition(progress, end);
      const panel = Math.floor(position);
      const a = offsets[panel] ?? 0;
      const b = offsets[panel + 1] ?? a;
      track.style.setProperty('--track-x', `${-(a + (b - a) * (position - panel))}px`);
      sequence.dataset.storyProgress = progress.toFixed(5);
      renderCards(position);
    }

    function readSwipe() {
      if (mode !== 'touch' || !viewport) return;
      const x = viewport.scrollLeft;
      const next = offsets.findIndex((offset) => offset > x);
      if (next < 0) renderCards(end);
      else if (next === 0) renderCards(0);
      else renderCards(next - 1 + fraction(x, offsets[next - 1], offsets[next]));
    }

    function navigate(next: number, behavior: ScrollBehavior, focusId?: string) {
      if (!sequence || !stage || !viewport) return;
      cancelAnimationFrame(scheduledRoute);
      if (mode === 'pinned') {
        const position = storyStop(next, end);
        scrollToSequence(sequence, stage, position, behavior);
        if (behavior === 'instant') renderScroll(position);
      } else if (mode === 'touch') {
        if (focusId) sequence.scrollIntoView({ block: 'start', behavior: 'instant' });
        viewport.scrollTo({ left: offsets[next], behavior });
        if (behavior === 'instant') renderCards(next);
      }
      if (focusId) requestAnimationFrame(() => {
        const destination = document.getElementById(focusId);
        destination?.focus({ preventScroll: true });
        if (mode === 'touch' && focusId.startsWith('demo-')) {
          destination?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
        }
      });
    }

    go.current = navigate;

    const handleHash = () => {
      const hash = window.location.hash;
      const destination = targets.get(hash);
      if (mode === 'stacked') return;
      if (destination === undefined) {
        if (configured) return;
        const anchor = document.getElementById(hash.slice(1));
        // The initial story layout can move anchors below it.
        if (anchor && sequence.compareDocumentPosition(anchor) === Node.DOCUMENT_POSITION_FOLLOWING) {
          scheduledRoute = requestAnimationFrame(() => anchor.scrollIntoView({ block: 'start', behavior: 'instant' }));
        }
        return;
      }
      cancelAnimationFrame(scheduledRoute);
      scheduledRoute = requestAnimationFrame(() => {
        measure();
        navigate(destination, 'instant', hash.slice(1));
      });
    };

    function followLink(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      if (!link || mode === 'stacked' || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const hash = link.getAttribute('href') ?? '';
      const destination = targets.get(hash);
      if (destination === undefined) return;
      event.preventDefault();
      if (window.location.hash !== hash) window.history.pushState(null, '', hash);
      navigate(destination, 'instant', hash.slice(1));
    }

    function configure() {
      if (!sequence || !stage || !viewport || !track) return;
      const bounds = sequence.getBoundingClientRect();
      const inset = parseFloat(getComputedStyle(stage).top) || 0;
      const stayOnPanel = configured && bounds.top <= inset + 4 && bounds.bottom > inset + 140;
      const lastPanel = index;

      stop?.();
      stop = undefined;
      mode = 'stacked';
      if (motion.matches) {
        if (touch.matches) mode = 'touch';
        else if (desktop.matches) mode = 'pinned';
      }
      sequence.dataset.storyMode = mode;
      sequence.style.removeProperty('--story-runway');
      previousRunway = 0;
      if (mode !== 'touch') {
        viewport.scrollTo({ left: 0, behavior: 'instant' });
        track.style.removeProperty('--track-x');
      }
      measure();
      update(index);
      if (mode === 'pinned') stop = followPinnedScroll(sequence, stage, renderScroll);
      if (mode === 'touch') readSwipe();
      if (stayOnPanel && mode === 'stacked') {
        panels[lastPanel]?.scrollIntoView({ block: 'start', behavior: 'instant' });
      } else if (stayOnPanel) {
        if (mode === 'touch') sequence.scrollIntoView({ block: 'start', behavior: 'instant' });
        navigate(lastPanel, 'instant');
      } else if (!configured) handleHash();
      configured = true;
      refreshSequences();
    }

    const observer = new ResizeObserver(() => { measure(); readSwipe(); });
    observer.observe(viewport);
    configure();
    viewport.addEventListener('scroll', readSwipe, { passive: true });
    desktop.addEventListener('change', configure);
    touch.addEventListener('change', configure);
    motion.addEventListener('change', configure);
    window.addEventListener('hashchange', handleHash);
    document.addEventListener('click', followLink, true);
    return () => {
      go.current = null;
      stop?.();
      observer.disconnect();
      cancelAnimationFrame(scheduledRoute);
      viewport.removeEventListener('scroll', readSwipe);
      desktop.removeEventListener('change', configure);
      touch.removeEventListener('change', configure);
      motion.removeEventListener('change', configure);
      window.removeEventListener('hashchange', handleHash);
      document.removeEventListener('click', followLink, true);
    };
  }, [cards, end]);

  const move = (next: number) => {
    if (next >= 0 && next <= end) go.current?.(next, 'smooth');
  };

  return (
    <section ref={sequenceRef} id="platform-stories" className="story-sequence" aria-label="Let’s Corp platform stories"
      data-active-panel={state.index + 1} data-current-platform={current.slug}>
      <div ref={stageRef} className="story-sticky">
        <ChapterNavigation current={state.mode === 'stacked' ? undefined : current.slug} />
        <div className="story-controls frame" role="group" aria-label="Platform story controls"
          onKeyDown={(event) => {
            const destinations: Record<string, number> = { ArrowLeft: state.index - 1, ArrowRight: state.index + 1, Home: 0, End: end };
            const destination = destinations[event.key];
            if (destination === undefined) return;
            event.preventDefault();
            move(destination);
          }}>
          <div className="story-location">
            <span>Let’s {current.name}</span>
            <span className="story-current" aria-live="polite">{String(state.index + 1).padStart(2, '0')} / {String(cards.length).padStart(2, '0')}</span>
          </div>
          <div className="story-directions">
            <button type="button" aria-label="Previous panel" aria-disabled={state.index === 0}
              onClick={() => move(state.index - 1)}><ArrowLeft aria-hidden="true" size={20} /></button>
            <button type="button" aria-label="Next panel" aria-disabled={state.index === end}
              onClick={() => move(state.index + 1)}><ArrowRight aria-hidden="true" size={20} /></button>
          </div>
        </div>
        <div ref={viewportRef} className="story-viewport">
          <div ref={trackRef} className="story-track">
            {cards.map(({ slug, color, content }, index) =>
              <article id={`chapter-${slug}`} tabIndex={-1}
                key={slug} className={`story-frame chapter chapter-${slug}`}
                data-story-panel="" data-panel-number={index + 1} data-platform={slug}
                data-scroll-stop={storyStop(index, end).toFixed(7)}
                aria-labelledby={`title-${slug}`}
                style={{ '--accent': color } as CSSProperties} inert={state.mode !== 'stacked' && state.index !== index}>
                <div className="story-panel">{content}</div>
              </article>)}
          </div>
        </div>
      </div>
    </section>
  );
}
