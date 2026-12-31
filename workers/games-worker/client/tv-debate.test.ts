import { describe, expect, it } from 'vitest'
import { DEFAULT_DEBATE_CONFIG } from '../games/debate/types'
import { DEFAULT_QUIZ_CONFIG } from '../games/quiz/types'
import type { PublicRoomState } from '../src/protocol'
import { renderDebateStage } from './tv-debate'

function makeDebateRoom(
  phase: NonNullable<PublicRoomState['debate']>['phase'],
  endsAt: number | null,
  activeSpeakerSide: 'a' | 'b' | null = null,
): PublicRoomState {
  return {
    code: 'ABCD2345',
    gameId: 'debate',
    theme: 'obsidian',
    locale: 'hr',
    contentPack: 'hr',
    phase: 'playing',
    scoreboardOpen: false,
    tvOnline: true,
    tvReady: true,
    players: [
      {
        id: 'g1',
        name: 'Maja',
        isHost: true,
        online: true,
        points: 10,
        matchesWon: 0,
        roundsWon: 0,
        guessesCorrect: 0,
        flavorId: 'ljuti-feferon',
        teamId: null,
        lastPersonaId: null,
      },
      {
        id: 'g2',
        name: 'Luka',
        isHost: false,
        online: true,
        points: 10,
        matchesWon: 0,
        roundsWon: 0,
        guessesCorrect: 0,
        flavorId: 'hladni-spricer',
        teamId: null,
        lastPersonaId: null,
      },
    ],
    debateConfig: { ...DEFAULT_DEBATE_CONFIG },
    debate: {
      matchNumber: 1,
      totalMatches: 3,
      round: 2,
      totalRounds: 3,
      phase,
      phaseEndsAt: endsAt,
      personaMode: 'secret',
      personasRevealed: false,
      topicName: 'Svakodnevica',
      promptId: 'pr-sva-1',
      statement: 'Kava bez mlijeka je jedina prava kava.',
      sideA: {
        guestId: 'g1',
        stance: 'ZA tvrdnju',
        personaId: null,
        forcedWord: null,
        roundsWon: 1,
      },
      sideB: {
        guestId: 'g2',
        stance: 'PROTIV tvrdnje',
        personaId: null,
        forcedWord: null,
        roundsWon: 0,
      },
      leadSide: 'b',
      activeSpeakerSide,
      twist:
        phase === 'twist_reveal'
          ? {
              id: 'tw1',
              title: 'Obrnute uloge',
              rule: 'Brani suprotnu stranu.',
            }
          : null,
      voteCount: 0,
      eligibleVoterCount: 2,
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
      myVote: null,
      myGuessA: null,
      myGuessB: null,
      myDebater: null,
    },
    quizConfig: { ...DEFAULT_QUIZ_CONFIG },
    quiz: null,
    notice: null,
    seenBySource: null,
  }
}

describe('renderDebateStage center circular timer', () => {
  it('renders the circular countdown ring above VS during prep, voting, and persona_guess without the top-right pill', () => {
    const now = 1_000_000
    for (const phase of ['prep', 'voting', 'persona_guess'] as const) {
      const html = renderDebateStage(makeDebateRoom(phase, now + 12_000), now)
      expect(html).toContain('class="d1-vs has-timer"')
      expect(html).toContain('class="d1-center-timer"')
      expect(html).toContain('id="tv-ring-arc"')
      expect(html).toContain('id="tv-timer" class="d1-center-timer-num ">12s')
      expect(html).not.toContain('timer-pill-tv')
    }
  })

  it('keeps speaker ring on active debater during arguing and hides center timer during match_intro', () => {
    const now = 1_000_000
    const arguingHtml = renderDebateStage(
      makeDebateRoom('arguing', now + 35_000, 'b'),
      now,
    )
    expect(arguingHtml).not.toContain('d1-center-timer')
    expect(arguingHtml).toContain('id="tv-ring-arc"')
    expect(arguingHtml).toContain('d1-timer-chip')

    const introHtml = renderDebateStage(
      makeDebateRoom('match_intro', null),
      now,
    )
    expect(introHtml).not.toContain('d1-center-timer')
    expect(introHtml).not.toContain('id="tv-timer"')
  })

  it('marks the center ring and number urgent at <= 5s and renders ring on twist_reveal', () => {
    const now = 1_000_000
    const urgentHtml = renderDebateStage(
      makeDebateRoom('prep', now + 4_000),
      now,
    )
    expect(urgentHtml).toContain('d1-ring-arc is-urgent')
    expect(urgentHtml).toContain('d1-center-timer-num is-urgent')

    const twistHtml = renderDebateStage(
      makeDebateRoom('twist_reveal', now + 6_000),
      now,
    )
    expect(twistHtml).toContain('twist-slam')
    expect(twistHtml).toContain('d1-center-timer')
    expect(twistHtml).not.toContain('timer-pill-tv')
  })
})
