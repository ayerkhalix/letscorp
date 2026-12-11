import Image from 'next/image';
import { ArrowUpRight, BriefcaseBusiness, MapPin, MessageCircle, Palette, Search, Store, UserRound } from 'lucide-react';
import type { CSSProperties, Ref } from 'react';
import { goldenObjects, type GoldenBenefit, type GoldenScenario } from '@/lib/golden-journey';
import { foundingLimit, membershipPaths } from '@/lib/membership';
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

export function GoldenTown({ scenario }: { scenario: GoldenScenario }) {
  return (
    <div className="golden-town">
      <div className="golden-town-base" />
      <div className="golden-store">
        <div className="golden-store-roof" />
        <div className="golden-store-sign">{scenario.sign}</div>
        <div className="golden-store-awning" />
        <div className="golden-store-wall"><i /><i /><i /></div>
        <div className="golden-store-step" />
      </div>
      <div className="golden-phone">
        <div className="golden-phone-photo"><Image src={scenario.image} alt="" fill sizes="112px" /></div>
        <strong>{scenario.sign}</strong><span><MapPin size={10} /> Puerto Princesa</span>
        <i /><i /><MessageCircle size={16} />
      </div>
    </div>
  );
}

export function GoldenStage({ stageRef, scenario, focus, path, reversed }: {
  stageRef: Ref<HTMLElement>;
  scenario: GoldenScenario;
  focus: GoldenBenefit | null;
  path: typeof membershipPaths[number]['id'];
  reversed: boolean;
}) {
  return (
    <aside className="golden-stage" ref={stageRef} aria-hidden="true">
      <div className="golden-scene">
        <div className="golden-world" style={{ '--scenario-gold': scenario.palette } as CSSProperties}>
          <div className="golden-particle-host" />
          <div className="golden-orbit-rings"><i /><i /><i /></div>
          <div className="golden-camera">
            <div className="golden-gateway">
              <i /><i /><i />
            </div>
            <div className="golden-numeral"><span>Founding</span><strong>{foundingLimit}</strong></div>
            <div className="golden-beam" />
            <div className="golden-assembly-pieces">
              {Array.from({ length: 8 }, (_, index) => <i key={index} />)}
            </div>
            <div className="golden-card">
              <div className="golden-card-turn" data-reversed={reversed}>
                <FoundingCardArtwork />
                <FoundingCardArtwork reverse />
              </div>
            </div>
            <GoldenTown scenario={scenario} />
          </div>
          {/* Enlarged cards need room to paint outside the camera's 3D stacking context. */}
          {goldenObjects.map(({ id, name }) => (
            <div className="golden-object" data-golden-object={id} data-focused={id === focus} key={id}>
              <div className="golden-object-focus">
                <PlatformProp id={id} scenario={scenario} />
                <p>{name}{id === 'create' && <span>Separate service</span>}</p>
              </div>
            </div>
          ))}
          {membershipPaths.map(({ id, label }) => {
            const Icon = id === 'business' ? BriefcaseBusiness : UserRound;
            return <div key={id} className="golden-path-object" data-golden-path={id} data-selected={path === id}>
              <div><Icon size={28} strokeWidth={1.25} /><AssemblyMark /><strong>{label}</strong><ArrowUpRight size={17} /></div>
            </div>;
          })}
        </div>
      </div>
    </aside>
  );
}
