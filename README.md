# ARC — Built on Change

ARC’s Next.js website introduces the fitness app and takes early-access registrations. See [the design system](./DESIGN.md) for visual decisions and product-screen provenance. [The earlier-site handoff](./ARC_WEBSITE_HANDOFF.md) documents the archived walkthrough.

## Run locally

```sh
npm ci
npm run dev
```

Open [the local site](http://localhost:3000). If script execution blocks npm in Windows PowerShell, use `npm.cmd`.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

Production needs a Next.js server or a host that supports Next.js route handlers. Run `npm start` after building on a self-hosted server. The HTML routes are prerendered and `POST /api/beta` runs on demand.

## Configure beta registration

1. Use a staging Supabase project or branch for preview. Apply the [beta migration](./supabase/migrations/20261129145932_beta_registration.sql) there and verify the flow. Promote the reviewed migration through ARC’s production database workflow.
2. Copy [.env.example](./.env.example) to `.env.local` for local development or set the variables in the host. Set the Supabase project URL, its server-only secret API key, and a stable random rate-limit secret of at least 32 characters. Share that rate-limit secret across instances of the same deployment.
3. Update the website’s official contact details in [contact.ts](./lib/constants/contact.ts) if they change. Review the beta privacy policy against ARC’s actual retention and contact policies before publishing.
4. Vercel deployments use its forwarded client IP header. On another host, use `ARC_BETA_TRUSTED_IP_HEADER` only if your reverse proxy overwrites the named header and the origin server is private. Otherwise the endpoint uses a shared rate-limit bucket. Set `ARC_BETA_ORIGIN` if your proxy rewrites the external origin.

The endpoint validates consent and input, normalises email, rejects cross-site browser posts and uses a honeypot. One Supabase RPC enforces rate limits and inserts the signup in a database transaction. It returns the same confirmation for repeat email addresses. The database stores a keyed rate-limit identifier for the current ten-minute window and prunes prior windows on the next request. Schedule deletion of expired rows in Supabase if ARC needs time-bounded deletion during periods without traffic.

## Manage the beta list

Use the Supabase Dashboard with authorised ARC project access. Open **Table Editor → public → beta_signups**. Sort by `created_at`, filter by `status` or `utm_campaign`, and use the table export for CSV. The supported states are pending, invited, accepted, declined and withdrawn. Change a row’s status after invitation or review. Keep exported files access-controlled and follow ARC’s privacy procedure for removal or withdrawal.

Public app roles lack beta-table and registration RPC privileges. A successful signup means the database accepted the registration. Invitations are managed by the ARC team.

## Browser verification

After building and starting a local or staging server, run `node scripts/verify-redesign-browser.mjs` with Playwright available. Set `ARC_QA_URL` for a non-default origin, `PLAYWRIGHT_MODULE` to its `index.mjs` if installed outside this repo, and `BROWSER_CHANNEL` for a browser other than Edge. The browser checks write screenshots under `qa/redesign` and exercise client validation without sending signup records. `npm test` covers the archived walkthrough.

## Cinematic motion verification

Edge Playwright passed at 360, 390, 430, 768, 1024, 1440 and 1920 pixels. The browser run covered chapter selection and reselection, forward and reverse traversal, campaign attribution, Back and Forward, keyboard focus, reduced motion, form validation and overflow. The 390px and 1440px checks also covered 200% text size and axe reported zero violations on the home and About routes.

The local recordings are in `qa/motion/recordings` with desktop and mobile files for the archived original, the previous Direction A redesign and the motion build. The beta recordings exercise the application route and a local RPC fixture through pending and confirmed states. Earlier isolated PostgreSQL checks covered signup persistence, consent, duplicates, rate limiting and recovery.

| Local Lighthouse | Performance before / after | Accessibility | Best practices | SEO | LCP before / after | CLS |
|---|---|---|---|---|---|---|
| Mobile | 96 / 99 | 100 | 100 | 100 | 2.7 s / 2.2 s | 0 |
| Desktop | 100 / 100 | 100 | 100 | 100 | 0.6 s / 0.6 s | 0 |

In three Edge runs per build at 390px with 4? CPU throttling, a scripted forward-and-reverse scroll had a 6.2ms p95 animation-frame interval in both builds. No interval reached 32ms. These are lab measurements from the local production builds. Field Core Web Vitals and physical-device testing remain outside this local review.

## Burgundy continuity verification

The local browser review covered the shared background, phone masks, all chapter changes in both scroll directions, the official logo, and the beta and footer handoffs at 360, 390, 768, 1440 and 1920 pixels. The recordings and screenshots are in `qa/burgundy`. The 390px and 1440px checks included 200% text sizing, keyboard navigation and axe. The signup recording uses the real website route with a local RPC fixture.

## Racing green verification

The Edge review covered racing green throughout the site and the fade through black into and out of Recover at 360, 390, 768, 1440 and 1920 pixels. Screenshots and full-scroll desktop and mobile recordings are in `qa/green`. Contact and About passed axe, keyboard navigation and 200% text sizing checks at 390px and 1440px. Beta signup was exercised through the website route using a local RPC fixture.
