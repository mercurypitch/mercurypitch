// ============================================================
// DeskView — the mixing desk: one source, three drills.
//
// The desk renders its source once — the user's own song when the
// karaoke library has a finished separation, the house loop
// otherwise — then offers Colour, Weight and Critique as play pads.
// Each drill mounts in its place with a back link to the desk. The
// desk's readings live on this page and the strip's tile; the
// Column never moves for them.
// ============================================================

import type { JSX } from 'solid-js'
import { createEffect, createSignal, Show } from 'solid-js'
import { useEngines } from '@/contexts/EngineContext'
import { DESK_BANDS, DESK_DRILLS } from '@/lib/ear/desk'
import { EAR_DRILLS } from '@/lib/ear/drills.messages'
import { DESK_TIMING } from '@/lib/ear/timing'
import { earPlayerRating, latestThresholdReading } from '@/stores/ear-lab-store'
import type { UvrSession } from '@/stores/uvr-store'
import { ColourDrill } from './ColourDrill'
import { CritiqueDrill } from './CritiqueDrill'
import { renderHouseLoop, renderSongMix, songExcerptStart } from './desk-render'
import type { DeskProgress, DeskSource } from './desk-store'
import { deskSourceState, ensureDeskSource, reportDeskProgress, } from './desk-store'
import { DESK_VIEW } from './desk-view.messages'
import { IconDesk, IconGears, IconLoupe } from './ear-icons'
import { ConsoleNote, ConsoleStack, ConsoleWarning, PlayPad } from './EarStage'
import { FIELD_BOOK } from './field-book.messages'
import { EAR_INSTRUMENTS } from './instruments.messages'
import { MixingDesk } from './MixingDesk'
import { readingText } from './reading-text'
import { EarStage } from './stage-switch'
import { WeightDrill } from './WeightDrill'
import { defaultDeps, loadWildStems, STEM_PHASE_PCT } from './wild-analysis'
import { fieldBookSessions, readingStep, songName, wildReadingState, } from './wild-store'

interface DeskViewProps {
  onBack: () => void
}

type DeskKind = 'colour' | 'weight' | 'critique'

/** The user's newest finished separation as the desk's source, or null. */
export async function songSource(
  ctx: BaseAudioContext,
  session: UvrSession | undefined,
  onProgress?: (progress: DeskProgress) => void,
): Promise<DeskSource | null> {
  if (!session) return null
  const read = wildReadingState(session.sessionId).reading
  // Opening the stems is nearly all of the desk's wait; the mix render that
  // follows is one offline pass over a short excerpt. So the stems phase —
  // reported by loadWildStems on its own 0..STEM_PHASE_PCT scale — takes the
  // first nine tenths of the bar.
  const stems = read
    ? read.stems
    : await loadWildStems(session, defaultDeps(ctx), (pct, detail) =>
        onProgress?.({
          phase: 'stems',
          pct: Math.round((pct / STEM_PHASE_PCT) * 90),
          detail,
        }),
      )
  if (!stems) return null
  onProgress?.({ phase: 'mix', pct: 90 })
  const start = songExcerptStart(
    stems.instrumental.duration,
    DESK_TIMING.songExcerptS,
  )
  const lengthS = Math.min(
    DESK_TIMING.songExcerptS,
    stems.instrumental.duration,
  )
  const buffer = await renderSongMix(
    stems.vocal,
    stems.instrumental,
    start,
    lengthS,
  )
  return {
    buffer,
    get label(): string {
      return songName(session)
    },
  }
}

/** What a song's render is doing: "opening the vocal". */
function renderStep(progress: DeskProgress): string {
  return progress.phase === 'mix' ? DESK_VIEW.mixing : readingStep(progress)
}

