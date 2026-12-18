---
name: "Let’s Corp"
description: "A dimensional studio opening and clear editorial stages for local commerce."
colors:
  primary: "#f8c52c"
  ochre-ink: "#8b5c05"
  navy: "#061426"
  studio: "#08172c"
  paper: "#f7f6f2"
  ink: "#102137"
  muted-ink: "#4b5c70"
  light-muted: "#b7c5d7"
  focus-blue: "#2876df"
  chapter-rail: "#07182b"
  work-blue: "#2684ff"
  chat-green: "#28b87b"
  see-violet: "#9a6aed"
  create-violet: "#b66bea"
  explore-cyan: "#37bbec"
  share-green: "#32bb88"
  eat-coral: "#ef735d"
  work-chapter: "#081a30"
  chat-chapter: "#112920"
  tagay-gold: "#e0b660"
  demo-screen: "#f9fcff"
  demo-ink: "#12263b"
  directory-field: "#edf3fa"
  directory-selection: "#e5effd"
  chat-send: "#245940"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Manrope Variable, Manrope, Arial, sans-serif"
    fontSize: "6.5rem"
    fontWeight: 750
    lineHeight: 0.976
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Manrope Variable, Manrope, Arial, sans-serif"
    fontSize: "4.45rem"
    fontWeight: 750
    lineHeight: 1.015
    letterSpacing: "-0.04em"
  emphasis:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "1.14em"
    fontWeight: 400
    letterSpacing: "-0.026em"
  body:
    fontFamily: "Manrope Variable, Manrope, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "IBM Plex Mono, Consolas, monospace"
    fontSize: "0.71rem"
    fontWeight: 500
    letterSpacing: "0.055em"
  action:
    fontFamily: "Manrope Variable, Manrope, Arial, sans-serif"
    fontSize: "0.88rem"
    fontWeight: 800
  demo-title:
    fontFamily: "Manrope Variable, Manrope, Arial, sans-serif"
    fontSize: "0.87rem"
    fontWeight: 800
rounded:
  pill: "999px"
  stage: "18px"
  dialog: "14px"
  screen: "13px"
  compact-screen: "8px"
  control: "7px"
  field: "6px"
spacing:
  frame-max: "1730px"
  gutter-min: "22px"
  gutter-max: "102px"
  stacked-demo-max: "680px"
  header-height: "76px"
  chapter-rail-height: "60px"
components:
  action-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.navy}"
    typography: "{typography.action}"
    rounded: "{rounded.pill}"
    padding: "11px 19px"
  action-text:
    typography: "{typography.action}"
    rounded: "0px"
    padding: "11px 0px"
  nav-chapters:
    backgroundColor: "{colors.chapter-rail}"
    textColor: "{colors.paper}"
    height: "{spacing.chapter-rail-height}"
  orbit-control:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "4px 11px 4px 5px"
  directory-search:
    backgroundColor: "{colors.directory-field}"
    textColor: "#162c45"
    rounded: "{rounded.field}"
  directory-result-selected:
    backgroundColor: "{colors.directory-selection}"
    textColor: "{colors.demo-ink}"
    rounded: "{rounded.control}"
    padding: "7px 6px"
  demo-screen:
    backgroundColor: "{colors.demo-screen}"
    textColor: "{colors.demo-ink}"
    rounded: "{rounded.screen}"
  chat-sample-send:
    backgroundColor: "{colors.chat-send}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
---

# Design System for Let’s Corp

## Overview

**Creative North Star**

The Connected Economy

Eight machined couplings form a blue and gold ring beneath a fan of gold spheres. The warm-white ecosystem repeats its orbit as a diagram visitors can use. Eight product cards travel along one track. Each card has its own accent, product interface and interactive example.

**Key Characteristics**

- Open editorial spacing with tightly set display type.
- Blue and gold metal, fine orbital rules and bright product screens.
- Reversible scroll and demos visitors can operate at rest.

## Colors

- **Primary.** Use gold for the membership action, the hero’s italic phrase and small directional cues. Use navy lettering on gold and ochre emphasis on paper.
- **Secondary.** Use each platform’s accent for its icon, selected accents and rail indicator. Work pairs electric blue with deep blue. Chat pairs mint green with a forest background and light green product scenes.
- **Neutral.** Midnight navy anchors the header and footer. Studio navy holds the radial light behind the sculpture. Warm paper, navy ink and muted slate make the ecosystem readable.

