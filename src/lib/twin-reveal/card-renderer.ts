// ============================================================
// Card renderer — one WebGL2 context, one program, five pictures
// ============================================================
//
// Draws the voice twin's card. Everything slow happens before the first
// frame: the program is asked for at once and never waited on (the driver
// compiles beside the page where it offers KHR_parallel_shader_compile, see
// src/lib/merc/programs.ts for what asking too early costs), and the five
// printed sheets go up one at a time. While the card moves there are seven
// draws a frame with the reflection on the floor, four without, and no upload.
//
// The card is drawn as it is wound (card-mesh.ts), which leaves out the side
// toward the eye; that one comes next, with the culling turned round. Near a
// face it fades in over the line of gold that the resting card has there. But
// where nothing is drawn yet the night would show through a fading side, so it
// is drawn twice: in full into those gaps first, then faded over the gold.
// What light it has glows round the card last.
//
// dispose() hands the context back. A browser keeps about sixteen of them
// and drops the oldest for a new one, so a reveal that kept its own would in
// time take Merc's.

import { CARD_THICKNESS, cardMesh, EYE, VERTEX_SIZE } from './card-mesh'
import { CARD_FRAG, CARD_VERT } from './card-shaders'
import type { CardFrame } from './reveal-frame'

/** The sheets by the shader's own names: twin, its mask, range, its mask, painting. */
export const CARD_SHEETS = ['tA', 'mA', 'tB', 'mB', 'tP'] as const
export type CardSheet = (typeof CARD_SHEETS)[number]

/** What a picture is told. card-shaders.spec.ts holds the shader to these names. */
export const CARD_UNIFORMS = [
  'uP',
  'uR',
  'uT',
  'uL',
  'uVeil',
  'uCap',
  'uBand',
  'uLt',
  'uMir',
  'uLight',
  'uSide',
  'uMeet',
  'uShine',
  'uNear',
] as const
type Uniform = (typeof CARD_UNIFORMS)[number]

const NEAR = 0.5
const FAR = 6

/** What uNear says of a draw: the card as it is wound, the side toward the
 *  eye, and that side where nothing is drawn yet. */
const AS_WOUND = 0
const NEAR_SIDE = 1
const INTO_GAPS = 2

/** A side that faces the eye no more than this has no glow. */
const GLOW_FROM = 0.06

export interface CardRenderer {
  /** Hands the driver the program to compile. Apart from the context, since
   *  each of the two can hold a slow phone for a tenth of a second. */
  readonly start: () => void
  /** True once the driver has finished the program; asking never waits. */
  readonly linked: () => boolean
  /** Sends one printed sheet up; the caller may let go of it after. */
  readonly upload: (sheet: CardSheet, source: HTMLCanvasElement) => void
  /** The stage in CSS pixels, and device pixels for each of them. */
  readonly resize: (width: number, height: number, density: number) => void
  readonly draw: (frame: CardFrame) => void
  readonly dispose: () => void
}

/** Column-major turn: yaw first, then pitch, then roll. Degrees. */
export function turnMatrix(yaw: number, pitch: number, roll: number): number[] {
  const rad = Math.PI / 180
  const [cy, sy] = [Math.cos(yaw * rad), Math.sin(yaw * rad)]
  const [cx, sx] = [Math.cos(pitch * rad), Math.sin(pitch * rad)]
  const [cz, sz] = [Math.cos(roll * rad), Math.sin(roll * rad)]
  const times = (a: readonly number[], b: readonly number[]): number[] => {
    const r: number[] = []
    for (let c = 0; c < 3; c++) {
      for (let i = 0; i < 3; i++) {
        r.push(
          a[i] * b[c * 3] + a[3 + i] * b[c * 3 + 1] + a[6 + i] * b[c * 3 + 2],
        )
      }
    }
    return r
  }
  const aboutY = [cy, 0, -sy, 0, 1, 0, sy, 0, cy]
  const aboutX = [1, 0, 0, 0, cx, sx, 0, -sx, cx]
  const aboutZ = [cz, sz, 0, -sz, cz, 0, 0, 0, 1]
  return times(aboutZ, times(aboutX, aboutY))
}

function startProgram(gl: WebGL2RenderingContext): WebGLProgram {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, CARD_VERT],
    [gl.FRAGMENT_SHADER, CARD_FRAG],
  ] as const) {
    const shader = gl.createShader(type)
    if (shader === null) throw new Error('No shader object')
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    // Goes with the program.
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  return program
}

