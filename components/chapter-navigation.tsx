'use client';

import { useEffect, useRef } from 'react';
import { chapters, type ChapterSlug } from '@/lib/platforms';

export function ChapterNavigation({ current }: { current?: ChapterSlug }) {
  const strip = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = strip.current;
    const link = nav?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!nav || !link || nav.scrollWidth <= nav.clientWidth) return;
    const item = link.getBoundingClientRect();
    const bounds = nav.getBoundingClientRect();
    if (item.left < bounds.left || item.right > bounds.right) nav.scrollLeft += item.left - bounds.left - 15;
  }, [current]);

  return (
    <div className="chapter-bar">
      <nav ref={strip} className="chapter-nav frame" aria-label="Jump to a platform">
        {chapters.map(({ slug, name, color }) => (
          <a key={slug} href={`#chapter-${slug}`} aria-current={current === slug ? 'location' : undefined}
            style={{ '--chapter-accent': color } as React.CSSProperties}>
            {name}
          </a>
        ))}
      </nav>
    </div>
  );
}
