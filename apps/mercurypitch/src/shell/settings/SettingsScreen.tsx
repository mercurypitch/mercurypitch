// ============================================================
// SettingsScreen — the native Settings: a short grouped list
// ============================================================
//
// What replaced the web SettingsPanel inside the shell's pushed screen (S6,
// decision D1 A). The web panel is a long page of twenty-odd sections built
// for a browser: links out to /mirror and /glass, install hints, a PeerPush
// badge, an admin link and a second "Settings" title under the bar's (audit
// D3 to D8). None of it comes along. This is what is true of the app, the
// phone and the account; a room's own options stay behind the room's gear.
//
// Every row that leads somewhere pushes a screen of its own onto the shell's
// stack (`run-shell-store.ts`), so Back walks down it one level at a time.
// The groups sit in one column upright and two on a phone on its side.
//
// Language sits under Appearance only in a build that offers more than one
// language (`LANGUAGE_CHOICE`, a build constant), as the store build does.
// One that offered English alone would fold the row out, with the screen it
// opens.
//
// With nothing signed in, Save your progress sits between this phone's group
// and Mercury Pitch Cloud, and opens Keep, the account offer (S7b §5,
// account-offer.ts).

import type { JSX } from 'solid-js'
import { onCleanup, onMount, Show } from 'solid-js'
import { deviceNoun } from '@/lib/device-noun'
import { LANGUAGE_CHOICE } from '@/lib/i18n/locale'
import { KARAOKE_IMPORT } from '@/lib/native-build'
import { hideControlsWhileSinging, setHideControlsWhileSinging, } from '@/stores/settings-store'
import { theme, themeSource } from '@/stores/theme-store'
import { ContrastIcon, EyeOffIcon, InfoIcon, KaraokeIcon, LanguageIcon, LockIcon, MicIcon, PhoneIcon, ProgressIcon, StorageIcon, TrashIcon, WarnIcon, } from '../icons'
import { ACCOUNT_ROW, KEEP } from './account-copy'
import { accountDeletedNote, dismissAccountDeletedNote, } from './account-deletion'
import { openKeep } from './account-offer'
import { accountDisplayName, accountProviderLine, accountReach, accountSignedIn, identityHeld, refreshAccount, } from './account-state'
import { appearanceLabel } from './AppearanceScreen'
import { CloudGroup } from './CloudGroup'
import { deviceFacts, loadDeviceFacts } from './device-facts'
import { LANGUAGE } from './language-words'
import { languageLabel } from './LanguageScreen'
import { knownInput } from './level-check'
import { PrivacyGroup } from './PrivacyGroup'
import { SETTINGS_CLOUD } from './settings.cloud.messages'
import { SETTINGS } from './settings.messages'
import { AccountAvatar, SettingsGroup, SettingsRow } from './SettingsList'
import { SettingsSwitch } from './SettingsSwitch'
import { formatBytes, loadStorageFacts, storageTotal } from './storage-facts'

/** The screens a Settings row pushes. */
export type SettingsSubScreen =
  | 'account'
  | 'delete-account'
  | 'microphone'
  | 'storage'
  | 'this-phone'
  | 'appearance'
  | 'language'
  | 'about'
  | 'karaoke'

/** The Microphone row's answer: the input once heard, Off once refused. */
function microphoneValue(): string | undefined {
  const heard = knownInput()
  if (heard === null) return undefined
  return heard === 'denied' ? SETTINGS.microphoneOff : heard.label
}

/**
 * Save your progress, for anyone signed out (S7b §5). Not under the line
 * after a deletion: the singer has just chosen to have no account.
 */
function saveProgressHere(): boolean {
  return !accountSignedIn() && accountDeletedNote() === null
}

export interface SettingsScreenProps {
  onPush: (screen: SettingsSubScreen) => void
}

/** The Account row, and Delete account under it while there is one. */
function AccountGroup(props: SettingsScreenProps): JSX.Element {
  return (
    <SettingsGroup>
      <SettingsRow
        id="account"
        icon={<AccountAvatar />}
        label={accountSignedIn() ? accountDisplayName() : ACCOUNT_ROW.label}
        sub={
          accountSignedIn() ? accountProviderLine() : ACCOUNT_ROW.signedOutSub
        }
        value={accountSignedIn() ? undefined : ACCOUNT_ROW.signedOutValue}
        onPress={() => {
          props.onPush('account')
        }}
      />
      {/* One tap from Settings, while the phone holds an account to delete:
          a signed-in one, or the one made for a guest (REQ-NAM-055). */}
      <Show when={identityHeld()}>
        <SettingsRow
          id="delete-account"
          icon={<TrashIcon />}
          label={SETTINGS.deleteAccount}
          tone="danger"
          onPress={() => {
            props.onPush('delete-account')
          }}
        />
      </Show>
    </SettingsGroup>
  )
}

