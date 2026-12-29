// ============================================================
// Bez Filtera / No Filter Debate — EN pack & custom collections tests
// ============================================================

import { describe, expect, it } from 'vitest'
import { clearRoomCustomDebateCollection, createGameRoomState, joinPlayer, loadRoomCustomDebateCollection, setRoomLocale, startRoomGame, toRecipientState, updateDebateConfig, } from '../../src/room-core'
import { DEBATE_CONTENT_EN } from './content-en'
import { debateContentForPack, localizedDebatePersona } from './content-packs'
import { DEBATE_PERSONAS } from './personas'

function fixedRng(): () => number {
  let seed = 99
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

describe('No Filter Debate EN pack & personas', () => {
  it('ships 20 topics, 60 prompts, 16 twists, 25 forced words, and EN copy for all 34 personas', () => {
    expect(DEBATE_CONTENT_EN.topics).toHaveLength(20)
    expect(DEBATE_CONTENT_EN.prompts).toHaveLength(60)
    expect(DEBATE_CONTENT_EN.twists).toHaveLength(16)
    expect(DEBATE_CONTENT_EN.forcedWords).toHaveLength(25)

    const topicIds = new Set(DEBATE_CONTENT_EN.topics.map((t) => t.id))
    const seenIds = new Set<string>()
    for (const p of DEBATE_CONTENT_EN.prompts) {
      expect(seenIds.has(p.id)).toBe(false)
      seenIds.add(p.id)
      expect(topicIds.has(p.topicId)).toBe(true)
      expect(p.statement.trim().length).toBeGreaterThan(8)
      expect(p.statement).not.toContain('—')
      expect(p.hintsA.length).toBeGreaterThanOrEqual(2)
      expect(p.hintsB.length).toBeGreaterThanOrEqual(2)
    }

    expect(DEBATE_PERSONAS).toHaveLength(34)
    for (const base of DEBATE_PERSONAS) {
      const en = localizedDebatePersona(base.id, 'en')
      expect(en.name.trim().length).toBeGreaterThan(2)
      expect(en.tagline.trim().length).toBeGreaterThan(4)
      expect(en.speechTips[0].trim().length).toBeGreaterThan(4)
      expect(en.speechTips[1].trim().length).toBeGreaterThan(4)
      expect(en.image).toBe(base.image)
    }
  })

  it('switches room locale/pack to EN, drops incompatible HR topic ids, and draws EN prompts', () => {
    const room = createGameRoomState(
      'ENDB2345',
      'HOSTTOKEN12345678901',
      'TVTOKEN1234567890123',
      'debate',
      1000,
    )
    joinPlayer(room, 'secret-debate-one-0000', 'Alex')
    joinPlayer(room, 'secret-debate-two-0000', 'Sam')
    const online = new Set(room.players.map((p) => p.id))

    updateDebateConfig(room, { kind: 'tv' }, { selectedTopicIds: ['hr-kvart'] })
    expect(setRoomLocale(room, { kind: 'tv' }, 'en', 'en').ok).toBe(true)
    expect(room.locale).toBe('en')
    expect(room.contentPack).toBe('en')
    expect(room.debateConfig.selectedTopicIds).toEqual([])

    const started = startRoomGame(room, { kind: 'tv' }, online, fixedRng())
    expect(started.ok).toBe(true)
    const enTopicIds = new Set(
      debateContentForPack('en').topics.map((t) => t.id),
    )
    expect(enTopicIds.has(room.debate!.match!.topicId)).toBe(true)
  })

  it('loads a private custom debate collection in customOnly mode with custom hints and clears cleanly', () => {
    const room = createGameRoomState(
      'CLDB2345',
      'HOSTTOKEN12345678901',
      'TVTOKEN1234567890123',
      'debate',
      1000,
      'obsidian',
      'en',
      'en',
    )
    joinPlayer(room, 'secret-debate-one-0000', 'Alex')
    joinPlayer(room, 'secret-debate-two-0000', 'Sam')
    const online = new Set(room.players.map((p) => p.id))

    const loaded = loadRoomCustomDebateCollection(
      room,
      { kind: 'guest', guestId: 'g1' },
      'Friday House Rules',
      [
        {
          statement: 'Shoes must stay off indoors even for a 10-second grab',
          stanceA: 'Shoes off always',
          stanceB: 'Quick dash is fine',
          hintsA: ['Street mud belongs outside', 'Floors were just mopped'],
          hintsB: [
            'Nobody unties boots for keys',
            'Hardwood survives five steps',
          ],
        },
      ],
      true,
    )
    expect(loaded.ok).toBe(true)
    expect(room.debateConfig.collectionTitle).toBe('Friday House Rules')
    expect(room.debateConfig.customOnly).toBe(true)
    expect(room.debateConfig.customPrompts).toHaveLength(1)

    expect(startRoomGame(room, { kind: 'tv' }, online, fixedRng()).ok).toBe(
      true,
    )
    const match = room.debate!.match!
    expect(match.statement).toContain('Shoes must stay off indoors')
    expect(match.topicName).toBe('Friday House Rules')
    const viewA = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      match.sideA.guestId,
    )
    expect(viewA.debate!.myDebater!.hints[0]).toBe('Street mud belongs outside')

    room.phase = 'lobby'
    expect(
      clearRoomCustomDebateCollection(room, { kind: 'guest', guestId: 'g1' })
        .ok,
    ).toBe(true)
    expect(room.debateConfig.collectionTitle).toBe('')
    expect(room.debateConfig.customOnly).toBe(false)
    expect(room.debateConfig.customPrompts).toHaveLength(0)
  })
})
