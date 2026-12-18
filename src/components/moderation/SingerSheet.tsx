// ============================================================
// SingerSheet — report a singer, or block one
// ============================================================
//
// Slice 4b of docs/plans/native-more-and-community.md: what App Store
// guideline 1.2 and Play's user-generated content policy ask wherever an
// app shows what other singers post. Opened on one singer from a board's
// "..." (singer-sheet-store.ts), it offers Report and Block. Report asks a
// reason from the worker's own list (report-rules.ts) and an optional note;
// Block says what it does before it does it. The contact form sits under
// the report and its answer, for whatever a report cannot say.
//
// Built on the kit's Sheet, so the one sheet serves the web's chrome and
// the phone's shell, in the app's tokens for light and dark. Escape closes
// it (the Sheet's focus trap), and so does the phone's Back
// (shell-navigation.ts). Each pane change hands the focus to its title, and
// a close hands it back to the board, at the place the sheet was opened
// from, whatever became of that row (sheet-focus.ts). The flow is
// singer-sheet-flow.ts; the words are singer-sheet-copy.ts, which reads
// them from singer-sheet.messages.ts.

import type { JSX } from 'solid-js'
import { createEffect, For, Match, on, Show, Switch } from 'solid-js'
import { AlertTriangle, ChevronLeft, X } from '@/components/icons'
import { Sheet } from '@/components/mobile/Sheet'
import { REPORT_NOTE_MAX, REPORT_REASONS, } from '@/db/services/moderation-service'
import type { SingerSheetSubject } from '@/stores/singer-sheet-store'
import { closeSingerSheet, takeSingerSheetOpener, } from '@/stores/singer-sheet-store'
import { returnFocus, stopReturningFocus } from './sheet-focus'
import { SINGER_SHEET } from './singer-sheet.messages'
import { noteCount, paneTitle, problemWords, REASON_WORDS, reportContactUrl, suspendedContactUrl, } from './singer-sheet-copy'
import type { SingerSheetFlow } from './singer-sheet-flow'
import { createSingerSheetFlow } from './singer-sheet-flow'
import styles from './SingerSheet.module.css'

const NOTE_ID = 'singer-report-note'
const COUNT_ID = 'singer-report-count'

export interface SingerSheetProps {
  /** Opens the app's own sign-in, where the host has one to open. */
  onSignIn?: () => void
}

interface PaneProps {
  flow: SingerSheetFlow
  subject: SingerSheetSubject
  onSignIn?: () => void
}

/** A line that ends in the contact form. */
function ContactLink(props: { lead: string; href: string }): JSX.Element {
  return (
    <p class={styles.contact}>
      <span>{props.lead}</span>
      <a
        class={styles.contactLink}
        href={props.href}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="singer-contact"
      >
        {SINGER_SHEET.contactUs}
      </a>
    </p>
  )
}

/** "Need to tell us more? Contact us": the contact form, about a report. */
function ContactLine(props: { subject: SingerSheetSubject }): JSX.Element {
  const href = (): string => {
    const target = props.subject.report ?? {
      kind: 'user' as const,
      id: props.subject.userId,
    }
    return reportContactUrl(props.subject.displayName, target.kind, target.id)
  }
  return <ContactLink lead={SINGER_SHEET.tellUsMore} href={href()} />
}

function SignInButton(props: { onSignIn?: () => void }): JSX.Element {
  return (
    <Show when={props.onSignIn}>
      {(signIn) => (
        <button
          type="button"
          class={styles.primary}
          data-testid="singer-sign-in"
          onClick={() => {
            closeSingerSheet()
            // Back on the board before the sign-in opens, so the sign-in
            // hands the focus back there when it closes.
            const opener = takeSingerSheetOpener()
            if (opener !== null) returnFocus(opener)
            signIn()()
          }}
        >
          {SINGER_SHEET.signIn}
        </button>
      )}
    </Show>
  )
}

