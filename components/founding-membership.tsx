import { ArrowLeftRight } from 'lucide-react';
import { Action } from './actions';
import { AssemblyMark, Brand } from './identity';
import {
  foundingLimit, foundingRate, membershipAvailability, membershipLinks, membershipProgramme, programmeName,
  rateLabel, termsAreProposed, termsNote,
} from '@/lib/membership';

export function FoundingMembership({ home, reversed, onReverse, joinHref }: {
  home: boolean; reversed: boolean; onReverse: () => void; joinHref: string;
}) {
  return (
    <div className="membership-intro-copy golden-panel-copy">
      <p className="membership-eyebrow">An exclusive founding membership opportunity</p>
      <div className="founding-offer-heading">
        <h2 className="display-title" id="founding-title" tabIndex={-1}>
          {foundingLimit} Founding Members. <em>One Shared Future.</em>
        </h2>
        <div className="founding-card-control">
          <div className="founding-preview" aria-hidden="true">
            <div className="golden-card-turn" data-reversed={reversed}>
              <FoundingCardArtwork />
              <FoundingCardArtwork reverse />
            </div>
          </div>
          <button type="button" className="golden-panel-button" onClick={onReverse} aria-pressed={reversed}>
            <ArrowLeftRight size={16} aria-hidden="true" /> Turn card
          </button>
        </div>
      </div>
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
        <Action href={joinHref} down native>{membershipLinks.joinLabel}</Action>
        <Action href="#benefits" style="text" down native>{membershipLinks.benefitsLabel}</Action>
      </div>
    </div>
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
