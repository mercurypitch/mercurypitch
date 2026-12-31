// ============================================================
// Phone Quiz Tactical Mode renderer — Stakes, Moć actions, Blefer LAŽE! & Pomoć
// ============================================================

import { escapeHtml } from '../../party-shared/client/dom'
import { partyIconSvg } from '../../party-shared/client/icons'
import { FLAVOR_BY_ID, flavorCopy, QUIZ_FLAVORS } from '../games/quiz/flavors'
import type { PrivateQuizPlayerView, PublicQuizView, QuizBluffOutcome, } from '../games/quiz/types'
import type { GamesLocale } from '../src/i18n'
import { copyForLocale } from '../src/i18n'
import type { PublicPlayer, PublicRoomState } from '../src/protocol'
import { quizKindLabel } from './tv-quiz'

function playerName(room: PublicRoomState, guestId: string): string {
  return (
    room.players.find((p) => p.id === guestId)?.name ??
    (room.locale === 'en' ? 'Player' : 'Igrač')
  )
}

export function renderFlavorPicker(
  self: PublicPlayer | undefined,
  locale: GamesLocale,
  tacticalMode: boolean,
): string {
  const copy = copyForLocale(locale)
  const activeId = self?.flavorId ?? 'ljuti-feferon'
  const active = FLAVOR_BY_ID[activeId]
  const activeCopy = flavorCopy(active, locale)
  const cards = QUIZ_FLAVORS.map((f) => {
    const picked = f.id === activeId
    const fCopy = flavorCopy(f, locale)
    const kindText =
      fCopy.abilityKind === 'moc'
        ? locale === 'en'
          ? 'Power'
          : 'Moć'
        : locale === 'en'
          ? 'Passive'
          : 'Pasivno'
    return `
      <button type="button"
              class="flavor-pick-card ${picked ? 'is-picked' : ''}"
              style="${picked ? `border-color:${f.accent}` : ''}"
              data-pick-flavor="${escapeHtml(f.id)}">
        <img src="${escapeHtml(f.image)}" alt="${escapeHtml(fCopy.name)}" />
        <span class="flavor-pick-name" style="color:${f.accent}">${escapeHtml(fCopy.name)}</span>
        ${tacticalMode ? `<span class="flavor-pick-kind is-${fCopy.abilityKind}">${escapeHtml(kindText)}</span>` : ''}
      </button>`
  }).join('')

  const subText = tacticalMode
    ? `${activeCopy.abilityBadge} · ${activeCopy.abilityRule}`
    : activeCopy.tagline

  return `
    <section class="card">
      <h2 class="card-title">${escapeHtml(copy.quiz.chooseFlavor)}</h2>
      <div class="flavor-selected-bar" style="border-color:${active.accent}">
        <img src="${escapeHtml(active.image)}" alt="${escapeHtml(activeCopy.name)}" />
        <div class="flavor-selected-meta">
          <strong style="color:${active.accent}">${escapeHtml(activeCopy.name)}</strong>
          <span>${escapeHtml(subText)}</span>
        </div>
      </div>
      <div class="flavor-picker-grid">${cards}</div>
    </section>`
}

function formatBluffOutcomeNote(
  room: PublicRoomState,
  b: QuizBluffOutcome,
): string {
  const en = room.locale === 'en'
  const name = playerName(room, b.blufferId)
  if (b.succeeded && !b.blufferCorrect) {
    const text = en
      ? `Bluff landed: ${name} (+${b.blufferDelta})`
      : `Blef prošao: ${name} (+${b.blufferDelta})`
    return `<div class="steal-armed-box">${escapeHtml(text)}</div>`
  }
  if (b.succeeded && b.blufferCorrect) {
    const text = en
      ? `Bluff trap: ${name} (+${b.blufferDelta})`
      : `Zamka: ${name} (+${b.blufferDelta})`
    return `<div class="steal-armed-box">${escapeHtml(text)}</div>`
  }
  if (!b.blufferCorrect) {
    const text = en ? `Bluff caught: ${name}` : `Blef provaljen: ${name}`
    return `<div class="shop-muted">${escapeHtml(text)}</div>`
  }
  return ''
}

