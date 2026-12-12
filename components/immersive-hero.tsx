import Link from 'next/link';
import { ArrowDown, MapPin } from 'lucide-react';
import { membershipLinks } from '@/lib/membership';
import { Action } from './actions';
import { IntroMotion } from './intro-motion';

export function ImmersiveHero() {
  return (
    <IntroMotion>
        <div className="frame hero-inner">
          <div className="hero-copy">
            <h1 id="hero-title">Great things<br />happen when<br />we <em>grow together.</em></h1>
            <p className="hero-position"><span />The Membership Club for Local Commerce</p>
            <p className="hero-summary">One membership. Eight connected platforms.<br className="hero-desktop-break" /> A stronger community of businesses and people.</p>
            <div className="hero-actions">
              <Action href="#opportunity" native>{membershipLinks.joinLabel}</Action>
              <Action href="#ecosystem" style="text" down>Explore the Ecosystem</Action>
            </div>
          </div>
          <div className="hero-baseline">
            <Link href="#ecosystem" className="scroll-link"><ArrowDown size={17} aria-hidden="true" /> <span>Continue to the ecosystem</span></Link>
            <span className="hero-origin"><MapPin size={15} aria-hidden="true" /> Puerto Princesa, Palawan</span>
          </div>
        </div>
    </IntroMotion>
  );
}
