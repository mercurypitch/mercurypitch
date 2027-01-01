// ============================================================
// Party face morph — one portrait that turns into another
// ============================================================
//
// A net lies over both portraits, and for each of its knots somebody has worked
// out beforehand where it is in either: on the eyes, the lips, the hairline, the
// brim of a hat (scripts/morph-faces.py). On the way from one to the other the
// net slides over, so there is one pair of eyes and one mouth at any moment.
// The colours don't change all at once: first the hair, from the crown down,
// then the face, then the clothes. Two heads of hair at half strength would be a
// double exposure, and like this it is one person who changes.
//
// The graphics chip does it with two pictures and one draw call. A set without
// WebGL gets a slow blend instead.

/** Where a portrait stands, in the canvas's own pixels. */
export interface FaceBox {
  x: number
  y: number
  width: number
  height: number
}

/** One of the two: its picture, and where it stands. */
export interface Side {
  picture: ImageBitmap | HTMLImageElement
  box: FaceBox
}

/** Two numbers for every knot of the net, row by row. */
export interface Net {
  /** Where it lies in the one portrait and in the other: across and down, in
   * shares of the picture. */
  from: Float32Array
  to: Float32Array
  /** When its colours begin to change and how long they take, in shares of the
   * whole change. */
  when: Float32Array
}

/** A place behind words lets less of a portrait through: nothing is left of it
 * this far from the middle of the face, in the canvas's pixels. */
export interface Veil {
  x: number
  y: number
  left: number
  right: number
  up: number
  down: number
}

/** How many knots every net has. */
export const NET = { across: 30, down: 37 }

export interface FaceMorph {
  readonly kind: 'webgl' | 'blend'
  readonly canvas: HTMLCanvasElement
  /** The next change. Nothing is drawn yet. */
  take(from: Side, to: Side, net: Net, veil?: Veil): void
  /** The picture `share` of the way through, 0 to 1. At either end it is the
   * portrait itself, so a canvas that isn't drawn again just stands there. */
  draw(share: number): void
  end(): void
}

/** How far the net has come: it sets out and arrives softly. */
export function shapeAt(share: number): number {
  const at = Math.min(1, Math.max(0, share))
  return at * at * (3 - 2 * at)
}

/** In the finished pictures a person fades out downwards and to the sides
 * (scripts/melt-faces.mjs). That fade belongs to the place and not to the
 * person: a shoulder that slides up mustn't take its fade along. */
