// Gets the app's voiceprint portraits ready for the party's night sky
// (client/sky-faces.ts): all of them look at you from the same height, what is
// dark in one becomes clear, and its edges melt away, so it can come out of the
// page's own dark with nothing round it. Done here once, a TV has nothing left
// to do but fade a picture in.
//
// Two small files in scripts/faces go with each portrait. The matte is where its
// person is: hair, hands, microphone. What burns in the party's sky burns behind
// that, and everything else in the picture is blurred here until only its light
// is left. The patch covers what the portrait has in front of its person and the
// party doesn't want: the app's silver strands, with their drops.
//
// How they were made, on 23 December 2026: the strands were traced by hand from
// point to point, with a shortest path along the silver in between, and painted
// over with LaMa (Apache 2.0). The people were cut out of the result with
// IS-Net (isnet-general-use from rembg), and where that had missed a hand or
// kept some sky, mended with strokes and a graph cut. All of them were looked at
// one by one. A portrait that is new, or was drawn again (its fingerprint in
// scripts/faces/made-for.json is another then), works without the two files:
// all of it counts as its person.

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

/** As tall as one gets on a 1080p screen, or nearly. */
const WIDTH = 580
const HEIGHT = 720
/** The matte a TV gets is this many times smaller: sparks have soft edges. */
const COARSE = 4
/** The middle of the light on one, from the top. client/sky-faces.ts puts it in
 * its place. */
const MIDDLE = 0.44
/** How far below that a picture goes: to the shoulders, and not to its end. */
const BELOW = 0.47
/** The eyes, from the top. The shell that lights a portrait opens a quarter of
 * its height above them (client/score-show.ts). */
const EYES = 0.4
/** How far the sky round a person is blurred. */
const HAZE = 24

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

const here = fileURLToPath(new URL('./faces/', import.meta.url))
const byHand = (name, kind) => join(here, `${name}-${kind}.webp`)

/** What the files in scripts/faces were made for. */
const MADE_FOR = JSON.parse(readFileSync(join(here, 'made-for.json'), 'utf8'))
export const fingerprint = (file) =>
  createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 12)

/** The light round a person, without the person and without any star: colours
 * run into each other from where there is nothing but sky. */
async function hazeOf(colors, person, size) {
  const sky = Buffer.alloc(person.length * 4)
  for (let at = 0; at < person.length; at += 1) {
    const [red, green, blue] = colors.subarray(at * 3)
    colors.copy(sky, at * 4, at * 3, at * 3 + 3)
    const star = smooth(70, 120, Math.max(red, green, blue * 0.8))
    sky[at * 4 + 3] = 254 * (1 - person[at] / 255) * (1 - star) + 1
  }
  const raw = { width: size.wide, height: size.tall, channels: 4 }
  return sharp(sky, { raw }).blur(HAZE).removeAlpha().raw().toBuffer()
}

async function melt(name, from, to) {
  const [across, eyes, closer] = HEADS[name] ?? ANY_HEAD
  const wide = Math.round(WIDTH * closer)
  const tall = Math.round(HEIGHT * closer)
  const fitted = (file) => sharp(file).resize(wide, tall, { fit: 'fill' })
  const has = (kind) =>
    MADE_FOR[name] === fingerprint(from) && existsSync(byHand(name, kind))
  const layers = has('patch')
    ? [{ input: await fitted(byHand(name, 'patch')).png().toBuffer() }]
    : []
  const picture = sharp(from)
    .removeAlpha()
    .resize(wide, tall, { fit: 'cover' })
    .composite(layers)
  const colors = await picture.removeAlpha().raw().toBuffer()
  const person = has('matte')
    ? await fitted(byHand(name, 'matte'))
        .extractChannel(0)
        // The least of it is noise from packing.
        .linear(1.18, -28)
        .raw()
        .toBuffer()
    : Buffer.alloc(wide * tall, 255)
  const haze = await hazeOf(colors, person, { wide, tall })
  for (let at = 0; at < colors.length; at += 1) {
    const solid = person[Math.floor(at / 3)] / 255
    colors[at] = colors[at] * solid + haze[at] * (1 - solid)
  }
  // From a softened copy: every line of its own would treble the file.
  const lights = await sharp(colors, {
    raw: { width: wide, height: tall, channels: 3 },
  })
    .blur(4)
    .raw()
    .toBuffer()

  const left = Math.round(across * wide - WIDTH / 2)
  const top = Math.round(eyes * tall - EYES * HEIGHT)
  const face = Buffer.alloc(WIDTH * HEIGHT * 4)
  const matte = Buffer.alloc(WIDTH * HEIGHT * 4)
  const middle = HEIGHT * MIDDLE
  for (let y = 0; y < HEIGHT; y += 1) {
    const up = (y - middle) / (y < middle ? middle : HEIGHT * BELOW)
    const down = y + top
    if (down < 0 || down >= tall) continue
    for (let x = Math.max(0, -left); x < Math.min(WIDTH, wide - left); x += 1) {
      const out = Math.hypot((x * 2) / WIDTH - 1, up)
      const pixel = down * wide + x + left
      const source = pixel * 3
      const at = (y * WIDTH + x) * 4
      const [red, green, blue] = lights.subarray(source)
      const light = (red * 0.35 + green * 0.5 + blue * 0.15) / 255
      // In the middle of a person a dark eye stays dark. Further out, and
      // beside them, dark is the sky: a picture only adds light to the page's.
      const solid = person[pixel] / 255
      const eye = solid * (1 - smooth(0.1, 0.7, out))
      const dark = (1 - Math.min(1, light * 3.2)) * (1 - eye)
      const there =
        (1 - smooth(0.5, 1, out)) * inside((x + left) / wide, down / tall)
      colors.copy(face, at, source, source + 3)
      face[at + 3] = 255 * there * (1 - dark)
      // Solid nearly as far as there is anything to see.
      matte[at + 3] = 255 * solid * Math.min(1, there * 2.5)
    }
  }
  const raw = { width: WIDTH, height: HEIGHT, channels: 4 }
  await sharp(face, { raw })
    // Any less for how clear it is, and a white shirt fades in steps.
    .webp({ quality: 74, alphaQuality: 100, effort: 5 })
    .toFile(to(name))
  await sharp(matte, { raw })
    .resize(WIDTH / COARSE, HEIGHT / COARSE)
    .webp({ quality: 40, alphaQuality: 80, effort: 5 })
    .toFile(to(`${name}-matte`))
}

/** Every portrait in a folder, under its own name, and its matte. One that is
 * newer than all it is made of stays as it is. */
export async function meltFaces(from, to) {
  mkdirSync(to, { recursive: true })
  const changed = (path) => (existsSync(path) ? statSync(path).mtimeMs : 0)
  const mine = Math.max(
    changed(fileURLToPath(import.meta.url)),
    changed(join(here, 'made-for.json')),
  )
  const melted = (name) => join(to, `${name}.webp`)
  const portrait = (name) => join(from, `${name}.webp`)
  const isOld = (name) =>
    Math.min(changed(melted(name)), changed(melted(`${name}-matte`))) <
    Math.max(
      mine,
      changed(portrait(name)),
      changed(byHand(name, 'patch')),
      changed(byHand(name, 'matte')),
    )
  await Promise.all(
    readdirSync(from)
      .filter((file) => file.endsWith('.webp'))
      .map((file) => file.slice(0, -'.webp'.length))
      .filter(isOld)
      .map((name) => melt(name, portrait(name), melted)),
  )
}
