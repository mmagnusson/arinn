import { useMemo, useState } from 'react'
import { Moon, MoonIcon } from './art.tsx'
import { moonAge, moonName, nextFull } from './astro.ts'
import { feasts, nameClip, reckonings } from './content.ts'
import { addDays, day, daysBetween, feastsOf, iso, upcoming, type Feast, type Reckoning } from './feasts.ts'
import { get, now, set, today, uid, useStore } from './store.ts'
import { Claims, go, MonthDay, MONTHS, niceMd, Play, Screen, Sheet, Tag } from './ui.tsx'
import { inDays } from './today.tsx'

const long = (s: string) => day(s).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
const nm = (f: Feast) => f.name ?? feasts[f.id].name

/** The year ahead as a ring. Today is at the top and time runs clockwise. */
function Ring({ list, t }: { list: Feast[]; t: string }) {
  const at = (n: number, r: number) => { const a = (n / 365.25) * 2 * Math.PI - Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r] }
  const fulls = useMemo(() => { const o: number[] = []; let d = day(t); for (;;) { d = nextFull(new Date(+d + 60000)); const n = daysBetween(t, iso(d)); if (n > 364) return o; o.push(n) } }, [t])
  const months = useMemo(() => Array.from({ length: 12 }, (_, i) => { const d = day(t); return new Date(d.getFullYear(), d.getMonth() + 1 + i, 1, 12) }), [t])
  const f = list[0], age = moonAge(now())
  return <svg className="ring" viewBox="-170 -170 340 340" role="img" aria-label={f ? `Next feast: ${nm(f)}, ${inDays(daysBetween(t, f.date))}` : 'The year ahead'}>
    <circle r="128" fill="none" stroke="var(--ring)" strokeWidth="34" />
    {months.map(m => { const n = daysBetween(t, iso(m)), [x, y] = at(n, 111), [a, b] = at(n, 145), [c, e] = at(n + 15, 158); return <g key={+m}><path d={`M${x} ${y}L${a} ${b}`} stroke="var(--bg)" strokeWidth="1.500" /><text x={c} y={e + 4} textAnchor="middle" className="mo">{MONTHS[m.getMonth()].slice(0, 3)}</text></g> })}
    {fulls.map(n => { const [x, y] = at(n, 128); return <circle key={n} cx={x} cy={y} r="4.500" fill="var(--ring-moon)" /> })}
    {list.map(g => { const [x, y] = at(daysBetween(t, g.date), 128); return <circle key={g.id + g.date} cx={x} cy={y} r={g === f ? 13 : 9.5} fill="var(--gold-mark)" stroke="var(--bg)" strokeWidth="2.500" /> })}
    <path d="M-7 -152L7 -152L0 -138Z" fill="var(--ink)" />
    <g transform="translate(0 -52)"><Moon age={age} r={19} dark="var(--moon-dark)" light="var(--moon-light)" /></g>
    {f && <><text y="4" textAnchor="middle" className="fn">{nm(f)}</text><text y="28" textAnchor="middle" className="fd">{inDays(daysBetween(t, f.date))}</text><text y="50" textAnchor="middle" className="fm">{moonName(age)} tonight</text></>}
  </svg>
}

export function FeastsScreen() {
  const s = useStore(), t = today(), list = useMemo(() => upcoming(t, s.reck, s.weekend, s.own, 366), [t, s.reck, s.weekend, s.own]), r = reckonings.find(x => x.id === s.reck)!
  const [pick, setPick] = useState(false), [add, setAdd] = useState(false), [name, setName] = useState(''), [md, setMd] = useState<string>()
  return <Screen title="Feasts">
    <Ring list={list} t={t} />
    <p className="key"><i className="g" /> feast <i className="w" /> full moon</p>
    <button type="button" className="reck" onClick={() => setPick(true)}><span>Counting by</span><b>{r.name}</b><em>Change</em></button>
    <ol className="flist">{list.map(f => <li key={f.id + f.date}><button type="button" onClick={() => go(`feast-${f.own ? 'own' : f.id}-${f.date}`)}>
      <span className="dt"><b>{day(f.date).getDate()}</b>{MONTHS[day(f.date).getMonth()].slice(0, 3)}</span>
      <span><b>{nm(f)}</b><small>{day(f.date).toLocaleDateString('en-US', { weekday: 'long' })}, {inDays(daysBetween(t, f.date))}{f.moved ? ', moved to the weekend' : ''}</small></span>{f.at && !f.moved && <MoonIcon age={moonAge(f.at)} size={24} />}</button></li>)}</ol>
    <div className="pad"><button type="button" className="main" onClick={() => go('blot')}><span>Plan a blót</span></button>
      <button type="button" className="line" onClick={() => setAdd(true)}>Add your own day</button>
      <label className="tog"><input type="checkbox" id="weekend" checked={s.weekend} onChange={e => set({ weekend: e.target.checked })} /><span>Move feasts to the nearest Saturday</span></label>
      <p className="fine">Dates are worked out on your phone, in its own time zone.</p></div>
    {pick && <Sheet title="How do you count the year?" onClose={() => setPick(false)}><p>Heathens don’t agree on dates. Pick one. You can change it any time.</p><ReckPick onPick={() => setPick(false)} /></Sheet>}
    {add && <Sheet title="Your own day" onClose={() => setAdd(false)}><form onSubmit={e => { e.preventDefault(); if (!name.trim() || !md) return; set({ own: [...get().own, { id: uid(), name: name.trim(), md }] }); setName(''); setMd(undefined); setAdd(false) }}>
      <label className="fld">What is it?<input id="own-name" value={name} onChange={e => setName(e.target.value)} placeholder="The day we moved in" maxLength={60} /></label><MonthDay id="own" label="When, each year?" value={md} onChange={setMd} />
      <button className="main" disabled={!name.trim() || !md}><span>Add it</span></button></form>
      {s.own.length > 0 && <ul className="plain">{s.own.map(o => <li key={o.id}>{o.name}, {niceMd(o.md)} <button type="button" className="lk" onClick={() => set({ own: get().own.filter(x => x.id !== o.id) })}>Remove</button></li>)}</ul>}</Sheet>}
  </Screen>
}

