import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { icons } from './art.tsx'
import { feasts, nameClip, plain, poemList, poems, powers, questions, spoken, type Poem, type PoemStanza } from './content.ts'
import { get, set, useStore } from './store.ts'
import { Claims, go, LABELS, LangSwitch, Play, Screen, Seg, Tag } from './ui.tsx'
import type { Label } from './content.ts'

export const usePoems = () => { const [p, setP] = useState<Poem[] | null | 'fail'>(null); useEffect(() => { let on = true; poems().then(x => { if (on) setP(x) }).catch(() => { if (on) setP('fail') }); return () => { on = false } }, []); return p }
let tab: 'poems' | 'powers' | 'questions' | 'saved' = 'poems', query = ''
const num = (s: PoemStanza) => s.n ?? s.b ?? 0
const key = (p: string, s: PoemStanza) => `${p}:${s.n ?? 'b' + s.b}`

export function LoreScreen() {
  const [t, setT] = useState(tab), [q, setQ] = useState(query), dq = useDeferredValue(q.trim()), all = usePoems(), s = useStore()
  tab = t; query = q
  const hits = useMemo(() => {
    if (dq.length < 2 || !Array.isArray(all)) return null
    const m = dq.match(/^(\D+?)\s*(\d+)$/), w = plain(dq).split(/[^a-z0-9]+/).filter(Boolean).map(k => [...new Set([k, k.replace(/d/g, 'th')])])
    const near = (x: string, ks: string[]) => { const y = ' ' + plain(x).replace(/[^a-z0-9]+/g, ' '); return ks.some(k => y.includes(' ' + k)) }
    // Match from the start of a word. Bellows writes th where most now write d: Othin, Mithgarth.
    const ok = (x: string) => w.length > 0 && w.every(ks => near(x, ks))
    const out: { h: string; t: string; x: string }[] = []
    if (m) for (const p of all) if (plain(p.title).startsWith(plain(m[1].trim()))) { const z = p.stanzas.find(k => k.n === +m[2]); if (z) out.push({ h: `poem-${p.id}.${z.n}`, t: `${p.title} ${z.n}`, x: z.on.join(' ') }) }
    for (const p of powers) if (ok(p.name + ' ' + p.on + ' ' + p.line)) out.push({ h: 'power-' + p.id, t: p.name, x: p.line })
    for (const k of questions) if (ok(k.q + ' ' + k.short + k.claims.map(c => c.text).join(' '))) out.push({ h: 'question-' + k.id, t: k.q, x: k.short })
    for (const [, f] of Object.entries(feasts)) if (ok(f.name + ' ' + f.on)) out.push({ h: 'feasts', t: f.name, x: f.line })
    for (const p of all) for (const z of p.stanzas) { const e = (z.en ?? []).join(' '), o = z.on.join(' '); if (ok(e) || ok(o)) { const src = ok(e) ? (z.en ?? []) : z.on; out.push({ h: `poem-${p.id}.${z.n ?? 'b' + z.b}`, t: `${p.title} ${num(z)}`, x: src.find(l => near(l, w[0])) ?? src[0] }) } }
    return out
  }, [dq, all])
  return <Screen title="Lore"><div className="pad">
    <label className="find"><span className="vh">Search the lore</span><input id="q" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search: friend, Odin, Hávamál 77" /></label>
    {q.trim().length > 1 ? <div className="res">{all === 'fail' ? <p>The poems didn’t load. Close the app and open it again.</p> : !hits ? <p>Loading the poems…</p> : hits.length === 0 ? <p>Nothing found. Accents don’t matter, so “havamal” works. The Bellows translation uses older words, so try another one.</p> : <><p className="fine">{hits.length} found{hits.length > 60 ? ', first 60 shown' : ''}</p>{hits.slice(0, 60).map((h, i) => <button type="button" key={i} onClick={() => go(h.h)}><b>{h.t}</b><span>{h.x}</span></button>)}</>}</div> : <>
      <Seg label="Section" value={t} onPick={setT} opts={[['poems', 'Poems'], ['powers', 'Powers'], ['questions', 'Questions'], ['saved', 'Saved']]} />
      {t === 'poems' && <><p className="fine">{poemList.length} poems from the Poetic Edda, complete, in Old Norse and in Henry Adams Bellows’ 1923 English.</p><div className="books">{Array.isArray(all) ? all.map(p => <button type="button" key={p.id} onClick={() => go('poem-' + p.id)}><b lang="non">{p.title}</b><span>{p.english}, {p.stanzas.length} stanzas</span><p>{p.about}</p></button>) : <p>{all === 'fail' ? 'The poems didn’t load. Close the app and open it again.' : 'Loading the poems…'}</p>}</div></>}
      {t === 'powers' && <><p className="fine">Not a ranking, and not everyone. Each household chooses whom it hails.</p><div className="pw">{powers.map(p => <button type="button" key={p.id} onClick={() => go('power-' + p.id)}><b>{p.name}</b><span>{p.line}</span></button>)}</div></>}
      {t === 'questions' && <><div className="labs">{(Object.keys(LABELS) as Label[]).map(l => <p key={l}><Tag l={l} /> {LABELS[l][1]}</p>)}</div><div className="books">{questions.map(k => <button type="button" key={k.id} onClick={() => go('question-' + k.id)}><b>{k.q}</b><span>{k.short}</span></button>)}</div></>}
      {t === 'saved' && (s.saved.length === 0 ? <p className="lead">Tap the star beside a stanza to keep it here.</p> : <div className="res">{s.saved.map(k => { const [p, n] = k.split(':'), po = Array.isArray(all) ? all.find(x => x.id === p) : undefined, z = po?.stanzas.find(x => key(p, x) === k); return z && <button type="button" key={k} onClick={() => go(`poem-${p}.${n}`)}><b>{po!.title} {num(z)}</b><span>{(z.en ?? z.on)[0]}</span></button> })}</div>)}
    </>}
  </div></Screen>
}

