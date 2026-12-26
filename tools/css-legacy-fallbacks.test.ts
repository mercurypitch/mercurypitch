import { transform } from 'lightningcss'
import { describe, expect, it } from 'vitest'
import { addLegacyColorFallbacks, addViewportUnitFallbacks, alphaFallback, fallbackForValue, parseLiteralColor, } from './css-legacy-fallbacks'

describe('parseLiteralColor', () => {
  it('reads six-digit hex', () => {
    expect(parseLiteralColor('#58a6ff')).toEqual({ r: 88, g: 166, b: 255 })
  })

  it('expands three-digit hex', () => {
    expect(parseLiteralColor('#fff')).toEqual({ r: 255, g: 255, b: 255 })
  })

  it('ignores the alpha channel of eight-digit hex', () => {
    expect(parseLiteralColor('#58a6ff80')).toEqual({ r: 88, g: 166, b: 255 })
  })

  it('reads legacy and modern rgb syntax', () => {
    expect(parseLiteralColor('rgb(12, 34, 56)')).toEqual({
      r: 12,
      g: 34,
      b: 56,
    })
    expect(parseLiteralColor('rgba(12 34 56 / 0.5)')).toEqual({
      r: 12,
      g: 34,
      b: 56,
    })
  })

  it('reads channels past a variable alpha', () => {
    expect(parseLiteralColor('rgba(13, 17, 23, var(--jam-alpha))')).toEqual({
      r: 13,
      g: 17,
      b: 23,
    })
  })

  it('refuses anything containing a variable', () => {
    expect(parseLiteralColor('var(--accent)')).toBeNull()
    expect(parseLiteralColor('oklch(0.7 0.1 200)')).toBeNull()
  })
})

describe('alphaFallback', () => {
  it('tints a literal exactly', () => {
    expect(alphaFallback('#58a6ff', 0.16)).toBe('rgba(88, 166, 255, 0.16)')
  })

  it('routes a bare token through its rgb companion', () => {
    expect(alphaFallback('var(--accent)', 0.45)).toBe(
      'rgba(var(--accent-rgb), 0.45)',
    )
  })

  it('keeps a variable’s own literal fallback usable', () => {
    expect(alphaFallback('var(--green, #3fb950)', 0.4)).toBe(
      'rgba(var(--green-rgb, 63, 185, 80), 0.4)',
    )
  })

  it('keeps a variable’s own var() fallback usable', () => {
    expect(alphaFallback('var(--lab-panel, var(--bg-card))', 0.92)).toBe(
      'rgba(var(--lab-panel-rgb, var(--bg-card-rgb)), 0.92)',
    )
  })

  it('gives up on currentColor', () => {
    expect(alphaFallback('currentColor', 0.2)).toBeNull()
  })
})

describe('fallbackForValue', () => {
  it('rewrites the alpha-tint form that dominates this codebase', () => {
    expect(
      fallbackForValue('color-mix(in srgb, var(--accent) 16%, transparent)'),
    ).toBe('rgba(var(--accent-rgb), 0.16)')
  })

  it('computes a two-literal mix numerically', () => {
    expect(fallbackForValue('color-mix(in srgb, #000 50%, #fff)')).toBe(
      'rgb(128, 128, 128)',
    )
  })

  it('keeps the dominant side when neither is a literal', () => {
    expect(
      fallbackForValue('color-mix(in srgb, var(--accent) 30%, var(--border))'),
    ).toBe('var(--border)')
    expect(
      fallbackForValue('color-mix(in srgb, var(--accent) 70%, var(--border))'),
    ).toBe('var(--accent)')
  })

  it('rewrites every mix inside a compound value', () => {
    expect(
      fallbackForValue(
        '0 0 10px color-mix(in srgb, #ff0000 20%, transparent), inset 0 1px color-mix(in srgb, #00ff00 40%, transparent)',
      ),
    ).toBe('0 0 10px rgba(255, 0, 0, 0.2), inset 0 1px rgba(0, 255, 0, 0.4)')
  })

  it('handles a leading percentage', () => {
    expect(
      fallbackForValue('color-mix(in srgb, 25% #58a6ff, transparent)'),
    ).toBe('rgba(88, 166, 255, 0.25)')
  })

  it('refuses currentColor and nested mixes rather than guessing', () => {
    expect(
      fallbackForValue('color-mix(in srgb, currentColor 20%, transparent)'),
    ).toBeNull()
    expect(
      fallbackForValue(
        'color-mix(in srgb, color-mix(in srgb, red 50%, blue) 20%, transparent)',
      ),
    ).toBeNull()
  })

  it('refuses colour spaces it was not written for', () => {
    expect(
      fallbackForValue('color-mix(in oklch, var(--accent) 20%, transparent)'),
    ).toBeNull()
  })

  it('returns null when there is nothing to do', () => {
    expect(fallbackForValue('1px solid var(--border)')).toBeNull()
  })
})

