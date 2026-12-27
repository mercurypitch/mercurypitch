// ============================================================
// The mic's look for a canvas — held to the app's own icons, code and CSS
// ============================================================

import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { DEFAULT_MIC_THEME, MIC_GLYPH, MIC_LOOK, micPalette, mixSrgb, withAlpha, } from './mic-look'

const here = dirname(fileURLToPath(import.meta.url))
const css = readFileSync(join(here, 'MicFace.module.css'), 'utf8')
const face = readFileSync(join(here, 'MicFace.tsx'), 'utf8')
const icons = readFileSync(join(here, '..', 'icons.tsx'), 'utf8')
const buttonCss = readFileSync(join(here, '..', 'MicButton.module.css'), 'utf8')

describe('sRGB mixing matches CSS color-mix(in srgb, ...)', () => {
  it('blends two hex colours linearly in sRGB', () => {
    expect(mixSrgb('#2dd4bf', '#ffffff', 0.3)).toBe('rgb(192, 242, 236)')
    expect(mixSrgb('#2dd4bf', '#2a3aa8', 0.62)).toBe('rgb(44, 153, 182)')
    expect(mixSrgb('#2dd4bf', '#ffffff', 0.55)).toBe('rgb(140, 231, 220)')
    expect(mixSrgb('#2dd4bf', '#ffffff', 0.82)).toBe('rgb(83, 220, 203)')
  })

  it('produces rgba strings with exact alpha', () => {
    expect(withAlpha('#2dd4bf', 0.45)).toBe('rgba(45, 212, 191, 0.45)')
    expect(withAlpha('#2dd4bf', 0.62)).toBe('rgba(45, 212, 191, 0.62)')
    expect(withAlpha('#2dd4bf', 0)).toBe('rgba(45, 212, 191, 0)')
  })
})

