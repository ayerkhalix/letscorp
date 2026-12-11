import type { PlatformSlug } from './platforms';

const membershipPage = '/membership/';

export const membershipLinks = {
  page: membershipPage,
  navigationLabel: 'Membership',
  joinLabel: 'Become a Founding Member',
  benefitsLabel: 'Explore Membership Benefits',
  previewLabel: 'Preview membership interest',
};

export type MembershipPath = 'business' | 'professional';

export const membershipProgramme: {
  status: 'proposed' | 'confirmed';
  monthlyRate: number;
  memberLimit: number;
  designation: string;
  rateLock: string;
  complimentaryPlacement: string;
  launchArea: string;
  widerAvailability: string;
  eligibility: string;
  registration: Record<MembershipPath, string> | null;
  contactHref: string | null;
} = {
  status: 'proposed',
  monthlyRate: 500,
  memberLimit: 5000,
  designation: 'Founding Gold Member',
  rateLock: 'Founding members can lock in this monthly rate for life, subject to the applicable programme terms.',
  complimentaryPlacement: 'one complimentary Let’s See placement during the first month',
  launchArea: 'Puerto Princesa and Palawan',
  widerAvailability: 'with plans to welcome eligible businesses and professionals throughout the Philippines',
  eligibility: 'Membership is designed for established local businesses, entrepreneurs getting started and independent professionals.',
  registration: null,
  contactHref: null,
};

export const foundingLimit = new Intl.NumberFormat('en-PH').format(membershipProgramme.memberLimit);
export const foundingRate = new Intl.NumberFormat('en-PH', {
  style: 'currency', currency: 'PHP', minimumFractionDigits: 0, maximumFractionDigits: 2,
}).format(membershipProgramme.monthlyRate);
export const programmeName = `Founding ${foundingLimit}`;
export const membershipAvailability = `The programme begins in ${membershipProgramme.launchArea}, ${membershipProgramme.widerAvailability}.`;
export const termsAreProposed = membershipProgramme.status === 'proposed';
export const rateLabel = termsAreProposed ? 'Proposed founding rate' : 'Founding rate';
export const termsNote = 'Final pricing, benefits, eligibility and programme terms are subject to confirmation.';

export const membershipPaths = [
  {
    id: 'business', label: 'Business Membership', nameLabel: 'Business name',
    description: 'For business owners, entrepreneurs, merchants and organizations.',
  },
  {
    id: 'professional', label: 'Professional Membership', nameLabel: 'Professional name',
    description: 'For independent professionals, freelancers and service providers.',
  },
] as const satisfies readonly { id: MembershipPath; label: string; nameLabel: string; description: string }[];

export const memberExamples = [
  'Restaurants and cafés', 'Local retailers and shops', 'Hotels and accommodation providers',
  'Tourism businesses', 'Independent professionals', 'Freelancers', 'Creative businesses',
  'Service providers', 'Home-based businesses', 'Startups and entrepreneurs', 'Small and medium-sized enterprises',
];

const placement = `The ${termsAreProposed ? 'proposed founding' : 'founding'} offer includes ${membershipProgramme.complimentaryPlacement}.`;
const advertisingFee = 'Additional paid advertising placements and campaigns are separate from membership.';
const creativeFee = `Paid creative production is separate from the ${foundingRate} monthly fee unless specific inclusions are approved.`;

export const membershipBenefits: readonly { platform?: PlatformSlug; title: string; description: string; detail?: string }[] = [
  {
    platform: 'work', title: 'Get discovered',
    description: 'Establish a verified business or professional profile. Customers can find your listing, explore your services and see what you offer.',
  },
  {
    platform: 'chat', title: 'Stay connected',
    description: 'Use private member communication to make introductions, discuss business opportunities and collaborate with other members.',
  },
  {
    platform: 'see', title: 'Increase your visibility',
    description: 'Promote your business through advertising placements and campaigns.',
    detail: `${placement} ${advertisingFee}`,
  },
  {
    platform: 'share', title: 'Grow through connections',
    description: 'Recommend businesses, refer new customers, invite other members and find opportunities to collaborate.',
  },
  {
    platform: 'create', title: 'Access creative services',
    description: 'Commission graphic design, branding, social media content, promotional videos, AI-assisted creative production or business advertising.',
    detail: creativeFee,
  },
  {
    title: 'Build an early presence',
    description: 'Become part of the local business community as Let’s Corp develops its platforms, services and opportunities for members.',
  },
];

export const membershipJourney: readonly { label: string; title: string; description: string; platform: PlatformSlug; detail?: string }[] = [
  {
    label: 'Join', title: 'Set up a business profile', platform: 'work',
    description: 'Bay & Bean Coffee joins as a business member and sets up a verified listing with its location, opening hours and menu highlights.',
  },
  {
    label: 'Get Discovered', title: 'Show up in a local search', platform: 'work',
    description: 'A visitor searching for coffee in Puerto Princesa finds the café’s directory profile and checks the menu and opening hours.',
  },
  {
    label: 'Connect', title: 'Meet a potential collaborator', platform: 'chat',
    description: 'The café contacts a local photographer through private member messaging to discuss a shoot for its new menu.',
  },
  {
    label: 'Create', title: 'Commission a café campaign', platform: 'create',
    description: 'The café can commission a menu, a social post or a short promotional video for its new drinks.',
    detail: creativeFee,
  },
  {
    label: 'Promote', title: 'Feature a new menu', platform: 'see',
    description: 'The café could use a founding placement to introduce its new drinks to people exploring local businesses.',
    detail: `${placement} ${advertisingFee}`,
  },
  {
    label: 'Share', title: 'Recommend and refer', platform: 'share',
    description: 'Members can recommend the café, refer a business contact or invite another local owner to join.',
  },
];

export const membershipFaq = [
  { question: `What is ${programmeName}?`, answer: `It’s a limited early-membership opportunity for the first ${foundingLimit} participating businesses and professionals who join Let’s Corp.` },
  { question: `What is a ${membershipProgramme.designation}?`, answer: `It’s the membership designation for a business or professional who joins through the ${programmeName} offer.` },
  { question: 'How much does founding membership cost?', answer: `The ${rateLabel.toLowerCase()} is ${foundingRate} per month. It’s a special rate for early members. Standard membership pricing may differ.` },
  { question: 'What does the lifetime rate lock mean?', answer: membershipProgramme.rateLock },
  { question: 'Who can become a member?', answer: `${membershipProgramme.eligibility} ${termsAreProposed ? 'Final eligibility is subject to confirmation.' : ''}`.trim() },
  { question: 'Is membership available outside Palawan?', answer: `${membershipAvailability} Rollout dates will be shared once confirmed.` },
  { question: 'What benefits are included?', answer: `The ${termsAreProposed ? 'proposed package' : 'package'} covers a verified Let’s Work directory presence, private Let’s Chat features, and referrals and invitations through Let’s Share as these platforms develop. ${placement}` },
  { question: 'Are Let’s Create services included in the membership fee?', answer: creativeFee },
  { question: 'What is the complimentary first-month Let’s See placement?', answer: `${placement} Placement details are subject to the programme terms. ${advertisingFee}` },
  { question: 'How do I apply for membership?', answer: membershipProgramme.registration
    ? 'Choose Business Membership or Professional Membership below to continue to registration.'
    : 'Choose Business Membership or Professional Membership below to try the interest form. The official application process will be shared once confirmed.' },
  { question: `What happens once all ${foundingLimit} founding memberships are filled?`, answer: 'The founding offer ends when it reaches the programme limit. Any future membership options and prices will be announced when confirmed.' },
];
