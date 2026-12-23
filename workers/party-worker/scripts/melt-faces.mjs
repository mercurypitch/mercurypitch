// Gets the app's voiceprint portraits ready for the party's night sky
// (client/score-sky.ts): what is dark in one becomes clear, and its edges melt
// away, so it can come out of the page's own dark with nothing round it. Done
// here once, a TV has nothing left to do but fade a picture in.

import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

/** As tall as one gets on a 1080p screen, or nearly. */
const WIDTH = 580
const HEIGHT = 720
/** Where a face is, from the top. client/score-sky.ts puts it there. */
const FACE_MIDDLE = 0.44
/** How far below that a picture goes: to the shoulders, and not to its end. */
const FACE_BELOW = 0.47

const smooth = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

async function melt(from, to) {
  const picture = sharp(from).resize(WIDTH, HEIGHT, { fit: 'cover' })
  const data = await picture.clone().ensureAlpha().raw().toBuffer()
  // From a softened copy: every star of its own would treble the file.
  const lights = await picture.clone().removeAlpha().blur(4).raw().toBuffer()
  const middle = HEIGHT * FACE_MIDDLE
  for (let y = 0, at = 0; y < HEIGHT; y += 1) {
    const up = (y - middle) / (y < middle ? middle : HEIGHT * FACE_BELOW)
    for (let x = 0; x < WIDTH; x += 1, at += 4) {
      const out = Math.hypot((x * 2) / WIDTH - 1, up)
      const [red, green, blue] = lights.subarray((at / 4) * 3)
      const light = (red * 0.35 + green * 0.5 + blue * 0.15) / 255
      // In the middle a dark eye stays dark. Further out, dark is the sky.
      const dark = (1 - Math.min(1, light * 3.2)) * smooth(0.1, 0.7, out)
      data[at + 3] = 255 * (1 - smooth(0.5, 1, out)) * (1 - dark)
    }
  }
  await sharp(data, { raw: { width: WIDTH, height: HEIGHT, channels: 4 } })
    // Any less for how clear it is, and a white shirt fades in steps.
    .webp({ quality: 74, alphaQuality: 100, effort: 5 })
    .toFile(to)
}

/** Every portrait in a folder, under its own name. One that is newer than the
 * portrait and than this file stays as it is. */
export async function meltFaces(from, to) {
  mkdirSync(to, { recursive: true })
  const changed = (path) => statSync(path).mtimeMs
  const mine = changed(fileURLToPath(import.meta.url))
  await Promise.all(
    readdirSync(from)
      .filter((name) => name.endsWith('.webp'))
      .map((name) => [join(from, name), join(to, name)])
      .filter(
        ([source, melted]) =>
          !existsSync(melted) ||
          changed(melted) < Math.max(mine, changed(source)),
      )
      .map(([source, melted]) => melt(source, melted)),
  )
}
