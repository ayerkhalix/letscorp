import type { Metadata } from 'next';
import { GoldenJourney } from '@/components/golden-journey';
import { membershipProgramme, programmeName } from '@/lib/membership';

export const metadata: Metadata = {
  title: programmeName,
  description: `Explore Let’s Corp’s ${programmeName} membership for local businesses and professionals, beginning in ${membershipProgramme.launchArea}.`,
};

export default function MembershipPage() {
  return <GoldenJourney />;
}
