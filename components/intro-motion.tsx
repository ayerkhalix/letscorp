'use client';

import { ArrowDown } from 'lucide-react';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { followPinnedScroll, scrollToSequence } from '@/lib/pinned-scroll';
import { introTiming, motionQuery, reveal } from '@/lib/sequence-timing';
import { SceneController } from './scene-controller';

export function IntroMotion({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const listener = useRef<((progress: number) => void) | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const media = window.matchMedia(motionQuery);
    const root = document.documentElement;
    let stop: (() => void) | undefined;

    function configure() {
      stop?.();
      root.toggleAttribute('data-scroll-motion', media.matches);
      if (!media.matches || !section || !stage) {
        root.removeAttribute('data-intro-navigation');
        return;
      }
      stop = followPinnedScroll(section, stage, (progress) => {
        const cue = 1 - reveal(progress, introTiming.cue);
        const title = reveal(progress, introTiming.headline);
        const copy = reveal(progress, introTiming.supporting);
        const actions = reveal(progress, introTiming.actions);
        const navigation = reveal(progress, introTiming.navigation);
        const glint = reveal(progress, introTiming.glintIn) * (1 - reveal(progress, introTiming.glintOut));
        const staging = reveal(progress, introTiming.staging);

        stage.style.setProperty('--cue', cue.toFixed(3));
        stage.style.setProperty('--glint', glint.toFixed(3));
        stage.style.setProperty('--studio-light', reveal(progress, introTiming.studio).toFixed(3));
        stage.style.setProperty('--stage-settle', staging.toFixed(3));
        stage.style.setProperty('--title-in', title.toFixed(3));
        stage.style.setProperty('--copy-in', copy.toFixed(3));
        stage.style.setProperty('--actions-in', actions.toFixed(3));
        root.style.setProperty('--navigation-in', navigation.toFixed(3));

        stage.toggleAttribute('data-cue-active', cue > 0.18);
        stage.toggleAttribute('data-title-active', title > 0);
        stage.toggleAttribute('data-copy-active', copy > 0);
        stage.toggleAttribute('data-actions-active', actions > 0.82);
        root.toggleAttribute('data-intro-navigation', navigation > 0.92);
        stage.dataset.introProgress = progress.toFixed(4);
        listener.current?.(progress);
      });
    }

    configure();
    media.addEventListener('change', configure);
    return () => {
      media.removeEventListener('change', configure);
      stop?.();
      root.removeAttribute('data-scroll-motion');
      root.removeAttribute('data-intro-navigation');
      root.style.removeProperty('--navigation-in');
    };
  }, []);

  return (
    <section ref={sectionRef} className="hero" data-hero="" aria-labelledby="hero-title">
      <div ref={stageRef} className="hero-studio" data-intro-progress="0" data-cue-active="">
        <SceneController progressListenerRef={listener} />
        <div className="intro-glint" aria-hidden="true" />
        <button className="intro-cue" type="button" onClick={() => {
          if (sectionRef.current && stageRef.current) scrollToSequence(sectionRef.current, stageRef.current, 0.097, 'smooth');
        }}>Let’s start with a simple scroll <ArrowDown size={16} aria-hidden="true" /></button>
        {children}
      </div>
    </section>
  );
}
