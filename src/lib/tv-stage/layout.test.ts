import { afterEach, describe, expect, it } from 'vitest'
import { setStageFace, stageFont } from './layout'

afterEach(() => {
  setStageFace(null)
})

describe('the stage’s typeface', () => {
  it('is the device’s own until a page sets one it has loaded', () => {
    const own = stageFont(700, 71.6)
    expect(own).toMatch(/^700 72px -apple-system/)
    setStageFace("Inter, 'LG Smart UI', sans-serif")
    expect(stageFont(600, 40)).toBe("600 40px Inter, 'LG Smart UI', sans-serif")
    setStageFace(null)
    expect(stageFont(700, 71.6)).toBe(own)
  })
})
