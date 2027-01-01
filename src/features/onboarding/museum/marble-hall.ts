// ============================================================
// Marble hall: the painted hall as Home's card shows it, with its light
// ============================================================
//
// One painting for a sky, cut out so that the sky behind shows through, and a
// second one of its small doors from near. hall-view.ts says what the card
// looks at. The shader does the light: the room in the middle is lit, its
// light falls on the stone and the floor before it, the glass doors slide
// apart, and by day the sun stands on the stone.
//
// On a browser without a graphics card the same painting is drawn through a
// plain canvas, without the light. WebGL that runs on the processor takes
// too long for a hall that moves (gpu-gate.ts).
//
// The browser compiles the shader beside the page where it can, and until it
// has, nothing asks how far it is but the one question that never waits
// (programs.ts says what that costs on Windows).

import { LIVE_MERC_WAIT_MS, SOFTWARE_RENDERER } from '@/lib/merc/gpu-gate'
import type { HallCamera } from './hall-view'
import { HALL_DOORS, HALL_NEAR_PICTURE, HALL_PICTURE } from './hall-view'
import type { ResolvedAtmosphere } from './museum-data'

/** What the hall is drawn from, in public/. */
const PICTURES = '/onboarding/museum'
const wholeOf = (sky: ResolvedAtmosphere): string =>
  `${PICTURES}/hall-${sky}.webp`
const nearOf = (sky: ResolvedAtmosphere): string =>
  `${PICTURES}/hall-${sky}-near.webp`
/** Red where a room is, green where glass is, blue where the floor is. */
const PARTS = `${PICTURES}/hall-parts.png`

/** The height of the smallest door in the whole picture, px. A card that
 *  shows it larger than that takes the picture from near as well. */
const SMALL_DOOR = 331

export interface HallScene {
  readonly camera: HallCamera
  /** Where the hall stands among its doors, hidden ones counted. */
  readonly place: number
  /** 0 by night, 1 by day, and between the two while the sky turns. */
  readonly day: number
  /** How far each room is open, 0 to 1. */
  readonly open: number[]
  /** How far each door is gone in the dark, because the card's edge cuts it. */
  readonly gone: number[]
  /** 1 once one has walked into the room. */
  readonly zoom: number
}

export interface MarbleHall {
  /** Loads the hall under this sky. */
  readonly want: (sky: ResolvedAtmosphere) => void
  /** The hall under this sky can be drawn. */
  readonly has: (sky: ResolvedAtmosphere) => boolean
  /** The card's size, px, and how high its doors stand. */
  readonly size: (width: number, height: number, door: number) => void
  readonly draw: (scene: HallScene) => void
  readonly free: () => void
}

export interface MarbleHallOptions {
  /** The canvas goes in here, and fills it. */
  readonly host: HTMLElement
  /** The painting is there, or more of it than before. */
  readonly onReady: () => void
  /** It went with the graphics, and nothing is drawn until it is back. */
  readonly onLost: () => void
  /** How many pixels of the device one pixel of the page may take. */
  readonly sharpest: (width: number) => number
}

type Picture = ImageBitmap | HTMLImageElement

const DOORS = HALL_DOORS.length

const VERTEX = `#version 300 es
in vec2 corner;
void main() {
  gl_Position = vec4(corner, 0., 1.);
}`

const box = (part: typeof HALL_PICTURE): string =>
  `vec4(${[part.x, part.y, part.width, part.height].map((n) => n.toFixed(1)).join(', ')})`

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uCard;
uniform float uSharp, uPlace, uDay, uNear, uZoom;
uniform vec4 uCamera;
uniform float uOpen[${DOORS}], uCenter[${DOORS}], uGone[${DOORS}];
uniform vec3 uGround, uLight[${DOORS}], uPaneX[${DOORS}];
uniform vec4 uDoor[${DOORS}], uPaneY[${DOORS}];
uniform sampler2D tNight, tDay, tNightNear, tDayNear, tParts;
out vec4 color;

