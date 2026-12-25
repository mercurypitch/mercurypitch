// ============================================================
// A Legend's title and line in the app's language, wherever they are drawn
// ============================================================
//
// The server sends both in English, and the app draws them from its own table
// (src/lib/mark-words.ts): over the melody and in the past Legends' list, in
// a podium's and a take's spoken words, and on the Sing room's card. Each is
// read here in Spanish, a Legend the table knows beside one it does not, and
// then in English, where each is the server's own. The places are read before
// the tests, since a test ends by forgetting the languages it loaded.

import { beforeAll, describe, expect, it, vi } from 'vitest'

// No GPU here: Merc is his still, which says nothing.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  canRunLiveMerc: () => false,
}))

const server = vi.hoisted(() => ({ running: null as unknown }))

vi.mock('@/features/challenges/weekly-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  readActiveWeekly: async () => ({ status: 'ok', challenge: server.running }),
}))

import type { ArchivedWeeklyChallenge, WeeklyChallenge, } from '@/features/challenges/weekly-service'
import { loadLocale } from '@/lib/i18n/copy'
import { withLocale } from '@/lib/i18n/testing'
import { loadMarkWords } from '@/lib/mark-words'
import { LEGENDS as QUEUE } from '../../../../../scripts/legend-queue.mjs'
import type { RenderedShell } from '../render-for-test'
import { PAST, renderDoor, renderTake, RUNNING } from './legend.fixture'
import { legendCardWords } from './legend-card-wiring'
import { refreshLegend } from './legend-store'

const [HOLD_THE_NIGHT, OLD_ACQUAINTANCE] = QUEUE

const NOW = Date.parse('2026-12-27T12:00:00Z')

/** The queue's first Legend, open now. */
const OPEN = {
  ...RUNNING,
  title: HOLD_THE_NIGHT.title,
  description: HOLD_THE_NIGHT.description,
  endsAt: '2027-01-18T00:00:00.000Z',
} as WeeklyChallenge

/** Its second, closed, and one that no table has. */
const CLOSED = [
  { ...PAST, id: 'legend-00', title: OLD_ACQUAINTANCE.title },
  PAST,
] as ArchivedWeeklyChallenge[]

/** What a screen says at each `selector`, and is then closed. */
function read<Place extends string>(
  screen: RenderedShell,
  places: Record<Place, readonly [selector: string, label?: 'aria-label']>,
): Record<Place, (string | null)[]> {
  const said = Object.fromEntries(
    Object.entries<readonly [string, 'aria-label'?]>(places).map(
      ([place, [selector, label]]) => [
        place,
        [...screen.container.querySelectorAll(selector)].map((node) =>
          label === undefined
            ? (node.textContent?.trim() ?? null)
            : node.getAttribute(label),
        ),
      ],
    ),
  )
  screen.unmount()
  return said as Record<Place, (string | null)[]>
}

/** Every place that names a Legend, in the language the app shows. */
const everyPlace = () => ({
  ...read(renderDoor({ running: () => OPEN, archive: () => CLOSED }), {
    title: ['.mp-legend-door__title'],
    line: ['.mp-legend-door__body'],
    past: ['.mp-legend-past__title'],
    podiums: ['.mp-legend-past__podium', 'aria-label'],
  }),
  ...read(renderTake({ phase: 'live', clock: 4.5, challenge: OPEN }), {
    stage: ['[role="img"]', 'aria-label'],
  }),
  card: legendCardWords(NOW)?.title,
})

let spanish: ReturnType<typeof everyPlace>
let english: ReturnType<typeof everyPlace>

beforeAll(async () => {
  server.running = OPEN
  await refreshLegend()
  await loadMarkWords()
  await loadLocale('es')
  spanish = withLocale('es', everyPlace)
  english = withLocale('en', everyPlace)
})

describe("a Legend's title and line", () => {
  it('are in Spanish wherever the app draws them', () => {
    expect(spanish).toEqual({
      title: ['La noche más larga'],
      line: [
        'El primer verso de «Noche de paz», de Gruber (1818). Un pequeño giro de G a A y vuelta, y después un E largo. Mantén ese E estable mientras se apaga, sin quedarte por debajo.',
      ],
      past: ['Viejas amistades', 'Nessun dorma'],
      podiums: ['El podio de Viejas amistades', 'El podio de Nessun dorma'],
      stage: ['La noche más larga: 2 de 4 notas iluminadas'],
      card: 'La noche más larga',
    })
  })

  it("are the server's in English", () => {
    expect(english).toEqual({
      title: [HOLD_THE_NIGHT.title],
      line: [HOLD_THE_NIGHT.description],
      past: [OLD_ACQUAINTANCE.title, 'Nessun dorma'],
      podiums: ['How Old Acquaintance finished', 'How Nessun dorma finished'],
      stage: ['Hold the Night: 2 of 4 lit'],
      card: HOLD_THE_NIGHT.title,
    })
  })
})