export function PoemScreen({ id, at }: { id: string; at?: string }) {
  const all = usePoems(), s = useStore(), p = Array.isArray(all) ? all.find(x => x.id === id) : undefined, [j, setJ] = useState(''), box = useRef<HTMLDivElement>(null)
  const jump = (n: string) => { const e = box.current?.querySelector(`[data-n="${n}"]`); e?.scrollIntoView({ block: 'start' }); e?.classList.add('hit'); setTimeout(() => e?.classList.remove('hit'), 2200) }
  useEffect(() => { if (p && at) requestAnimationFrame(() => jump(at)) }, [p, at])
  return <Screen title={p?.title ?? 'Poem'} on={p?.english} up="lore"><div className="pad" ref={box}>
    {!p ? <p>{all === 'fail' ? 'The poem didn’t load. Close the app and open it again.' : 'Loading…'}</p> : <>
      <p className="lead">{p.about}</p>
      <div className="sw"><LangSwitch /><form className="jump" onSubmit={e => { e.preventDefault(); jump(j) }}><label>Stanza <input id="jump" inputMode="numeric" value={j} onChange={e => setJ(e.target.value.replace(/\D/g, ''))} aria-label="Go to stanza" /></label><button>Go</button></form></div>
      {p.stanzas.map((z, i) => { const k = key(id, z), v = z.n ? spoken.get(`${id}:${z.n}`) : undefined, on = s.saved.includes(k); return <section className="sz" key={i} data-n={z.n ?? 'b' + z.b}>
        <header><b>{z.n ?? `Bellows ${z.b}`}</b>{z.who && <span>{z.who} speaks</span>}<i>{v && <Play small id={'z' + v.key} clip={v.clip!} label={`${p.title} ${z.n}`} />}<button type="button" className={'ib st' + (on ? ' on' : '')} aria-pressed={on} aria-label={`Save stanza ${num(z)}`} onClick={() => set({ saved: on ? get().saved.filter(x => x !== k) : [...get().saved, k] })}>{icons.star}</button></i></header>
        {(s.lang !== 2 || !z.en) && <p className="on" lang="non">{z.on.map((l, y) => <span key={y}>{l}</span>)}</p>}
        {s.lang !== 0 && (z.en ? <p className="en">{z.en.map((l, y) => <span key={y}>{l}</span>)}</p> : <p className="fine">Bellows has no matching stanza here.</p>)}
        <small>{z.hg ? 'Old Norse from Hildebrand and Gering, in their older spelling. ' : ''}{z.en && (z.bs || (z.n && z.b !== z.n)) ? `Bellows ${z.bs ?? z.b}. ` : ''}{z.note?.replace(/'/g, '’')}</small></section> })}
      <p className="fine">Old Norse: Guðni Jónsson’s edition, from Heimskringla.no. English: Bellows, 1923. The two editions divide some stanzas differently, so a Bellows number is shown where it isn’t the same. A computer paired them, and Claude read through every pair that didn’t clearly match.</p></>}
  </div></Screen>
}
export function PowerScreen({ id }: { id: string }) {
  const p = powers.find(x => x.id === id) ?? powers[0], c = nameClip(p.on), all = usePoems()
  return <Screen title={p.name} on={p.on} up="lore"><div className="pad">
    <div className="fh"><p className="lead">{p.line}</p>{c && <Play id={'pw-' + p.id} clip={c} label={p.on} />}</div>
    <h2>What the sources say</h2><Claims list={p.claims} />
    <div className="card green"><b className="when">{p.hail}</b><p>A modern hail, for the cup or the bowl.</p></div>
    {p.poems.length > 0 && Array.isArray(all) && <><h2>Read more</h2><div className="chips">{p.poems.map(k => <button type="button" key={k} onClick={() => go('poem-' + k)}>{all.find(x => x.id === k)?.title}</button>)}</div></>}
    <button type="button" className="main" onClick={() => { set({ blot: { ...get().blot, powers: [p.id] } }); go('blot') }}><span>Plan a blót for {p.name.replace(/^The /, 'the ')}</span></button>
  </div></Screen>
}
export function QuestionScreen({ id }: { id: string }) {
  const k = questions.find(x => x.id === id) ?? questions[0], i = questions.indexOf(k), n = questions[(i + 1) % questions.length]
  return <Screen title="Question" up="lore"><div className="pad"><h2 className="big">{k.q}</h2><p className="lead">{k.short}</p><Claims list={k.claims} /><button type="button" className="line" onClick={() => go('question-' + n.id)}>Next: {n.q}</button><p className="fine">A draft answer. If you think it’s wrong, leave a note.</p></div></Screen>
}
