import type { ChapterSlug } from '@/lib/platforms';
import { DirectoryDemo } from './directory-demo';
import { ChatDemo } from './chat-demo';
import { CreateDemo, EatDemo, ExploreDemo, SeeDemo, ShareDemo, TagayDemo } from './visual-demos';

const demoComponents = {
  work: DirectoryDemo, chat: ChatDemo, see: SeeDemo, create: CreateDemo,
  explore: ExploreDemo, share: ShareDemo, eat: EatDemo, tagay: TagayDemo,
};

export function ProductDemonstration({ slug }: { slug: ChapterSlug }) {
  const Demo = demoComponents[slug];
  return <div className={`product-stage stage-${slug}`} id={`demo-${slug}`} tabIndex={-1}>
    <Demo />
  </div>;
}