export function renderTacticalRevealNotes(
  room: PublicRoomState,
  quiz: PublicQuizView,
): string {
  const en = room.locale === 'en'
  const chaosNotes = quiz.chaosRolls.map((roll) => {
    const name = playerName(room, roll.guestId)
    const text = en
      ? `Chaos Wheel: ${name} rolled x${roll.multiplier}`
      : `Kaos kotač: ${name} dobio x${roll.multiplier}`
    return `<div class="steal-armed-box">${escapeHtml(text)}</div>`
  })
  const bluffNotes = quiz.bluffOutcomes.map((b) =>
    formatBluffOutcomeNote(room, b),
  )
  return [...chaosNotes, ...bluffNotes].join('')
}

function committedChoiceLabel(
  room: PublicRoomState,
  quiz: PublicQuizView,
  self: PublicPlayer | undefined,
  mine: PrivateQuizPlayerView,
): string {
  const copy = copyForLocale(room.locale)
  if (quiz.phase === 'final_wager') {
    if (mine.wagerTier === 'all') {
      return `${copy.quiz.wagerAll} (±${mine.wagerAmounts.all})`
    }
    if (mine.wagerTier === 'half') {
      return `${copy.quiz.wagerHalf} (±${mine.wagerAmounts.half})`
    }
    return copy.quiz.wagerZero
  }
  if (mine.commit === 'duplo') {
    return `${copy.quiz.commitDuplo} (±${mine.duploStakeAmount})`
  }
  if (mine.commit === 'moc') {
    const flavor = self !== undefined ? FLAVOR_BY_ID[self.flavorId] : null
    return flavor !== null
      ? flavorCopy(flavor, room.locale).abilityBadge
      : copy.quiz.commitMoc
  }
  return copy.quiz.commitNormal
}

function renderFinalWagerCard(
  room: PublicRoomState,
  quiz: PublicQuizView,
  self: PublicPlayer | undefined,
  mine: PrivateQuizPlayerView,
  timerHtml: string,
): string {
  const copy = copyForLocale(room.locale)
  const en = room.locale === 'en'
  const isOsvetnik = self?.flavorId === 'papreni-osvetnik'
  const zeroSub = isOsvetnik
    ? en
      ? 'Keeps free Steal open for the final'
      : 'Otvara besplatnu Krađu u finalu'
    : en
      ? 'Risk nothing, keep current score'
      : 'Ne riskiraj ništa, čuvaj bodove'
  return `
    <section class="card qt-stake-card">
      <div class="phase-head"><span class="kicker">${escapeHtml(copy.quiz.finalWagerTitle)}</span>${timerHtml}</div>
      <h2 class="card-title">${escapeHtml(quiz.topicName)} · ${escapeHtml(quizKindLabel(quiz.question.kind, room.locale))}</h2>
      <p class="qt-stake-note">${escapeHtml(copy.quiz.finalWagerSub)}</p>
      <div class="qt-stake-grid">
        <button type="button" class="qt-stake-btn" data-quiz-wager="zero">
          <strong>${escapeHtml(copy.quiz.wagerZero)}</strong>
          <span>${escapeHtml(zeroSub)}</span>
        </button>
        <button type="button" class="qt-stake-btn is-duplo" data-quiz-wager="half" ${mine.wagerAmounts.half <= 0 ? 'disabled' : ''}>
          <strong>${escapeHtml(copy.quiz.wagerHalf)} (±${mine.wagerAmounts.half})</strong>
          <span>${escapeHtml(en ? 'Balanced swing' : 'Umjeren rizik')}</span>
        </button>
        <button type="button" class="qt-stake-btn is-moc" data-quiz-wager="all" ${mine.wagerAmounts.all <= 0 ? 'disabled' : ''}>
          <strong>${escapeHtml(copy.quiz.wagerAll)} (±${mine.wagerAmounts.all})</strong>
          <span>${escapeHtml(en ? 'Double or zero' : 'Sve ili ništa')}</span>
        </button>
      </div>
    </section>`
}

