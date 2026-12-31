// ============================================================
// Kviz na Eks Tactical Mode view helpers — headlines, banners & stake notices
// ============================================================

import type { QuizRoomHost } from './quiz-core'
import type { PublicCommitNotice, PublicQuizBanner, QuizRevealHeadline, QuizRoundState, QuizSessionState, QuizSubmission, } from './types'

type ConsiderHeadline = (cand: QuizRevealHeadline, weight: number) => void

function considerBluffHeadlines(
  room: QuizRoomHost,
  round: QuizRoundState,
  consider: ConsiderHeadline,
): void {
  for (const b of round.bluffOutcomes ?? []) {
    const p = room.players.find((x) => x.id === b.blufferId)
    if (p === undefined || !b.succeeded) continue
    if (!b.blufferCorrect) {
      consider(
        {
          kind: 'bluff',
          guestId: p.id,
          delta: b.blufferDelta,
          textHr: `BLEF PROŠAO! ${p.name} uzima +${b.blufferDelta}`,
          textEn: `BLUFF LANDED! ${p.name} takes +${b.blufferDelta}`,
        },
        b.blufferDelta + 40,
      )
    } else {
      consider(
        {
          kind: 'bluff',
          guestId: p.id,
          delta: b.blufferDelta,
          textHr: `ZAMKA! ${p.name} uzeo +${b.blufferDelta} skeptičarima`,
          textEn: `TRAP! ${p.name} took +${b.blufferDelta} from callers`,
        },
        b.blufferDelta + 35,
      )
    }
  }
}

function considerChaosHeadlines(
  room: QuizRoomHost,
  round: QuizRoundState,
  consider: ConsiderHeadline,
): void {
  for (const roll of round.chaosRolls ?? []) {
    const p = room.players.find((x) => x.id === roll.guestId)
    if (p === undefined || (roll.multiplier !== 3 && roll.multiplier !== 0)) {
      continue
    }
    const delta = roll.basePoints * (roll.multiplier - 1)
    consider(
      {
        kind: 'chaos',
        guestId: p.id,
        delta,
        textHr:
          roll.multiplier === 3
            ? `KAOS KOTAČ x3! ${p.name} razvaljuje`
            : `KAOS KOTAČ x0! ${p.name} ostao bez baze`,
        textEn:
          roll.multiplier === 3
            ? `CHAOS WHEEL x3! ${p.name} hits big`
            : `CHAOS WHEEL x0! ${p.name} wiped out`,
      },
      Math.abs(delta) + 30,
    )
  }
}

function considerStealHeadlines(
  room: QuizRoomHost,
  round: QuizRoundState,
  consider: ConsiderHeadline,
): void {
  for (const s of round.stealOutcomes) {
    if (!s.succeeded || s.amount <= 0) continue
    const stealer = room.players.find((x) => x.id === s.stealerId)
    const target = room.players.find((x) => x.id === s.targetId)
    if (stealer === undefined || target === undefined) continue
    consider(
      {
        kind: 'steal',
        guestId: stealer.id,
        delta: s.amount,
        textHr: `KRAĐA! ${stealer.name} uzima ${s.amount} od ${target.name}`,
        textEn: `STEAL! ${stealer.name} takes ${s.amount} from ${target.name}`,
      },
      s.amount + 25,
    )
  }
}

function considerWagerOrDuploHeadline(
  playerId: string,
  playerName: string,
  sub: QuizSubmission,
  consider: ConsiderHeadline,
): void {
  if (sub.commit === 'wager' && (sub.wagerAmount ?? 0) > 0) {
    const amt = sub.wagerAmount ?? 0
    const delta = sub.correct ? amt : -amt
    consider(
      {
        kind: 'wager',
        guestId: playerId,
        delta,
        textHr: sub.correct
          ? `FINALE! ${playerName} pogađa ulog (+${amt})`
          : `FINALE! ${playerName} gubi ulog (-${amt})`,
        textEn: sub.correct
          ? `FINAL WAGER! ${playerName} cashes +${amt}`
          : `FINAL WAGER! ${playerName} drops -${amt}`,
      },
      amt + 45,
    )
  } else if (sub.commit === 'duplo' && (sub.duploStake ?? 0) > 0) {
    const stake = sub.duploStake ?? 0
    const delta = sub.correct ? stake : -stake
    consider(
      {
        kind: 'duplo',
        guestId: playerId,
        delta,
        textHr: sub.correct
          ? `DUPLO POGOĐENO! ${playerName} nosi +${sub.pointsDelta}`
          : `DUPLO PALO! ${playerName} gubi -${stake}`,
        textEn: sub.correct
          ? `DOUBLE HIT! ${playerName} scores +${sub.pointsDelta}`
          : `DOUBLE BUST! ${playerName} loses -${stake}`,
      },
      stake + 15,
    )
  }
}

