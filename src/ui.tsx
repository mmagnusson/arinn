import { useEffect, useRef, type ReactNode } from 'react'
import { play, stop, usePlaying, type Clip } from './audio.ts'
import type { Claim, Label, Verse } from './content.ts'
import { icons } from './art.tsx'
import { set, useStore } from './store.ts'

export const go = (h: string) => { location.hash = h }
export const back = (to: string) => () => { if (history.length > 1 && moved > 1) history.back(); else go(to) }
let moved = 0
addEventListener('hashchange', () => { moved++ })

export const LABELS: Record<Label, [string, string]> = {
  attested: ['Attested', 'A named source says it.'], scholarship: ['Scholarship', 'A scholar argues it.'],
  'modern-practice': ['Modern', 'Heathens do it now.'], unknown: ['Unknown', 'The sources are silent.'],
}
export const Tag = ({ l }: { l: Label }) => <span className={'tag t-' + l}>{LABELS[l][0]}</span>
export const Claims = ({ list }: { list: Claim[] }) => <ul className="claims">{list.map((c, i) => <li key={i}><Tag l={c.label} /><p>{c.text}{c.source && <cite>{c.source}</cite>}{c.checked === false && <cite>Not checked against a source yet</cite>}</p></li>)}</ul>

export function Play({ id, clip, label, small }: { id: string; clip: Clip; label: string; small?: boolean }) {
  const p = usePlaying(), on = p?.id === id
  return <button type="button" className={'play' + (small ? ' sm' : '') + (on ? ' on' : '') + (on && p.state === 'load' ? ' wait' : '')} aria-label={(on ? 'Stop ' : 'Hear ') + label} onClick={() => play(id, clip)}>
    {on && p.state === 'play' ? icons.stop : icons.play}{on && p.state === 'fail' && <em role="status">No sound. Tap again.</em>}
  </button>
}

/** Old Norse and English, line under line. Tap a line to hear it. */
export function Lines({ v, id, big }: { v: Verse; id: string; big?: boolean }) {
  const { lang } = useStore(), p = usePlaying(), on = p?.id === id ? p.line : -1
  return <div className={'lines' + (big ? ' big' : '')}>{v.on.map((o, i) => {
    const body = <>{lang !== 2 && <span className="on" lang="non">{o}</span>}{lang !== 0 && <span className={lang === 2 ? 'en solo' : 'en'}>{v.en[i]}</span>}</>
    return v.clip ? <button type="button" key={i} className={i === on ? 'ln cur' : 'ln'} onClick={() => play(id, v.clip!, i)}>{body}</button> : <div key={i} className="ln">{body}</div>
  })}</div>
}
export const LangSwitch = () => { const { lang } = useStore(); return <Seg label="Language" value={lang} onPick={l => set({ lang: l })} opts={[[0, 'Old Norse'], [1, 'Both'], [2, 'English']]} /> }
export const VoiceSwitch = () => { const { voice } = useStore(); return <Seg label="Voice" value={voice} onPick={v => { stop(); set({ voice: v }) }} opts={[['woman', 'Woman’s voice'], ['man', 'Man’s voice']]} /> }
export const SpeedSwitch = () => { const { slow } = useStore(); return <Seg label="Speed" value={slow} onPick={v => { stop(); set({ slow: v }) }} opts={[[false, 'Normal'], [true, 'Slow']]} /> }
export function Seg<T extends string | number | boolean>({ label, value, opts, onPick }: { label: string; value: T; opts: [T, string][]; onPick: (v: T) => void }) {
  return <div className="seg" role="group" aria-label={label}>{opts.map(([v, t]) => <button type="button" key={String(v)} aria-pressed={v === value} onClick={() => onPick(v)}>{t}</button>)}</div>
}

export function Screen({ title, on, up, children, tools = true, className = '' }: { title?: string; on?: string; up?: string; children: ReactNode; tools?: boolean; className?: string }) {
  const top = useRef<HTMLElement>(null)
  useEffect(() => { top.current?.scrollTo(0, 0) }, [])
  return <main ref={top} className={className} id="main">
    {title && <header className="bar">{up !== undefined && <button type="button" className="ib" aria-label="Back" onClick={back(up)}>{icons.back}</button>}
      <h1>{title}{on && <small lang="non">{on}</small>}</h1>{tools && <Tools />}</header>}
    {children}
  </main>
}
export const Tools = () => { const { notes } = useStore(); return <div className="tools">
  <button type="button" className="ib" aria-label="Write a note about this screen" onClick={() => dispatchEvent(new Event('arinn-note'))}>{icons.note}{notes.length > 0 && <b>{notes.length}</b>}</button>
  <button type="button" className="ib" aria-label="Settings" onClick={() => go('settings')}>{icons.gear}</button></div> }

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { const old = document.activeElement as HTMLElement | null; box.current?.focus(); const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }; addEventListener('keydown', k); return () => { removeEventListener('keydown', k); old?.focus?.() } }, [])
  return <div className="veil" onClick={e => { if (e.target === e.currentTarget) onClose() }}><div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box}>
    <header><h2>{title}</h2><button type="button" className="ib" aria-label="Close" onClick={onClose}>{icons.close}</button></header>{children}</div></div>
}
export async function copy(t: string, el: HTMLElement) {
  const old = el.textContent
  try { await navigator.clipboard.writeText(t); el.textContent = 'Copied' }
  catch { const a = document.createElement('textarea'); a.value = t; a.className = 'cp'; el.after(a); a.select(); el.textContent = 'Select the text below and copy it'; return }
  setTimeout(() => { el.textContent = old }, 1800)
}
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const niceMd = (md: string) => { const [m, d] = md.split('-').map(Number); return `${MONTHS[m - 1]} ${d}` }
export function MonthDay({ value, onChange, label, id }: { value?: string; onChange: (v?: string) => void; label: string; id: string }) {
  const [m, d] = value ? value.split('-').map(Number) : [0, 1], n = m ? new Date(2028, m, 0).getDate() : 31
  const out = (a: number, b: number) => onChange(a ? `${String(a).padStart(2, '0')}-${String(Math.min(b, new Date(2028, a, 0).getDate())).padStart(2, '0')}` : undefined)
  return <fieldset className="md"><legend>{label}</legend>
    <select id={id + '-m'} aria-label="Month" value={m} onChange={e => out(+e.target.value, d)}><option value={0}>Any day</option>{MONTHS.map((x, i) => <option key={x} value={i + 1}>{x}</option>)}</select>
    {m > 0 && <select id={id + '-d'} aria-label="Day" value={d} onChange={e => out(m, +e.target.value)}>{Array.from({ length: n }, (_, i) => <option key={i}>{i + 1}</option>)}</select>}</fieldset>
}
