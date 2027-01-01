// ============================================================
// Party scoreboard sky — the portraits behind it, and a few stars
// ============================================================
//
// Up to three portraits stand there and take turns: every three seconds one of
// them begins to turn into the next of its round (face-morph.ts). Each place
// holds two pictures, the one that shows and the one that comes, so a TV never
// has more than six of them in memory. While the next one isn't there the place
// stands still, and the others go on.

import type { Landmarks, Obstacles, Slot, Strip } from './board-places'
import { PICTURE, slotsFor, standIn, stripsOf, veilOf } from './board-places'
import type { Round, Turns } from './board-rounds'
import { CHANGE_SEC, createTurns, hangingFor, pictureOf, spotOf, } from './board-rounds'
import { movesLess } from './common'
import type { FaceBox, FaceMorph, Net } from './face-morph'
import { createFaceMorph, readNets } from './face-morph'
import { createDice, LIGHT, softLight } from './fireworks'

const NETS = '/party/build/board/nets.bin'
/** A picture that didn't come is asked for again this much later. */
const RETRY_MS = 4000
/** A page that was out of sight goes on where it was. */
const LONGEST_FRAME_SEC = 0.1
/** How strong the light behind a portrait is, and how far it reaches. */
const GLOW = { strong: 0.44, reach: 1.85, side: 96 }
/** The middle of a head, from the top of its picture. */
const HEAD = 0.4625
const STARS = { wide: 28, tall: 14 }

export interface SkyPlan extends Landmarks {
  around: Obstacles
  /** The winner's own portrait, where this TV knows one. */
  own: string | null
}

export interface BoardSky {
  /** The page stands, or stands differently now. */
  arrange(plan: SkyPlan): void
  end(): void
}

interface Portrait {
  name: string
  picture: HTMLImageElement
  strips: Strip[]
}

/** Where a picture is bright, looked at in small. */
function lookAt(picture: HTMLImageElement): Strip[] {
  const small = document.createElement('canvas')
  small.width = PICTURE.width / 5
  small.height = PICTURE.height / 5
  const ctx = small.getContext('2d')
  if (ctx === null) return []
  ctx.drawImage(picture, 0, 0, small.width, small.height)
  const { data } = ctx.getImageData(0, 0, small.width, small.height)
  return stripsOf(data, small.width, small.height)
}

function element(name: string, parent: HTMLElement): HTMLElement {
  const made = document.createElement('div')
  made.className = name
  parent.appendChild(made)
  return made
}

function setBox(el: HTMLElement, { x, y, width, height }: FaceBox): void {
  el.style.left = `${x.toFixed(1)}px`
  el.style.top = `${y.toFixed(1)}px`
  el.style.width = `${width.toFixed(1)}px`
  el.style.height = `${height.toFixed(1)}px`
}

function around(one: FaceBox, other: FaceBox): FaceBox {
  const x = Math.min(one.x, other.x)
  const y = Math.min(one.y, other.y)
  return {
    x,
    y,
    width: Math.max(one.x + one.width, other.x + other.width) - x,
    height: Math.max(one.y + one.height, other.y + other.height) - y,
  }
}

/** One of the places, and what goes on in it. */
interface Place {
  /** The next portrait is here, and nothing is under way. */
  isReady(): boolean
  /** It sets out for the next one. */
  change(): void
  /** Seconds have passed. */
  after(seconds: number): void
  arrange(slot: Slot, plan: SkyPlan): void
  end(): void
}

interface Shelf {
  load(name: string): Promise<Portrait>
  nets: Promise<Net[]>
}

