import { ArrowRight } from 'lucide-react';
import { chapters } from '@/lib/platforms';
import { PlatformStory, type PlatformCard } from './platform-story';
import { PlatformIcon } from './identity';
import { ProductDemonstration } from './product-demonstration';

export function ModuleShowcase() {
  const cards: PlatformCard[] = chapters.map(({ slug, name, headline, summary, planned, color, demoAction }) => ({
    slug, name, color,
    content: <>
      <div className="module-copy">
        <p className="chapter-label"><span><PlatformIcon slug={slug} size={19} /></span>Let’s {name}</p>
        <h2 id={`title-${slug}`}>{headline}</h2>
        <p className="chapter-summary">{summary}</p>
        <div className="module-actions">
          <p className="chapter-status">{planned ? 'Planned expansion' : 'In development'}</p>
          <a href={`#demo-${slug}`} className="action action--text">{demoAction} <ArrowRight size={17} aria-hidden="true" /></a>
          {slug === 'chat' && <a href="#founding-membership" className="action action--text golden-chat-link">Enter the Golden Journey <ArrowRight size={17} aria-hidden="true" /></a>}
        </div>
      </div>
      <ProductDemonstration slug={slug} />
    </>,
  }));
  return <PlatformStory cards={cards} />;
}