const vec4 WHOLE = ${box(HALL_PICTURE)};
const vec4 NEAR = ${box(HALL_NEAR_PICTURE)};

vec4 hall(sampler2D whole, sampler2D near, vec2 P) {
  vec4 c = texture(whole, (P - WHOLE.xy) / WHOLE.zw, -.4);
  vec2 q = (P - NEAR.xy) / NEAR.zw, edge = min(q, 1. - q) * NEAR.zw;
  return mix(c, texture(near, clamp(q, 0., 1.), -.3),
    smoothstep(0., 60., min(edge.x, edge.y)) * uNear);
}

void main() {
  vec2 css = vec2(gl_FragCoord.x / uSharp, uCard.y - gl_FragCoord.y / uSharp);
  vec2 P = (css - vec2(uCard.x * .5, uCamera.w)) / uCamera.z + uCamera.xy;
  vec4 c = vec4(0.);
  if (uDay < .999) c = hall(tNight, tNightNear, P);
  if (uDay > .001) c = mix(c, hall(tDay, tDayNear, P), uDay);
  vec3 part = texture(tParts, (P - WHOLE.xy) / WHOLE.zw).rgb;

  // Which door this is, counted as uPlace is.
  float at = (P.x - uCenter[0]) / (uCenter[1] - uCenter[0]);
  for (int i = 1; i < ${DOORS - 1}; i++)
    if (P.x > uCenter[i])
      at = float(i) + (P.x - uCenter[i]) / (uCenter[i + 1] - uCenter[i]);
  int i = int(clamp(floor(at + .5), 0., ${DOORS - 1}.));
  float open = uOpen[i];
  float near = 1. - smoothstep(.22, .98, abs(at - uPlace));

  vec3 col = c.rgb;
  // By day the sun stands on the stone: all of it up, the stone most and the
  // lamps in the rooms hardly.
  vec3 sunlit = c.a * (1. - pow(1. - clamp(col / max(c.a, .001), 0., 1.),
    vec3(mix(1.95, 1.30, part.r))));
  sunlit *= mix(vec3(1., .985, .955), vec3(1.), part.r);
  col = mix(col, sunlit, uDay);
  // The wall is brighter before the door in the middle, and by night it goes
  // into the dark where the painting ends.
  float wall = mix(mix(.74, 1.03, near), mix(.95, 1., near), uDay)
    * mix(1. - .34 * smoothstep(4150., 5350., P.x), 1., uDay);
  float room = mix(mix(.80, 1.17, open), mix(.92, 1.10, open), uDay);
  col *= mix(wall, room, part.r);

  // The light that falls out of an open door, on the stone around it and on
  // the polished floor.
  float night = mix(1., .20, uDay);
  for (int k = 0; k < ${DOORS}; k++) {
    float a = uOpen[k];
    if (a < .004) continue;
    vec4 b = uDoor[k];
    vec2 z = (P - (b.xy + b.zw * vec2(.5, .52))) / (b.zw * vec2(1.02, .70));
    float halo = exp(-dot(z, z) * 2.1) * (1. - part.r) * (1. - part.b);
    float u = (P.x - b.x) / b.z;
    float foot = b.y + b.w * mix(uPaneX[k].z, 1.03, clamp(u, 0., 1.));
    float down = (P.y - foot) / b.w;
    float w = (u - .5) / (.50 + .42 * max(down, 0.));
    float floorlight = exp(-w * w * 1.9) * exp(-max(down, 0.) * 3.)
      * smoothstep(-.005, .055, down) * part.b;
    col += c.rgb * uLight[k] * a * night * (halo * .62 + floorlight * 2.1);
    col += uLight[k] * c.a * a * night * floorlight * .045;
  }

  // Two glass doors, which slide apart as the room comes to the middle.
  vec2 X = uPaneX[i].xy;
  vec4 Y = uPaneY[i];
  float W = X.y - X.x, across = (P.x - X.x) / W;
  float left = Y.z - Y.x, right = Y.w - Y.y;
  float w = across * right / ((1. - across) * left + across * right);
  float top = mix(Y.x, Y.y, across), low = mix(Y.z, Y.w, across);
  float v = (P.y - top) / (low - top);
  float px = 1. / (uCamera.z * uSharp * W);
  float py = 1. / (uCamera.z * uSharp * (low - top));
  float gap = .466 * open, e = abs(w - .5) - gap;
  float glass = smoothstep(-px, px, e) * part.g;
  float r = (w < .5 ? w + gap : w - gap) * 1.1 - v * .46 + .34
    + (uPlace - float(i)) * .42;
  float sheen = smoothstep(.06, .15, r) * (1. - smoothstep(.22, .44, r)) * .8
    + smoothstep(.55, .57, r) * (1. - smoothstep(.61, .70, r)) * .5;
  vec3 sky = mix(vec3(.34, .47, .74), vec3(.88, .95, 1.), uDay);
  vec3 pane = col * mix(.90, .92, uDay)
    + sky * (.022 + sheen * mix(.115, .17, uDay)) * c.a;
  float stile = 1. - smoothstep(.030 - px, .030 + px, e);
  float lip = smoothstep(.019 - px, .019 + px, e) * stile;
  float rail = max(1. - smoothstep(.011 - py, .011 + py, v),
    smoothstep(.964 - py, .964 + py, v));
  vec3 metal = mix(vec3(.070, .080, .095), vec3(.12, .125, .13), uDay)
    + lip * vec3(.22, .185, .125);
  float grip = smoothstep(.040 - px, .040 + px, e)
    * (1. - smoothstep(.055 - px, .055 + px, e))
    * smoothstep(.545, .552, v) * (1. - smoothstep(.612, .619, v));
  pane = mix(pane, metal, max(stile, rail));
  pane = mix(pane, vec3(.74, .58, .32) * mix(.9, 1.05, uDay), grip);
  col = mix(col, pane, glass);

  col += uLight[i] * c.a * part.r * open * uZoom * .35;
  // A door that the card's edge cuts goes into the dark, its columns with it.
  // By day it goes into the light, and the more so the nearer to the edge.
  int j = int(clamp(floor(at), 0., ${DOORS - 2}.));
  float gone = mix(uGone[j], uGone[j + 1],
    smoothstep(.34, .66, clamp(at - float(j), 0., 1.)));
  gone *= mix(1., smoothstep(.5, 1., abs(css.x / uCard.x - .5) * 2.), uDay);
  col = mix(col, uGround * c.a, gone * .93);
  color = vec4(min(col, vec3(c.a)), c.a);
}`

/** The card's ground by night and by day, as in HomeMuseumCard.module.css. */
const GROUND: readonly (readonly [number, number])[] = [
  [11, 245],
  [18, 239],
  [34, 224],
]

const TEXTURES = ['tNight', 'tDay', 'tNightNear', 'tDayNear', 'tParts'] as const
type TextureName = (typeof TEXTURES)[number]

/** A picture ready to be drawn. The browser makes it beside the page where it
 *  can, and as an image where it can't. */
async function load(from: string, stop: AbortSignal): Promise<Picture> {
  const answer = await fetch(from, { signal: stop })
  if (!answer.ok) throw new Error(`${from}: ${answer.status}`)
  const file = await answer.blob()
  if (typeof globalThis.createImageBitmap === 'function') {
    try {
      return await globalThis.createImageBitmap(file, {
        premultiplyAlpha: 'premultiply',
        colorSpaceConversion: 'none',
      })
    } catch {
      // An older Safari has the call and not what is asked of it.
    }
  }
  const image = new Image()
  const url = URL.createObjectURL(file)
  try {
    image.src = url
    await image.decode()
  } finally {
    URL.revokeObjectURL(url)
  }
  return image
}

/** Whether a painter can draw: not yet, now, or never. */
type Readiness = 'soon' | 'now' | 'never'

interface Painter {
  readonly readiness: () => Readiness
  /** What it needs for a sky before it draws it. */
  readonly needs: (sky: ResolvedAtmosphere) => string[]
  /** And what makes that sharper, asked for once the rest is there. */
  readonly likes: (sky: ResolvedAtmosphere) => string[]
  readonly take: (from: string, picture: Picture) => void
  /** `sharp` is how many pixels of the canvas one pixel of the page takes. */
  readonly draw: (
    scene: HallScene,
    sharp: number,
    has: (from: string) => boolean,
  ) => void
  readonly free: () => void
}

/** The same painting without the light. */
function plainPainter(canvas: HTMLCanvasElement): Painter | null {
  const context = canvas.getContext('2d')
  if (context === null) return null
  const pictures = new Map<string, Picture>()
  return {
    readiness: () => 'now',
    needs: (sky) => [wholeOf(sky)],
    likes: () => [],
    take: (from, picture) => void pictures.set(from, picture),
    draw({ camera, day }, sharp) {
      const night = pictures.get(wholeOf('night'))
      const noon = pictures.get(wholeOf('day'))
      context.setTransform(1, 0, 0, 1, 0, 0)
      context.clearRect(0, 0, canvas.width, canvas.height)
      const scale = camera.scale * sharp
      context.setTransform(
        scale,
        0,
        0,
        scale,
        canvas.width / 2 + (HALL_PICTURE.x - camera.x) * scale,
        camera.middle * sharp + (HALL_PICTURE.y - camera.y) * scale,
      )
      const put = (picture: Picture | undefined, strength: number): void => {
        if (picture === undefined || strength <= 0) return
        context.globalAlpha = strength
        const { width, height } = HALL_PICTURE
        context.drawImage(picture, 0, 0, width, height)
      }
      put(night, noon === undefined ? 1 : 1 - day)
      put(noon, night === undefined ? 1 : day)
      context.globalAlpha = 1
    },
    free: () => pictures.clear(),
  }
}

/** The painting and its light, or null where no graphics card draws it. */
function litPainter(canvas: HTMLCanvasElement): Painter | null {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    failIfMajorPerformanceCaveat: true,
  })
  if (gl === null) return null
  const giveBack = (): void => {
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const name: unknown = gl.getParameter(
    info === null ? gl.RENDERER : info.UNMASKED_RENDERER_WEBGL,
  )
  if (typeof name === 'string' && SOFTWARE_RENDERER.test(name)) {
    giveBack()
    return null
  }

  const beside = gl.getExtension('KHR_parallel_shader_compile')
  const program = gl.createProgram()
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(kind)
    if (shader === null) {
      giveBack()
      return null
    }
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    // Goes with the program.
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)

  const textures = TEXTURES.map((_, unit) => {
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array(4),
    )
    return texture
  })

  const places = new Map<string, WebGLUniformLocation | null>()
  const at = (uniform: string): WebGLUniformLocation | null => {
    const known = places.get(uniform)
    if (known !== undefined) return known
    const found = gl.getUniformLocation(program, uniform)
    places.set(uniform, found)
    return found
  }

  /** What stays as it is: one triangle over the whole card, and the doors. */
  const setUp = (): void => {
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    const corners = new Float32Array([-1, -1, 3, -1, -1, 3])
    gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW)
    const corner = gl.getAttribLocation(program, 'corner')
    gl.enableVertexAttribArray(corner)
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
    gl.disable(gl.BLEND)
    TEXTURES.forEach((uniform, unit) => gl.uniform1i(at(uniform), unit))
    gl.uniform1fv(
      at('uCenter'),
      HALL_DOORS.map((door) => door.centerX),
    )
    gl.uniform4fv(
      at('uDoor'),
      HALL_DOORS.flatMap((door) => [door.x, door.y, door.width, door.height]),
    )
    gl.uniform3fv(
      at('uLight'),
      HALL_DOORS.flatMap((door) => door.light.map((value) => value / 255)),
    )
    gl.uniform3fv(
      at('uPaneX'),
      HALL_DOORS.flatMap((door) => [
        door.x + (door.pane[0] / 100) * door.width,
        door.x + (door.pane[1] / 100) * door.width,
        door.sill,
      ]),
    )
    gl.uniform4fv(
      at('uPaneY'),
      HALL_DOORS.flatMap((door) =>
        door.pane.slice(2).map((value) => door.y + (value / 100) * door.height),
      ),
    )
  }

  let readiness: Readiness = 'soon'
  const unitOf = (from: string): TextureName => {
    if (from === PARTS) return 'tParts'
    if (from === wholeOf('night')) return 'tNight'
    if (from === wholeOf('day')) return 'tDay'
    return from === nearOf('night') ? 'tNightNear' : 'tDayNear'
  }

  return {
    readiness() {
      if (readiness !== 'soon') return readiness
      if (beside !== null) {
        const done = beside.COMPLETION_STATUS_KHR
        if (gl.getProgramParameter(program, done) !== true) return 'soon'
      }
      const linked = gl.getProgramParameter(program, gl.LINK_STATUS) === true
      if (linked) setUp()
      readiness = linked ? 'now' : 'never'
      return readiness
    },
    needs: (sky) => [wholeOf(sky), PARTS],
    likes: (sky) => [nearOf(sky)],
    take(from, picture) {
      const unit = TEXTURES.indexOf(unitOf(from))
      const format = from === PARTS ? gl.RGB : gl.RGBA
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, textures[unit])
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, from !== PARTS)
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
      gl.texImage2D(gl.TEXTURE_2D, 0, format, format, gl.UNSIGNED_BYTE, picture)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        gl.LINEAR_MIPMAP_LINEAR,
      )
      for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
        gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
      }
      if ('close' in picture) picture.close()
    },
    draw(scene, sharp, has) {
      const { camera } = scene
      const night = has(wholeOf('night'))
      const noon = has(wholeOf('day'))
      const day = noon ? (night ? scene.day : 1) : 0
      const near =
        (day > 0.999 || has(nearOf('night'))) &&
        (day < 0.001 || has(nearOf('day')))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(at('uCard'), canvas.width / sharp, canvas.height / sharp)
      gl.uniform1f(at('uSharp'), sharp)
      gl.uniform1f(at('uPlace'), scene.place)
      gl.uniform1f(at('uDay'), day)
      gl.uniform1f(at('uNear'), near ? 1 : 0)
      gl.uniform1f(at('uZoom'), scene.zoom)
      const { x, y, scale, middle } = camera
      gl.uniform4f(at('uCamera'), x, y, scale, middle)
      gl.uniform1fv(at('uOpen'), scene.open)
      gl.uniform1fv(at('uGone'), scene.gone)
      gl.uniform3fv(
        at('uGround'),
        GROUND.map(([dark, light]) => (dark + (light - dark) * day) / 255),
      )
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    free: giveBack,
  }
}

/** How often the shader is asked whether it is there, ms. */
const ASK_EVERY = 40
/** Graphics lost more often than this stay lost. */
const LOSSES = 2
/** Pictures that didn't come are asked for again after this, ms, then after
 *  twice as long and so on, this many times. */
const AGAIN_AFTER = 2_000
const AGAIN = 5

export function createMarbleHall(options: MarbleHallOptions): MarbleHall {
  const stop = new AbortController()
  const skies = new Set<ResolvedAtmosphere>()
  const loaded = new Set<string>()
  const asked = new Set<string>()
  const missed = new Set<string>()
  let canvas: HTMLCanvasElement | null = null
  let painter: Painter | null = null
  let card = { width: 1, height: 1, door: 1 }
  let sharp = 1
  let losses = 0
  let waiting: number | undefined
  let again: number | undefined
  let tries = 0
  let madeAt = 0

  const fit = (): void => {
    if (canvas === null) return
    const pixels = window.devicePixelRatio || 1
    sharp = Math.min(options.sharpest(card.width), pixels)
    const width = Math.max(1, Math.round(card.width * sharp))
    const height = Math.max(1, Math.round(card.height * sharp))
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
  }

  const has = (sky: ResolvedAtmosphere): boolean =>
    painter?.readiness() === 'now' &&
    painter.needs(sky).every((from) => loaded.has(from))

  const ask = (sky: ResolvedAtmosphere): void => {
    const mine = painter
    if (mine === null || stop.signal.aborted) return
    const needs = mine.needs(sky)
    const all = needs.every((from) => loaded.has(from))
    const likes = all && card.door * sharp > SMALL_DOOR ? mine.likes(sky) : []
    for (const from of [...needs, ...likes]) {
      if (asked.has(from)) continue
      asked.add(from)
      load(from, stop.signal).then(
        (picture) => {
          // Another canvas has come in its place, and asks for itself.
          if (painter !== mine) return
          mine.take(from, picture)
          loaded.add(from)
          ask(sky)
          show()
        },
        () => {
          if (painter !== mine) return
          missed.add(from)
          if (tries >= AGAIN) return
          again ??= window.setTimeout(askAgain, AGAIN_AFTER * (tries + 1))
        },
      )
    }
  }
  const askAll = (): void => {
    for (const sky of skies) ask(sky)
  }
  const askAgain = (): void => {
    again = undefined
    tries += 1
    for (const from of missed) asked.delete(from)
    missed.clear()
    askAll()
  }
  /** The network is back: it asks at once, and as often as at first. */
  const handleOnline = (): void => {
    window.clearTimeout(again)
    tries = 0
    askAgain()
  }

  const make = (lit: boolean): void => {
    window.clearTimeout(waiting)
    waiting = undefined
    painter?.free()
    canvas?.remove()
    loaded.clear()
    asked.clear()
    const next = document.createElement('canvas')
    painter = lit ? litPainter(next) : plainPainter(next)
    if (lit && painter === null) return make(false)
    canvas = next
    madeAt = performance.now()
    // A phone takes a page's graphics away while the page is in the back, and
    // a canvas that lost them is made anew. Lost again and again, the hall
    // goes on without the light.
    next.addEventListener('webglcontextlost', () => {
      if (next !== canvas || stop.signal.aborted) return
      losses += 1
      options.onLost()
      make(losses <= LOSSES)
    })
    options.host.append(next)
    fit()
    askAll()
  }

  /** Says that there is more to draw, once the shader is there as well. */
  const show = (): void => {
    if (painter === null || stop.signal.aborted) return
    const readiness = painter.readiness()
    if (readiness === 'now') {
      if (has('night') || has('day')) options.onReady()
      return
    }
    const late = performance.now() - madeAt > LIVE_MERC_WAIT_MS
    if (readiness === 'never' || late) {
      make(false)
      return
    }
    window.clearTimeout(waiting)
    waiting = window.setTimeout(show, ASK_EVERY)
  }

  make(true)
  window.addEventListener('online', handleOnline)

  return {
    want(sky) {
      skies.add(sky)
      ask(sky)
    },
    has,
    size(width, height, door) {
      card = { width, height, door }
      fit()
      askAll()
    },
    draw(scene) {
      if (!has('night') && !has('day')) return
      painter?.draw(scene, sharp, (from) => loaded.has(from))
    },
    free() {
      stop.abort()
      window.removeEventListener('online', handleOnline)
      window.clearTimeout(waiting)
      window.clearTimeout(again)
      painter?.free()
      painter = null
      canvas?.remove()
      canvas = null
    },
  }
}
