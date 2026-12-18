'use client';

import { Check, MapPin, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { foundingLimit, memberExamples, membershipAvailability, membershipFaq, membershipPaths, membershipProgramme, programmeName, type MembershipPath } from '@/lib/membership';
import { motionQuery } from '@/lib/sequence-timing';
import { Action } from './actions';
import { MembershipInterestForm } from './membership-interest-form';
import { MembershipMap } from './membership-map';

function Questions() {
  const [active, setActive] = useState<number | null>(null);
  const split = Math.ceil(membershipFaq.length / 2);
  return (
    <div className="membership-questions">
      {[0, split].map(start => (
        <div className="question-bank" key={start}>
          {membershipFaq.slice(start, start + split).map(({ question, answer }, offset) => {
            const index = start + offset;
            const open = active === index;
            return (
              <div className="membership-question" key={question} data-expanded={open}>
                <h3>
                  <button type="button" aria-expanded={open} aria-controls={`answer-${index}`}
                    onClick={() => setActive(open ? null : index)}>
                    <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                    {question}<Plus size={20} aria-hidden="true" />
                  </button>
                </h3>
                <div className="membership-answer" id={`answer-${index}`} aria-hidden={!open}><div><p>{answer}</p></div></div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function MembershipDetails({ path, onPathChange }: {
  path: MembershipPath; onPathChange: (path: MembershipPath) => void;
}) {
  const { eligibility, registration, contactHref } = membershipProgramme;
  const chapters = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = chapters.current!;
    const preference = matchMedia(motionQuery);
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    let cleanup: (() => void) | undefined;
    let generation = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const request = generation;
      void import('@/lib/membership-motion').then(({ animateChapters }) => {
        if (request === generation) cleanup = animateChapters(container);
      });
    }, { rootMargin: '100% 0px' });
    function stop() {
      generation++;
      observer.disconnect();
      cleanup?.();
      cleanup = undefined;
    }
    function configure() {
      stop();
      if (preference.matches) observer.observe(container);
    }
    configure();
    preference.addEventListener('change', configure);
    return () => {
      stop();
      preference.removeEventListener('change', configure);
    };
  }, []);

  return (
    <div className="membership-chapters" ref={chapters}>
      <section className="membership-audience" id="local-roots" aria-labelledby="audience-title">
        <div className="membership-layout frame">
          <div className="membership-local-copy">
            <p className="membership-eyebrow">Who should join</p>
            <h2 className="display-title" id="audience-title" tabIndex={-1}>Local roots.<br /><em>National ambitions.</em></h2>
            <p className="membership-description">{eligibility}</p>
            <p className="membership-description">{membershipAvailability}</p>
          </div>
          <MembershipMap />
          <ul className="membership-examples">
            {memberExamples.map((example) => <li key={example}><Check size={16} aria-hidden="true" />{example}</li>)}
          </ul>
        </div>
      </section>

      <section className="membership-faq" id="faq" aria-labelledby="faq-title">
        <div className="membership-layout frame">
          <h2 className="display-title" id="faq-title" tabIndex={-1}>Frequently asked <em>questions.</em></h2>
          <Questions />
        </div>
      </section>

      <section className="membership-interest" id="interest" aria-labelledby="interest-title">
        <div className="membership-layout frame">
          <div className="membership-interest-copy">
            <div className="community-art" aria-hidden="true"><span>{foundingLimit}</span></div>
            <p className="membership-eyebrow">{programmeName}</p>
            <h2 className="display-title" id="interest-title" tabIndex={-1}>Register your <em>interest.</em></h2>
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
    </div>
  );
}
