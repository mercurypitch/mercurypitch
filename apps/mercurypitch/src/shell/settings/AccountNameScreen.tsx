// ============================================================
// AccountNameScreen — the account's name, and nothing else
// ============================================================
//
// Pushed from the Account screen's Name row (S6 step 4, mock 4b). The name
// is the profile's display name: leaderboards and shared content show it,
// which is why an empty one cannot be saved. Saving goes back to Account,
// whose card already carries the new name; a failed save keeps what was
// typed, with the reason under it.

import type { JSX } from 'solid-js'
import { createSignal, Show } from 'solid-js'
import { refusedPublicTextField } from '@/db/services/public-text-refusal'
import { ACCOUNT_ERRORS } from '@/lib/account-errors.messages'
import { failureLine } from '@/lib/no-answer-copy'
import { showNotification } from '@/stores/notifications-store'
import { popScreen } from '../run-shell-store'
import { ACCOUNT } from './account.messages'
import { saveAccountName } from './account-actions'
import { accountCard } from './account-state'

/** The profile's own limit, as the web's editor has it. */
const NAME_MAX = 40

/** Why the name was not saved. */
function notSaved(error: unknown): string {
  // A name with a word that is not allowed is the one failure another name
  // mends, so it has a line of its own. The request's message holds the call
  // and the server's JSON.
  if (refusedPublicTextField(error) !== null) {
    return ACCOUNT_ERRORS.nameNotAllowed
  }
  return failureLine(error, ACCOUNT.boardsNotSaved)
}

export function AccountNameScreen(): JSX.Element {
  const current = (): string => accountCard()?.name ?? ''
  const [draft, setDraft] = createSignal(current())
  const [busy, setBusy] = createSignal(false)
  /** What stopped the last save, kept as it was thrown. */
  const [failure, setFailure] = createSignal<{ error: unknown } | null>(null)

  const typed = (): string => draft().trim()
  const empty = (): boolean => typed() === ''
  const canSave = (): boolean => !busy() && !empty() && typed() !== current()

  async function save(): Promise<void> {
    if (!canSave()) return
    setBusy(true)
    setFailure(null)
    try {
      await saveAccountName(typed())
      showNotification(ACCOUNT.nameSaved, 'info')
      popScreen()
    } catch (error) {
      setFailure({ error })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      class="mp-set"
      data-testid="account-name-screen"
      onSubmit={(event) => {
        event.preventDefault()
        void save()
      }}
    >
      <label class="mp-field">
        <span class="mp-field__label">{ACCOUNT.nameLabel}</span>
        <input
          class="mp-field__input"
          type="text"
          autocomplete="nickname"
          maxLength={NAME_MAX}
          value={draft()}
          onInput={(event) => setDraft(event.currentTarget.value)}
          aria-describedby="account-name-hint"
          aria-invalid={empty() ? 'true' : undefined}
          disabled={busy()}
          data-testid="account-name-input"
        />
      </label>
      <p
        id="account-name-hint"
        class={empty() ? 'mp-set__error' : 'mp-set__caption'}
        data-testid="account-name-hint"
      >
        {empty() ? ACCOUNT.nameEmpty : ACCOUNT.nameHint}
      </p>
      <Show when={failure()}>
        {(failed) => (
          <p class="mp-set__error" role="alert" data-testid="account-error">
            {notSaved(failed().error)}
          </p>
        )}
      </Show>
      <button
        type="submit"
        class="mp-set-button"
        disabled={!canSave()}
        data-testid="account-name-save"
      >
        {busy() ? ACCOUNT.saving : ACCOUNT.save}
      </button>
    </form>
  )
}
