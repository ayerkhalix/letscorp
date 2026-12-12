'use client';

import { ArrowUpRight, BriefcaseBusiness, UserRound } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import {
  goldenChapters, goldenObjects, goldenPreviewEvent, goldenScenarios, membershipDetailsLinks, type GoldenBeat, type GoldenBenefit,
} from '@/lib/golden-journey';
import {
  foundingLimit, foundingRate, membershipBenefits, membershipLinks, membershipPaths, membershipProgramme, programmeName, rateLabel, termsAreProposed, type MembershipPath,
} from '@/lib/membership';
import { platforms } from '@/lib/platforms';
import { motionQuery } from '@/lib/sequence-timing';
import { Action } from './actions';
import { FoundingMembership } from './founding-membership';
import { GoldenStage } from './golden-stage';
import { AssemblyMark, PlatformIcon } from './identity';
import { MembershipDetails } from './membership-details';
import { MembershipJourney } from './membership-journey';

const chapterLinks = [...goldenChapters, ...membershipDetailsLinks];

function readRequestedPath() {
  return new URLSearchParams(window.location.search).get('path');
}

function subscribeToLocation(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  return () => window.removeEventListener('popstate', onChange);
}

export function GoldenJourney({ home = false }: { home?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  const [scene, setScene] = useState({ chapter: 0, beat: 0, orbit: -1 });
  const [benefit, setBenefit] = useState<GoldenBenefit | 'all' | null>(null);
  const [pointedBenefit, setPointedBenefit] = useState<GoldenBenefit | null>(null);
  const [example, setExample] = useState(0);
  const [exampleStep, setExampleStep] = useState(0);
  const requestedPath = useSyncExternalStore(subscribeToLocation, readRequestedPath, () => null);
  const [selection, setSelection] = useState<{ requested: string | null; path: MembershipPath }>();
  const [reversed, setReversed] = useState(false);
  const scenario = goldenScenarios[example];
  const path = selection?.requested === requestedPath
    ? selection.path
    : membershipPaths.find(({ id }) => id === requestedPath)?.id ?? 'business';
  const selectPath = (path: MembershipPath) => setSelection({ requested: requestedPath, path });
  const target = membershipProgramme.registration?.[path] ?? '#interest';

  useEffect(() => {
    const journey = root.current;
    const visual = stage.current;
    if (!journey || !visual) return;
    const motion = matchMedia(motionQuery);
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let stop: (() => void) | undefined;
    let generation = 0;

    function configure() {
      const sequence = ++generation;
      stop?.();
      stop = undefined;
      if (!journey || !visual) return;
      journey.dataset.goldenMotion = 'static';
      if (!motion.matches || connection?.saveData) {
        const chapters = Array.from(journey.querySelectorAll<HTMLElement>('.golden-chapter'));
        const update = () => {
          const chapter = Math.max(0, chapters.findLastIndex((item) => item.getBoundingClientRect().top < innerHeight * .55));
          setScene({ chapter, beat: goldenChapters[chapter].firstBeat, orbit: -1 });
        };
        const observer = new IntersectionObserver(update, { rootMargin: '-54% 0px -44%' });
        chapters.forEach((item) => observer.observe(item));
        stop = () => observer.disconnect();
        return;
      }
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void import('@/lib/golden-motion').then(({ startGoldenMotion }) => {
          if (sequence !== generation) return;
          stop = startGoldenMotion(journey, visual, (next) => {
            setScene(next);
            if (next.beat > 2) setReversed(false);
            if (next.beat !== 4) setPointedBenefit(null);
          });
        }).catch(() => {
          if (sequence === generation) journey.dataset.goldenMotion = 'static';
        });
      }, { rootMargin: '95% 0px' });
      observer.observe(journey);
      stop = () => observer.disconnect();
    }

    configure();
    motion.addEventListener('change', configure);
    return () => {
      ++generation;
      stop?.();
      motion.removeEventListener('change', configure);
    };
  }, []);

  const focus = scene.beat === 5
    ? goldenObjects.find(({ id }) => id === scenario.steps[exampleStep].platform)?.id ?? null
    : pointedBenefit ?? (benefit === 'all' ? null : benefit ?? goldenObjects[scene.orbit]?.id ?? null);
  const preview = (beat?: GoldenBeat) => stage.current?.dispatchEvent(new CustomEvent(goldenPreviewEvent, { detail: beat }));

  return (
    <>
      <div className="golden-journey" ref={root} data-golden-motion="static" data-benefit-focus={benefit ?? 'all'}
        data-current-chapter={scene.chapter + 1}>
        <div className="frame golden-layout">
          <GoldenStage stageRef={stage} scenario={scenario} focus={focus} path={path} reversed={reversed} />

          <div className="golden-story">
            <nav className="golden-progress" aria-label="Golden Journey chapters">
              <div className="golden-progress-line" aria-hidden="true"
                style={{ '--golden-chapter-progress': `${scene.chapter / (goldenChapters.length - 1) * 100}%` } as CSSProperties} />
              <ol>
                {chapterLinks.map(({ id, label }, index) => (
                  <li key={id}><a href={`#${id}`} aria-current={scene.chapter === index ? 'location' : undefined}>{label}</a></li>
                ))}
              </ol>
            </nav>
            <FoundingMembership home={home} reversed={reversed} onReverse={() => {
              setReversed(!reversed);
              preview();
            }} />

            <section className="golden-chapter golden-benefits" id="benefits" tabIndex={-1} data-golden-cue="3" aria-labelledby="benefits-title">
              <div className="golden-benefits-intro golden-beat">
                <p className="golden-kicker">{goldenChapters[1].title}</p>
                <h2 className="display-title" id="benefits-title" data-golden-reveal="benefits">One membership. <em>Endless possibilities.</em></h2>
                <p className="golden-body">A directory profile gives customers a place to find you. Other platforms help you connect, promote your work and refer customers as the ecosystem develops.</p>
              </div>
              <div className="golden-orbit-copy golden-beat" data-golden-cue="4">
                <div className="golden-orbit-heading">
                  <p className="membership-eyebrow" data-golden-reveal="orbit">{termsAreProposed ? 'Proposed membership benefits' : 'Membership benefits'}</p>
                  <button type="button" className="golden-small-control" aria-pressed={benefit === 'all'} onClick={() => {
                    setBenefit('all');
                    preview('orbit');
                  }}><AssemblyMark /> Whole ecosystem</button>
                </div>
                <div className="golden-static-ecosystem" aria-hidden="true">
                  <AssemblyMark />
                  {goldenObjects.map(({ id }) => <span key={id} data-focused={id === focus}><PlatformIcon slug={id} /></span>)}
                </div>
                <ul className="golden-benefit-list">
                  {membershipBenefits.map(({ platform, title, description, detail }) => {
                    const product = platforms.find(({ slug }) => slug === platform);
                    const prop = goldenObjects.find(({ id }) => id === platform);
                    return (
                      <li key={title} data-focused={prop?.id === focus}>
                        {product && prop && (
                          <div className="golden-benefit-actions">
                            <button type="button" className="golden-benefit-control" aria-label={`Focus ${prop.name}`}
                              aria-pressed={benefit === prop.id} onPointerEnter={(event) => {
                                if (event.pointerType !== 'touch') setPointedBenefit(prop.id);
                              }} onPointerLeave={() => setPointedBenefit(null)} onClick={() => {
                                setBenefit(prop.id);
                                preview('orbit');
                              }}>
                              <PlatformIcon slug={product.slug} /> {prop.name}
                            </button>
                            <a href={`${home ? '' : '/'}#chapter-${product.slug}`} aria-label={`Open ${prop.name} platform preview`}>
                              <ArrowUpRight size={16} aria-hidden="true" />
                            </a>
                          </div>
                        )}
                        <h3>{title}</h3>
                        <p>{description}</p>
                        {detail && <p className="golden-benefit-detail">{detail}</p>}
                      </li>
                    );
                  })}
                </ul>
                <p className="golden-platform-status">The featured platforms and Let’s Explore are in development. Let’s Eat and Let’s Tagay are planned expansions.</p>
                <Action href={home ? '#ecosystem' : '/#ecosystem'} style="text">Explore all eight platforms</Action>
              </div>
              <MembershipJourney example={example} active={exampleStep} onExample={(index) => {
                setExample(index);
                setExampleStep(0);
                preview('business');
              }} onStep={(index) => {
                setExampleStep(index);
                preview('business');
              }} />
            </section>

            <section className="golden-chapter golden-opportunity" id="opportunity" tabIndex={-1} data-golden-cue="6" aria-labelledby="opportunity-title">
              <div className="golden-opportunity-intro golden-beat">
                <p className="golden-kicker">{goldenChapters[2].title}</p>
                <h2 className="display-title" id="opportunity-title" data-golden-reveal="opportunity">Your business. <em>Our shared future.</em></h2>
                <p className="membership-lead">Become one of the {programmeName}.</p>
                <p className="golden-body">{membershipProgramme.eligibility} The opportunity is limited to the first {foundingLimit} members.</p>
              </div>
              <div className="golden-path-picker golden-beat" id="membership-paths" data-golden-cue="7">
                <h3 className="golden-subtitle" data-golden-reveal="paths">Choose your <em>membership.</em></h3>
                <div className="golden-paths" role="group" aria-label="Membership entry paths">
                  {membershipPaths.map(({ id, label, description }) => {
                    const Icon = id === 'business' ? BriefcaseBusiness : UserRound;
                    return (
                      <button key={id} type="button" aria-pressed={id === path} onClick={() => {
                        selectPath(id);
                        preview('paths');
                      }}>
                        <Icon size={23} aria-hidden="true" />
                        <strong>{label}</strong><span>{description}</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
                <Action href={target} native>{`${membershipProgramme.registration ? 'Continue to' : 'Preview'} ${path} membership`}</Action>
              </div>
              <div className="golden-finale golden-beat" data-golden-cue="8">
                <p className="membership-eyebrow">{rateLabel}</p>
                <h3 className="golden-subtitle" data-golden-reveal="finale">{foundingLimit} Founding Members. <em>One Shared Future.</em></h3>
                <p className="golden-finale-price"><strong>{foundingRate}</strong> / month</p>
                <p className="golden-body">{membershipProgramme.rateLock}</p>
                <Action href={target} native>{membershipLinks.joinLabel}</Action>
              </div>
            </section>
          </div>
        </div>
      </div>
      <MembershipDetails path={path} onPathChange={selectPath} />
    </>
  );
}
