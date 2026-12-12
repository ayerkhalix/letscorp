import { media } from './media';
import { membershipJourney } from './membership';

export const goldenBeats = [
  'gateway', 'assembly', 'monument',
  'activation', 'orbit', 'business',
  'convergence', 'paths', 'finale',
] as const;

export type GoldenBeat = typeof goldenBeats[number];

export const goldenPanelHeadings = {
  founding: 'founding-title',
  benefits: 'benefits-title',
  business: 'journey-title',
  opportunity: 'opportunity-title',
  paths: 'membership-paths-title',
  'local-roots': 'audience-title',
  faq: 'faq-title',
  interest: 'interest-title',
} as const;

export type GoldenPanel = keyof typeof goldenPanelHeadings;

export const goldenScenes = [
  { id: 'founding-membership', label: 'Founding 5,000', beat: 'monument', panel: 'founding', action: 'View founding offer' },
  { id: 'benefits', label: 'Benefits', beat: 'orbit', panel: 'benefits', action: 'View membership benefits' },
  { id: 'business', label: 'Business story', beat: 'business', panel: 'business', action: 'View business story' },
  { id: 'opportunity', label: 'Become a Member', beat: 'convergence', panel: 'opportunity', action: 'View the opportunity' },
  { id: 'membership-paths', label: 'Membership paths', beat: 'paths', panel: null, action: null },
  { id: 'founding-offer', label: 'Founding offer', beat: 'finale', panel: 'founding', action: null },
] as const satisfies readonly { id: string; label: string; beat: GoldenBeat; panel: GoldenPanel | null; action: string | null }[];

export type GoldenScene = typeof goldenScenes[number];

export const membershipDetailsLinks = [
  { id: 'local-roots', label: 'Local roots' },
  { id: 'faq', label: 'FAQ' },
  { id: 'interest', label: 'Register your interest' },
] as const;

export const goldenObjects = [
  { id: 'work', name: 'Let’s Work', orbit: [-198, -113], town: [-230, -65], turn: -13 },
  { id: 'chat', name: 'Let’s Chat', orbit: [186, -126], town: [239, -127], turn: 15 },
  { id: 'see', name: 'Let’s See', orbit: [244, 29], town: [245, 66], turn: 18 },
  { id: 'share', name: 'Let’s Share', orbit: [27, 155], town: [62, 194], turn: 2 },
  { id: 'create', name: 'Let’s Create', orbit: [-230, 97], town: [-216, 140], turn: -12 },
] as const;

export type GoldenBenefit = typeof goldenObjects[number]['id'];

export const goldenScenarios = [
  {
    label: 'Café', name: 'Bay & Bean Coffee', sign: 'Bay & Bean', listing: 'Coffee shop',
    campaign: 'The slow afternoon', palette: '#eab667', image: media.campaignWide,
    steps: membershipJourney,
  },
  {
    label: 'Retail shop', name: 'Isla Goods', sign: 'Isla Goods', listing: 'Local retailer',
    campaign: 'Made close to home', palette: '#75c5b2', image: media.vietville,
    steps: [
      { ...membershipJourney[0], description: 'Isla Goods sets up a directory listing for its shop and locally made homewares.' },
      { ...membershipJourney[1], description: 'A shopper finds the listing and checks which products the shop carries before visiting.' },
      { ...membershipJourney[2], description: 'The owner uses private member messaging to discuss a collaboration with a local maker.' },
      { ...membershipJourney[3], title: 'Commission a product shoot', description: 'The shop can commission photographs and a short video introducing its collection.' },
      { ...membershipJourney[4], title: 'Introduce a collection', description: 'A founding placement could introduce the collection to people browsing local businesses.' },
      { ...membershipJourney[5], description: 'Members can share the shop with a friend or introduce the owner to another maker.' },
    ],
  },
  {
    label: 'Tourism business', name: 'Coast & Canopy Tours', sign: 'Coast & Canopy', listing: 'Tour operator',
    campaign: 'Meet the coast', palette: '#81b7e9', image: media.lagoon,
    steps: [
      { ...membershipJourney[0], description: 'Coast & Canopy lists its guided coastal trips, departure points and contact details.' },
      { ...membershipJourney[1], description: 'A visitor discovers the operator while comparing local trips and checks where each tour starts.' },
      { ...membershipJourney[2], description: 'The operator uses private member messaging to plan a joint itinerary with a local guide.' },
      { ...membershipJourney[3], title: 'Commission a destination film', description: 'The operator can commission a short film to show what a day on the coast looks like.' },
      { ...membershipJourney[4], title: 'Feature a guided trip', description: 'A founding placement could highlight the trip for people planning a Palawan visit.' },
      { ...membershipJourney[5], description: 'Members can recommend the operator or refer a visitor looking for a guided trip.' },
    ],
  },
] as const;

export type GoldenScenario = typeof goldenScenarios[number];
