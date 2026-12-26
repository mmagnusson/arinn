import { useEffect, useMemo, useState } from 'react'
import { warm } from './audio.ts'
import { Hall, hourOf, MoonIcon } from './art.tsx'
import { moonAge, moonName } from './astro.ts'
import { dailyVerse, feasts, nameClip, nights, phrase, weekdays } from './content.ts'
import { addDays, day, daysBetween, upcoming } from './feasts.ts'
import { get, isEvening, logDay, now, set, today, useStore } from './store.ts'
import { go, LangSwitch, Lines, Play, Screen, SpeedSwitch, Tools, VoiceSwitch } from './ui.tsx'

export const inDays = (n: number) => n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`
export function Today() {
  const s = useStore(), t = today(), d = now(), eve = isEvening(), log = s.days[t] ?? {}, age = useMemo(() => moonAge(d), [t])
  const base = Math.max(0, daysBetween(s.start, t)), [off, setOff] = useState(0), v = dailyVerse(base + off)
  const f = useMemo(() => upcoming(t, s.reck, s.weekend, s.own)[0], [t, s.reck, s.weekend, s.own])
  const [w, means] = weekdays[d.getDay()], kept = eve ? log.e : log.m, [open, setOpen] = useState(false)
  const kin = s.kin.filter(k => k.md === t.slice(5)), last30 = Array.from({ length: 30 }, (_, i) => addDays(t, i - 29))
  const n30 = last30.filter(x => s.days[x]?.m || s.days[x]?.e).length, wc = nameClip(w.toLowerCase())
  useEffect(() => { warm(v.clip) }, [v.key, s.slow, s.voice])
  const night = s.path.length < 9 ? nights.find(n => !s.path.includes(n.night)) : undefined
  return <Screen className="today">
    <section className="hero" data-dark={['dusk', 'night'].includes(hourOf(d.getHours())) || undefined}>
      <Hall hour={hourOf(d.getHours())} age={age} lit={!!(log.m || log.e)} />
      <div className="htop"><div><h1 lang="non">{eve ? 'Heil nótt!' : 'Heill dagr!'}</h1><p>{eve ? 'Hail, night!' : 'Hail, day!'}</p></div><Tools /></div>
    </section>
    <div className="strip">
      <div className="wd"><b lang="non">{w}</b><span>{means}, {d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</span></div>
      {wc && <Play small id="weekday" clip={wc} label={w} />}
      <button type="button" className="mn" onClick={() => go('feasts')}><MoonIcon age={age} /><span>{moonName(age)}</span></button>
    </div>
    {s.pretend && <p className="warn">Testing as {d.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}. <button type="button" className="lk" onClick={() => set({ pretend: '' })}>Back to now</button></p>}

    <section className="go">
      <button type="button" className="main" onClick={() => go('rite')}><span>{kept ? 'Keep it again' : eve ? 'Begin the evening rite' : 'Begin the morning rite'}</span><small>{kept ? 'You kept this one today' : 'About 90 seconds'}</small></button>
      <button type="button" className="line" onClick={() => go('short')}>No time? Light it, say one line, put it out</button>
    </section>

    {f && <button type="button" className="next" onClick={() => go('feast-' + (f.own ? 'own' : f.id) + '-' + f.date)}><b>{f.name ?? feasts[f.id].name}</b><span>{inDays(daysBetween(t, f.date))}, {day(f.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span></button>}
    {kin.map(k => <button type="button" key={k.id} className="next kin" onClick={() => go('kin')}><b>{k.name}</b><span>is remembered today. {k.fact}</span></button>)}

    <section className="verse">
      <header><div><h2>{v.title}</h2><p>{off === 0 ? 'Today’s verse' : `Day ${v.day} of 90`}, {v.theme.toLowerCase()}</p></div><Play id={v.key} clip={v.clip!} label={v.title} /></header>
      <Lines v={v} id={v.key} />
      <p className="ctx">{v.context}</p>
      <div className="deed"><b>Today’s deed</b><p>{v.deed}</p>
        {off === 0 && (log.deed ? <p className="mine">Yours: “{log.deed}” {log.done === 'yes' ? 'Done.' : ''} <button type="button" className="lk" onClick={() => logDay({ deed: '', done: undefined })}>Clear</button></p>
          : <button type="button" className="line" onClick={() => logDay({ deed: v.deed })}>I’ll do this one</button>)}
        {off === 0 && log.deed && log.done !== 'yes' && <button type="button" className="line" onClick={() => logDay({ done: 'yes' })}>It’s done</button>}</div>
      <div className="sw"><LangSwitch /><SpeedSwitch /><VoiceSwitch /></div>
      <button type="button" className="lk" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'} the 1923 Bellows translation</button>
      {open && <p className="bel">{v.more!.english.bellows.map((x, i) => <span key={i}>{x}</span>)}</p>}
      <button type="button" className="lk" onClick={() => go(`poem-${v.poem}.${v.n}`)}>Read it in the full poem</button>
      <div className="pn"><button type="button" onClick={() => setOff(off - 1)} disabled={base + off <= 0}>Day before</button><span>{off !== 0 && <button type="button" className="lk" onClick={() => setOff(0)}>Today</button>}</span><button type="button" onClick={() => setOff(off + 1)}>Day after</button></div>
    </section>

    {night && <section className="path"><h2>Nine nights at the hearth</h2><p>New to this, or starting over? One small act and one old line each night.</p>
      <div className="nine" aria-label={`${s.path.length} of 9 nights kept`}>{nights.map(n => <i key={n.night} className={s.path.includes(n.night) ? 'on' : n.night === night.night ? 'cur' : ''}>{n.night}</i>)}</div>
      <button type="button" className="main sm" onClick={() => go('night-' + night.night)}><span>Night {night.night}: {night.title}</span><small lang="non">{phrase(night.phrase).old_norse}</small></button></section>}

    <section className="kept"><h2>The last thirty days</h2><p>{n30 === 0 ? 'Nothing here yet. It fills in as you keep the rite.' : `You kept the hearth on ${n30} of them. A missed day is only a missed day.`}</p>
      <div className="dots" role="img" aria-label={`${n30} of the last 30 days kept`}>{last30.map(x => <i key={x} className={(s.days[x]?.m ? 'm ' : '') + (s.days[x]?.e ? 'e' : '')} />)}</div></section>
  </Screen>
}

export function NightScreen({ n }: { n: number }) {
  const s = useStore(), x = nights.find(k => k.night === n) ?? nights[0], p = phrase(x.phrase), done = s.path.includes(x.night)
  return <Screen title={`Night ${x.night} of nine`} up="today">
    <article className="pad"><h2 className="big">{x.title}</h2><p className="lead">{x.read}</p>
      <div className="card green"><div className="v"><Lines v={p.verse} id={p.id} big /><Play id={p.id} clip={p.verse.clip!} label={p.old_norse} /></div><p className="src">{p.verse.title}. {p.use}.</p></div>
      <div className="deed"><b>Tonight</b><p>{x.act}</p>{x.night === 9 && <button type="button" className="line" onClick={() => go('blot')}>Open the blót builder</button>}</div>
      <button type="button" className={'main' + (done ? ' off' : '')} onClick={() => { set({ path: done ? get().path.filter(k => k !== x.night) : [...get().path, x.night] }); if (!done) go('today') }}><span>{done ? 'Mark as not kept' : 'I kept this night'}</span></button>
      <div className="pn"><button type="button" disabled={x.night === 1} onClick={() => go('night-' + (x.night - 1))}>Night before</button><span /><button type="button" disabled={x.night === 9} onClick={() => go('night-' + (x.night + 1))}>Night after</button></div>
    </article></Screen>
}
