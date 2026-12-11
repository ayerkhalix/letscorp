import type { ReactNode } from 'react';
import type { ChapterSlug } from '@/lib/platforms';
import { PlatformIcon } from './identity';

export function DemoTitle({ slug, title, marker }: { slug: ChapterSlug; title: string; marker: string }) {
  return (
    <header className="demo-title">
      <span><PlatformIcon slug={slug} size={16} />{title}</span>
      <span className="demo-marker">{marker}</span>
    </header>
  );
}

export function DemoScreen({ className, children }: { className: string; children: ReactNode }) {
  return <div className={`demo-screen ${className}`}>{children}</div>;
}

export function DemoSwitch({ label, options, current, onChange }: {
  label: string; options: readonly string[]; current: number; onChange: (next: number) => void;
}) {
  return (
    <div className="demo-switch" role="group" aria-label={label}>
      {options.map((option, index) => <button type="button" key={option}
        aria-pressed={current === index} onClick={() => onChange(index)}>{option}</button>)}
    </div>
  );
}
