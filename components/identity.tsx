import Image from 'next/image';
import {
  BriefcaseBusiness, Coffee, Compass, Eye, MessageSquare, Palette, Share2, Utensils,
} from 'lucide-react';
import type { PlatformSlug } from '@/lib/platforms';
import { media } from '@/lib/media';

const platformIcons = {
  work: BriefcaseBusiness,
  chat: MessageSquare,
  see: Eye,
  create: Palette,
  explore: Compass,
  share: Share2,
  eat: Utensils,
  tagay: Coffee,
};

export function PlatformIcon({ slug, size = 18 }: { slug: PlatformSlug; size?: number }) {
  const Icon = platformIcons[slug];
  return <Icon aria-hidden="true" size={size} strokeWidth={1.7} />;
}

export function Brand({ image = true }: { image?: boolean }) {
  return (
    <span className="brand">
      {image && <Image src={media.mark} width={31} height={43} alt="" className="brand-mark" />}
      <span>Let’s <strong>Corp</strong></span>
    </span>
  );
}

export function AssemblyMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" fill="none" aria-hidden="true" className={className}>
      {Array.from({ length: 8 }, (_, index) => (
        <path key={index} d="M73 11Q93 10 106 17L97 40Q90 36 78 36L68 25Z"
          transform={`rotate(${index * 45 + 10} 80 80)`} fill="currentColor" />
      ))}
      <circle cx="80" cy="80" r="15" fill="currentColor" />
    </svg>
  );
}
