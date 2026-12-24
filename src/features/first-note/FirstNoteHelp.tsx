// ============================================================
// First note's "?": what the room is, and what a song needs for it
// ============================================================
//
// The room's "?" (the bar's, RoomShell.tsx ShellBarEnd `help`, before the
// demo's own) opens this sheet: what a round is, in four steps, with "See
// how it works" to watch Merc sing one (demo/), and what makes a place in a
// song where the band can stop and ask for the note (entry-rules.ts), in
// plain words. The owner's ask (1 Nov 2026): a singer whose song sits out
// should be able to tell why from here, and the Songs sheet's "i" on that
// song says it with the song's own counts.
//
// The words carry the rules' numbers as plain words, not their constants:
// the rules load only with a read (own-song-read.ts), never with the room.
// FirstNoteHelp.test.tsx holds the two together.

import type { JSX } from 'solid-js'
import { For, Show } from 'solid-js'
import { DEMO_WORDS } from '@/components/demo-kit/demo-words'
import { Play, X } from '@/components/icons'
import { Sheet } from '@/components/mobile/Sheet'
import { NoteBLine } from '@/components/NoteBLine'
import { FIRST_NOTE_HELP } from './first-note-help.messages'
import { OWN_SONG_MIN_ENTRIES } from './first-note-rules'
import styles from './FirstNoteHelp.module.css'

/** A round, in the order it goes, in the app's language. */
function round(): readonly string[] {
  return [
    FIRST_NOTE_HELP.roundBand,
    FIRST_NOTE_HELP.roundStop,
    FIRST_NOTE_HELP.roundSing,
    FIRST_NOTE_HELP.roundHold,
  ]
}

/** What a place to come in needs: a name and its plain words. */
function needs(): ReadonlyArray<readonly [string, string]> {
  return [
    [FIRST_NOTE_HELP.pauseName, FIRST_NOTE_HELP.pauseLine],
    [FIRST_NOTE_HELP.clearName, FIRST_NOTE_HELP.clearLine],
    [FIRST_NOTE_HELP.sureName, FIRST_NOTE_HELP.sureLine],
  ]
}

export interface FirstNoteHelpProps {
  isOpen: boolean
  close: () => void
  /** "See how it works": the room's demo, from the start; none without one. */
  onWatch?: () => void
}

export function FirstNoteHelp(props: FirstNoteHelpProps): JSX.Element {
  return (
    <Sheet
      isOpen={props.isOpen}
      close={() => props.close()}
      ariaLabel={FIRST_NOTE_HELP.title}
    >
      <div class={styles.sheet} data-testid="first-note-help-sheet">
        <div class={styles.head}>
          <div>
            <h2 class={styles.title}>{FIRST_NOTE_HELP.title}</h2>
            <p class={styles.sub}>{FIRST_NOTE_HELP.lead}</p>
          </div>
          <button
            type="button"
            class={styles.close}
            onClick={() => props.close()}
            aria-label={FIRST_NOTE_HELP.close}
          >
            <X />
          </button>
        </div>

        <ol class={styles.steps}>
          <For each={round()}>
            {(step, i) => (
              <li>
                <span class={styles.step} aria-hidden="true">
                  {i() + 1}
                </span>
                <span>{step}</span>
              </li>
            )}
          </For>
        </ol>

        <Show when={props.onWatch}>
          {(watch) => (
            <button
              type="button"
              class={styles.watch}
              onClick={() => watch()()}
              data-testid="first-note-help-watch"
            >
              <Play />
              <span>{DEMO_WORDS.cardTitle}</span>
            </button>
          )}
        </Show>

        <section class={styles.section} aria-labelledby="first-note-help-needs">
          <h3 id="first-note-help-needs" class={styles.sectionHead}>
            {FIRST_NOTE_HELP.needsTitle}
          </h3>
          <p class={styles.line}>{FIRST_NOTE_HELP.needsLead}</p>
          <ul class={styles.needs}>
            <For each={needs()}>
              {([name, words]) => (
                <li>
                  <span class={styles.needName}>{name}</span>
                  <span class={styles.line}>{words}</span>
                </li>
              )}
            </For>
          </ul>
          <p class={styles.line} data-testid="first-note-help-few">
            {FIRST_NOTE_HELP.few(OWN_SONG_MIN_ENTRIES)}
          </p>
        </section>

        <NoteBLine class={styles.line} />
      </div>
    </Sheet>
  )
}
