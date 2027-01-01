// Night audio choices expose the saved processing method and account-aware actions before any job starts.
import { createEffect, createMemo, createSignal, For, onCleanup, Show, untrack, } from 'solid-js'
import { Cloud, Cpu } from '@/components/icons'
import { MercuryCheckbox } from '@/components/MercuryCheckbox'
import { SongNeedsServer } from '@/components/SongNeedsServer'
import { accountHeld, currentAccountId } from '@/db/services/auth-service'
import { authVersion } from '@/db/services/user-service'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import type { SongPrice } from '@/lib/song-credits'
import { creditsForSong } from '@/lib/song-credits'
import { splitsHere } from '@/lib/splits-here'
import { balanceVersion } from '@/stores/billing-store'
import { createFirstSong } from '@/stores/first-song-store'
import { setUvrProcessingMode, uvrProcessingMode, uvrProcessingModeKnown, } from '@/stores/uvr-store'
import { loadNightAudioFacts } from './night-audio-access'
import type { NightAudioEligibility, NightAudioFacts, } from './night-audio-eligibility'
import { nightAudioEligibility } from './night-audio-eligibility'
import { readNightAudioPreferences, saveNightAudioPreferences, } from './night-audio-preferences'
import type { NightMusicAction } from './night-music-import'
import styles from './NightAudioChoices.module.css'
import { NightMusicActionButton } from './NightMusicActionButton'
import shared from './NightMusicImport.module.css'
import type { NightMusicImportController } from './useNightMusicImport'

