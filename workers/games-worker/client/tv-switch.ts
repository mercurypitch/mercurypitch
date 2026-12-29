// ============================================================
// TV active-game switch prompt — remote-friendly modal when opening a different game
// ============================================================

import { byId, setText } from '../../party-shared/client/dom'
import { KEY } from '../../party-shared/client/tv-device'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'
import { copyForLocale } from '../src/i18n'

export type SwitchChoice = 'switch' | 'keep' | 'fresh'

const SWITCH_IDS = ['switch-confirm', 'switch-keep', 'switch-fresh'] as const
const CHOICES: readonly SwitchChoice[] = ['switch', 'keep', 'fresh']

export interface SwitchPromptController {
  isOpen(): boolean
  open(
    active: PlayableGameId,
    wanted: PlayableGameId,
    locale: GamesLocale,
  ): void
  choose(choice: SwitchChoice): void
  handleKey(event: KeyboardEvent, key: number): void
}

function gameTitleOf(id: PlayableGameId, locale: GamesLocale): string {
  const copy = copyForLocale(locale)
  return id === 'quiz' ? copy.quiz.title : copy.debate.title
}

export function createSwitchPrompt(
  onChoice: (choice: SwitchChoice) => void,
): SwitchPromptController {
  let openState = false
  let focusIdx = 0

  function renderFocus(): void {
    for (let i = 0; i < SWITCH_IDS.length; i += 1) {
      byId(SWITCH_IDS[i]).classList.toggle('is-focused', i === focusIdx)
    }
  }

  function close(): void {
    openState = false
    byId('switch-prompt').hidden = true
  }

  function choose(choice: SwitchChoice): void {
    close()
    onChoice(choice)
  }

  function open(
    active: PlayableGameId,
    wanted: PlayableGameId,
    locale: GamesLocale,
  ): void {
    const en = locale === 'en'
    const activeName = gameTitleOf(active, locale)
    const wantedName = gameTitleOf(wanted, locale)
    openState = true
    focusIdx = 0
    setText(
      'switch-title',
      en ? `${activeName} is active` : `U tijeku je ${activeName}`,
    )
    setText(
      'switch-copy',
      en
        ? `This room already has an active game. Switch everyone to ${wantedName} or keep playing?`
        : `Ova soba već ima aktivnu igru. Želiš li prebaciti sve igrače na ${wantedName} ili nastaviti trenutnu igru?`,
    )
    setText(
      'switch-confirm',
      en ? `Switch to ${wantedName}` : `Prebaci na ${wantedName}`,
    )
    setText('switch-keep', en ? `Keep ${activeName}` : `Nastavi ${activeName}`)
    renderFocus()
    byId('switch-prompt').hidden = false
  }

  function handleKey(event: KeyboardEvent, key: number): void {
    if (key === KEY.left || key === KEY.up) {
      event.preventDefault()
      focusIdx = (focusIdx + SWITCH_IDS.length - 1) % SWITCH_IDS.length
      renderFocus()
    } else if (key === KEY.right || key === KEY.down) {
      event.preventDefault()
      focusIdx = (focusIdx + 1) % SWITCH_IDS.length
      renderFocus()
    } else if (key === KEY.ok || key === KEY.colorGreen || key === KEY.digit1) {
      event.preventDefault()
      choose(CHOICES[focusIdx] ?? 'switch')
    } else if (
      key === KEY.colorRed ||
      key === KEY.digit0 ||
      key === KEY.escape ||
      key === KEY.backTizen
    ) {
      event.preventDefault()
      choose('keep')
    }
  }

  return {
    isOpen: () => openState,
    open,
    choose,
    handleKey,
  }
}