export function SettingsScreen(props: SettingsScreenProps): JSX.Element {
  // The row names the account from the card the phone kept; one read per
  // session keeps it current without asking the server on every visit. The
  // Account screen reads again whenever it opens.
  onMount(() => {
    if (accountSignedIn() && accountReach() === 'idle') void refreshAccount()
    // The Storage row's size, read on every visit: a take kept since the
    // last one changed it.
    void loadStorageFacts()
    void loadDeviceFacts()
  })
  // The line after a deletion is said once: leaving Settings retires it.
  onCleanup(dismissAccountDeletedNote)

  return (
    <div class="mp-set" data-testid="settings-screen">
      <Show when={accountDeletedNote()}>
        {(line) => (
          <div class="mp-set-note" role="status" data-testid="account-deleted">
            <WarnIcon size={20} />
            <p>{line()}</p>
          </div>
        )}
      </Show>
      <div class="mp-set__cols">
        <div class="mp-set__col">
          <AccountGroup onPush={props.onPush} />
          <SettingsGroup title={SETTINGS.thisDevice(deviceNoun())}>
            <SettingsRow
              id="microphone"
              icon={<MicIcon />}
              label={SETTINGS.microphone}
              value={microphoneValue()}
              onPress={() => {
                props.onPush('microphone')
              }}
            />
            <SettingsRow
              id="storage"
              icon={<StorageIcon />}
              label={SETTINGS.storage}
              value={
                storageTotal() === null
                  ? undefined
                  : formatBytes(storageTotal() ?? 0)
              }
              onPress={() => {
                props.onPush('storage')
              }}
            />
            <SettingsRow
              id="this-phone"
              icon={<PhoneIcon />}
              label={SETTINGS.thisDevice(deviceNoun())}
              value={deviceFacts()?.model ?? undefined}
              onPress={() => {
                props.onPush('this-phone')
              }}
            />
            <SettingsRow
              id="appearance"
              icon={<ContrastIcon />}
              label={SETTINGS.appearance}
              value={appearanceLabel(themeSource(), theme())}
              onPress={() => {
                props.onPush('appearance')
              }}
            />
            {/* Only where there is a choice to make: a build that offers
                English alone folds the row out (LANGUAGE_CHOICE). */}
            {LANGUAGE_CHOICE ? (
              <SettingsRow
                id="language"
                icon={<LanguageIcon />}
                label={LANGUAGE.title}
                value={languageLabel()}
                onPress={() => {
                  props.onPush('language')
                }}
              />
            ) : null}
          </SettingsGroup>
        </div>
        <div class="mp-set__col">
          {/* What this phone keeps goes with an account: Keep says what one
              saves, beside what Cloud adds (S7b §5). */}
          <Show when={saveProgressHere()}>
            <SettingsGroup>
              <SettingsRow
                id="save-progress"
                icon={<ProgressIcon />}
                label={KEEP.titleProgress}
                onPress={openKeep}
              />
            </SettingsGroup>
          </Show>
          {/* Mercury Pitch Cloud, in a build that sells it: how it stands,
              the songs left, the plan, Manage and Restore (S7b §5). A plain
              conditional, so a build without Cloud folds it away
              (CloudGroup). */}
          {KARAOKE_IMPORT ? <CloudGroup /> : null}
          {/* The rooms keep their own options behind their own gear. Sing's
              row only says where; Karaoke's opens the two of its settings a
              singer may look for here (plan S8 §9). */}
          <SettingsGroup title={SETTINGS.rooms}>
            <SettingsRow
              id="rooms-hide-controls"
              icon={<EyeOffIcon />}
              label={SETTINGS.hideControls}
              accessory={
                <SettingsSwitch
                  checked={hideControlsWhileSinging()}
                  label={SETTINGS.hideControls}
                  testId="rooms-hide-controls-switch"
                  onChange={setHideControlsWhileSinging}
                />
              }
            />
            <SettingsRow
              id="rooms-sing"
              icon={<MicIcon />}
              label={SETTINGS.sing}
              sub={SETTINGS.singLine}
            />
            {/* A build that imports songs has the songs on this device
                there too; the subscription and the songs left are Cloud's,
                in the group above. */}
            <SettingsRow
              id="rooms-karaoke"
              icon={<KaraokeIcon />}
              label={SETTINGS.karaoke}
              sub={
                KARAOKE_IMPORT
                  ? SETTINGS_CLOUD.karaokeLine(deviceNoun())
                  : SETTINGS.karaokeLine
              }
              onPress={() => {
                props.onPush('karaoke')
              }}
            />
          </SettingsGroup>
          {/* The anonymous counts' switch, on the list itself: the way out
              of them is one tap from Settings (PrivacyGroup). */}
          <PrivacyGroup />
          <SettingsGroup title={SETTINGS.about}>
            <SettingsRow
              id="about"
              icon={<InfoIcon />}
              label={SETTINGS.aboutApp}
              value={deviceFacts()?.version ?? undefined}
              onPress={() => {
                props.onPush('about')
              }}
            />
          </SettingsGroup>
        </div>
      </div>
      <p class="mp-set__privacy">
        <LockIcon size={14} /> {SETTINGS.privacyLine}
      </p>
    </div>
  )
}
