// ============================================================
// What the website's app says around its pages
// ============================================================
//
// No test mounts App.tsx or index.tsx, so their source says which message is
// said where, and its English is held beside that: the words those two files
// had in them before they read messages.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { COMPOSE_TOOLBAR } from '@/components/compose/compose-toolbar.messages'
import { PIANO_ROOM } from '@/components/piano/piano-room.messages'
import { MIC_FEEDBACK } from '@/features/mic-feedback/mic-feedback.messages'
import { GOOGLE_RETURN } from '@/lib/google-return.messages'
import { googleReturnLine } from '@/lib/google-return-line'
import { WEB_SHELL } from '@/lib/web-shell.messages'

/** A source file, its lines run together. */
const source = (path: string): string =>
  readFileSync(path, 'utf8').replace(/\s+/gu, ' ')

const app = source('src/App.tsx')
const page = source('src/index.tsx')

/** What stands around the message in the source, and its English. */
const IN_APP: readonly (readonly [where: string, says: string, now: string])[] =
  [
    [
      '<p class={styles.appOpeningHint}>{WEB_SHELL.opening}</p>',
      'Preparing your first note…',
      WEB_SHELL.opening,
    ],
    [
      'name: exerciseTitle(open) ?? WEB_SHELL.thisExercise,',
      'this exercise',
      WEB_SHELL.thisExercise,
    ],
    [
      "showNotification(WEB_SHELL.exerciseNotFound, 'warning')",
      'Exercise not found',
      WEB_SHELL.exerciseNotFound,
    ],
    [
      "showNotification(WEB_SHELL.pageHidden, 'info', { channel: 'app-mode-guard',",
      'That page is hidden by your App Mode settings (Settings → General).',
      WEB_SHELL.pageHidden,
    ],
    [
      "showNotification(COMPOSE_TOOLBAR.biggerScreen, 'info', { channel: 'compose-desktop-first',",
      'Compose is built for a bigger screen. Rotate your phone, or open Mercury Pitch on a desktop, for the full piano roll.',
      COMPOSE_TOOLBAR.biggerScreen,
    ],
    [
      "showNotification(WEB_SHELL.dropNotMidi, 'info')",
      'Drop a .mid or .midi file to load it as a melody.',
      WEB_SHELL.dropNotMidi,
    ],
    [
      "showNotification(MIC_FEEDBACK.calibrateNeedsMic, 'warning')",
      'Enable your mic to auto-calibrate.',
      MIC_FEEDBACK.calibrateNeedsMic,
    ],
    [
      "showNotification(GOOGLE_RETURN.signedIn, 'info')",
      'Signed in with Google',
      GOOGLE_RETURN.signedIn,
    ],
    [
      "showNotification(googleReturnLine(googleRedirect), 'error')",
      'Google sign-in failed: that link expired.',
      googleReturnLine({
        ok: false,
        code: 'no_code_we_know',
        error: 'that link expired.',
      }),
    ],
    [
      "showNotification(WEB_SHELL.presetLoaded, 'info')",
      'Shared preset loaded from URL',
      WEB_SHELL.presetLoaded,
    ],
    ['context={WEB_SHELL.guide}', 'Vocal guide', WEB_SHELL.guide],
    [
      '<span class={statusBarStyles.dropLabel}> {WEB_SHELL.dropMidi} </span>',
      'Drop MIDI to load as melody',
      WEB_SHELL.dropMidi,
    ],
    [
      '<div class="sheet-loading"> {PIANO_ROOM.preparingNotation} </div>',
      'Preparing notation…',
      PIANO_ROOM.preparingNotation,
    ],
  ]

describe('what App.tsx says', () => {
  it.each(IN_APP)('in %s: %s', (where, says, now) => {
    expect(app).toContain(where)
    expect(now).toBe(says)
  })
})

describe('what index.tsx says', () => {
  it('offers to reload into a new version', () => {
    expect(page).toContain(
      "showActionNotification( WEB_SHELL.updateReady, 'info', { label: WEB_SHELL.updateReload, onClick: applyUpdate },",
    )
    expect(page).toContain('title: WEB_SHELL.updateTitle,')
    expect([
      WEB_SHELL.updateTitle,
      WEB_SHELL.updateReady,
      WEB_SHELL.updateReload,
    ]).toEqual(['Update', 'A new version of MercuryPitch is ready.', 'Reload'])
  })
})

describe('the menus App.tsx mounts', () => {
  it('get each page’s name in the language of the page', () => {
    expect(app.match(/tabLabel=\{\w+\}/gu)).toEqual([
      'tabLabel={tabName}',
      'tabLabel={tabName}',
    ])
  })

  it('leave a crash report its English name', () => {
    expect(new Set(app.match(/ tabName=\{\w+\(/gu))).toEqual(
      new Set([' tabName={tabLabel(']),
    )
  })

  it('are left out of the phone app, and the panel at the side with them', () => {
    const folded =
      '{IS_NATIVE_BUILD ? null : ( <Show when={labTab() === null}> '
    expect(app).toContain(`${folded}<AppHeader `)
    expect(app).toContain(`${folded}<AppSidebar `)
  })
})

// The phone app has no way to either: it draws no Path, and starts no daily
// routine. So it carries no word of theirs.
describe('the Path and the daily routine', () => {
  it('are left out of the phone app', () => {
    expect(app).toContain('{IS_NATIVE_BUILD ? null : <PathPage />}')
    expect(source('src/features/routines/RoutineRibbon.tsx')).toContain(
      'RoutineRibbon: Component<RoutineRibbonProps> = IS_NATIVE_BUILD ? () => null : WebRoutineRibbon',
    )
  })
})
