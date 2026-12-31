import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PartyAnalyticsResponse } from '@/lib/party-game-analytics'
import { emptyUsage, someUsage } from './games-usage.fixture'
import { GamesUsagePanel } from './GamesUsagePanel'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

/** The db-worker, answering when the test says so. */
function serveLater() {
  const asked: { range: string | null; answer: (body: unknown) => void }[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(
      (input: string) =>
        new Promise<Response>((resolve) => {
          asked.push({
            range: new URL(input, 'http://localhost').searchParams.get('range'),
            answer: (body) => resolve(Response.json(body)),
          })
        }),
    ),
  )
  return asked
}

function serve(answer: () => Response | Promise<Response>) {
  const fetchMock = vi.fn(async (_input: string) => answer())
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const show = (onChangeKey?: () => void) =>
  render(() => (
    <GamesUsagePanel adminKey="placeholder-key" onChangeKey={onChangeKey} />
  ))

/** A table's rows as they read, cell by cell. */
const rowsOf = (name: string): string[][] =>
  within(screen.getByRole('table', { name }))
    .getAllByRole('row')
    .map((row) =>
      [...row.querySelectorAll('th, td')].map((cell) => cell.textContent),
    )

const headline = (term: string): string | null | undefined =>
  screen
    .getAllByRole('term')
    .find((dt) => dt.textContent === term && !dt.closest('details'))
    ?.parentElement?.querySelector('dd')?.textContent

describe('GamesUsagePanel', () => {
  it('waits for the last 7 days, then puts the headline numbers first', async () => {
    const asked = serveLater()
    show()
    expect(screen.getByRole('status')).toHaveTextContent('Loading usage...')
    expect(asked.map(({ range }) => range)).toEqual(['7d'])
    expect(screen.getByRole('button', { name: '7 days' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    asked[0]!.answer(someUsage('7d'))
    await screen.findByRole('table', { name: 'By game' })
    expect(screen.queryByRole('status')).toBeNull()
    expect(headline('Sessions')).toBe('40')
    expect(headline('Hours played')).toBe('25.0')
    expect(headline('Average length')).toBe('38 min')
    expect(headline('Players per session')).toBe('5.0')
  })

  it('sets the three games side by side, each with what it counts', async () => {
    serve(() => Response.json(someUsage('7d')))
    show()
    await screen.findByRole('table', { name: 'By game' })
    expect(rowsOf('By game')).toEqual([
      ['', 'Bez Filtera', 'Kviz na Eks', 'Karaoke Party', 'All games'],
      ['Rooms opened', '11', '14', '5', '30'],
      ['Rooms played in', '9', '13', '4', '26'],
      ['Sessions', '14', '22', '4', '40'],
      ['Finished', '12', '16', '3', '31'],
      ['Hours played', '6.0', '11.0', '8.0', '25.0'],
      ['Average length', '26 min', '30 min', '120 min', '38 min'],
      ['Players per session', '4.5', '4.5', '9.5', '5.0'],
      ['Rounds', '90', '', '', '90'],
      ['Matches', '18', '', '', '18'],
      ['Questions', '', '1,204', '', '1,204'],
      ['Songs', '', '', '57', '57'],
    ])
  })

  it('lists the official packs, the languages and the quiz modes', async () => {
    serve(() => Response.json(someUsage('7d')))
    show()
    await screen.findByRole('table', { name: 'Official packs' })
    expect(rowsOf('Official packs')).toEqual([
      ['Pack', 'Sessions', 'Hours'],
      ['A made-up quizKviz na Eks', '8', '5.0'],
      ['made-up-debate (renamed or deleted)Bez Filtera', '2', '0.3'],
    ])
    expect(rowsOf('Languages and quiz modes')).toEqual([
      ['', 'Sessions', 'Share', 'Hours'],
      ['Interface language'],
      ['Croatian', '27', '75%', '13.0'],
      ['English', '9', '25%', '4.0'],
      ['Content language'],
      ['Croatian', '36', '100%', '17.0'],
      ['Quiz mode'],
      ['Tactical', '11', '50%', '7.0'],
      ['Classic', '11', '50%', '4.0'],
    ])
  })

  it('shows every day of the range, the newest first and the empty ones too', async () => {
    serve(() => Response.json(someUsage('7d')))
    show()
    await screen.findByRole('table', { name: 'Activity' })
    expect(rowsOf('Activity')).toEqual([
      ['Day (UTC)', 'Sessions of each game', 'Sessions', 'Hours'],
      [
        'Thu, Dec 31',
        'Bez Filtera: 14, Kviz na Eks: 22, Karaoke Party: 4',
        '40',
        '25.0',
      ],
      ['Wed, Dec 30', '', '0', '0'],
    ])
  })

  it('reads another range, and drops an answer that comes too late for it', async () => {
    const asked = serveLater()
    show()
    fireEvent.click(screen.getByRole('button', { name: '30 days' }))
    fireEvent.click(screen.getByRole('button', { name: 'All time' }))
    expect(asked.map(({ range }) => range)).toEqual(['7d', '30d', 'all'])
    expect(screen.getByRole('button', { name: 'All time' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    const allTime = someUsage('all')
    allTime.totals.sessions = 300
    asked[2]!.answer(allTime)
    await screen.findByRole('table', { name: 'By game' })
    asked[0]!.answer(someUsage('7d'))
    asked[1]!.answer(someUsage('30d'))
    await new Promise((resolve) => setTimeout(resolve))
    expect(headline('Sessions')).toBe('300')
    expect(rowsOf('Activity')[0]![0]).toBe('Month (UTC)')
  })

  it('marks the old numbers while the next ones are on their way', async () => {
    const asked = serveLater()
    show()
    asked[0]!.answer(someUsage('7d'))
    const table = await screen.findByRole('table', { name: 'By game' })
    const usage = table.closest('[aria-busy]')
    expect(usage).toHaveAttribute('aria-busy', 'false')
    fireEvent.click(screen.getByRole('button', { name: '24 hours' }))
    expect(usage).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('button', { name: 'Refreshing...' })).toBeDisabled()
  })

  it.each([
    ['7d', 'No room was opened in the last 7 days.'],
    ['all', 'No room has been opened yet.'],
  ] as const)('says so when nobody has played (%s)', async (range, text) => {
    serve(() => Response.json(emptyUsage(range)))
    show()
    expect(await screen.findByText(text)).toBeInTheDocument()
    expect(screen.queryByRole('table')).toBeNull()
  })

  it('has no average for rooms that were only opened', async () => {
    const opened: PartyAnalyticsResponse = emptyUsage('7d')
    opened.totals.rooms = 2
    opened.games.quiz.rooms = 2
    serve(() => Response.json(opened))
    show()
    await screen.findByRole('table', { name: 'By game' })
    expect(headline('Sessions')).toBe('0')
    expect(headline('Average length')).toBe('None yet')
    expect(headline('Players per session')).toBe('None yet')
    expect(
      screen.getByText('Nothing from an official pack was played.'),
    ).toBeVisible()
    expect(screen.getByText('No debate or quiz was played.')).toBeVisible()
  })

  it('takes the numbers away when it can’t read them, and tries again', async () => {
    let isDown = false
    const fetchMock = serve(() => {
      if (isDown) throw new Error('down')
      return Response.json(someUsage('7d'))
    })
    show()
    await screen.findByRole('table', { name: 'By game' })

    isDown = true
    fireEvent.click(screen.getByRole('button', { name: '30 days' }))
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('The content API could not be reached.')
    expect(screen.queryByRole('table')).toBeNull()

    isDown = false
    fireEvent.click(within(alert).getByRole('button', { name: 'Try again' }))
    await screen.findByRole('table', { name: 'By game' })
    expect(screen.queryByRole('alert')).toBeNull()
    expect(fetchMock.mock.calls.at(-1)![0]).toMatch(/range=30d$/)
  })

  it('offers another key when this one is refused', async () => {
    serve(() => Response.json({ error: 'Admin key required' }, { status: 403 }))
    const onChangeKey = vi.fn()
    show(onChangeKey)
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Admin key required')
    fireEvent.click(
      within(alert).getByRole('button', { name: 'Change admin key' }),
    )
    expect(onChangeKey).toHaveBeenCalledOnce()
  })
})
