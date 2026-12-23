// Gets the app's voiceprint portraits ready for the party's night sky
// (client/score-sky.ts): all of them look at you from the same height, what is
// dark in one becomes clear, and its edges melt away, so it can come out of the
// page's own dark with nothing round it. Done here once, a TV has nothing left
// to do but fade a picture in.

import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

/** As tall as one gets on a 1080p screen, or nearly. */
const WIDTH = 580
const HEIGHT = 720
/** The middle of the light on one, from the top. client/score-sky.ts puts it in
 * its place. */
const MIDDLE = 0.44
/** How far below that a picture goes: to the shoulders, and not to its end. */
const BELOW = 0.47
/** The eyes, from the top. The shell that lights a portrait opens a quarter of
 * its height above them (client/score-show.ts). */
const EYES = 0.4

/** Where the head is in each portrait: how far across, how far down the eyes
 * are, and how much closer it may come. Under a tall hairdo or a hat the eyes
 * sit a little lower. */
const HEADS = {
  adele: [0.51, 0.375, 1.08],
  'amy-winehouse': [0.5, 0.435, 1],
  'aretha-franklin': [0.54, 0.35, 1.1],
  'ariana-grande': [0.52, 0.36, 1.18],
  'barry-white': [0.52, 0.365, 1],
  'billie-holiday': [0.54, 0.29, 1.14],
  'bruce-dickinson': [0.56, 0.38, 1],
  'celine-dion': [0.54, 0.29, 1.08],
  cher: [0.5, 0.33, 1],
  'david-bowie': [0.46, 0.4, 1],
  'dolly-parton': [0.51, 0.32, 1.18],
  'edith-piaf': [0.49, 0.33, 1.18],
  elvis: [0.47, 0.42, 1],
  freddie: [0.5, 0.34, 1],
  'johnny-cash': [0.48, 0.36, 1.08],
  'kurt-cobain': [0.47, 0.34, 1.04],
  'lady-gaga': [0.47, 0.27, 1.18],
  'louis-armstrong': [0.46, 0.395, 1.12],
  'mariah-carey': [0.54, 0.385, 1.14],
  'michael-jackson': [0.57, 0.37, 1.1],
  'miriam-makeba': [0.52, 0.25, 1.14],
  'nina-simone': [0.5, 0.39, 1.04],
  'nusrat-fateh-ali-khan': [0.56, 0.27, 1.08],
  'patti-smith': [0.48, 0.255, 1.15],
  'paul-robeson': [0.49, 0.2, 1],
  pavarotti: [0.57, 0.41, 1.15],
  'pj-harvey': [0.48, 0.24, 1.18],
  prince: [0.47, 0.36, 1.08],
  sinatra: [0.47, 0.4, 1],
  'umm-kulthum': [0.49, 0.25, 1.08],
  'whitney-houston': [0.53, 0.42, 1.05],
}
/** A portrait that came after this list is taken as it is. */
const ANY_HEAD = [0.5, EYES, 1]

const smooth = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

/** How much of a picture is left this near its own edge, both in shares of it:
 * where a head is moved, that comes into view. */
const inside = (across, down) =>
  smooth(0, 0.13, Math.min(across, 1 - across)) * smooth(0, 0.05, down)

async function melt(from, to, [across, eyes, closer]) {
  const wide = Math.round(WIDTH * closer)
  const tall = Math.round(HEIGHT * closer)
  const picture = sharp(from).removeAlpha().resize(wide, tall, { fit: 'cover' })
  const colors = await picture.clone().raw().toBuffer()
  // From a softened copy: every star of its own would treble the file.
  const lights = await picture.clone().blur(4).raw().toBuffer()
  const left = Math.round(across * wide - WIDTH / 2)
  const top = Math.round(eyes * tall - EYES * HEIGHT)
  const data = Buffer.alloc(WIDTH * HEIGHT * 4)
  const middle = HEIGHT * MIDDLE
  for (let y = 0; y < HEIGHT; y += 1) {
    const up = (y - middle) / (y < middle ? middle : HEIGHT * BELOW)
    const down = y + top
    if (down < 0 || down >= tall) continue
    for (let x = Math.max(0, -left); x < Math.min(WIDTH, wide - left); x += 1) {
      const out = Math.hypot((x * 2) / WIDTH - 1, up)
      const source = (down * wide + x + left) * 3
      const at = (y * WIDTH + x) * 4
      const [red, green, blue] = lights.subarray(source)
      const light = (red * 0.35 + green * 0.5 + blue * 0.15) / 255
      // In the middle a dark eye stays dark. Further out, dark is the sky.
      const dark = (1 - Math.min(1, light * 3.2)) * smooth(0.1, 0.7, out)
      colors.copy(data, at, source, source + 3)
      data[at + 3] =
        255 *
        (1 - smooth(0.5, 1, out)) *
        (1 - dark) *
        inside((x + left) / wide, down / tall)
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
      .map((name) => ({
        source: join(from, name),
        melted: join(to, name),
        head: HEADS[name.slice(0, -'.webp'.length)] ?? ANY_HEAD,
      }))
      .filter(
        ({ source, melted }) =>
          !existsSync(melted) ||
          changed(melted) < Math.max(mine, changed(source)),
      )
      .map(({ source, melted, head }) => melt(source, melted, head)),
  )
}
