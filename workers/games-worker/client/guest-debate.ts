// ============================================================
// Phone Debate controller — Host setup, Secret Persona card, Shop, Reactions, Vote
// ============================================================

import { escapeHtml } from '../../party-shared/client/dom'
import { inkOf } from '../../party-shared/client/guest-light'
import { DEBATE_CONTENT_HR } from '../games/debate/content-hr'
import { PERSONA_BY_ID } from '../games/debate/personas'
import type { DebateConfig, DebatePersonaId, PublicDebateView, } from '../games/debate/types'
import { DEBATE_SHOP_COSTS } from '../games/debate/types'
import { COPY_HR } from '../src/i18n-hr'
import type { PublicRoomState } from '../src/protocol'
import { formatRemaining } from './tv-debate'

function playerName(room: PublicRoomState, guestId: string): string {
  return room.players.find((p) => p.id === guestId)?.name ?? 'Igrač'
}

function segButtons(
  field: string,
  options: readonly { value: string | number; label: string }[],
  active: string | number,
): string {
  return `<div class="seg-row">${options
    .map(
      (opt) => `
      <button type="button"
              class="seg-btn ${String(opt.value) === String(active) ? 'is-active' : ''}"
              data-cfg="${escapeHtml(field)}"
              data-val="${escapeHtml(String(opt.value))}">
        ${escapeHtml(opt.label)}
      </button>`,
    )
    .join('')}</div>`
}

