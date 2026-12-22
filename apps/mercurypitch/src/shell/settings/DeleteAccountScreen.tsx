// ============================================================
// DeleteAccountScreen — the loss named before anything happens
// ============================================================
//
// Pushed from Settings' Delete account row, which is there while the phone
// holds an account: a signed-in one, or the one made for a guest
// (REQ-NAM-055). What goes, including the Apple grant for an account made
// with Apple; what stays on the phone (REQ-NAM-059); and, for a signed-in
// account, a way to do the same without the app (REQ-NAM-060). A guest has
// nothing to sign in with there, so that line is not theirs. The button
// asks once, in red (decision 03 A, REQ-NAM-057). A deletion that fails says so
// out loud and changes nothing here: "silently succeeding" would tell a
// singer their data is gone when it is not.
//
// A build with Mercury Pitch Cloud says one thing more, above the button:
// deleting does not cancel the subscription (DeleteAccountCloud.tsx).

import type { JSX } from 'solid-js'
import { createSignal, For, Show, untrack } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { AppleMark } from '@/components/account/AppleMark'
import { KARAOKE_IMPORT } from '@/lib/native-build'
import { failureLine } from '@/lib/no-answer-copy'
import { HistoryIcon, PersonIcon, TrashIcon, TrophyIcon, WaveIcon, } from '../icons'
import { DELETE_ACCOUNT, DELETE_QUESTION } from './account-copy'
import { deleteAccountHere } from './account-deletion'
import { accountCard, accountSignedIn } from './account-state'
import { DELETE_ACCOUNT_COPY } from './delete-account.messages'
import { DeleteAccountCloud } from './DeleteAccountCloud'
import { askSettings } from './settings-alert'
import { SettingsGroup, SettingsRow } from './SettingsList'

const LOSS_ICONS = [PersonIcon, HistoryIcon, TrophyIcon] as const

interface Loss {
  id: string
  label: string
  icon: typeof TrashIcon
}

/** What goes, each with its row's icon. A guest's account has no way of
 *  signing in to lose: its first line names the account kept online. */
function losses(signedIn: boolean): Loss[] {
  const goes = signedIn ? DELETE_ACCOUNT.goes : DELETE_ACCOUNT.guestGoes
  return goes.map((label, index) => ({
    id: `delete-goes-${index}`,
    label,
    icon: LOSS_ICONS[index] ?? TrashIcon,
  }))
}

export function DeleteAccountScreen(): JSX.Element {
  const [busy, setBusy] = createSignal(false)
  /** What stopped the last try, kept as it was thrown. */
  const [failure, setFailure] = createSignal<{ error: unknown } | null>(null)
  // Read once, as the screen opens: a deletion clears the token before the
  // app restarts, and a signed-in singer's lines must not turn into a
  // guest's in that moment.
  const signedIn = untrack(accountSignedIn)

  const apple = (): boolean => accountCard()?.provider === 'apple'

  async function erase(): Promise<void> {
    setBusy(true)
    setFailure(null)
    try {
      await deleteAccountHere()
    } catch (error) {
      setFailure({ error })
      setBusy(false)
    }
  }

  return (
    <div class="mp-set" data-testid="delete-account-screen">
      <p class="mp-set__caption">{DELETE_ACCOUNT.lead}</p>
      <SettingsGroup title={DELETE_ACCOUNT.goesTitle}>
        <For each={losses(signedIn)}>
          {(loss) => (
            <SettingsRow
              id={loss.id}
              icon={<Dynamic component={loss.icon} />}
              label={loss.label}
            />
          )}
        </For>
        <Show when={apple()}>
          <SettingsRow
            id="delete-goes-apple"
            icon={<AppleMark />}
            label={DELETE_ACCOUNT.apple.label}
            sub={DELETE_ACCOUNT.apple.sub}
          />
        </Show>
      </SettingsGroup>
      <SettingsGroup title={DELETE_ACCOUNT.staysTitle}>
        <SettingsRow
          id="delete-stays"
          icon={<WaveIcon />}
          label={DELETE_ACCOUNT.stays.label}
          sub={DELETE_ACCOUNT.stays.sub}
        />
      </SettingsGroup>
      {/* In a build with Mercury Pitch Cloud: deleting does not cancel the
          subscription, said before the button. A plain conditional, so a
          build without Cloud folds it away (DeleteAccountCloud). */}
      {KARAOKE_IMPORT ? <DeleteAccountCloud /> : null}
      <Show when={signedIn}>
        <p class="mp-set__caption">{DELETE_ACCOUNT.elsewhere}</p>
      </Show>
      <Show when={failure()}>
        {(failed) => (
          <p
            class="mp-set__error"
            role="alert"
            data-testid="delete-account-error"
          >
            {failureLine(failed().error, DELETE_ACCOUNT_COPY.failed)}
          </p>
        )}
      </Show>
      <button
        type="button"
        class="mp-set-button mp-set-button--danger"
        disabled={busy()}
        data-testid="delete-account-start"
        onClick={() => {
          askSettings({
            title: DELETE_QUESTION.title,
            text: DELETE_QUESTION.text,
            confirmLabel: DELETE_QUESTION.confirm,
            destructive: true,
            onConfirm: () => void erase(),
          })
        }}
      >
        {busy() ? DELETE_ACCOUNT_COPY.deleting : DELETE_ACCOUNT.button}
      </button>
    </div>
  )
}
