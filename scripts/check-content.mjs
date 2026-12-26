// Checks the content files. Usage: node scripts/check-content.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = process.argv[2] ?? fileURLToPath(new URL('../content', import.meta.url));
const LABELS = ['attested', 'scholarship', 'modern-practice', 'unknown'];
const errors = [], stanzas = new Map();
let unchecked = 0, rites = 0;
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
    if (!s.text?.length) fail(file, `${s.id} has no text`);
    if (!Object.keys(s.numbering ?? {}).length) fail(file, `${s.id} has no edition number`);
    if (!LABELS.includes(s.label)) fail(file, `${s.id} has an unknown label: ${s.label}`);
    if (s.checked !== true) unchecked++;
  }
}

for (const file of readdirSync(join(root, 'rites')).filter(f => f.endsWith('.md'))) {
  rites++;
  const md = readFileSync(join(root, 'rites', file), 'utf8');
  const head = md.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const label = head.match(/^label:\s*(\S+)/m)?.[1];
  if (!LABELS.includes(label)) fail(file, `has an unknown label: ${label}`);
  const ids = (head.match(/^stanzas:\s*\[(.*)\]/m)?.[1] ?? '').split(',').map(x => x.trim()).filter(Boolean);
  for (const id of ids) {
    const s = stanzas.get(id);
    if (!s) { fail(file, `refers to a stanza that doesn't exist: ${id}`); continue; }
    for (const line of s.text) if (!md.includes(line)) fail(file, `quotes ${id} differently from the stored text: "${line}"`);
  }
}

if (errors.length) { console.error(errors.join('\n')); console.error(`\n${errors.length} problem(s)`); process.exit(1); }
console.log(`OK: ${stanzas.size} stanzas (${unchecked} not yet checked against the source), ${rites} rite(s)`);