describe('addLegacyColorFallbacks', () => {
  const built = (css: string): string =>
    transform({
      filename: 'a.css',
      code: Buffer.from(addLegacyColorFallbacks(css)),
      minify: true,
      drafts: { nesting: true } as Record<string, unknown>,
      targets: { chrome: 79 << 16 },
    }).code.toString()

  const OLD = '@supports not (color:color-mix(in srgb, red, red))'

  it('leaves stylesheets without color-mix untouched', () => {
    const css = '.a {\n  color: red;\n}\n'
    expect(addLegacyColorFallbacks(css)).toBe(css)
  })

  it('emits a plain fallback before a literal declaration without var()', () => {
    const out = addLegacyColorFallbacks(
      '.active {\n  background: color-mix(in srgb, #58a6ff 16%, transparent);\n}\n',
    )
    expect(out).toContain('background: rgba(88, 166, 255, 0.16);')
    expect(out).not.toContain('@supports')
    expect(out.indexOf('rgba(88, 166, 255, 0.16)')).toBeLessThan(
      out.indexOf('color-mix'),
    )
  })

  it('puts a var() declaration behind @supports after the modern line', () => {
    const out = addLegacyColorFallbacks(
      '.active {\n  background: color-mix(in srgb, var(--accent) 16%, transparent);\n}\n',
    )
    expect(out).toContain(
      '@supports not (color: color-mix(in srgb, red, red)) { background: rgba(var(--accent-rgb), 0.16); }',
    )
    expect(out.indexOf('color-mix(in srgb, var(--accent)')).toBeLessThan(
      out.indexOf('@supports not'),
    )
    const min = built(
      '.active {\n  background: color-mix(in srgb, var(--accent) 16%, transparent);\n}\n',
    )
    expect(min).toContain(
      `${OLD}{.active{background:rgba(var(--accent-rgb), .16)}}`,
    )
    expect(min).not.toContain('&')
  })

  it('puts a custom property behind @supports, even without var()', () => {
    const out = addLegacyColorFallbacks(
      '.page {\n  --tint: color-mix(in srgb, #58a6ff 18%, transparent);\n  --mix: color-mix(in srgb, #000 50%, #fff);\n}\n',
    )
    expect(out).toContain('@supports not (color: color-mix(in srgb, red, red))')
    expect(out).toContain('--tint: rgba(88, 166, 255, 0.18);')
    expect(out).toContain('--mix: rgb(128, 128, 128);')
    expect(out.indexOf('--tint: color-mix')).toBeLessThan(
      out.indexOf('@supports not'),
    )
  })

  it('writes -rgb companions inside @supports for custom properties whose value is a mix', () => {
    const css = [
      '.page {',
      '  --lab-panel: color-mix(in srgb, var(--bg-card) 94%, var(--bg-primary));',
      '  --lab-raised: color-mix(in srgb, var(--bg-card) 84%, var(--text-primary) 4%);',
      '  --lab-line: color-mix(in srgb, var(--border) 82%, var(--text-primary) 8%);',
      '}',
    ].join('\n')
    const out = addLegacyColorFallbacks(css)
    expect(out.match(/@supports not/g)).toHaveLength(1)
    expect(out).toContain('--lab-panel: var(--bg-card);')
    expect(out).toContain('--lab-panel-rgb: var(--bg-card-rgb);')
    expect(out).toContain('--lab-raised: var(--bg-card);')
    expect(out).toContain('--lab-raised-rgb: var(--bg-card-rgb);')
    expect(out).toContain('--lab-line: var(--border);')
    expect(out).toContain('--lab-line-rgb: var(--border-rgb);')
  })

  it('does not add a mix companion when the author already wrote one', () => {
    const css = [
      '.page {',
      '  --lab-panel: color-mix(in srgb, var(--bg-card) 94%, var(--bg-primary));',
      '  --lab-panel-rgb: 1, 2, 3;',
      '}',
    ].join('\n')
    const out = addLegacyColorFallbacks(css)
    expect(out.match(/--lab-panel-rgb:/g)).toHaveLength(1)
  })

  it('does not write a -rgb companion for compound or var-tinted custom property mixes', () => {
    const css = [
      '.page {',
      '  --bevel: inset 0 1px color-mix(in srgb, var(--text-primary) 5%, transparent);',
      '  --wash: color-mix(in srgb, var(--bg-primary, #0d1117) 90%, transparent);',
      '}',
    ].join('\n')
    const out = addLegacyColorFallbacks(css)
    expect(out).not.toContain('--bevel-rgb')
    expect(out).not.toContain('--wash-rgb')
    expect(out).toContain(
      '--bevel: inset 0 1px rgba(var(--text-primary-rgb), 0.05);',
    )
    expect(out).toContain(
      '--wash: rgba(var(--bg-primary-rgb, 13, 17, 23), 0.9);',
    )
  })

  it('shares one @supports block for adjacent unread declarations', () => {
    const css = [
      '.card {',
      '  background: color-mix(in srgb, var(--accent) 18%, transparent);',
      '  /* comment between neighbours */',
      '  border-color: color-mix(in srgb, var(--accent) 45%, transparent);',
      '}',
    ].join('\n')
    const out = addLegacyColorFallbacks(css)
    expect(out.match(/@supports not/g)).toHaveLength(1)
    expect(out).toContain(
      'background: rgba(var(--accent-rgb), 0.18); border-color: rgba(var(--accent-rgb), 0.45);',
    )
  })

  it('splits @supports blocks when another declaration sits between them and keeps border-left', () => {
    const css = [
      '.kind {',
      '  border: 1px solid color-mix(in srgb, var(--kind-tone) 35%, transparent);',
      '  border-left: 3px solid red;',
      '  background: color-mix(in srgb, var(--kind-tone) 8%, transparent);',
      '}',
    ].join('\n')
    const out = addLegacyColorFallbacks(css)
    expect(out.match(/@supports not/g)).toHaveLength(2)

    const min = built(css)
    expect(min).not.toContain('&')
    const firstSupports = min.indexOf(OLD)
    const borderLeft = min.indexOf('border-left:3px solid red')
    const secondSupports = min.indexOf(OLD, firstSupports + 1)
    expect(firstSupports).toBeGreaterThan(-1)
    expect(borderLeft).toBeGreaterThan(firstSupports)
    expect(secondSupports).toBeGreaterThan(borderLeft)
    expect(min.slice(secondSupports)).not.toContain('border:')
  })

  it('keeps background-origin after background when box-shadow follows', () => {
    const css = [
      '.mark {',
      '  background: linear-gradient(145deg, color-mix(in srgb, var(--a) 26%, transparent), color-mix(in srgb, var(--b) 12%, transparent));',
      '  background-origin: border-box;',
      '  box-shadow: 0 8px 22px color-mix(in srgb, var(--a) 16%, transparent);',
      '}',
    ].join('\n')
    const min = built(css)
    const firstSupports = min.indexOf(OLD)
    const bgOrigin = min.indexOf('background-origin:border-box')
    const secondSupports = min.indexOf(OLD, firstSupports + 1)
    expect(firstSupports).toBeGreaterThan(-1)
    expect(bgOrigin).toBeGreaterThan(firstSupports)
    expect(secondSupports).toBeGreaterThan(bgOrigin)
  })

  it('keeps a later rule winning after unnesting', () => {
    const css = [
      '.seg {',
      '  background: color-mix(in srgb, var(--accent) 18%, transparent);',
      '}',
      '.seg.active {',
      '  background: #1c2128;',
      '}',
    ].join('\n')
    const min = built(css)
    expect(min.indexOf(OLD)).toBeGreaterThan(-1)
    expect(min.indexOf(OLD)).toBeLessThan(min.indexOf('background:#1c2128'))
  })

  it('writes no @supports block into a keyframe', () => {
    const css = [
      '@keyframes pulse {',
      '  from {',
      '    /* { comment brace } */',
      '    background: color-mix(in srgb, var(--accent) 16%, transparent);',
      '  }',
      '  50% {',
      '    border-color: color-mix(in srgb, var(--accent) 40%, transparent);',
      '  }',
      '  to {',
      '    color: color-mix(in srgb, var(--accent) 80%, var(--text-primary));',
      '  }',
      '}',
    ].join('\n')
    expect(addLegacyColorFallbacks(css)).toBe(css)
  })

  it('handles a final var() declaration with no trailing semicolon', () => {
    const css =
      '.a {\n  background: color-mix(in srgb, var(--accent) 50%, transparent)\n}\n'
    const min = built(css)
    expect(min).toContain(`${OLD}{.a{background:rgba(var(--accent-rgb), .5)}}`)
  })

  it('generates companions even where no color-mix exists — the consumer can live in another file', () => {
    const out = addLegacyColorFallbacks(
      '.page {\n  --jam-glass: rgba(13, 17, 23, var(--jam-alpha));\n}\n',
    )
    expect(out).toContain('--jam-glass-rgb: 13, 17, 23')
  })

  it('generates rgb companions beside literal colour tokens', () => {
    const out = addLegacyColorFallbacks(
      ':root {\n  --accent: #58a6ff;\n}\n.a {\n  color: color-mix(in srgb, var(--accent) 50%, transparent);\n}\n',
    )
    expect(out).toContain('--accent-rgb: 88, 166, 255')
  })

  it('generates a companion per theme block so theming still works', () => {
    const out = addLegacyColorFallbacks(
      ":root {\n  --accent: #58a6ff;\n}\nbody[data-theme='ember'] {\n  --accent: #e07070;\n}\n.a {\n  color: color-mix(in srgb, var(--accent) 50%, transparent);\n}\n",
    )
    expect(out).toContain('--accent-rgb: 88, 166, 255')
    expect(out).toContain('--accent-rgb: 224, 112, 112')
  })

  it('carries an alias’s own literal fallback into the companion', () => {
    const out = addLegacyColorFallbacks(
      '.toast {\n  --toast-accent: var(--accent, #58a6ff);\n  border-color: color-mix(in srgb, var(--toast-accent) 40%, transparent);\n}\n',
    )
    expect(out).toContain('--toast-accent-rgb: var(--accent-rgb, 88, 166, 255)')
  })

  it('aliases the companion when one token points at another', () => {
    const out = addLegacyColorFallbacks(
      ':root {\n  --red: #f85149;\n  --danger: var(--red);\n}\n.a {\n  color: color-mix(in srgb, var(--danger) 50%, transparent);\n}\n',
    )
    expect(out).toContain('--red-rgb: 248, 81, 73')
    expect(out).toContain('--danger-rgb: var(--red-rgb)')
  })

  it('does not add a companion the author already wrote', () => {
    const out = addLegacyColorFallbacks(
      ':root {\n  --accent: #58a6ff;\n  --accent-rgb: 1, 2, 3;\n}\n.a {\n  color: color-mix(in srgb, var(--accent) 50%, transparent);\n}\n',
    )
    expect(out.match(/--accent-rgb:/g)).toHaveLength(1)
  })

  it('never rewrites an at-rule prelude', () => {
    const css =
      '@supports (color: color-mix(in srgb, red 50%, transparent)) {\n  .a {\n    color: red;\n  }\n}\n'
    expect(addLegacyColorFallbacks(css)).toBe(css)
  })

  it('leaves color-mix inside comments and strings alone', () => {
    const css =
      '/* color-mix(in srgb, red 10%, transparent) */\n.a::after {\n  content: "color-mix(in srgb, red 10%, transparent)";\n}\n'
    expect(addLegacyColorFallbacks(css)).toBe(css)
  })

  it('handles a final declaration with no trailing semicolon', () => {
    const out = addLegacyColorFallbacks(
      '.a {\n  color: color-mix(in srgb, #fff 50%, transparent)\n}\n',
    )
    expect(out).toContain('color: rgba(255, 255, 255, 0.5);')
  })

  it('preserves the rest of the declaration around the mix', () => {
    const out = addLegacyColorFallbacks(
      '.a {\n  border: 1px solid color-mix(in srgb, #58a6ff 45%, transparent);\n}\n',
    )
    expect(out).toContain('border: 1px solid rgba(88, 166, 255, 0.45);')
  })
})

