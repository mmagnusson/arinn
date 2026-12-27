import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/eb-garamond/latin-500.css'
import '@fontsource/eb-garamond/latin-600.css'
import '@fontsource/eb-garamond/latin-ext-500.css'
import '@fontsource/eb-garamond/latin-ext-600.css'
import '@fontsource/archivo/latin-400.css'
import '@fontsource/archivo/latin-600.css'
import '@fontsource/archivo/latin-ext-400.css'
import '@fontsource/archivo/latin-ext-600.css'
import '../design/tokens.css'
import './runic.css'
import './styles.css'
import { icons } from './art.tsx'
import { stop } from './audio.ts'
import { BlotScreen, LeadScreen } from './blot.tsx'
import { FeastScreen, FeastsScreen } from './feasts-screen.tsx'
import { KinScreen, MinniScreen } from './kin.tsx'
import { LoreScreen, PoemScreen, PowerScreen, QuestionScreen } from './lore.tsx'
import { NorseScreen, PhraseScreen } from './norse.tsx'
import { RiteScreen } from './player.tsx'
import { Notes, SettingsScreen, Welcome } from './settings.tsx'
import { useStore } from './store.ts'
import { NightScreen, Today } from './today.tsx'
import { go } from './ui.tsx'

const TABS = [['today', 'Today'], ['feasts', 'Feasts'], ['kin', 'Kin'], ['lore', 'Lore'], ['norse', 'Old Norse']] as const
const PARENT: Record<string, string> = { feast: 'feasts', blot: 'feasts', poem: 'lore', power: 'lore', question: 'lore', phrase: 'norse', night: 'today', settings: 'today' }
const read = () => location.hash.slice(1) || 'today'

function App() {
  const s = useStore(), [h, setH] = useState(read)
  useEffect(() => { const f = () => { stop(); setH(read()) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  useEffect(() => { document.documentElement.dataset.size = String(s.size) }, [s.size])
  // Phones keep the page open for days, so look at the clock again when the app comes back.
  const [, tick] = useState(0); useEffect(() => { const f = () => { if (!document.hidden) tick(n => n + 1) }; document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f) }, [])
  if (!s.seen) return <Welcome />
  const cut = h.indexOf('-'), a = cut < 0 ? h : h.slice(0, cut), b = cut < 0 ? '' : h.slice(cut + 1)
  const full = ['rite', 'short', 'lead', 'minni'].includes(a)
  const view = () => {
    switch (a) {
      case 'rite': return <RiteScreen />
      case 'short': return <RiteScreen short />
      case 'lead': return <LeadScreen />
      case 'minni': return <MinniScreen />
      case 'night': return <NightScreen key={b} n={+b} />
      case 'feasts': return <FeastsScreen />
      case 'feast': return <FeastScreen key={b} id={b.slice(0, -11)} date={b.slice(-10)} />
      case 'blot': return <BlotScreen />
      case 'kin': return <KinScreen />
      case 'lore': return <LoreScreen />
      case 'poem': { const [p, n] = b.split('.'); return <PoemScreen key={p} id={p} at={n} /> }
      case 'power': return <PowerScreen key={b} id={b} />
      case 'question': return <QuestionScreen key={b} id={b} />
      case 'norse': return <NorseScreen />
      case 'phrase': return <PhraseScreen key={b} id={b} />
      case 'settings': return <SettingsScreen />
      default: return <Today />
    }
  }
  return <>{view()}{!full && <nav aria-label="Main">{TABS.map(([k, t]) => <button type="button" key={k} aria-current={(PARENT[a] ?? a) === k ? 'page' : undefined} onClick={() => go(k)}>{icons[k]}<span>{t}</span></button>)}</nav>}<Notes /></>
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
// The test link in Claude can't keep an offline copy, so only the hosted app does.
if (import.meta.env.PROD && import.meta.env.MODE !== 'pack' && 'serviceWorker' in navigator) {
  // "?new" means the reader just asked for the latest version: reload once it has been saved.
  const fresh = location.search === '?new'
  if (fresh) { history.replaceState(null, '', './'); navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }) }
  navigator.serviceWorker.register('./sw.js').then(r => { if (fresh) return r.update() }).catch(() => {})
}