export function renderHostSetup(room: PublicRoomState): string {
  const cfg: DebateConfig = room.debateConfig
  const canStart = room.players.length >= 2
  const allSelected = cfg.selectedTopicIds.length === 0

  const topicsHtml = DEBATE_CONTENT_HR.topics
    .map((t) => {
      const on = allSelected || cfg.selectedTopicIds.indexOf(t.id) !== -1
      return `<button type="button" class="topic-chip ${on ? 'is-on' : ''}" data-topic="${escapeHtml(t.id)}">${escapeHtml(t.name)}</button>`
    })
    .join('')

  const customItems = cfg.customPrompts
    .map(
      (p) => `
      <li class="custom-item">
        <span>${escapeHtml(p.statement)}</span>
        <button type="button" class="custom-del" data-del-prompt="${escapeHtml(p.id)}">Ukloni</button>
      </li>`,
    )
    .join('')

  return `
    <section class="card">
      <div class="kicker">${escapeHtml(COPY_HR.youAreHost)}</div>
      <h2 class="card-title">${escapeHtml(COPY_HR.debate.setupTitle)}</h2>

      <div class="cfg-row">
        <div class="cfg-label"><span>${escapeHtml(COPY_HR.debate.speechSecLabel)}</span><strong>${cfg.speechSec}s</strong></div>
        ${segButtons(
          'speechSec',
          [
            { value: 30, label: '30s' },
            { value: 45, label: '45s' },
            { value: 60, label: '60s' },
            { value: 90, label: '90s' },
          ],
          cfg.speechSec,
        )}
      </div>

      <div class="cfg-row">
        <div class="cfg-label"><span>${escapeHtml(COPY_HR.debate.rebuttalSecLabel)}</span><strong>${cfg.rebuttalSec}s</strong></div>
        ${segButtons(
          'rebuttalSec',
          [
            { value: 15, label: '15s' },
            { value: 20, label: '20s' },
            { value: 30, label: '30s' },
            { value: 45, label: '45s' },
          ],
          cfg.rebuttalSec,
        )}
      </div>

      <div class="cfg-row">
        <div class="cfg-label"><span>${escapeHtml(COPY_HR.debate.roundsLabel)}</span></div>
        ${segButtons(
          'roundsPerMatch',
          [
            { value: 1, label: '1 runda' },
            { value: 3, label: '3 runde' },
            { value: 5, label: '5 rundi' },
          ],
          cfg.roundsPerMatch,
        )}
      </div>

      <div class="cfg-row">
        <div class="cfg-label"><span>${escapeHtml(COPY_HR.debate.matchesLabel)}</span></div>
        ${segButtons(
          'matchesCount',
          [
            { value: 1, label: '1' },
            { value: 2, label: '2' },
            { value: 3, label: '3' },
            { value: 5, label: '5' },
          ],
          cfg.matchesCount,
        )}
      </div>

      <div class="cfg-row">
        <div class="cfg-label"><span>${escapeHtml(COPY_HR.debate.personaModeLabel)}</span></div>
        ${segButtons(
          'personaMode',
          [
            { value: 'secret', label: COPY_HR.debate.personaSecret },
            { value: 'public', label: COPY_HR.debate.personaPublic },
          ],
          cfg.personaMode,
        )}
      </div>

      <div class="cfg-row">
        <div class="cfg-label"><span>${escapeHtml(COPY_HR.debate.rotationLabel)}</span></div>
        ${segButtons(
          'rotationMode',
          [
            { value: 'fresh', label: COPY_HR.debate.rotationFresh },
            {
              value: 'winner_stays',
              label: COPY_HR.debate.rotationWinnerStays,
            },
          ],
          cfg.rotationMode,
        )}
      </div>

      <div class="toggle-row">
        <span>${escapeHtml(COPY_HR.debate.twistToggle)}</span>
        <button type="button" class="toggle-pill ${cfg.twistRound ? 'is-on' : ''}" data-toggle="twistRound">
          ${cfg.twistRound ? 'UKLJ.' : 'ISKLJ.'}
        </button>
      </div>

      <div class="toggle-row">
        <span>${escapeHtml(COPY_HR.debate.guessToggle)}</span>
        <button type="button" class="toggle-pill ${cfg.guessBonus ? 'is-on' : ''}" data-toggle="guessBonus">
          ${cfg.guessBonus ? 'UKLJ.' : 'ISKLJ.'}
        </button>
      </div>

      <details class="fold" data-fold="debate-topics" style="margin-top:0.85rem">
        <summary>${escapeHtml(COPY_HR.debate.topicsLabel)}: ${allSelected ? COPY_HR.debate.allTopics : `${cfg.selectedTopicIds.length} odabrano`}</summary>
        <div style="margin-top:0.6rem">
          <button type="button" class="topic-chip ${allSelected ? 'is-on' : ''}" data-topic="ALL">${escapeHtml(COPY_HR.debate.allTopics)}</button>
          <div class="topic-chips">${topicsHtml}</div>
        </div>
      </details>

      <details class="fold" data-fold="debate-custom" style="margin-top:0.85rem">
        <summary>${escapeHtml(COPY_HR.debate.customPromptTitle)} (${cfg.customPrompts.length})</summary>
        <div style="margin-top:0.6rem">
          <input id="custom-statement" type="text" maxlength="180" placeholder="${escapeHtml(COPY_HR.debate.customPromptPlaceholder)}" />
          <input id="custom-stance-a" type="text" maxlength="60" style="margin-top:0.45rem" placeholder="${escapeHtml(COPY_HR.debate.stanceAPlaceholder)}" />
          <input id="custom-stance-b" type="text" maxlength="60" style="margin-top:0.45rem" placeholder="${escapeHtml(COPY_HR.debate.stanceBPlaceholder)}" />
          <button type="button" class="secondary" data-act="add-custom">${escapeHtml(COPY_HR.debate.addCustomPrompt)}</button>
          ${customItems !== '' ? `<ul class="custom-list">${customItems}</ul>` : ''}
        </div>
      </details>

      <button type="button" class="primary" data-act="start-game" ${canStart ? '' : 'disabled'}>
        ${escapeHtml(COPY_HR.debate.startGame)}
      </button>
      ${!canStart ? `<p class="status">${escapeHtml(COPY_HR.needPlayers(2))}</p>` : ''}
    </section>`
}