describe('addViewportUnitFallbacks', () => {
  /** What the build writes: this pass, then Lightning CSS as vite.config.ts
   *  sets it up. */
  const built = (css: string): string =>
    transform({
      filename: 'a.css',
      code: Buffer.from(addViewportUnitFallbacks(css)),
      minify: true,
      drafts: { nesting: true } as Record<string, unknown>,
      targets: { chrome: 79 << 16 },
    }).code.toString()

  const OLD = '@supports not (height:1dvh)'

  it('gives a height with a variable in it a vh one for old browsers', () => {
    // The stage in Karaoke Night: the line above is no fallback there. A value
    // with var() is only read when it is used, and by then it has won.
    expect(
      built(
        '.shell { height: calc(100vh - var(--foot, 0px)); height: calc(100dvh - var(--foot, 0px)); color: red; }',
      ),
    ).toContain(`${OLD}{.shell{height:calc(100vh - var(--foot,0px))}}`)
  })

  it('covers a custom property, which is never refused either', () => {
    expect(built('.sheet { --max: 100dvh; }')).toContain(
      `${OLD}{.sheet{--max:100vh}}`,
    )
  })

  it('knows the small, large and dynamic units both ways', () => {
    expect(
      addViewportUnitFallbacks(
        '.a { margin: 1svh 2lvw 3dvmin calc(4dvb + 5svi + var(--x)); }',
      ),
    ).toContain('margin: 1vh 2vw 3vmin calc(4vh + 5vw + var(--x))')
  })

  it('keeps the fallback in its place, so a later rule still wins', () => {
    const css = built(
      '.a { height: calc(1dvh * var(--n)); } @media (min-width: 9px) { .a { height: 5px; } }',
    )
    expect(css.indexOf(OLD)).toBeGreaterThan(0)
    expect(css.indexOf(OLD)).toBeLessThan(css.indexOf('height:5px'))
  })

  it('leaves alone what an old browser refuses by itself', () => {
    // No variable: it drops the line and keeps the one before.
    const css = '.a { height: 100vh; height: 100dvh; }'
    expect(addViewportUnitFallbacks(css)).toBe(css)
  })

  it('writes nothing into a keyframe, which holds no rules', () => {
    const css =
      '@keyframes up { from { top: calc(1dvh + var(--x)); } 50.5% { top: calc(1dvh + var(--x)); } }'
    expect(addViewportUnitFallbacks(css)).toBe(css)
  })

  it('does not take a name or a comment for a unit', () => {
    const css =
      '.a { /* { 100dvh var(--x) */ width: var(--col-1dvh-wide); content: "1dvh var(--x)"; }'
    expect(addViewportUnitFallbacks(css)).toBe(css)
  })
})
