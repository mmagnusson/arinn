// Checks the content files. Usage: node scripts/check-content.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = process.argv[2] ?? fileURLToPath(new URL('../content', import.meta.url));
const LABELS = ['attested', 'scholarship', 'modern-practice', 'unknown'];
const errors = [], stanzas = new Map(), phrases = new Map();
let unchecked = 0, unreviewed = 0, rites = 0;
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
console.log(`OK: ${stanzas.size} stanzas (${unchecked} to check), ${phrases.size} phrases (${unreviewed} awaiting an Old Norse reader), ${rites} rite(s), ${days} daily verses (${approved} approved)`);