function renderDebaterPrivateCard(
  debate: PublicDebateView,
  nowMs: number,
): string {
  const mine = debate.myDebater
  if (mine === null) return ''
  const persona = PERSONA_BY_ID[mine.personaId]
  const isMyTurn = debate.activeSpeakerSide === mine.side
  const timer = formatRemaining(debate.phaseEndsAt, nowMs)

  const hintsHtml = mine.hints
    .map((h) => `<li class="hint-item">${escapeHtml(h)}</li>`)
    .join('')

  return `
    <section class="card persona-card">
      <div class="phase-head">
        ${debate.personaMode === 'secret' ? `<span class="secret-lock">${escapeHtml(COPY_HR.debate.secretNote)}</span>` : `<span class="kicker">${escapeHtml(COPY_HR.debate.yourPersona)}</span>`}
        ${timer !== '' ? `<span id="guest-timer" class="timer-pill">${escapeHtml(timer)}</span>` : ''}
      </div>
      <div class="persona-hero">
        <img src="${escapeHtml(persona.image)}" alt="${escapeHtml(persona.name)}" />
        <div>
          <div class="persona-name">${escapeHtml(persona.name)}</div>
          <div class="persona-tagline">${escapeHtml(persona.tagline)}</div>
        </div>
      </div>
      <ul class="persona-tips">
        <li>${escapeHtml(persona.speechTips[0])}</li>
        <li>${escapeHtml(persona.speechTips[1])}</li>
      </ul>
      <div class="stance-box">
        <span class="kicker">${escapeHtml(COPY_HR.debate.yourStance)}</span>
        <strong>${escapeHtml(mine.stance)}</strong>
      </div>
      ${
        mine.forcedWord !== null
          ? `<div class="forced-box">${escapeHtml(COPY_HR.debate.forcedWordBanner)} &ldquo;${escapeHtml(mine.forcedWord)}&rdquo;</div>`
          : ''
      }
      ${
        debate.twist !== null
          ? `<div class="forced-box">${escapeHtml(debate.twist.title)}: ${escapeHtml(debate.twist.rule)}</div>`
          : ''
      }
      ${
        isMyTurn
          ? `<button type="button" class="primary" data-debate="finish_turn">${escapeHtml(COPY_HR.debate.doneSpeaking)}</button>`
          : ''
      }
    </section>

    <section class="card">
      <div class="kicker">${escapeHtml(COPY_HR.debate.hintsTitle)} (${mine.hints.length}/${mine.totalHintsAvailable})</div>
      <ul class="hint-list">${hintsHtml}</ul>
      <button type="button" class="shop-btn" data-debate="buy_hint" ${mine.canBuyHint ? '' : 'disabled'}>
        ${escapeHtml(COPY_HR.debate.buyHint(DEBATE_SHOP_COSTS.extraHint))}
      </button>
      <button type="button" class="shop-btn" data-debate="force_word" ${mine.canForceWord ? '' : 'disabled'}>
        ${escapeHtml(COPY_HR.debate.forceWord(DEBATE_SHOP_COSTS.forceWord))}
      </button>
      <button type="button" class="shop-btn" data-debate="swap_persona" ${mine.canSwapPersona ? '' : 'disabled'}>
        ${escapeHtml(COPY_HR.debate.swapPersona(DEBATE_SHOP_COSTS.swapPersona))}
      </button>
    </section>`
}

