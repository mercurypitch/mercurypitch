// ============================================================
// "Measure latency" takes a finger, and can be read
// ============================================================
//
// The wizard was drawn for a settings panel on a desk. In the phone app it
// stands in a sheet over Settings, Microphone, and in the Ear Lab's drill
// sheet: its Close was 22 px wide, Start 34 px high, and its text 11.84 to
// 12.48 px. jsdom lays nothing out, so this holds the rules as written.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  new URL(
    '../../../src/features/mic-feedback/MicLatencyWizard.module.css',
    import.meta.url,
  ),
  'utf8',
)
  .replace(/\/\*[\s\S]*?\*\//gu, '')
  .replace(/\s+/gu, ' ')

/** What a rule whose selector list ends in `selector` says last, in px. */
function size(selector: string, property: string, from: string): number {
  const said = [...from.matchAll(/([^{}]+)\{([^{}]*)\}/gu)]
    .filter(([, list]) =>
      list.split(', ').some((one) => one.trim() === selector),
    )
    .map(([, , rule]) =>
      new RegExp(`(?:^|;) ?${property}: ([\\d.]+)px`, 'u').exec(rule.trim()),
    )
    .filter((found) => found !== null)
  return Number.parseFloat(said.at(-1)?.[1] ?? '0')
}

/** What holds under a finger alone: that query's block, up to its end. */
const coarse = css.indexOf('@media (pointer: coarse) {') + 26
const touch = css.slice(coarse, css.indexOf('} }', coarse) + 1)
const APP = ':global(:root[data-native-shell])'

describe('the latency sheet in the app', () => {
  it('gives every button a finger’s room', () => {
    expect(size('.close', 'width', touch)).toBeGreaterThanOrEqual(44)
    expect(size('.close', 'height', touch)).toBeGreaterThanOrEqual(44)
    for (const button of ['.primary', '.secondary'])
      expect(size(button, 'min-height', touch), button).toBeGreaterThanOrEqual(
        44,
      )
  })

  it('sets its title no smaller than its text, and as a sheet’s head in Settings', () => {
    const title = /font-size: var\(--mic-wizard-title, ([\d.]+)px\)/u.exec(css)
    const text = size(`${APP} .copy`, 'font-size', css)
    const settings = readFileSync(
      new URL('./shell/settings/settings.css', import.meta.url),
      'utf8',
    )
    const inSettings =
      /\.mp-latency \{[^}]*--mic-wizard-title: ([\d.]+)px/u.exec(settings)

    expect(Number(title?.[1])).toBeGreaterThanOrEqual(text)
    expect(Number(inSettings?.[1])).toBeGreaterThanOrEqual(20)
  })

  it.each(['.copy', '.note', '.current', '.error', '.primary', '.secondary'])(
    'sets %s at 14 px or more',
    (part) => {
      expect(size(`${APP} ${part}`, 'font-size', css)).toBeGreaterThanOrEqual(
        14,
      )
    },
  )
})