const VERTEX = `
attribute vec2 a_from;
attribute vec2 a_to;
attribute vec2 a_when;
uniform vec4 u_from;
uniform vec4 u_to;
uniform vec2 u_middle;
uniform vec4 u_reach;
uniform float u_shape;
uniform float u_share;
varying vec2 v_from;
varying vec2 v_to;
varying vec2 v_strong;
const float MIDDLE = 0.4625;
float remains(vec2 at) {
  float across = abs(at.x * 2.0 - 1.0);
  float over = at.y - MIDDLE;
  float down = over < 0.0 ? -over / MIDDLE : over * 2.0;
  float out_ = pow(across * across * across + down * down * down, 0.3333);
  return (1.0 - smoothstep(0.72, 1.04, out_)) * (1.0 - smoothstep(0.66, 0.93, at.y));
}
float unveiled(vec2 away) {
  vec2 far = mix(away / u_reach.yw, -away / u_reach.xz, vec2(lessThan(away, vec2(0.0))));
  return 1.0 - smoothstep(0.36, 0.96, length(far));
}
void main() {
  vec2 at = mix(a_from * u_from.zw + u_from.xy, a_to * u_to.zw + u_to.xy, u_shape);
  vec4 box = mix(u_from, u_to, u_shape);
  float here = remains((at - box.xy) / box.zw) + 0.02;
  v_from = a_from;
  v_to = a_to;
  vec2 keep = min(vec2(1.0), here / (vec2(remains(a_from), remains(a_to)) + 0.02));
  float came = clamp((u_share - a_when.x) / a_when.y, 0.0, 1.0);
  came = came * came * (3.0 - 2.0 * came);
  v_strong = keep * vec2(1.0 - came, came) * unveiled(at - u_middle);
  gl_Position = vec4(at.x * 2.0 - 1.0, 1.0 - at.y * 2.0, 0.0, 1.0);
}`
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D u_one;
uniform sampler2D u_other;
varying vec2 v_from;
varying vec2 v_to;
varying vec2 v_strong;
void main() {
  gl_FragColor = texture2D(u_one, v_from) * v_strong.x
    + texture2D(u_other, v_to) * v_strong.y;
}`

function link(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram()
  if (program === null) return null
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(kind)
    if (shader === null) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) === true
    ? program
    : null
}

/** Two triangles in every mesh of the net. */
function meshes(): Uint16Array {
  const { across, down } = NET
  const corners: number[] = []
  for (let row = 0; row < down - 1; row += 1)
    for (let column = 0; column < across - 1; column += 1) {
      const at = row * across + column
      corners.push(at, at + 1, at + across)
      corners.push(at + 1, at + across + 1, at + across)
    }
  return new Uint16Array(corners)
}

/** A picture on the graphics chip, and which one it is. */
interface Hung {
  texture: WebGLTexture | null
  picture: Side['picture'] | null
}

function hangUp(
  gl: WebGLRenderingContext,
  { texture }: Hung,
  picture: Side['picture'],
): void {
  gl.bindTexture(gl.TEXTURE_2D, texture)
  // A bitmap comes with its see-through parts worked in, an image doesn't.
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture)
  for (const [name, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, name, value)
}

const SEE_THROUGH: WebGLContextAttributes = {
  alpha: true,
  antialias: false,
  depth: false,
  stencil: false,
}

/** No veil at all. */
const CLEAR: Veil = { x: 0, y: 0, left: 1e6, right: 1e6, up: 1e6, down: 1e6 }

function bendingMorph(canvas: HTMLCanvasElement): FaceMorph | null {
  const gl = canvas.getContext('webgl', SEE_THROUGH)
  const program = gl === null ? null : link(gl)
  if (gl === null || program === null) return null
  gl.useProgram(program)
  const at = (name: string): WebGLUniformLocation | null =>
    gl.getUniformLocation(program, name)
  const [shape, came] = [at('u_shape'), at('u_share')]
  const [middle, reach] = [at('u_middle'), at('u_reach')]
  const pictures = [at('u_one'), at('u_other')]
  const places = [at('u_from'), at('u_to')]
  const knots = (['from', 'to', 'when'] as const).map((name) => {
    const slot = gl.getAttribLocation(program, `a_${name}`)
    gl.enableVertexAttribArray(slot)
    return { name, slot, buffer: gl.createBuffer() }
  })
  const corners = meshes()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners, gl.STATIC_DRAW)
  let hung: Hung[] = [0, 1].map(() => ({
    texture: gl.createTexture(),
    picture: null,
  }))

  return {
    kind: 'webgl',
    canvas,
    take(from, to, net, veil = CLEAR) {
      const { width, height } = canvas
      gl.uniform2f(middle, veil.x / width, veil.y / height)
      gl.uniform4f(
        reach,
        veil.left / width,
        veil.right / width,
        veil.up / height,
        veil.down / height,
      )
      const sides = [from, to]
      // The one that has just arrived is there already.
      if (hung[1].picture === from.picture) hung = [hung[1], hung[0]]
      sides.forEach(({ picture, box }, side) => {
        if (hung[side].picture !== picture) {
          hangUp(gl, hung[side], picture)
          hung[side].picture = picture
        }
        gl.uniform4f(
          places[side],
          box.x / width,
          box.y / height,
          box.width / width,
          box.height / height,
        )
      })
      for (const { name, slot, buffer } of knots) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(gl.ARRAY_BUFFER, net[name], gl.STATIC_DRAW)
        gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 0, 0)
      }
    },
    draw(share) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      hung.forEach(({ texture }, unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.uniform1i(pictures[unit], unit)
      })
      gl.uniform1f(shape, shapeAt(share))
      gl.uniform1f(came, share)
      gl.drawElements(gl.TRIANGLES, corners.length, gl.UNSIGNED_SHORT, 0)
    },
    end() {
      const ends = gl.getExtension('WEBGL_lose_context')
      if (ends !== null) ends.loseContext()
    },
  }
}

/** What a veil lets through, as a small picture to lay over the canvas. */
function veilPicture(
  veil: Veil,
  wide: number,
  tall: number,
): HTMLCanvasElement {
  const small = document.createElement('canvas')
  small.width = small.height = 48
  const ctx = small.getContext('2d')
  if (ctx === null) return small
  const dots = ctx.createImageData(48, 48)
  for (let n = 0; n < 48 * 48; n += 1) {
    const x = (((n % 48) + 0.5) / 48) * wide - veil.x
    const y = ((Math.floor(n / 48) + 0.5) / 48) * tall - veil.y
    const across = x / (x < 0 ? veil.left : veil.right)
    const down = y / (y < 0 ? veil.up : veil.down)
    const far = (Math.sqrt(across * across + down * down) - 0.36) / 0.6
    dots.data[n * 4 + 3] = 255 * (1 - shapeAt(far))
  }
  ctx.putImageData(dots, 0, 0)
  return small
}

/** The one fades out while the other fades in, and together they are never
 * darker than either. */
function blendingMorph(canvas: HTMLCanvasElement): FaceMorph {
  const ctx = canvas.getContext('2d')
  let sides: Side[] = []
  let over: HTMLCanvasElement | null = null
  return {
    kind: 'blend',
    canvas,
    take(from, to, _net, veil) {
      sides = [from, to]
      const { width, height } = canvas
      over = veil === undefined ? null : veilPicture(veil, width, height)
    },
    draw(share) {
      if (ctx === null) return
      const came = shapeAt(share)
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.globalCompositeOperation = 'lighter'
      sides.forEach(({ picture, box }, side) => {
        ctx.globalAlpha = side === 0 ? 1 - came : came
        if (ctx.globalAlpha === 0) return
        ctx.drawImage(picture, box.x, box.y, box.width, box.height)
      })
      ctx.globalAlpha = 1
      if (over === null) return
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(over, 0, 0, canvas.width, canvas.height)
    },
    end() {
      sides = []
      canvas.width = canvas.height = 0
    },
  }
}

/** A canvas that turns portraits into each other. `isPlain` asks for the slow
 * blend: for somebody who wants less movement, or after the graphics chip has
 * let go of its pictures. */
export function createFaceMorph(
  width: number,
  height: number,
  isPlain = false,
): FaceMorph {
  const canvas = (): HTMLCanvasElement => {
    const fresh = document.createElement('canvas')
    fresh.width = Math.round(width)
    fresh.height = Math.round(height)
    return fresh
  }
  // A canvas that was asked for WebGL once has no other context to give.
  return (isPlain ? null : bendingMorph(canvas())) ?? blendingMorph(canvas())
}

/** How fine the numbers of a net are kept: so many steps to one. */
export const NET_STEPS = 4096

/** The nets of a file, one after the other (scripts/morph-faces.py). */
export function readNets(file: ArrayBuffer): Net[] {
  const size = NET.across * NET.down * 2
  const numbers = new Int16Array(file)
  const nets: Net[] = []
  const part = (from: number): Float32Array => {
    const shares = new Float32Array(size)
    for (let n = 0; n < size; n += 1) shares[n] = numbers[from + n] / NET_STEPS
    return shares
  }
  for (let at = 0; at + 3 * size <= numbers.length; at += 3 * size)
    nets.push({
      from: part(at),
      to: part(at + size),
      when: part(at + 2 * size),
    })
  return nets
}