function createPlace(
  sky: HTMLElement,
  hanging: Round | 'own',
  own: string | null,
  shelf: Shelf,
): Place {
  const box = element('board-face', sky)
  const glow = document.createElement('canvas')
  glow.className = 'board-glow'
  box.appendChild(glow)
  const isOwn = hanging === 'own'
  let morph: FaceMorph | null = null
  let nets: Net[] = []
  let at = 0
  let now: Portrait | null = null
  let next: Portrait | null = null
  let share = 0
  let isChanging = false
  let hasEnded = false
  let where: { slot: Slot; plan: SkyPlan } | null = null

  /** Without the graphics chip, or after it has let go: the slow blend. */
  function easel(isPlain: boolean): FaceMorph {
    const made = createFaceMorph(1, 1, isPlain)
    made.canvas.className = 'board-portrait'
    made.canvas.addEventListener('webglcontextlost', () => {
      if (hasEnded || morph !== made) return
      box.removeChild(made.canvas)
      morph = easel(true)
      box.appendChild(morph.canvas)
      hang()
    })
    return made
  }

  /** Both portraits in their places, as far as the change has come. Until the
   * next one is here, the one stands there alone. */
  function hang(): void {
    if (morph === null || now === null || where === null) return
    const { slot, plan } = where
    const coming = next ?? now
    const page = {
      width: window.innerWidth,
      height: window.innerHeight,
      unit: plan.unit,
    }
    const [from, to] = [now, coming].map(({ name, strips }) =>
      standIn(slot, spotOf(name), strips, plan.around, page),
    )
    const whole = around(from, to)
    // No finer than the pictures are.
    const fine = Math.min(
      window.devicePixelRatio || 1,
      Math.max(1, (1.3 * PICTURE.height) / whole.height),
    )
    const { canvas } = morph
    canvas.width = Math.ceil(whole.width * fine)
    canvas.height = Math.ceil(whole.height * fine)
    setBox(canvas, whole)
    const inside = (one: FaceBox): FaceBox => ({
      x: (one.x - whole.x) * fine,
      y: (one.y - whole.y) * fine,
      width: one.width * fine,
      height: one.height * fine,
    })
    const veil = veilOf(slot)
    morph.take(
      { picture: now.picture, box: inside(from) },
      { picture: coming.picture, box: inside(to) },
      nets[isOwn ? 0 : hanging.firstNet + (at % hanging.names.length)],
      slot.isBehind
        ? {
            x: (veil.x - whole.x) * fine,
            y: (veil.y - whole.y) * fine,
            left: veil.left * fine,
            right: veil.right * fine,
            up: veil.up * fine,
            down: veil.down * fine,
          }
        : undefined,
    )
    morph.draw(share)
    const side = GLOW.reach * slot.height
    setBox(glow, {
      x: slot.x - side / 2,
      y: from.y + HEAD * from.height - side / 2,
      width: side,
      height: side,
    })
    box.style.opacity = String(slot.light)
  }

  const load = (step: number): Promise<Portrait> =>
    shelf.load(
      hanging === 'own'
        ? (own ?? '')
        : hanging.names[step % hanging.names.length],
    )

  function fetchNext(): void {
    void load(at + 1).then((portrait) => {
      if (hasEnded) return
      next = portrait
      share = 0
      hang()
    })
  }

  void Promise.all([load(at), shelf.nets]).then(([portrait, all]) => {
    if (hasEnded) return
    now = portrait
    nets = all
    morph = easel(isOwn || movesLess())
    box.appendChild(morph.canvas)
    hang()
    if (!isOwn) fetchNext()
  })

  return {
    isReady: () => next !== null && !isChanging,
    change() {
      isChanging = true
      share = 0
    },
    after(seconds) {
      if (!isChanging || morph === null) return
      share = Math.min(1, share + seconds / CHANGE_SEC)
      morph.draw(share)
      if (share < 1) return
      isChanging = false
      at += 1
      now = next
      next = null
      fetchNext()
    },
    arrange(slot, plan) {
      where = { slot, plan }
      glow.width = glow.height = slot.isBehind ? 0 : GLOW.side
      const ctx = glow.getContext('2d')
      if (ctx !== null && !slot.isBehind) {
        const light = softLight(
          slot.name === 'left' ? LIGHT.violet : LIGHT.blue,
        )
        ctx.globalAlpha = GLOW.strong / slot.light
        ctx.drawImage(light, 0, 0, GLOW.side, GLOW.side)
      }
      hang()
    },
    end() {
      hasEnded = true
      if (morph !== null) morph.end()
      now = next = null
      sky.removeChild(box)
    },
  }
}

