import Image from 'next/image';
import { ArrowUpRight, BriefcaseBusiness, MapPin, MessageCircle, Palette, Search, Store, UserRound } from 'lucide-react';
import type { CSSProperties, MouseEventHandler, Ref } from 'react';
import { goldenObjects, type GoldenBenefit, type GoldenPanel, type GoldenScene, type GoldenScenario } from '@/lib/golden-journey';
import { foundingLimit, membershipPaths, type MembershipPath } from '@/lib/membership';
import { FoundingCardArtwork } from './founding-membership';
import { AssemblyMark } from './identity';

function PlatformProp({ id, scenario }: { id: GoldenBenefit; scenario: GoldenScenario }) {
  switch (id) {
    case 'work':
      return <div className="golden-prop-design golden-directory">
        <div><Search size={14} /><span>{scenario.listing}</span></div>
        <div><Store size={22} /><span><b>{scenario.name}</b><small>Puerto Princesa</small></span></div>
      </div>;
    case 'chat':
      return <div className="golden-prop-design golden-conversation">
        <div><MessageCircle size={20} /><span>Let’s collaborate.</span></div>
        <div><span>Tell me more.</span><UserRound size={16} /></div>
      </div>;
    case 'see':
      return <div className="golden-prop-design golden-billboard">
        <Image src={scenario.image} alt="" fill sizes="190px" />
        <span>{scenario.campaign}</span>
      </div>;
    case 'share':
      return <div className="golden-prop-design golden-referral"><i /><UserRound size={28} /><b /><UserRound size={23} /><i /></div>;
    case 'create':
      return <div className="golden-prop-design golden-artboard">
        <Palette size={22} /><div /><span>Campaign artwork</span>
      </div>;
  }
}

function ArtworkButton({ label, onClick }: { label: string; onClick: MouseEventHandler<HTMLButtonElement> }) {
  return (
    <button type="button" className="golden-hotspot" aria-label={label} aria-haspopup="dialog" aria-controls="golden-details" onClick={onClick}>
      <span className="golden-hotspot-mark"><ArrowUpRight aria-hidden="true" /></span>
    </button>
  );
}

function GoldenTown({ scenario, onOpen }: { scenario: GoldenScenario; onOpen?: MouseEventHandler<HTMLButtonElement> }) {
  return (
    <div className="golden-town">
      <div className="golden-town-base" aria-hidden="true" />
      <div className="golden-store" aria-hidden="true">
        <div className="golden-store-roof" />
        <div className="golden-store-sign">{scenario.sign}</div>
        <div className="golden-store-awning" />
        <div className="golden-store-wall"><i /><i /><i /></div>
        <div className="golden-store-step" />
      </div>
      <div className="golden-phone" aria-hidden="true">
        <div className="golden-phone-photo"><Image src={scenario.image} alt="" fill sizes="112px" /></div>
        <strong>{scenario.sign}</strong><span><MapPin size={10} /> Puerto Princesa</span>
        <i /><i /><MessageCircle size={16} />
      </div>
      {onOpen && <ArtworkButton label="Open business story" onClick={onOpen} />}
    </div>
  );
}

export function GoldenStage({ stageRef, scene, scenario, focus, path, reversed, onPanel, onBenefit, onPath }: {
  stageRef: Ref<HTMLDivElement>;
  scene: GoldenScene;
  scenario: GoldenScenario;
  focus: GoldenBenefit | null;
  path: MembershipPath;
  reversed: boolean;
  onPanel: (panel: GoldenPanel, trigger: HTMLButtonElement) => void;
  onBenefit: (benefit: GoldenBenefit, trigger: HTMLButtonElement) => void;
  onPath: (path: MembershipPath, trigger: HTMLButtonElement) => void;
}) {
  const { beat } = scene;
  const cardPanel = beat === 'business' ? null : scene.panel;
  const cardLabel = beat === 'orbit' ? 'Open membership benefits'
    : beat === 'convergence' ? 'Open founding opportunity' : 'Open founding offer';
  const showTiles = beat === 'orbit' || beat === 'business';
  const showPaths = beat === 'paths' || beat === 'finale';

  return (
    <div className="golden-stage" ref={stageRef} role="group" aria-label="Golden Journey artwork"
      onPointerMove={(event) => event.currentTarget.toggleAttribute('data-golden-hover', event.pointerType !== 'touch')}
      onPointerLeave={(event) => event.currentTarget.removeAttribute('data-golden-hover')}>
      <div className="golden-scene">
        <div className="golden-world" style={{ '--scenario-gold': scenario.palette } as CSSProperties}>
          <div className="golden-particle-host" aria-hidden="true" />
          <div className="golden-orbit-rings" aria-hidden="true"><i /><i /><i /></div>
          <div className="golden-camera">
            <div className="golden-gateway" aria-hidden="true">
              <i /><i /><i />
            </div>
            <div className="golden-numeral" aria-hidden="true"><span>Founding</span><strong>{foundingLimit}</strong></div>
            <div className="golden-beam" aria-hidden="true" />
            <div className="golden-assembly-pieces" aria-hidden="true">
              {Array.from({ length: 8 }, (_, index) => <i key={index} />)}
            </div>
            <div className="golden-card">
              <div className="golden-card-turn" data-reversed={reversed} aria-hidden="true">
                <FoundingCardArtwork />
                <FoundingCardArtwork reverse />
              </div>
              {cardPanel && <ArtworkButton label={cardLabel} onClick={(event) => onPanel(cardPanel, event.currentTarget)} />}
            </div>
            <GoldenTown scenario={scenario} onOpen={beat === 'business' ? (event) => onPanel('business', event.currentTarget) : undefined} />
          </div>
          {/* Enlarged cards need room to paint outside the camera's 3D stacking context. */}
          {goldenObjects.map(({ id, name, orbit, town }) => (
            <div className="golden-object" data-golden-object={id} data-focused={id === focus} key={id}
              style={{ '--object-x': `${(beat === 'business' ? town : orbit)[0]}px`, '--object-y': `${(beat === 'business' ? town : orbit)[1]}px` } as CSSProperties}>
              <div className="golden-object-focus">
                <div aria-hidden="true"><PlatformProp id={id} scenario={scenario} /></div>
                <p aria-hidden="true">{name}</p>
                {showTiles && <ArtworkButton label={`Open ${name} benefit`} onClick={(event) => onBenefit(id, event.currentTarget)} />}
              </div>
            </div>
          ))}
          {membershipPaths.map(({ id, label }) => {
            const Icon = id === 'business' ? BriefcaseBusiness : UserRound;
              return (
                <div key={id} className="golden-path-object" data-golden-path={id} data-selected={path === id}>
                  <div className="golden-path-face">
                    <Icon size={28} strokeWidth={1.25} aria-hidden="true" />
                    <AssemblyMark />
                    <strong aria-hidden="true">{label}</strong>
                    {showPaths && <ArtworkButton label={label} onClick={(event) => onPath(id, event.currentTarget)} />}
                  </div>
                </div>
              );
          })}
        </div>
      </div>
    </div>
  );
}
