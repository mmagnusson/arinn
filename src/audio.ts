import { useSyncExternalStore } from 'react'
import { get, type Voice } from './store.ts'

const files = import.meta.glob('../content/audio/practice/**/*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const urlOf = (k: string) => files[`../content/audio/practice/${k}.mp3`]
/** One recording: a base name with -n and -s versions, or a single file that is slowed down for slow speed. */
export type Clip = { files: string[]; pair: boolean; cues?: Record<Voice, { n: number[][]; s: number[][] }> }
/** File names are the woman's. The man's recordings have the same names in their own folder. */
const inVoice = (k: string) => get().voice === 'man' ? (k.startsWith('salka-') ? k.replace('salka-', 'steinn-') : 'steinn/' + k) : k

let S: { id: string; line: number; state: 'play' | 'load' | 'fail' } | null = null
const subs = new Set<() => void>()
const put = (s: typeof S) => { S = s; subs.forEach(f => f()) }
export const usePlaying = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, () => S)

const A = new Audio()
const cache = new Map<string, Promise<string>>()
// One build puts the recordings in a few packs, for hosts that limit how many files a page can have.
const PACK = import.meta.env.MODE === 'pack', packs = new Map<string, Promise<Record<string, string>>>()
const packOf = (key: string) => { const man = key.startsWith('steinn'), k = key.replace('steinn/', ''), p = man ? 'man-' : '', m = k.match(/^verses\/day(\d+)-([ns])$/); return p + (m ? `verses-${Math.floor((+m[1] - 1) / 10)}-${m[2]}` : k.startsWith('names/') ? 'names' : k.startsWith('w-') ? 'words' : 'lines') }
const fromPack = (k: string) => {
  const n = packOf(k); let p = packs.get(n)
  if (!p) { p = fetch(`./packs/${n}.json`).then(r => { if (!r.ok) throw new Error(n); return r.json() }); p.catch(() => packs.delete(n)); packs.set(n, p) }
  return p.then(j => new Blob([Uint8Array.from(atob(j[k]), c => c.charCodeAt(0))], { type: 'audio/mpeg' }))
}
const load = (k: string) => {
  let p = cache.get(k)
  if (!p) {
    p = (PACK ? fromPack(k) : fetch(urlOf(k)).then(r => { if (!r.ok) throw new Error(k); return r.blob() })).then(b => URL.createObjectURL(b.type.startsWith('audio') ? b : new Blob([b], { type: 'audio/mpeg' })))
    p.catch(() => cache.delete(k)); cache.set(k, p)
  }
  return p
}
const name = (c: Clip, i: number, slow: boolean) => inVoice(c.files[i]) + (c.pair ? (slow ? '-s' : '-n') : '')
export const warm = (c?: Clip) => { if (c) c.files.forEach((_, i) => { load(name(c, i, get().slow)).catch(() => {}) }) }

let run = 0, blessed = false, timer = 0
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
export function stop() { run++; clearInterval(timer); A.pause(); put(null) }

/** Play a whole clip, or just one line of it. */
export async function play(id: string, c: Clip, line: number | null = null) {
  if (S && S.id === id && line === null && S.state === 'play') return stop()
  stop(); const me = ++run, slow = get().slow
  // Phones only allow sound that starts inside a tap, so wake the player before anything loads.
  if (!blessed) { A.src = SILENT; A.play().then(() => { blessed = true }).catch(() => {}) }
  put({ id, line: line ?? 0, state: 'load' })
  try {
    const list = c.cues ? [0] : line === null ? c.files.map((_, i) => i) : [line]
    for (const i of list) {
      const u = await load(name(c, i, slow)); if (me !== run) return
      A.src = u; A.playbackRate = slow && !c.pair ? 0.7 : 1
      const q = c.cues?.[get().voice][slow ? 's' : 'n'], from = q && line !== null ? Math.max(0, q[line][0] - 0.03) : 0
      const end = q && line !== null ? q[line][1] + 0.12 : Infinity
      if (A.readyState < 1) await new Promise(r => A.addEventListener('loadedmetadata', r, { once: true }))
      if (me !== run) return
      if (from) A.currentTime = from
      await A.play(); if (me !== run) return
      put({ id, line: line ?? (c.cues ? 0 : i), state: 'play' })
      await new Promise<void>(r => {
        const fin = () => { clearInterval(timer); A.removeEventListener('ended', fin); r() }
        A.addEventListener('ended', fin)
        timer = window.setInterval(() => {
          if (me !== run) return fin()
          if (A.currentTime >= end) { A.pause(); return fin() }
          if (q && line === null) { let x = 0; q.forEach((w, y) => { if (A.currentTime >= w[0] - 0.05) x = y }); if (S && S.line !== x) put({ id, line: x, state: 'play' }) }
        }, 60)
      })
      if (me !== run) return
    }
    put(null)
  } catch { if (me === run) { put({ id, line: line ?? 0, state: 'fail' }); setTimeout(() => { if (me === run) put(null) }, 2500) } }
}
