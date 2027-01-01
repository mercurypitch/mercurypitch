// ============================================================
// Phone freshness tests — lobby line, skip buttons and what a tap sends
// ============================================================

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import { customTopicId } from '../games/content-sources'
import type { DebatePhase, PublicDebateView } from '../games/debate/types'
import { DEFAULT_DEBATE_CONFIG } from '../games/debate/types'
import type { PublicQuizView, QuizPhase } from '../games/quiz/types'
import { DEFAULT_QUIZ_CONFIG } from '../games/quiz/types'
import type { GamesClientMessage, PublicPlayer, PublicRoomState, } from '../src/protocol'
import { handleDebatePlayClick, handleQuizPlayClick } from './guest-actions'
import { renderDebatePhone } from './guest-debate'
import { renderDebateHostLobby } from './guest-debate-setup'
import { hostContentOf } from './guest-pack-picker'
import { renderQuizLobbyPhone, renderQuizPhone } from './guest-quiz'

beforeAll(() => {
  // The lobby asks for the published packs while it renders.
  vi.stubGlobal('fetch', () => new Promise(() => {}))
})

// A skip right after another one counts as the same tap, so each test has a
// moment of its own.
let now = 0
beforeEach(() => {
  now += 60_000
  vi.useFakeTimers({ now, toFake: ['Date'] })
})
afterEach(() => {
  vi.useRealTimers()
})

const player = (id: string, isHost: boolean): PublicPlayer => ({
  id,
  name: `Player ${id}`,
  isHost,
  online: true,
  points: 0,
  matchesWon: 0,
  roundsWon: 0,
  guessesCorrect: 0,
  flavorId: 'slani-kaos',
  teamId: null,
  lastPersonaId: null,
})

function makeRoom(overrides: Partial<PublicRoomState>): PublicRoomState {
  return {
    code: 'ABCD2345',
    gameId: 'quiz',
    theme: 'obsidian',
    locale: 'hr',
    contentPack: 'hr',
    phase: 'lobby',
    scoreboardOpen: false,
    tvOnline: true,
    tvReady: true,
    players: [player('g1', true), player('g2', false)],
    debateConfig: { ...DEFAULT_DEBATE_CONFIG },
    debate: null,
    quizConfig: { ...DEFAULT_QUIZ_CONFIG },
    quiz: null,
    notice: null,
    seenBySource: null,
    ...overrides,
  }
}

function openQuestion(phase: QuizPhase, roundKey = '2.0'): PublicRoomState {
  const quiz: PublicQuizView = {
    questionIndex: 2,
    totalQuestions: 12,
    roundKey,
    topicName: 'Jadran',
    phase,
    phaseEndsAt: null,
    phaseDurationMs: null,
    question: {
      id: 'q-jad-2',
      topicId: 'jadran',
      kind: 'choice',
      prompt: 'Koji je otok najveći?',
    },
    answeredCount: 0,
    totalPlayersCount: 2,
    optionCounts: [],
    answerRows: [],
    stealOutcomes: [],
    closestEstimateGuestIds: [],
    teamStandings: [],
    tacticalMode: true,
    tacticalStage: 'full',
    isFinalQuestion: false,
    isPenultimateWarning: false,
    stakeNotices: [],
    activeBanner: null,
    activeBluffs: [],
    bluffOutcomes: [],
    chaosRolls: [],
    revealHeadline: null,
    preFinalPoints: {},
    finalRevealOrder: [],
    myQuiz: null,
  }
  return makeRoom({ phase: 'playing', quiz })
}

function openPrompt(phase: DebatePhase, promptId = 'more-1'): PublicRoomState {
  const debater = {
    stance: 'Za',
    personaId: null,
    forcedWord: null,
    roundsWon: 0,
  }
  const debate: PublicDebateView = {
    matchNumber: 1,
    totalMatches: 3,
    round: 1,
    totalRounds: 3,
    phase,
    phaseEndsAt: null,
    personaMode: 'secret',
    personasRevealed: false,
    topicName: 'Ljeto',
    promptId,
    statement: 'Ručnik na plaži čuva mjesto cijeli dan',
    sideA: { guestId: 'g1', ...debater },
    sideB: { guestId: 'g2', ...debater },
    leadSide: 'a',
    activeSpeakerSide: null,
    twist: null,
    voteCount: 0,
    eligibleVoterCount: 0,
    votesA: null,
    votesB: null,
    lastRoundOutcome: null,
    guessChoicesA: [],
    guessChoicesB: [],
    guessCount: 0,
    matchWinner: null,
    guessResults: [],
    stealthBonusA: false,
    stealthBonusB: false,
    myDebater: null,
    myVote: null,
    myGuessA: null,
    myGuessB: null,
  }
  return makeRoom({ gameId: 'debate', phase: 'playing', debate })
}