function ChoosePane(props: PaneProps): JSX.Element {
  return (
    <div class={styles.options}>
      <button
        type="button"
        class={styles.option}
        data-testid="singer-choose-report"
        onClick={() => props.flow.go('report')}
      >
        <span class={styles.optionText}>
          <span class={styles.optionName}>{SINGER_SHEET.report}</span>
          <span class={styles.optionSub}>{SINGER_SHEET.reportLine}</span>
        </span>
        <span class={styles.chevron} aria-hidden="true">
          <ChevronLeft />
        </span>
      </button>
      <button
        type="button"
        class={styles.option}
        data-testid="singer-choose-block"
        onClick={() => props.flow.go('block')}
      >
        <span class={styles.optionText}>
          <span class={styles.optionName}>{SINGER_SHEET.block}</span>
          <span class={styles.optionSub}>{SINGER_SHEET.blockLine}</span>
        </span>
        <span class={styles.chevron} aria-hidden="true">
          <ChevronLeft />
        </span>
      </button>
    </div>
  )
}

function ReportPane(props: PaneProps): JSX.Element {
  return (
    <form
      class={styles.form}
      onSubmit={(event) => {
        event.preventDefault()
        void props.flow.sendReport()
      }}
    >
      <fieldset class={styles.reasons}>
        <legend class={styles.legend}>{SINGER_SHEET.reasons}</legend>
        <For each={REPORT_REASONS}>
          {(value) => (
            <label class={styles.reason}>
              <input
                type="radio"
                name="singer-report-reason"
                value={value}
                checked={props.flow.reason() === value}
                onChange={() => props.flow.setReason(value)}
              />
              <span>{REASON_WORDS[value]}</span>
            </label>
          )}
        </For>
      </fieldset>
      <label class={styles.noteLabel} for={NOTE_ID}>
        {SINGER_SHEET.noteLabel}
      </label>
      <textarea
        id={NOTE_ID}
        class={styles.note}
        rows={3}
        maxLength={REPORT_NOTE_MAX}
        value={props.flow.note()}
        aria-describedby={COUNT_ID}
        onInput={(event) => props.flow.setNote(event.currentTarget.value)}
      />
      <span id={COUNT_ID} class={styles.count}>
        {noteCount(props.flow.note())}
      </span>
      {/* Not `disabled` while the report is out: a disabled button drops
          the focus it has. */}
      <button
        type="submit"
        class={styles.primary}
        disabled={props.flow.reason() === null}
        aria-disabled={props.flow.busy() ? 'true' : undefined}
        data-testid="singer-report-send"
      >
        {props.flow.busy() ? SINGER_SHEET.sending : SINGER_SHEET.send}
      </button>
      <ContactLine subject={props.subject} />
    </form>
  )
}

/** A report's answer: sent now, or one already with us. */
function SentPane(props: {
  subject: SingerSheetSubject
  words: string
}): JSX.Element {
  return (
    <>
      <p class={styles.body} data-testid="singer-sent">
        {props.words}
      </p>
      <ContactLine subject={props.subject} />
      <button type="button" class={styles.primary} onClick={closeSingerSheet}>
        {SINGER_SHEET.done}
      </button>
    </>
  )
}

function BlockPane(props: PaneProps): JSX.Element {
  return (
    <>
      <p class={styles.body}>{SINGER_SHEET.blockWords}</p>
      <button
        type="button"
        class={styles.danger}
        aria-disabled={props.flow.busy() ? 'true' : undefined}
        data-testid="singer-block-confirm"
        onClick={() => void props.flow.block()}
      >
        {props.flow.busy()
          ? SINGER_SHEET.blocking
          : SINGER_SHEET.blockName({ name: props.subject.displayName })}
      </button>
      <button
        type="button"
        class={styles.secondary}
        onClick={() => props.flow.go('choose')}
      >
        {SINGER_SHEET.cancel}
      </button>
    </>
  )
}

function BlockedPane(): JSX.Element {
  return (
    <>
      <p class={styles.body} data-testid="singer-blocked">
        {SINGER_SHEET.blockWords}
      </p>
      <button type="button" class={styles.primary} onClick={closeSingerSheet}>
        {SINGER_SHEET.done}
      </button>
    </>
  )
}

function AccountPane(props: PaneProps): JSX.Element {
  return (
    <>
      <p class={styles.body} data-testid="singer-account">
        {problemWords('report', 'account', props.subject.displayName).body}
      </p>
      <SignInButton onSignIn={props.onSignIn} />
      <ContactLine subject={props.subject} />
    </>
  )
}

