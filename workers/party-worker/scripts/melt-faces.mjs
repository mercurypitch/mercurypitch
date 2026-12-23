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
// party doesn't want: the app's silver strands and beads.
//
// How they were made, on 23 December 2026: the strands were traced by hand from
// point to point, with a shortest path along the silver in between, and painted
// over with LaMa (Apache 2.0). The people were cut out of the result with
// IS-Net (isnet-general-use from rembg), and where that had missed a hand or
// kept some sky, mended with strokes and a graph cut. What was left of a strand
// beside them was sieved out: lines that no hair and no microphone hangs on. The
// tenor lost his cloth and the hand that waves it, because with a dark sleeve in
// a dark sky they hung in the air over him. All of them were looked at one by
// one. A portrait that is new, or was drawn again (its fingerprint in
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
/** Where the hair begins in every picture, from the top, and how much of it a
 * head takes from there to the chin. The shells open above that line
 * (client/score-show.ts); over it there is only room for a hand or a trumpet. */
const HAIR = 0.24
const HEAD = 0.445
/** The middle of the light on one, from the top: the middle of the head. */
const MIDDLE = HAIR + HEAD / 2
/** How far below that a picture goes. */
const BELOW = 0.5
/** Where a person goes over into the dark, from the top: at the shoulders. */
const SHOULDERS = [0.66, 0.93]
/** How close to a mouth nothing burns, in heights of a picture: all of it is
 * gone at the first and none at the second, from the lips to the microphone or
 * trumpet at them. There is air in between, and light in it looks as if it came
 * out of the mouth. */
const HUSH = [0.085, 0.15]
/** How far the sky round a person is blurred. */
const HAZE = 24

/** Where the head is in each portrait: what is to be in the middle, how far
 * across, and how far down the top of the hair or hat, the eyes and the chin
 * are. Somebody who holds something up gets a little smaller for it. */
const HEADS = {
  adele: [0.5, 0.04, 0.385, 0.605],
  'amy-winehouse': [0.5, 0.04, 0.475, 0.695],
  'aretha-franklin': [0.51, 0.042, 0.365, 0.55],
  'ariana-grande': [0.55, 0.044, 0.37, 0.55],
  'barry-white': [0.51, 0.06, 0.365, 0.68],
  'billie-holiday': [0.5, 0.07, 0.28, 0.46],
  'bruce-dickinson': [0.53, 0.08, 0.37, 0.665],
  'celine-dion': [0.52, 0.075, 0.285, 0.525],
  cher: [0.5, 0.08, 0.33, 0.61],
  'david-bowie': [0.48, 0.045, 0.42, 0.66],
  'dolly-parton': [0.5, 0.02, 0.315, 0.48],
  'edith-piaf': [0.48, 0.055, 0.325, 0.505],
  elvis: [0.5, 0.045, 0.44, 0.745],
  freddie: [0.52, 0.1, 0.355, 0.64],
  'johnny-cash': [0.5, 0.05, 0.36, 0.6],
  'kurt-cobain': [0.52, 0.035, 0.35, 0.61],
  'lady-gaga': [0.49, 0.04, 0.275, 0.455],
  'louis-armstrong': [0.55, 0.24, 0.385, 0.585, 0.9],
  'mariah-carey': [0.52, 0.18, 0.39, 0.565, 0.93],
  'michael-jackson': [0.55, 0.062, 0.375, 0.585],
  'miriam-makeba': [0.48, 0.056, 0.25, 0.475],
  'nina-simone': [0.49, 0.062, 0.39, 0.625],
  'nusrat-fateh-ali-khan': [0.52, 0.082, 0.265, 0.51],
  'patti-smith': [0.48, 0.022, 0.24, 0.445],
  'paul-robeson': [0.49, 0.04, 0.21, 0.465],
  pavarotti: [0.6, 0.28, 0.41, 0.61],
  'pj-harvey': [0.49, 0.028, 0.22, 0.42],
  prince: [0.49, 0.046, 0.365, 0.6],
  sinatra: [0.49, 0.042, 0.41, 0.655],
  'umm-kulthum': [0.47, 0.054, 0.25, 0.43],
  'whitney-houston': [0.47, 0.097, 0.435, 0.63],
}
/** A portrait that came after this list is taken as most of them are. */
const ANY_HEAD = [0.5, 0.06, 0.36, 0.57]

