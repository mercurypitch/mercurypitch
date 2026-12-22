// ============================================================
// What a share card holds, and what is said of it in words
// ============================================================
//
// The card's payload and the two things said beside the picture: its
// description, for a screen reader, and how an export ended, for the live
// region under the sheet. share-card.ts draws the card and hands it on, and
// passes these types on to whoever imports it. Nothing here imports it back.

export interface ProgressShareFact {
  /** Short measured value, for example `4 weeks` or `91%`. */
  value: string
  /** Plain-language meaning, for example `in a row` or `accuracy`. */
  label: string
}

export interface ProgressPitchPoint {
  /** Elapsed seconds (or another consistent real time unit). */
  time: number
  /** Measured MIDI pitch. `null` marks an unvoiced gap. */
  pitch: number | null
}

export interface ProgressPitchTrace {
  /**
   * A real recorded trace. The renderer samples this to a bounded number of
   * canvas segments; it never synthesizes a replacement trace.
   */
  points: readonly ProgressPitchPoint[]
  /** Plain-language equivalent for the visual trace. */
  description: string
}

/**
 * Semantic share payload. Callers own the evidence and wording: this module
 * deliberately does not import private badge, grant, or aggregate engines.
 */
export interface ProgressShareMoment {
  claim: string
  facts: readonly ProgressShareFact[]
  context?: string | null
  period?: string | null
  /** Privacy-safe by omission. A handle is rendered only when supplied. */
  handle?: string | null
  /** Omit when there is no real saved trace; no placeholder graph is drawn. */
  trace?: ProgressPitchTrace | null
  /** The line over the claim, drawn spaced out; "One moment" when absent. */
  kicker?: string | null
  /** The bare address at the foot (card-renderer.ts says why bare). */
  site?: string | null
}

export type ProgressShareOutcome =
  | 'shared'
  | 'downloaded'
  | 'dismissed'
  | 'failed'

/** Ready to bind to a role=status/alert live region in the share composer. */
export interface ProgressShareExportStatus {
  outcome: ProgressShareOutcome
  delivered: boolean
  isError: boolean
  role: 'status' | 'alert'
  live: 'polite' | 'assertive'
  message: string
}

export function cleanText(value: string | null | undefined): string {
  return value?.trim() ?? ''
}

/**
 * The card in words. `traceIsDrawn` is the renderer's to say: a trace too
 * short to be a line is not drawn, and not described either.
 */
export function describeCard(
  moment: ProgressShareMoment,
  traceIsDrawn: boolean,
): string {
  const sections: string[] = []
  const claim = cleanText(moment.claim)
  if (claim !== '') sections.push(claim)
  const context = cleanText(moment.context)
  if (context !== '') sections.push(context)
  const facts = moment.facts
    .filter(
      (fact) => cleanText(fact.value) !== '' && cleanText(fact.label) !== '',
    )
    .slice(0, 3)
    .map((fact) => `${cleanText(fact.value)} ${cleanText(fact.label)}`)
  if (facts.length > 0) sections.push(facts.join(', '))
  if (traceIsDrawn) {
    const traceDescription = cleanText(moment.trace?.description)
    if (traceDescription !== '') sections.push(traceDescription)
  }
  const period = cleanText(moment.period)
  if (period !== '') sections.push(period)
  const handle = cleanText(moment.handle)
  if (handle !== '') sections.push(`Shared as ${handle}`)
  sections.push('Mercury Pitch Progress')
  return sections.join('. ')
}

export function statusFor(
  outcome: Exclude<ProgressShareOutcome, 'failed'>,
): ProgressShareExportStatus {
  if (outcome === 'shared') {
    return {
      outcome,
      delivered: true,
      isError: false,
      role: 'status',
      live: 'polite',
      message: 'Progress card shared.',
    }
  }
  if (outcome === 'downloaded') {
    return {
      outcome,
      delivered: true,
      isError: false,
      role: 'status',
      live: 'polite',
      message: 'Progress card downloaded.',
    }
  }
  return {
    outcome,
    delivered: false,
    isError: false,
    role: 'status',
    live: 'polite',
    message: 'Share sheet closed. Nothing was shared or downloaded.',
  }
}

export const FAILED_STATUS: ProgressShareExportStatus = {
  outcome: 'failed',
  delivered: false,
  isError: true,
  role: 'alert',
  live: 'assertive',
  message: 'The progress card could not be exported. Please try again.',
}