function ProblemPane(props: PaneProps): JSX.Element {
  const words = () => {
    const last = props.flow.failed()
    return last === null
      ? null
      : problemWords(last.action, last.problem, props.subject.displayName)
  }
  return (
    <Show when={words()}>
      {(said) => (
        <>
          <div class={styles.warn} role="alert" data-testid="singer-problem">
            <AlertTriangle />
            <p>{said().body}</p>
          </div>
          <Show when={said().retry !== null}>
            <button
              type="button"
              class={styles.primary}
              aria-disabled={props.flow.busy() ? 'true' : undefined}
              data-testid="singer-retry"
              onClick={() => props.flow.retry()}
            >
              {SINGER_SHEET.tryAgain}
            </button>
          </Show>
          <Show when={said().signIn}>
            <SignInButton onSignIn={props.onSignIn} />
          </Show>
          <Show when={said().contact === 'report'}>
            <ContactLine subject={props.subject} />
          </Show>
          <Show when={said().contact === 'account'}>
            <ContactLink
              lead={SINGER_SHEET.aboutAccount}
              href={suspendedContactUrl()}
            />
          </Show>
          <button
            type="button"
            class={styles.secondary}
            onClick={closeSingerSheet}
          >
            {SINGER_SHEET.close}
          </button>
        </>
      )}
    </Show>
  )
}

export function SingerSheet(props: SingerSheetProps): JSX.Element {
  let title: HTMLHeadingElement | undefined
  const flow = createSingerSheetFlow(() => {
    // After the pane has drawn: the title is the same element, its words
    // the new pane's, and a screen reader reads them as it takes the focus.
    queueMicrotask(() => title?.focus({ preventScroll: true }))
  })
  const name = (): string => flow.subject()?.displayName ?? ''
  const canGoBack = (): boolean =>
    flow.pane() === 'block' || flow.pane() === 'report'

  // Closed: the focus goes back to the board, once the sheet has gone and
  // the board has drawn what the sheet did. Opened: a close before this
  // one stops putting it back.
  createEffect(
    on(
      flow.subject,
      (subject) => {
        if (subject !== null) {
          stopReturningFocus()
          return
        }
        queueMicrotask(() => {
          const opener = takeSingerSheetOpener()
          if (opener !== null) returnFocus(opener)
        })
      },
      { defer: true },
    ),
  )

  return (
    <Sheet
      isOpen={flow.subject() !== null}
      close={closeSingerSheet}
      ariaLabel={SINGER_SHEET.sheetName({ name: name() })}
    >
      <Show when={flow.subject()}>
        {(subject) => (
          <div
            class={styles.sheet}
            data-testid="singer-sheet"
            data-pane={flow.pane()}
          >
            <div class={styles.head}>
              <Show
                when={canGoBack()}
                fallback={<span class={styles.spacer} />}
              >
                <button
                  type="button"
                  class={styles.iconButton}
                  aria-label={SINGER_SHEET.back}
                  data-testid="singer-back"
                  onClick={() => flow.go('choose')}
                >
                  <ChevronLeft />
                </button>
              </Show>
              <h2 ref={title} class={styles.title} tabindex="-1">
                {paneTitle(flow.pane(), name(), flow.failed())}
              </h2>
              <button
                type="button"
                class={styles.iconButton}
                aria-label={SINGER_SHEET.close}
                data-testid="singer-close"
                onClick={closeSingerSheet}
              >
                <X />
              </button>
            </div>
            <Switch>
              <Match when={flow.pane() === 'choose'}>
                <ChoosePane flow={flow} subject={subject()} />
              </Match>
              <Match when={flow.pane() === 'report'}>
                <ReportPane flow={flow} subject={subject()} />
              </Match>
              <Match when={flow.pane() === 'sent'}>
                <SentPane subject={subject()} words={SINGER_SHEET.sent} />
              </Match>
              <Match when={flow.pane() === 'already'}>
                <SentPane subject={subject()} words={SINGER_SHEET.already} />
              </Match>
              <Match when={flow.pane() === 'block'}>
                <BlockPane flow={flow} subject={subject()} />
              </Match>
              <Match when={flow.pane() === 'blocked'}>
                <BlockedPane />
              </Match>
              <Match when={flow.pane() === 'account'}>
                <AccountPane
                  flow={flow}
                  subject={subject()}
                  onSignIn={props.onSignIn}
                />
              </Match>
              <Match when={flow.pane() === 'problem'}>
                <ProblemPane
                  flow={flow}
                  subject={subject()}
                  onSignIn={props.onSignIn}
                />
              </Match>
            </Switch>
          </div>
        )}
      </Show>
    </Sheet>
  )
}
