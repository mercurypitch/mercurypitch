// A station's sheet: a tap on a row starts that drill, and Wild with no
// songs says how to get one. The native app seeds the Karaoke Night demo
// songs on first boot, so a browser walk never reaches the empty Field
// Book; this file does. Where a drill here can be sung, the sheet asks
// Tap or Sing or play before the run, and the rows to be sung say so.

import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { FacultyId } from '@/lib/ear/drills'
import { earAnswerMode, homeAnswerMode, resetEarLabStore, setEarAnswerMode, setHomeAnswerMode, } from '@/stores/ear-lab-store'
import { voiceLine } from './answer-choice'
import { fieldBookEmpty, STATION_LINE } from './merc-lines'
import { StationSheet } from './StationSheet'

/** The build: the web's, until a case makes it a native one, with Cloud or without. */
const build = vi.hoisted(() => ({ native: false, cloud: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))

afterEach(cleanup)

function sheet(faculty: FacultyId): void {
  render(() => (
    <StationSheet
      faculty={faculty}
      lit={null}
      onStart={() => undefined}
      onOpenFieldBook={() => undefined}
      onClose={() => undefined}
    />
  ))
}

describe('the station sheet', () => {
  it('starts the drill a row names, with no Start pinned under the list', () => {
    const onStart = vi.fn()
    render(() => (
      <StationSheet
        faculty="function"
        lit={null}
        onStart={onStart}
        onOpenFieldBook={() => undefined}
        onClose={() => undefined}
      />
    ))
    fireEvent.click(screen.getByRole('button', { name: /^Start Gravity:/u }))
    expect(onStart).toHaveBeenCalledWith(
      expect.objectContaining({ view: 'gravity' }),
    )
    // One Start per instrument, each its own row, and none besides.
    expect(screen.getAllByRole('button', { name: /^Start/u })).toHaveLength(3)
  })

  it('says how to get a song when the Field Book has none', () => {
    render(() => (
      <StationSheet
        faculty="wild"
        lit={null}
        onStart={() => undefined}
        onOpenFieldBook={() => undefined}
        onClose={() => undefined}
      />
    ))
    expect(screen.getByTestId('merc-field-book-empty').textContent).toBe(
      'No songs yet. Import one in the Karaoke room and its page appears here.',
    )
    expect(fieldBookEmpty()).toBe(
      'No songs yet. Import one in the Karaoke room and its page appears here.',
    )
    expect(
      screen.getByRole('button', { name: 'Open the Karaoke room' }),
    ).toBeTruthy()
  })
})

describe("the Field Book's station line, in each build", () => {
  const OWN = 'Your own songs, read for the notes your voice lands on.'
  const EXAMPLES = 'The example songs, read for the notes your voice lands on.'

  afterEach(() => {
    build.native = false
    build.cloud = false
  })

  function wildSheet(): void {
    render(() => (
      <StationSheet
        faculty="wild"
        lit={null}
        onStart={() => undefined}
        onOpenFieldBook={() => undefined}
        onClose={() => undefined}
      />
    ))
  }

  it("reads the singer's own songs on the web", () => {
    wildSheet()
    expect(screen.getByText(OWN)).toBeTruthy()
    expect(STATION_LINE.wild).toBe(OWN)
  })

  it("reads the singer's own songs in a native build with Cloud", () => {
    build.native = true
    build.cloud = true
    wildSheet()
    expect(screen.getByText(OWN)).toBeTruthy()
    expect(STATION_LINE.wild).toBe(OWN)
  })

  it('reads the example songs in a native build without Cloud, which cannot import one', () => {
    build.native = true
    build.cloud = false
    wildSheet()
    expect(screen.getByText(EXAMPLES)).toBeTruthy()
    expect(STATION_LINE.wild).toBe(EXAMPLES)
    expect(document.body.textContent).not.toMatch(/own songs/u)
  })
})

describe("the colour station's line, in each build", () => {
  const YOURS =
    'Stack is one chord, Cadence a few in a row. The Desk wants a song of yours.'
  const EXAMPLES =
    'Stack is one chord, Cadence a few in a row. The Desk uses one of the example songs.'

  afterEach(() => {
    build.native = false
    build.cloud = false
  })

  it('asks for a song of yours on the web', () => {
    sheet('colour')
    expect(screen.getByText(YOURS)).toBeTruthy()
    expect(STATION_LINE.colour).toBe(YOURS)
  })

  it('asks for a song of yours in a native build with Cloud', () => {
    build.native = true
    build.cloud = true
    sheet('colour')
    expect(screen.getByText(YOURS)).toBeTruthy()
    expect(STATION_LINE.colour).toBe(YOURS)
  })

  it('names the example songs in a native build without Cloud, where the Desk takes one from the Field Book', () => {
    build.native = true
    build.cloud = false
    sheet('colour')
    expect(screen.getByText(EXAMPLES)).toBeTruthy()
    expect(STATION_LINE.colour).toBe(EXAMPLES)
    expect(document.body.textContent).not.toMatch(/songs? of yours/u)
  })
})

describe('the Field Book with no songs, in a native build without Cloud', () => {
  afterEach(() => {
    build.native = false
  })

  it('says there are none yet, and nothing of importing one', () => {
    build.native = true
    build.cloud = false
    render(() => (
      <StationSheet
        faculty="wild"
        lit={null}
        onStart={() => undefined}
        onOpenFieldBook={() => undefined}
        onClose={() => undefined}
      />
    ))

    expect(screen.getByTestId('merc-field-book-empty').textContent).toBe(
      'No songs yet.',
    )
    expect(document.body.textContent).not.toMatch(/Import/u)
  })
})

describe('tap or sing, on the sheet before the run', () => {
  beforeEach(() => {
    localStorage.clear()
    resetEarLabStore()
    setHomeAnswerMode('tap')
  })

  it('asks where a drill here can be sung, names which, and remembers', () => {
    sheet('shape')
    const voice = screen.getByTestId('merc-station-voice')
    const tap = within(voice).getByRole('radio', { name: 'Tap' })
    expect(tap.getAttribute('aria-checked')).toBe('true')
    expect(voice.textContent).toContain(
      'Echo and Span take your voice. Leap and Contour stay tapped.',
    )

    fireEvent.click(within(voice).getByRole('radio', { name: 'Sing or play' }))
    expect(earAnswerMode('echo')).toBe('mic')
    expect(earAnswerMode('span')).toBe('mic')
    // The rows to be sung say so, in their own words, and start on a mic;
    // the rest are tapped.
    expect(
      screen.getByRole('button', {
        name: /^Start Echo, sung: Sing the phrase back\./u,
      }),
    ).toBeTruthy()
    expect(
      screen.getByRole('button', { name: /^Start Span, sung:/u }),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: /^Start Leap:/u })).toBeTruthy()
  })

  it("sets Home's choice, which Gravity shares", () => {
    sheet('function')
    const voice = screen.getByTestId('merc-station-voice')
    expect(voice.textContent).toContain(
      'Home and Gravity take your voice. The Pull stays tapped.',
    )
    fireEvent.click(within(voice).getByRole('radio', { name: 'Sing or play' }))
    expect(homeAnswerMode()).toBe('mic')
    expect(
      screen.getByRole('button', { name: /^Start Gravity, sung:/u }),
    ).toBeTruthy()
  })

  it('checks neither while the drills it sets differ', () => {
    setEarAnswerMode('echo', 'mic')
    sheet('shape')
    const voice = screen.getByTestId('merc-station-voice')
    for (const radio of within(voice).getAllByRole('radio')) {
      expect(radio.getAttribute('aria-checked')).toBe('false')
    }
    expect(
      screen.getByRole('button', { name: /^Start Echo, sung:/u }),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: /^Start Span:/u })).toBeTruthy()
  })

  it('asks nothing where nothing can be sung, or no song is listed', () => {
    sheet('resolution')
    expect(screen.queryByTestId('merc-station-voice')).toBeNull()
    cleanup()
    sheet('wild')
    expect(screen.queryByTestId('merc-station-voice')).toBeNull()
  })

  it('names the Wild its own drill', () => {
    expect(voiceLine('wild')).toBe('Echo in the Wild takes your voice.')
  })
})
