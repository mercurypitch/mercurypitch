// ============================================================
// The voice twin's card: its shader, compiled by a real browser
// ============================================================
//
// A browser without a graphics card, as in CI, shows the reveal's flat picture,
// and so does one whose driver refuses the shader. So nothing else would notice
// a shader that no driver takes: every phone would get the flat card, and every
// test would pass. SwiftShader compiles it here; it never draws the card.

import { expect, test } from '@playwright/test'
import { CARD_SHEETS, CARD_UNIFORMS } from '@/lib/twin-reveal/card-renderer'
import { CARD_FRAG, CARD_VERT } from '@/lib/twin-reveal/card-shaders'

test.use({
  launchOptions: {
    args: [
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--mute-audio',
    ],
  },
})

test("the card's shader compiles, and has a place for all that it is told @smoke", async ({
  page,
}) => {
  const card = await page.evaluate(
    ({ vert, frag, names }) => {
      const gl = document.createElement('canvas').getContext('webgl2')
      if (gl === null) return { said: 'This browser has no WebGL 2.' }
      const program = gl.createProgram()
      let log = ''
      for (const [type, source] of [
        [gl.VERTEX_SHADER, vert],
        [gl.FRAGMENT_SHADER, frag],
      ] as const) {
        const shader = gl.createShader(type)
        if (shader === null) return { said: 'No shader object.' }
        gl.shaderSource(shader, source)
        gl.compileShader(shader)
        log += gl.getShaderInfoLog(shader) ?? ''
        gl.attachShader(program, shader)
      }
      gl.linkProgram(program)
      log += gl.getProgramInfoLog(program) ?? ''
      // A lost context has no place for anything, and says so itself.
      if (gl.isContextLost()) return { said: 'The browser lost its WebGL.' }
      // A driver may remark on a shader that it takes.
      const linked = gl.getProgramParameter(program, gl.LINK_STATUS) === true
      const without = names.filter(
        (name) => gl.getUniformLocation(program, name) === null,
      )
      return { said: linked ? '' : `Not linked. ${log}`, without }
    },
    {
      vert: CARD_VERT,
      frag: CARD_FRAG,
      names: [...CARD_SHEETS, ...CARD_UNIFORMS],
    },
  )
  expect(card).toEqual({ said: '', without: [] })
})
