import { nextFull, nextNew, season } from './astro.ts'

export type Reckoning = 'nordberg' | 'troth' | 'icelandic' | 'sun'
export type Feast = { id: string; date: string; why: string; at?: Date; own?: boolean; name?: string; moved?: string }

const p2 = (n: number) => String(n).padStart(2, '0')
export const iso = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
/** Local noon, so that adding days never trips on a clock change. */
export const day = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12) }
export const addDays = (s: string, n: number) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d) }
export const daysBetween = (a: string, b: string) => Math.round((+day(b) - +day(a)) / 86400000)
/** First given weekday (0 = Sunday) on or after a date */
const onOrAfter = (s: string, wd: number) => addDays(s, (wd - day(s).getDay() + 7) % 7)

const after = (d: Date) => new Date(+d + 60000)

/** Every feast in the calendar year for one reckoning, in the device's own time zone. */
export function feastsOf(year: number, r: Reckoning): Feast[] {
  const out: Feast[] = []
  const at = (id: string, d: Date, why: string) => out.push({ id, date: iso(d), at: d, why })
  const on = (id: string, date: string, why: string) => out.push({ id, date, why })
  const midsummer = () => at('midsummer', season(year, 1), 'The summer solstice, the longest day.')

  if (r === 'nordberg') {
    const moon1 = nextFull(nextNew(season(year - 1, 3)))
    const m2 = nextFull(after(moon1)), m3 = nextFull(after(m2)), m4 = nextFull(after(m3))
    at('yule', moon1, 'Full moon after the first new moon after the winter solstice.')
    at('disting', m3, 'Third full moon, counting Yule’s as the first.')
    at('summer-nights', m4, 'Fourth full moon, counting Yule’s as the first.')
    midsummer()
    at('winter-nights', nextFull(nextNew(season(year, 2))), 'Full moon after the first new moon after the autumn equinox.')
  } else if (r === 'troth') {
    const mid = nextFull(nextNew(season(year - 1, 3)))
    at('midwinter', mid, 'Full moon after the first new moon after the winter solstice.')
    at('disting', nextFull(after(mid)), 'Full moon after Midwinter.')
    at('summer-nights', nextFull(season(year, 0)), 'First full moon after the spring equinox.')
    midsummer()
    const eq = season(year, 2), next = nextFull(eq), prev = nextFull(new Date(+eq - 29.6 * 86400000))
    const harvest = prev < eq && +eq - +prev < +next - +eq ? prev : next
    at('harvest', harvest, 'Full moon nearest the autumn equinox.')
    at('winter-nights', nextFull(after(harvest)), 'Full moon after the harvest moon.')
    at('yule', season(year, 3), 'The winter solstice, the longest night.')
  } else if (r === 'icelandic') {
    const summer = (y: number) => onOrAfter(`${y}-04-19`, 4)
    const winter = (y: number) => addDays(summer(y + 1), -180)
    on('thorri', addDays(winter(year - 1), 90), 'The Friday that opens the thirteenth week of winter.')
    on('goi', addDays(winter(year - 1), 120), 'The Sunday that opens the fifth month of winter.')
    on('summer-nights', summer(year), 'First Thursday after April 18, the First Day of Summer.')
    midsummer()
    on('winter-nights', winter(year), 'The Saturday 180 days before the next First Day of Summer.')
  } else {
    on('summer-nights', `${year}-04-14`, 'April 14, the first day of summer on old calendar sticks.')
    midsummer()
    on('winter-nights', `${year}-10-14`, 'October 14, the first day of winter on old calendar sticks.')
    at('yule', season(year, 3), 'The winter solstice, the longest night.')
  }
  return out.sort((a, b) => a.date.localeCompare(b.date))
}

/** The nearest Saturday, so a feast can fit a working week. */
export const toWeekend = (s: string) => { const w = day(s).getDay(); return addDays(s, w === 6 || w === 5 || w === 0 ? (w === 5 ? 1 : w === 0 ? -1 : 0) : w <= 2 ? -1 - w : 6 - w) }

export type OwnFeast = { id: string; name: string; md: string }
export function upcoming(from: string, r: Reckoning, weekend: boolean, own: OwnFeast[], days = 370): Feast[] {
  const y = day(from).getFullYear(), end = addDays(from, days)
  const all = [y - 1, y, y + 1, y + 2].flatMap(n => [
    ...feastsOf(n, r).map(f => { const m = weekend ? toWeekend(f.date) : f.date; return m === f.date ? f : { ...f, date: m, moved: f.date } }),
    ...own.map(o => ({ id: o.id, name: o.name, own: true, date: `${n}-${o.md}`, why: 'Your own day.' })),
  ])
  return all.filter(f => f.date >= from && f.date < end).sort((a, b) => a.date.localeCompare(b.date))
}
