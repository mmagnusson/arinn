# Arinn

A daily practice app for Norse heathens: a short rite morning and evening, the
feast calendar, the lore with its sources, and a place to remember the dead. It
works in two languages, and its long aim is Old Norse as a living sacred language.
"Arinn" (Old Norse: hearth) is a working name.

Status: see [STATUS.md](STATUS.md). Plan: see [PLAN.md](PLAN.md).

## What's here

- `src/` — the app: React, Vite and TypeScript, no server and no account
- `worker/`, `wrangler.jsonc` — hosting on Cloudflare, locked to one email
- `content/lore/` — feasts, powers, answers, nine nights, glosses and runes, every claim labeled
- `content/poems/` — 16 complete Eddic poems in Old Norse and English
- `content/rites/` — rites, as text people can read aloud
- `content/daily/` — the daily verse sets, with context and a deed for each day
- `content/phrases/` — the nine hearth phrases, all from medieval texts
- `content/audio/practice/` — computer-voice practice audio, by line and by word
- `content/stanzas/` — verses, one file per poem, each with a permanent ID
- `design/tokens.css` — the forest green, gold and white color scheme
- `docs/old-norse.md` — how the language side works, and why
- `docs/decisions.md` — what's settled and what's still open
- `scripts/check-content.mjs` — checks the content before every commit

To run the app: `npm install`, then `npm run dev`.

Run the check with `node scripts/check-content.mjs`. It needs Node 18 or later
and nothing else.
