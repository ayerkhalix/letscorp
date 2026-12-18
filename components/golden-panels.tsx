import { ArrowUpRight, BriefcaseBusiness, UserRound, X } from 'lucide-react';
import type { MouseEventHandler, Ref } from 'react';
import { goldenObjects, goldenPanelHeadings, type GoldenBenefit, type GoldenPanel } from '@/lib/golden-journey';
import {
  foundingLimit, membershipBenefits, membershipPaths, membershipProgramme, programmeName, termsAreProposed,
  type MembershipPath,
} from '@/lib/membership';
import { Action } from './actions';
import { FoundingMembership } from './founding-membership';
import { PlatformIcon } from './identity';
import { MembershipJourney } from './membership-journey';

function Benefits({ home, benefit, onOverview }: { home: boolean; benefit: GoldenBenefit | null; onOverview: () => void }) {
  const selected = membershipBenefits.find(({ platform }) => platform && platform === benefit);
  const selectedTile = goldenObjects.find(({ id }) => id === benefit);

  return (
    <div className="golden-panel-copy">
      {selected && selectedTile ? (
        <>
          <p className="membership-eyebrow">{selectedTile.name}</p>
          <h2 className="display-title" id="benefits-title" tabIndex={-1}>{selected.title}</h2>
          <p className="golden-body">{selected.description}</p>
          {selected.detail && <p className="golden-body golden-benefit-detail">{selected.detail}</p>}
          <div className="membership-actions golden-panel-actions">
            <Action href={`${home ? '' : '/'}#chapter-${selectedTile.id}`} native>Explore {selectedTile.name}</Action>
            <button type="button" className="golden-panel-button" onClick={onOverview}>All membership benefits</button>
          </div>
        </>
      ) : (
        <>
          <p className="membership-eyebrow">{termsAreProposed ? 'Proposed membership benefits' : 'Membership benefits'}</p>
          <h2 className="display-title" id="benefits-title" tabIndex={-1}>One membership. <em>Endless possibilities.</em></h2>
          <p className="golden-body">A directory profile gives customers a place to find you. Other platforms help you connect, promote your work and refer customers as the ecosystem develops.</p>
          <ul className="golden-benefit-list">
            {membershipBenefits.map(({ platform, title, description, detail }) => {
              const tile = goldenObjects.find(({ id }) => id === platform);
              return (
                <li key={title}>
                  {tile && (
                    <a href={`${home ? '' : '/'}#chapter-${tile.id}`} aria-label={`Open ${tile.name} platform preview`}>
                      <PlatformIcon slug={tile.id} /> {tile.name} <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  )}
                  <h3>{title}</h3>
                  <p>{description}</p>
                  {detail && <p className="golden-benefit-detail">{detail}</p>}
                </li>
              );
            })}
          </ul>
          <p className="golden-platform-status">The featured platforms and Let’s Explore are in development. Let’s Eat and Let’s Tagay are planned expansions.</p>
          <Action href={home ? '#ecosystem' : '/#ecosystem'} style="text" native>Explore all eight platforms</Action>
        </>
      )}
    </div>
  );
}

function Paths({ path, onPathChange }: { path: MembershipPath; onPathChange: (path: MembershipPath) => void }) {
  const registration = membershipProgramme.registration?.[path];

  return (
    <div className="golden-panel-copy">
      <h2 className="display-title" id="membership-paths-title" tabIndex={-1}>Choose your <em>membership.</em></h2>
      <div className="golden-panel-paths" role="group" aria-label="Membership entry paths">
        {membershipPaths.map(({ id, label, description }) => {
          const Icon = id === 'business' ? BriefcaseBusiness : UserRound;
          return (
            <button key={id} type="button" aria-pressed={path === id} onClick={() => onPathChange(id)}>
              <Icon size={23} aria-hidden="true" />
              <strong>{label}</strong>
              <span>{description}</span>
            </button>
          );
        })}
      </div>
      <Action href={registration ?? '#interest'} native>{`${registration ? 'Continue to' : 'Preview'} ${path} membership`}</Action>
    </div>
  );
}

export function GoldenPanels({
  panel, dialogRef, onClose, onClick, home, benefit, onOverview, example, step, onExample, onStep, path, onPathChange,
  reversed, onReverse, finale,
}: {
  panel: GoldenPanel | null;
  dialogRef: Ref<HTMLDialogElement>;
  onClose: () => void;
  onClick: MouseEventHandler<HTMLDialogElement>;
  home: boolean;
  benefit: GoldenBenefit | null;
  onOverview: () => void;
  example: number;
  step: number;
  onExample: (index: number) => void;
  onStep: (index: number) => void;
  path: MembershipPath;
  onPathChange: (path: MembershipPath) => void;
  reversed: boolean;
  onReverse: () => void;
  finale: boolean;
}) {
  return (
    <dialog className="golden-panel" id="golden-details" ref={dialogRef} data-panel={panel ?? undefined}
      aria-labelledby={panel ? goldenPanelHeadings[panel] : undefined}
      onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={onClick}>
      <div className="golden-flip">
        <div className="golden-flip-front" inert aria-hidden="true" />
        <div className="golden-panel-back">
          <div className="golden-panel-bar">
            <span>{programmeName}</span>
            <button type="button" aria-label="Close details" onClick={onClose}><X size={22} aria-hidden="true" /></button>
          </div>
          <div className="golden-panel-body">
            {panel === 'founding' && (
              <FoundingMembership home={home} reversed={reversed} onReverse={onReverse}
                joinHref={finale ? membershipProgramme.registration?.[path] ?? '#interest' : '#opportunity'} />
            )}
            {panel === 'benefits' && <Benefits home={home} benefit={benefit} onOverview={onOverview} />}
            {panel === 'business' && <MembershipJourney example={example} active={step} onExample={onExample} onStep={onStep} />}
            {panel === 'opportunity' && (
              <div className="golden-panel-copy">
                <p className="membership-eyebrow">Your Golden Opportunity</p>
                <h2 className="display-title" id="opportunity-title" tabIndex={-1}>Your business. <em>Our shared future.</em></h2>
                <p className="membership-lead">Become one of the {programmeName}.</p>
                <p className="golden-body">{membershipProgramme.eligibility} The opportunity is limited to the first {foundingLimit} members.</p>
                <div className="golden-panel-actions"><Action href="#membership-paths" native>Choose your membership</Action></div>
              </div>
            )}
            {panel === 'paths' && <Paths path={path} onPathChange={onPathChange} />}
          </div>
        </div>
      </div>
    </dialog>
  );
}
