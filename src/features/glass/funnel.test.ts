// ============================================================
// Break Glass sends only what the server keeps
// ============================================================
//
// Five of its events carried numbers (the target note, the cents, the effect
// levels), and the server stored none of them: it keeps numbers only for the
// events its list names, and Glass is not on it. A number that is sent and
// thrown away is one nobody should have been asked for. So whatever a call
// site hands over, what leaves the page is held to the server's own rule.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { GLASS_FUNNEL_EVENTS } from '@/lib/funnel-event-catalog'
import { cleanMirrorMetrics } from '../../../workers/db-worker/src/mirror-metrics'

const sent = vi.hoisted(() => [] as { event: string; metrics?: unknown }[])
vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  API_BASE_URL: 'https://api.test',
}))
vi.mock('@/db/api-fetch', () => ({
  fetchWithDeadline: (_url: string, init: { body: string }) => {
    sent.push(JSON.parse(init.body))
    return Promise.resolve(new Response())
  },
}))

import { trackGlass } from './funnel'

beforeEach(() => {
  sent.length = 0
  sessionStorage.clear()
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
})

describe('what Break Glass sends', () => {
  it.each(GLASS_FUNNEL_EVENTS)(
    '%s: nothing the server throws away',
    (event) => {
      // As a call site that has numbers would call it.
      Reflect.apply(trackGlass, undefined, [event, { rep: 1, targetMidi: 67 }])

      expect(sent.map((body) => body.event)).toEqual([event])
      const [{ metrics }] = sent
      expect(metrics ?? null).toEqual(
        JSON.parse(cleanMirrorMetrics(event, metrics) ?? 'null'),
      )
    },
  )
})
