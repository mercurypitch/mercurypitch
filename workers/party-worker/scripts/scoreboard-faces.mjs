// Puts the scoreboard's portraits where the TV fetches them: the pictures, each
// with one person on nothing, and the nets on which they turn into one another
// (client/face-morph.ts). Both were made beforehand (scripts/morph-faces.py)
// and lie in scripts/scoreboard-faces; here they are only checked and copied.

import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PREPARED = fileURLToPath(new URL('./scoreboard-faces/', import.meta.url))
/** Bytes of one net: three times two numbers for each of 30 by 37 knots
 * (NET in client/face-morph.ts). */
const NET_BYTES = 3 * 2 * 30 * 37 * 2

/** Who is in the rounds, and how many nets there have to be. */
export function preparedFaces(from = PREPARED) {
  const { faces, rounds } = JSON.parse(
    readFileSync(join(from, 'board.json'), 'utf8'),
  )
  const names = Object.values(rounds).flat()
  const pictures = readdirSync(from)
    .filter((file) => file.endsWith('.webp') && !file.endsWith('-parts.webp'))
    .map((file) => file.slice(0, -'.webp'.length))
  const nets = readFileSync(join(from, 'nets.bin')).length / NET_BYTES
  return { faces, rounds, names, pictures, nets }
}

export function copyBoardFaces(to, from = PREPARED) {
  const { faces, names, pictures, nets } = preparedFaces(from)
  const missing = names.filter(
    (name) => faces[name] === undefined || !pictures.includes(name),
  )
  if (missing.length > 0)
    throw new Error(`No scoreboard portrait of ${missing.join(', ')}`)
  if (nets !== names.length)
    throw new Error(`${names.length} changes, but ${nets} nets for them`)
  rmSync(to, { recursive: true, force: true })
  mkdirSync(to, { recursive: true })
  for (const name of names)
    copyFileSync(join(from, `${name}.webp`), join(to, `${name}.webp`))
  copyFileSync(join(from, 'nets.bin'), join(to, 'nets.bin'))
}
