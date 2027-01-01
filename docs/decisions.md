# Decisions

## Settled

| Date | Decision |
|---|---|
| 2026-12-26 | **Audience: Norse heathens.** Written by and for heathens, in a heathen voice. Anyone can download it, and the app doesn't screen or question users. |
| 2026-12-26 | **Colors: forest green, gold and white.** See `design/tokens.css`. |
| 2026-12-26 | **Bilingual, Old Norse and English.** The end state is Old Norse as a sacred language, as Hebrew is for Jews and Latin for Catholics. See `docs/old-norse.md`. |
| 2026-12-26 | **Pronunciation: modern Icelandic**, with Old Norse spelling. Confirmed by Mike after hearing the samples. |
| 2026-12-26 | **Build the test app now,** beside Phase 0 instead of after it. Mike asked for as much as possible, so he can critique it. |
| 2026-12-26 | **Reading voice: ask on first open.** A woman's or a man's, with neither picked for the user. |

## Open

| Decision | Leaning | Needed by |
|---|---|---|
| Old Norse edition | Guðni Jónsson's for reading and audio. Hildebrand and Gering's, public domain by age, is stored beside it as the fallback. Clear the first or publish the second | Phase 1 invitations |
| Name | Arinn for now; needs a trademark and store search | Phase 1 invitations |
| Feast reckoning | Ask each user, with no silent default | Phase 1 |
| Which powers are included | All that are attested; each household chooses whom it hails | Phase 1 |
| Publisher | Folkshaven, once its nonprofit paperwork supports it | Phase 2 |
| Open source | Yes for code, which also makes iOS builds free. Folkshaven's own rites keep their own terms | Phase 2 |

## Hosting (2026-12-26)

Mike asked for the app on his Cloudflare account, free plan, where only he can see it.

- Cloudflare builds this repo (`npm run build`, then `npx wrangler deploy`) as a Worker named `arinn`.
- First lock: Cloudflare Access, set by Mike in the dashboard.
- Second lock: `worker/index.js` checks each sign-in's signature, app and email. With `TEAM` or `AUD` blank in
  `wrangler.jsonc`, it refuses everyone. `scripts/check-lock.mjs` runs on every build and tries 15 ways past it.
- Connected 2027-01-01 at https://arinn.mike-bc1.workers.dev/. `TEAM` and `AUD` came from its sign-in page. If Access is
  ever turned off and on again, `AUD` may change, and the app says "Arinn is locked." until it's updated here.
- It stays locked until the rights to the Old Norse edition are settled.
