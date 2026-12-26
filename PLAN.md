# Plan

Done means: two tired people with no goði can open this, keep a good rite in a
few minutes, and put the phone down. Over the years, they do more and more of it
in Old Norse and understand what they're saying (see `docs/old-norse.md`).

Phases move on gates, not dates. Stopping after any phase still leaves
something useful.

## Phase 0: Prove the rite (no app code)

- [ ] Read `content/rites/hearth-rite.md` aloud and edit it
- [ ] Print it on one card and keep it at home for 30 days
- [ ] Learn *Heill dagr* and *Gjöf við gjöf*
- [ ] Find an Old Norse or Icelandic reader to check and record the nine phrases
- [ ] Hand it to three other households
- [ ] Write down what people skipped, changed or stumbled over

**Done when:** you kept it on at least 20 of 30 days, and two of the three
households are still going without a reminder.

Content work can run alongside: enter the verses and check them.

## Phase 1: Web app

React, Vite and TypeScript, installable, fully offline, no account.

A first test version of every screen was built on 2026-12-26, early and on Mike's say-so, so he could
critique it while Phase 0 runs. Ticked means built, not approved: all the writing is still a draft.

- [x] Every text in Old Norse and English, with a switch: Old Norse, both, English
- [x] Practice audio in a woman's and a man's voice for the nine phrases, the rites, all daily verses, names and words
- [ ] Tap any line or word to hear it, at normal or slow speed (done for the rites, the nine phrases and the daily verses; most full-poem stanzas have no recording)
- [ ] Human recordings of the rite and the nine hearth phrases
- [x] Daily rite, morning and evening
- [ ] Verse of the day with context (90 to start; 90 drafted, waiting for Mike's review)
- [x] Feast calendar with a choice of reckoning
- [x] Lore reader and search
- [x] Blót builder
- [x] Ancestor roll, stored on the device only
- [x] Nine nights at the hearth, for newcomers: one act and one phrase a night

**Done when:** 25 people have been invited, 10 still use it in week four, and 50
random citations have been checked with no errors.

## Phase 2: App stores

- [ ] Wrap with Capacitor; add the lock screen widget and reminders
- [ ] 365 verses, 100 written answers, twelve gods and powers
- [ ] Word-by-word reader: tap a word for its meaning and form
- [ ] Fading English: hide the translation of lines you know

**Done when:** it's in both stores and 100 people use it weekly.

## Phase 3: Ask the lore, and audio

- [ ] AI answers that cite verse IDs and never write the verse text themselves
- [ ] Spoken Hávamál, in Old Norse and English
- [ ] Recitation path for children, led by a parent

**Don't release until:** 100 test questions give zero made-up citations and at
least 95 correct labels.

**Done when:** it has run 60 days under its spending cap with no invented
source reported.

## Phase 4: Halls

Private spaces for a kindred. Starts only when two real halls exist and someone
besides Mike will moderate.

**Done when:** one hall has kept a blót with every shared response in Old Norse,
from memory.

## Not building

Rune oracle, endless verse feed, weekly subscription, streaks that can be lost,
ads or trackers.
