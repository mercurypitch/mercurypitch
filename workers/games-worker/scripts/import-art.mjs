// ============================================================
// Art optimizer — converts generated JPEG/PNG art into TV-ready WebP assets
// ============================================================
//
// Usage: node workers/games-worker/scripts/import-art.mjs <kind> <src> <dest>
//   kind: 'portrait' (580x720 WebP) | 'card' (1200x675 WebP)

import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import sharp from 'sharp'

const [, , kind, src, dest] = process.argv
if (!kind || !src || !dest) {
  console.error('Usage: import-art.mjs <portrait|card> <src> <dest>')
  process.exit(2)
}

const dims =
  kind === 'portrait'
    ? { width: 580, height: 720 }
    : kind === 'card'
      ? { width: 1200, height: 675 }
      : null

if (dims === null) {
  console.error(`Unknown kind: ${kind}`)
  process.exit(2)
}

mkdirSync(dirname(dest), { recursive: true })
await sharp(src)
  .resize(dims.width, dims.height, { fit: 'cover', position: 'attention' })
  .webp({ quality: 82, effort: 5 })
  .toFile(dest)
