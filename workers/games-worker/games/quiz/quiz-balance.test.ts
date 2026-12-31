// ============================================================
// Kviz na Eks Tactical Mode Monte Carlo Balance Gate (12 characters)
// ============================================================

import { describe, expect, it } from 'vitest'
import { createGameRoomState, handleQuizAction, joinPlayer, setRoomPlayerFlavor, startRoomGame, tickRoomTimer, updateQuizConfig, } from '../../src/room-core'
import { QUIZ_DECK_HR } from './content-hr'
import { ALL_FLAVOR_IDS, isActiveMocFlavor } from './flavors'
import type { QuizChoiceQuestion, QuizFlavorId } from './types'

function seededRng(initial = 20261231): () => number {
  let seed = initial >>> 0
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function makeSimRoom(flavors: readonly QuizFlavorId[]) {
  const room = createGameRoomState(
    'BALN2345',
    'HOSTTOKEN12345678901',
    'TVTOKEN1234567890123',
    'quiz',
    1000,
  )
  for (let i = 0; i < flavors.length; i += 1) {
    const res = joinPlayer(room, `bal-secret-${i + 1}-0000000`, `P${i + 1}`)
    if (!res.ok) throw new Error('join failed')
    setRoomPlayerFlavor(room, res.player.id, flavors[i]!)
  }
  updateQuizConfig(
    room,
    { kind: 'tv' },
    {
      questionCount: 10,
      answerSec: 30,
      tacticalMode: true,
    },
  )
  return { room, online: new Set(room.players.map((p) => p.id)) }
}

function runStakePhase(
  room: ReturnType<typeof makeSimRoom>['room'],
  online: ReadonlySet<string>,
  qIdx: number,
  difficulty: number,
  topicComforts: readonly number[],
  clock: number,
  rng: () => number,
): void {
  const round = room.quiz!.round!
  if (round.phase === 'stake_select') {
    const leftQ = 9 - qIdx
    for (let i = 0; i < 5; i += 1) {
      const p = room.players[i]!
      const duploLeft = room.quiz!.duploCharges![p.id] ?? 0
      const mocLeft = room.quiz!.mocCharges![p.id] ?? 0
      const comfort = topicComforts[i]!
      let choice: 'normal' | 'duplo' | 'moc' = 'normal'
      if (round.mocOpen && mocLeft > 0 && isActiveMocFlavor(p.flavorId)) {
        const wantsMoc =
          p.flavorId === 'trpki-skeptik'
            ? difficulty < 0.55 && comfort > 0.5
            : p.flavorId === 'pjenusavi-hype'
              ? difficulty > 0.55 && comfort > 0.55
              : p.flavorId === 'slatki-muljator'
                ? comfort < difficulty - 0.04
                : rng() < mocLeft / Math.max(1, leftQ)
        if (wantsMoc) choice = 'moc'
      }
      if (
        choice === 'normal' &&
        p.flavorId !== 'vatreni-takticar' &&
        duploLeft > 0 &&
        p.points > 0 &&
        comfort > 0.56 &&
        rng() < duploLeft / Math.max(1, leftQ) + 0.25
      ) {
        choice = 'duplo'
      }
      handleQuizAction(
        room,
        { kind: 'guest', guestId: p.id },
        { kind: 'commit_stake', choice },
        online,
        clock + 500 + i * 50,
        rng,
      )
    }
    return
  }
  if (round.phase !== 'final_wager') return
  const maxPts = Math.max(...room.players.map((p) => p.points))
  for (let i = 0; i < 5; i += 1) {
    const p = room.players[i]!
    const behind = maxPts - p.points
    let tier: 'zero' | 'half' | 'all' = 'half'
    if (behind > p.points * 0.55) tier = 'all'
    else if (behind === 0 && topicComforts[i]! < 0.58) tier = 'zero'
    handleQuizAction(
      room,
      { kind: 'guest', guestId: p.id },
      { kind: 'commit_wager', tier },
      online,
      clock + 500 + i * 50,
      rng,
    )
  }
}

describe('Monte Carlo Balance Gate — 12 Characters (5 equal-skill players)', () => {
  it('keeps every character win rate within 15%-25% across 2,400 randomized 10-question matches', () => {
    const rng = seededRng(20261231)
    const MATCHES = 2400
    const appears = {} as Record<QuizFlavorId, number>
    const wins = {} as Record<QuizFlavorId, number>
    for (const id of ALL_FLAVOR_IDS) {
      appears[id] = 0
      wins[id] = 0
    }
    const choicePool = QUIZ_DECK_HR.questions.filter(
      (q): q is QuizChoiceQuestion => q.kind === 'choice',
    )

    for (let m = 0; m < MATCHES; m += 1) {
      const deck = [...ALL_FLAVOR_IDS]
      for (let i = deck.length - 1; i > 0; i -= 1) {
        const j = Math.floor(rng() * (i + 1))
        const tmp = deck[i]!
        deck[i] = deck[j]!
        deck[j] = tmp
      }
      const picked = deck.slice(0, 5)
      const { room, online } = makeSimRoom(picked)
      for (const f of picked) appears[f] += 1

      let clock = 10_000
      startRoomGame(room, { kind: 'tv' }, online, rng, clock)

      for (let qIdx = 0; qIdx < 10; qIdx += 1) {
        const round = room.quiz!.round!
        const cq = choicePool[(m * 10 + qIdx) % choicePool.length]!
        round.question = cq
        const wrongIdx = (cq.correctIndex + 1) % cq.options.length
        const difficulty = 0.3 + rng() * 0.55
        const knows: boolean[] = []
        const topicComforts: number[] = []
        const confidence: number[] = []
        const speedFrac: number[] = []
        for (let i = 0; i < 5; i += 1) {
          const prob = Math.max(
            0.12,
            Math.min(0.92, difficulty + (rng() - 0.5) * 0.36),
          )
          topicComforts.push(prob)
          const k = rng() < prob
          knows.push(k)
          confidence.push(k ? 0.65 + rng() * 0.3 : 0.15 + rng() * 0.35)
          speedFrac.push(0.1 + rng() * 0.65)
        }

        clock += 4000
        tickRoomTimer(room, online, clock, rng)
        runStakePhase(room, online, qIdx, difficulty, topicComforts, clock, rng)
        clock += 2000

        const ansStart = room.quiz!.round!.phaseStartedAt
        const order = [0, 1, 2, 3, 4].sort(
          (a, b) => speedFrac[a]! - speedFrac[b]!,
        )
        for (const i of order) {
          const p = room.players[i]!
          const sub = room.quiz!.round!.submissions[p.id]
          if (sub?.sleeping === true) continue
          const t = ansStart + Math.round(speedFrac[i]! * 24_000)

          if (
            p.flavorId === 'vatreni-takticar' &&
            room.quiz!.round!.duploOpen &&
            (room.quiz!.duploCharges![p.id] ?? 0) > 0 &&
            confidence[i]! > 0.72 &&
            p.points > 0
          ) {
            handleQuizAction(
              room,
              { kind: 'guest', guestId: p.id },
              { kind: 'toggle_late_duplo' },
              online,
              t - 200,
              rng,
            )
          } else if (
            p.flavorId === 'papreni-osvetnik' &&
            (sub?.commit ?? 'normal') === 'normal' &&
            confidence[i]! > 0.58
          ) {
            const target = [...room.players]
              .filter(
                (o) =>
                  o.id !== p.id &&
                  (room.quiz!.round!.submissions[o.id]?.duploStake ?? 0) === 0,
              )
              .sort((a, b) => b.points - a.points)[0]
            if (target !== undefined) {
              handleQuizAction(
                room,
                { kind: 'guest', guestId: p.id },
                { kind: 'set_steal', targetId: target.id },
                online,
                t - 150,
                rng,
              )
            }
          } else if (
            (sub?.commit ?? 'normal') === 'normal' &&
            p.flavorId !== 'gorki-genijalac' &&
            !knows[i] &&
            p.points >= 25 &&
            rng() < 0.22
          ) {
            const hRes = handleQuizAction(
              room,
              { kind: 'guest', guestId: p.id },
              { kind: 'buy_hint1' },
              online,
              t - 100,
              rng,
            )
            if (hRes.ok && rng() < 0.5) knows[i] = true
          }

          if (
            p.flavorId === 'slatki-muljator' &&
            sub?.commit === 'moc' &&
            confidence[i]! < 0.55
          ) {
            const rivals = room.players.filter((o) => o.id !== p.id)
            const target = rivals[Math.floor(rng() * rivals.length)]!
            handleQuizAction(
              room,
              { kind: 'guest', guestId: p.id },
              { kind: 'copy_rival', targetId: target.id },
              online,
              t,
              rng,
            )
          } else {
            handleQuizAction(
              room,
              { kind: 'guest', guestId: p.id },
              {
                kind: 'submit_answer',
                choiceIndex: knows[i] ? cq.correctIndex : wrongIdx,
              },
              online,
              t,
              rng,
            )
            const newBluff = (room.quiz!.round!.bluffs ?? []).find(
              (b) => b.blufferId === p.id && b.claimedAt === t,
            )
            if (
              newBluff !== undefined &&
              room.quiz!.round!.phase === 'answering'
            ) {
              for (const rival of room.players) {
                if (
                  rival.id !== newBluff.blufferId &&
                  rival.points >= 20 &&
                  rng() < 0.42
                ) {
                  handleQuizAction(
                    room,
                    { kind: 'guest', guestId: rival.id },
                    { kind: 'call_bluff', blufferId: newBluff.blufferId },
                    online,
                    t + 1000,
                    rng,
                  )
                }
              }
            }
          }
        }

        if (room.quiz!.round!.phase === 'answering') {
          const alarmT =
            (room.quiz!.round!.spavalicaAlarmAt ?? ansStart + 25_000) + 1500
          for (let i = 0; i < 5; i += 1) {
            const p = room.players[i]!
            const sub = room.quiz!.round!.submissions[p.id]
            if (sub?.submittedAt === 0 && sub?.sleeping !== true) {
              handleQuizAction(
                room,
                { kind: 'guest', guestId: p.id },
                {
                  kind: 'submit_answer',
                  choiceIndex: knows[i] ? cq.correctIndex : wrongIdx,
                },
                online,
                alarmT,
                rng,
              )
            }
          }
        }

        if (room.quiz!.round!.phase === 'answering') {
          clock = (room.quiz!.round!.phaseEndsAt ?? ansStart + 31_000) + 100
          tickRoomTimer(room, online, clock, rng)
        } else {
          clock = ansStart + 31_000
        }
        handleQuizAction(
          room,
          { kind: 'tv' },
          { kind: 'next_question' },
          online,
          clock + 500,
          rng,
        )
        clock += 1000
      }

      const pre = room.quiz!.preFinalPoints ?? {}
      const top = [...room.players].sort(
        (a, b) =>
          b.points - a.points ||
          (pre[b.id] ?? 0) - (pre[a.id] ?? 0) ||
          b.roundsWon - a.roundsWon,
      )[0]!
      wins[top.flavorId] += 1
    }

    const report = ALL_FLAVOR_IDS.map((id) => {
      const rate = wins[id] / Math.max(1, appears[id])
      return `${id}: ${(rate * 100).toFixed(1)}% (${wins[id]}/${appears[id]})`
    })
    for (const id of ALL_FLAVOR_IDS) {
      const rate = wins[id] / Math.max(1, appears[id])
      expect(
        rate,
        `Character ${id} win rate ${(rate * 100).toFixed(1)}% out of [15%, 25%].\n${report.join('\n')}`,
      ).toBeGreaterThanOrEqual(0.15)
      expect(
        rate,
        `Character ${id} win rate ${(rate * 100).toFixed(1)}% out of [15%, 25%].\n${report.join('\n')}`,
      ).toBeLessThanOrEqual(0.25)
    }
  })
})