function renderAudienceView(
  room: PublicRoomState,
  debate: PublicDebateView,
  nowMs: number,
): string {
  const nameA = playerName(room, debate.sideA.guestId)
  const nameB = playerName(room, debate.sideB.guestId)
  const timer = formatRemaining(debate.phaseEndsAt, nowMs)

  if (debate.phase === 'arguing' || debate.phase === 'rebuttal') {
    const activeName = debate.activeSpeakerSide === 'a' ? nameA : nameB
    return `
      <section class="card">
        <div class="phase-head">
          <span class="kicker">${escapeHtml(debate.phase === 'rebuttal' ? COPY_HR.debate.rebuttalBadge : COPY_HR.debate.arguingBadge)}</span>
          ${timer !== '' ? `<span id="guest-timer" class="timer-pill">${escapeHtml(timer)}</span>` : ''}
        </div>
        <h2 class="card-title">${escapeHtml(activeName)} govori</h2>
        <p style="color:var(--ink-2);margin-bottom:0.9rem">&ldquo;${escapeHtml(debate.statement)}&rdquo;</p>
        <div class="kicker">${escapeHtml(COPY_HR.debate.reactTitle)}</div>
        <div class="react-row">
          <button type="button" class="react-btn" data-react="applause">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 7.2H22l-6.2 4.5 2.4 7.3L12 16.5 5.8 21l2.4-7.3L2 9.2h7.6z"/></svg>
            ${escapeHtml(COPY_HR.debate.reactApplause)}
          </button>
          <button type="button" class="react-btn" data-react="fire">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c2 3.5 5 6 5 10.5a5 5 0 0 1-10 0c0-2 .9-3.9 2.2-5.4.2 1.6 1 2.4 2.1 2.4C10.5 7.2 11 4.4 12 2z"/></svg>
            ${escapeHtml(COPY_HR.debate.reactFire)}
          </button>
          <button type="button" class="react-btn" data-react="nonsense">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>
            ${escapeHtml(COPY_HR.debate.reactNonsense)}
          </button>
        </div>
      </section>`
  }

  if (debate.phase === 'voting') {
    return `
      <section class="card">
        <div class="phase-head">
          <span class="kicker">${escapeHtml(COPY_HR.debate.votingTitle)}</span>
          ${timer !== '' ? `<span id="guest-timer" class="timer-pill">${escapeHtml(timer)}</span>` : ''}
        </div>
        <button type="button" class="vote-btn side-a ${debate.myVote === 'a' ? 'is-picked' : ''}" data-vote="a">
          <span style="color:${inkOf(debate.sideA.guestId)}">${escapeHtml(COPY_HR.debate.voteFor(nameA))}</span>
          <span class="vote-sub">${escapeHtml(debate.sideA.stance)}</span>
        </button>
        <button type="button" class="vote-btn side-b ${debate.myVote === 'b' ? 'is-picked' : ''}" data-vote="b">
          <span style="color:${inkOf(debate.sideB.guestId)}">${escapeHtml(COPY_HR.debate.voteFor(nameB))}</span>
          <span class="vote-sub">${escapeHtml(debate.sideB.stance)}</span>
        </button>
        ${debate.myVote !== null ? `<p class="status" style="color:var(--ok)">${escapeHtml(COPY_HR.debate.votedConfirm)}</p>` : ''}
      </section>`
  }

  if (debate.phase === 'persona_guess') {
    const gridFor = (
      side: 'a' | 'b',
      choices: readonly DebatePersonaId[],
      picked: DebatePersonaId | null,
    ): string =>
      `<div class="guess-grid">${choices
        .map((id) => {
          const p = PERSONA_BY_ID[id]
          return `
            <button type="button" class="guess-card ${picked === id ? 'is-picked' : ''}" data-guess-side="${side}" data-guess-id="${escapeHtml(id)}">
              <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" />
              <span>${escapeHtml(p.name)}</span>
            </button>`
        })
        .join('')}</div>`

    return `
      <section class="card">
        <div class="phase-head">
          <span class="kicker">${escapeHtml(COPY_HR.debate.guessTitle)}</span>
          ${timer !== '' ? `<span id="guest-timer" class="timer-pill">${escapeHtml(timer)}</span>` : ''}
        </div>
        <h3 style="margin-bottom:0.5rem;color:${inkOf(debate.sideA.guestId)}">${escapeHtml(COPY_HR.debate.guessPrompt(nameA))}</h3>
        ${gridFor('a', debate.guessChoicesA, debate.myGuessA)}
        <h3 style="margin:0.9rem 0 0.5rem;color:${inkOf(debate.sideB.guestId)}">${escapeHtml(COPY_HR.debate.guessPrompt(nameB))}</h3>
        ${gridFor('b', debate.guessChoicesB, debate.myGuessB)}
        ${debate.myGuessA !== null && debate.myGuessB !== null ? `<p class="status" style="color:var(--ok)">${escapeHtml(COPY_HR.debate.guessesLocked)}</p>` : ''}
      </section>`
  }

  return `
    <section class="card">
      <div class="kicker">${escapeHtml(COPY_HR.debate.matchLabel(debate.matchNumber, debate.totalMatches))} · ${escapeHtml(COPY_HR.debate.roundLabel(debate.round, debate.totalRounds))}</div>
      <h2 class="card-title">${escapeHtml(nameA)} vs ${escapeHtml(nameB)}</h2>
      <p style="color:var(--ink-2)">&ldquo;${escapeHtml(debate.statement)}&rdquo;</p>
    </section>`
}

