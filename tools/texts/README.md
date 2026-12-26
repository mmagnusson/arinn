# Full poems

`poems.py` builds `content/poems/*.json`: 16 complete Eddic poems, Old Norse beside Bellows' 1923 English.

It reads three sources, cloned beside it (paths are at the top of `parse.py` and `cand.py`):

- `cltk/old_norse_texts_heimskringla`: Old Norse, Guðni Jónsson's edition (rights not cleared, see `docs/decisions.md`)
- `fjarri/poetic_edda`: Hildebrand and Gering's Old Norse, with Bellows' numbering
- `galenhz/anonymous_the-poetic-edda_henry-adams-bellows`: Bellows' English

Editions number stanzas differently, so each one is paired with Bellows by comparing the two Old Norse texts.
`FORCE` holds the pairs set by hand. Where Jónsson's file has no matching stanza (Hávamál's spell list, for
one), the stanza uses Hildebrand and Gering's text and is marked `"hg": 1`.

`audit.py` measures every pair against the Old Norse text Bellows' numbering belongs to. On 2026-12-26 it flagged
157 of 846 stanzas and Claude read each one. The fixes are in `SPLIT`, `INSIDE`, `STRAY`, `WHOLE` and `WHO` in
`poems.py`, and are listed in `docs/poem-pairs.md`. Völuspá 34 is the only stanza with no English partner.
