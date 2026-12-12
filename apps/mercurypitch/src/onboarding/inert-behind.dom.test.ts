// ============================================================
// The app behind a layer: out of reach while the layer is up
// ============================================================

import { afterEach, describe, expect, it } from 'vitest'
import { inertBehind } from './inert-behind'
import { settle } from './onboarding-capture.test-fixtures'

afterEach(() => {
  document.body.replaceChildren()
})

/** A page: the app, a shell holding what comes before the layer, the layer, a sheet after it. */
function page(): {
  app: HTMLElement
  rail: HTMLElement
  layer: HTMLElement
  sheet: HTMLElement
  shell: HTMLElement
} {
  const app = document.createElement('div')
  const shell = document.createElement('div')
  const rail = document.createElement('nav')
  const layer = document.createElement('div')
  const sheet = document.createElement('section')
  shell.append(rail, layer, sheet)
  document.body.append(app, shell)
  return { app, rail, layer, sheet, shell }
}

describe('inertBehind', () => {
  it('makes everything drawn before the layer inert, up to the body, and nothing after it', () => {
    const { app, rail, layer, sheet, shell } = page()

    inertBehind(layer)

    expect(app.inert).toBe(true)
    expect(rail.inert).toBe(true)
    expect(layer.inert).not.toBe(true)
    expect(shell.inert).not.toBe(true)
    // Sheets are drawn after the layer, over it, and stay in reach.
    expect(sheet.inert).not.toBe(true)
  })

  it('gives back only what it made inert, once, however often it is called', () => {
    const { app, rail, layer } = page()
    rail.inert = true

    const giveBack = inertBehind(layer)
    giveBack()
    app.inert = true
    giveBack()

    expect(rail.inert).toBe(true)
    // Made inert since by somebody else: theirs to give back.
    expect(app.inert).toBe(true)
  })

  it('reaches what is drawn before the layer while it is up, and gives that back too', async () => {
    const { layer, shell } = page()
    const giveBack = inertBehind(layer)

    const late = document.createElement('aside')
    shell.prepend(late)
    const after = document.createElement('div')
    document.body.append(after)
    await settle()

    expect(late.inert).toBe(true)
    expect(after.inert).not.toBe(true)
    giveBack()
    expect(late.inert).toBe(false)
  })
})
