'use client';

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent } from 'react';
import { goldenObjects, goldenPanelHeadings, goldenScenarios, goldenScenes, membershipDetailsLinks, type GoldenBenefit, type GoldenPanel } from '@/lib/golden-journey';
import type { createGoldenMotion } from '@/lib/golden-motion';
import { membershipPaths, type MembershipPath } from '@/lib/membership';
import { motionQuery } from '@/lib/sequence-timing';
import { GoldenPanels } from './golden-panels';
import { GoldenStage } from './golden-stage';

const lastScene = goldenScenes.length - 1;

function readRequestedPath() {
  return new URLSearchParams(window.location.search).get('path');
}

function subscribeToLocation(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  return () => window.removeEventListener('popstate', onChange);
}

function isPlainClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function detailAt(hash: string) {
  return membershipDetailsLinks.find(({ id }) => hash === `#${id}`)?.id;
}

export function GoldenJourney({ home = false }: { home?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const motion = useRef<ReturnType<typeof createGoldenMotion>>(null);
  const currentScene = useRef(0);
  const opener = useRef<HTMLElement | null>(null);
  const returnHash = useRef<string | null>(null);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [panel, setPanel] = useState<GoldenPanel | null>(null);
  const [benefit, setBenefit] = useState<GoldenBenefit | null>(null);
  const [example, setExample] = useState(0);
  const [step, setStep] = useState(0);
  const [reversed, setReversed] = useState(false);
  const requestedPath = useSyncExternalStore(subscribeToLocation, readRequestedPath, () => null);
  const [selection, setSelection] = useState<{ requested: string | null; path: MembershipPath }>();
  const path = selection?.requested === requestedPath
    ? selection.path
    : membershipPaths.find(({ id }) => id === requestedPath)?.id ?? 'business';
  const selectPath = (next: MembershipPath) => setSelection({ requested: requestedPath, path: next });
  const scene = goldenScenes[sceneIndex];
  const { panel: scenePanel, action: sceneAction } = scene;
  const Heading = home ? 'h2' : 'h1';

  const selectScene = useCallback((index: number, animate = true) => {
    if (index === currentScene.current) return;
    currentScene.current = index;
    motion.current?.show(goldenScenes[index].beat, { animate });
    setSceneIndex(index);
    setReversed(false);
    setBenefit(null);
  }, []);

  const jumpToScene = useCallback((index: number, animate: boolean) => {
    document.getElementById(goldenScenes[index].id)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    selectScene(index, animate);
  }, [selectScene]);

  const showPanel = useCallback((next: GoldenPanel, trigger: HTMLElement | null = null) => {
    if (!dialog.current?.open) opener.current = trigger;
    stage.current?.removeAttribute('data-golden-hover');
    motion.current?.show(goldenScenes[currentScene.current].beat);
    setPanel(next);
  }, []);

  const closePanel = useCallback((focus = true, restoreLocation = true) => {
    if (restoreLocation && detailAt(window.location.hash)) {
      const hash = returnHash.current ?? `#${goldenScenes[currentScene.current].id}`;
      window.history.replaceState(null, '', hash || window.location.pathname + window.location.search);
    }
    returnHash.current = null;
    // Release native modal focus before a link can move it to another section.
    dialog.current?.close();
    document.documentElement.style.removeProperty('--golden-scrollbar');
    if (focus) {
      const target = opener.current?.isConnected ? opener.current
        : root.current?.querySelector<HTMLElement>('.golden-progress [aria-current]');
      target?.focus({ preventScroll: true });
    }
    opener.current = null;
    stage.current?.removeAttribute('data-golden-hover');
    setPanel(null);
    setBenefit(null);
  }, []);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element || !panel) return;
    if (!element.open) {
      const documentRoot = document.documentElement;
      documentRoot.style.setProperty('--golden-scrollbar', `${innerWidth - documentRoot.clientWidth}px`);
      element.showModal();
    }
    const body = element.querySelector('.golden-panel-body');
    if (body) body.scrollTop = 0;
    document.getElementById(goldenPanelHeadings[panel])?.focus({ preventScroll: true });
  }, [panel, benefit]);

  useEffect(() => {
    const journey = root.current;
    const visual = stage.current;
    if (!journey || !visual) return;
    const world = visual.querySelector<HTMLElement>('.golden-world')!;
    const stops = [...journey.querySelectorAll<HTMLElement>('[data-golden-stop]')];
    const prefersMotion = matchMedia(motionQuery);
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let generation = 0;
    let visibility: IntersectionObserver | undefined;
    let frame = 0;
    let readyFrame = 0;
    let readingLine = 0;
    let scale = 1;
    let arrivalPlayed = false;

    function readScroll() {
      frame = 0;
      if (dialog.current?.open) return;
      const index = stops.findLastIndex((stop) => stop.getBoundingClientRect().top <= readingLine + 2);
      selectScene(Math.max(0, index));
    }

    function scheduleScroll() {
      if (!frame) frame = requestAnimationFrame(readScroll);
    }

    function resize() {
      readingLine = parseFloat(getComputedStyle(stops[0]).scrollMarginTop) || 0;
      scale = Math.max(.2, Math.min((visual!.clientWidth - 20) / 682, (visual!.clientHeight - 12) / 537, 1.52));
      world.style.setProperty('--golden-scale', scale.toFixed(4));
      motion.current?.resize(scale);
      scheduleScroll();
    }

    function configureMotion() {
      const request = ++generation;
      visibility?.disconnect();
      cancelAnimationFrame(readyFrame);
      motion.current?.destroy();
      motion.current = null;
      journey!.dataset.goldenMotion = 'static';
      delete visual!.dataset.goldenLoading;
      if (!prefersMotion.matches || connection?.saveData) return;
      // The still and the renderer can project an artwork at different sizes.
      visual!.dataset.goldenLoading = '';
      visibility = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        visibility?.disconnect();
        void import('@/lib/golden-motion').then(({ createGoldenMotion }) => {
          if (request !== generation) return;
          const renderer = createGoldenMotion(visual!);
          motion.current = renderer;
          journey!.dataset.goldenMotion = 'live';
          renderer.resize(scale);
          const arrival = currentScene.current === 0 && !arrivalPlayed && !dialog.current?.open;
          renderer.show(goldenScenes[currentScene.current].beat, { animate: arrival, arrival });
          arrivalPlayed = true;
          readyFrame = requestAnimationFrame(() => { delete visual!.dataset.goldenLoading; });
        }).catch(() => {
          if (request === generation) {
            motion.current?.destroy();
            motion.current = null;
            journey!.dataset.goldenMotion = 'static';
            delete visual!.dataset.goldenLoading;
          }
        });
      }, { threshold: .24 });
      visibility.observe(visual!);
    }

    function followLocation() {
      const hash = window.location.hash;
      const target = goldenScenes.findIndex(({ id }) => hash === `#${id}`);
      const detail = detailAt(hash);

      if (detail) {
        jumpToScene(lastScene, false);
        showPanel(detail);
      } else {
        if (dialog.current?.open) closePanel(false, false);
        if (target >= 0) jumpToScene(target, true);
        else scheduleScroll();
      }
    }

    const observer = new ResizeObserver(resize);
    observer.observe(visual);
    resize();
    followLocation();
    configureMotion();
    window.addEventListener('scroll', scheduleScroll, { passive: true });
    window.addEventListener('hashchange', followLocation);
    window.addEventListener('popstate', followLocation);
    prefersMotion.addEventListener('change', configureMotion);

    return () => {
      ++generation;
      visibility?.disconnect();
      observer.disconnect();
      motion.current?.destroy();
      motion.current = null;
      delete visual.dataset.goldenLoading;
      document.documentElement.style.removeProperty('--golden-scrollbar');
      cancelAnimationFrame(frame);
      cancelAnimationFrame(readyFrame);
      window.removeEventListener('scroll', scheduleScroll);
      window.removeEventListener('hashchange', followLocation);
      window.removeEventListener('popstate', followLocation);
      prefersMotion.removeEventListener('change', configureMotion);
    };
  }, [closePanel, jumpToScene, selectScene, showPanel]);

  function goToScene(index: number, fromPanel = false) {
    const hash = `#${goldenScenes[index].id}`;
    if (window.location.hash !== hash) window.history.pushState(null, '', hash);
    if (fromPanel) closePanel(false, false);
    jumpToScene(index, true);
    if (fromPanel) {
      requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`.golden-progress a[href="${hash}"]`)?.focus({ preventScroll: true }));
    }
  }

  function openDetail(detail: NonNullable<ReturnType<typeof detailAt>>, trigger?: HTMLElement) {
    const hash = `#${detail}`;
    if (window.location.hash !== hash) {
      returnHash.current ??= window.location.hash;
      window.history.pushState(null, '', hash);
    }
    showPanel(detail, trigger);
  }

  function followPanelLink(event: MouseEvent<HTMLDialogElement>) {
    if (!isPlainClick(event)) return;
    if (event.target === event.currentTarget) {
      closePanel();
      return;
    }
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!link) return;
    if (event.defaultPrevented) {
      closePanel(false, false);
      return;
    }
    const href = link.getAttribute('href') ?? '';
    const detail = detailAt(href);
    const target = goldenScenes.findIndex(({ id }) => href === `#${id}`);
    if (detail) {
      event.preventDefault();
      openDetail(detail);
    } else if (target >= 0) {
      event.preventDefault();
      goToScene(target, true);
    } else {
      closePanel(false, false);
    }
  }

  function openArtwork(next: GoldenPanel, trigger: HTMLButtonElement) {
    if (next === 'benefits' || next === 'business') setBenefit(null);
    showPanel(next, trigger);
  }

  const stepPlatform = goldenScenarios[example].steps[step].platform;
  const focus = panel === 'benefits' ? benefit
    : panel === 'business' ? goldenObjects.find(({ id }) => id === stepPlatform)?.id ?? null : null;

  return (
    <section className="golden-journey" ref={root} aria-labelledby="golden-journey-title" data-golden-motion="static" data-golden-beat={scene.beat}>
      <div className="golden-runway" aria-hidden="true">
        {goldenScenes.map(({ id }, index) => (
          <div key={id} className="golden-stop" id={id} data-golden-stop="">
            {index === lastScene && membershipDetailsLinks.map(({ id }) => <span className="golden-detail-anchor" key={id} id={id} />)}
          </div>
        ))}
      </div>

      <div className="golden-experience">
        <div className="frame golden-stage-header">
          <Heading className="golden-stage-title" id="golden-journey-title">The <em>Golden Journey</em></Heading>
          <nav className="golden-progress" aria-label="Golden Journey chapters">
            <div className="golden-progress-line" aria-hidden="true"
              style={{ '--golden-chapter-progress': `${sceneIndex / lastScene * 100}%` } as CSSProperties} />
            <ol>
              {goldenScenes.map(({ id, label }, index) => (
                <li key={id}>
                  <a href={`#${id}`} aria-current={sceneIndex === index ? 'location' : undefined} onClick={(event) => {
                    if (event.defaultPrevented || !isPlainClick(event)) return;
                    event.preventDefault();
                    goToScene(index);
                  }}>{label}</a>
                </li>
              ))}
            </ol>
          </nav>
        </div>

        <GoldenStage stageRef={stage} scene={scene} scenario={goldenScenarios[example]} focus={focus} path={path} reversed={reversed}
          onPanel={openArtwork}
          onBenefit={(id, trigger) => { setBenefit(id); showPanel('benefits', trigger); }}
          onPath={(next, trigger) => { selectPath(next); showPanel('paths', trigger); }} />

        <div className="frame golden-stage-controls">
          <button className="golden-step" type="button" disabled={sceneIndex === 0} onClick={() => goToScene(sceneIndex - 1)}>
            <ArrowLeft size={19} aria-hidden="true" /><span>Previous</span>
          </button>
          <div className="golden-scene-actions">
            {scene.beat === 'finale' ? (
              <nav aria-label="More membership information">
                {membershipDetailsLinks.map(({ id, label }) => (
                  <a key={id} href={`#${id}`} aria-haspopup="dialog" aria-controls="golden-details" onClick={(event) => {
                    if (event.defaultPrevented || !isPlainClick(event)) return;
                    event.preventDefault();
                    openDetail(id, event.currentTarget);
                  }}>{label}<ArrowUpRight size={14} aria-hidden="true" /></a>
                ))}
              </nav>
            ) : sceneAction && scenePanel ? (
              <button className="golden-scene-action" type="button" aria-haspopup="dialog" aria-controls="golden-details"
                onClick={(event) => openArtwork(scenePanel, event.currentTarget)}>
                {sceneAction}<ArrowUpRight size={16} aria-hidden="true" />
              </button>
            ) : (
              <p className="golden-scene-hint">Choose a membership card</p>
            )}
          </div>
          {sceneIndex < lastScene ? (
            <button className="golden-step" type="button" onClick={() => goToScene(sceneIndex + 1)}>
              <span>Next scene</span><ArrowRight size={19} aria-hidden="true" />
            </button>
          ) : (
            <a className="golden-step" href="#site-footer" aria-label="Continue to the site footer"><ArrowDown size={19} aria-hidden="true" /></a>
          )}
        </div>
      </div>

      <GoldenPanels panel={panel} dialogRef={dialog} onClose={() => closePanel()} onClick={followPanelLink}
        home={home} benefit={benefit} onOverview={() => setBenefit(null)}
        example={example} step={step} onExample={(index) => { setExample(index); setStep(0); }} onStep={setStep}
        path={path} onPathChange={selectPath} reversed={reversed} onReverse={() => setReversed(!reversed)}
        finale={scene.beat === 'finale'} />
    </section>
  );
}
