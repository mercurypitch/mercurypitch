// ============================================================
// Party on a TV: join by the code, then run the evening
// ============================================================
//
// Pushed from the Karaoke room's options on a build with it (PARTY_HOST),
// as a lazy chunk (NativeShell.tsx). Two faces: the code on the TV and a
// name, and then the party (PartyRoom.tsx). The party goes on when the
// screen is left, as the songs in the queue come from this phone; the
// microphone doesn't.

import type { JSX } from 'solid-js'
import { createEffect, createRoot, createSignal, onCleanup, Show, } from 'solid-js'
import './party.css'
import { createScreenAwake } from '@/components/room-kit/screen-awake'
import { ShieldIcon } from '../icons'
import { showPartySign } from '../party-sign'
import { accountCard } from '../settings/account-state'
import { SettingsGroup, SettingsLinkRow, SettingsRow, } from '../settings/SettingsList'
import { PARTY } from './party.messages'
import { PARTY_PRIVACY_URL, tvAddress } from './party-address'
import { micOff, micPhase } from './party-mic'
import type { OutReason } from './party-session'
import { joinParty, lastCode, lastName, outReason, phase, } from './party-session'
import { isSendingNow } from './party-songs'
import { party } from './party-state'
import { PartyRoom } from './PartyRoom'
import { PartySign } from './PartySign'

/** The server's own limit (PARTY_LIMITS.maxNameLength). */
const NAME_MAX = 24

// Once this screen has been opened, a party that runs is in sight from every
// other one, and for as long as it runs: nothing of this ends with the screen.
createRoot(() => {
  createEffect(() => showPartySign(phase() === 'in' ? PartySign : null))
})

const reasonText = (reason: OutReason): string =>
  ({
    bad_code: PARTY.badCode,
    no_party: PARTY.noParty,
    unreachable: PARTY.unreachable,
    party_full: PARTY.partyFull,
    over: PARTY.partyOver,
  })[reason]

function PartyJoin(): JSX.Element {
  const [code, setCode] = createSignal(lastCode())
  const [name, setName] = createSignal(
    (lastName() || (accountCard()?.name ?? '')).slice(0, NAME_MAX),
  )
  const joining = (): boolean => phase() === 'joining'
  let nameField: HTMLInputElement | undefined
  const isNamed = (): boolean => name().trim() !== ''
  const canJoin = (): boolean => !joining() && code().trim() !== '' && isNamed()

  return (
    <form
      class="mp-party-join"
      data-testid="party-join"
      onSubmit={(event) => {
        event.preventDefault()
        if (canJoin()) void joinParty(code(), name().trim())
      }}
    >
      <SettingsGroup>
        <SettingsRow id="party-tv" label={tvAddress()} sub={PARTY.onTheTv} />
      </SettingsGroup>
      <label class="mp-field">
        <span class="mp-field__label">{PARTY.codeLabel}</span>
        <input
          class="mp-field__input mp-party-code"
          type="text"
          autocomplete="off"
          autocapitalize="characters"
          autocorrect="off"
          spellcheck={false}
          enterkeyhint={isNamed() ? 'go' : 'next'}
          maxLength={12}
          placeholder="ABCD-2345"
          value={code()}
          onInput={(event) => setCode(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || isNamed()) return
            event.preventDefault()
            nameField?.focus()
          }}
          aria-invalid={
            outReason() === 'bad_code' || outReason() === 'no_party'
              ? 'true'
              : undefined
          }
          aria-describedby="party-out-reason"
          disabled={joining()}
          data-testid="party-code"
        />
      </label>
      <label class="mp-field">
        <span class="mp-field__label">{PARTY.nameLabel}</span>
        <input
          ref={nameField}
          class="mp-field__input"
          type="text"
          autocomplete="nickname"
          enterkeyhint="go"
          maxLength={NAME_MAX}
          value={name()}
          onInput={(event) => setName(event.currentTarget.value)}
          disabled={joining()}
          data-testid="party-name"
        />
      </label>
      <Show when={outReason()}>
        {(reason) => (
          <p
            id="party-out-reason"
            class={reason() === 'over' ? 'mp-set__caption' : 'mp-set__error'}
            role="alert"
            data-testid="party-out-reason"
          >
            {reasonText(reason())}
          </p>
        )}
      </Show>
      <button
        type="submit"
        class="mp-set-button"
        disabled={!canJoin()}
        data-testid="party-join-button"
      >
        {joining() ? PARTY.joining : PARTY.join}
      </button>
      <SettingsGroup>
        <SettingsLinkRow
          id="party-privacy"
          icon={<ShieldIcon />}
          label={PARTY.privacy}
          href={PARTY_PRIVACY_URL}
        />
      </SettingsGroup>
    </form>
  )
}

export function PartyScreen(): JSX.Element {
  // A phone that sleeps sends nothing and hears nothing.
  const awake = createScreenAwake()
  createEffect(() => {
    awake.set(phase() === 'in' && (micPhase() !== 'off' || isSendingNow()))
  })
  onCleanup(() => {
    micOff()
    awake.set(false)
  })

  return (
    <div class="mp-set" data-testid="party-screen">
      <Show when={phase() === 'in' ? party() : null} fallback={<PartyJoin />}>
        {(now) => <PartyRoom party={now()} />}
      </Show>
    </div>
  )
}
