// ============================================================
// Phone host setup for Bez Filtera — personas, clocks, rounds and rules
// ============================================================

import { copyForLocale, errorTextForLocale } from '../src/i18n'
import type { PublicRoomState } from '../src/protocol'
import { renderPackPicker } from './guest-pack-picker'
import { renderChoiceRow, renderStartBar, renderSwitchRow, } from './guest-setup-ui'
import type { LobbyContent } from './pack-selection'
import { countSelected } from './pack-selection'

const MIN_DEBATERS = 2

const ROUND_LABELS = {
  hr: { r1: '1 runda', r3: '3 runde', r5: '5 rundi' },
  en: { r1: '1 round', r3: '3 rounds', r5: '5 rounds' },
} as const

function secondsOptions(values: readonly number[]) {
  return values.map((value) => ({ value, label: `${value}s` }))
}

function renderDebateRules(room: PublicRoomState): string {
  const { debate } = copyForLocale(room.locale)
  const rounds = ROUND_LABELS[room.locale]
  const cfg = room.debateConfig
  const guessRow =
    cfg.personaMode === 'secret'
      ? renderSwitchRow(
          debate.guessToggle,
          'data-toggle',
          'guessBonus',
          cfg.guessBonus,
        )
      : ''

  return `
    <section class="card">
      <h2 class="card-title">${debate.setupTitle}</h2>
      ${renderChoiceRow(
        debate.personaModeLabel,
        'data-cfg',
        'personaMode',
        [
          { value: 'secret', label: debate.personaSecret },
          { value: 'audience', label: debate.personaAudience },
          { value: 'public', label: debate.personaPublic },
        ],
        cfg.personaMode,
      )}
      ${renderChoiceRow(debate.speechSecLabel, 'data-cfg', 'speechSec', secondsOptions([30, 45, 60, 90]), cfg.speechSec)}
      ${renderChoiceRow(debate.rebuttalSecLabel, 'data-cfg', 'rebuttalSec', secondsOptions([15, 20, 30, 45]), cfg.rebuttalSec)}
      ${renderChoiceRow(
        debate.roundsLabel,
        'data-cfg',
        'roundsPerMatch',
        [
          { value: 1, label: rounds.r1 },
          { value: 3, label: rounds.r3 },
          { value: 5, label: rounds.r5 },
        ],
        cfg.roundsPerMatch,
      )}
      ${renderChoiceRow(
        debate.matchesLabel,
        'data-cfg',
        'matchesCount',
        [1, 2, 3, 5].map((value) => ({ value, label: String(value) })),
        cfg.matchesCount,
      )}
      ${renderChoiceRow(
        debate.rotationLabel,
        'data-cfg',
        'rotationMode',
        [
          { value: 'fresh', label: debate.rotationFresh },
          { value: 'winner_stays', label: debate.rotationWinnerStays },
        ],
        cfg.rotationMode,
      )}
      <div class="switch-list">
        ${renderSwitchRow(debate.twistToggle, 'data-toggle', 'twistRound', cfg.twistRound)}
        ${guessRow}
      </div>
    </section>`
}

/** Everything the debate host sets up before the start. */
export function renderDebateHostLobby(
  room: PublicRoomState,
  content: LobbyContent,
): string {
  const copy = copyForLocale(room.locale)
  const blockedBy =
    countSelected(content) === 0
      ? errorTextForLocale(room.locale, 'no_content')
      : room.players.length < MIN_DEBATERS
        ? copy.needPlayers(MIN_DEBATERS)
        : ''
  return (
    renderPackPicker(room, content) +
    renderDebateRules(room) +
    renderStartBar(copy.debate.startGame, blockedBy)
  )
}
