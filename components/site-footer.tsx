import Link from 'next/link';
import { ArrowUp } from 'lucide-react';
import { chapters } from '@/lib/platforms';
import { Brand } from './identity';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="frame footer-main">
        <div className="footer-identity">
          <Link href="/" aria-label="Let’s Corp home"><Brand /></Link>
          <p>The Membership Club for Local Commerce</p>
          <span>Puerto Princesa, Palawan · Philippines</span>
        </div>
        <nav aria-label="Explore Let’s Corp">
          <Link href="#ecosystem">Ecosystem</Link>
          {chapters.map(({ slug, name }) => <Link href={`#chapter-${slug}`} key={slug}>Let’s {name}</Link>)}
        </nav>
        <Link aria-label="Back to top" className="back-top" href="#page-top"><ArrowUp size={20} aria-hidden="true" /></Link>
      </div>
    </footer>
  );
}