function considerAbilityTagHeadline(
  playerId: string,
  playerName: string,
  sub: QuizSubmission,
  consider: ConsiderHeadline,
): void {
  const tag = sub.abilityTag
  if (tag !== 'SKEPTIK' && tag !== 'HYPE' && tag !== 'ALARM') return
  const ab = sub.abilityBonus ?? 0
  const kind =
    tag === 'SKEPTIK' ? 'skeptik' : tag === 'HYPE' ? 'hype' : 'spavalica'
  const enTag = tag === 'SKEPTIK' ? 'SKEPTIC' : tag
  consider(
    {
      kind,
      guestId: playerId,
      delta: ab,
      textHr: `${tag}! ${playerName} nosi +${ab}`,
      textEn: `${enTag}! ${playerName} grabs +${ab}`,
    },
    Math.abs(ab) + 20,
  )
}

/** Step 6: Floor all players at 0 and select the single biggest reveal headline. */
export function floorScoresAndPickHeadline(
  room: QuizRoomHost,
  round: QuizRoundState,
): void {
  for (const p of room.players) {
    if (p.points < 0) p.points = 0
  }
  if (!room.quizConfig.tacticalMode) {
    round.revealHeadline = null
    return
  }

  let best: QuizRevealHeadline | null = null
  let bestScore = 0
  const consider: ConsiderHeadline = (cand, weight) => {
    if (weight > bestScore) {
      bestScore = weight
      best = cand
    }
  }
  considerBluffHeadlines(room, round, consider)
  considerChaosHeadlines(room, round, consider)
  considerStealHeadlines(room, round, consider)
  for (const p of room.players) {
    const sub = round.submissions[p.id]
    if (sub === undefined) continue
    considerWagerOrDuploHeadline(p.id, p.name, sub, consider)
    considerAbilityTagHeadline(p.id, p.name, sub, consider)
  }
  round.revealHeadline = best
}

export function buildStakeNotices(
  room: QuizRoomHost,
  round: QuizRoundState,
): PublicCommitNotice[] {
  const notices: PublicCommitNotice[] = []
  for (const p of room.players) {
    const sub = round.submissions[p.id]
    if (sub === undefined) continue
    if (sub.commit === 'duplo') {
      notices.push({ guestId: p.id, commit: 'duplo' })
    } else if (sub.commit === 'moc') {
      notices.push({ guestId: p.id, commit: 'moc' })
    } else if (round.phase === 'final_wager' && sub.stakeCommitted === true) {
      notices.push({ guestId: p.id, commit: 'wager' })
    }
  }
  return notices
}

function activeAnsweringBanner(
  room: QuizRoomHost,
  round: QuizRoundState,
  now: number,
): PublicQuizBanner | null {
  const liveBluffs = (round.bluffs ?? []).filter((b) => now < b.endsAt)
  const activeBluff = liveBluffs[liveBluffs.length - 1]
  if (activeBluff !== undefined) {
    const name =
      room.players.find((p) => p.id === activeBluff.blufferId)?.name ?? 'Blefer'
    return {
      kind: 'bluff',
      textHr: `${name.toUpperCase()} TVRDI DA ZNA. LAŽE?`,
      textEn: `${name.toUpperCase()} CLAIMS THEY KNOW. BLUFF?`,
      endsAt: activeBluff.endsAt,
    }
  }
  if (round.spavalicaAlarmAt != null) {
    return {
      kind: 'alarm',
      textHr: 'BUĐENJE! SPAVALICA U ZADNJOJ ŠANSI',
      textEn: 'WAKE UP! SLEEPYHEAD ON THE CLOCK',
      endsAt: round.spavalicaAlarmEndsAt ?? round.phaseEndsAt,
    }
  }
  const anyCopying = room.players.some(
    (p) =>
      p.flavorId === 'slatki-muljator' &&
      round.submissions[p.id]?.commit === 'moc',
  )
  if (anyCopying) {
    return {
      kind: 'copy',
      textHr: 'NETKO PREPISUJE...',
      textEn: 'SOMEONE IS COPYING...',
      endsAt: null,
    }
  }
  return null
}

export function buildActiveTvBanner(
  room: QuizRoomHost,
  round: QuizRoundState,
  now: number,
): PublicQuizBanner | null {
  if (!room.quizConfig.tacticalMode) return null
  if (round.phase === 'answering') {
    const live = activeAnsweringBanner(room, round, now)
    if (live !== null) return live
  }
  if (
    round.phase === 'stake_select' &&
    round.totalQuestions >= 4 &&
    round.questionIndex === round.totalQuestions - 2
  ) {
    return {
      kind: 'penultimate',
      textHr: 'ZADNJA PRILIKA ZA DUPLO I MOĆI',
      textEn: 'LAST CHANCE FOR DUPLO AND POWERS',
      endsAt: round.phaseEndsAt,
    }
  }
  if (round.isFinalQuestion === true && round.phase !== 'reveal') {
    return {
      kind: 'final',
      textHr: 'FINALNO PITANJE · TAJNI ULOG',
      textEn: 'FINAL QUESTION · SECRET WAGER',
      endsAt: round.phase === 'final_wager' ? round.phaseEndsAt : null,
    }
  }
  return null
}

export function buildFinalRevealOrder(
  room: QuizRoomHost,
  session: QuizSessionState,
): string[] {
  const pre = session.preFinalPoints ?? {}
  return [...room.players]
    .sort((a, b) => (pre[a.id] ?? 0) - (pre[b.id] ?? 0))
    .map((p) => p.id)
}
