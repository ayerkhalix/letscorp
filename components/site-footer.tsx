'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUp } from 'lucide-react';
import { chapters } from '@/lib/platforms';
import { membershipLinks } from '@/lib/membership';
import { Brand } from './identity';

export function SiteFooter() {
  const homePath = usePathname() === '/' ? '' : '/';

  return (
    <footer className="site-footer" id="site-footer">
      <div className="frame footer-main">
        <div className="footer-identity">
          <Link href="/" aria-label="Let’s Corp home"><Brand /></Link>
          <p>The Membership Club for Local Commerce</p>
          <span>Puerto Princesa, Palawan · Philippines</span>
        </div>
        <nav aria-label="Explore Let’s Corp">
          <a href={`${homePath}#ecosystem`}>Ecosystem</a>
          {chapters.map(({ slug, name }) => <a href={`${homePath}#chapter-${slug}`} key={slug}>Let’s {name}</a>)}
          <Link href={membershipLinks.page}>{membershipLinks.navigationLabel}</Link>
        </nav>
        <Link aria-label="Back to top" className="back-top" href="#page-top"><ArrowUp size={20} aria-hidden="true" /></Link>
      </div>
    </footer>
  );
}
