'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Component, type ReactNode, type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { media } from '@/lib/media';
import { motionQuery, reveal } from '@/lib/sequence-timing';
import type { SceneInput } from './assembly-scene';

const AssemblyScene = dynamic(() => import('./assembly-scene'), { ssr: false });

class SceneFallback extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function webGLAvailable() {
  try {
    const probe = document.createElement('canvas').getContext('webgl2', { antialias: false });
    if (!probe) return false;
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function SceneController({ progressListenerRef }: {
  progressListenerRef: RefObject<((progress: number) => void) | null>;
}) {
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const input = useRef<SceneInput>({ progress: 0, x: 0, y: 0, visible: false });
  const markReady = useCallback(() => setReady(true), []);
  const markLost = useCallback(() => setLost(true), []);

  useLayoutEffect(() => {
    const element = stage.current;
    const signal = input.current;
    progressListenerRef.current = (progress) => {
      signal.progress = progress;
      element?.style.setProperty('--poster-in', reveal(progress, [0.092, 0.56]).toFixed(3));
      element?.style.setProperty('--poster-lock', reveal(progress, [0.46, 0.93]).toFixed(3));
      element?.style.setProperty('--gold-light', reveal(progress, [0.62, 0.92]).toFixed(3));
      element?.style.setProperty('--orbit-rules', (reveal(progress, [0.16, 0.34]) * (1 - reveal(progress, [0.54, 0.84]))).toFixed(3));
      if (signal.visible && !document.hidden) signal.invalidate?.();
    };
    return () => { progressListenerRef.current = null; };
  }, [progressListenerRef]);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const preference = window.matchMedia(motionQuery);
    const signal = input.current;
    let probed = false;
    let supported = false;
    function configure() {
      const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      if (!preference.matches || connection?.saveData) {
        setEnabled(false);
        setReady(false);
        return;
      }
      if (!signal.visible) return;
      if (!probed) {
        supported = webGLAvailable();
        probed = true;
      }
      setEnabled(supported);
    }
    const observer = new IntersectionObserver(([entry]) => {
      signal.visible = entry.isIntersecting;
      if (entry.isIntersecting) {
        configure();
        signal.invalidate?.();
      } else {
        signal.x = 0;
        signal.y = 0;
      }
    });
    const resume = () => { if (!document.hidden && signal.visible) signal.invalidate?.(); };
    observer.observe(element);
    preference.addEventListener('change', configure);
    document.addEventListener('visibilitychange', resume);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', configure);
      document.removeEventListener('visibilitychange', resume);
    };
  }, []);

  const live = enabled && !lost;
  return (
    <div ref={stage} className="assembly-stage" aria-hidden="true" data-assembly-stage=""
      data-render={live && ready ? 'live' : 'poster'}
      onPointerMove={(event) => {
        if (!live || event.pointerType === 'touch' || input.current.progress < 0.12) return;
        const box = event.currentTarget.getBoundingClientRect();
        const horizontal = (event.clientX - box.left) / box.width;
        input.current.x = Math.max(-1, Math.min(1, (horizontal - 0.69) * 3.1));
        input.current.y = 2 * (event.clientY - box.top) / box.height - 1;
        input.current.invalidate?.();
      }}
      onPointerLeave={() => {
        input.current.x = 0;
        input.current.y = 0;
        input.current.invalidate?.();
      }}>
      <div className="studio-ellipse" />
      <div className="assembly-art">
        <Image src={media.assembly} alt="" fill sizes="(max-width: 1023px) 100vw, 62vw"
          className="scene-poster scene-poster-inflight" />
        <Image src={media.assemblyFinal} alt="" fill sizes="(max-width: 1023px) 100vw, 62vw"
          className="scene-poster scene-poster-final" loading="eager" fetchPriority="high" />
        <div className="assembly-afterglow" />
        {live && <SceneFallback onError={markLost}>
          <AssemblyScene inputRef={input} onReady={markReady} onLost={markLost} />
        </SceneFallback>}
      </div>
      <div className="scene-notation"><span aria-hidden="true">+</span> The Assembly</div>
    </div>
  );
}
