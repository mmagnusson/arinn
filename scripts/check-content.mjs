// Checks the content files. Usage: node scripts/check-content.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = process.argv[2] ?? fileURLToPath(new URL('../content', import.meta.url));
const LABELS = ['attested', 'scholarship', 'modern-practice', 'unknown'];
const errors = [], stanzas = new Map(), phrases = new Map();
let sourced = 0, unsourced = 0, unchecked = 0, unreviewed = 0, rites = 0;
const fail = (file, msg) => errors.push(`${file}: ${msg}`);

for (const file of readdirSync(join(root, 'stanzas')).filter(f => f.endsWith('.json'))) {
  let doc;
  try { doc = JSON.parse(readFileSync(join(root, 'stanzas', file), 'utf8')); }
  catch (e) { fail(file, `not valid JSON (${e.message})`); continue; }
  for (const k of ['old_norse', 'old_norse_gering', 'bellows', 'plain'])
    if (!doc.editions?.[k]?.rights) fail(file, `editions.${k}.rights is missing`);
  for (const s of doc.stanzas ?? []) {
    if (!/^[a-z0-9-]+$/.test(s.id ?? '')) { fail(file, `bad or missing id: ${s.id}`); continue; }
    if (stanzas.has(s.id)) fail(file, `id used twice: ${s.id}`);
    stanzas.set(s.id, s);
    for (const [k, v] of Object.entries({ old_norse: s.old_norse, old_norse_gering: s.old_norse_gering, plain: s.english?.plain, bellows: s.english?.bellows }))
      if (!v?.length) fail(file, `${s.id} has no ${k} text`);
    if (s.old_norse?.length !== s.english?.plain?.length) fail(file, `${s.id}: plain English must match the Old Norse line for line`);
    if (!Object.keys(s.numbering ?? {}).length) fail(file, `${s.id} has no edition number`);
    if (!LABELS.includes(s.label)) fail(file, `${s.id} has an unknown label: ${s.label}`);
    if (s.checked !== true) unchecked++;
  }
}

for (const file of readdirSync(join(root, 'phrases')).filter(f => f.endsWith('.json'))) {
  let doc;
  try { doc = JSON.parse(readFileSync(join(root, 'phrases', file), 'utf8')); }
  catch (e) { fail(file, `not valid JSON (${e.message})`); continue; }
  for (const p of doc.phrases ?? []) {
    if (phrases.has(p.id)) fail(file, `id used twice: ${p.id}`);
    phrases.set(p.id, p);
    if (!p.old_norse || !p.english) fail(file, `${p.id} needs both languages`);
    if (p.label !== 'attested') fail(file, `${p.id} must be attested, not composed`);
    if (!p.source?.text) fail(file, `${p.id} has no source`);
    for (const f of Object.values(p.audio ?? {})) if (f && !existsSync(join(root, f))) fail(file, `${p.id} points to missing audio: ${f}`);
    if (p.reviewed !== true) unreviewed++;
  }
}

