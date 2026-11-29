# ARC website design system

ARC’s site shows how training, nutrition and recovery fit together and gives visitors a short path to beta registration.

## Direction

| Direction | Assessment |
|---|---|
| Cinematic athletic editorial | Strong brand opening and clear pacing across widths. Large type and authentic app screens carry the composition with little JavaScript. Selected. |
| Product-first minimalism | Direct app presentation with a fast path to signup. A quieter opening gives the brand statement less room. |
| Performance-focused technology | Suits detailed product education. Denser metrics and controls would compete with the beta decision on small screens. |

## Visual system

| Role | Color |
|---|---|
| Canvas | `#000000` |
| Brand racing green | `#004225` |
| Primary text and primary content CTA | `#FFFFFF` |
| Muted text | `#A6A6A6` |
| Green atmosphere | `#000D07`, `#002E1B` |
| Brand focus and active indicators | `#A5CDB5` |
| Recover only | `#6D001A` with `#35000D` atmosphere |
| Registration feedback | `#C6E9D6` confirmation, `#FFB3A9` validation |

The site and social card use a black, racing green and white palette. Sticky navigation uses the white-on-green action. The hero and signup use black text on white for their primary actions. The oversized official mark uses racing green. The original app screenshots retain their product colors and typography.

The landing page has one continuous background behind the narrative sections. Chapter lighting lives in a separate full-width layer under the device and the copy. On compact screens a scroll-synchronized clip keeps text from showing through the transparent sticky stage. The oversized brand symbol uses the official transparent artwork with a contained mask inside the statement, so its geometry stays intact.

## Motion architecture

The source at `930d325` and the original local export used a persistent handset, layered screens and coordinated transitions driven by GSAP, ScrollTrigger and Lenis. The first Direction A redesign replaced that sequence with isolated tabs. This pass restores the persistent device, timed brand typography and an evolving atmosphere using the latest app screens.

- The hero choreographs the two headline lines and devices. A desktop CSS view timeline moves the composition gently as it leaves the viewport. The CTA is available throughout.
- Desktop keeps the app preview sticky beside five chapters. Mobile places a shorter sticky preview above the copy. Native scrolling crosses chapter boundaries in either direction, and direct chapter links let visitors jump to any screen.
- A scoped IntersectionObserver updates the active chapter at a viewport reading line. ResizeObserver recalculates it when the preview size changes. CSS handles the masked handoff, tilt, and lighting. On either side of Recover, the active light fades to black before the other color enters. The phone and chapter selection remain independent of that lighting transition. The current site uses the original ARC curve artwork and one browser-native scrolling system.
- Next.js links retain router history and campaign attribution for section jumps. Hover, press, menu, form focus, and navigation feedback use short transitions. Beta confirmation follows the existing endpoint?s successful response.
- Reduced motion removes decorative movement and makes screen and lighting changes immediate. Text, links, images and the registration form retain the same structure. All chapter copy is rendered in the initial HTML.

The first motion review prompted a readable hero entrance, desktop selectors above the device, room around the tilted phone on mobile, and a masked replacement for the screenshot crossfade. The browser review also tested menu focus, text enlargement and history restoration. The burgundy pass removed the mobile stage backing and used the shared canvas with clipped chapter copy.

## Product visuals

Home, Live Workout, Train, Eat and You are direction A Penpot board exports. Recover is a screenshot from ARC’s local black-and-red Flutter review because the connected Penpot page has no Recover board. All six are stored as lossless WebP. The official ARC mark is reused in the header, footer and brand statement.

The home and editorial routes render on the server. The mobile navigation, chapter indication and form use client state. The digital trainer remains outside the launch story pending an approved public demo.

## Contact details

Contact, About and the footer reuse one contact component. The public email preserves the supplied spelling, and the Instagram handle includes an icon and opens the supplied profile in a new tab.

## Skills applied

- UI/UX Pro Max informed the story sequence, mobile layout, contrast, touch targets and field-level feedback. Penpot and local app assets supplied the visual palette.
- Emil Kowalski’s design-engineering and animation guidance informed press feedback and reduced motion. Mobile Native and Break UI informed keyboard layouts, touch testing and international name coverage.
- Impeccable supplied two rendered critiques and source and viewport checks.
- Vercel Web Interface Guidelines, React Best Practices and Composition Patterns informed semantic controls, scoped client state and static route rendering.
- Sites supplied guidance for the product narrative and local preview. Supabase and Postgres Best Practices informed privileges, data constraints and the atomic registration function.
