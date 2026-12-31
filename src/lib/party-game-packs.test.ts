import { describe, expect, it } from 'vitest'
import { normalizePackSlug, parsePartyPackImportJson, parsePartyPackWrite, parseSchemaVersionParam, PARTY_GAME_PACKS_SCHEMA_VERSION, sanitizePartyPackItems, serializePartyPackExport, } from '@/lib/party-game-packs'

describe('party-game-packs codec', () => {
  it('normalizes Croatian diacritics and punctuation into clean URL slugs', () => {
    expect(normalizePackSlug('Kviz: Život u Zagrebu & Čakovcu!')).toBe(
      'kviz-zivot-u-zagrebu-cakovcu',
    )
    expect(normalizePackSlug('   ', 'Šarena Debata #2')).toBe('sarena-debata-2')
    expect(normalizePackSlug('!!!', '???')).toBe('pack')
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

  it('deduplicates repeated item IDs within a pack', () => {
    const items = sanitizePartyPackItems('debate', [
      {
        id: 'dup',
        statement: 'Coffee after 6pm should be illegal',
        stanceA: 'Yes',
        stanceB: 'No',
        hintsA: ['Sleep matters', '  ', 'Try tea'],
      },
      {
        id: 'dup',
        statement: 'Cats make better bosses than dogs',
        stanceA: 'Cats',
        stanceB: 'Dogs',
      },
    ])

    expect(items).toHaveLength(2)
    expect(items[0]?.id).toBe('dup')
    expect(items[1]?.id).toBe('dup-2')
  })

  it('validates admin write payloads and rejects invalid fields', () => {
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

    const ok = parsePartyPackWrite({
      gameId: 'quiz',
      locale: 'hr',
      title: 'Pub Kviz Specijal',
      description: 'Proljetni paket',
      schemaVersion: 2,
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
      expect(ok.value.schemaVersion).toBe(2)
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
})
