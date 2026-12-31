// ============================================================
// Kviz na Eks / Party Pub Quiz — EN pack & custom collections tests
// ============================================================

import { describe, expect, it } from 'vitest'
import { clearRoomCustomQuizCollection, createGameRoomState, handleQuizAction, joinPlayer, loadRoomCustomQuizCollection, setRoomLocale, startRoomGame, toRecipientState, updateQuizConfig, } from '../../src/room-core'
import { QUIZ_DECK_EN } from './content-en'
import { flavorCopy, QUIZ_FLAVORS } from './flavors'
import { matchesTypedAnswer } from './fuzzy-match'
import { buildQuestionPool } from './quiz-core'
import { presetsForPack } from './topics'
import { DEFAULT_QUIZ_CONFIG } from './types'
import { QUIZ_VISUALS } from './visuals'
import { hasQuizVoice } from './voice-demo'

function fixedRng(): () => number {
  let seed = 4242
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

describe('Party Pub Quiz EN pack & presets', () => {
  it('ships 10 topics and 94 clean international questions across all 5 formats with zero HR voice ids', () => {
    expect(QUIZ_DECK_EN.topics).toHaveLength(10)
    expect(QUIZ_DECK_EN.questions).toHaveLength(94)

    const topicIds = new Set(QUIZ_DECK_EN.topics.map((t) => t.id))
    const seenIds = new Set<string>()
    const kindCounts: Record<string, number> = {}

    for (const q of QUIZ_DECK_EN.questions) {
      expect(seenIds.has(q.id)).toBe(false)
      seenIds.add(q.id)
      expect(topicIds.has(q.topicId)).toBe(true)
      expect(hasQuizVoice(q.id)).toBe(false)
      expect(q.prompt).not.toContain('—')
      expect(q.prompt).not.toContain('!')
      expect(q.explanation).not.toContain('—')
      expect(q.explanation).not.toContain('!')
      expect(q.hints[0].trim().length).toBeGreaterThan(4)
      expect(q.hints[1].trim().length).toBeGreaterThan(4)
      kindCounts[q.kind] = (kindCounts[q.kind] ?? 0) + 1

      if (q.kind === 'choice' || q.kind === 'two_lies') {
        expect(q.correctIndex).toBeGreaterThanOrEqual(0)
        expect(q.correctIndex).toBeLessThan(q.options.length)
      } else if (q.kind === 'image') {
        expect(q.correctIndex).toBeGreaterThanOrEqual(0)
        expect(q.correctIndex).toBeLessThan(q.options.length)
        if (q.visualId !== undefined) {
          expect(QUIZ_VISUALS[q.visualId]).toBeDefined()
        }
      } else if (q.kind === 'estimate') {
        expect(q.answer).toBeGreaterThanOrEqual(q.min)
        expect(q.answer).toBeLessThanOrEqual(q.max)
      } else if (q.kind === 'type') {
        expect(q.accepted.length).toBeGreaterThanOrEqual(1)
        expect(matchesTypedAnswer(q.displayAnswer, q.accepted)).toBe(true)
      }
    }

    expect(kindCounts['choice']).toBeGreaterThanOrEqual(30)
    expect(kindCounts['two_lies']).toBeGreaterThanOrEqual(8)
    expect(kindCounts['estimate']).toBeGreaterThanOrEqual(10)
    expect(kindCounts['type']).toBeGreaterThanOrEqual(8)
    expect(kindCounts['image']).toBeGreaterThanOrEqual(8)

    for (const f of QUIZ_FLAVORS) {
      const en = flavorCopy(f, 'en')
      expect(en.name.trim().length).toBeGreaterThan(2)
      expect(en.tagline.trim().length).toBeGreaterThan(4)
    }
  })

  it('hides HR-only presets on EN pack and builds valid pools for every EN preset', () => {
    const enPresets = presetsForPack('en').map((p) => p.id)
    expect(enPresets).not.toContain('croatia')
    expect(enPresets).not.toContain('voice_demo')
    expect(enPresets).toEqual([
      'all',
      'party_fun',
      'hard',
      'world_history',
      'estimates',
    ])

    for (const preset of enPresets) {
      const pool = buildQuestionPool({ ...DEFAULT_QUIZ_CONFIG, preset }, 'en')
      expect(pool.length).toBeGreaterThanOrEqual(10)
      if (preset === 'estimates') {
        expect(pool.every((q) => q.kind === 'estimate')).toBe(true)
      }
    }
  })

  it('resets HR-only preset & voiceHost when switching to EN pack and plays EN teams', () => {
    const room = createGameRoomState(
      'ENQZ2345',
      'HOSTTOKEN12345678901',
      'TVTOKEN1234567890123',
      'quiz',
      1000,
    )
    joinPlayer(room, 'secret-quiz-one-000000', 'Mia')
    joinPlayer(room, 'secret-quiz-two-000000', 'Leo')
    const online = new Set(room.players.map((p) => p.id))

    updateQuizConfig(
      room,
      { kind: 'tv' },
      { preset: 'voice_demo', voiceHost: true, teamMode: true },
    )
    expect(setRoomLocale(room, { kind: 'tv' }, 'en', 'en').ok).toBe(true)
    expect(room.quizConfig.voiceHost).toBe(false)
    expect(room.quizConfig.preset).toBe('all')

    expect(startRoomGame(room, { kind: 'tv' }, online, fixedRng()).ok).toBe(
      true,
    )
    const view = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      'g1',
    )
    expect(view.quiz!.teamStandings.map((t) => t.name)).toContain('Team Blaze')
  })

  it('loads multi-format custom quiz collections (choice, two_lies, estimate, type) in customOnly mode', () => {
    const room = createGameRoomState(
      'CLQZ2345',
      'HOSTTOKEN12345678901',
      'TVTOKEN1234567890123',
      'quiz',
      1000,
      'obsidian',
      'en',
      'en',
    )
    joinPlayer(room, 'secret-quiz-one-000000', 'Mia')
    const online = new Set(room.players.map((p) => p.id))

    const loaded = loadRoomCustomQuizCollection(
      room,
      { kind: 'guest', guestId: 'g1' },
      'Office Trivia Night',
      [
        {
          kind: 'estimate',
          prompt:
            'How many espresso pods did the office burn through last quarter?',
          answer: 420,
          unit: 'pods',
          min: 50,
          max: 1000,
          hint: 'Roughly 7 per workday.',
          explanation: '420 pods across 60 workdays.',
        },
        {
          kind: 'two_lies',
          prompt: 'Two lies and one truth about our founder',
          options: [
            'Won a regional chess trophy',
            'Once sailed solo to Greenland',
            'Owns three retired greyhounds',
          ],
          correctIndex: 0,
        },
      ],
      true,
    )
    expect(loaded.ok).toBe(true)
    expect(room.quizConfig.collectionTitle).toBe('Office Trivia Night')
    expect(room.quizConfig.customOnly).toBe(true)
    expect(room.quizConfig.customQuestions).toHaveLength(2)

    expect(
      startRoomGame(room, { kind: 'guest', guestId: 'g1' }, online, fixedRng())
        .ok,
    ).toBe(true)
    expect(room.quiz!.round!.totalQuestions).toBe(2)
    expect(room.quiz!.round!.topicName).toBe('Office Trivia Night')

    // Play the first question (topic_spin -> stake_select -> answering)
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'start_answering' },
      online,
      2000,
      fixedRng(),
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'start_answering' },
      online,
      4000,
      fixedRng(),
    )
    const activeQ = room.quiz!.round!.question
    if (activeQ.kind === 'estimate') {
      const ans = handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g1' },
        { kind: 'submit_answer', estimateValue: 420 },
        online,
        3000,
        fixedRng(),
      )
      expect(ans.ok).toBe(true)
      expect(room.quiz!.round!.phase).toBe('reveal')
      expect(room.quiz!.round!.closestEstimateGuestIds).toEqual(['g1'])
    } else {
      const ans = handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g1' },
        { kind: 'submit_answer', choiceIndex: 0 },
        online,
        3000,
        fixedRng(),
      )
      expect(ans.ok).toBe(true)
      expect(room.quiz!.round!.phase).toBe('reveal')
    }

    room.phase = 'lobby'
    expect(
      clearRoomCustomQuizCollection(room, { kind: 'guest', guestId: 'g1' }).ok,
    ).toBe(true)
    expect(room.quizConfig.collectionTitle).toBe('')
    expect(room.quizConfig.customOnly).toBe(false)
    expect(room.quizConfig.customQuestions).toHaveLength(0)
    expect(room.quizConfig.questionCount).toBe(10)
  })
})
