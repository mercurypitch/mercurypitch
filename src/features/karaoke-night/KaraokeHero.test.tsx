// ============================================================
// The empty stage's hero, landing by landing
// ============================================================

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { karaokeEntryIntent } from './entry-intent'
import { KaraokeHero } from './KaraokeHero'

afterEach(cleanup)

/** Each landing's heading and its promise. */
const LANDINGS = [
  {
    path: '/karaoke-night',
    h1: 'Your stage is set',
    lede: /^Sing our example song, or turn your own into karaoke\.$/,
  },
  {
    path: '/vocal-remover',
    h1: 'Vocal remover: take the voice out, keep the song',
    lede: /^Add a song and get two tracks: vocals and instrumental\. Keep either one, or sing over the backing track\.$/,
  },
  {
    path: '/karaoke-app',
    h1: 'A free karaoke app with lyrics and live scoring',
    lede: /^Add a song\. We take the singer out and line up the lyrics\.$/,
  },
] as const

describe('KaraokeHero', () => {
  it.each(LANDINGS)(
    '$path leads with its own heading and promise',
    ({ path, h1, lede }) => {
      const { container } = render(() => (
        <KaraokeHero
          intent={karaokeEntryIntent(path)}
          demoPlayable
          onSingDemo={vi.fn()}
        />
      ))

      expect(
        screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent),
      ).toEqual([h1])
      expect(container.querySelector('.kn-hero > p')?.textContent).toMatch(lede)
    },
  )

  it('keeps the one call to action the tour rings, on every landing', () => {
    const onSingDemo = vi.fn()
    render(() => (
      <KaraokeHero
        intent="vocal-remover"
        demoPlayable
        onSingDemo={onSingDemo}
      />
    ))

    const sing = screen.getByRole('button', { name: 'Sing this song' })
    expect(sing.getAttribute('data-tour')).toBe('karaoke.demo')
    fireEvent.click(sing)
    expect(onSingDemo).toHaveBeenCalledTimes(1)
  })

  it('keeps its heading and offers no song while the example cannot be played', () => {
    render(() => (
      <KaraokeHero
        intent="karaoke-app"
        demoPlayable={false}
        onSingDemo={vi.fn()}
      />
    ))

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'A free karaoke app with lyrics and live scoring',
    )
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })
})

describe('a singer who comes back', () => {
  const VERSE = {
    percent: 62,
    song: {
      title: 'Goodbye to Spring',
      artist: 'Josh Woodward',
      playable: true,
    },
  }

  function hero(
    back: Parameters<typeof KaraokeHero>[0]['back'],
    path = '/karaoke-app',
  ) {
    const onSingAgain = vi.fn()
    const onAddSong = vi.fn()
    render(() => (
      <KaraokeHero
        intent={karaokeEntryIntent(path)}
        demoPlayable
        onSingDemo={vi.fn()}
        back={back}
        onSingAgain={onSingAgain}
        onAddSong={onAddSong}
      />
    ))
    return { onSingAgain, onAddSong }
  }
  const heading = () => screen.getByRole('heading', { level: 1 })
  const button = (name: string) => screen.getByRole('button', { name })

  it.each(['/karaoke-app', '/karaoke-night'])(
    'finds the verse they sang on %s, with its score to beat',
    (path) => {
      const { onSingAgain, onAddSong } = hero(VERSE, path)

      expect(heading()).toHaveTextContent('You sang 62%. Beat it?')
      expect(
        screen.getByRole('heading', { name: 'Goodbye to Spring' }),
      ).toBeVisible()
      expect(screen.getByText('Josh Woodward · first verse')).toBeVisible()

      // The tour's first stop, as on a first visit.
      expect(button('Sing it again')).toHaveAttribute(
        'data-tour',
        'karaoke.demo',
      )
      fireEvent.click(button('Sing it again'))
      fireEvent.click(button('Add my own song'))
      expect(onSingAgain).toHaveBeenCalledTimes(1)
      expect(onAddSong).toHaveBeenCalledTimes(1)
    },
  )

  it('has the score before the songs are in, and sings once they are', () => {
    hero({ percent: 62, song: null })

    expect(heading()).toHaveTextContent('You sang 62%. Beat it?')
    expect(button('Sing it again')).toBeDisabled()
    expect(button('Add my own song')).toBeEnabled()
  })

  it('asks nobody to beat 100', () => {
    hero({ ...VERSE, percent: 100 })
    expect(heading()).toHaveTextContent('You sang 100%. Do it again?')
  })

  it("leaves the vocal remover's landing to those who came for the tool", () => {
    hero(VERSE, '/vocal-remover')

    expect(heading()).toHaveTextContent('Vocal remover')
    expect(screen.queryByText('Sing it again')).toBeNull()
  })
})
