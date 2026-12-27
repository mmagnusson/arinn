// Tries to get past worker/index.js. Every line but the first must be refused.
import assert from 'node:assert/strict'
import { allowed } from '../worker/index.js'
const RS = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }
const pair = () => crypto.subtle.generateKey(RS, true, ['sign', 'verify']), real = await pair(), fake = await pair()
const jwk = { ...await crypto.subtle.exportKey('jwk', real.publicKey), kid: 'k1' }
globalThis.fetch = async u => { assert.equal(u, 'https://t.cloudflareaccess.com/cdn-cgi/access/certs'); return Response.json({ keys: [jwk] }) }
const env = { TEAM: 't.cloudflareaccess.com', AUD: 'aud1', EMAIL: 'me@example.com' }, t = Math.floor(Date.now() / 1000)
const good = { iss: 'https://t.cloudflareaccess.com', aud: ['aud1'], email: 'Me@example.com', exp: t + 600, nbf: t - 5 }
const enc = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url')
const token = async (claims = {}, key = real, head = { alg: 'RS256', kid: 'k1' }) => { const b = `${enc(head)}.${enc({ ...good, ...claims })}`; return `${b}.${Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key.privateKey, new TextEncoder().encode(b))).toString('base64url')}` }
const ask = (tok, e = env) => allowed(new Request('https://arinn.example/', { headers: tok ? { 'Cf-Access-Jwt-Assertion': tok } : {} }), e)
assert.equal(await ask(await token()), true, 'the owner gets in')
const [h, , s] = (await token()).split('.')
for (const [why, tok, e] of [
  ['no sign-in', ''], ['nonsense', 'a.b.c'], ['another email', await token({ email: 'you@example.com' })], ['no email', await token({ email: undefined })],
  ['expired', await token({ exp: t - 1 })], ['no expiry', await token({ exp: undefined })], ['another app', await token({ aud: ['aud2'] })], ['another team', await token({ iss: 'https://x.cloudflareaccess.com' })],
  ['forged key', await token({}, fake)], ['edited claims', `${h}.${enc({ ...good, exp: t + 9e6 })}.${s}`], ['alg none', `${enc({ alg: 'none', kid: 'k1' })}.${enc(good)}.`], ['unknown key', await token({}, real, { alg: 'RS256', kid: 'k9' })],
  ['blank team', await token(), { ...env, TEAM: '' }], ['blank app', await token(), { ...env, AUD: '' }], ['blank email', await token({ email: '' }), { ...env, EMAIL: '' }],
]) assert.equal(await ask(tok, e), false, why + ' must be refused')
console.log('Lock holds: owner in, 15 attempts refused.')
