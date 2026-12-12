'use client';

import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { membershipLinks, membershipPaths, type MembershipPath } from '@/lib/membership';

export function MembershipInterestForm({ path, onPathChange }: { path: MembershipPath; onPathChange: (path: MembershipPath) => void }) {
  const selectedPath = membershipPaths.find(({ id }) => id === path) ?? membershipPaths[0];
  const [completedPath, setCompletedPath] = useState<MembershipPath | null>(null);

  return (
    <form className="membership-interest-form" aria-labelledby="interest-preview-title"
      onChange={() => setCompletedPath(null)} onSubmit={(event) => {
        event.preventDefault();
        setCompletedPath(path);
      }}>
      <h3 id="interest-preview-title">Membership interest preview</h3>
      <p>This sample form keeps your details in your browser.</p>
      {/* Keep inputs disabled until the local submit handler is available. */}
      <fieldset disabled ref={(fields) => { if (fields) fields.disabled = false; }}>
        <fieldset className="membership-paths">
          <legend>Choose a membership path</legend>
          <div>
            {membershipPaths.map((path) => (
              <label key={path.id} className="membership-path">
                <input type="radio" name="membership-path" value={path.id} checked={selectedPath.id === path.id}
                  aria-labelledby={`path-label-${path.id}`} aria-describedby={`path-description-${path.id}`}
                  onChange={() => onPathChange(path.id)} />
                <span>
                  <strong id={`path-label-${path.id}`}>{path.label}</strong>
                  <small id={`path-description-${path.id}`}>{path.description}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="membership-form-fields">
          <label>{selectedPath.nameLabel}<input key={selectedPath.id} required autoComplete={selectedPath.id === 'business' ? 'organization' : 'name'} /></label>
          {selectedPath.id === 'business' && <label>Representative name <small>(optional)</small><input autoComplete="name" /></label>}
          <label>City or municipality<input required autoComplete="address-level2" /></label>
          <label>Email address<input required type="email" autoComplete="email" /></label>
          <label>Industry or service <small>(optional)</small><input /></label>
          <label className="membership-form-message">Additional information or questions <small>(optional)</small><textarea rows={3} /></label>
        </div>
        <button type="submit" className="action action--ink">
          {membershipLinks.previewLabel} <ArrowUpRight size={17} aria-hidden="true" />
        </button>
      </fieldset>
      <p className="membership-form-unavailable">Enable JavaScript to use the interest preview.</p>
      <p className="membership-form-status" role="status">
        {completedPath === path && 'Preview complete. Your details stayed in this browser, and no membership was purchased.'}
      </p>
    </form>
  );
}
