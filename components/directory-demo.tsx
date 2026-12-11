'use client';

import Image from 'next/image';
import { BadgeCheck, Building2, Coffee, Compass, MapPin, Search, Store } from 'lucide-react';
import { useId, useState } from 'react';
import { media } from '@/lib/media';
import { DemoTitle, DemoScreen } from './demo-primitives';

const businesses = [
  { name: 'Bay & Bean Coffee', kind: 'Coffee shop', district: 'City proper', initials: 'BB', icon: Coffee, color: '#c78b53', x: 35, y: 46 },
  { name: 'Habi Home Studio', kind: 'Shop & retail', district: 'San Pedro', initials: 'HH', icon: Store, color: '#586cbd', x: 65, y: 31 },
  { name: 'Island Field Guides', kind: 'Tours & activities', district: 'Puerto Princesa', initials: 'IF', icon: Compass, color: '#398578', x: 65, y: 64 },
];
const primaryStreets = [
  'M-20 235L65 211L110 153L150 135L190 111L250 93L390 10',
  'M12 -10L51 49L70 100L101 139L141 162L204 190L355 213',
  'M158 -8L149 55L116 90L94 117L26 165L-8 174',
  'M-9 89L43 101L82 101L116 90L159 75L250 46L321 9',
  'M42 -12L82 30L123 51L158 49L216 29L270 -10',
  'M31 251L65 213L101 196L137 165L152 136L156 104L149 56',
  'M173 240L183 214L197 186L208 161L242 129L305 110L362 126',
  'M198 -13L197 24L216 56L246 91L280 160L339 195',
];
const sideStreets = [
  'M3 25L59 30L135 125L159 144L216 171', 'M17 65L98 52L148 55',
  'M24 125L71 113L116 92L155 96L184 128L197 183', 'M20 189L68 161L91 136L150 115L216 115',
  'M16 215L47 190L74 179L110 173L171 202L263 242', 'M54 9L77 42L97 79L128 112L151 134',
  'M268 10L222 64L183 80L156 101L129 146L116 201L107 242', 'M234 28L259 60L288 87L315 91',
  'M246 83L180 90L159 78L139 37L109 3', 'M72 206L75 237', 'M146 233L153 201L177 167L200 147L251 144',
  'M235 172L261 116L255 50L287 29L326 36', 'M298 165L325 150L347 154', 'M272 178L262 215L285 246',
];

export function DirectoryDemo() {
  const id = useId();
  const [query, setQuery] = useState('');
  const [selection, setSelection] = useState(businesses[0].initials);
  const search = query.toLowerCase().trim();
  const results = businesses.filter(({ name, kind, district }) =>
    `${name} ${kind} ${district}`.toLowerCase().includes(search));
  const active = results.find(({ initials }) => initials === selection) ?? results[0];

  return (
    <DemoScreen className="work-screen">
      <DemoTitle slug="work" title="Let’s Work" marker="Sample directory" />
      <div className="work-interface">
        <div className="work-results">
          <h3>Find a local business</h3>
          <label htmlFor={id} className="visually-hidden">Search example businesses</label>
          <div className="directory-search"><Search size={15} aria-hidden="true" />
            <input id={id} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try coffee or tours" />
          </div>
          <p className="result-count" role="status">{results.length} {results.length === 1 ? 'business' : 'businesses'} · Palawan</p>
          <div className="directory-list">
            {results.map(({ name, kind, initials, icon: Icon, color }) => (
              <button key={initials} className="directory-row" type="button" data-selected={active?.initials === initials}
                aria-pressed={active?.initials === initials} onClick={() => setSelection(initials)}>
                <span className="example-avatar" style={{ '--avatar': color } as React.CSSProperties}><Icon size={17} aria-hidden="true" /></span>
                <span><strong>{name}</strong><small>{kind}</small></span>
                <BadgeCheck size={16} className="verified" aria-hidden="true" />
              </button>
            ))}
            {results.length === 0 && <p className="empty-demo">No sample businesses match your search.</p>}
          </div>
        </div>
        <div className="directory-map">
          <svg viewBox="0 0 350 235" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="350" height="235" fill="#eaf0ef" />
            <path d="M350 89L318 106 314 130 284 151 276 179 242 181 219 206 188 210 175 235H350Z" fill="#b8dae9" />
            <path d="M0 0H68L81 36 52 79 0 74ZM192 0H238L218 40 188 56 179 20ZM0 164L54 152 65 175 41 198H0Z" fill="#cddfcb" />
            <path d="M121 111L151 89 179 93 192 118 167 135 137 135Z" fill="#d9e7d4" />
            <g fill="none" stroke="#ffffff" strokeLinejoin="round">
              {sideStreets.map((line) => <path key={line} d={line} strokeWidth="2.6" />)}
              {primaryStreets.map((line) => <path key={line} d={line} strokeWidth="4.7" />)}
            </g>
          </svg>
          <span className="map-caption"><MapPin size={12} aria-hidden="true" /> Puerto Princesa</span>
          {results.map(({ name, initials, x, y }) => <button type="button" key={initials} className="directory-pin"
            style={{ left: `${x}%`, top: `${y}%` }} data-selected={active?.initials === initials}
            aria-pressed={active?.initials === initials}
            onClick={() => setSelection(initials)}
            aria-label={`Locate ${name}`}><MapPin size={16} aria-hidden="true" /></button>)}
          {active && <div className="directory-profile" aria-live="polite">
            {active.initials === 'BB' ? <Image src={media.campaign} width={44} height={44} alt="" /> : <Building2 size={21} aria-hidden="true" />}
            <span><strong>{active.name}</strong><small>{active.district} · Verified profile example</small></span>
          </div>}
        </div>
      </div>
    </DemoScreen>
  );
}
