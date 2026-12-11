'use client';

import Image from 'next/image';
import { ArrowDownRight, ArrowUpRight, Check, Coffee, Expand, MapPin, Minus, Plus, Send, Store, Users, Utensils, X } from 'lucide-react';
import { useState } from 'react';
import { media } from '@/lib/media';
import { DemoScreen, DemoSwitch, DemoTitle } from './demo-primitives';

const artSizes = '(max-width: 800px) 84vw, 54vw';

function CampaignArt({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? 'promo-art promo-art-compact' : 'promo-art'}>
      <Image src={media.campaignWide} alt="" fill sizes={artSizes} />
      <div>
        <span>Bay &amp; Bean Coffee</span>
        <strong>The slow<br /><em>afternoon.</em></strong>
        <small>Weekend brew special</small>
      </div>
    </div>
  );
}

export function SeeDemo() {
  const [index, setIndex] = useState(0);
  return <DemoScreen className="visual-screen">
    <DemoTitle slug="see" title="Let’s See" marker="Example campaign" />
    <DemoSwitch label="Placement type" options={['Featured placement', 'Local feed']} current={index} onChange={setIndex} />
    {index === 0 ? <CampaignArt /> : <div className="see-feed">
      <CampaignArt compact />
      <div className="see-feed-list">
        <h4>Around Palawan</h4>
        <p><Image src={media.lagoon} width={86} height={63} alt="" /><span><b>A day on the water</b><small>Sample local story</small></span></p>
        <p><Image src={media.campaign} width={86} height={63} alt="" /><span><b>The slow afternoon</b><small>Example promotion</small></span></p>
      </div>
    </div>}
  </DemoScreen>;
}

const studioFormats = ['Campaign', 'Menu', 'Reel'];
export function CreateDemo() {
  const [index, setIndex] = useState(0);
  return <DemoScreen className="visual-screen studio-demo">
    <DemoTitle slug="create" title="Let’s Create" marker="Sample studio work" />
    <div className="studio-artboard">
      {index === 0 && <CampaignArt />}
      {index === 1 && <div className="studio-menu">
        <div><p>Bay &amp; Bean</p><h4>Afternoon<br /><em>menu.</em></h4>
          <ul><li>Iced house coffee</li><li>Cold brew tonic</li><li>Vanilla oat latte</li></ul>
        </div>
        <Image src={media.campaignWide} width={600} height={400} alt="Coffee over ice in a ribbed glass" sizes={artSizes} />
      </div>}
      {index === 2 && <video className="studio-reel" controls muted playsInline preload="metadata"
        poster={media.campaignWide} src={media.reel} aria-label="Silent example coffee campaign reel" />}
    </div>
    <DemoSwitch label="Creative format" options={studioFormats} current={index} onChange={setIndex} />
  </DemoScreen>;
}

const places = [
  { name: 'Big Lagoon', place: 'El Nido, Palawan', type: 'Nature and island experiences',
    src: media.lagoon, alt: 'Turquoise water and a forested shoreline at Big Lagoon in El Nido',
    credit: 'Fabio Achilli', url: 'https://commons.wikimedia.org/wiki/File:Big_Lagoon,_El_Nido,_Philippines_(36913595016).jpg', license: 'CC BY 2.0' },
  { name: 'Viet Ville', place: 'Puerto Princesa, Palawan', type: 'Local food and culture',
    src: media.vietville, alt: 'The Viet Ville restaurant in Puerto Princesa',
    credit: 'Herbertkikoy', url: 'https://commons.wikimedia.org/wiki/File:VietVille_Restaurant.jpg', license: 'CC BY-SA 4.0' },
];

export function ExploreDemo() {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const place = places[index];
  return <DemoScreen className="visual-screen">
    <DemoTitle slug="explore" title="Let’s Explore" marker="Destination preview" />
    <figure className="destination-picture" data-expanded={expanded}>
      <Image src={place.src} alt={place.alt} fill sizes={artSizes} />
      <figcaption>
        <span><small><MapPin size={14} aria-hidden="true" /> {place.place}</small><strong>{place.name}</strong><span>{place.type}</span></span>
        <button type="button" aria-label={expanded ? 'Restore destination photograph' : 'Expand destination photograph'}
          aria-pressed={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? <X size={19} aria-hidden="true" /> : <Expand size={19} aria-hidden="true" />}</button>
      </figcaption>
    </figure>
    <DemoSwitch label="Destinations" options={['El Nido', 'Puerto Princesa']} current={index}
      onChange={(placeIndex) => { setIndex(placeIndex); setExpanded(false); }} />
    <p className="photo-credit">Photo by <a href={place.url}>{place.credit}, {place.license}</a></p>
  </DemoScreen>;
}