/**
 * Null where the browser has no WebGL2 to give, or only one drawn by the CPU
 * (`software` takes that one all the same: for pictures, never for a page).
 * `onLost` is called at most once, when the context is gone for good as far
 * as this renderer is concerned: it does not build itself up again.
 */
export function createCardRenderer(
  canvas: HTMLCanvasElement,
  options: {
    readonly isSoftware: (renderer: unknown) => boolean
    readonly software?: boolean
    readonly onLost: () => void
    /** How high up the side the two lights meet (card-edge.ts). */
    readonly meet: number
  },
): CardRenderer | null {
  const software = options.software === true
  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: !software,
  })
  if (gl === null) return null
  const giveBack = (): void => {
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
  if (!software) {
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const name: unknown = gl.getParameter(
      info === null ? gl.RENDERER : info.UNMASKED_RENDERER_WEBGL,
    )
    if (options.isSoftware(name)) {
      giveBack()
      return null
    }
  }

  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  let program: WebGLProgram | null = null
  const mesh = cardMesh()
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW)
  const sheets = new Map<CardSheet, WebGLTexture>()
  let places: Record<Uniform, WebGLUniformLocation | null> | null = null
  let stage = { width: 1, height: 1 }
  let gone = false

  const lost = (e: Event): void => {
    e.preventDefault()
    if (gone) return
    gone = true
    options.onLost()
  }
  canvas.addEventListener('webglcontextlost', lost)

  const start = (): void => {
    if (!gone) program ??= startProgram(gl)
  }

  const linked = (): boolean =>
    !gone &&
    program !== null &&
    (parallel === null ||
      gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR) === true)

  // The first read of the program waits for the driver, so it is left until
  // somebody draws.
  const begin = (
    made: WebGLProgram,
  ): Record<Uniform, WebGLUniformLocation | null> => {
    if (gl.getProgramParameter(made, gl.LINK_STATUS) !== true) {
      throw new Error(`Card program: ${gl.getProgramInfoLog(made)}`)
    }
    gl.useProgram(made)
    for (const [name, size, offset] of [
      ['p', 3, 0],
      ['n', 3, 12],
      ['k', 1, 24],
    ] as const) {
      const at = gl.getAttribLocation(made, name)
      gl.enableVertexAttribArray(at)
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, VERTEX_SIZE * 4, offset)
    }
    CARD_SHEETS.forEach((name, unit) => {
      gl.uniform1i(gl.getUniformLocation(made, name), unit)
    })
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.CULL_FACE)
    gl.cullFace(gl.BACK)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0, 0, 0, 0)
    return Object.fromEntries(
      CARD_UNIFORMS.map((name) => [name, gl.getUniformLocation(made, name)]),
    ) as Record<Uniform, WebGLUniformLocation | null>
  }

  const upload = (sheet: CardSheet, source: HTMLCanvasElement): void => {
    if (gone) return
    const old = sheets.get(sheet)
    if (old !== undefined) gl.deleteTexture(old)
    const texture = gl.createTexture()
    sheets.set(sheet, texture)
    gl.activeTexture(gl.TEXTURE0 + CARD_SHEETS.indexOf(sheet))
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    gl.generateMipmap(gl.TEXTURE_2D)
    const set = (name: number, value: number): void =>
      gl.texParameteri(gl.TEXTURE_2D, name, value)
    set(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    set(gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    set(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    set(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    // A card seen from the side: without it the print turns to mush there.
    const slant = gl.getExtension('EXT_texture_filter_anisotropic')
    if (slant !== null) {
      const most = Number(gl.getParameter(slant.MAX_TEXTURE_MAX_ANISOTROPY_EXT))
      gl.texParameterf(
        gl.TEXTURE_2D,
        slant.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(8, most),
      )
    }
  }

  const resize = (width: number, height: number, density: number): void => {
    stage = { width, height }
    const w = Math.max(1, Math.round(width * density))
    const h = Math.max(1, Math.round(height * density))
    if (canvas.width !== w) canvas.width = w
    if (canvas.height !== h) canvas.height = h
    if (!gone) gl.viewport(0, 0, w, h)
  }

  const drawCard = (near: WebGLUniformLocation | null): void => {
    gl.uniform1f(near, AS_WOUND)
    gl.drawArrays(gl.TRIANGLES, 0, mesh.glow)
  }

  /** The side toward the eye. Its triangles look inwards, so it is their
   *  backs that are seen; on the floor, where the card is mirrored, it is
   *  their fronts. */
  const drawSide = (
    near: WebGLUniformLocation | null,
    floor: boolean,
  ): void => {
    const side = (): void =>
      gl.drawArrays(gl.TRIANGLES, mesh.side, mesh.glow - mesh.side)
    gl.enable(gl.BLEND)
    gl.cullFace(floor ? gl.BACK : gl.FRONT)
    if (!floor) {
      gl.uniform1f(near, INTO_GAPS)
      gl.blendFunc(gl.ONE_MINUS_DST_ALPHA, gl.ONE)
      gl.depthMask(false)
      side()
      gl.depthMask(true)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    }
    gl.uniform1f(near, NEAR_SIDE)
    side()
    gl.cullFace(gl.BACK)
    gl.disable(gl.BLEND)
  }

  const drawGlow = (): void => {
    gl.enable(gl.BLEND)
    // Light on light comes up to white and not over it, and darkens nothing.
    gl.blendFuncSeparate(
      gl.ONE,
      gl.ONE_MINUS_SRC_COLOR,
      gl.ONE,
      gl.ONE_MINUS_SRC_ALPHA,
    )
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.CULL_FACE)
    gl.drawArrays(gl.TRIANGLES, mesh.glow, mesh.count - mesh.glow)
    gl.enable(gl.CULL_FACE)
    gl.enable(gl.DEPTH_TEST)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.disable(gl.BLEND)
  }

  const draw = (f: CardFrame): void => {
    if (gone || sheets.size < CARD_SHEETS.length || f.height <= 0) return
    start()
    if (program === null) return
    places ??= begin(program)
    const at = places
    // One unit is the card's height, and the eye keeps its distance, so the
    // card's size on the stage is exact at its middle.
    const across = stage.width / f.height
    const up = stage.height / f.height
    const depth = FAR - NEAR
    gl.uniformMatrix4fv(
      at.uP,
      false,
      new Float32Array([
        (2 * EYE) / across,
        0,
        0,
        0,
        0,
        (2 * EYE) / up,
        0,
        0,
        0,
        0,
        -(FAR + NEAR) / depth,
        -1,
        0,
        0,
        (-2 * FAR * NEAR) / depth,
        0,
      ]),
    )
    gl.uniformMatrix3fv(at.uR, false, turnMatrix(f.yaw, f.pitch, f.roll))
    const middleY = (stage.height / 2 - f.y) / f.height
    gl.uniform3f(
      at.uT,
      (f.x - stage.width / 2) / f.height,
      middleY,
      -EYE - CARD_THICKNESS / 2,
    )
    gl.uniform1f(at.uL, f.line)
    gl.uniform1f(at.uVeil, f.veil)
    gl.uniform1f(at.uCap, f.caption)
    gl.uniform1f(at.uBand, f.band)
    gl.uniform2f(at.uLt, f.lightX, f.lightY)
    gl.uniform1f(at.uLight, f.brightness)
    const { side, facing, gap, flash } = f.edge
    const glows = facing > GLOW_FROM
    gl.uniform2f(at.uSide, side, facing)
    gl.uniform3f(at.uMeet, gap, options.meet, flash)
    gl.uniform1f(at.uShine, f.shine)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    if (f.mirror > 0.01) {
      // The floor: the same card once more, upside down and fading.
      gl.uniform3f(at.uMir, 1, middleY - 0.545, f.mirror)
      gl.cullFace(gl.FRONT)
      gl.enable(gl.BLEND)
      drawCard(at.uNear)
      drawSide(at.uNear, true)
      if (glows) drawGlow()
      gl.clear(gl.DEPTH_BUFFER_BIT)
    }
    gl.uniform3f(at.uMir, 0, 0, 0)
    drawCard(at.uNear)
    drawSide(at.uNear, false)
    if (glows) drawGlow()
  }

  const dispose = (): void => {
    canvas.removeEventListener('webglcontextlost', lost)
    const already = gone
    gone = true
    if (already) {
      // The driver took everything back; the canvas still holds its pixels.
      canvas.width = 0
      canvas.height = 0
      return
    }
    for (const texture of sheets.values()) gl.deleteTexture(texture)
    sheets.clear()
    gl.deleteBuffer(buffer)
    const finish = (polls: number): void => {
      const busy =
        program !== null &&
        parallel !== null &&
        polls > 0 &&
        !gl.isContextLost() &&
        gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR) !== true
      // Losing a context while Windows still compiles for it holds the page
      // until that ends, so wait for it beside the page (Merc's lesson).
      if (busy) {
        window.setTimeout(() => finish(polls - 1), 200)
        return
      }
      gl.deleteProgram(program)
      giveBack()
      canvas.width = 0
      canvas.height = 0
    }
    finish(300)
  }

  return { start, linked, upload, resize, draw, dispose }
}
