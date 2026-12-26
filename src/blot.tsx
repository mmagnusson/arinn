import { useMemo, useState } from 'react'
import { blot, hearing, phrase, powers, riteVerse } from './content.ts'
import { offering, Player, type Step } from './player.tsx'
import { get, set, useStore, type Blot, type Kin } from './store.ts'
import { copy, go, Screen, Seg } from './ui.tsx'

const occ = (b: Blot) => blot.occasions.find(o => o.id === b.occasion) ?? blot.occasions[0]
export const chosen = (b: Blot) => (b.powers.length ? b.powers : occ(b).powers).map(id => powers.find(p => p.id === id)!).filter(Boolean)
export const need = (b: Blot) => [b.place === 'in' ? 'A candle or a hearth' : 'A fire, or a lantern', 'A cup or horn, and enough ' + b.drink.toLowerCase(), 'A bowl for the offering', 'Something to eat together', ...(b.place === 'out' ? ['Water or sand for the fire'] : [])]

export function order(b: Blot, kin: Kin[]): Step[] {
  const o = occ(b), ps = chosen(b), names = b.people.map(n => n.trim()).filter(Boolean), solo = names.length < 2
  const lead = solo ? undefined : names[0] + ' leads', who = (i: number) => solo ? undefined : names[i % names.length]
  const mem = b.occasion === 'memory' && b.memory.trim(), dead = kin.map(k => k.name).slice(0, 6), P = (id: string) => phrase(id).verse
  const st: Step[] = [
    { who: lead, do: solo ? 'Light the flame. Be still for three breaths.' : 'Come close. Light the flame. Be still for three breaths.', flame: 'on' },
    { who: lead, do: 'Ask for quiet.', verses: [hearing], then: 'The opening words of Völuspá.' },
    { who: lead, do: 'Set the place apart.', say: ['This place is set apart for as long as we’re here.', 'Leave your quarrels at the edge of it.'] },
    { who: lead, do: 'Hail them all.', verses: solo ? [P('heilir-aesir')] : undefined, allVerse: solo ? undefined : P('heilir-aesir') },
  ]
  if (b.full) st.push({ who: who(1), do: 'Say the old prayer.', verses: [riteVerse('sigrdrifumal-hail-day'), riteVerse('sigrdrifumal-hail-gods')] })
  st.push({ who: lead, do: 'Say why you’ve come.', say: mem ? [`We’re here for ${mem}.`, 'We’ll say that name tonight.'] : [o.why] })
  st.push({ who: lead, do: `Fill the cup with ${b.drink.toLowerCase()}. This is the first cup.`, then: 'For the gods and powers. Each one gets a hail and a sip.' })
  ps.forEach((p, i) => st.push({ who: who(i), do: `Raise it to ${/^The /.test(p.name) ? p.name.replace('The', 'the') : p.name}.`, say: [p.hail], all: solo ? undefined : 'Hail!', ...(['frey', 'njord'].includes(p.id) ? (solo ? { verses: [P('til-ars-ok-fridar')] } : { all: undefined, allVerse: P('til-ars-ok-fridar') }) : {}) }))
  if (b.full && !solo) st.push({ who: 'Each in turn', do: 'The open cup.', say: ['Give thanks, tell a short story, or hail someone.'], then: 'Anyone can pass. Don’t swear an oath here unless you mean to keep it.' })
  st.push({ who: solo ? undefined : 'Each in turn', do: 'The cup for the dead.', say: [solo ? 'Name someone, and one true thing about them.' : 'Name one of your dead, and one true thing about them.'], then: mem ? `Begin with ${mem}.` : dead.length ? 'From your roll: ' + dead.join(', ') + '.' : undefined, ...(solo ? { verses: [P('deyr-fe')] } : { allVerse: P('deyr-fe') }) })
  st.push({ who: solo ? undefined : who(names.length - 1), do: 'Pour what’s left into the bowl.', say: offering(), ...(solo ? { verses: [P('gjof-vid-gjof')] } : { allVerse: P('gjof-vid-gjof') }) })
  st.push({ who: solo ? undefined : 'Everyone', do: 'Eat together.', verses: [P('gefendr-heilir')], then: solo ? 'Leave some of it for them.' : 'Say it to whoever cooked. Leave some for them.' })
  st.push({ who: lead, do: 'Close it, and put out the flame.', say: ['The cup is empty and the gift is given.', 'This place is open again.'], then: 'Pour the bowl outside, at the foot of a tree or on open ground.', flame: 'off' })
  st.push({ who: solo ? undefined : 'At the door', do: solo ? 'Say it at your own door.' : 'Say it to each person as they leave.', verses: [P('heill-thu-farir')] })
  return st
}
const mins = (b: Blot) => { const n = Math.max(1, b.people.filter(x => x.trim()).length); return Math.round((5 + chosen(b).length * 0.7 + (n > 1 ? n * (b.full ? 2.2 : 1) : 1) + (b.full ? 2 : 0)) / 5) * 5 || 5 }
export const asText = (b: Blot, kin: Kin[]) => `BLÓT: ${occ(b).name}\n\nBring:\n${need(b).map(x => '- ' + x).join('\n')}\n\n` + order(b, kin).map((s, i) => [`${i + 1}. ${s.do}${s.who ? ` (${s.who})` : ''}`, ...(s.say ?? []).map(x => '   ' + x), ...(s.verses ?? []).flatMap(v => v.on.map((o, j) => `   ${o}  |  ${v.en[j]}`)), ...(s.all ? [`   Everyone: ${s.all}`] : []), ...(s.allVerse ? [`   Everyone: ${s.allVerse.on.join(' ')}  |  ${s.allVerse.en.join(' ')}`] : []), ...(s.then ? [`   ${s.then}`] : [])].join('\n')).join('\n\n') + `\n\n${blot.source}`

