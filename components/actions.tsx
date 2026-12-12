import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';

export function Action({ href, children, style = 'gold', down = false, native = false }: {
  href: string; children: ReactNode; style?: 'gold' | 'ink' | 'outline' | 'text'; down?: boolean; native?: boolean;
}) {
  const Icon = down ? ArrowDown : ArrowUpRight;
  const className = `action action--${style}`;
  const content = <><span>{children}</span><Icon aria-hidden="true" size={17} strokeWidth={1.8} /></>;
  return native
    ? <a href={href} className={className}>{content}</a>
    : <Link href={href} className={className} prefetch={false}>{content}</Link>;
}