function duploButtonSubtitle(mine: PrivateQuizPlayerView, en: boolean): string {
  if (mine.duploChargesLeft <= 0) return en ? 'No charges left' : 'Potrošeno'
  if (mine.duploStakeAmount <= 0) return en ? 'Need >0 pts' : 'Treba >0 bod.'
  return en
    ? `Stake ±${mine.duploStakeAmount} pts · ${mine.duploChargesLeft} left`
    : `Ulog ±${mine.duploStakeAmount} bod. · ${mine.duploChargesLeft} ostalo`
}

function renderStakeSelectCard(
  room: PublicRoomState,
  quiz: PublicQuizView,
  self: PublicPlayer | undefined,
  mine: PrivateQuizPlayerView,
  qLabel: string,
  timerHtml: string,
): string {
  const copy = copyForLocale(room.locale)
  const en = room.locale === 'en'
  const flavor = self !== undefined ? FLAVOR_BY_ID[self.flavorId] : null
  const fCopy = flavor !== null ? flavorCopy(flavor, room.locale) : null
  const mocBtnHtml =
    mine.abilityKind === 'moc' &&
    quiz.tacticalStage === 'full' &&
    fCopy !== null
      ? `
        <button type="button" class="qt-stake-btn is-moc" style="border-color:${flavor?.accent ?? ''}" data-quiz-stake="moc" ${mine.canCommitMoc ? '' : 'disabled'}>
          <strong>${escapeHtml(fCopy.abilityBadge)} (${mine.mocChargesLeft})</strong>
          <span>${escapeHtml(fCopy.abilityRule)}</span>
        </button>`
      : ''
  const passiveNote =
    mine.abilityKind === 'passive' && fCopy !== null
      ? `<div class="qt-passive-note"><strong>${escapeHtml(fCopy.abilityBadge)}:</strong> ${escapeHtml(fCopy.abilityRule)}</div>`
      : ''
  const penultBar = quiz.isPenultimateWarning
    ? `<div class="qt-penult-pill">${escapeHtml(en ? 'Last chance for Double & Powers' : 'Zadnja prilika za Duplo i Moći')}</div>`
    : ''
  return `
    <section class="card qt-stake-card">
      <div class="phase-head"><span class="kicker">${escapeHtml(qLabel)} · ${escapeHtml(quizKindLabel(quiz.question.kind, room.locale))}</span>${timerHtml}</div>
      <h2 class="card-title">${escapeHtml(quiz.topicName)}</h2>
      ${penultBar}
      <p class="qt-stake-note">${escapeHtml(copy.quiz.stakeSub)}</p>
      <div class="qt-stake-grid">
        <button type="button" class="qt-stake-btn" data-quiz-stake="normal">
          <strong>${escapeHtml(copy.quiz.commitNormal)}</strong>
          <span>${escapeHtml(en ? 'Standard scoring + Lifelines open' : 'Standardni bodovi + Pomoć ostaje otvorena')}</span>
        </button>
        <button type="button" class="qt-stake-btn is-duplo" data-quiz-stake="duplo" ${mine.canCommitDuplo ? '' : 'disabled'}>
          <strong>${escapeHtml(copy.quiz.commitDuplo)}</strong>
          <span>${escapeHtml(duploButtonSubtitle(mine, en))}</span>
        </button>
        ${mocBtnHtml}
      </div>
      ${passiveNote}
    </section>`
}

