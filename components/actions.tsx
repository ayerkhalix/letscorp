import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';

export function Action({ href, children, style = 'gold', down = false }: {
  href: string; children: ReactNode; style?: 'gold' | 'ink' | 'outline' | 'text'; down?: boolean;
}) {
  const Icon = down ? ArrowDown : ArrowUpRight;
  return (
    <Link href={href} className={`action action--${style}`} prefetch={false}>
      <span>{children}</span><Icon aria-hidden="true" size={17} strokeWidth={1.8} />
    </Link>
  );
}
