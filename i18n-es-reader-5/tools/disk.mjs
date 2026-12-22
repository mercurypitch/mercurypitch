// Prints, as JSON, what the 33 catalogs of this reading hold on disk:
// { "i18n:x": { es: { key: text | { form: text } }, en: {...}, budgets: {...} } }
import { readFileSync } from 'node:fs'

const ROOT = '/home/user/wt/copy-4/'
const MODULES = [
  'src/components/add-lyrics',
  'apps/mercurypitch/src/shell/settings/cloud-group.cloud',
  'src/features/karaoke-room/cloud-offer.cloud',
  'src/components/confirm-dialog',
  'src/lib/free-taste.cloud',
  'src/features/guitar-tab-3d/guitar-3d',
  'src/components/guitar/guitar-modes',
  'src/components/guitar/guitar-room',
  'src/components/guitar/guitar-tools',
  'src/components/shared/control-bar/instrument-bar',
  'src/features/karaoke-room/karaoke-find',
  'src/components/karaoke-guide',
  'src/features/karaoke-room/karaoke-import.cloud',
  'src/components/karaoke-playlists',
  'src/features/karaoke-room/karaoke-queue.cloud',
  'src/features/karaoke-room/karaoke-room',
  'src/components/karaoke-room.cloud',
  'src/lib/karaoke-score',
  'src/components/karaoke-sing',
  'src/lib/karaoke-song-card',
  'src/features/karaoke-room/karaoke-songs.cloud',
  'src/components/karaoke-stage',
  'src/components/karaoke-studio',
  'src/lib/karaoke-studio.cloud',
  'src/components/key-shift/key-shift',
  'src/features/stem-mixer/lyrics-size',
  'src/lib/midi-picker-status',
  'src/features/piano-project/piano-project-import',
  'src/components/piano/piano-room',
  'src/components/practice-view',
  'src/features/karaoke-room/review-access.cloud',
  'src/components/mobile/scrubber',
  'src/components/sheet-music',
]

const dropImports = (s) => s.replace(/^import[\s\S]*?from '[^']+'\n/gm, '')

function spanish(path) {
  let s = dropImports(readFileSync(ROOT + path + '.messages.es.ts', 'utf8'))
  s = s.replace(/ satisfies Translation<[\s\S]*?>/g, '')
  s = s.replace(/export const MESSAGES\s*=/, 'return')
  const f = new Function('registerCatalog', 'plural', 'select', s)
  const id = (x) => x
  return f((name, m) => ({ name, m }), id, id)
}

function english(path) {
  let s = dropImports(readFileSync(ROOT + path + '.messages.ts', 'utf8'))
  const name = /'(i18n:[a-z0-9-]+)'/.exec(s)[1]
  const grab = (word) => {
    const at = s.search(new RegExp(`const ${word}\\s*=\\s*\\{`))
    if (at < 0) return null
    const from = s.indexOf('{', at)
    const to = s.indexOf('} as const', from)
    if (to < 0) throw new Error(`${path}: ${word} has no end`)
    return s.slice(from, to + 1)
  }
  const id = (x) => x
  const run = (src) =>
    src === null ? {} : new Function('plural', 'select', 'return ' + src)(id, id)
  return { name, en: run(grab('EN')), budgets: run(grab('BUDGETS')) }
}

const out = {}
for (const path of MODULES) {
  const es = spanish(path)
  const en = english(path)
  if (es.name !== en.name + '.es') throw new Error(`${path}: ${es.name} ${en.name}`)
  out[en.name] = { es: es.m, en: en.en, budgets: en.budgets, path }
}
process.stdout.write(JSON.stringify(out))
