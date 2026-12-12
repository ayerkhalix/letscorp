'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { chapters } from '@/lib/platforms';
import { membershipLinks } from '@/lib/membership';
import { AssemblyMark, Brand, PlatformIcon } from './identity';
import { Action } from './actions';

export function SkipLink() {
  const home = usePathname() === '/';
  return <a href={home ? '#ecosystem' : '#main'} className="skip-link">{home ? 'Skip to ecosystem' : 'Skip to content'}</a>;
}

export function AnimatedNavigation() {
  const pathname = usePathname();
  const homePath = pathname === '/' ? '' : '/';
  const membershipCurrent = pathname.replace(/\/?$/, '/') === membershipLinks.page ? 'page' : undefined;
  const [panel, setPanel] = useState<'ecosystem' | 'mobile' | null>(null);
  const header = useRef<HTMLElement>(null);
  const ecosystemButton = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function dismiss(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setPanel(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || panel === null) return;
      (panel === 'mobile' ? menuButton : ecosystemButton).current?.focus();
      setPanel(null);
    }
    const desktop = window.matchMedia('(min-width: 961px)');
    const resize = () => setPanel(null);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    desktop.addEventListener('change', resize);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
      desktop.removeEventListener('change', resize);
    };
  }, [panel]);

  const close = () => setPanel(null);

  return (
    <header ref={header} className="site-header" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) close();
    }}>
      <div className="header-inner frame">
        <Link href="/" aria-label="Let’s Corp home" onClick={close} className="home-link"><Brand /></Link>
        <nav aria-label="Main navigation" className="desktop-navigation">
          <button ref={ecosystemButton} type="button" aria-expanded={panel === 'ecosystem'} aria-controls="ecosystem-menu"
            onClick={() => setPanel(panel === 'ecosystem' ? null : 'ecosystem')}>
            Ecosystem <ChevronDown aria-hidden="true" size={14} />
          </button>
          {chapters.slice(0, 2).map(({ slug, name }) => (
            <a href={`${homePath}#chapter-${slug}`} key={slug} onClick={close}>Let’s {name}</a>
          ))}
          <Link href={membershipLinks.page} aria-current={membershipCurrent} onClick={close}>{membershipLinks.navigationLabel}</Link>
        </nav>
        <div className="header-join" onClick={close}><Action href="#opportunity" native>{membershipLinks.joinLabel}</Action></div>
        <button ref={menuButton} type="button" className="menu-toggle" aria-expanded={panel === 'mobile'} aria-controls="mobile-menu"
          onClick={() => setPanel(panel === 'mobile' ? null : 'mobile')}>
          {panel === 'mobile' ? <X aria-hidden="true" size={20} /> : <Menu aria-hidden="true" size={20} />}
          <span>{panel === 'mobile' ? 'Close' : 'Menu'}</span>
        </button>
      </div>
      <div className="mega-menu" id="ecosystem-menu" hidden={panel !== 'ecosystem'}>
        <div className="mega-inner frame">
          <div className="mega-intro">
            <AssemblyMark />
            <p>One membership.<br />Eight connected platforms.</p>
            <a href={`${homePath}#ecosystem`} onClick={close}>Explore the ecosystem <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
          <div className="mega-platforms">
            {chapters.map((platform) => (
              <a href={`${homePath}#chapter-${platform.slug}`} key={platform.slug} onClick={close}>
                <span className="menu-platform-icon" style={{ color: platform.color }}><PlatformIcon slug={platform.slug} /></span>
                <span><strong>Let’s {platform.name}</strong><small>{platform.category}</small></span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <nav className="mobile-navigation" aria-label="Mobile navigation" id="mobile-menu" hidden={panel !== 'mobile'}>
        <div className="frame">
          <a href={`${homePath}#ecosystem`} onClick={close}>Our Ecosystem <ArrowUpRight size={19} aria-hidden="true" /></a>
          <Link href={membershipLinks.page} aria-current={membershipCurrent} onClick={close}>{membershipLinks.navigationLabel} <ArrowUpRight size={19} aria-hidden="true" /></Link>
          {chapters.map(({ slug, name }) => <a href={`${homePath}#chapter-${slug}`} key={slug} onClick={close}>Let’s {name}<ArrowUpRight size={19} aria-hidden="true" /></a>)}
          <div className="mobile-join" onClick={close}><Action href="#opportunity" native>{membershipLinks.joinLabel}</Action></div>
        </div>
      </nav>
    </header>
  );
}
