import { Check, MapPin, Plus } from 'lucide-react';
import { memberExamples, membershipAvailability, membershipFaq, membershipPaths, membershipProgramme, programmeName, type MembershipPath } from '@/lib/membership';
import { Action } from './actions';
import { MembershipInterestForm } from './membership-interest-form';

export function MembershipDetails({ path, onPathChange }: { path: MembershipPath; onPathChange: (path: MembershipPath) => void }) {
  const { eligibility, registration, contactHref } = membershipProgramme;

  return (
    <>
      <section className="membership-section membership-audience" id="local-roots" tabIndex={-1} aria-labelledby="audience-title">
        <div className="frame membership-editorial">
          <div>
            <p className="membership-eyebrow">Who should join</p>
            <h2 className="display-title" id="audience-title">
              Local roots.<br /><em>National ambitions.</em>
            </h2>
            <p className="membership-description">{eligibility}</p>
            <p className="membership-description">{membershipAvailability}</p>
          </div>
          <ul className="membership-examples">
            {memberExamples.map((example) => <li key={example}><Check size={16} aria-hidden="true" />{example}</li>)}
          </ul>
        </div>
      </section>

      <section className="membership-section membership-faq" id="faq" tabIndex={-1} aria-labelledby="faq-title">
        <div className="frame membership-editorial">
          <h2 className="display-title" id="faq-title">Frequently asked <em>questions.</em></h2>
          <div className="membership-questions">
            {membershipFaq.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}<Plus size={19} aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="membership-section membership-interest" id="interest" tabIndex={-1} aria-labelledby="interest-title">
        <div className="frame membership-editorial">
          <div className="membership-interest-copy">
            <p className="membership-eyebrow">{programmeName}</p>
            <h2 className="display-title" id="interest-title">Register your <em>interest.</em></h2>
            <p className="membership-description">{registration
              ? 'Choose the membership path that fits your work and continue to registration.'
              : 'Choose a business or professional path and try the interest form. The official application process will be shared once confirmed.'}</p>
            <div className="membership-inquiries">
              <h3>Membership inquiries</h3>
              <p><MapPin size={16} aria-hidden="true" />Puerto Princesa, Palawan</p>
              {contactHref ? <Action href={contactHref} style="text">Contact Let’s Corp</Action>
                : <p>The live membership inquiry channel is pending confirmation.</p>}
            </div>
          </div>
          {registration ? (
            <div className="membership-registration">
              {membershipPaths.map(({ id, label, description }) => (
                <div key={id}>
                  <h3>{label}</h3>
                  <p>{description}</p>
                  <Action href={registration[id]} style="ink">Continue to {label}</Action>
                </div>
              ))}
            </div>
          ) : <MembershipInterestForm path={path} onPathChange={onPathChange} />}
        </div>
      </section>
    </>
  );
}
