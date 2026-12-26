import { useSyncExternalStore } from 'react'
import { iso, type OwnFeast, type Reckoning } from './feasts.ts'

export type DayLog = { m?: 1; e?: 1; deed?: string; done?: 'yes' | 'no' | 'later' }
export type Kin = { id: string; name: string; rel: string; md?: string; fact: string; sample?: 1 }
export type Note = { id: string; where: string; text: string; at: string }
export type Blot = { occasion: string; powers: string[]; people: string[]; place: 'in' | 'out'; drink: string; full: boolean; memory: string }
export type Voice = 'woman' | 'man'
export type State = {
  v: 1; seen: boolean; lang: 0 | 1 | 2; slow: boolean; voice: Voice; reck: Reckoning; weekend: boolean; start: string
  days: Record<string, DayLog>; kin: Kin[]; own: OwnFeast[]; offering: string; path: number[]; known: string[]
  notes: Note[]; saved: string[]; size: 0 | 1 | 2; pretend: string; blot: Blot; runes: number[]
}
const KEY = 'arinn-app-v1'
const fresh = (): State => ({
  v: 1, seen: false, lang: 1, slow: false, voice: 'woman', reck: 'nordberg', weekend: false, start: iso(new Date()), days: {}, kin: [], own: [],
  offering: '', path: [], known: [], notes: [], saved: [], size: 0, pretend: '', runes: [],
  blot: { occasion: 'any', powers: ['odin', 'thor', 'frey'], people: [], place: 'in', drink: 'Mead', full: true, memory: '' },
})
export let storage = true
let S = fresh()
const read = (raw: string | null) => { if (raw) { const o = JSON.parse(raw); if (o && o.v === 1) S = { ...fresh(), ...o, blot: { ...fresh().blot, ...o.blot } } } }
try { read(localStorage.getItem(KEY)) } catch { storage = false }
const subs = new Set<() => void>()
export const get = () => S
export function set(p: Partial<State> | ((s: State) => Partial<State>)) {
  S = { ...S, ...(typeof p === 'function' ? p(S) : p) }
  try { localStorage.setItem(KEY, JSON.stringify(S)) } catch { storage = false }
  subs.forEach(f => f())
}
export const useStore = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, () => S)
export const backup = () => JSON.stringify(S)
export function restore(t: string): boolean {
  try { const o = JSON.parse(t); if (o?.v !== 1 || !Array.isArray(o.kin)) return false; set({ ...fresh(), ...o }); return true } catch { return false }
}
export const wipe = () => set(fresh())
export const uid = () => Math.random().toString(36).slice(2, 9)

/** The app's clock. Settings can set it to another day, for testing. */
export const now = () => S.pretend ? new Date(S.pretend) : new Date()
export const today = () => iso(now())
export const isEvening = () => { const h = now().getHours(); return h >= 16 || h < 4 }
export const logDay = (p: DayLog, d = today()) => set(s => ({ days: { ...s.days, [d]: { ...s.days[d], ...p } } }))

// A new version of the page reloads it: hand the state over so nothing is lost where storage is blocked.
type Hot = { data?: unknown; snapshot?: (f: () => unknown) => void; ready?: (f: (d: unknown) => void) => void }
const hot = (window as unknown as { claude?: { hot?: Hot } }).claude?.hot
hot?.snapshot?.(() => S)
const boot = (d: unknown) => { if (!storage && d && (d as State).v === 1) set(d as State) }
if (hot?.ready) hot.ready(boot); else boot(hot?.data)
