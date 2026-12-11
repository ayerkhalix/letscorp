import { ImmersiveHero } from '@/components/immersive-hero';
import { EcosystemOverview } from '@/components/ecosystem-overview';
import { ModuleShowcase } from '@/components/module-showcase';

export default function Home() {
  return (
    <>
      <ImmersiveHero />
      <EcosystemOverview />
      <ModuleShowcase />
    </>
  );
}
