import { ArrowLeftRight } from 'lucide-react';
import { Action } from './actions';
import { AssemblyMark, Brand } from './identity';
import { goldenChapters } from '@/lib/golden-journey';
import {
  foundingLimit, foundingRate, membershipAvailability, membershipLinks, membershipProgramme, programmeName, rateLabel, termsAreProposed, termsNote,
} from '@/lib/membership';

export function FoundingMembership({ home = false, reversed, onReverse }: { home?: boolean; reversed: boolean; onReverse: () => void }) {
  const Heading = home ? 'h2' : 'h1';

  return (
    <section id="founding-membership" className="golden-chapter golden-arrival membership-intro" tabIndex={-1}
      data-golden-cue="0" aria-labelledby="founding-title">
      <span className="golden-arrival-cue" data-golden-cue="1" aria-hidden="true" />
      <span className="golden-arrival-cue" data-golden-cue="2" aria-hidden="true" />
      <div className="membership-intro-copy">
        <p className="golden-kicker">{goldenChapters[0].title}</p>
        <p className="membership-eyebrow">An exclusive founding membership opportunity</p>
        <Heading className="display-title" id="founding-title" data-golden-reveal="arrival">
          {home ? <>{foundingLimit} Founding Members. <em>One Shared Future.</em></> : <>Founding <em>{foundingLimit}</em></>}
        </Heading>
        <p className="membership-lead">{home ? 'Be part of something bigger.' : <>Become a {membershipProgramme.designation}.</>}</p>
        <p>{home ? `Join as a ${membershipProgramme.designation}.` : `The opportunity is for the first ${foundingLimit} participating businesses and professionals.`} Build a presence in a digital ecosystem designed to connect local businesses, customers, professionals and communities.</p>
        <p>{membershipAvailability}</p>

        <div className="membership-rate">
          <div className="membership-price">
            <p className="membership-eyebrow">{rateLabel}</p>
            <p><strong>{foundingRate}</strong> <span>/ month</span></p>
          </div>
          <div className="membership-rate-copy">
            <p>{membershipProgramme.rateLock} This special rate is for early members.</p>
            {termsAreProposed && <p>{termsNote}</p>}
          </div>
        </div>
        <div className="membership-actions">
          <Action href="#opportunity" down>{membershipLinks.joinLabel}</Action>
          <Action href="#benefits" style="text" down>{membershipLinks.benefitsLabel}</Action>
        </div>
        <div className="golden-card-control">
          <span>Membership card concept</span>
          <button type="button" onClick={onReverse} aria-pressed={reversed}>
            <ArrowLeftRight size={15} aria-hidden="true" /> Turn card
          </button>
        </div>
      </div>
    </section>
  );
}

export function FoundingCardArtwork({ reverse = false }: { reverse?: boolean }) {
  return (
    <div className={`founding-art-card${reverse ? ' founding-art-card--reverse' : ''}`}>
      <div className="founding-card-orbits" />
      <AssemblyMark className="founding-card-mark" />
      <div className="founding-card-face">
        <Brand image={false} />
        <div>
          <strong>{reverse ? 'The Membership Club for Local Commerce' : membershipProgramme.designation}</strong>
          <span>{reverse ? membershipProgramme.launchArea : programmeName}</span>
        </div>
      </div>
    </div>
  );
}
