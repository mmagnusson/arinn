import { useMemo, useState } from 'react'
import { play } from './audio.ts'
import { nameClip, phrases, riteVerse, runes, words, type Verse } from './content.ts'
import { get, set, useStore } from './store.ts'
import { go, LangSwitch, Lines, Play, Screen, Seg, SpeedSwitch, VoiceSwitch } from './ui.tsx'

let tab: 'hear' | 'heart' | 'drill' | 'runes' = 'hear'
export function NorseScreen() {
  const [t, setT] = useState(tab), s = useStore(); tab = t
  return <Screen title="Old Norse" on="Norrœna"><div className="pad">
    <Seg label="Section" value={t} onPick={setT} opts={[['hear', 'Hear'], ['heart', 'By heart'], ['drill', 'Practice'], ['runes', 'Runes']]} />
    {t === 'hear' && <><p className="lead">Nine lines for the hearth. Every one comes from a medieval source.</p><SpeedSwitch /><VoiceSwitch />
      <ol className="ph">{phrases.map(p => <li key={p.id}><button type="button" className="t" onClick={() => go('phrase-' + p.id)}><b lang="non">{p.old_norse}</b><span>{p.english}</span><small>{p.use}{s.known.includes(p.id) ? '. You know this one' : ''}</small></button><Play id={p.id} clip={p.verse.clip!} label={p.old_norse} /></li>)}</ol>
      <h2>How to say hail</h2><p>The word changes with what you’re greeting.</p>
      <dl className="hail">{[['heill', 'dagr', 'one man, or a masculine word'], ['heil', 'nótt', 'one woman, or a feminine word'], ['heilir', 'æsir', 'several men, or the gods'], ['heilar', 'ásynjur', 'several women']].map(([a, b, c]) => <div key={a}><dt lang="non"><b>{a}</b> {b}</dt><dd>{c}</dd></div>)}</dl></>}
    {t === 'heart' && <Heart />}{t === 'drill' && <Drill />}
    {t === 'runes' && <><p className="lead">{runes.about}</p><div className="rn">{runes.runes.map(r => { const c = nameClip(r.name); return <button type="button" key={r.rune} onClick={() => c && play('r-' + r.name, c)}><i>{r.rune}</i><b lang="non">{r.name}</b><span>{r.sound}</span><small>{r.meaning}</small></button> })}</div><p className="fine">Tap a rune to hear its name. Sixteen signs had to cover many more sounds, so one rune often stands for several.</p></>}
    <p className="fine">Voices here are computer voices with modern Icelandic sounds. No fluent reader has checked them yet, so treat them as close, not correct.</p>
  </div></Screen>
}

export function PhraseScreen({ id }: { id: string }) {
  const s = useStore(), i = Math.max(0, phrases.findIndex(p => p.id === id)), p = phrases[i], k = s.known.includes(p.id)
  return <Screen title={`Line ${i + 1} of nine`} up="norse"><div className="pad">
    <div className="card green"><div className="v"><Lines v={p.verse} id={p.id} big /><Play id={p.id} clip={p.verse.clip!} label={p.old_norse} /></div><p className="src">{p.verse.title}</p></div>
    <p className="lead">{p.use}.</p><SpeedSwitch /><VoiceSwitch /><h2>Word by word</h2><Words lines={p.verse.on} />
    <button type="button" className={'main' + (k ? ' off' : '')} onClick={() => set({ known: k ? get().known.filter(x => x !== p.id) : [...get().known, p.id] })}><span>{k ? 'I’m still learning this' : 'I know this one'}</span></button>
    <div className="pn"><button type="button" disabled={i === 0} onClick={() => go('phrase-' + phrases[i - 1].id)}>Line before</button><span /><button type="button" disabled={i === 8} onClick={() => go('phrase-' + phrases[i + 1].id)}>Line after</button></div>
  </div></Screen>
}
const Words = ({ lines }: { lines: string[] }) => <ul className="wd2">{words(lines).map(w => <li key={w.w}><button type="button" onClick={() => play('w-' + w.w, w.clip)}><b lang="non">{w.w}</b><span>{w.means}</span></button></li>)}</ul>

