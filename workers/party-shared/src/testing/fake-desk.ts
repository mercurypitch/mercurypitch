// ============================================================
// Fake analytics desk — takes a room's reports where the DB Worker would
// ============================================================

import type { PartySessionReport } from '../../../../src/lib/party-game-analytics'
import type { AnalyticsDesk } from '../tell-analytics'

/** The DB Worker's PartyAnalytics entrypoint. It takes every report, unless a
 * test says otherwise in `answer`. */
export class FakeDesk implements AnalyticsDesk {
  readonly reports: PartySessionReport[] = []
  answer: () => Promise<unknown> = async () => true

  record(report: PartySessionReport): Promise<unknown> {
    this.reports.push(structuredClone(report))
    return this.answer()
  }

  /** The last word on every session, oldest session first. */
  sessions(): PartySessionReport[] {
    return [
      ...new Map(
        this.reports.map((report) => [report.sessionId, report]),
      ).values(),
    ]
  }
}
