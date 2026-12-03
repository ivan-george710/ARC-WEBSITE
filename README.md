# ARC — Built around change

A cinematic Next.js brand experience for ARC. The six-part story includes a 22-second automatic app walkthrough, a shared 2D body avatar, and the wellness network. See [ARC_WEBSITE_HANDOFF.md](./ARC_WEBSITE_HANDOFF.md) for architecture, playback behavior, accessibility, assets, and outstanding launch details.

## Local development

```sh
npm install
npm run dev
```

Open http://localhost:3000. On Windows PowerShell systems that block npm.ps1, use `npm.cmd` in place of `npm`.

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Run `npm start` after building. The brand pages are prerendered, and the beta endpoint requires the Next.js server.

For beta signup, apply the [existing registration migration](./supabase/migrations/20261129145932_beta_registration.sql) to an appropriate Supabase test environment, then configure the server-only values in [.env.example](./.env.example). Use a separate preview database when testing submissions.

## Brand refresh reference

The original site comes from `cdbb0b933a17862a555c891197e4ef9d39b0a58e`. The hero, type, story layout, Lenis integration, GSAP timeline, and device frame remain from that source. The original gradient geometry now uses black `#000000`, racing green `#004225`, white `#FFFFFF`, and green support shades `#000D07`, `#002E1B`, `#126547`, `#79B99B`, and `#A5CDB5`. The product lighting uses `#6D001A` for Recover and fades through black in both directions.

The phone uses verified Penpot exports of A · Home, A · Live Workout, A · Train, A · Eat, A · You, and Recover · Overview. The archived story retains its original scenarios outside the phone. Training scenarios without a matching board use the closest approved training view.

The existing beta route, validation, and migration were carried over. A browser form submission and repeat API requests were verified against an isolated PostgreSQL database running that migration with a local RPC adapter. The test confirmed normalization, consent, campaign attribution, and a single row for repeated email addresses.
