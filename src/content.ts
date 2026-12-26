import type { Clip } from './audio.ts'
import cues from '../content/audio/verse-cues.json'
import cuesMan from '../content/audio/verse-cues-steinn.json'
import wordFiles from '../content/audio/words.json'
import nameFiles from '../content/audio/names.json'
import d1 from '../content/daily/first-thirty.json'
import d2 from '../content/daily/second-thirty.json'
import d3 from '../content/daily/third-thirty.json'
import nine from '../content/phrases/nine.json'
import feastsJ from '../content/lore/feasts.json'
import powersJ from '../content/lore/powers.json'
import questionsJ from '../content/lore/questions.json'
import nightsJ from '../content/lore/nights.json'
import glossJ from '../content/lore/glosses.json'
import runesJ from '../content/lore/runes.json'
import hearthJ from '../content/rites/hearth.json'
import blotJ from '../content/rites/blot.json'

export type Label = 'attested' | 'scholarship' | 'modern-practice' | 'unknown'
export type Claim = { label: Label; text: string; source?: string; checked?: string | false }
export type Stanza = { id: string; numbering: { jonsson: number; bellows: number }; old_norse: string[]; english: { plain: string[]; bellows: string[] } }
export type Verse = { key: string; title: string; poem?: string; n?: number; on: string[]; en: string[]; clip?: Clip; more?: Stanza }
export type FeastInfo = { name: string; on: string; line: string; occasion: string; claims: Claim[]; keep: string[] }
export type Power = { id: string; on: string; name: string; line: string; claims: Claim[]; hail: string; poems: string[] }
export type Question = { id: string; q: string; short: string; claims: Claim[] }

const mods = import.meta.glob('../content/stanzas/*.json', { eager: true, import: 'default' }) as Record<string, { poem: string; stanzas: Stanza[] }>
const stanzas = new Map<string, { s: Stanza; poem: string; slug: string }>()
for (const [f, m] of Object.entries(mods)) for (const s of m.stanzas) stanzas.set(s.id, { s, poem: m.poem, slug: f.split('/').pop()!.replace('.json', '') })

const Q = cues as Record<string, number[][]>, QM = cuesMan as Record<string, number[][]>
export const daily = [...d1.days, ...d2.days, ...d3.days].sort((a, b) => a.day - b.day)
const pad = (n: number) => String(n).padStart(2, '0')
const rite: Record<string, string> = { 'sigrdrifumal-hail-day': 'd', 'sigrdrifumal-hail-gods': 'g', 'havamal-cattle-die': 'h' }

export function dailyVerse(i: number): Verse & { theme: string; context: string; deed: string; day: number } {
  const d = daily[((i % daily.length) + daily.length) % daily.length], x = stanzas.get(d.stanza)!, [a, b] = d.card_lines, k = `day${pad(d.day)}`
  return {
    key: k, day: d.day, theme: d.theme, context: d.context, deed: d.deed, title: `${x.poem} ${x.s.numbering.jonsson}`, poem: x.slug, n: x.s.numbering.jonsson,
    on: x.s.old_norse.slice(a - 1, b), en: x.s.english.plain.slice(a - 1, b), more: x.s,
    clip: { files: [`verses/${k}`], pair: true, cues: { woman: { n: Q[k + '-n'], s: Q[k + '-s'] }, man: { n: QM[k + '-n'], s: QM[k + '-s'] } } },
  }
}
export function riteVerse(id: string): Verse {
  const x = stanzas.get(id)!, p = rite[id]
  return { key: id, title: `${x.poem} ${x.s.numbering.jonsson}`, poem: x.slug, n: x.s.numbering.jonsson, on: x.s.old_norse, en: x.s.english.plain, more: x.s, clip: p ? { files: x.s.old_norse.map((_, i) => `salka-${p}${i + 1}`), pair: true } : undefined }
}
/** Which full-poem stanzas have a recording, by "poem:number" */
export const spoken = new Map(daily.filter(d => { const s = stanzas.get(d.stanza)!.s; return d.card_lines[0] === 1 && d.card_lines[1] === s.old_norse.length }).map(d => { const x = stanzas.get(d.stanza)!; return [`${x.slug}:${x.s.numbering.jonsson}`, dailyVerse(d.day - 1)] as [string, Verse] }))
for (const id of Object.keys(rite)) { const v = riteVerse(id); spoken.set(`${v.poem}:${v.n}`, v) }

export const phrases = nine.phrases.map((p, i) => ({ ...p, verse: { key: p.id, title: `${p.source.text}${'jonsson' in p.source ? ' ' + p.source.jonsson : ''}`, on: [p.old_norse], en: [p.english], clip: { files: [`salka-p${i + 1}`], pair: true } } as Verse }))
export const phrase = (id: string) => phrases.find(p => p.id === id)!
export const hearing: Verse = { key: 'hearing', title: 'Völuspá 1', on: ['Hljóðs bið ek allar', 'helgar kindir'], en: ['I ask a hearing of all', 'the holy kindreds'], clip: { files: ['names/hearing'], pair: false } }

const gl = glossJ.glosses as Record<string, string>
const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}]/gu, '')
export const words = (lines: string[]) => [...new Set(lines.join(' ').split(/\s+/).map(clean))].filter(w => gl[w]).map(w => ({ w, means: gl[w], clip: { files: [`w-${(wordFiles as Record<string, string>)[w]}`], pair: false } as Clip }))
export const nameClip = (on: string): Clip | undefined => { const f = (nameFiles as Record<string, string>)[on]; return f ? { files: [f], pair: false } : undefined }

export const feasts = feastsJ.feasts as unknown as Record<string, FeastInfo>
export const reckonings = feastsJ.reckonings as { id: string; name: string; by: string; short: string; label: Label; note: string }[]
export const powers = powersJ.powers as Power[]
export const questions = questionsJ.questions as Question[]
export const nights = nightsJ.nights
export const runes = runesJ
export const hearth = hearthJ
export const blot = blotJ

export const weekdays = [['Sunnudagr', 'the sun’s day'], ['Mánadagr', 'the moon’s day'], ['Týsdagr', 'Tyr’s day'], ['Óðinsdagr', 'Odin’s day'], ['Þórsdagr', 'Thor’s day'], ['Frjádagr', 'Frigg’s day'], ['Laugardagr', 'washing day']]

export type PoemStanza = { n: number | null; hg?: 1; who?: string; on: string[]; b?: number; bs?: string; note?: string; en?: string[] }
export type Poem = { id: string; title: string; english: string; about: string; stanzas: PoemStanza[] }
export const poemList = ['havamal', 'voluspa', 'grimnismal', 'vafthrudnismal', 'sigrdrifumal', 'thrymskvida', 'skirnismal', 'lokasenna', 'hymiskvida', 'harbardsljod', 'alvissmal', 'rigsthula', 'baldrs-draumar', 'hyndluljod', 'fafnismal', 'hamdismal']
const loaders = import.meta.glob('../content/poems/*.json', { import: 'default' }) as Record<string, () => Promise<Poem>>
let all: Promise<Poem[]> | undefined
export const poems = () => all ??= Promise.all(poemList.map(id => loaders[`../content/poems/${id}.json`]())).catch(e => { all = undefined; throw e })
/** Search text without accents: "havamal", "gjof" and "odinn" all work. */
export const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/þ/g, 'th').replace(/ð/g, 'd').replace(/æ|œ/g, 'ae').replace(/ø/g, 'o').replace(/[’‘]/g, "'")
