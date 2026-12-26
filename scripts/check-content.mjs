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
  for (const k of ['translator', 'title', 'year', 'rights', 'source'])
    if (!doc.translation?.[k]) fail(file, `translation.${k} is missing`);
  for (const s of doc.stanzas ?? []) {
    if (!/^[a-z0-9-]+$/.test(s.id ?? '')) { fail(file, `bad or missing id: ${s.id}`); continue; }
    if (stanzas.has(s.id)) fail(file, `id used twice: ${s.id}`);
    stanzas.set(s.id, s);
    if (!s.text?.length) fail(file, `${s.id} has no English text`);
    if (!s.old_norse?.length) fail(file, `${s.id} has no Old Norse text`);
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
    for (const line of [...s.old_norse, ...s.text]) if (!md.includes(line)) fail(file, `quotes ${id} differently from the stored text: "${line}"`);
  }
}

if (errors.length) { console.error(errors.join('\n')); console.error(`\n${errors.length} problem(s)`); process.exit(1); }
console.log(`OK: ${stanzas.size} stanzas (${unchecked} to check), ${phrases.size} phrases (${unreviewed} awaiting an Old Norse reader), ${rites} rite(s)`);
