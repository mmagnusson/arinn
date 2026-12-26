# CLAUDE.md

## What this repo is

Arinn, a daily practice app for Norse heathens. Done means two tired people with
no goði can open it, keep a good rite in a few minutes, and put the phone down.

## How work is organized

- `PLAN.md` — phases, each with a "done when". Don't start a phase before the
  one before it is done, unless Mike says so.
- `STATUS.md` — where things stand right now (read by Project Commander).
- `docs/decisions.md` — settled and open decisions. Don't reopen settled ones.

## Content rules

- **Never write verse text from memory.** Copy it from the named public-domain
  edition and set `checked: true` only after comparing it with the source.
- **Never compose Old Norse.** Quote attested lines only. New wording needs a
  named human expert's sign-off. See `docs/old-norse.md`.
- Every verse and phrase has both languages. Old Norse comes first.
- Every stanza keeps its `id` forever. Edition numbers go in `numbering`,
  because editions disagree (Bellows' Sigrdrífumál 2 is 3 in others).
- Every claim gets one label: `attested`, `scholarship`, `modern-practice` or
  `unknown`. "The sources don't say" is a good answer.
- Every attested or scholarship claim carries `checked`: the date someone read it
  against its source, or `false`. Never set a date from memory. What was checked,
  and how, is in `docs/source-check.md`.
- Modern translations (Larrington, Crawford, Orchard, Faulkes) are copyrighted.
  Don't copy from them.
- Daily verses reach people at their lowest. Leave out any stanza that could
  tell a lonely or despairing reader that their life isn't worth much, that
  shows self-harm, or that mocks eating or bodies. Excluded so far: Hávamál 20,
  50 and 138. The full poems in the lore reader still include them.
- Each stanza carries two English versions (`plain`, line for line, and
  `bellows`) and two Old Norse editions. `old_norse_gering` is the one that's
  clearly free to publish.
- Mike signs off on every rite and answer before it ships.
- Run `node scripts/check-content.mjs` before each commit.

## The app

- `npm install`, then `npm run dev`. `npm run build` checks the content and types first.
- `src/feasts.ts` and `src/astro.ts` work out every date on the device. Compare any change with an astronomy library.
- `src/store.ts` holds everything the user saves, under one localStorage key. Keep old saves loading.
- `content/rites/hearth.json` is what the app plays, and `hearth-rite.md` is the same rite for print. Change both.
- `npm run build:pack` makes `dist-pack/`, the build behind Mike's private test link (audio in a few packs).
- Settings has a test clock, and the pencil on each screen saves notes that Mike can paste into a chat.

## App rules

- Phase 1 sends nothing off the device: no account, analytics or ads.
- Colors come from `design/tokens.css`.
- The app never speaks as a god and never rules on what a household must do.

## Status

- At the start of a session, read `STATUS.md` to see where things stand and
  what's next.
- Before the last commit or push of a session, update the `STATUS.md` header:
  `state`, `phase`, `progress`, `next`, `blocked_on`, `resume`, and `updated`
  (today's date, YYYY-MM-DD).
- Keep `next` to one concrete action and `resume` to one sentence a fresh
  session can act on.
- `STATUS.md` lives on the branch where the work is happening.

## Never commit

- Passwords, API keys, tokens or `.env` files. Commit a `.env.example` with
  blank values instead.
- An employer's or client's internal material.
- Contact lists or other people's personal details, including testers' names
  and anyone's real ancestor roll.
- Anything a package manager can restore, such as `node_modules/`.
