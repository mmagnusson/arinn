import { useMemo } from 'react'

/** The moon as it stands tonight. age: 0 new, 0.5 full. */
export function Moon({ age, r = 20, dark = '#2b5238', light = '#fbf0c4' }: { age: number; r?: number; dark?: string; light?: string }) {
  const wane = age > 0.5, a = wane ? 1 - age : age, k = Math.cos(2 * Math.PI * a)
  return <g transform={wane ? 'scale(-1,1)' : undefined}>
    <circle r={r} fill={dark} />
    <path d={`M0,${-r}A${r},${r} 0 0 1 0,${r}A${Math.abs(k) * r},${r} 0 0 ${k > 0 ? 0 : 1} 0,${-r}`} fill={light} />
  </g>
}
export const MoonIcon = ({ age, size = 28 }: { age: number; size?: number }) =>
  <svg viewBox="-22 -22 44 44" width={size} height={size} aria-hidden="true"><Moon age={age} dark="var(--moon-dark)" light="var(--moon-light)" /></svg>

const seeded = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647
function trees(seed: number, base: number, n: number, min: number, max: number) {
  const r = seeded(seed); let d = ''
  for (let i = 0; i < n; i++) {
    const x = (i + r() * 0.8) * (440 / n) - 20, h = min + r() * (max - min), w = h * 0.24
    d += `M${x},${base - h}`
    for (let j = 1; j <= 4; j++) { const y = base - h + (h * j) / 4.4, q = w * (0.32 + j * 0.2); d += `Q${x + q * 0.3},${y - h * 0.06} ${x + q},${y}L${x + q * 0.45},${y - h * 0.02}` }
    d += `L${x + w * 0.4},${base + 40}L${x - w * 0.4},${base + 40}`
    for (let j = 4; j >= 1; j--) { const y = base - h + (h * j) / 4.4, q = w * (0.32 + j * 0.2); d += `L${x - q * 0.45},${y - h * 0.02}L${x - q},${y}Q${x - q * 0.3},${y - h * 0.06} ${x - q * 0.2},${y - h * 0.16}` }
    d += 'Z'
  }
  return d
}