export function BlotScreen() {
  const s = useStore(), b = s.blot, up = (p: Partial<Blot>) => set({ blot: { ...get().blot, ...p } }), ps = chosen(b).map(p => p.id), n = Math.max(1, b.people.length)
  const [show, setShow] = useState(false), steps = useMemo(() => order(b, s.kin), [b, s.kin, s.offering])
  return <Screen title="Plan a blót" up="feasts"><div className="pad">
    <h2 id="q1">What’s it for?</h2><div className="chips" role="group" aria-labelledby="q1">{blot.occasions.map(o => <button type="button" key={o.id} aria-pressed={b.occasion === o.id} onClick={() => up({ occasion: o.id, powers: [] })}>{o.name}</button>)}</div>
    {b.occasion === 'memory' && <label className="fld">Whose name?<input id="blot-mem" value={b.memory} maxLength={60} onChange={e => up({ memory: e.target.value })} /></label>}
    <h2 id="q2">Whom will you hail?</h2><p className="fine">These are suggestions. Your household decides.</p><div className="chips" role="group" aria-labelledby="q2">{powers.map(p => <button type="button" key={p.id} aria-pressed={ps.includes(p.id)} onClick={() => { const x = ps.includes(p.id) ? ps.filter(q => q !== p.id) : [...ps, p.id]; if (x.length) up({ powers: x }) }}>{p.name}</button>)}</div>
    <h2>Who’s coming?</h2><div className="step2"><button type="button" aria-label="One fewer" disabled={n < 2} onClick={() => up({ people: n === 2 ? [] : b.people.slice(0, -1) })}>−</button><b aria-live="polite">{n === 1 ? 'Just me' : `${n} people`}</b><button type="button" aria-label="One more" disabled={n > 11} onClick={() => up({ people: [...(b.people.length ? b.people : ['']), ''] })}>+</button></div>
    {n > 1 && <><p className="fine">Add names and everyone gets a part. The first one leads.</p><div className="names">{b.people.map((p, i) => <input key={i} id={'p' + i} aria-label={`Person ${i + 1}`} placeholder={i === 0 ? 'Who leads?' : `Person ${i + 1}`} value={p} maxLength={30} onChange={e => up({ people: b.people.map((x, j) => j === i ? e.target.value : x) })} />)}</div></>}
    <h2>Where, and what’s in the cup?</h2><Seg label="Place" value={b.place} onPick={v => up({ place: v })} opts={[['in', 'Indoors'], ['out', 'Outdoors']]} />
    <div className="chips" role="group" aria-label="Drink">{['Mead', 'Ale', 'Milk', 'Juice', 'Water', 'Coffee'].map(d => <button type="button" key={d} aria-pressed={b.drink === d} onClick={() => up({ drink: d })}>{d}</button>)}</div>
    <Seg label="Length" value={b.full} onPick={v => up({ full: v })} opts={[[true, 'Full'], [false, 'Short']]} />
    <div className="card green"><b className="when">{occ(b).name}, about {mins(b)} minutes</b><p>{steps.length} steps. Bring: {need(b).join('; ').replace(/; ([A-Z])/g, (_, c) => ', ' + c.toLowerCase())}.</p></div>
    <button type="button" className="main" onClick={() => go('lead')}><span>Lead it from this phone</span><small>One step at a time</small></button>
    <button type="button" className="line" aria-expanded={show} onClick={() => setShow(!show)}>{show ? 'Hide' : 'Read'} the whole order</button>
    {show && <ol className="ord">{steps.map((x, i) => <li key={i}><b>{x.do}</b>{x.who && <em>{x.who}</em>}{x.say?.map(y => <p key={y}>{y}</p>)}{[...(x.verses ?? []), ...(x.allVerse ? [x.allVerse] : [])].map(v => <p key={v.key} lang="non" className="on">{v.on.join(' ')}</p>)}{x.all && <p>Everyone: {x.all}</p>}</li>)}</ol>}
    <button type="button" className="line" onClick={e => copy(asText(b, s.kin), e.currentTarget)}>Copy the order to print or send</button>
    <p className="fine">{blot.source}</p>
  </div></Screen>
}
export function LeadScreen() {
  const s = useStore(), [steps] = useState(() => order(s.blot, s.kin))
  return <Player steps={steps} title={occ(s.blot).name} up="blot" onDone={() => {}} end={<><h1>It’s done.</h1><p className="then">Sit a while. The rest of the night belongs to whoever is there.</p></>} />
}
