import Image from 'next/image';
import { goldenScenarios } from '@/lib/golden-journey';
import { membershipJourney } from '@/lib/membership';
import { platforms } from '@/lib/platforms';
import { DemoSwitch } from './demo-primitives';

const steps = membershipJourney.map(({ label }) => label);
const examples = goldenScenarios.map(({ label }) => label);

export function MembershipJourney({ example, active, onExample, onStep }: {
  example: number; active: number; onExample: (index: number) => void; onStep: (index: number) => void;
}) {
  const scenario = goldenScenarios[example];
  const step = scenario.steps[active];
  const platform = platforms.find(({ slug }) => slug === step.platform);

  return (
    <div className="golden-business golden-panel-copy">
      <p className="membership-eyebrow">An example from Puerto Princesa</p>
      <h2 className="display-title" id="journey-title" tabIndex={-1}>A business comes <em>to life.</em></h2>
      <p className="golden-body">Follow a fictional local business from its first directory listing to creative work, promotion and referrals.</p>
      <DemoSwitch label="Illustrative business type" options={examples} current={example} onChange={onExample} />
      <div className="golden-demo">
        <DemoSwitch label="Business journey steps" options={steps} current={active} onChange={onStep} />
        <div className="membership-journey-step" role="status">
          <Image className="golden-example-photo" key={example} src={scenario.image} alt="" width={148} height={114} />
          <p className="membership-eyebrow">{scenario.name} · Let’s {platform?.name}</p>
          <h3>{step.title}</h3>
          <p>{step.description}</p>
          {step.detail && <p className="membership-journey-detail">{step.detail}</p>}
        </div>
      </div>
    </div>
  );
}