export function ReckPick({ onPick }: { onPick?: () => void }) {
  const s = useStore(), y = day(today()).getFullYear() + (today().slice(5) > '10-31' ? 1 : 0)
  return <div className="opts">{reckonings.map(r => { const f = feastsOf(y, r.id as Reckoning); return <button type="button" key={r.id} aria-pressed={s.reck === r.id} onClick={() => { set({ reck: r.id as Reckoning }); onPick?.() }}>
    <b>{r.name}</b> <Tag l={r.label} /><small>{r.by}</small><p>{r.short}</p><p className="eg">{y}: {f.map(x => `${feasts[x.id].name} ${day(x.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`).join(', ')}</p><p className="eg">{r.note}</p></button> })}</div>
}

export function FeastScreen({ id, date }: { id: string; date: string }) {
  const s = useStore(), t = today()
  const f = upcoming(addDays(date, -8), s.reck, s.weekend, s.own, 20).find(x => x.date === date && (id === 'own' ? x.own : x.id === id))
  if (id === 'own' || !feasts[id]) return <Screen title={f?.name ?? 'Your own day'} up="feasts"><div className="pad"><p className="lead">{long(date)}</p><button type="button" className="main" onClick={() => go('blot')}><span>Plan a blót</span></button></div></Screen>
  const x = feasts[id], c = nameClip(x.on), h = f?.at?.getHours() ?? 12, isMoon = !!f?.at && /moon/i.test(f.why)
  const others = reckonings.filter(r => r.id !== s.reck).map(r => { const y = day(date).getFullYear(); return { r, f: [y - 1, y, y + 1].flatMap(n => feastsOf(n, r.id as Reckoning)).filter(q => q.id === id || (id === 'yule' && q.id === 'thorri') || (id === 'thorri' && q.id === 'yule')).sort((a, b) => Math.abs(daysBetween(date, a.date)) - Math.abs(daysBetween(date, b.date)))[0] } })
  return <Screen title={x.name} on={x.on} up="feasts"><div className="pad">
    <div className="fh"><p className="lead">{x.line}</p>{c && <Play id={'f-' + id} clip={c} label={x.on} />}</div>
    <div className="card green"><b className="when">{long(date)}</b><p>{inDays(daysBetween(t, date)).replace(/^./, m => m.toUpperCase())}. {f?.why}</p>
      {isMoon && <p>The moon is full at {f!.at!.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}{h < 12 ? ', so some would keep the night before' : ''}.</p>}
      {f?.moved && <p>Moved from {long(f.moved)} to the nearest Saturday.</p>}</div>
    <h2>Other counts put it here</h2><ul className="oth">{others.map(({ r, f: g }) => <li key={r.id}><span>{r.name}</span><b>{g ? day(g.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Not in this count'}</b></li>)}</ul>
    <h2>What we know</h2><Claims list={x.claims} />
    <h2>Ways to keep it</h2><p className="fine">Modern suggestions. Take one, or none.</p><ul className="keep">{x.keep.map(k => <li key={k}>{k}</li>)}</ul>
    <button type="button" className="main" onClick={() => { set({ blot: { ...get().blot, occasion: x.occasion, powers: [] } }); go('blot') }}><span>Plan a blót for this</span></button>
  </div></Screen>
}
