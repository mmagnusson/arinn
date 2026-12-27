import { useEffect, useState } from 'react'
import { icons } from './art.tsx'
import { play, stop } from './audio.ts'
import { hearth, phrase } from './content.ts'
import { addDays } from './feasts.ts'
import { ReckPick } from './feasts-screen.tsx'
import { backup, get, now, restore, set, storage, today, uid, useStore, wipe, type Voice } from './store.ts'
import { copy, go, LangSwitch, Screen, Seg, Sheet, SpeedSwitch, VoiceSwitch } from './ui.tsx'
import { upcoming } from './feasts.ts'

const loc = (d: Date) => { const p = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}` }
export function SettingsScreen() {
  const s = useStore(), [paste, setPaste] = useState(''), [msg, setMsg] = useState(''), [sure, setSure] = useState(false)
  const f = upcoming(addDays(today(), 1), s.reck, s.weekend, s.own)[0]
  return <Screen title="Settings" up="today"><div className="pad">
    <h2>Reading</h2><LangSwitch /><SpeedSwitch /><VoiceSwitch /><Seg label="Text size" value={s.size} onPick={v => set({ size: v })} opts={[[0, 'Normal'], [1, 'Large'], [2, 'Larger']]} />
    <h2>Words you say when you give</h2><p className="fine">Used in the evening rite and the blót. Make them your household’s.</p>
    <textarea id="offer" className="ta" rows={3} aria-label="Offering words" value={s.offering || hearth.offering.join('\n')} onChange={e => set({ offering: e.target.value })} />{s.offering && <button type="button" className="lk" onClick={() => set({ offering: '' })}>Use the original words</button>}
    <h2>How you count the year</h2><ReckPick />
    <h2>Testing</h2><p className="fine">Set the app to another day or hour, to see the evening rite, a feast or a full moon.</p>
    <label className="fld">Pretend it’s<input id="pretend" type="datetime-local" value={loc(now())} onChange={e => set({ pretend: e.target.value })} /></label>
    <div className="chips"><button type="button" onClick={() => { set({ pretend: today() + 'T07:30' }); go('today') }}>This morning</button><button type="button" onClick={() => { set({ pretend: today() + 'T20:30' }); go('today') }}>Tonight</button>{f && <button type="button" onClick={() => { set({ pretend: f.date + 'T18:00' }); go('today') }}>The next feast</button>}<button type="button" onClick={() => set({ pretend: '' })} disabled={!s.pretend}>Back to now</button></div>
    <button type="button" className="line" onClick={() => { set({ seen: false }); go('today') }}>See the welcome screens again</button>
    <h2>Your copy</h2><p className="fine">{storage ? 'Everything stays on this device. Nothing is sent anywhere.' : 'This browser won’t let the app save anything.'} Copy it somewhere safe, or move it to another phone.</p>
    <button type="button" className="line" onClick={e => copy(backup(), e.currentTarget)}>Copy everything as text</button>
    <textarea id="paste" className="ta" rows={2} aria-label="Paste a copy to restore" placeholder="Paste a copy here to restore it" value={paste} onChange={e => setPaste(e.target.value)} />
    <button type="button" className="line" disabled={!paste.trim()} onClick={() => { const ok = restore(paste.trim()); setMsg(ok ? 'Restored.' : 'That doesn’t look like a copy from this app.'); if (ok) setPaste('') }}>Restore</button>{msg && <p role="status">{msg}</p>}
    {sure ? <p className="undo">Erase everything, including your roll of names? This can’t be undone. <button type="button" className="line red" onClick={() => { wipe(); go('today') }}>Erase it all</button> <button type="button" className="line" onClick={() => setSure(false)}>Keep it</button></p> : <button type="button" className="line red" onClick={() => setSure(true)}>Erase everything</button>}
    {import.meta.env.MODE !== 'pack' && <><h2>Updates</h2><p className="fine">Arinn opens from a copy saved on this phone, so it works offline. This fetches the newest one, and may ask you to sign in.</p><button type="button" className="line" onClick={() => { location.href = './update' }}>Get the latest version</button></>}
    <h2>About this version</h2><p>Arinn is Old Norse for hearth. This is a first test version. The verses, notes, answers and rites are drafts, and no fluent reader has checked the Old Norse or the voices.</p>
    <p className="fine">Old Norse: Guðni Jónsson, from Heimskringla.no, and Hildebrand and Gering. English: Henry Adams Bellows, 1923, and Arinn’s own plain drafts. Voices: Piper’s Icelandic voices Salka and Steinn, trained on the Talrómur recordings from Reykjavík University (CC BY 4.0). Fonts: EB Garamond, Archivo and Noto Sans Runic (Open Font License).</p>
  </div></Screen>
}

/** Notes for whoever is building this. Each one remembers which screen it was written on. */
export function Notes() {
  const s = useStore(), [open, setOpen] = useState(false), [t, setT] = useState(''), [where, setWhere] = useState('')
  useEffect(() => { const f = () => { const h = location.hash.slice(1) || 'today', n = document.querySelector('main h1')?.firstChild?.textContent ?? ''; setWhere(h === 'today' ? 'Today' : `${n} (${h})`); setOpen(true) }; addEventListener('arinn-note', f); return () => removeEventListener('arinn-note', f) }, [])
  if (!open) return null
  const add = () => { if (t.trim()) { set({ notes: [...get().notes, { id: uid(), where, text: t.trim(), at: today() }] }); setT('') } }
  return <Sheet title="Notes on the app" onClose={() => { add(); setOpen(false) }}>
    <label className="fld">About: {where}<textarea id="note" rows={3} value={t} onChange={e => setT(e.target.value)} placeholder="What’s wrong, missing or good here?" /></label>
    <button type="button" className="main" disabled={!t.trim()} onClick={add}><span>Save the note</span></button>
    {s.notes.length > 0 && <><ul className="nts">{s.notes.map(n => <li key={n.id}><b>{n.where}</b><p>{n.text}</p><button type="button" className="lk" onClick={() => set({ notes: get().notes.filter(x => x.id !== n.id) })}>Remove</button></li>)}</ul>
      <button type="button" className="line" onClick={e => copy('My notes on the Arinn test app:\n' + s.notes.map(n => `- ${n.where}: ${n.text}`).join('\n'), e.currentTarget)}>Copy all notes, to paste into our chat</button></>}
  </Sheet>
}

export function Welcome() {
  const [i, setI] = useState(0), [picked, setPicked] = useState<Voice | null>(null), first = phrase('heill-dagr').verse
  const hear = (v: Voice) => { stop(); set({ voice: v }); setPicked(v); play('wel-' + v, first.clip!) }
  const end = (h: string) => { set({ seen: true }); go(h) }
  return <main className="wel" id="main">
    <svg className="wf" viewBox="0 0 120 150" aria-hidden="true"><path d="M60 10c10 30 40 46 40 80a40 40 0 0 1-80 0c0-20 12-29 19-46 8 10 11 18 12 26 9-16 13-36 9-60z" fill="#e8b23a" /><path d="M60 66c5 15 20 22 20 40a20 20 0 0 1-40 0c0-13 12-22 20-40z" fill="#fff3cc" /><path d="M22 132h76l-9 14H31z" fill="#fff" /></svg>
    {i === 0 && <><h1>Arinn</h1><p className="lead">A hearth to come home to. A short rite morning and evening, a verse, your dead, and the feasts of the year.</p><p>Read it in Old Norse, English or both.</p><LangSwitch /><button type="button" className="gold" onClick={() => setI(1)}>Next</button></>}
    {i === 1 && <><h1>Who should read to you?</h1><p className="lead">Tap a voice to hear it say <span lang="non">{first.on[0]}</span></p>
      <div className="vo" role="group" aria-label="Voice">{([['woman', 'A woman'], ['man', 'A man']] as const).map(([v, t]) => <button type="button" key={v} aria-pressed={picked === v} onClick={() => hear(v)}>{icons.play}<b>{t}</b></button>)}</div>
      <p>Both are computer voices. You can switch any time.</p><button type="button" className="gold" disabled={!picked} onClick={() => { stop(); setI(2) }}>Next</button></>}
    {i === 2 && <><h1>When is Yule?</h1><p className="lead">Heathens count the year in different ways. Pick yours. You can change it later.</p><ReckPick /><button type="button" className="gold" onClick={() => setI(3)}>Next</button></>}
    {i === 3 && <><h1>Where are you starting?</h1><button type="button" className="gold" onClick={() => end('night-1')}>I’m new. Take me through nine nights</button><button type="button" className="ghost" onClick={() => end('today')}>I have a practice already</button><p>There are no accounts, no ads and no streaks to lose. What you write stays on this device.</p></>}
  </main>
}
