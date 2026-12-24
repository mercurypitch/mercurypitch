import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/*
 * Glass is written as `backdrop-filter` alone, and the build adds Safari's
 * prefixed twin (Lightning CSS on the web, esbuild in the phone apps).
 *
 * A twin written by hand AFTER the standard property makes Lightning CSS keep
 * the twin and drop the standard one, without a word. Chrome, Edge, Firefox
 * and television browsers then draw no blur, and take no `none` either: from
 * August to December 2026 the low tier's "no blur anywhere"
 * (performance-mode.css) did nothing in any of them, while Safari and the
 * phone apps had it right.
 *
 * Raw CSS, because jsdom does not evaluate CSS modules into computed styles.
 * src/e2e/low-tier-overlays.spec.ts reads the low tier off a real page.
 */

const SRC = resolve(__dirname, '..')

/*
 * Left as they were on purpose, so Chrome still draws no blur for them.
 * Measured on 24 Dec 2026 in Chromium with software graphics on four cores,
 * 390x844 at 2.625x and the processor slowed four times:
 *
 *   - Veils over the whole screen. Scrolling a sheet over its veil went from
 *     17 to 67 ms a frame, a song playing behind one from 17 to 83 ms, and the
 *     veil of a loading song from 17 to 33 ms.
 *   - The sheet itself, the cookie bar and the confirm-email bar. Late frames
 *     went from 0% to 12%, 3% to 11% and 2% to 11%, for a blur that hardly
 *     shows: their grounds are 88% solid or more.
 *
 * On a desktop graphics card none of them slowed a frame. A veil that comes
 * back needs a way to stay off slow devices: opening a sheet must not be what
 * drops a phone to the low tier.
 */
const LEFT_OUT = [
  'components/ConsentBanner.module.css .banner',
  'components/KaraokeMobileStage.module.css .stateOverlay',
  'components/account/VerifyEmailBanner.module.css .banner',
  'components/mobile/Sheet.module.css .backdrop',
  'components/mobile/Sheet.module.css .panel',
  'features/backgrounds/PremiumBackgroundPicker.module.css .scrim',
  'features/challenges/ChallengeResultCard.module.css .overlay',
]

const stylesheets = readdirSync(SRC, { recursive: true, encoding: 'utf-8' })
  .filter((path) => path.endsWith('.css'))
  .map((path) => join(SRC, path))

/** The rules that write the prefixed property after the standard one. */
function twinsWrittenLast(path: string): string[] {
  const css = readFileSync(path, 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '')
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, , rule]) =>
      /(?<!-)\bbackdrop-filter\s*:[\s\S]*-webkit-backdrop-filter\s*:/.test(
        rule,
      ),
    )
    .map(
      ([, selector]) =>
        `${relative(SRC, path)} ${selector.trim().replace(/\s+/g, ' ')}`,
    )
}

describe('glass in the stylesheets', () => {
  it('is found', () => {
    const glass = stylesheets.filter((path) =>
      readFileSync(path, 'utf-8').includes('backdrop-filter'),
    )
    expect(glass.length).toBeGreaterThan(50)
  })

  it('never has the prefixed property after the standard one, which the web build then drops', () => {
    expect(stylesheets.flatMap(twinsWrittenLast).sort()).toEqual(LEFT_OUT)
  })
})