export function renderStakePhone(
  room: PublicRoomState,
  quiz: PublicQuizView,
  self: PublicPlayer | undefined,
  mine: PrivateQuizPlayerView,
  timer: string,
): string {
  const copy = copyForLocale(room.locale)
  const qLabel = copy.quiz.questionLabel(
    quiz.questionIndex + 1,
    quiz.totalQuestions,
  )
  const timerHtml =
    timer !== ''
      ? `<span id="guest-timer" class="timer-pill">${escapeHtml(timer)}</span>`
      : ''

  if (mine.stakeCommitted) {
    const pickedText = committedChoiceLabel(room, quiz, self, mine)
    const waitCopy =
      room.locale === 'en'
        ? 'Locked in. Waiting for the question.'
        : 'Odabrano. Čekamo pitanje.'
    return `
      <section class="card qt-stake-card">
        <div class="phase-head"><span class="kicker">${escapeHtml(qLabel)} · ${escapeHtml(quiz.topicName)}</span>${timerHtml}</div>
        <h2 class="card-title" style="color:var(--ok)">${escapeHtml(pickedText)}</h2>
        <p style="color:var(--ink-2)">${escapeHtml(waitCopy)}</p>
      </section>`
  }
  if (quiz.phase === 'final_wager') {
    return renderFinalWagerCard(room, quiz, self, mine, timerHtml)
  }
  return renderStakeSelectCard(room, quiz, self, mine, qLabel, timerHtml)
}

export function renderBluffCallCard(
  room: PublicRoomState,
  quiz: PublicQuizView,
  mine: PrivateQuizPlayerView,
): string {
  if (mine.canCallBluffIds.length === 0 && mine.calledBluffIds.length === 0) {
    return ''
  }
  const copy = copyForLocale(room.locale)
  const en = room.locale === 'en'
  const endsByBluffer = new Map(
    quiz.activeBluffs.map((b) => [b.blufferId, b.endsAt]),
  )
  const buttons = mine.canCallBluffIds
    .map((id) => {
      const name = playerName(room, id)
      const endsAt = endsByBluffer.get(id) ?? 0
      return `
        <button type="button" class="qt-bluff-btn" data-quiz-call-bluff="${escapeHtml(id)}" data-bluff-ends="${endsAt}">
          <strong>${escapeHtml(copy.quiz.bluffCallBtn)} (${escapeHtml(name)})</strong>
          <span>${escapeHtml(en ? 'Win +20 if wrong · Lose -20 if right' : '+20 ako fula · -20 ako pogodi')}</span>
        </button>`
    })
    .join('')
  const calledNote =
    mine.calledBluffIds.length > 0
      ? `<div class="qt-bluff-done">${escapeHtml(copy.quiz.bluffCalled)}: ${mine.calledBluffIds.map((id) => escapeHtml(playerName(room, id))).join(', ')}</div>`
      : ''
  return `
    <section class="card qt-bluff-card">
      <div class="kicker">${escapeHtml(en ? 'Bluff alert' : 'Uzbuna: Blef')}</div>
      ${buttons}
      ${calledNote}
    </section>`
}

export function renderActiveCommitStrip(
  room: PublicRoomState,
  self: PublicPlayer | undefined,
  mine: PrivateQuizPlayerView,
): string {
  if (!mine.tacticalMode) return ''
  const copy = copyForLocale(room.locale)
  const en = room.locale === 'en'
  const parts: string[] = []

  if (mine.commit === 'duplo') {
    parts.push(
      `<div class="qt-active-pill is-duplo">${escapeHtml(copy.quiz.commitDuplo)} (±${mine.duploStakeAmount})</div>`,
    )
  } else if (mine.commit === 'wager' && mine.wagerTier !== null) {
    const amt =
      mine.wagerTier === 'all'
        ? mine.wagerAmounts.all
        : mine.wagerTier === 'half'
          ? mine.wagerAmounts.half
          : 0
    parts.push(
      `<div class="qt-active-pill is-wager">${escapeHtml(en ? `Final Wager (±${amt})` : `Tajni ulog (±${amt})`)}</div>`,
    )
  } else if (mine.commit === 'moc' && self !== undefined) {
    const fCopy = flavorCopy(FLAVOR_BY_ID[self.flavorId], room.locale)
    parts.push(
      `<div class="qt-active-pill is-moc">${escapeHtml(fCopy.abilityBadge)}</div>`,
    )
  }

  if (mine.canLateDuplo) {
    parts.push(`
      <button type="button" class="qt-late-duplo-btn" data-quiz="toggle_late_duplo">
        <span>${escapeHtml(copy.quiz.lateDuploBtn)} (±${mine.duploStakeAmount})</span>
        <span class="shop-cost">${mine.duploChargesLeft}</span>
      </button>`)
  }
  if (mine.alarmActive) {
    parts.push(
      `<div class="qt-alarm-strip">${escapeHtml(copy.quiz.alarmBanner)}</div>`,
    )
  }
  return parts.join('')
}

