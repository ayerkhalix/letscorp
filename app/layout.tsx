import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@/app/globals.css';
import { AnimatedNavigation, SkipLink } from '@/components/animated-navigation';
import { SiteFooter } from '@/components/site-footer';

const description = 'Let’s Corp is the Membership Club for Local Commerce, starting in Puerto Princesa and Palawan.';
const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
const introBootstrap = `if (location.pathname === '/' && matchMedia('(prefers-reduced-motion: no-preference)').matches) { document.documentElement.setAttribute('data-scroll-motion', ''); if (location.hash && location.hash !== '#page-top' && location.hash !== '#main') document.documentElement.setAttribute('data-intro-navigation', ''); }`;

export const metadata: Metadata = {
  ...(configuredUrl ? { metadataBase: new URL(configuredUrl) } : {}),
  title: { default: 'Let’s Corp · The Membership Club for Local Commerce', template: '%s · Let’s Corp' },
  description,
  openGraph: { type: 'website', locale: 'en_PH', siteName: 'Let’s Corp', description },
  icons: { icon: '/media/lets-corp-mark.webp' },
  ...(configuredUrl ? {} : { robots: { index: false, follow: false } }),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-PH" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: introBootstrap }} /></head>
      <body id="page-top">
        <SkipLink />
        <AnimatedNavigation />
        <main id="main" tabIndex={-1}>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
