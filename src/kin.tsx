import { useState } from 'react'
import { phrase, riteVerse } from './content.ts'
import { Player, offering } from './player.tsx'
import { get, set, storage, today, uid, useStore, type Kin } from './store.ts'
import { go, MonthDay, niceMd, Screen, Sheet } from './ui.tsx'

const SAMPLES: Kin[] = [
  { id: 's1', name: 'Ingrid', rel: 'Great-grandmother', md: '01-09', fact: 'Baked for everyone on the road.', sample: 1 },
  { id: 's2', name: 'Leif', rel: 'Grandfather', md: '03-02', fact: 'Was never late in his life.', sample: 1 },
  { id: 's3', name: 'Miss Alvarez', rel: 'Teacher, chosen and not blood', fact: 'Taught me to read out loud.', sample: 1 },
]
export function KinScreen() {
  const s = useStore(), [ed, setEd] = useState<Kin | null>(null), [gone, setGone] = useState<Kin[] | null>(null), t = today().slice(5)
  const next = (k: Kin) => k.md ? (k.md >= t ? k.md : '1' + k.md) : '9', list = [...s.kin].sort((a, b) => next(a).localeCompare(next(b)))
  const save = (k: Kin) => { set({ kin: get().kin.some(x => x.id === k.id) ? get().kin.map(x => x.id === k.id ? k : x) : [...get().kin, k] }); setEd(null) }
  const drop = (ks: Kin[]) => { setGone(get().kin); set({ kin: get().kin.filter(x => !ks.includes(x)) }); setEd(null); setTimeout(() => setGone(null), 8000) }
  return <Screen title="Those who came before" on="Minni"><div className="pad">
    <p className="lead">A name, a day to remember them, and one true thing. They can be family, or people you chose.</p>
    {list.length === 0 ? <div className="empty"><svg viewBox="0 0 200 120" aria-hidden="true"><path d="M20 112V62c0-24 12-38 28-38s28 14 28 38v50zM84 112V44c0-22 11-34 26-34s26 12 26 34v68zM146 112V72c0-18 9-28 20-28s20 10 20 28v40z" fill="var(--stone)" /><path d="M0 112h200" stroke="var(--line)" strokeWidth="3" /></svg><p>No stones raised yet.</p></div>
      : <div className="stones">{list.map(k => <button type="button" key={k.id} className={k.md === t ? 'today' : ''} onClick={() => setEd(k)}><b>{k.name}</b><span>{k.rel}</span><p>{k.fact}</p><em>{k.md === t ? 'Today' : k.md ? niceMd(k.md) : 'Any day'}</em></button>)}</div>}
    <button type="button" className="main" onClick={() => setEd({ id: uid(), name: '', rel: '', fact: '' })}><span>Add someone</span></button>
    {list.length > 0 && <button type="button" className="line" onClick={() => go('minni')}>Raise a cup to them now</button>}
    {list.length === 0 && <button type="button" className="line" onClick={() => set({ kin: SAMPLES })}>Fill it with sample names, for testing</button>}
    {s.kin.some(k => k.sample) && <button type="button" className="line" onClick={() => drop(s.kin.filter(k => k.sample))}>Remove the sample names</button>}
    {gone && <p className="undo" role="status">Removed. <button type="button" className="lk" onClick={() => { set({ kin: gone }); setGone(null) }}>Undo</button></p>}
    <p className="fine">{storage ? 'Kept on this device only. Clearing your browser clears it, so make a copy in Settings.' : 'This browser won’t let the app save anything, so names here will be lost when you close it.'}</p>
    {ed && <Edit k={ed} onSave={save} onDrop={s.kin.some(x => x.id === ed.id) ? () => drop(s.kin.filter(x => x.id === ed.id)) : undefined} onClose={() => setEd(null)} />}
  </div></Screen>
}
function Edit({ k, onSave, onDrop, onClose }: { k: Kin; onSave: (k: Kin) => void; onDrop?: () => void; onClose: () => void }) {
  const [x, setX] = useState(k)
  return <Sheet title={k.name || 'Add someone'} onClose={onClose}><form onSubmit={e => { e.preventDefault(); if (x.name.trim()) onSave({ ...x, name: x.name.trim(), sample: undefined }) }}>
    <label className="fld">Name<input id="kin-name" value={x.name} maxLength={60} autoComplete="off" onChange={e => setX({ ...x, name: e.target.value })} /></label>
    <label className="fld">Who they are to you<input id="kin-rel" value={x.rel} maxLength={60} autoComplete="off" onChange={e => setX({ ...x, rel: e.target.value })} /></label>
    <label className="fld">One true thing about them<textarea id="kin-fact" rows={3} value={x.fact} maxLength={240} onChange={e => setX({ ...x, fact: e.target.value })} /></label>
    <MonthDay id="kin" label="Day to remember them" value={x.md} onChange={md => setX({ ...x, md })} />
    <button className="main" disabled={!x.name.trim()}><span>Save</span></button>{onDrop && <button type="button" className="line red" onClick={onDrop}>Remove</button>}</form></Sheet>
}
export function MinniScreen() {
  const { kin } = useStore(), t = today().slice(5), first = kin.filter(k => k.md === t), list = first.length ? first : kin
  const [steps] = useState(() => [
    { do: 'Light the flame. Fill a cup.', flame: 'on' as const },
    ...list.slice(0, 9).map(k => ({ do: k.name, say: k.fact ? [k.fact] : undefined, then: 'Say the name out loud. Add anything you remember.' })),
    { do: 'Then say:', verses: [riteVerse('havamal-cattle-die')] },
    { do: 'Pour some out for them.', say: offering(), verses: [phrase('gjof-vid-gjof').verse] },
    { do: 'Put out the flame.', then: 'Or leave it a while, if you’re staying with it.', flame: 'off' as const }])
  return <Player steps={steps} title="A cup for the dead" up="kin" onDone={() => {}} end={<><h1>They were named.</h1><p className="then">If it’s heavy tonight, call someone who knew them too.</p></>} />
}
