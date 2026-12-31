import { describe, expect, it } from 'vitest'
import { computeEstimateBounds, normalizePackSlug, parsePartyPackImportJson, parsePartyPackWrite, parseSchemaVersionParam, PARTY_GAME_PACKS_SCHEMA_VERSION, PARTY_PACK_TEXT_LIMITS, sanitizePartyPackItems, serializePartyPackExport, } from '@/lib/party-game-packs'

describe('party-game-packs codec', () => {
  it('normalizes Croatian diacritics and punctuation into clean URL slugs', () => {
    expect(normalizePackSlug('Kviz: Život u Zagrebu & Čakovcu!')).toBe(
      'kviz-zivot-u-zagrebu-cakovcu',
    )
    expect(normalizePackSlug('   ', 'Šarena Debata #2')).toBe('sarena-debata-2')
    expect(normalizePackSlug('!!!', '???')).toBe('pack')
    // Long titles truncated at a dash boundary must never leave a trailing dash.
    const longSlug = normalizePackSlug(`${'a'.repeat(63)} bbb`)
    expect(longSlug.length).toBeLessThanOrEqual(64)
    expect(longSlug.endsWith('-')).toBe(false)
    expect(normalizePackSlug(longSlug)).toBe(longSlug)
  })

  it('validates schemaVersion query parameters strictly', () => {
    expect(parseSchemaVersionParam(null)).toBe(PARTY_GAME_PACKS_SCHEMA_VERSION)
    expect(parseSchemaVersionParam('')).toBe(PARTY_GAME_PACKS_SCHEMA_VERSION)
    expect(parseSchemaVersionParam('2')).toBe(2)
    expect(parseSchemaVersionParam('0')).toBeNull()
    expect(parseSchemaVersionParam('-1')).toBeNull()
    expect(parseSchemaVersionParam('1.5')).toBeNull()
    expect(parseSchemaVersionParam('abc')).toBeNull()
    expect(parseSchemaVersionParam('100')).toBeNull()
  })

  it('sanitizes all four quiz item kinds and drops invalid rows', () => {
    const items = sanitizePartyPackItems('quiz', [
      {
        id: 'q1',
        kind: 'choice',
        prompt: 'Which river flows through Zagreb?',
        options: ['Sava', 'Drava', 'Kupa', 'Una'],
        correctIndex: 0,
        hint: 'Starts with S',
        explanation: 'The Sava runs south of the city center.',
      },
      {
        id: 'q2',
        kind: 'two_lies',
        prompt: 'Pick the true fact about Croatia',
        options: [
          'Has 1000+ islands',
          'Landlocked country',
          'Capital is Split',
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        kind: 'estimate',
        prompt: 'Year Zagreb university was founded?',
        answer: 1669,
        unit: 'yr',
        min: 1500,
        max: 1900,
      },
      {
        id: 'q4',
        kind: 'type',
        prompt: 'Capital of Croatia?',
        answerText: 'Zagreb, Grad Zagreb',
      },
      { kind: 'choice', prompt: 'Too short?', options: ['Only one'] },
      { kind: 'type', prompt: 'Missing answer text', answerText: '   ' },
      { kind: 'estimate', prompt: 'Bad number', answer: 'nope' },
    ])

    expect(items).toHaveLength(4)
    expect(items.map((item) => item.id)).toEqual(['q1', 'q2', 'q3', 'q4'])
  })

  it('preserves correctIndex across dropped blank options, rejects missing/invalid index, and bounds negative estimates', () => {
    const items = sanitizePartyPackItems('quiz', [
      {
        id: 'shifted',
        kind: 'choice',
        prompt: 'Blank slot before correct answer?',
        options: ['', 'Sava', 'Drava'],
        correctIndex: 1,
      },
      {
        id: 'missing-ci',
        kind: 'choice',
        prompt: 'Missing correctIndex must be dropped',
        options: ['A', 'B'],
      },
      {
        id: 'blank-ci',
        kind: 'choice',
        prompt: 'Pointing to blank slot must be dropped',
        options: ['', 'A', 'B'],
        correctIndex: 0,
      },
      {
        id: 'two-lies-short',
        kind: 'two_lies',
        prompt: 'Two lies needs 3 statements',
        options: ['One', 'Two'],
        correctIndex: 0,
      },
      {
        id: 'neg-est',
        kind: 'estimate',
        prompt: 'Lowest temperature in Celsius?',
        answer: -50,
        unit: 'C',
      },
    ])

    expect(items).toHaveLength(2)
    expect(items[0]).toMatchObject({
      id: 'shifted',
      options: ['Sava', 'Drava'],
      correctIndex: 0,
    })
    expect(items[1]).toMatchObject({ id: 'neg-est', answer: -50 })
    const est = items[1] as { min: number; max: number; answer: number }
    expect(est.min).toBeLessThanOrEqual(est.answer)
    expect(est.max).toBeGreaterThanOrEqual(est.answer)
    expect(est.min).toBeLessThan(est.max)

    const zeroBounds = computeEstimateBounds(0)
    expect(zeroBounds.min).toBeLessThan(0)
    expect(zeroBounds.max).toBeGreaterThan(0)
  })

  it('deduplicates repeated item IDs within a pack without colliding with pre-existing suffixes', () => {
    const items = sanitizePartyPackItems('debate', [
      {
        id: 'dup',
        statement: 'Coffee after 6pm should be illegal',
        stanceA: 'Yes',
        stanceB: 'No',
        hintsA: ['Sleep matters', '  ', 'Try tea'],
      },
      {
        id: 'dup-2',
        statement: 'Winter beats summer in every way',
        stanceA: 'Winter',
        stanceB: 'Summer',
      },
      {
        id: 'dup',
        statement: 'Cats make better bosses than dogs',
        stanceA: 'Cats',
        stanceB: 'Dogs',
      },
    ])

    expect(items).toHaveLength(3)
    expect(items.map((i) => i.id)).toEqual(['dup', 'dup-2', 'dup-3'])
  })

  it('validates admin write payloads and rejects unsupported schema versions', () => {
    const badGame = parsePartyPackWrite({
      gameId: 'karaoke',
      title: 'Nope',
      items: [],
    })
    expect(badGame.ok).toBe(false)

    const badVersion = parsePartyPackWrite({
      gameId: 'quiz',
      title: 'Good title',
      schemaVersion: 0,
      items: [],
    })
    expect(badVersion.ok).toBe(false)

    const unsupportedFutureVersion = parsePartyPackWrite({
      gameId: 'quiz',
      title: 'Future v2',
      schemaVersion: PARTY_GAME_PACKS_SCHEMA_VERSION + 1,
      items: [],
    })
    expect(unsupportedFutureVersion.ok).toBe(false)

    const ok = parsePartyPackWrite({
      gameId: 'quiz',
      locale: 'hr',
      title: 'Pub Kviz Specijal',
      description: 'Proljetni paket',
      schemaVersion: PARTY_GAME_PACKS_SCHEMA_VERSION,
      expectedRevision: 3,
      items: [
        {
          kind: 'type',
          prompt: 'Glavni grad Hrvatske?',
          answerText: 'Zagreb',
        },
      ],
    })
    expect(ok.ok).toBe(true)
    if (ok.ok) {
      expect(ok.value.slug).toBe('pub-kviz-specijal')
      expect(ok.value.schemaVersion).toBe(PARTY_GAME_PACKS_SCHEMA_VERSION)
      expect(ok.value.expectedRevision).toBe(3)
      expect(ok.value.items).toHaveLength(1)
    }
  })

  it('round-trips JSON export and import including personal collection files', () => {
    const exported = serializePartyPackExport({
      gameId: 'debate',
      slug: 'ljetna-debata',
      schemaVersion: 1,
      title: 'Ljetna Debata',
      description: 'Za terasu',
      locale: 'hr',
      items: [
        {
          id: 'd-1',
          statement: 'Ananas na pizzi je vrhunski izbor',
          stanceA: 'ZA ananas',
          stanceB: 'PROTIV ananasa',
          hintsA: ['Slatko i slano'],
          hintsB: ['Talijani plaču'],
        },
      ],
    })
    const parsed = parsePartyPackImportJson(exported)
    expect(parsed.ok).toBe(true)
    if (parsed.ok) {
      expect(parsed.draft.gameId).toBe('debate')
      expect(parsed.draft.slug).toBe('ljetna-debata')
      expect(parsed.draft.items).toHaveLength(1)
    }
  })

  it('preserves generous lifted text limits for quiz and debate items and clamps only above them', () => {
    const longPrompt = 'P'.repeat(PARTY_PACK_TEXT_LIMITS.quizPrompt)
    const longHint = 'H'.repeat(PARTY_PACK_TEXT_LIMITS.quizHint)
    const longExpl = 'E'.repeat(PARTY_PACK_TEXT_LIMITS.quizExplanation)
    const longAnswer = 'A'.repeat(PARTY_PACK_TEXT_LIMITS.quizAnswerText)
    const longOption = 'O'.repeat(PARTY_PACK_TEXT_LIMITS.quizOption)
    const longUnit = 'U'.repeat(PARTY_PACK_TEXT_LIMITS.quizUnit)
    const longTitle = 'T'.repeat(PARTY_PACK_TEXT_LIMITS.title)
    const longDesc = 'D'.repeat(PARTY_PACK_TEXT_LIMITS.description)

    const write = parsePartyPackWrite({
      gameId: 'quiz',
      locale: 'hr',
      title: `${longTitle}EXTRA`,
      description: `${longDesc}EXTRA`,
      items: [
        {
          id: 'q-type',
          kind: 'type',
          prompt: `${longPrompt}EXTRA`,
          answerText: `${longAnswer}EXTRA`,
          hint: `${longHint}EXTRA`,
          explanation: `${longExpl}EXTRA`,
        },
        {
          id: 'q-choice',
          kind: 'choice',
          prompt: longPrompt,
          options: [`${longOption}EXTRA`, 'B'],
          correctIndex: 0,
        },
        {
          id: 'q-est',
          kind: 'estimate',
          prompt: longPrompt,
          answer: 1991,
          unit: `${longUnit}EXTRA`,
        },
      ],
    })
    expect(write.ok).toBe(true)
    if (write.ok) {
      expect(write.value.title).toHaveLength(PARTY_PACK_TEXT_LIMITS.title)
      expect(write.value.description).toHaveLength(
        PARTY_PACK_TEXT_LIMITS.description,
      )
      const [qType, qChoice, qEst] = write.value.items
      expect(qType).toMatchObject({
        prompt: longPrompt,
        answerText: longAnswer,
        hint: longHint,
        explanation: longExpl,
      })
      expect(qChoice).toMatchObject({ options: [longOption, 'B'] })
      expect(qEst).toMatchObject({ unit: longUnit })
    }

    const longStmt = 'S'.repeat(PARTY_PACK_TEXT_LIMITS.debateStatement)
    const longStance = 'X'.repeat(PARTY_PACK_TEXT_LIMITS.debateStance)
    const longDebateHint = 'N'.repeat(PARTY_PACK_TEXT_LIMITS.debateHint)
    const debateItems = sanitizePartyPackItems('debate', [
      {
        id: 'd-long',
        statement: `${longStmt}EXTRA`,
        stanceA: `${longStance}EXTRA`,
        stanceB: `${longStance}EXTRA`,
        hintsA: [`${longDebateHint}EXTRA`],
      },
    ])
    expect(debateItems).toHaveLength(1)
    expect(debateItems[0]).toMatchObject({
      statement: longStmt,
      stanceA: longStance,
      stanceB: longStance,
      hintsA: [longDebateHint],
    })
  })
})
