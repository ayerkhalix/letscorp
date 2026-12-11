export const platforms = [
  { slug: 'work', name: 'Work', category: 'Verified business directory', color: '#2684ff', planned: false },
  { slug: 'chat', name: 'Chat', category: 'Private business communication', color: '#28b87b', planned: false },
  { slug: 'see', name: 'See', category: 'Promotion and visibility', color: '#9a6aed', planned: false },
  { slug: 'create', name: 'Create', category: 'Advertising and content studio', color: '#b66bea', planned: false },
  { slug: 'explore', name: 'Explore', category: 'Tourism discovery and promotion', color: '#37bbec', planned: false },
  { slug: 'share', name: 'Share', category: 'Referrals and member invitations', color: '#32bb88', planned: false },
  { slug: 'eat', name: 'Eat', category: 'Multi-restaurant ordering', color: '#ef735d', planned: true },
  { slug: 'tagay', name: 'Tagay', category: 'Beverage hub and future clubhouse', color: '#f8c52c', planned: true },
] as const;

export type PlatformSlug = (typeof platforms)[number]['slug'];

type ChapterContent = {
  headline: string;
  summary: string;
  demoAction: string;
};

const content: Record<PlatformSlug, ChapterContent> = {
  work: {
    headline: 'Be discovered. Build connections.',
    summary: 'Help customers and other businesses find you through searchable profiles, categories and map discovery.',
    demoAction: 'Try the directory',
  },
  chat: {
    headline: 'Better business begins with a conversation.',
    summary: 'A private space for verified members to make introductions, discuss opportunities and follow up.',
    demoAction: 'Try a conversation',
  },
  see: {
    headline: 'Get noticed close to home.',
    summary: 'Give local offers, openings and business stories a place to be discovered.',
    demoAction: 'Preview a placement',
  },
  create: {
    headline: 'Bring a local idea to life.',
    summary: 'Creative production for campaigns, menus, photography and short-form video.',
    demoAction: 'Explore the studio',
  },
  explore: {
    headline: 'Discover more. Support local.',
    summary: 'Find the places, experiences and local businesses that make Palawan worth exploring.',
    demoAction: 'Explore Palawan',
  },
  share: {
    headline: 'Open a door for someone.',
    summary: 'Share a business, make an introduction or invite a local owner into the community.',
    demoAction: 'Trace a referral',
  },
  eat: {
    headline: 'More choices. One cart.',
    summary: 'A planned way to combine dishes from different local restaurants into one order and delivery.',
    demoAction: 'Build a sample cart',
  },
  tagay: {
    headline: 'A place to connect.',
    summary: 'A planned beverage hub, with a future clubhouse for members to meet, learn and do business.',
    demoAction: 'Explore both phases',
  },
};

export const chapters = platforms.map((platform) => ({ ...platform, ...content[platform.slug] }));
export type ChapterSlug = PlatformSlug;
