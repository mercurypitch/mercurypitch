// ============================================================
// Phone Debate controller — Host setup, Secret/Audience Personas, Shop, Vote
// ============================================================

import { PARTY_PACK_TEXT_LIMITS } from '../../../src/lib/party-game-packs'
import { escapeHtml } from '../../party-shared/client/dom'
import { partyIconSvg } from '../../party-shared/client/icons'
import { debateContentForPack, localizedDebatePersona, } from '../games/debate/content-packs'
import type { DebateConfig, DebatePersonaId, PublicDebateView, } from '../games/debate/types'
import { DEBATE_SHOP_COSTS } from '../games/debate/types'
import { copyForLocale } from '../src/i18n'
import type { PublicRoomState } from '../src/protocol'
import { renderHostCollectionsFold } from './guest-collections'
import { renderOfficialPacksFold } from './guest-live-packs'
import { formatRemaining } from './tv-debate'

function playerName(room: PublicRoomState, guestId: string): string {
  return (
    room.players.find((p) => p.id === guestId)?.name ??
    (room.locale === 'en' ? 'Player' : 'Igrač')
  )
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

const GUEST_DEBATE_COPY = {
  hr: {
    remove: 'Ukloni',
    on: 'Uklj.',
    off: 'Isklj.',
    r1: '1 runda',
    r3: '3 runde',
    r5: '5 rundi',
    selected: 'odabrano',
    leadTip: (sec: number) =>
      `Ti otvaraš rundu. Prvi govoriš u svojoj personi (${sec}s).`,
    replicaTip: (sec: number) =>
      `Drugi govoriš. Imaš ${sec}s za kratki protunapad nakon protivnika.`,
    secretTip:
      'Ne pokazuj ekran nikome. Publika pogađa tvoju ulogu na kraju meča.',
    audienceTip:
      'Glasači vide tvoju personu na mobitelu i ocjenjuju glumu i argument.',
    extraHint: 'Dodatni hint',
    forceWord: 'Ubaci riječ protivniku',
    swapPersona: 'Zamijeni personu',
    speaking: (name: string) => `${name} govori`,
    tieBtn: 'Izjednačeno (+1)',
  },
  en: {
    remove: 'Remove',
    on: 'On',
    off: 'Off',
    r1: '1 round',
    r3: '3 rounds',
    r5: '5 rounds',
    selected: 'selected',
    leadTip: (sec: number) => `You open the round in character (${sec}s).`,
    replicaTip: (sec: number) => `You speak second with a ${sec}s rebuttal.`,
    secretTip:
      'Keep your screen hidden. The audience guesses your role at the end.',
    audienceTip:
      'Voters see your persona on their phones and judge both acting and argument.',
    extraHint: 'Extra hint',
    forceWord: 'Force a word on opponent',
    swapPersona: 'Swap persona',
    speaking: (name: string) => `${name} is speaking`,
    tieBtn: 'Tie (+1)',
  },
} as const

export function renderHostSetup(room: PublicRoomState): string {
  const copy = copyForLocale(room.locale)
  const c = GUEST_DEBATE_COPY[room.locale]
  const cfg: DebateConfig = room.debateConfig
  const canStart = room.players.length >= 2
  const allSelected = cfg.selectedTopicIds.length === 0
  const packTopics = debateContentForPack(room.contentPack).topics

  const topicsHtml = packTopics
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
        <button type="button" class="custom-del" data-del-prompt="${escapeHtml(p.id)}">${escapeHtml(c.remove)}</button>
      </li>`,
    )
    .join('')
  const guessRow =
    cfg.personaMode === 'secret'
      ? `<div class="toggle-row"><span>${escapeHtml(copy.debate.guessToggle)}</span><button type="button" class="toggle-pill ${cfg.guessBonus ? 'is-on' : ''}" data-toggle="guessBonus">${cfg.guessBonus ? c.on : c.off}</button></div>`
      : ''

  return `
    <section class="card">
      <h2 class="card-title">${escapeHtml(copy.debate.setupTitle)}</h2>

      <div class="cfg-row">
        <div class="cfg-label"><span>${escapeHtml(copy.debate.personaModeLabel)}</span></div>
        ${segButtons(
          'personaMode',
          [
            { value: 'secret', label: copy.debate.personaSecret },
            { value: 'audience', label: copy.debate.personaAudience },
            { value: 'public', label: copy.debate.personaPublic },
          ],
          cfg.personaMode,
        )}
      </div>

      <div class="cfg-row">
        <div class="cfg-label"><span>${escapeHtml(copy.debate.speechSecLabel)}</span></div>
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
        <div class="cfg-label"><span>${escapeHtml(copy.debate.rebuttalSecLabel)}</span></div>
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
        <div class="cfg-label"><span>${escapeHtml(copy.debate.roundsLabel)}</span></div>
        ${segButtons(
          'roundsPerMatch',
          [
            { value: 1, label: c.r1 },
            { value: 3, label: c.r3 },
            { value: 5, label: c.r5 },
          ],
          cfg.roundsPerMatch,
        )}
      </div>

      <button type="button" class="primary" data-act="start-game" ${canStart ? '' : 'disabled'}>
        ${escapeHtml(copy.debate.startGame)}
      </button>
      ${!canStart ? `<p class="status">${escapeHtml(copy.needPlayers(2))}</p>` : ''}

      <details class="fold" data-fold="debate-more" style="margin-top:0.9rem">
        <summary>${escapeHtml(copy.debate.moreSettings)}</summary>
        <div style="margin-top:0.75rem">
          <div class="cfg-row">
            <div class="cfg-label"><span>${escapeHtml(copy.debate.matchesLabel)}</span></div>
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
            <div class="cfg-label"><span>${escapeHtml(copy.debate.rotationLabel)}</span></div>
            ${segButtons(
              'rotationMode',
              [
                { value: 'fresh', label: copy.debate.rotationFresh },
                {
                  value: 'winner_stays',
                  label: copy.debate.rotationWinnerStays,
                },
              ],
              cfg.rotationMode,
            )}
          </div>

          <div class="toggle-row">
            <span>${escapeHtml(copy.debate.twistToggle)}</span>
            <button type="button" class="toggle-pill ${cfg.twistRound ? 'is-on' : ''}" data-toggle="twistRound">
              ${cfg.twistRound ? c.on : c.off}
            </button>
          </div>
          ${guessRow}
        </div>
      </details>

      <details class="fold" data-fold="debate-topics" style="margin-top:0.75rem">
        <summary>${escapeHtml(copy.debate.topicsLabel)}: ${allSelected ? copy.debate.allTopics : `${cfg.selectedTopicIds.length} ${c.selected}`}</summary>
        <div style="margin-top:0.6rem">
          <button type="button" class="topic-chip ${allSelected ? 'is-on' : ''}" data-topic="ALL">${escapeHtml(copy.debate.allTopics)}</button>
          <div class="topic-chips">${topicsHtml}</div>
        </div>
      </details>

      ${renderOfficialPacksFold('debate', room.locale, room.contentPack, cfg.collectionTitle, cfg.customPrompts.length, cfg.customOnly === true, cfg.officialPackId)}

      ${renderHostCollectionsFold('debate', room.locale, cfg.officialPackId ? undefined : cfg.collectionTitle, cfg.customPrompts.length, cfg.customOnly === true)}

      <details class="fold" data-fold="debate-custom" style="margin-top:0.75rem">
        <summary>${escapeHtml(copy.debate.customPromptTitle)} (${cfg.customPrompts.length})</summary>
        <div style="margin-top:0.6rem">
          <input id="custom-statement" type="text" maxlength="${PARTY_PACK_TEXT_LIMITS.debateStatement}" placeholder="${escapeHtml(copy.debate.customPromptPlaceholder)}" />
          <input id="custom-stance-a" type="text" maxlength="${PARTY_PACK_TEXT_LIMITS.debateStance}" style="margin-top:0.45rem" placeholder="${escapeHtml(copy.debate.stanceAPlaceholder)}" />
          <input id="custom-stance-b" type="text" maxlength="${PARTY_PACK_TEXT_LIMITS.debateStance}" style="margin-top:0.45rem" placeholder="${escapeHtml(copy.debate.stanceBPlaceholder)}" />
          <button type="button" class="secondary" data-act="add-custom">${escapeHtml(copy.debate.addCustomPrompt)}</button>
          ${customItems !== '' ? `<ul class="custom-list">${customItems}</ul>` : ''}
        </div>
      </details>
    </section>`
}

function renderDebaterPills(
  room: PublicRoomState,
  debate: PublicDebateView,
  isLead: boolean,
): string {
  const copy = copyForLocale(room.locale)
  const c = GUEST_DEBATE_COPY[room.locale]
  const showOrder =
    debate.phase !== 'voting' &&
    debate.phase !== 'round_result' &&
    debate.phase !== 'persona_guess' &&
    debate.phase !== 'match_result'
  const orderPill = !showOrder
    ? ''
    : isLead
      ? `<button type="button" class="ic-pill is-lead" data-tip-title="${escapeHtml(copy.debate.leadPrepBadge)}" data-tip-body="${escapeHtml(c.leadTip(room.debateConfig.speechSec))}">${partyIconSvg('leadMic', 'mp-ic')}<span>1.</span></button>`
      : `<button type="button" class="ic-pill is-replica" data-tip-title="${escapeHtml(copy.debate.replicaPrepBadge)}" data-tip-body="${escapeHtml(c.replicaTip(room.debateConfig.rebuttalSec))}">${partyIconSvg('replicaBolt', 'mp-ic')}<span>2.</span></button>`
  const modePill =
    debate.personaMode === 'secret'
      ? `<button type="button" class="ic-pill is-icon-only is-secret" aria-label="${escapeHtml(copy.debate.mysteryPersona)}" data-tip-title="${escapeHtml(copy.debate.mysteryPersona)}" data-tip-body="${escapeHtml(c.secretTip)}">${partyIconSvg('secretMask', 'mp-ic')}</button>`
      : debate.personaMode === 'audience'
        ? `<button type="button" class="ic-pill is-icon-only" aria-label="${escapeHtml(copy.debate.personaAudience)}" data-tip-title="${escapeHtml(copy.debate.personaAudience)}" data-tip-body="${escapeHtml(c.audienceTip)}">${partyIconSvg('audienceEye', 'mp-ic')}</button>`
        : ''
  return `${orderPill}${modePill}`
}

function renderDebaterPrivateCard(
  room: PublicRoomState,
  debate: PublicDebateView,
  nowMs: number,
): string {
  const mine = debate.myDebater
  if (mine === null) return ''
  const copy = copyForLocale(room.locale)
  const c = GUEST_DEBATE_COPY[room.locale]
  const persona = localizedDebatePersona(mine.personaId, room.locale)
  const isMyTurn = debate.activeSpeakerSide === mine.side
  const timer = formatRemaining(debate.phaseEndsAt, nowMs)
  const hintsHtml = mine.hints
    .map((h) => `<li class="hint-item">${escapeHtml(h)}</li>`)
    .join('')

  return `
    <section class="card persona-card">
      <div class="icon-pill-bar">
        <div class="icon-pill-group">${renderDebaterPills(room, debate, debate.leadSide === mine.side)}</div>
        ${timer !== '' ? `<span id="guest-timer" class="timer-pill">${escapeHtml(timer)}</span>` : ''}
      </div>
      <div class="persona-hero">
        <img src="${escapeHtml(persona.image)}" alt="${escapeHtml(persona.name)}" />
        <div class="persona-hero-meta">
          <div class="persona-name grad-ink">${escapeHtml(persona.name)}</div>
          <div class="persona-tagline">${escapeHtml(persona.tagline)}</div>
        </div>
      </div>
      <div class="stance-line"><strong>${escapeHtml(mine.stance)}</strong></div>
      <ul class="persona-tips">
        <li>${escapeHtml(persona.speechTips[0])}</li>
        <li>${escapeHtml(persona.speechTips[1])}</li>
      </ul>
      ${mine.forcedWord !== null ? `<div class="forced-box">${partyIconSvg('twistVortex', 'mp-ic')}<span>${escapeHtml(copy.debate.forcedWordBanner)} &ldquo;${escapeHtml(mine.forcedWord)}&rdquo;</span></div>` : ''}
      ${debate.twist !== null ? `<div class="forced-box">${partyIconSvg('twistVortex', 'mp-ic')}<span>${escapeHtml(debate.twist.title)}: ${escapeHtml(debate.twist.rule)}</span></div>` : ''}
      ${isMyTurn ? `<button type="button" class="primary" data-debate="finish_turn">${escapeHtml(copy.debate.doneSpeaking)}</button>` : ''}
    </section>

    <section class="card">
      <div class="kicker">${escapeHtml(copy.debate.hintsTitle)} (${mine.hints.length}/${mine.totalHintsAvailable})</div>
      <ul class="hint-list">${hintsHtml}</ul>
      <button type="button" class="shop-btn" data-debate="buy_hint" ${mine.canBuyHint ? '' : 'disabled'}>
        <span class="shop-btn-left">${partyIconSvg('hintBulb', 'mp-ic')}<span>${escapeHtml(c.extraHint)}</span></span>
        <span class="shop-cost">-${DEBATE_SHOP_COSTS.extraHint}</span>
      </button>
      <button type="button" class="shop-btn" data-debate="force_word" ${mine.canForceWord ? '' : 'disabled'}>
        <span class="shop-btn-left">${partyIconSvg('twistVortex', 'mp-ic')}<span>${escapeHtml(c.forceWord)}</span></span>
        <span class="shop-cost">-${DEBATE_SHOP_COSTS.forceWord}</span>
      </button>
      <button type="button" class="shop-btn" data-debate="swap_persona" ${mine.canSwapPersona ? '' : 'disabled'}>
        <span class="shop-btn-left">${partyIconSvg('secretMask', 'mp-ic')}<span>${escapeHtml(c.swapPersona)}</span></span>
        <span class="shop-cost">-${DEBATE_SHOP_COSTS.swapPersona}</span>
      </button>
    </section>`
}

function renderAudiencePersonaCards(
  room: PublicRoomState,
  debate: PublicDebateView,
): string {
  if (debate.sideA.personaId === null || debate.sideB.personaId === null) {
    return ''
  }
  const copy = copyForLocale(room.locale)
  const en = room.locale === 'en'
  const pA = localizedDebatePersona(debate.sideA.personaId, room.locale)
  const pB = localizedDebatePersona(debate.sideB.personaId, room.locale)
  const nameA = playerName(room, debate.sideA.guestId)
  const nameB = playerName(room, debate.sideB.guestId)
  const badgeFor = (isLead: boolean): string =>
    isLead
      ? `<button type="button" class="ic-pill is-lead is-sm" data-tip-title="${escapeHtml(copy.debate.leadPrepBadge)}" data-tip-body="${escapeHtml(en ? 'Speaks first and opens the round in character.' : 'Govori prvi i otvara rundu u svojoj personi.')}">${partyIconSvg('leadMic', 'mp-ic')}<span>1.</span></button>`
      : `<button type="button" class="ic-pill is-replica is-sm" data-tip-title="${escapeHtml(copy.debate.replicaPrepBadge)}" data-tip-body="${escapeHtml(en ? 'Speaks second with a short rebuttal.' : 'Govori drugi s kratkom replikom.')}">${partyIconSvg('replicaBolt', 'mp-ic')}<span>2.</span></button>`

  return `
    <section class="card">
      <div class="kicker">${escapeHtml(copy.debate.audiencePersonasHeading)}</div>
      <div class="aud-persona-list">
        <div class="aud-persona-item ${debate.activeSpeakerSide === 'a' ? 'is-speaking' : ''}">
          <img src="${escapeHtml(pA.image)}" alt="${escapeHtml(pA.name)}" />
          <div class="aud-persona-body">
            <div class="aud-persona-head">
              <strong class="aud-player-name">${escapeHtml(nameA)}</strong>
              ${badgeFor(debate.leadSide === 'a')}
            </div>
            <div class="aud-persona-title">${escapeHtml(pA.name)}</div>
            <div class="aud-persona-tag">${escapeHtml(pA.tagline)}</div>
          </div>
        </div>
        <div class="aud-persona-item ${debate.activeSpeakerSide === 'b' ? 'is-speaking' : ''}">
          <img src="${escapeHtml(pB.image)}" alt="${escapeHtml(pB.name)}" />
          <div class="aud-persona-body">
            <div class="aud-persona-head">
              <strong class="aud-player-name">${escapeHtml(nameB)}</strong>
              ${badgeFor(debate.leadSide === 'b')}
            </div>
            <div class="aud-persona-title">${escapeHtml(pB.name)}</div>
            <div class="aud-persona-tag">${escapeHtml(pB.tagline)}</div>
          </div>
        </div>
      </div>
    </section>`
}

function renderDebateReactRow(locale: PublicRoomState['locale']): string {
  const copy = copyForLocale(locale)
  return `
    <div class="kicker">${escapeHtml(copy.debate.reactTitle)}</div>
    <div class="react-row">
      <button type="button" class="react-btn" data-react="applause">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 7.2H22l-6.2 4.5 2.4 7.3L12 16.5 5.8 21l2.4-7.3L2 9.2h7.6z"/></svg>
        ${escapeHtml(copy.debate.reactApplause)}
      </button>
      <button type="button" class="react-btn" data-react="fire">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c2 3.5 5 6 5 10.5a5 5 0 0 1-10 0c0-2 .9-3.9 2.2-5.4.2 1.6 1 2.4 2.1 2.4C10.5 7.2 11 4.4 12 2z"/></svg>
        ${escapeHtml(copy.debate.reactFire)}
      </button>
      <button type="button" class="react-btn" data-react="nonsense">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>
        ${escapeHtml(copy.debate.reactNonsense)}
      </button>
    </div>`
}

function renderAudienceGuessCard(
  room: PublicRoomState,
  debate: PublicDebateView,
  nameA: string,
  nameB: string,
  timer: string,
): string {
  const copy = copyForLocale(room.locale)
  const gridFor = (
    side: 'a' | 'b',
    choices: readonly DebatePersonaId[],
    picked: DebatePersonaId | null,
  ): string =>
    `<div class="guess-grid">${choices
      .map((id) => {
        const p = localizedDebatePersona(id, room.locale)
        return `<button type="button" class="guess-card ${picked === id ? 'is-picked' : ''}" data-guess-side="${side}" data-guess-id="${escapeHtml(id)}"><img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" /><span>${escapeHtml(p.name)}</span></button>`
      })
      .join('')}</div>`
  const bothLocked = debate.myGuessA !== null && debate.myGuessB !== null
  return `
    <section class="card">
      <div class="phase-head">
        <span class="kicker">${escapeHtml(copy.debate.guessTitle)}</span>
        ${timer !== '' ? `<span id="guest-timer" class="timer-pill">${escapeHtml(timer)}</span>` : ''}
      </div>
      <h3 class="guess-heading">${escapeHtml(copy.debate.guessPrompt(nameA))}</h3>
      ${gridFor('a', debate.guessChoicesA, debate.myGuessA)}
      <h3 class="guess-heading" style="margin-top:0.9rem">${escapeHtml(copy.debate.guessPrompt(nameB))}</h3>
      ${gridFor('b', debate.guessChoicesB, debate.myGuessB)}
      ${bothLocked ? `<p class="status" style="color:var(--ok)">${escapeHtml(copy.debate.guessesLocked)}</p>` : ''}
    </section>`
}

function renderAudienceView(
  room: PublicRoomState,
  debate: PublicDebateView,
  nowMs: number,
): string {
  const copy = copyForLocale(room.locale)
  const c = GUEST_DEBATE_COPY[room.locale]
  const nameA = playerName(room, debate.sideA.guestId)
  const nameB = playerName(room, debate.sideB.guestId)
  const timer = formatRemaining(debate.phaseEndsAt, nowMs)
  const timerHtml =
    timer !== ''
      ? `<span id="guest-timer" class="timer-pill">${escapeHtml(timer)}</span>`
      : ''
  const personasBox = renderAudiencePersonaCards(room, debate)

  if (debate.phase === 'arguing' || debate.phase === 'rebuttal') {
    const activeName = debate.activeSpeakerSide === 'a' ? nameA : nameB
    const badge =
      debate.phase === 'rebuttal'
        ? copy.debate.rebuttalBadge
        : copy.debate.arguingBadge
    return `
      ${personasBox}
      <section class="card">
        <div class="phase-head"><span class="kicker">${escapeHtml(badge)}</span>${timerHtml}</div>
        <h2 class="card-title">${escapeHtml(c.speaking(activeName))}</h2>
        <p style="color:var(--ink-2);margin-bottom:0.9rem">&ldquo;${escapeHtml(debate.statement)}&rdquo;</p>
        ${renderDebateReactRow(room.locale)}
      </section>`
  }

  if (debate.phase === 'voting') {
    return `
      ${personasBox}
      <section class="card">
        <div class="phase-head"><span class="kicker">${escapeHtml(copy.debate.votingTitle)}</span>${timerHtml}</div>
        <button type="button" class="vote-btn side-a ${debate.myVote === 'a' ? 'is-picked' : ''}" data-vote="a">
          <span>${escapeHtml(copy.debate.voteFor(nameA))}</span>
          <span class="vote-sub">${escapeHtml(debate.sideA.stance)}</span>
        </button>
        <button type="button" class="vote-btn side-b ${debate.myVote === 'b' ? 'is-picked' : ''}" data-vote="b">
          <span>${escapeHtml(copy.debate.voteFor(nameB))}</span>
          <span class="vote-sub">${escapeHtml(debate.sideB.stance)}</span>
        </button>
        ${debate.myVote !== null ? `<p class="status" style="color:var(--ok)">${escapeHtml(copy.debate.votedConfirm)}</p>` : ''}
      </section>`
  }

  if (debate.phase === 'persona_guess') {
    return renderAudienceGuessCard(room, debate, nameA, nameB, timer)
  }

  const showPostReact =
    debate.phase === 'round_result' || debate.phase === 'match_result'
  const postReactHtml = showPostReact
    ? `<div style="margin-top:0.85rem">${renderDebateReactRow(room.locale)}</div>`
    : ''
  return `
    ${personasBox}
    <section class="card">
      <div class="kicker">${escapeHtml(copy.debate.matchLabel(debate.matchNumber, debate.totalMatches))} · ${escapeHtml(copy.debate.roundLabel(debate.round, debate.totalRounds))}</div>
      <h2 class="card-title">${escapeHtml(nameA)} vs ${escapeHtml(nameB)}</h2>
      <p style="color:var(--ink-2)">&ldquo;${escapeHtml(debate.statement)}&rdquo;</p>
      ${postReactHtml}
    </section>`
}

function renderHostButtonsHtml(
  room: PublicRoomState,
  debate: PublicDebateView,
): string {
  const copy = copyForLocale(room.locale)
  const c = GUEST_DEBATE_COPY[room.locale]
  if (debate.phase === 'match_intro') {
    return `<button type="button" class="primary" data-debate="start_round">${escapeHtml(copy.debate.startRound)}</button>`
  }
  if (debate.phase === 'prep' || debate.phase === 'twist_reveal') {
    return `<button type="button" class="primary" data-debate="skip_prep">${escapeHtml(copy.debate.skipPrep)}</button>`
  }
  if (debate.phase === 'arguing' || debate.phase === 'rebuttal') {
    const hostSpeaking =
      debate.myDebater !== null &&
      debate.activeSpeakerSide === debate.myDebater.side
    return hostSpeaking
      ? ''
      : `<button type="button" class="secondary" data-debate="finish_turn">${escapeHtml(copy.debate.doneSpeaking)}</button>`
  }
  if (debate.phase === 'voting') {
    if (debate.eligibleVoterCount > 0) {
      return `<button type="button" class="primary" data-debate="close_vote">${escapeHtml(copy.debate.closeVote)} (${debate.voteCount}/${debate.eligibleVoterCount})</button>`
    }
    const nameA = playerName(room, debate.sideA.guestId)
    const nameB = playerName(room, debate.sideB.guestId)
    return `<p style="font-size:0.88rem;color:var(--ink-2);margin-bottom:0.5rem">${escapeHtml(copy.debate.hostOverrideWinner)}</p><button type="button" class="secondary" data-override="a">${escapeHtml(nameA)} (+3)</button><button type="button" class="secondary" data-override="b">${escapeHtml(nameB)} (+3)</button><button type="button" class="secondary" data-override="tie">${escapeHtml(c.tieBtn)}</button>`
  }
  if (debate.phase === 'round_result') {
    const lbl =
      debate.round < debate.totalRounds
        ? copy.debate.nextRound
        : copy.debate.revealTitle
    return `<button type="button" class="primary" data-debate="next_step">${escapeHtml(lbl)}</button>`
  }
  if (debate.phase === 'persona_guess') {
    return `<button type="button" class="primary" data-debate="close_guess">${escapeHtml(copy.debate.revealTitle)} (${debate.guessCount}/${debate.eligibleVoterCount})</button>`
  }
  const more = debate.matchNumber < debate.totalMatches
  return `<button type="button" class="primary" data-debate="next_step">${escapeHtml(more ? copy.debate.nextMatch : copy.debate.finishGame)}</button>${more ? `<button type="button" class="secondary" data-debate="finish_game">${escapeHtml(copy.debate.finishGame)}</button>` : ''}`
}

function renderHostControls(
  room: PublicRoomState,
  debate: PublicDebateView,
): string {
  const copy = copyForLocale(room.locale)
  return `
    <section class="card">
      <div class="phase-head">
        <span class="kicker">${escapeHtml(copy.hostBadge)}</span>
        <button type="button" class="mini-link-btn" data-act="toggle-scoreboard">${partyIconSvg('podium', 'mp-ic')}<span>${escapeHtml(copy.showScoreboard)}</span></button>
      </div>
      ${renderHostButtonsHtml(room, debate)}
    </section>`
}

export function renderDebatePhone(
  room: PublicRoomState,
  isHost: boolean,
  nowMs: number,
): string {
  if (room.scoreboardOpen) {
    return renderScoreboardPhone(room, isHost, true)
  }
  const debate = room.debate
  if (debate === null) return ''
  const mainCard =
    debate.myDebater !== null
      ? renderDebaterPrivateCard(room, debate, nowMs)
      : renderAudienceView(room, debate, nowMs)
  const hostCard = isHost ? renderHostControls(room, debate) : ''
  return `${mainCard}${hostCard}`
}

export function renderScoreboardPhone(
  room: PublicRoomState,
  isHost: boolean,
  isPeek = false,
): string {
  const copy = copyForLocale(room.locale)
  const ranked = [...room.players].sort(
    (a, b) =>
      b.points - a.points ||
      b.matchesWon - a.matchesWon ||
      b.roundsWon - a.roundsWon,
  )
  const rows = ranked
    .map(
      (p, i) => `
      <div class="player-row">
        <span class="player-row-left"><strong class="rank-num">#${i + 1}</strong> <span class="player-row-name">${escapeHtml(p.name)}</span></span>
        <strong class="player-row-pts">${escapeHtml(copy.pointsShort(p.points))}</strong>
      </div>`,
    )
    .join('')

  let actions = ''
  if (isHost) {
    if (isPeek) {
      actions = `<button type="button" class="primary" data-act="close-scoreboard">${escapeHtml(copy.resumeGame)}</button>`
    } else {
      actions = `
        <button type="button" class="primary" data-debate="continue_match">${escapeHtml(copy.debate.continueMatch)}</button>
        <button type="button" class="secondary" data-act="play-again">${escapeHtml(copy.backToLobby)}</button>`
    }
  }

  return `
    <section class="card">
      <div class="kicker">${escapeHtml(isPeek ? copy.debate.liveStandingsTitle : copy.debate.scoreboardTitle)}</div>
      ${rows}
      ${actions}
    </section>`
}
