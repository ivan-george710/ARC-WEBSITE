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
- A scoped IntersectionObserver updates the active chapter at a viewport reading line. ResizeObserver recalculates it when the preview size changes. CSS handles the masked handoff, tilt, and lighting. On either side of Recover, the active light fades to black before the other color enters. On entry, the Recover screen and heading begin their transitions as the burgundy light comes up. The handset stays anchored. The current site uses the original ARC curve artwork and one browser-native scrolling system.
- Next.js links retain router history and campaign attribution for section jumps. Hover, press, menu, form focus, and navigation feedback use short transitions. Beta confirmation follows the existing endpoint?s successful response.
- Reduced motion removes decorative movement and makes screen and lighting changes immediate. Text, links, images and the registration form retain the same structure. All chapter copy is rendered in the initial HTML.

The first motion review prompted a readable hero entrance, desktop selectors above the device, room around the tilted phone on mobile, and a masked replacement for the screenshot crossfade. The browser review also tested menu focus, text enlargement and history restoration. The burgundy pass removed the mobile stage backing and used the shared canvas with clipped chapter copy.

## Product visuals

Home, Live Workout, Train, Eat and You were re-exported through Penpot MCP after the Direction A green migration. The five original 390 × 844 boards are served as pixel-exact 780 × 1688 lossless WebP images. The hero uses Home and Live Workout, the sticky phone uses Home, Train, Eat, Recover and You, and the social card uses Home. The official ARC mark is reused in the header, footer and brand statement.

| Penpot page | Boards inspected |
|---|---|
| Page 1 | A · Home, A · Live Workout, A · Train, A · Eat, A · You |
| Page 1 | Train Rest Day, Resume Workout, Upcoming Workout, No Active Plan, Upper Body preview and Full Body preview |
| Page 1 | Eat Confirm Portion and No accepted target, You Edit Profile and Initials fallback |
| ARC Components | Next Exercise, Workout CTA, Home bottom navigation, Completed, Current and Upcoming set rows |

The Direction A boards use black, `#111111` surfaces, `#272727` lines, `#F5F4F1` text, `#004225` actions and `#79B99B` selection accents. They use Barlow Condensed for large editorial titles, Space Grotesk for controls, and IBM Plex Mono for compact metrics and dates. The main boards use 24 px horizontal gutters and drawn path icons. The exports preserve their fills, typography, icons and layout.

The initial app UI pass used the local Flutter capture for Recover, before the Penpot file included a Recover board. The current preview comes from the new Penpot Overview board and illustrates the discomfort questionnaire and report history.

The home and editorial routes render on the server. The mobile navigation, chapter indication and form use client state. The digital trainer remains outside the launch story pending an approved public demo.

The local Edge review covered 360, 390, 430, 768, 1024, 1440 and 1920 px. Frame samples captured the light and phone handoff in both directions. The screenshots, recordings, source board exports and Lighthouse reports are in `qa/latest-ui`. Lighthouse scored performance at 100 on desktop and 95 on mobile, and accessibility at 100 on both. The beta browser check used the site’s registration route with a local RPC fixture.

## Contact details

Contact, About and the footer reuse one contact component. The public email preserves the supplied spelling, and the Instagram handle includes an icon and opens the supplied profile in a new tab.

## Kinetic typography and navigation

The browser comparison used the archived original associated with commit `930d325` and the green site immediately before this pass. The original `Experience.tsx` used 850 ms reveals and GSAP `power4.out`. Its product presentation staggered lines by 60 ms. The current hero carries that timing into the line masks, uses the original ARC path for a one-time draw, and leaves the beta action visible throughout. The statement, product headlines and beta invitation respond to viewport entry. Recover starts its slower heading reveal with the burgundy light and screen handoff. The About entrance moves its headline only.

Native scrolling remains in control. In-page links save the departing scroll position before committing the new fragment and starting a native smooth scroll. Back restores the saved position even when the departing URL still named a section the visitor had scrolled away from. Reselecting a fragment scrolls again using the existing history entry. Next handles cross-route links and the header’s section indicator follows the reading line. A single indicator moves between the phone’s chapter links. The mobile menu uses a reversible mask with immediate keyboard access. A successful beta submission draws a short checkmark while the existing confirmation receives focus.

Penpot now includes Recover Overview, Report, Next Step, Follow-up, and an overview with a saved draft. The site uses the Overview design. Penpot's bitmap and SVG exports timed out, so the preview was rendered from MCP-generated board markup, the board fonts, and the local official logo. The other green screens retain their verified Direction A exports.

The motion review used Emil Kowalski’s Animate and Review Animations guidance for easing and interruption, Impeccable for rendered hierarchy and refinement, UI/UX Pro Max for mobile motion and sticky navigation, and Vercel’s React and interface guidance for semantic state and bounded browser work. Review recordings are in `qa/kinetic/recordings`.

The final Edge build passed browser checks from 360px to 1920px, including exact Back restoration, form validation and reduced motion. Local Lighthouse scored desktop and mobile performance at 100 and 95 respectively, with accessibility at 100 and zero cumulative layout shift on both. Recordings use a local signup fixture.

## Skills applied

- UI/UX Pro Max informed the story sequence, mobile layout, contrast, touch targets and field-level feedback. Penpot and local app assets supplied the visual palette.
- Emil Kowalski’s design-engineering and animation guidance informed press feedback and reduced motion. Mobile Native and Break UI informed keyboard layouts, touch testing and international name coverage.
- Impeccable supplied two rendered critiques and source and viewport checks.
- Vercel Web Interface Guidelines, React Best Practices and Composition Patterns informed semantic controls, scoped client state and static route rendering.
- Sites supplied guidance for the product narrative and local preview. Supabase and Postgres Best Practices informed privileges, data constraints and the atomic registration function.
