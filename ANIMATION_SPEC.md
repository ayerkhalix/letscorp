# Animation specification

## The Assembly

The pinned navy stage opens with the scroll cue. A glint leads into eight staggered couplings and the central sphere. The couplings orbit and meet as a blue and gold ring. Twenty-one small spheres align into a fan while the main sphere descends below the ring. The camera settles into the pose from the supplied image. The headline, actions and header arrive during the final part of the animation. Native scroll drives the entire sequence in both directions. Fine-pointer movement adds a small, damped tilt.

WebGL is available on supported desktop and touch browsers. The scene draws on demand and pauses offscreen and in inactive tabs. Browsers without WebGL use the same scroll staging with still art. Reduced motion shows the finished still and full hero immediately. The keyboard skip link goes directly to the ecosystem.

## Handoff to the ecosystem

The dark studio gives way to the warm-white ecosystem and its initially empty wheel. The eight platform nodes arc into their slots clockwise from Work to Tagay. Connectors and labels appear with each node. Unrevealed nodes stay out of the tab order. Work through Share link into the stories. Eat and Tagay open disclosures with links to their concepts. The phone keeps the circle and adds a list when the eighth reveal completes.

## Continuous platform story

One track carries eight cards in order from Let’s Work through Let’s Tagay. Each card holds its module’s introduction and interactive example. Desktop scroll pins the stage once and moves the cards left. The adjacent cards tilt and recede in perspective behind the front card, with a small overlap. Reversing the scroll retraces the motion. Each card settles face-on before the next transition. The footer follows Tagay.

Touch uses the same track with native horizontal swiping. Vertical swipes reach the content within the card and the footer. The shared controls support previous, next, arrow keys, Home and End. Module and demo links jump to the corresponding card and focus their destination. Reduced motion and compact desktop windows use a stacked view.

| Platform | Interactive demonstration |
| --- | --- |
| Work | Filter the sample directory and select a business or map pin. |
| Chat | Switch sample conversations and send a local sample reply. |
| See | Switch between sample placement and local feed. |
| Create | Browse sample campaign, menu and video work. |
| Explore | Switch destinations and open a place photograph. |
| Share | Reveal the referral path. |
| Eat | Add sample items to a multi-kitchen order. |
| Tagay | Explore the beverage hub and later clubhouse phase. |

## Timing controls

- [app/experience.css](app/experience.css) sets the physical intro runway with `--intro-runway` and the ecosystem beat with `--orbit-beat`.
- [lib/sequence-timing.ts](lib/sequence-timing.ts) sets the normalized ranges for the Assembly, ecosystem reveals and card transitions. `storyTiming.runwayPerPixel` controls how far a desktop visitor scrolls to traverse the measured track.
- [app/stories.css](app/stories.css) sets card dimensions and overlap. [components/platform-story.tsx](components/platform-story.tsx) maps card perspective to scroll position.
- [lib/platforms.ts](lib/platforms.ts) specifies the content and order of the cards.
