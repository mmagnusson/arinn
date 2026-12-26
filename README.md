# Arinn

A daily practice app for Norse heathens: a short rite morning and evening, the
feast calendar, the lore with its sources, and a place to remember the dead.
"Arinn" (Old Norse: hearth) is a working name.

Status: see [STATUS.md](STATUS.md). Plan: see [PLAN.md](PLAN.md).

## What's here

- `content/rites/` — rites, as text people can read aloud
- `content/stanzas/` — verses, one file per poem, each with a permanent ID
- `design/tokens.css` — the forest green, gold and white color scheme
- `docs/decisions.md` — what's settled and what's still open
- `scripts/check-content.mjs` — checks the content before every commit

Run the check with `node scripts/check-content.mjs`. It needs Node 18 or later
and nothing else.
