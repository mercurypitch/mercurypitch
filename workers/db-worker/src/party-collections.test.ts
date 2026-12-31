import { describe, expect, it } from 'vitest'
import { PARTY_PACK_TEXT_LIMITS } from '../../../src/lib/party-game-packs'
import { TABLES } from './tables'
import { validateWrite } from './validation'

describe('partyCollections table & write validation', () => {
  it('registers partyCollections as a private user-scoped table with json items', () => {
    expect(TABLES.partyCollections).toEqual({
      access: 'user',
      jsonCols: ['items'],
    })
  })

  it('accepts valid quiz and debate collections', () => {
    expect(
      validateWrite('partyCollections', {
        gameId: 'quiz',
        title: 'Friday Pub Quiz',
        description: 'Custom trivia for friends',
        locale: 'en',
        items: [{ id: 'q1', kind: 'choice', prompt: 'Capital of Croatia?' }],
      }),
    ).toBeNull()
    expect(
      validateWrite('partyCollections', {
        gameId: 'debate',
        title: 'Office Hot Takes',
        locale: 'hr',
        items: [
          {
            id: 'd1',
            statement: 'Meetings should be 10 min max.',
            stanceA: 'For',
            stanceB: 'Against',
          },
        ],
      }),
    ).toBeNull()
    expect(
      validateWrite('partyCollections', {
        gameId: 'quiz',
        title: 'a'.repeat(PARTY_PACK_TEXT_LIMITS.title),
        description: 'b'.repeat(PARTY_PACK_TEXT_LIMITS.description),
        locale: 'hr',
        items: [
          {
            id: 'q-rich',
            kind: 'type',
            prompt: 'P'.repeat(PARTY_PACK_TEXT_LIMITS.quizPrompt),
            answerText: 'A'.repeat(PARTY_PACK_TEXT_LIMITS.quizAnswerText),
            hint: 'H'.repeat(PARTY_PACK_TEXT_LIMITS.quizHint),
            explanation: 'E'.repeat(PARTY_PACK_TEXT_LIMITS.quizExplanation),
          },
        ],
      }),
    ).toBeNull()
  })

  it('rejects invalid gameId, locale, title, description, or oversized items', () => {
    expect(
      validateWrite('partyCollections', { gameId: 'karaoke', title: 'X' }),
    ).toContain('gameId')
    expect(
      validateWrite('partyCollections', { gameId: 'quiz', locale: 'de' }),
    ).toContain('locale')
    expect(
      validateWrite('partyCollections', { gameId: 'quiz', title: '   ' }),
    ).toContain('title')
    expect(
      validateWrite('partyCollections', {
        gameId: 'quiz',
        title: 'a'.repeat(PARTY_PACK_TEXT_LIMITS.title + 1),
      }),
    ).toContain('title')
    expect(
      validateWrite('partyCollections', {
        gameId: 'quiz',
        description: 'b'.repeat(PARTY_PACK_TEXT_LIMITS.description + 1),
      }),
    ).toContain('description')
    expect(
      validateWrite('partyCollections', {
        gameId: 'quiz',
        items: Array.from({ length: 101 }, (_, i) => ({ id: i })),
      }),
    ).toContain('items')
    expect(
      validateWrite('partyCollections', {
        gameId: 'quiz',
        items: [{ big: 'x'.repeat(250_000) }],
      }),
    ).toContain('240 KB')
  })
})
