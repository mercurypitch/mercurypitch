import { describe, expect, it } from 'vitest'
import type { OpenReport } from './report-digest'
import { buildReportDigest, REPORT_DIGEST_CAP } from './report-digest'

const NOW = Date.parse('2030-03-10T12:00:00.000Z')
const HOUR = 60 * 60 * 1000

function ago(ms: number): string {
  return new Date(NOW - ms).toISOString()
}

function report(id: string, overrides: Partial<OpenReport> = {}): OpenReport {
  return {
    id,
    createdAt: ago(HOUR * 3),
    targetKind: 'melody',
    targetId: `share-${id}`,
    reason: 'spam',
    note: null,
    targetSinger: 'Ada Singer',
    targetTitle: 'Ada Tune',
    openOnTarget: 1,
    ...overrides,
  }
}

function answerLine(id: string): string {
  return `Answer it: POST /api/admin/reports/${id} {"status":"actioned"} or {"status":"dismissed"}`
}

/** The report ids in the order the body lists them. */
function listedIds(lines: readonly string[]): string[] {
  return lines
    .map((line) => /\/api\/admin\/reports\/([^ ]+) /u.exec(line)?.[1])
    .filter((id): id is string => id !== undefined)
}

describe('the daily report digest', () => {
  it('is nothing at all when no report is open', () => {
    expect(buildReportDigest([], 0, NOW)).toBeNull()
  })

  it('counts the open reports in the subject, and says how long the oldest has been open', () => {
    const one = buildReportDigest([report('a')], 1, NOW)
    expect(one?.subject).toBe('1 open report, open for 3 hours')

    const three = buildReportDigest(
      [
        report('a', { createdAt: ago(HOUR * 50) }),
        report('b'),
        report('c', { createdAt: ago(HOUR / 2) }),
      ],
      3,
      NOW,
    )
    expect(three?.subject).toBe('3 open reports, the oldest open for 2 days')
    expect(three?.lines[0]).toBe('3 reports are open, oldest first.')
  })

  it('lists the oldest first, whatever order the reports arrive in', () => {
    const digest = buildReportDigest(
      [
        report('newest', { createdAt: ago(HOUR) }),
        report('oldest', { createdAt: ago(HOUR * 72) }),
        report('tie-b', { createdAt: ago(HOUR * 5) }),
        report('tie-a', { createdAt: ago(HOUR * 5) }),
      ],
      4,
      NOW,
    )
    expect(listedIds(digest?.lines ?? [])).toEqual([
      'oldest',
      'tie-a',
      'tie-b',
      'newest',
    ])
  })

  it('shows what the single report mail shows, how long it has been open, and how to answer it', () => {
    const digest = buildReportDigest(
      [
        report('r1', {
          createdAt: ago(HOUR * 26),
          note: 'Copied my song',
          reason: 'impersonation',
        }),
        report('r2', {
          createdAt: ago(HOUR * 5),
          targetKind: 'profile',
          targetId: 'user-2',
          targetSinger: 'Ben Singer',
          targetTitle: null,
          reason: 'offensive',
        }),
        report('r3', { createdAt: ago(HOUR / 4) }),
      ],
      3,
      NOW,
    )
    const body = digest?.lines.join('\n') ?? ''
    expect(body).toContain(
      [
        '1. A singer reported a shared melody: impersonation. Open for 26 hours.',
        '   What: "Ada Tune" by Ada Singer',
        '   Target: melody share-r1',
        '   Note: Copied my song',
        `   ${answerLine('r1')}`,
      ].join('\n'),
    )
    expect(body).toContain(
      [
        '2. A singer reported a profile: offensive. Open for 5 hours.',
        '   What: Ben Singer',
        '   Target: profile user-2',
        '   Note: (none)',
        `   ${answerLine('r2')}`,
      ].join('\n'),
    )
    expect(body).toContain('Open for under an hour.')
    expect(body).toContain('Every open report: GET /api/admin/reports')
    expect(body).not.toContain('—')
  })

  it('says when one answer closes several reports on the same target', () => {
    const digest = buildReportDigest(
      [report('a', { openOnTarget: 2 }), report('b', { openOnTarget: 2 })],
      2,
      NOW,
    )
    expect(digest?.lines).toContain(
      '   2 reports are open on this target. Answering one answers them all.',
    )
  })

  it(`stops at ${REPORT_DIGEST_CAP} and says how many more and how to list them all`, () => {
    const many = Array.from({ length: REPORT_DIGEST_CAP + 5 }, (_, n) =>
      report(`r${String(n).padStart(2, '0')}`, {
        createdAt: ago(HOUR * (100 - n)),
      }),
    )
    const digest = buildReportDigest(many, many.length, NOW)
    const ids = listedIds(digest?.lines ?? [])
    expect(ids).toHaveLength(REPORT_DIGEST_CAP)
    expect(ids[0]).toBe('r00')
    expect(digest?.subject).toMatch(/^25 open reports,/u)
    expect(digest?.lines).toContain(
      'And 5 more. List them all: GET /api/admin/reports?status=open&limit=500',
    )
  })

  it('counts the reports the query left out, not only the ones it was handed', () => {
    const shown = Array.from({ length: REPORT_DIGEST_CAP }, (_, n) =>
      report(`r${n}`),
    )
    const digest = buildReportDigest(shown, 140, NOW)
    expect(digest?.subject).toMatch(/^140 open reports,/u)
    expect(digest?.lines).toContain(
      'And 120 more. List them all: GET /api/admin/reports?status=open&limit=500',
    )
  })

  it('carries nothing about the singers beyond what the single report mail does', () => {
    const withExtras = {
      ...report('a'),
      reporterId: 'reporter-account-id',
      targetUserId: 'target-account-id',
      reporterEmail: 'reporter@example.com',
    } as OpenReport
    const digest = buildReportDigest([withExtras], 1, NOW)
    const text = `${digest?.subject}\n${digest?.lines.join('\n')}`
    expect(text).not.toContain('reporter-account-id')
    expect(text).not.toContain('target-account-id')
    expect(text).not.toContain('@example.com')
  })
})