## Typography

Set display and interface copy in Manrope. Use Instrument Serif italic for the emphasized phrase in a display heading and IBM Plex Mono for notation and status. The wide hero uses three deliberate lines. Its display type scales with `clamp(3.65rem, 6.04vw, 6.5rem)`. The ecosystem and chapter headings use compact line-height. Chapter summaries use a `38ch` measure. Keep demo markers and time stamps subordinate to the controls.

## Layout

- Align copy, rail and baselines to a shared frame. Use `clamp(22px, 5.25vw, 102px)` gutters, narrowing to 19px at 375px and below.
- Pair the settled hero copy on the left with the sculpture on the right. At 1023px and below, place copy and actions above the sculpture with the baseline below.
- Keep the orbit circular on narrow layouts. Use icon controls on the ring and expose a full list once every node has arrived.
- Structure the stories as one row of overlapping cards. The front card faces the visitor at rest while its neighbors tilt and recede. Keep the typography and viewport aligned as product surfaces change. Stack copy above the product frame inside narrow cards. Reduced motion stacks the cards in their reading order.
- The header changes to a compact disclosure at 960px and below. Keep the site header and story controls stable as modules advance.

## Elevation & Depth

Use a radial pool of studio blue, reflected metal and a soft contact shadow for the Assembly. Keep the ecosystem flat with fine spokes and lift the active control with a small shadow. Each demo has a tinted stage, one or two outlined layers behind it and a bright interface on top. The screen shadow (`0 16px 41px #05121e61`) grounds the movable interface within the stage.

## Shapes

Repeat eight-part radial geometry and circles in the mark, orbit, icon wells and map pins. Use full pills for primary actions and orbital controls. The demo stage and screen have distinct corners (18px and 13px), with smaller field and row corners inside (6px and 7px). Use fine, square-ended rules to align the editorial sections.

## Components

- **Assembly.** Show the cue on navy at first paint. Native scroll reveals the parts, sets the final logo pose, then reveals the heading and navigation. Use live WebGL2 wherever available with motion enabled. Use stills for reduced motion, data saver and renderer fallback.
- **Navigation and actions.** Pair the approved orbital mark with the Let’s Corp wordmark. The chapter rail gives the current chapter an accent underline. Use the gold pill for membership and the underlined arrow for in-page links. Membership shortcuts jump to the relevant chapter. The final membership action carries the selected path into the existing interest preview.
- **Ecosystem.** Reveal each node along an arc with its connector and label. Work through Share link into the story track. Planned entries use outlines, explicit status and a disclosure.
- **Demos.** Share the screen shell and title strip. Keep product controls legible throughout the motion. Synchronize Work’s search results, map pins and profile. Preserve Chat’s reply state per sample thread. Use original layouts for the other six examples.

## The Golden Journey

The homepage’s eight platform stories lead into the Golden Journey. Let’s Chat also provides a direct link to the opening chapter.

- **The Golden Arrival** opens a particle gateway, fits eight metallic fragments into the Founding Gold Member card, and raises the programme’s 5,000 limit behind it.
- **Unlock the Ecosystem** activates the card, releases five selectable platform objects into orbit, and moves those objects into a miniature local business.
- **Your Golden Opportunity** draws the objects back into the card, unfolds the business and professional paths, and aligns the final gateway with the founding offer.

The artwork fills a sticky stage on the homepage and membership page. Scroll position selects a scene, which plays to a finished frame. The chapter links also jump directly to scenes. Selecting a card, tile or storefront flips its artwork into a centered dialog while the stage recedes. Dismissal reverses the flip and returns focus to the original control. The finale leads directly into three full-height chapters. Routes radiate from Palawan, paired banks of questions unfold, and 5,000 points gather above the interest preview. Each chapter is also a direct anchor destination. Reduced motion keeps the artwork, details and form available without the transitions.

## Do's and Don'ts

- **Do** keep the supplied mark and the Assembly’s eight-part silhouette recognizable. [Asset credits](ASSETS.md)
- **Do** pair color with visible labels, shapes or borders to communicate state.
- **Do** keep the blue focus ring on light surfaces and the gold ring on navy hero and header controls. Preserve keyboard access and the full reading order with reduced motion.