function renderHostControls(
  room: PublicRoomState,
  debate: PublicDebateView,
): string {
  const nameA = playerName(room, debate.sideA.guestId)
  const nameB = playerName(room, debate.sideB.guestId)
  let buttons = ''

  if (debate.phase === 'match_intro') {
    buttons = `<button type="button" class="primary" data-debate="start_round">${escapeHtml(COPY_HR.debate.startRound)}</button>`
  } else if (debate.phase === 'prep' || debate.phase === 'twist_reveal') {
    buttons = `<button type="button" class="primary" data-debate="skip_prep">${escapeHtml(COPY_HR.debate.skipPrep)}</button>`
  } else if (debate.phase === 'arguing' || debate.phase === 'rebuttal') {
    buttons = `<button type="button" class="secondary" data-debate="finish_turn">${escapeHtml(COPY_HR.debate.doneSpeaking)}</button>`
  } else if (debate.phase === 'voting') {
    if (debate.eligibleVoterCount === 0) {
      buttons = `
        <p style="font-size:0.88rem;color:var(--ink-2);margin-bottom:0.5rem">${escapeHtml(COPY_HR.debate.hostOverrideWinner)}</p>
        <button type="button" class="secondary" data-override="a">${escapeHtml(nameA)} (+3)</button>
        <button type="button" class="secondary" data-override="b">${escapeHtml(nameB)} (+3)</button>
        <button type="button" class="secondary" data-override="tie">Izjednačeno (+1)</button>`
    } else {
      buttons = `<button type="button" class="primary" data-debate="close_vote">${escapeHtml(COPY_HR.debate.closeVote)} (${debate.voteCount}/${debate.eligibleVoterCount})</button>`
    }
  } else if (debate.phase === 'round_result') {
    buttons = `<button type="button" class="primary" data-debate="next_step">${escapeHtml(debate.round < debate.totalRounds ? COPY_HR.debate.nextRound : COPY_HR.debate.revealTitle)}</button>`
  } else if (debate.phase === 'persona_guess') {
    buttons = `<button type="button" class="primary" data-debate="close_guess">${escapeHtml(COPY_HR.debate.revealTitle)} (${debate.guessCount}/${debate.eligibleVoterCount})</button>`
  } else if (debate.phase === 'match_result') {
    const more = debate.matchNumber < debate.totalMatches
    buttons = `
      <button type="button" class="primary" data-debate="next_step">${escapeHtml(more ? COPY_HR.debate.nextMatch : COPY_HR.debate.finishGame)}</button>
      ${more ? `<button type="button" class="secondary" data-debate="finish_game">${escapeHtml(COPY_HR.debate.finishGame)}</button>` : ''}`
  }

  if (buttons === '') return ''
  return `
    <section class="card">
      <div class="kicker">${escapeHtml(COPY_HR.hostBadge)}</div>
      ${buttons}
    </section>`
}

export function renderDebatePhone(
  room: PublicRoomState,
  isHost: boolean,
  nowMs: number,
): string {
  const debate = room.debate
  if (debate === null) return ''
  const mainCard =
    debate.myDebater !== null
      ? renderDebaterPrivateCard(debate, nowMs)
      : renderAudienceView(room, debate, nowMs)
  const hostCard = isHost ? renderHostControls(room, debate) : ''
  return `${mainCard}${hostCard}`
}

export function renderScoreboardPhone(
  room: PublicRoomState,
  isHost: boolean,
): string {
  const ranked = [...room.players].sort((a, b) => b.points - a.points)
  const rows = ranked
    .map(
      (p, i) => `
      <div class="player-row">
        <span><strong>#${i + 1}</strong> <span style="color:${inkOf(p.id)};font-weight:700">${escapeHtml(p.name)}</span></span>
        <strong style="color:var(--gold)">${escapeHtml(COPY_HR.pointsShort(p.points))}</strong>
      </div>`,
    )
    .join('')
  return `
    <section class="card">
      <div class="kicker">${escapeHtml(COPY_HR.debate.scoreboardTitle)}</div>
      ${rows}
      ${isHost ? `<button type="button" class="primary" data-act="play-again">${escapeHtml(COPY_HR.playAgain)}</button>` : ''}
    </section>`
}