/** What the host phone shows, or a guest phone. */
function screenOf(room: PublicRoomState, isHost = true): string {
  const self = room.players[isHost ? 0 : 1]
  if (room.gameId === 'quiz') {
    return room.phase === 'lobby'
      ? renderQuizLobbyPhone(room, self, isHost)
      : renderQuizPhone(room, self, isHost, 0)
  }
  return room.phase === 'lobby'
    ? renderDebateHostLobby(room, hostContentOf(room))
    : renderDebatePhone(room, isHost, 0)
}

const buttonsWith = (html: string, attribute: string): string[] =>
  (html.match(/<button[^>]*>[^<]*/g) ?? []).filter(
    (button) => button.indexOf(attribute) !== -1,
  )

/** Taps the only button with this attribute and returns what the phone sends. */
function tap(room: PublicRoomState, attribute: string): GamesClientMessage[] {
  const buttons = buttonsWith(screenOf(room), attribute)
  expect(buttons).toHaveLength(1)
  const read = (name: string): string | null =>
    new RegExp(`${name}="([^"]*)"`).exec(buttons[0] as string)?.[1] ?? null
  const button = {
    closest: (selector: string): unknown =>
      read(selector.slice(1, -1)) === null ? null : button,
    getAttribute: read,
  }
  const sent: GamesClientMessage[] = []
  const handle =
    room.gameId === 'quiz' ? handleQuizPlayClick : handleDebatePlayClick
  handle(button as unknown as Element, {
    room,
    locale: room.locale,
    send: (msg) => sent.push(msg),
    showToast: () => {},
  })
  return sent
}

describe('Freshness line in the lobby', () => {
  /** A lobby with one collection of 20 items on, and what the room has played. */
  function lobbyWith(
    gameId: PublicRoomState['gameId'],
    seenBySource: PublicRoomState['seenBySource'],
    selectedOfficialPackIds: string[] = [],
  ): PublicRoomState {
    const selection = {
      customOnly: true,
      selectedOfficialPackIds,
      customCollections: [{ id: 'c1', title: 'Obitelj', itemCount: 20 }],
    }
    return makeRoom({
      gameId,
      seenBySource,
      quizConfig: { ...DEFAULT_QUIZ_CONFIG, ...selection },
      debateConfig: { ...DEFAULT_DEBATE_CONFIG, ...selection },
    })
  }

  function lineOf(room: PublicRoomState): string | undefined {
    const row = /<div class="fresh-row">([\s\S]*?)<\/div>/.exec(screenOf(room))
    return row?.[1]
      ?.replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  }

  it.each(['quiz', 'debate'] as const)(
    'tells the %s host what is left and offers the reset, in both languages',
    (gameId) => {
      const room = lobbyWith(gameId, { [customTopicId('c1')]: 6 })
      expect(lineOf(room)).toBe('Još neodigrano: 14 / 20 Resetiraj')
      expect(lineOf({ ...room, locale: 'en' })).toBe(
        'Not played yet: 14 / 20 Reset',
      )
      expect(buttonsWith(screenOf(room), 'data-act="reset-seen"')).toHaveLength(
        1,
      )
    },
  )

  it.each(['quiz', 'debate'] as const)(
    'leaves the %s lobby alone until something that is ticked was played',
    (gameId) => {
      const lobby = screenOf(lobbyWith(gameId, null))
      expect(lobby).toContain('data-act="start-game"')
      expect(lobby).not.toContain('fresh-row')
      expect(screenOf(lobbyWith(gameId, {}))).toBe(lobby)
      expect(screenOf(lobbyWith(gameId, { jadran: 6 }))).toBe(lobby)
    },
  )

  it('waits with the count until the phone knows how much the picked packs hold', () => {
    const played = { [customTopicId('c1')]: 6 }
    expect(lineOf(lobbyWith('quiz', played, ['p-film']))).toBeUndefined()
  })
})