/** A few stars where nothing else is: not under words, and not in a face. */
function scatter(
  sky: HTMLElement,
  slots: readonly Slot[],
  plan: SkyPlan,
): void {
  const field = element('board-stars', sky)
  const layers = [element('', field), element('is-other', field)]
  const dice = createDice(0.29)
  const [wide, tall] = [window.innerWidth, window.innerHeight]
  const most = plan.layout === 'tall' ? STARS.tall : STARS.wide
  const air = 36 * plan.unit
  const isTaken = (x: number, y: number): boolean =>
    plan.around.boxes.some(
      (box) =>
        x > box.left - air &&
        x < box.right + air &&
        y > box.top - air &&
        y < box.bottom + air,
    ) ||
    plan.around.glasses.some(
      (glass) =>
        Math.abs(x - glass.x) < glass.radius + air &&
        Math.abs(y - glass.y) < glass.radius + air,
    ) ||
    slots.some(
      ({ x: middle, y: eyes, height }) =>
        Math.abs(x - middle) < 0.36 * height &&
        Math.abs(y - eyes) < 0.46 * height,
    )
  let placed = 0
  for (let tries = 0; tries < most * 8 && placed < most; tries += 1) {
    const [x, y] = [(2 + dice() * 96) / 100, (4 + dice() * 92) / 100]
    if (isTaken(x * wide, y * tall)) continue
    const star = element(dice() > 0.52 ? 'is-warm' : '', layers[placed % 2])
    const size = (2 + dice() * dice() * 2.5) * plan.unit
    star.style.cssText = `left:${(x * 100).toFixed(2)}%;top:${(y * 100).toFixed(2)}%;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px`
    placed += 1
  }
}

function createShelf(isOver: () => boolean): Shelf {
  /** Asks again until it is there, or nobody wants it any more. */
  function insist<T>(ask: () => Promise<T>): Promise<T> {
    return ask().catch(
      () =>
        new Promise<T>((resolve) => {
          window.setTimeout(() => {
            if (!isOver()) void insist(ask).then(resolve)
          }, RETRY_MS)
        }),
    )
  }
  const look = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const picture = new Image()
      picture.onload = () => resolve(picture)
      picture.onerror = () => reject(new Error(url))
      picture.src = url
    })
  return {
    load: (name) =>
      insist(() => look(pictureOf(name))).then((picture) => ({
        name,
        picture,
        strips: lookAt(picture),
      })),
    nets: insist(() =>
      fetch(NETS).then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.arrayBuffer()
      }),
    ).then(readNets),
  }
}

export function createBoardSky(sky: HTMLElement): BoardSky {
  let places: Place[] = []
  /** Those that take turns. */
  let moving: Place[] = []
  let turns: Turns = createTurns(0)
  /** What the places were made for: who stays, and how many there are. */
  let madeFor = ''
  let frame = 0
  let before = 0
  let hasEnded = false
  const shelf = createShelf(() => hasEnded)

  function onFrame(at: number): void {
    frame = window.requestAnimationFrame(onFrame)
    const seconds = Math.min(LONGEST_FRAME_SEC, (at - before) / 1000)
    before = at
    for (const place of moving) place.after(seconds)
    const next = turns.after(seconds, (n) => moving[n].isReady())
    if (next !== null) moving[next].change()
  }

  return {
    arrange(plan) {
      const slots = slotsFor(plan)
      const { own } = plan
      const wanted = `${own ?? '-'} ${slots.length}`
      if (wanted !== madeFor) {
        madeFor = wanted
        for (const place of places) place.end()
        const hanging = hangingFor(slots.length, own)
        places = hanging.map((what) => createPlace(sky, what, own, shelf))
        moving = places.filter((_, n) => hanging[n] !== 'own')
        turns = createTurns(moving.length)
      }
      const stars = sky.querySelector('.board-stars')
      if (stars !== null) sky.removeChild(stars)
      scatter(sky, slots, plan)
      places.forEach((place, n) => place.arrange(slots[n], plan))
      if (frame !== 0) return
      before = window.performance.now()
      frame = window.requestAnimationFrame(onFrame)
    },
    end() {
      hasEnded = true
      window.cancelAnimationFrame(frame)
      for (const place of places) place.end()
      places = moving = []
    },
  }
}