export function renderMuljatorCopyPicker(
  room: PublicRoomState,
  self: PublicPlayer | undefined,
  mine: PrivateQuizPlayerView,
): string {
  if (!mine.canCopyRival || self === undefined) return ''
  const copy = copyForLocale(room.locale)
  const rivals = room.players.filter(
    (p) =>
      p.id !== self.id &&
      (!room.quizConfig.teamMode || p.teamId !== self.teamId),
  )
  if (rivals.length === 0) return ''
  const btns = rivals
    .sort((a, b) => b.points - a.points)
    .map(
      (r) => `
        <button type="button" class="steal-target-btn" data-quiz-copy="${escapeHtml(r.id)}">
          <span class="player-row-name">${escapeHtml(r.name)}</span>
          <strong class="player-row-pts">${escapeHtml(copy.pointsShort(r.points))}</strong>
        </button>`,
    )
    .join('')
  return `
    <div class="qt-copy-box">
      <div class="kicker">${escapeHtml(copy.quiz.copyPickTitle)}</div>
      <div class="steal-targets">${btns}</div>
    </div>`
}

function renderPomocButton(
  room: PublicRoomState,
  self: PublicPlayer | undefined,
  mine: PrivateQuizPlayerView,
): string {
  const copy = copyForLocale(room.locale)
  const en = room.locale === 'en'
  if (self?.flavorId === 'gorki-genijalac') {
    const note = en
      ? 'Bitter Espresso: lifelines disabled (+40 streak at 2).'
      : 'Gorki Genijalac: nema pomoći (niz +40 već od 2).'
    return `<div class="shop-muted">${escapeHtml(note)}</div>`
  }
  if (mine.hintsBought >= 2) return ''
  const act = mine.hintsBought === 0 ? 'buy_hint1' : 'buy_hint2'
  const label =
    mine.hintsBought === 0
      ? `${copy.quiz.pomocLabel} 1 + 50/50`
      : `${copy.quiz.pomocLabel} 2`
  const costLabel =
    mine.pomocNextCost === 0 ? copy.quiz.pomocFree : `-${mine.pomocNextCost}`
  return `
    <button type="button" class="shop-btn" data-quiz="${act}" ${mine.canUsePomoc ? '' : 'disabled'}>
      <span class="shop-btn-left">${partyIconSvg('hintBulb', 'mp-ic')}<span>${escapeHtml(label)}</span></span>
      <span class="shop-cost">${escapeHtml(costLabel)}</span>
    </button>`
}

export function renderTacticalShopCard(
  room: PublicRoomState,
  self: PublicPlayer | undefined,
  mine: PrivateQuizPlayerView,
  stealBlockHtml: string,
): string {
  if (
    mine.commit === 'duplo' ||
    mine.commit === 'moc' ||
    mine.commit === 'wager'
  ) {
    return ''
  }
  const copy = copyForLocale(room.locale)
  const hintsHtml =
    mine.hintsUnlocked.length > 0
      ? `<ul class="hint-list">${mine.hintsUnlocked.map((h) => `<li class="hint-item">${escapeHtml(h)}</li>`).join('')}</ul>`
      : ''
  const pomocBtnHtml = renderPomocButton(room, self, mine)
  if (hintsHtml === '' && pomocBtnHtml === '' && stealBlockHtml === '') {
    return ''
  }
  return `
    <section class="card">
      <div class="kicker">${escapeHtml(copy.quiz.shopTitle)}</div>
      ${hintsHtml}
      ${pomocBtnHtml}
      ${stealBlockHtml}
    </section>`
}
