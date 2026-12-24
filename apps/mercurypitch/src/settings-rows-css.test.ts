// ============================================================
// A name in Settings keeps clear of the button beside it
// ============================================================
//
// A device's Sign out, a singer's Unblock and a TV's Forget stand right
// beside the name they are for, and a name can be any text. Where it would
// keep too little room the button goes below it, and a word longer than its
// line breaks. At 320 px "Cerrar sesión" left "Dispositivo desconocido"
// 76 px, less than its longer word, whose end ran under the button. jsdom
// lays nothing out, so this works the row out from the stylesheet as written.
// Here rather than beside settings.css, because src/shell/ runs under jsdom,
// which gives no file URL to read from.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  new URL('./shell/settings/settings.css', import.meta.url),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

const ROW = '.mp-set-row'
const ROW_WITH_BUTTON = `${ROW}:has(> .mp-set-row__label + .mp-set-button--small)`
const NAME = '.mp-set-row__label:has(+ .mp-set-button--small)'

/** A declaration of the rule written for exactly this selector. */
function declared(selector: string, property: string): string {
  const rule = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/gu)].find(
    ([, written]) => written.trim() === selector,
  )
  const value = new RegExp(`(?:^|;)\\s*${property}:\\s*([^;]+);`, 'u').exec(
    rule?.[2] ?? '',
  )
  return value?.[1] ?? ''
}

/** The screen's edge beside a list, with the list's border. */
const EDGE = 21
const ICON = 20

/** Whether the row on a phone this wide has room for the button beside. */
function besideAt(phone: number, button: number): boolean {
  const [, side] = declared(ROW, 'padding').split(' ').map(Number.parseFloat)
  const gap = Number.parseFloat(declared(ROW, 'gap'))
  const letter = Number(/(\d+)px/u.exec(declared(ROW, 'font'))?.[1])
  const name = Number.parseFloat(declared(NAME, 'flex-basis')) * letter
  const row = phone - 2 * (EDGE + side)
  return ICON + gap + name + gap + button <= row
}

describe('a row of Settings with a button beside its name', () => {
  it('puts the button below where the name would be left too narrow', () => {
    const cerrarSesion = 130
    const signOut = 92

    expect(declared(ROW_WITH_BUTTON, 'flex-wrap')).toBe('wrap')
    expect(besideAt(320, cerrarSesion)).toBe(false)
    expect(besideAt(360, cerrarSesion)).toBe(true)
    expect(besideAt(320, signOut)).toBe(true)
  })

  it('breaks a name of one long word instead of running under the button', () => {
    expect(declared(NAME, 'overflow-wrap')).toBe('anywhere')
  })
})
