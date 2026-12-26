// Moon phases (Meeus, Astronomical Algorithms, ch. 49) and solstices and equinoxes (ch. 27).
// Good to a few minutes, with no network and no library.
const R = Math.PI / 180
const sin = (d: number) => Math.sin(d * R), cos = (d: number) => Math.cos(d * R)
export const SYNODIC = 29.530588861
const DT = 70 / 86400 // clock time runs about 70 seconds behind the time used in the formulas
const toDate = (jde: number) => new Date((jde - DT - 2440587.5) * 86400000)

/** k whole = new moon, k + 0.5 = full moon. k = 0 is the new moon of January 6, 2000. */
export function phase(k: number): Date {
  const full = Math.abs(k % 1) > 0.25
  const T = k / 1236.85, E = 1 - 0.002516 * T - 0.0000074 * T * T
  let j = 2451550.09766 + SYNODIC * k + 0.00015437 * T * T
  const M = 2.5534 + 29.1053567 * k - 0.0000014 * T * T
  const P = 201.5643 + 385.81693528 * k + 0.0107582 * T * T
  const F = 160.7108 + 390.67050284 * k - 0.0016118 * T * T
  const O = 124.7746 - 1.56375588 * k + 0.0020672 * T * T
  const c = full
    ? [-0.40614, 0.17302, 0.01614, 0.01043, 0.00734, -0.00515, 0.00209, -0.00111]
    : [-0.4072, 0.17241, 0.01608, 0.01039, 0.00739, -0.00514, 0.00208, -0.00111]
  j += c[0] * sin(P) + c[1] * E * sin(M) + c[2] * sin(2 * P) + c[3] * sin(2 * F) + c[4] * E * sin(P - M)
    + c[5] * E * sin(P + M) + c[6] * E * E * sin(2 * M) + c[7] * sin(P - 2 * F)
    - 0.00057 * sin(P + 2 * F) + 0.00056 * E * sin(2 * P + M) - 0.00042 * sin(3 * P)
    + 0.00042 * E * sin(M + 2 * F) + 0.00038 * E * sin(M - 2 * F) - 0.00024 * E * sin(2 * P - M) - 0.00017 * sin(O)
    + 0.000325 * sin(299.77 + 0.107408 * k - 0.009173 * T * T) + 0.000165 * sin(251.88 + 0.016321 * k)
    + 0.000164 * sin(251.83 + 26.651886 * k) + 0.000126 * sin(349.42 + 36.412478 * k) + 0.00011 * sin(84.66 + 18.206239 * k)
  return toDate(j)
}

function next(after: Date, frac: 0 | 0.5): Date {
  let k = Math.floor((after.getTime() / 86400000 + 2440587.5 - 2451550.1) / SYNODIC) - 1 + frac
  for (;;) { const d = phase(k); if (d > after) return d; k++ }
}
export const nextNew = (d: Date) => next(d, 0)
export const nextFull = (d: Date) => next(d, 0.5)

const Q = [
  [2451623.80984, 365242.37404, 0.05169, -0.00411, -0.00057],
  [2451716.56767, 365241.62603, 0.00325, 0.00888, -0.0003],
  [2451810.21715, 365242.01767, -0.11575, 0.00337, 0.00078],
  [2451900.05952, 365242.74049, -0.06223, -0.00823, 0.00032],
]
const ST = [[485, 324.96, 1934.136], [203, 337.23, 32964.467], [199, 342.08, 20.186], [182, 27.85, 445267.112], [156, 73.14, 45036.886], [136, 171.52, 22518.443], [77, 222.54, 65928.934], [74, 296.72, 3034.906], [70, 243.58, 9037.513], [58, 119.81, 33718.147], [52, 297.17, 150.678], [50, 21.02, 2281.226], [45, 247.54, 29929.562], [44, 325.15, 31555.956], [29, 60.93, 4443.417], [18, 155.12, 67555.328], [17, 288.79, 4562.452], [16, 198.04, 62894.029], [14, 199.76, 31436.921], [12, 95.39, 14577.848], [12, 287.11, 31931.756], [12, 320.81, 34777.259], [9, 227.73, 1222.114], [8, 15.45, 16859.074]]
/** 0 March equinox, 1 June solstice, 2 September equinox, 3 December solstice */
export function season(year: number, q: 0 | 1 | 2 | 3): Date {
  const Y = (year - 2000) / 1000, a = Q[q]
  const j0 = a[0] + a[1] * Y + a[2] * Y ** 2 + a[3] * Y ** 3 + a[4] * Y ** 4
  const T = (j0 - 2451545) / 36525, W = 35999.373 * T - 2.47
  const dl = 1 + 0.0334 * cos(W) + 0.0007 * cos(2 * W)
  return toDate(j0 + (0.00001 * ST.reduce((s, [A, B, C]) => s + A * cos(B + C * T), 0)) / dl)
}

/** 0 new, 0.5 full, up to 1 */
export function moonAge(d: Date): number {
  const n = nextNew(d), p = nextNew(new Date(n.getTime() - 31 * 86400000)), f = nextFull(p)
  return d < f ? 0.5 * (+d - +p) / (+f - +p) : 0.5 + 0.5 * (+d - +f) / (+n - +f)
}
export function moonName(a: number): string {
  if (a < 0.03 || a > 0.97) return 'New moon'
  if (a < 0.22) return 'Waxing crescent'
  if (a < 0.28) return 'First quarter'
  if (a < 0.47) return 'Waxing moon'
  if (a < 0.53) return 'Full moon'
  if (a < 0.72) return 'Waning moon'
  if (a < 0.78) return 'Last quarter'
  return 'Waning crescent'
}
