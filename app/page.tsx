import { ImmersiveHero } from '@/components/immersive-hero';
import { EcosystemOverview } from '@/components/ecosystem-overview';
import { ModuleShowcase } from '@/components/module-showcase';
import { GoldenJourney } from '@/components/golden-journey';

export default function Home() {
  return (
    <>
      <ImmersiveHero />
      <EcosystemOverview />
      <ModuleShowcase />
      <GoldenJourney home />
    </>
  );
}