describe('the shared mic look', () => {
  it('derives every state colour from the theme tokens without color-mix()', () => {
    const colors = micPalette(DEFAULT_MIC_THEME)

    expect(colors.readyRim).toEqual([
      [0, '#49f0e0'],
      [0.45, '#2a86e8'],
      [1, '#7b4cf5'],
    ])
    expect(colors.readyGround).toBe('#11161f')
    expect(colors.readyInk).toBe('#ffffff')
    expect(colors.waitRim).toBe('rgba(45, 212, 191, 0.45)')
    expect(colors.waitInk).toBe('rgba(45, 212, 191, 0.62)')
    expect(colors.singStops).toEqual([
      [0, 'rgb(192, 242, 236)'],
      [0.55, '#2dd4bf'],
      [1, 'rgb(44, 153, 182)'],
    ])
    expect(colors.singInk).toBe('#0a1238')
    expect(colors.wave).toBe('rgb(83, 220, 203)')
    for (const value of [
      colors.waitRim,
      colors.waitInk,
      colors.singRing,
      colors.singShadow,
      colors.wave,
    ]) {
      expect(value).not.toContain('color-mix')
    }
  })

  it('keeps MicFace’s proportions in one place', () => {
    expect(MIC_LOOK.discSize).toBe(84)
    expect(MIC_LOOK.smallIconRatio).toBeCloseTo(17 / 30, 6)
    expect(MIC_LOOK.glowRatio).toBe(2.26)
    expect(MIC_LOOK.waveLineRatio).toBe(0.034)
  })

  it('stays locked to MicFace.module.css values so app and TV never drift', () => {
    expect(css).toContain(`var(--mic-size, ${String(MIC_LOOK.discSize)}px)`)
    expect(css).toContain(`var(--mic-lit, ${DEFAULT_MIC_THEME.lit})`)
    expect(css).toContain(`var(--mic-ground, ${DEFAULT_MIC_THEME.ground})`)
    expect(css).toContain(`calc(var(--size) * ${String(MIC_LOOK.glowRatio)})`)
    expect(css).toContain(
      `calc(var(--size) * ${String(MIC_LOOK.waveLineRatio)})`,
    )
    expect(css).toContain(
      `calc(var(--size) * ${String(MIC_LOOK.singShadowBlurRatio)})`,
    )
    expect(css).toContain(
      'linear-gradient(135deg, #49f0e0, #2a86e8 45%, #7b4cf5)',
    )
    expect(buttonCss).toContain(
      `--mic-size: ${String(MIC_LOOK.smallDiscSize)}px`,
    )
    expect(buttonCss).toContain(
      `--mic-icon: ${String(Math.round(MIC_LOOK.smallDiscSize * MIC_LOOK.smallIconRatio))}px`,
    )
  })

  it('draws the mic that icons.tsx has, plain and filled', () => {
    const { viewBox, strokeWidth, capsulePath, cradlePath, stem, base } =
      MIC_GLYPH
    for (const name of ['Mic', 'MicFilled']) {
      const from = icons.indexOf(`export const ${name}: Component`)
      expect(from).toBeGreaterThan(0)
      const icon = icons.slice(from, icons.indexOf('</svg>', from))
      expect(icon).toContain(
        `viewBox="0 0 ${String(viewBox)} ${String(viewBox)}"`,
      )
      expect(icon).toContain('stroke-linecap="round"')
      expect(icon.match(/<(path|line)/g)).toHaveLength(4)
      expect(icon).toContain(`stroke-width="${String(strokeWidth)}"`)
      expect(icon).toContain(`d="${capsulePath}"`)
      expect(icon).toContain(`d="${cradlePath}"`)
      expect(icon).toContain(
        `<line x1="${String(stem.x)}" y1="${String(stem.y1)}" x2="${String(stem.x)}" y2="${String(stem.y2)}" />`,
      )
      expect(icon).toContain(
        `<line x1="${String(base.x1)}" y1="${String(base.y)}" x2="${String(base.x2)}" y2="${String(base.y)}" />`,
      )
    }
  })

  it('fades and steps like MicFace.tsx', () => {
    expect(face).toContain(`const FADE_MS = ${String(MIC_LOOK.fadeMs)}\n`)
    expect(face).toContain(
      `const LONGEST_FRAME_MS = ${String(MIC_LOOK.longestFrameMs)}\n`,
    )
  })

  it('has the same capsule and cradle as numbers for the canvas', () => {
    const { capsule, cradle, capsulePath, cradlePath } = MIC_GLYPH
    const { x, y, w, h, r } = capsule
    expect(w).toBe(2 * r)
    expect(capsulePath).toBe(
      `M${String(x + r)} ${String(y)}a${String(r)} ${String(r)} 0 0 0-${String(r)} ${String(r)}` +
        `v${String(h - 2 * r)}a${String(r)} ${String(r)} 0 0 0 ${String(w)} 0` +
        `V${String(y + r)}a${String(r)} ${String(r)} 0 0 0-${String(r)}-${String(r)}z`,
    )
    const reach = cradle.cy - cradle.topY
    expect(cradlePath).toBe(
      `M${String(cradle.cx + cradle.r)} ${String(cradle.topY)}v${String(reach)}` +
        `a${String(cradle.r)} ${String(cradle.r)} 0 0 1-${String(2 * cradle.r)} 0v-${String(reach)}`,
    )
  })

  it('takes every colour and share from MicFace.module.css', () => {
    const look = css.replace(/\s+/g, ' ')
    const rim = MIC_LOOK.rimRatio * MIC_LOOK.discSize
    const at = (share: number): string => `${String(share * 100)}%`
    for (const rule of [
      '--ink: var(--mic-ink, #fff);',
      `--rim: ${String(rim)}px;`,
      `--rim: ${String(MIC_LOOK.doneRimPx)}px;`,
      `linear-gradient(${String(MIC_LOOK.readyRimAngleDeg)}deg, #49f0e0, #2a86e8 45%, #7b4cf5)`,
      'solid color-mix(in srgb, var(--lit) 45%, transparent)',
      ' color: color-mix(in srgb, var(--lit) 62%, transparent);',
      `circle at ${at(MIC_LOOK.singCenterX)} ${at(MIC_LOOK.singCenterY)},`,
      'color-mix(in srgb, var(--lit) 30%, #fff) 0%, var(--lit) 55%, color-mix(in srgb, var(--lit) 62%, #2a3aa8) 100%',
      '0 0 0 1px color-mix(in srgb, var(--lit) 55%, #fff)',
      'color-mix(in srgb, var(--lit) 55%, transparent);',
      ' color: #0a1238;',
      'color-mix(in srgb, var(--lit) 50%, transparent) 40%, color-mix(in srgb, var(--lit) 20%, transparent) 68%, transparent 100%',
      'color-mix(in srgb, var(--lit) 82%, var(--text-primary, #fff))',
    ])
      expect(look).toContain(rule)
    const { lit } = DEFAULT_MIC_THEME
    const colors = micPalette()
    expect(colors.singRing).toBe(mixSrgb(lit, '#ffffff', 0.55))
    expect(colors.singShadow).toBe(withAlpha(lit, 0.55))
    expect(colors.glowStops).toEqual([
      [0, withAlpha(lit, 0.5)],
      [0.4, withAlpha(lit, 0.5)],
      [0.68, withAlpha(lit, 0.2)],
      [1, withAlpha(lit, 0)],
    ])
  })
})
