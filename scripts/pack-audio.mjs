// Turns the built MP3s into a few JSON packs. Usage: node scripts/pack-audio.mjs dist-pack
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const out = process.argv[2], src = new URL('../content/audio/practice/', import.meta.url).pathname, packs = {}
const add = (pack, key, file) => { (packs[pack] ??= {})[key] = readFileSync(file).toString('base64') }
for (const f of readdirSync(src, { recursive: true }).filter(f => f.endsWith('.mp3'))) {
  const key = f.replace('.mp3', ''), k = key.replace('steinn/', ''), p = key.startsWith('steinn') ? 'man-' : '', m = k.match(/^verses\/day(\d+)-([ns])$/)
  add(p + (m ? `verses-${Math.floor((+m[1] - 1) / 10)}-${m[2]}` : k.startsWith('names/') ? 'names' : k.startsWith('w-') ? 'words' : 'lines'), key, join(src, f))
}
rmSync(join(out, 'audio'), { recursive: true, force: true }); rmSync(join(out, 'sw.js'), { force: true }); mkdirSync(join(out, 'packs'), { recursive: true })
for (const [n, p] of Object.entries(packs)) writeFileSync(join(out, 'packs', n + '.json'), JSON.stringify(p))
console.log(Object.keys(packs).length + ' packs')