const load = p => { try { return JSON.parse(readFileSync(join(root, p), 'utf8')); } catch (e) { fail(p, `not valid JSON (${e.message})`); return null; } };
const claims = (file, id, list) => { for (const c of list ?? []) { if (!LABELS.includes(c.label)) fail(file, `${id} has an unknown label: ${c.label}`); if (!c.text) fail(file, `${id} has an empty claim`); if (['attested', 'scholarship'].includes(c.label)) { if (c.checked === undefined) fail(file, `${id}: say when this was checked, or "checked": false: ${c.text}`); if (c.checked) sourced++; else unsourced++; } } if (!list?.length) fail(file, `${id} makes no labeled claims`); };
const poemIds = new Set(); let poemStanzas = 0;
if (existsSync(join(root, 'poems'))) for (const f of readdirSync(join(root, 'poems'))) {
  const p = load('poems/' + f); if (!p) continue; poemIds.add(p.id);
  if (p.id + '.json' !== f) fail(f, 'id and file name differ');
  for (const z of p.stanzas) { poemStanzas++; if (!z.on?.length) fail(f, `stanza ${z.n ?? z.b} has no Old Norse`); if (z.n == null && !z.b) fail(f, 'a stanza has no number'); }
}
if (existsSync(join(root, 'lore'))) {
  const fe = load('lore/feasts.json'), po = load('lore/powers.json'), qu = load('lore/questions.json'), ni = load('lore/nights.json'), bl = load('rites/blot.json'), he = load('rites/hearth.json');
  for (const [k, f] of Object.entries(fe?.feasts ?? {})) { claims('feasts.json', k, f.claims); if (!bl?.occasions.some(o => o.id === f.occasion)) fail('feasts.json', `${k} points to a missing occasion: ${f.occasion}`); }
  const pw = new Set((po?.powers ?? []).map(p => p.id));
  for (const p of po?.powers ?? []) { claims('powers.json', p.id, p.claims); for (const x of p.poems) if (!poemIds.has(x)) fail('powers.json', `${p.id} points to a missing poem: ${x}`); }
  for (const q of qu?.questions ?? []) claims('questions.json', q.id, q.claims);
  for (const n of ni?.nights ?? []) if (!phrases.has(n.phrase)) fail('nights.json', `night ${n.night} points to a missing phrase: ${n.phrase}`);
  for (const o of bl?.occasions ?? []) for (const x of o.powers) if (!pw.has(x)) fail('blot.json', `${o.id} points to a missing power: ${x}`);
  for (const x of [...(he?.morning ?? []), ...(he?.evening ?? []), ...(he?.short ?? [])]) { if (x.stanza && !stanzas.has(x.stanza)) fail('hearth.json', `points to a missing stanza: ${x.stanza}`); for (const p of typeof x.phrase === 'object' ? Object.values(x.phrase) : x.phrase ? [x.phrase] : []) if (!phrases.has(p)) fail('hearth.json', `points to a missing phrase: ${p}`); }
  for (const f of Object.values(load('audio/names.json') ?? {})) if (!existsSync(join(root, 'audio/practice', f + '.mp3'))) fail('names.json', `missing audio: ${f}`);
}

for (const file of readdirSync(join(root, 'rites')).filter(f => f.endsWith('.md'))) {
  rites++;
  const md = readFileSync(join(root, 'rites', file), 'utf8');
  const head = md.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const label = head.match(/^label:\s*(\S+)/m)?.[1];
  if (!LABELS.includes(label)) fail(file, `has an unknown label: ${label}`);
  const list = key => (head.match(new RegExp(`^${key}:\\s*\\[(.*)\\]`, 'm'))?.[1] ?? '').split(',').map(x => x.trim()).filter(Boolean);
  const ids = list('stanzas');
  for (const id of list('phrases')) {
    const p = phrases.get(id);
    if (!p) fail(file, `refers to a phrase that doesn't exist: ${id}`);
    else if (!md.includes(p.old_norse.replace(/[.!]$/, ''))) fail(file, `doesn't contain the stored phrase: ${p.old_norse}`);
  }
  for (const id of ids) {
    const s = stanzas.get(id);
    if (!s) { fail(file, `refers to a stanza that doesn't exist: ${id}`); continue; }
    for (const line of s.old_norse) if (!md.includes(line)) fail(file, `quotes ${id} differently from the stored text: "${line}"`);
    const flat = md.replace(/’/g, "'");
    if (!['plain', 'bellows'].some(k => s.english[k].every(l => flat.includes(l.replace(/’/g, "'"))))) fail(file, `has no complete stored English for ${id}`);
  }
}

let days = 0, approved = 0;
for (const file of readdirSync(join(root, 'daily')).filter(f => f.endsWith('.json'))) {
  const doc = JSON.parse(readFileSync(join(root, 'daily', file), 'utf8'));
  const seen = new Set();
  for (const d of doc.days) {
    days++; if (d.approved) approved++;
    const s = stanzas.get(d.stanza);
    if (!s) { fail(file, `day ${d.day} refers to a stanza that doesn't exist: ${d.stanza}`); continue; }
    if (seen.has(d.stanza)) fail(file, `day ${d.day} repeats ${d.stanza}`);
    seen.add(d.stanza);
    const [a, b] = d.card_lines ?? [];
    if (!(a >= 1 && b >= a && b <= s.old_norse.length)) fail(file, `day ${d.day} has bad card_lines`);
    if (!d.context || !d.deed) fail(file, `day ${d.day} needs a context line and a deed`);
    if (!existsSync(join(root, d.audio))) fail(file, `day ${d.day} points to missing audio: ${d.audio}`);
  }
}

if (errors.length) { console.error(errors.join('\n')); console.error(`\n${errors.length} problem(s)`); process.exit(1); }
console.log(`OK: ${stanzas.size} stanzas (${unchecked} to check), ${phrases.size} phrases (${unreviewed} awaiting an Old Norse reader), ${rites} rite(s), ${days} daily verses (${approved} approved), ${sourced} claims checked against a source (${unsourced} not yet)`);