export function DeskView(props: DeskViewProps): JSX.Element {
  const { audioEngine } = useEngines()
  const [drill, setDrill] = createSignal<DeskKind | null>(null)
  const state = () => deskSourceState()

  createEffect(() => {
    if (state().status !== 'idle') return
    void (async () => {
      await audioEngine.init()
      const ctx = audioEngine.getAudioContext()
      if (!ctx) return
      await ensureDeskSource({
        song: () => songSource(ctx, fieldBookSessions()[0], reportDeskProgress),
        house: async () => ({
          buffer: await renderHouseLoop(ctx.sampleRate),
          get label(): string {
            return DESK_VIEW.houseLoop
          },
        }),
      }).catch(() => undefined)
    })()
  })

  const status = (): string => {
    const current = state()
    switch (current.status) {
      case 'idle':
        return DESK_VIEW.rendering
      case 'rendering':
        return current.progress === null
          ? DESK_VIEW.rendering
          : DESK_VIEW.renderingAt({
              step: renderStep(current.progress),
              pct: current.progress.pct,
            })
      case 'error':
        return DESK_VIEW.failed
      case 'ready':
        return DESK_VIEW.ready({ source: current.source.label })
    }
  }

  // On a narrow phone a tile's line takes two rows, and they part before the
  // reading, not in it: "3.3 dB", "rating 1012".
  const whole = (reading: string): string => reading.replaceAll(' ', '\u00a0')
  const readingWord = (id: string): string => {
    const reading = latestThresholdReading(id)
    return whole(
      reading
        ? `${readingText(id, reading.value)} ${EAR_DRILLS.shortDecibels}`
        : DESK_VIEW.unmeasured,
    )
  }
  const ratingWord = (): string => {
    const { attempts, rating } = earPlayerRating('desk-critique')
    return whole(
      attempts > 0
        ? FIELD_BOOK.rated({ rating: Math.round(rating) })
        : FIELD_BOOK.unrated,
    )
  }
  const open = (kind: DeskKind) => {
    if (state().status === 'ready') setDrill(kind)
  }

  return (
    <Show
      when={drill() === null || !state().source}
      fallback={
        <Show when={state().source}>
          {(source) => (
            <Show
              when={drill() === 'colour'}
              fallback={
                <Show
                  when={drill() === 'weight'}
                  fallback={
                    <CritiqueDrill
                      source={source()}
                      onBack={() => setDrill(null)}
                    />
                  }
                >
                  <WeightDrill
                    source={source()}
                    onBack={() => setDrill(null)}
                  />
                </Show>
              }
            >
              <ColourDrill source={source()} onBack={() => setDrill(null)} />
            </Show>
          )}
        </Show>
      }
    >
      <EarStage
        drillId="desk"
        name={EAR_INSTRUMENTS.desk}
        mode={DESK_VIEW.underTitle}
        progress={state().source?.label ?? 'rendering'}
        status={status()}
        instrument={() => (
          <MixingDesk
            labels={DESK_BANDS.map((entry) => entry.label)}
            playing={false}
            highlight={0}
            reveal={null}
          />
        )}
        console={() => (
          <ConsoleStack>
            <PlayPad
              label={DESK_DRILLS.colour.name}
              sub={DESK_VIEW.colorTile({ reading: readingWord('desk-colour') })}
              keycap="1"
              icon={<IconLoupe size={20} />}
              disabled={state().status !== 'ready'}
              onClick={() => open('colour')}
            />
            <PlayPad
              label={DESK_DRILLS.weight.name}
              sub={DESK_VIEW.weightTile({
                reading: readingWord('desk-weight'),
              })}
              keycap="2"
              icon={<IconGears size={20} />}
              disabled={state().status !== 'ready'}
              onClick={() => open('weight')}
            />
            <PlayPad
              label={DESK_DRILLS.critique.name}
              sub={DESK_VIEW.critiqueTile({ rating: ratingWord() })}
              keycap="3"
              icon={<IconDesk size={20} />}
              disabled={state().status !== 'ready'}
              onClick={() => open('critique')}
            />
            <Show when={state().status === 'error'}>
              <ConsoleWarning>{status()}</ConsoleWarning>
            </Show>
            <ConsoleNote>{DESK_VIEW.note}</ConsoleNote>
          </ConsoleStack>
        )}
        onBack={props.onBack}
        keys={() => [
          { key: '1', action: () => open('colour') },
          { key: '2', action: () => open('weight') },
          { key: '3', action: () => open('critique') },
        ]}
      />
    </Show>
  )
}
