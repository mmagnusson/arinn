# Poem pairs

Checked 2026-12-26. The 16 full poems put Guðni Jónsson's Old Norse beside Bellows' 1923 English. The two editions
divide some stanzas differently, and the first pairing was done by computer.

## How it was checked

- `tools/texts/audit.py` compared the words of all 846 stanzas with the Old Norse that Bellows' numbering belongs to.
  689 matched clearly and were not read one by one. The other 157 were read in both languages.
- Claude did the reading. No Old Norse scholar has checked it.
- Afterward, every line of Bellows was counted: none is missing, and none shows twice unless the Old Norse repeats too.

## What was wrong

| Poem | Stanzas | Fault | Now |
| --- | --- | --- | --- |
| Völuspá | 56 | Only half its English | Bellows 55 and 56 |
| Vafþrúðnismál | 40 | Its English sat in a second copy of the stanza | One stanza |
| Sigrdrífumál | 1 | Second speaker's lines missing | Restored |
| Sigrdrífumál | 7, 8 | Both showed all of Bellows 7 | Half each |
| Skírnismál | 30, 35 | Parts of the curse out of place | Lines sorted between Bellows 30, 35 and 36 |
| Hymiskviða | 6 | Second speaker's lines missing | Restored |
| Hymiskviða | 17, 18, 19 | English lagged behind the Old Norse | Lines divided to match |
| Þrymskviða | 4, 5 | Both showed all of Bellows 4 | Freyja's words, then Loki's flight |
| Þrymskviða | 7 | Loki's answer missing | Restored |
| Rígsþula | 14–16, 26–29, 33, 46, 47 | English lagged, or repeated a neighbor's | Lines divided to match |
| Rígsþula | 49, 50 | Loose copies of lines from 29 and 23 | Removed |
| Baldrs draumar | 13 | Odin's answer missing | Restored |
| Hyndluljóð | 22, 25 | Brodd and Hörvir sat in the wrong stanza | Moved |
| Hamðismál | 13 | Only half its English | Bellows 14 and 15 |
| Hamðismál | 26, 27 | Both showed all of Bellows 27 | One brother's words each |

Stage directions stuck to the ends of Lokasenna 52, 53 and 56, Skírnismál 9 and Hamðismál 26 were removed, and the next
speaker is named instead. A copyist's closing note came off Hamðismál 31. The Bellows text for daily verse Hamðismál 27
had the same fault and was cut to its own lines.

## Differences that stay

- Völuspá 34 isn't in Bellows.
- Völuspá 46 and 47, Fáfnismál 3 and 18, Hymiskviða 26 and Rígsþula 33 don't line up exactly. A note in the app says how.
- 37 stanzas use Hildebrand and Gering's older spelling, because Jónsson's file doesn't have them.
