// The second lock. Cloudflare Access is the first: it asks for a sign-in before anything gets here.
// This checks that sign-in again, so if Access is ever switched off the app shuts instead of opening.
// With any setting blank, nobody gets in.
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
const read = s => JSON.parse(new TextDecoder().decode(b64(s)))
let keys = new Map(), got = 0

async function key(team, kid) {
  if ((!keys.has(kid) && Date.now() - got > 60_000) || Date.now() - got > 3_600_000) {
    const r = await fetch(`https://${team}/cdn-cgi/access/certs`)
    if (r.ok) {
      const list = (await r.json()).keys, next = new Map()
      for (const k of list) next.set(k.kid, await crypto.subtle.importKey('jwk', { kty: k.kty, n: k.n, e: k.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']))
      keys = next; got = Date.now()
    }
  }
  return keys.get(kid)
}

export async function allowed(request, env) {
  const { TEAM, AUD, EMAIL } = env, token = request.headers.get('Cf-Access-Jwt-Assertion')
  if (!TEAM || !AUD || !EMAIL || !token) return false
  try {
    const [h, p, s] = token.split('.'), head = read(h), who = read(p), now = Date.now() / 1000
    if (head.alg !== 'RS256') return false
    const k = await key(TEAM, head.kid)
    if (!k || !await crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, b64(s), new TextEncoder().encode(`${h}.${p}`))) return false
    return who.iss === `https://${TEAM}` && [who.aud].flat().includes(AUD) && who.exp > now && !(who.nbf > now + 60) && String(who.email).toLowerCase() === EMAIL.toLowerCase()
  } catch { return false }
}

export default {
  async fetch(request, env) {
    if (!await allowed(request, env)) return new Response('Arinn is locked.', { status: 403, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } })
    // The app opens from its saved copy, so this address is how it reaches the sign-in page again when a session runs out.
    if (new URL(request.url).pathname === '/update') return new Response(null, { status: 302, headers: { Location: '/?new', 'Cache-Control': 'no-store' } })
    return env.ASSETS.fetch(request)
  },
}