export function NightAudioChoices(props: {
  controller: NightMusicImportController
}) {
  // Karaoke Night asks nobody how their first song should be split: with
  // credits it goes to our servers, without it stays on the device.
  // The other rooms ask as before, and need no look at the account's songs.
  const unasked =
    untrack(() => props.controller.room) === 'karaoke'
      ? createFirstSong().unasked
      : () => false
  const actions = createMemo(() =>
    props.controller.actions().filter((action) => action.audio),
  )
  const request = createMemo(
    () =>
      (
        actions().find((action) => action.audio?.target !== 'vocals') ??
        actions()[0]
      )?.audio,
  )
  const [facts, setFacts] = createSignal<NightAudioFacts>()
  const [failure, setFailure] = createSignal('')
  const [revision, setRevision] = createSignal(0)
  const [preferences, setPreferences] = createSignal(
    untrack(() => readNightAudioPreferences(props.controller.room)),
  )
  const [preferenceNotice, setPreferenceNotice] = createSignal('')
  /** Ticked. Where only our servers separate a song, a tick made while it was
   *  free on the device is no word to spend credits. */
  const automatic = () =>
    preferences().auto && (splitsHere() || preferences().cloud === true)
  // Snapshot once on entry. Changing the checkbox or signing in is never an instruction to run.
  let auto = untrack(() => props.controller.claimAutoImport() && automatic())
  const automaticOutput = untrack(() => preferences().output)
  // The mode at entry. When the account's default was still being read then,
  // the singer had not chosen either way, so the default once read stands in.
  const entryMode = untrack(uvrProcessingModeKnown)
    ? untrack(uvrProcessingMode)
    : null
  const automaticAccount = untrack(currentAccountId)
  const refresh = () => setRevision((value) => value + 1)
  window.addEventListener('focus', refresh)
  onCleanup(() => window.removeEventListener('focus', refresh))
  // Retry check is the singer asking: the check it starts goes as their
  // press, even while the API is out of reach (api-reachability.ts). The
  // check on focus stays the screen's own.
  let pressed = false
  const checkAgain = () => {
    pressed = true
    refresh()
  }

  createEffect(() => {
    const source = request()
    authVersion()
    balanceVersion()
    revision()
    const userAction = pressed
    pressed = false
    const abort = new AbortController()
    onCleanup(() => abort.abort())
    setFacts(undefined)
    setFailure('')
    if (!source) return
    void loadNightAudioFacts(source, abort.signal, { userAction })
      .then((result) => {
        if (!abort.signal.aborted) setFacts(result)
      })
      .catch((error: unknown) => {
        if (!abort.signal.aborted) {
          auto = false
          setFailure(
            error instanceof Error
              ? error.message
              : 'Music options could not be checked. Retry to check again.',
          )
        }
      })
  })

  const access = (action: NightMusicAction) => {
    const current = facts()
    if (!current || !action.audio) return null
    return nightAudioEligibility(
      { ...current, signedIn: accountHeld() },
      uvrProcessingMode(),
      action.audio.target,
    )
  }
  /** One word on all of them, said once above them. A lone choice has it
   *  under its own button, unless there is something to press about it. */
  const sharedAccess = createMemo(() => {
    const choices = actions().map((action) =>
      action.unavailable === undefined ? access(action) : null,
    )
    const first = choices[0]
    return first &&
      (choices.length > 1 || first.recovery !== undefined) &&
      choices.every(
        (choice) =>
          choice?.message === first.message &&
          choice?.recovery === first.recovery,
      )
      ? first
      : null
  })
  const chooseMode = (mode: 'local' | 'server') => {
    auto = false
    try {
      setUvrProcessingMode(mode)
    } catch {
      setPreferenceNotice(
        'This browser could not remember the processing method. Enable local storage and try again.',
      )
    }
  }
  const remember = (next: ReturnType<typeof preferences>) => {
    setPreferences(next)
    if (!saveNightAudioPreferences(props.controller.room, next))
      setPreferenceNotice(
        'This choice works for this visit, but could not be remembered on this device.',
      )
  }
  const run = (action: NightMusicAction) => {
    auto = false
    remember({
      ...preferences(),
      output: action.audio?.target === 'vocals' ? 'vocals' : 'band',
    })
    void props.controller.run(action, uvrProcessingMode())
  }
  const recover = (section: NonNullable<NightAudioEligibility['recovery']>) => {
    auto = false
    if (section === 'retry') checkAgain()
    else if (section === 'cloud') chooseMode('server')
    else props.controller.resolveAccess(section)
  }
  createEffect(() => {
    if (!auto || !facts() || !uvrProcessingModeKnown()) return
    auto = false
    const automaticMode = entryMode ?? uvrProcessingMode()
    const action = actions().find((item) =>
      automaticOutput === 'vocals'
        ? item.audio?.target === 'vocals'
        : item.audio?.target !== 'vocals',
    )
    if (
      action &&
      action.unavailable === undefined &&
      props.controller.blockedReason() === null &&
      uvrProcessingMode() === automaticMode &&
      currentAccountId() === automaticAccount &&
      access(action)?.available === true
    )
      void props.controller.run(action, automaticMode)
    else
      setPreferenceNotice('Auto-separation unavailable. Choose another option.')
  })

  /** On an iPhone or iPad: what our servers still need before a picked song can
   *  be separated there, an account or credits. Null while a choice can run,
   *  and for a band split, which is our servers' on every device. */
  const needs = createMemo(() => {
    if (IS_NATIVE_BUILD || splitsHere()) return null
    if (!actions().some((action) => action.audio?.target === 'vocals'))
      return null
    const choices = actions().map(access)
    if (choices.some((choice) => choice?.available === true)) return null
    return (
      choices.find(
        (choice) =>
          choice?.recovery === 'account' || choice?.recovery === 'credits',
      ) ?? null
    )
  })
  const [cost, setCost] = createSignal<SongPrice | null>(null)
  createEffect(() => {
    const file = props.controller.file()
    setCost(null)
    if (needs() === null || file === null) return
    void creditsForSong(file).then(setCost)
  })
  const checking = () => facts() === undefined && failure() === ''
  /** The filled button: the first choice that can run, or will once the check
   *  is back. With none, it is the press that opens the way to one. */
  const main = createMemo(() =>
    props.controller.leads()
      ? actions().find(
          (action) =>
            action.unavailable === undefined &&
            (checking() || access(action)?.available === true),
        )
      : undefined,
  )
  const opens = () => props.controller.leads() && main() === undefined
  const note = (action: NightMusicAction): string => {
    const own = sharedAccess() ? '' : (access(action)?.message ?? '')
    return action.unavailable ?? (own === '' ? action.detail : own)
  }

  return (
    <section class={styles.audioChoices} aria-label="Audio preparation options">
      {IS_NATIVE_BUILD ? null : (
        <Show when={needs()}>
          {(way) => (
            <SongNeedsServer
              signedIn={way().recovery !== 'account'}
              balance={facts()?.balance ?? null}
              cost={
                way().cost === undefined
                  ? cost()
                  : { credits: way().cost!, from: false }
              }
              onSignIn={() => recover('account')}
              onGetCredits={() => recover('credits')}
              onSeparate={checkAgain}
              onExample={props.controller.example()}
              mainClass={`${shared.pill} ${shared.main}`}
              buttonClass={shared.pill}
            />
          )}
        </Show>
      )}
      <Show when={splitsHere() && !unasked()}>
        <div
          class={styles.method}
          data-mode={uvrProcessingMode()}
          role="group"
          aria-label="Processing method"
        >
          <button
            type="button"
            aria-pressed={uvrProcessingMode() === 'local'}
            onClick={() => chooseMode('local')}
          >
            <Cpu />
            <span>
              <strong>Local</strong>
              <small>Free · on this device</small>
            </span>
          </button>
          <button
            type="button"
            aria-pressed={uvrProcessingMode() === 'server'}
            onClick={() => chooseMode('server')}
          >
            <Cloud />
            <span>
              <strong>Cloud</strong>
              <small>
                {accountHeld() ? 'GPU · uses credits' : 'Sign-in required'}
              </small>
            </span>
          </button>
        </div>
      </Show>
      <Show when={splitsHere()}>
        <p class={styles.methodNote}>
          {uvrProcessingMode() === 'local'
            ? 'First use downloads the separation model.'
            : 'Audio uploads to our cloud GPU for processing.'}
        </p>
      </Show>
      <Show when={failure()}>
        <div class={styles.access} role="alert">
          <span class={styles.failure}>{failure()}</span>
          <button
            class={shared.pill}
            classList={{ [shared.main]: opens() }}
            type="button"
            onClick={checkAgain}
          >
            Retry check
          </button>
        </div>
      </Show>
      <Show when={checking()}>
        <p class={`${shared.notice} ${shared.late}`} role="status">
          Checking saved parts and preparation options…
        </p>
      </Show>
      <Show when={needs() === null && sharedAccess()?.message}>
        <div class={styles.access} role="status">
          <span>{sharedAccess()!.message}</span>
          <Show when={sharedAccess()!.recovery}>
            {(recovery) => (
              <RecoveryButton
                recovery={recovery()}
                main={opens()}
                onRecover={recover}
              />
            )}
          </Show>
        </div>
      </Show>
      <Show when={needs() === null && !unasked() && props.controller.file()}>
        <div class={styles.autoChoice}>
          <MercuryCheckbox
            checked={automatic()}
            onChange={(checked) => {
              auto = false
              remember({
                ...preferences(),
                auto: checked,
                cloud: uvrProcessingMode() === 'server',
              })
            }}
          >
            {/* Ticked, it uploads and spends credits with no further press. */}
            {uvrProcessingMode() === 'local'
              ? 'Automatically separate new songs'
              : 'Automatically separate new songs in the cloud'}
          </MercuryCheckbox>
        </div>
      </Show>
      <Show when={preferenceNotice()}>
        <p class={shared.notice} role="status">
          {preferenceNotice()}
        </p>
      </Show>
      <div class={shared.actions} hidden={needs() !== null}>
        <For each={actions()}>
          {(action, index) => (
            <NightMusicActionButton
              label={action.label}
              note={note(action)}
              main={main()?.id === action.id}
              disabled={
                access(action)?.available !== true ||
                action.unavailable !== undefined ||
                props.controller.blockedReason() !== null
              }
              onPress={() => run(action)}
            >
              <Show when={!sharedAccess() && access(action)?.recovery}>
                {(recovery) => (
                  <RecoveryButton
                    recovery={recovery()}
                    main={opens() && index() === 0}
                    onRecover={recover}
                  />
                )}
              </Show>
            </NightMusicActionButton>
          )}
        </For>
      </div>
    </section>
  )
}

function RecoveryButton(props: {
  recovery: NonNullable<NightAudioEligibility['recovery']>
  /** Filled, where it is the only press that leads on. */
  main: boolean
  onRecover: (recovery: NonNullable<NightAudioEligibility['recovery']>) => void
}) {
  return (
    <button
      class={props.main ? `${shared.pill} ${shared.main}` : shared.link}
      type="button"
      onClick={() => props.onRecover(props.recovery)}
    >
      {props.recovery === 'account'
        ? 'Sign in'
        : props.recovery === 'credits'
          ? 'Get credits'
          : props.recovery === 'cloud'
            ? 'Use Cloud'
            : 'Retry check'}
    </button>
  )
}
