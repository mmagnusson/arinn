import { useEffect, useState, type ReactNode } from 'react'
import { stop, warm } from './audio.ts'
import { Flame, icons } from './art.tsx'
import { hearth, phrase, riteVerse, type Verse } from './content.ts'
import { get, isEvening, logDay, set, today, useStore } from './store.ts'
import { back, Lines, Play } from './ui.tsx'

export type Step = { who?: string; do: string; then?: string; flame?: 'on' | 'off'; say?: string[]; verses?: Verse[]; all?: string; allVerse?: Verse; input?: ReactNode }

/** One step at a time, in the dark, with big words. Shared by the hearth rite and the blót. */
export function Player({ steps, title, onDone, up, end }: { steps: Step[]; title: string; onDone: () => void; up: string; end: ReactNode }) {
  const [i, setI] = useState(0), [fin, setFin] = useState(false), s = steps[i]
  const lit = !fin && steps.slice(0, i + 1).reduce((a, x) => x.flame ? x.flame === 'on' : a, false)
  useEffect(() => { stop(); steps[i + 1]?.verses?.forEach(v => warm(v.clip)); s.verses?.forEach(v => warm(v.clip)); warm(s.allVerse?.clip) }, [i])
  useEffect(() => stop, [])
  useEffect(() => { let l: { release(): Promise<void> } | undefined; const n = navigator as unknown as { wakeLock?: { request(t: string): Promise<{ release(): Promise<void> }> } }; n.wakeLock?.request('screen').then(x => { l = x }).catch(() => {}); return () => { l?.release().catch(() => {}) } }, [])
  const next = () => { stop(); if (i < steps.length - 1) setI(i + 1); else { onDone(); setFin(true) } }
  return <main className={'rite' + (lit ? ' lit' : '')} id="main">
    <header><button type="button" className="ib" aria-label="Leave" onClick={back(up)}>{icons.close}</button><span>{title}</span><span className="n">{fin ? '' : `${i + 1} of ${steps.length}`}</span></header>
    <div className="track" aria-hidden="true">{steps.map((_, j) => <i key={j} className={fin || j <= i ? 'on' : ''} />)}</div>
    <div className="step" key={fin ? 'end' : i} aria-live="polite">
      <Flame on={lit} />
      {fin ? <div className="end">{end}</div> : <>
        {s.who && <p className="who">{s.who}</p>}
        <h1>{s.do}</h1>
        {s.say && <p className="say">{s.say.map((x, j) => <span key={j}>{x}</span>)}</p>}
        {s.verses?.map((v, j) => <div className="v" key={v.key}><Lines v={v} id={`rite-${i}-${j}`} big />{v.clip && <Play id={`rite-${i}-${j}`} clip={v.clip} label={v.title} />}</div>)}
        {s.input}
        {s.then && <p className="then">{s.then}</p>}
        {(s.all || s.allVerse) && <div className="all"><b>Everyone</b>{s.all && <p>{s.all}</p>}{s.allVerse && <div className="v"><Lines v={s.allVerse} id={`all-${i}`} big />{s.allVerse.clip && <Play id={`all-${i}`} clip={s.allVerse.clip} label={s.allVerse.title} />}</div>}</div>}
      </>}
    </div>
    <footer>{fin ? <button type="button" className="gold" onClick={back(up)}>Done</button> : <>
      <button type="button" className="ghost" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
      <button type="button" className="gold" onClick={next}>{i === steps.length - 1 ? 'Finish' : 'Next'}</button></>}</footer>
  </main>
}

const Deed = () => { const s = useStore(), d = s.days[today()]?.deed ?? ''; return <label className="fld">Today’s deed<input id="rite-deed" value={d} maxLength={140} placeholder="One thing, small enough to do" onChange={e => logDay({ deed: e.target.value })} /></label> }
const Check = () => { const s = useStore(), d = s.days[today()] ?? {}; return <div className="check">{d.deed ? <p className="q">“{d.deed}”</p> : <p className="q">You didn’t name one today. That’s all right.</p>}
  <div className="ch">{([['yes', 'Done'], ['no', 'Not done'], ['later', 'Tomorrow']] as const).map(([k, t]) => <button type="button" key={k} aria-pressed={d.done === k} onClick={() => logDay({ done: k })}>{t}</button>)}</div></div> }
function Dead() {
  const { kin } = useStore(), t = today().slice(5), first = kin.filter(k => k.md === t), list = [...first, ...kin.filter(k => k.md !== t)].slice(0, 6)
  const [sel, setSel] = useState(first[0]?.id), k = kin.find(x => x.id === sel)
  return kin.length ? <div className="check"><div className="ch">{list.map(x => <button type="button" key={x.id} aria-pressed={x.id === sel} onClick={() => setSel(x.id)}>{x.name}</button>)}</div>{k?.fact && <p className="q">{k.fact}</p>}</div> : <p className="then">Names you add under Kin will show here.</p>
}

export const offering = () => { const o = get().offering.trim(); return o ? o.split('\n') : hearth.offering }
export function RiteScreen({ short }: { short?: boolean }) {
  const [eve] = useState(isEvening), [d] = useState(today)
  const src = short ? hearth.short : eve ? hearth.evening : hearth.morning
  const [steps] = useState<Step[]>(() => (src as { do: string; then?: string; flame?: 'on' | 'off'; stanza?: string; offering?: boolean; phrase?: string | { morning: string; evening: string }; input?: string }[]).map(s => {
    const p = typeof s.phrase === 'object' ? s.phrase[eve ? 'evening' : 'morning'] : s.phrase
    return { do: s.do, then: s.then, flame: s.flame, say: s.offering ? offering() : undefined, verses: s.stanza ? [riteVerse(s.stanza)] : p ? [phrase(p).verse] : undefined,
      input: s.input === 'deed' ? <Deed /> : s.input === 'check' ? <Check /> : s.input === 'dead' ? <Dead /> : undefined }
  }))
  return <Player steps={steps} up="today" title={short ? 'The short rite' : eve ? 'Evening at the hearth' : 'Morning at the hearth'}
    onDone={() => { logDay(eve ? { e: 1 } : { m: 1 }, d); if (!get().seen) set({ seen: true }) }}
    end={<><h1>{eve ? 'That’s the day.' : 'The day is greeted.'}</h1><p className="then">{eve ? 'Pour the bowl outside. You can put the phone down now.' : 'You can put the phone down now.'}</p></>} />
}