export function ShareDemo() {
  const [visible, setVisible] = useState(false);
  return <DemoScreen className="visual-screen">
    <DemoTitle slug="share" title="Let’s Share" marker="Example referrals" />
    <div className="referral-map" data-revealed={visible}>
      <svg viewBox="0 0 600 270" preserveAspectRatio="none" aria-hidden="true">
        <path d="M140 135H262Q300 135 328 108L391 68H480M140 135H262Q300 135 328 162L391 205H480" pathLength="1" />
        <circle cx="290" cy="135" r="5" />
      </svg>
      <div className="referral-node referral-from"><i><Users size={22} aria-hidden="true" /></i><b>Your business</b><small>Member profile</small></div>
      <div className="referral-node referral-to"><i><Store size={22} aria-hidden="true" /></i><b>Habi Home</b><small>Referral</small></div>
      <div className="referral-node referral-next"><i><Send size={22} aria-hidden="true" /></i><b>New contact</b><small>Invitation</small></div>
    </div>
    <div className="referral-action">
      <button type="button" aria-pressed={visible} onClick={() => setVisible(!visible)}>
        {visible ? 'Reset the example' : 'Show the referral path'} <ArrowUpRight size={16} aria-hidden="true" />
      </button>
      <p role="status">{visible ? 'One business referral and one invitation.' : 'Start with your business.'}</p>
    </div>
  </DemoScreen>;
}

const dishes = [
  { kitchen: 'Harbour Kitchen', dish: 'Calamansi chicken bowl', icon: Utensils },
  { kitchen: 'Isla Pantry', dish: 'Iced pandan latte', icon: Coffee },
];

export function EatDemo() {
  const [cart, setCart] = useState<number[]>([0]);
  return <DemoScreen className="visual-screen">
    <DemoTitle slug="eat" title="The Long Menu" marker="Planned concept" />
    <div className="eat-flow">
      <div className="eat-catalog">
        {dishes.map(({ kitchen, dish, icon: Icon }, index) => {
          const added = cart.includes(index);
          return <div className="dish" key={dish}>
            <span className="dish-icon"><Icon size={22} aria-hidden="true" /></span>
            <span><small>{kitchen}</small><b>{dish}</b></span>
            <button type="button" aria-label={`${added ? 'Remove' : 'Add'} ${dish}`}
              aria-pressed={added} onClick={() => setCart((current) => current.includes(index)
                ? current.filter((item) => item !== index) : [...current, index])}>
              {added ? <Minus size={17} aria-hidden="true" /> : <Plus size={17} aria-hidden="true" />}
            </button>
          </div>;
        })}
      </div>
      <div className="eat-cart">
        <h4>One cart</h4>
        <p role="status">{cart.length} {cart.length === 1 ? 'kitchen' : 'kitchens'}</p>
        <ul>{dishes.filter((_, index) => cart.includes(index)).map(({ dish }) => <li key={dish}><Check size={14} aria-hidden="true" />{dish}</li>)}</ul>
      </div>
    </div>
  </DemoScreen>;
}

const phases = [
  { title: 'Beverage hub', description: 'A proposed hub for beverage retail and online orders.' },
  { title: 'Member clubhouse', description: 'A future place for members to meet, host and learn.' },
];
export function TagayDemo() {
  const [index, setIndex] = useState(1);
  return <DemoScreen className="visual-screen">
    <DemoTitle slug="tagay" title="Let’s Tagay" marker="Illustrated concept" />
    <div className="tagay-scene" data-phase={index}>
      <Image fill src={media.clubhouse} alt="Illustrated concept of a timber clubhouse with woven lamps and a long meeting table" sizes={artSizes} />
      <div className="tagay-caption">
        <small>{index === 0 ? 'Proposed first phase' : 'Future phase'}</small>
        <h4>{phases[index].title}</h4>
        <p>{phases[index].description}</p>
      </div>
      <ArrowDownRight className="tagay-direction" aria-hidden="true" size={22} />
    </div>
    <DemoSwitch label="Planned phases" options={phases.map(({ title }) => title)} current={index} onChange={setIndex} />
  </DemoScreen>;
}
