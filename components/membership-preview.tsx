'use client';

import { ArrowUpRight, X } from 'lucide-react';

export function MembershipInterest() {
  return (
    <button type="button" className="action action--gold" aria-haspopup="dialog"
      onClick={() => (document.getElementById('membership-preview') as HTMLDialogElement | null)?.showModal()}>
      <span>Become a Founding Member</span><ArrowUpRight size={17} aria-hidden="true" />
    </button>
  );
}

export function MembershipPreviewDialog() {
  return (
    <dialog id="membership-preview" className="membership-preview" aria-labelledby="membership-preview-title">
      <div>
        <form method="dialog" className="membership-close">
          <button type="submit" aria-label="Close founding membership preview"><X size={22} aria-hidden="true" /></button>
        </form>
        <h2 id="membership-preview-title">Founding membership</h2>
        <p>Let’s Corp’s founding programme begins in Puerto Princesa and Palawan. Membership inquiries are disabled in this preview.</p>
      </div>
    </dialog>
  );
}