/** How much larger a portrait gets than the finished picture is, so that its
 * head is as large as everybody's. A quarter of that goes by the face alone:
 * under a hat or a tall hairdo it would else be a small one. */
const closerOf = ([, hair, eyes, chin, size = 1]) =>
  (size * HEAD) / (0.75 * (chin - hair) + 0.54 * (chin - eyes))

const smooth = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

/** How much of a portrait is left this near its own edge, both in shares of it:
 * where its head is large, that comes into view. */
const inside = (across, down) =>
  smooth(0, 0.13, Math.min(across, 1 - across)) *
  smooth(0, 0.05, down) *
  smooth(0, 0.24, 1 - down)

const here = fileURLToPath(new URL('./faces/', import.meta.url))
const byHand = (name, kind) => join(here, `${name}-${kind}.webp`)

const listOf = (file) => JSON.parse(readFileSync(join(here, file), 'utf8'))
/** What the files in scripts/faces were made for. */
const MADE_FOR = listOf('made-for.json')
/** Where the lips are in each portrait, in shares of it from the left and the
 * top, and then what is held up to them, if anything is. */
const LIPS = listOf('lips.json')
/** In a portrait that came after that list: from the eyes down to the chin. */
const ANY_LIPS = 0.64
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

/** How large a portrait is for its finished picture, and where in it that
 * begins. */
function frameOf(name) {
  const head = HEADS[name] ?? ANY_HEAD
  const closer = closerOf(head)
  const wide = Math.round(WIDTH * closer)
  const tall = Math.round(HEIGHT * closer)
  const left = Math.round(head[0] * wide - WIDTH / 2)
  const top = Math.round(head[1] * tall - HAIR * HEIGHT)
  return { wide, tall, left, top }
}

/** How much is left of a picture this far out from the middle of its light, 1
 * being its edge: the sky goes out in a circle, and a person further into the
 * corners, where hands and trumpets are. */
const skyLeft = (across, down) => 1 - smooth(0.5, 1, Math.hypot(across, down))
const personLeft = (across, down) =>
  1 - smooth(0.72, 1.04, Math.cbrt(across ** 3 + down ** 3))

/** Goes through a finished picture. `look` gets the place of each pixel in it
 * and in the portrait, how far out from the middle of the light it is, and how
 * much is left there of the sky and of a person. */
function eachPixel({ wide, tall, left, top }, look) {
  for (let y = 0; y < HEIGHT; y += 1) {
    const over = y / HEIGHT - MIDDLE
    const down = Math.abs(over) / (over < 0 ? MIDDLE : BELOW)
    const above = 1 - smooth(...SHOULDERS, y / HEIGHT)
    const row = y + top
    if (row < 0 || row >= tall) continue
    for (let x = Math.max(0, -left); x < Math.min(WIDTH, wide - left); x += 1) {
      const across = Math.abs((x * 2) / WIDTH - 1)
      const there = inside((x + left) / wide, row / tall)
      look(y * WIDTH + x, row * wide + x + left, Math.hypot(across, down), {
        sky: there * skyLeft(across, down),
        person: there * personLeft(across, down) * above,
      })
    }
  }
}

const isMadeFor = (name, from, kind) =>
  MADE_FOR[name] === fingerprint(from) && existsSync(byHand(name, kind))

/** Where the person is in a portrait, 0 to 255 for each pixel. */
async function personIn(name, from, { wide, tall }) {
  if (!isMadeFor(name, from, 'matte')) return Buffer.alloc(wide * tall, 255)
  return (
    sharp(byHand(name, 'matte'))
      .resize(wide, tall, { fit: 'fill' })
      .extractChannel(0)
      // The least of it is noise from packing.
      .linear(1.18, -28)
      .raw()
      .toBuffer()
  )
}

/** Where a person is in the finished picture, 0 to 255 for each pixel: what
 * burns in the sky burns behind that. */
function matteOf(person, frame) {
  const matte = Buffer.alloc(WIDTH * HEIGHT)
  // Solid nearly as far as there is anything to see.
  eachPixel(frame, (at, pixel, _, there) => {
    matte[at] = person[pixel] * Math.min(1, there.person * 2.5)
  })
  return matte
}

/** How far a place in a finished picture is from the line between somebody's
 * lips and what is held up to them, in heights of it. */
