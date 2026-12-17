// The size ratchets count every production file but a surface's messages,
// whose lines still count in the totals.
import assert from 'node:assert/strict'
import test from 'node:test'
import { fileSizeMetrics, isSizeExempt } from './code-metrics-size.mjs'

test("exempts a surface's messages, its catalogs and Cloud's, and nothing else", () => {
  const exempt = [
    'src/features/league/league.messages.ts',
    'src/features/league/league.messages.es.ts',
    'src/features/karaoke-room/cloud-offer.cloud.messages.ts',
    'apps/mercurypitch/src/shell/duration-words.messages.hr.ts',
  ]
  const counted = [
    'src/features/league/league-messages.ts',
    'src/features/league/messages.ts',
    'src/features/messages/inbox.ts',
    'src/features/league/league.messages.tsx',
    'src/lib/i18n/copy.ts',
    // A test is a test, wherever its name says messages.
    'src/features/league/league.messages.test.ts',
  ]

  assert.deepEqual(exempt.filter(isSizeExempt), exempt)
  assert.deepEqual(counted.filter(isSizeExempt), [])
})

test('counts a long message file in the totals and not in the ratchets', () => {
  const lines = {
    'src/features/league/league.messages.ts': 1600,
    'src/features/league/league.messages.es.ts': 900,
    'src/features/league/LeagueTable.tsx': 1600,
    'src/lib/i18n/copy.ts': 900,
    'src/features/league/LeagueTable.test.tsx': 2000,
  }

  const size = fileSizeMetrics(Object.keys(lines), (file) => lines[file])

  assert.deepEqual(
    {
      productionFiles: size.productionFiles,
      productionLines: size.productionLines,
      testLines: size.testLines,
      filesOver500: size.filesOver500,
      filesOver800: size.filesOver800,
      filesOver1500: size.filesOver1500,
      largest: size.largest,
      exempt: size.exempt,
      features: size.byLayer.features,
    },
    {
      productionFiles: 4,
      productionLines: 5000,
      testLines: 2000,
      filesOver500: 2,
      filesOver800: 2,
      filesOver1500: 1,
      largest: [
        { file: 'src/features/league/LeagueTable.tsx', lines: 1600 },
        { file: 'src/lib/i18n/copy.ts', lines: 900 },
      ],
      exempt: [
        { file: 'src/features/league/league.messages.ts', lines: 1600 },
        { file: 'src/features/league/league.messages.es.ts', lines: 900 },
      ],
      features: { files: 3, lines: 4100, over800: 1, over1500: 1 },
    },
  )
})
