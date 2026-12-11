import type { CSSProperties } from 'react';
import { goldenScenarios } from '@/lib/golden-journey';
import { membershipJourney } from '@/lib/membership';
import { platforms } from '@/lib/platforms';
import { DemoSwitch } from './demo-primitives';
import { GoldenTown } from './golden-stage';

const steps = membershipJourney.map(({ label }) => label);
const examples = goldenScenarios.map(({ label }) => label);

export function MembershipJourney({ example, active, onExample, onStep }: {
  example: number; active: number; onExample: (index: number) => void; onStep: (index: number) => void;
}) {
  const scenario = goldenScenarios[example];
  const step = scenario.steps[active];
  const platform = platforms.find(({ slug }) => slug === step.platform);

  return (
    <section className="golden-business golden-beat" id="business" tabIndex={-1}
      aria-labelledby="journey-title" data-golden-cue="5">
      <p className="membership-eyebrow">An example from Puerto Princesa</p>
      <h3 className="golden-subtitle" id="journey-title" data-golden-reveal="business">A business comes <em>to life.</em></h3>
      <p className="golden-body">Follow a fictional local business from its first directory listing to creative work, promotion and referrals.</p>
      <DemoSwitch label="Illustrative business type" options={examples} current={example} onChange={onExample} />
      <div className="golden-static-town" aria-hidden="true" style={{ '--scenario-gold': scenario.palette } as CSSProperties}>
        <GoldenTown scenario={scenario} />
      </div>
      <div className="golden-demo">
        <DemoSwitch label="Business journey steps" options={steps} current={active} onChange={onStep} />
        <div className="membership-journey-step" role="status">
          <p className="membership-eyebrow">{scenario.name} · Let’s {platform?.name}</p>
          <h4>{step.title}</h4>
          <p>{step.description}</p>
          {step.detail && <p className="membership-journey-detail">{step.detail}</p>}
        </div>
      </div>
    </section>
  );
}