describe('Skip button of the quiz host', () => {
  const SKIP = 'data-quiz="skip_question"'

  it.each([
    ['topic_spin', 1],
    ['stake_select', 0],
    ['final_wager', 0],
    ['reading', 1],
    ['answering', 1],
    ['reveal', 0],
  ] as [QuizPhase, number][])('during %s: %i', (phase, count) => {
    const room = openQuestion(phase)
    expect(buttonsWith(screenOf(room), SKIP)).toHaveLength(count)
    expect(buttonsWith(screenOf(room, false), SKIP)).toEqual([])
  })

  it('names the question on the screen, so a late second tap does nothing', () => {
    const room = openQuestion('reading', '2.1')
    expect(buttonsWith(screenOf(room), SKIP)[0]).toMatch(/>Preskoči pitanje$/)
    expect(buttonsWith(screenOf({ ...room, locale: 'en' }), SKIP)[0]).toMatch(
      />Skip question$/,
    )
    expect(tap(room, SKIP)).toEqual([
      { t: 'quiz', action: { kind: 'skip_question', roundKey: '2.1' } },
    ])
  })
})

describe('New topic button of the debate host', () => {
  const SKIP = 'data-debate="skip_prompt"'

  it.each([
    ['match_intro', 1],
    ['prep', 1],
    ['twist_reveal', 1],
    ['arguing', 0],
    ['rebuttal', 0],
    ['voting', 0],
    ['round_result', 0],
    ['persona_guess', 0],
    ['match_result', 0],
  ] as [DebatePhase, number][])('during %s: %i', (phase, count) => {
    const room = openPrompt(phase)
    expect(buttonsWith(screenOf(room), SKIP)).toHaveLength(count)
    expect(buttonsWith(screenOf(room, false), SKIP)).toEqual([])
  })

  it('names the prompt on the screen', () => {
    expect(buttonsWith(screenOf(openPrompt('prep')), SKIP)[0]).toMatch(
      />Nova tema$/,
    )
    expect(
      buttonsWith(screenOf({ ...openPrompt('prep'), locale: 'en' }), SKIP)[0],
    ).toMatch(/>New topic$/)
    expect(tap(openPrompt('prep', 'more-2'), SKIP)).toEqual([
      { t: 'debate', action: { kind: 'skip_prompt', promptId: 'more-2' } },
    ])
    // Pack ids come from the admin page: quotes must not break the attribute.
    expect(screenOf(openPrompt('prep', 'live:ljeto:"7"'))).toContain(
      'data-prompt-id="live:ljeto:&quot;7&quot;"',
    )
  })
})

describe('A second tap on a skip button', () => {
  it.each([
    [
      'quiz',
      'data-quiz="skip_question"',
      openQuestion('reading', '1.1'),
      openQuestion('reading', '1.2'),
    ],
    [
      'debate',
      'data-debate="skip_prompt"',
      openPrompt('prep', 'more-1'),
      openPrompt('prep', 'more-2'),
    ],
  ])(
    'swaps nothing more in the %s, though the next one is on the screen by then',
    (_game, skip, first, next) => {
      expect(tap(first, skip)).toHaveLength(1)
      now += 300
      vi.setSystemTime(now)
      expect(tap(next, skip)).toEqual([])
      // Somebody who doesn't like the next one either has read it first.
      now += 700
      vi.setSystemTime(now)
      expect(tap(next, skip)).toHaveLength(1)
    },
  )

  it('leaves the other buttons of the screen alone', () => {
    const room = openPrompt('prep', 'more-1')
    expect(tap(room, 'data-debate="skip_prompt"')).toHaveLength(1)
    expect(tap(room, 'data-debate="skip_prep"')).toHaveLength(1)
  })
})

describe('A room that still runs the previous version', () => {
  it('gets the screens it knows, without a count or a skip button', () => {
    const lobby = makeRoom({})
    Reflect.deleteProperty(lobby, 'seenBySource')
    expect(screenOf(lobby)).toBe(screenOf(makeRoom({})))

    const question = openQuestion('reading')
    Reflect.deleteProperty(question.quiz as object, 'roundKey')
    expect(screenOf(question)).toContain('data-quiz="start_answering"')
    expect(screenOf(question)).not.toContain('skip_question')

    const prompt = openPrompt('prep')
    Reflect.deleteProperty(prompt.debate as object, 'promptId')
    expect(screenOf(prompt)).toContain('data-debate="skip_prep"')
    expect(screenOf(prompt)).not.toContain('skip_prompt')
  })
})
