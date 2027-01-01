import type { Accessor, Component, JSX } from 'solid-js'
import { Show } from 'solid-js'
import type { MicInsight } from '@/features/mic-feedback/useMicInsights'
import { dismissMicOffHint } from '@/features/mic-feedback/useMicInsights'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { MIC_INSIGHT_HINT } from './mic-insight-hint.messages'

const BASE_STYLE: JSX.CSSProperties = {
  display: 'flex',
  'align-items': 'center',
  gap: '0.45rem',
  padding: '0.2rem 0.8rem',
  'max-width': '90%',
  // Round ends on one line, and a box with soft corners on two or three.
  'border-radius': '14px',
  // A fixed fill, with the dark stage's ink (DARK_PILL below).
  background: 'rgba(20, 20, 24, 0.92)',
  color: 'var(--text-primary, #eee)',
  'font-size': '0.78rem',
  'pointer-events': 'none',
  border: '1px solid var(--warning, rgba(220, 160, 0, 0.7))',
  'box-shadow': '0 1px 8px rgba(0, 0, 0, 0.35)',
}

/**
 * The pill is dark in every app theme, so it takes the dark stage's palette
 * (`mp-dark-stage`, dark-stage.css) for its words and its link: it sits on
 * the notes canvas, which stays dark in the light theme too, and the light
 * theme's ink on its fill read 1.04:1 (Singing, at 1440x900 and 390x844).
 */
const DARK_PILL = 'mic-insight-hint mp-dark-stage'

/**
 * Where the pill stands over a page's notes: `top` or `bottom` from the edge,
 * in the middle, no wider than its words. Where the stage is narrower than
 * they are, they take a second line: on one line they ran off a phone's
 * screen, and "Don't show again" with them. `right` keeps it clear of what
 * stands at that side.
 */
export const overTheNotes = (
  at: Pick<JSX.CSSProperties, 'top' | 'bottom' | 'right'>,
): JSX.CSSProperties => ({
  position: 'absolute',
  left: '8px',
  right: '8px',
  width: 'fit-content',
  'max-width': 'none',
  margin: '0 auto',
  'z-index': '6',
  ...at,
})

interface MicInsightHintProps {
  message: Accessor<string>
  insight?: Accessor<MicInsight>
  style?: JSX.CSSProperties
  class?: string
}

/**
 * Subtle mic-feedback pill, shown when `message()` is non-empty. Tab-agnostic:
 * pass the message from a {@link useMicInsights} hook and position it within the
 * host with `style` ({@link overTheNotes}, or in the page's flow). Used across
 * Singing, Karaoke, Piano, Guitar, and Jam.
 *
 * Pass `insight` as well to make the persistent mic-off hint dismissible: it
 * renders a "Don't show again" control that silences that hint everywhere.
 */
function WebMicInsightHint(props: MicInsightHintProps): JSX.Element {
  const dismissible = () => props.insight?.() === 'mic-off'
  return (
    <Show when={props.message() !== ''}>
      <div
        class={`${DARK_PILL} ${props.class ?? ''}`}
        role="status"
        aria-live="polite"
        style={{
          ...BASE_STYLE,
          ...(props.style ?? {}),
          // The dismiss control needs clicks; plain hints stay click-through.
          'pointer-events': dismissible() ? 'auto' : 'none',
        }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          style={{ 'flex-shrink': '0' }}
        >
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          <line x1="12" y1="19" x2="12" y2="23" />
        </svg>
        <span style={{ 'text-wrap': 'pretty' }}>
          <span
            style={{ 'margin-inline-end': dismissible() ? '0.45rem' : '0' }}
          >
            {props.message()}
          </span>
          <Show when={dismissible()}>
            {/* In the line, behind the last word. Its padding is a finger's
                room, and the margin takes it back out of the pill's size. */}
            <button
              type="button"
              onClick={dismissMicOffHint}
              style={{
                background: 'none',
                border: 'none',
                padding: '0.5rem 0.3rem',
                margin: '-0.5rem -0.3rem',
                color: 'var(--text-secondary, #aaa)',
                'font-size': '0.72rem',
                'text-decoration': 'underline',
                cursor: 'pointer',
              }}
            >
              {MIC_INSIGHT_HINT.dontShowAgain}
            </button>
          </Show>
        </span>
      </div>
    </Show>
  )
}

/**
 * The website's stages have it. The app's rooms say what the microphone hears
 * in their own places, and its Karaoke sings on the full-screen stage alone,
 * where the mixer draws no pill. But the mixer is compiled in, and so are two
 * screens the app never opens, Jam's and the challenge's, so there the
 * constant leaves nothing of it (src/lib/native-build.ts).
 */
export const MicInsightHint: Component<MicInsightHintProps> = IS_NATIVE_BUILD
  ? () => null
  : WebMicInsightHint