function fromLips(name, { wide, tall, left, top }) {
  const [middle, , eyes, chin] = HEADS[name] ?? ANY_HEAD
  const [lips, held = lips] = LIPS[name] ?? [
    [middle, eyes + ANY_LIPS * (chin - eyes)],
  ]
  const [fromX, fromY] = [lips[0] * wide - left, lips[1] * tall - top]
  const [alongX, alongY] = [
    (held[0] - lips[0]) * wide,
    (held[1] - lips[1]) * tall,
  ]
  const length = alongX ** 2 + alongY ** 2 || 1
  return (x, y) => {
    const along = ((x - fromX) * alongX + (y - fromY) * alongY) / length
    const share = Math.min(1, Math.max(0, along))
    const across = x - fromX - share * alongX
    return Math.hypot(across, y - fromY - share * alongY) / HEIGHT
  }
}

/** That, and the air at their lips. */
function clearOf(name, person, frame) {
  const matte = matteOf(person, frame)
  const far = fromLips(name, frame)
  return matte.map((solid, at) => {
    const off = far(at % WIDTH, Math.floor(at / WIDTH))
    return Math.max(solid, 255 * (1 - smooth(...HUSH, off)))
  })
}

/** Both for the test of what opens beside them, and how far each place is from
 * their lips. */
export async function outlineOf(name, from) {
  const frame = frameOf(name)
  const person = await personIn(name, from, frame)
  return {
    matte: matteOf(person, frame),
    clear: clearOf(name, person, frame),
    far: fromLips(name, frame),
    width: WIDTH,
    height: HEIGHT,
    isKnown: name in HEADS && name in LIPS,
  }
}

/** A portrait with the party's patch on it and its sky blurred, as raw
 * colours. */
async function colorsOf(name, from, person, { wide, tall }) {
  const patch = isMadeFor(name, from, 'patch')
    ? await sharp(byHand(name, 'patch'))
        .resize(wide, tall, { fit: 'fill' })
        .png()
        .toBuffer()
    : null
  const colors = await sharp(from)
    .removeAlpha()
    .resize(wide, tall, { fit: 'cover' })
    .composite(patch === null ? [] : [{ input: patch }])
    .removeAlpha()
    .raw()
    .toBuffer()
  const haze = await hazeOf(colors, person, { wide, tall })
  for (let at = 0; at < colors.length; at += 1) {
    const solid = person[Math.floor(at / 3)] / 255
    colors[at] = colors[at] * solid + haze[at] * (1 - solid)
  }
  return colors
}

async function melt(name, from, to) {
  const frame = frameOf(name)
  const person = await personIn(name, from, frame)
  const colors = await colorsOf(name, from, person, frame)
  // From a softened copy: every line of its own would treble the file.
  const lights = await sharp(colors, {
    raw: { width: frame.wide, height: frame.tall, channels: 3 },
  })
    .blur(4)
    .raw()
    .toBuffer()

  const face = Buffer.alloc(WIDTH * HEIGHT * 4)
  eachPixel(frame, (at, pixel, out, there) => {
    const [red, green, blue] = lights.subarray(pixel * 3)
    const light = (red * 0.35 + green * 0.5 + blue * 0.15) / 255
    // In the middle of a person a dark eye stays dark. Further out, and beside
    // them, dark is the sky: a picture only adds light to the page's.
    const solid = person[pixel] / 255
    const eye = solid * (1 - smooth(0.1, 0.7, out))
    const dark = (1 - Math.min(1, light * 3.2)) * (1 - eye)
    const left = there.sky + (there.person - there.sky) * solid
    colors.copy(face, at * 4, pixel * 3, pixel * 3 + 3)
    face[at * 4 + 3] = 255 * left * (1 - dark)
  })
  const size = { width: WIDTH, height: HEIGHT }
  await sharp(face, { raw: { ...size, channels: 4 } })
    // Any less for how clear it is, and a white shirt fades in steps.
    .webp({ quality: 74, alphaQuality: 100, effort: 5 })
    .toFile(to(name))

  const matte = Buffer.alloc(WIDTH * HEIGHT * 4)
  clearOf(name, person, frame).forEach((solid, at) => {
    matte[at * 4 + 3] = solid
  })
  await sharp(matte, { raw: { ...size, channels: 4 } })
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
    changed(join(here, 'lips.json')),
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