const PIECES: [string, string, Verse][] = [['day', 'Hail, day', riteVerse('sigrdrifumal-hail-day')], ['gods', 'Hail, gods', riteVerse('sigrdrifumal-hail-gods')], ['cattle', 'Cattle die', riteVerse('havamal-cattle-die')]]
const fade = (l: string, lv: number, i: number) => l.split(/(\s+)/).map((w, j) => { if (!/\p{L}/u.test(w)) return w; const hide = lv === 3 || (lv === 2) || (lv === 1 && (i + j / 2) % 2 === 1); return !hide ? w : lv === 3 ? '' : w[0] + '\u2009' + '·'.repeat(Math.max(1, Math.min(5, w.replace(/[^\p{L}]/gu, '').length - 1))) }).join('')
function Heart() {
  const [k, setK] = useState('day'), [lv, setLv] = useState(0), [peek, setPeek] = useState(-1), v = PIECES.find(p => p[0] === k)![2]
  const T = ['Listen, and say each line after it.', 'Every other word is hidden. Say the whole line anyway.', 'Only first letters now.', 'Nothing but the English. Say it, then tap a line to check.']
  return <><p className="lead">Learn the prayer the way children learn songs. Take a little more away each time.</p>
    <Seg label="Text" value={k} onPick={x => { setK(x); setLv(0) }} opts={PIECES.map(p => [p[0], p[1]])} />
    <div className="lv" role="group" aria-label="How much to hide">{[0, 1, 2, 3].map(i => <button type="button" key={i} aria-pressed={lv === i} onClick={() => { setLv(i); setPeek(-1) }}>{['Listen', 'Half', 'First letters', 'By heart'][i]}</button>)}</div>
    <p>{T[lv]}</p>
    <div className="card green">{lv === 0 ? <div className="v"><Lines v={v} id={'h-' + k} big /><Play id={'h-' + k} clip={v.clip!} label={v.title} /></div>
      : <div className="lines big">{v.on.map((l, i) => <button type="button" className={peek === i ? 'ln cur' : 'ln'} key={i} onClick={() => { setPeek(i); play('h-' + k, v.clip!, i) }}><span className="on" lang="non">{peek === i ? l : fade(l, lv, i) || '\u00a0'}</span>{lv === 3 && <span className="en">{v.en[i]}</span>}</button>)}</div>}<p className="src">{v.title}</p></div>
    {lv === 0 && <><div className="sw"><LangSwitch /><SpeedSwitch /><VoiceSwitch /></div><h2>Word by word</h2><Words lines={v.on} /></>}
    {lv < 3 && <button type="button" className="main" onClick={() => { setLv(lv + 1); setPeek(-1) }}><span>Hide a little more</span></button>}</>
}

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
function Drill() {
  const [r, setR] = useState(0), [i, setI] = useState(0), [ans, setAns] = useState<string | null>(null), [right, setRight] = useState(0)
  const qs = useMemo(() => shuffle(phrases).slice(0, 6).map((p, n) => ({ p, ear: n % 2 === 0, opts: shuffle([p, ...shuffle(phrases.filter(x => x.id !== p.id)).slice(0, 2)]) })), [r]), q = qs[i]
  if (!q) return <div className="card green"><b className="when">{right} of {qs.length}</b><p>{right === qs.length ? 'All of them. Say one at the table tonight.' : 'Say the ones you missed out loud, once each.'}</p><button type="button" className="gold" onClick={() => { setR(r + 1); setI(0); setRight(0); setAns(null) }}>Go again</button></div>
  return <><p className="fine">{i + 1} of {qs.length}</p>
    <div className="card green q">{q.ear ? <div className="v"><b className="when">Listen. What does it mean?</b><Play id={'q' + r + i} clip={q.p.verse.clip!} label="the line" /></div> : <><b className="when">How do you say</b><p className="qq">{q.p.english}</p></>}</div>
    <div className="opts ans">{q.opts.map(o => <button type="button" key={o.id} disabled={!!ans} className={ans ? (o.id === q.p.id ? 'yes' : o.id === ans ? 'no' : '') : ''} onClick={() => { setAns(o.id); if (o.id === q.p.id) setRight(right + 1); if (!q.ear) play('qa', q.p.verse.clip!) }}><b lang={q.ear ? 'en' : 'non'}>{q.ear ? o.english : o.old_norse}</b></button>)}</div>
    {ans && <><p role="status">{ans === q.p.id ? 'Yes.' : 'Not this time.'} <b lang="non">{q.p.old_norse}</b> {q.p.english}</p><button type="button" className="main" onClick={() => { setAns(null); setI(i + 1) }}><span>Next</span></button></>}</>
}
