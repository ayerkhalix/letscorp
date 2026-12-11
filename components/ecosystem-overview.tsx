'use client';

import { ArrowDownRight, ArrowUpRight, Plus } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { platforms } from '@/lib/platforms';
import { followPinnedScroll, scrollToSequence } from '@/lib/pinned-scroll';
import { ease, fraction, motionQuery, orbitTiming } from '@/lib/sequence-timing';
import { AssemblyMark, PlatformIcon } from './identity';

const positions = [[50, 8], [79, 20], [86, 49], [79, 77], [50, 90], [21, 77], [14, 49], [21, 20]];
const totalBeats = platforms.length + orbitTiming.lead + orbitTiming.hold;
const orbitCenter = [50, 49];

export function EcosystemOverview() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [latest, setLatest] = useState(-1);
  const [revealed, setRevealed] = useState(0);
  const complete = revealed === platforms.length;
  const active = hovered ?? selected ?? latest;
  const platform = platforms[active];
  const details = selected !== null && selected < revealed ? platforms[selected] : null;

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const orbit = orbitRef.current;
    if (!section || !stage || !orbit) return;
    const nodes = Array.from(orbit.querySelectorAll<HTMLElement>('[data-orbit-node]'));
    const lines = Array.from(orbit.querySelectorAll<SVGPathElement>('[data-orbit-line]'));
    const preference = window.matchMedia(motionQuery);
    let width = orbit.clientWidth;
    let height = orbit.clientHeight;
    let previous = 1;
    let lastIndex = -2;
    let lastCount = -1;
    let stop: (() => void) | undefined;

    function draw(progress: number) {
      if (!orbit) return;
      previous = progress;
      const beat = progress * totalBeats - orbitTiming.lead;
      let last = -1;
      let count = 0;

      nodes.forEach((node, index) => {
        const [x, y] = positions[index];
        const travel = ease(fraction(beat, index, index + orbitTiming.reveal));
        const arc = -(1 - travel) * 0.63;
        const dx = x - orbitCenter[0];
        const dy = y - orbitCenter[1];
        const arcX = dx * (Math.cos(arc) - 1) - dy * Math.sin(arc) * 0.86;
        const arcY = dx * Math.sin(arc) / 0.86 + dy * (Math.cos(arc) - 1);

        node.style.setProperty('--arc-x', `${arcX * width / 100}px`);
        node.style.setProperty('--arc-y', `${arcY * height / 100}px`);
        node.style.setProperty('--node-in', travel.toFixed(3));
        lines[index]?.style.setProperty('--node-in', travel.toFixed(3));
        node.toggleAttribute('data-node-shown', travel > 0);
        node.inert = travel < 0.84;
        if (travel > 0.12) last = index;
        if (travel >= 0.999) count += 1;
      });

      if (lastIndex !== last) {
        lastIndex = last;
        setLatest(last);
      }
      orbit.dataset.orbitRevealed = String(count);
      if (lastCount !== count) {
        lastCount = count;
        orbit.toggleAttribute('data-orbit-complete', count === platforms.length);
        setRevealed(count);
      }
    }

    function configure() {
      stop?.();
      if (!section || !stage) return;
      if (preference.matches) stop = followPinnedScroll(section, stage, draw);
      else draw(1);
    }
    const observer = new ResizeObserver(() => {
      if (!orbit) return;
      width = orbit.clientWidth;
      height = orbit.clientHeight;
      draw(previous);
    });
    observer.observe(orbit);
    configure();
    preference.addEventListener('change', configure);
    return () => {
      stop?.();
      observer.disconnect();
      preference.removeEventListener('change', configure);
    };
  }, []);

  return (
    <section ref={sectionRef} className="ecosystem-overview" id="ecosystem" tabIndex={-1} aria-labelledby="ecosystem-title">
      <div ref={stageRef} className="ecosystem-stage">
        <div className="frame ecosystem-layout">
          <div className="ecosystem-copy">
            <h2 className="display-title" id="ecosystem-title">One membership.<br />Eight ways to <em>grow.</em></h2>
            <p>Find the right people. Share what you do. Open new doors for local business.</p>
            <div className="orbit-legend">
              <span><i />In development</span>
              <span><i />Planned expansion</span>
            </div>
          </div>
          <div className="orbit-system">
            <button type="button" className="orbit-skip" onClick={() => {
              if (sectionRef.current && stageRef.current) scrollToSequence(sectionRef.current, stageRef.current, 0.97, 'instant');
              requestAnimationFrame(() => orbitRef.current?.querySelector<HTMLElement>('[data-orbit-node] a')?.focus({ preventScroll: true }));
            }}>Reveal all eight platforms</button>
            <div ref={orbitRef} className="orbit" data-orbit-revealed="0">
              <svg className="orbit-drawing" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <ellipse cx="50" cy="49" rx="36" ry="41" />
                <ellipse cx="50" cy="49" rx="26" ry="29.6" strokeDasharray=".35 1.05" />
                <ellipse cx="50" cy="49" rx="14.5" ry="16.5" />
                {positions.map(([x, y], index) => (
                  <path key={index} d={`M50 49L${x} ${y}`} pathLength="1" data-orbit-line=""
                    className={active === index ? 'orbit-line-active' : 'orbit-line'} />
                ))}
              </svg>
              <div className="orbit-hub" aria-hidden="true" style={{ '--orbit-accent': platform?.color } as CSSProperties}>
                <AssemblyMark />
                <span>{platform ? platform.category : 'Local commerce'}</span>
              </div>
              <ol className="orbit-links" aria-label="Eight platforms">
                {platforms.map(({ slug, name, category, planned, color }, index) => {
                  const [x, y] = positions[index];
                  const label = `Let’s ${name}, ${category}${planned ? ', planned expansion' : ', in development'}`;
                  const activate = () => setHovered(index);
                  const leave = () => setHovered(null);
                  const decoration = <>
                    <span className="orbit-icon"><PlatformIcon slug={slug} /></span>
                    <span className="orbit-link-label">Let’s {name}</span>
                    {planned ? <Plus className="orbit-arrow" size={14} aria-hidden="true" /> : <ArrowDownRight className="orbit-arrow" size={14} aria-hidden="true" />}
                  </>;
                  return (
                    <li key={slug} data-orbit-node="" data-platform={slug}
                      style={{ '--orbit-x': `${x}%`, '--orbit-y': `${y}%`, '--orbit-accent': color } as CSSProperties}
                      onPointerEnter={activate} onPointerLeave={leave}>
                      {planned ? (
                        <button type="button" aria-label={label} aria-expanded={selected === index}
                          aria-controls="orbit-detail" onFocus={activate} onBlur={leave}
                          onClick={() => setSelected(selected === index ? null : index)} data-planned="">
                          {decoration}
                        </button>
                      ) : (
                        <a href={`#chapter-${slug}`} aria-label={label} onFocus={activate} onBlur={leave}>{decoration}</a>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
            <div className="orbit-caption">
              <span aria-hidden="true">{platform ? `Let’s ${platform.name}` : 'The Let’s Corp ecosystem'}</span>
              <details className="orbit-directory" data-directory-available={complete ? 'true' : 'false'}>
                <summary>All platforms</summary>
                <ol aria-label="Platform chapter links">
                  {platforms.map(({ name, slug, planned }) =>
                    <li key={slug}><a href={`#chapter-${slug}`}>Let’s {name}{planned ? ' · Planned' : ''} <ArrowUpRight size={14} aria-hidden="true" /></a></li>)}
                </ol>
              </details>
            </div>
            <p className="orbit-detail" id="orbit-detail" hidden={!details}>
              {details && <>{details.category}. Planned expansion.{' '}
                <a href={`#chapter-${details.slug}`}>See the Let’s {details.name} concept <ArrowUpRight size={14} aria-hidden="true" /></a></>}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