export type Hour = 'dawn' | 'day' | 'dusk' | 'night'
export const hourOf = (h: number): Hour => h < 5 || h >= 20 ? 'night' : h < 9 ? 'dawn' : h < 16 ? 'day' : 'dusk'
const SKY: Record<Hour, [string, string, string, string, string, string]> = {
  // sky top, sky bottom, far trees, near trees, ground, turf
  dawn: ['#5f9a78', '#fbe7ae', '#6f9f7c', '#2f6a43', '#1f4d2c', '#3c7a4c'],
  day: ['#7db795', '#e9f3dc', '#83b18e', '#357149', '#1f4d2c', '#43854f'],
  dusk: ['#1d4a31', '#d9a441', '#3f7049', '#1b4529', '#123420', '#2b6239'],
  night: ['#0a2015', '#24563a', '#1c4630', '#113321', '#0b2316', '#1d4a2d'],
}
/** A turf hall at the edge of the trees. The door glows once the day's rite is kept. */
export function Hall({ hour, age, lit }: { hour: Hour; age: number; lit: boolean }) {
  const c = SKY[hour], dark = hour === 'night' || hour === 'dusk'
  const far = useMemo(() => trees(7, 214, 24, 34, 74), []), near = useMemo(() => trees(31, 240, 13, 50, 118), [])
  const stars = useMemo(() => { const r = seeded(99); return Array.from({ length: 34 }, () => [r() * 400, r() * 130, 0.5 + r() * 0.9]) }, [])
  return <svg className="hall" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></linearGradient>
      <radialGradient id="glow" cx=".5" cy=".6" r=".5"><stop offset="0" stopColor="#ffd970" stopOpacity=".75" /><stop offset="1" stopColor="#ffd970" stopOpacity="0" /></radialGradient>
      <linearGradient id="turf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c[5]} /><stop offset="1" stopColor={c[4]} /></linearGradient>
    </defs>
    <rect width="400" height="300" fill="url(#sky)" />
    {hour === 'night' && stars.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity=".7" />)}
    {dark ? <g transform="translate(292 104)"><Moon age={age} r={23} dark={hour === 'night' ? '#1b4430' : '#35603f'} /></g>
      : <circle cx="292" cy={hour === 'dawn' ? 152 : 100} r="26" fill="#fff6d2" />}
    <path d={far} fill={c[2]} /><path d={near} fill={c[3]} />
    <path d="M0 236Q110 218 210 232T400 226V300H0Z" fill={c[4]} />
    {lit && <ellipse cx="150" cy="238" rx="92" ry="44" fill="url(#glow)" />}
    <path d="M58 246C64 204 98 180 150 176C214 172 288 190 306 246Z" fill="url(#turf)" />
    <path d="M150 176C214 172 288 190 306 246H206C204 214 184 188 150 176Z" fill={c[4]} opacity=".55" />
    <path d="M94 246L150 168L206 246Z" fill={dark ? '#3a2a16' : '#6d4c26'} />
    <path d="M104 246L150 182L196 246Z" fill={dark ? '#4d381d' : '#8a6335'} />
    {[118, 134, 166, 182].map(x => <path key={x} d={`M${x} 246V${182 + Math.abs(x - 150) * 1.39 + 4}`} stroke={dark ? '#33240f' : '#6d4c26'} strokeWidth="1.6" />)}
    <path d="M90 252L160 154M210 252L140 154" stroke={dark ? '#23190b' : '#573b1a'} strokeWidth="6" strokeLinecap="round" />
    <path d="M160 154q8-4 7-12M140 154q-8-4-7-12" stroke={dark ? '#23190b' : '#573b1a'} strokeWidth="4.5" fill="none" strokeLinecap="round" />
    <path d="M136 247V212Q150 198 164 212V247Z" fill={lit ? '#ffd56a' : '#1b130a'} />
    {lit && <path d="M150 216c4 8 9 11 9 19a9 9 0 0 1-18 0c0-6 6-10 9-19z" fill="#fff4cf" />}
    {lit && <path className="smoke" d="M232 178c-8-16 12-22 4-40s14-24 8-46" stroke={dark ? '#cfe0d2' : '#fff'} strokeWidth="5" fill="none" strokeLinecap="round" opacity=".45" />}
    <path d="M0 254Q120 240 230 250T400 246V300H0Z" fill={c[4]} />
    {lit && <path d="M136 249h28l22 51H112z" fill="#ffd56a" opacity=".35" />}
  </svg>
}

export const Flame = ({ on }: { on: boolean }) => <svg className={on ? 'flame on' : 'flame'} viewBox="0 0 120 150" aria-hidden="true">
  <g className="fl"><path d="M60 10c10 30 40 46 40 80a40 40 0 0 1-80 0c0-20 12-29 19-46 8 10 11 18 12 26 9-16 13-36 9-60z" fill="#e8b23a" /><path d="M60 66c5 15 20 22 20 40a20 20 0 0 1-40 0c0-13 12-22 20-40z" fill="#fff3cc" /></g>
  <path d="M22 132h76l-9 14H31z" fill="#fff" opacity=".9" /><path className="wick" d="M60 132v-12" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
</svg>

const I = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const
export const icons = {
  today: <svg {...I}><path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1.500 1.700 2.600 2 4 1-2 1.500-5 1-8z" /></svg>,
  feasts: <svg {...I}><path d="M20 14.500A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10.500z" /></svg>,
  kin: <svg {...I}><path d="M6 21V10c0-4 2.500-7 6-7s6 3 6 7v11zM3 21h18M9.500 10h5M9.500 14h5" /></svg>,
  lore: <svg {...I}><path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14" /></svg>,
  norse: <svg {...I}><path d="M8 3v18M8 5l8-2M8 11l8-2" /></svg>,
  gear: <svg {...I}><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></svg>,
  note: <svg {...I}><path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3" /></svg>,
  back: <svg {...I}><path d="M15 5l-7 7 7 7" /></svg>,
  close: <svg {...I}><path d="M6 6l12 12M18 6L6 18" /></svg>,
  star: <svg {...I}><path d="M12 4l2.400 5.200 5.600.6-4.200 3.800 1.200 5.600-5-2.900-5 2.900 1.200-5.600L4 9.800l5.600-.6z" /></svg>,
  play: <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 2l13 8-13 8z" fill="currentColor" /></svg>,
  stop: <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M3 3h14v14H3z" fill="currentColor" /></svg>,
}
