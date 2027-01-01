// ============================================================
// One song: the rooms' pictures, and the canvas over them
// ============================================================
//
// A room's picture is fetched as the visitor gets near it: its own, and the
// next one's while this one is on. The canvas above is drawn once a frame by
// stage-loop.ts from the song's clock, so the picture follows what is heard.

import { createEffect, createMemo, For, on, onCleanup, onMount } from 'solid-js'
import type { Layout } from './geometry'
import { ONE_SONG } from './one-song.messages'
import styles from './one-song.module.css'
import { MERC_PICTURES, roomPicture } from './room-art'
import type { RoomId } from './rooms'
import { BEAT_SEC, wrap } from './song'
import { createStageLoop, readyCanvas } from './stage-loop'
import type { OneSongControls } from './useOneSong'

export interface RoomPicturesProps {
  room: RoomId
  stops: readonly RoomId[]
  index: number
  layout: Layout
}

const px = (value: number): string => `${Math.round(value * 10) / 10}px`

/** On a phone the stage is the picture's lower half; it fades in from above. */
function stageStyle(layout: Layout): Record<string, string> {
  if (layout.shape !== 'tall') return {}
  const { stage, insets } = layout
  const fade = `linear-gradient(180deg, transparent, #000 ${px(stage.fadeTo - stage.fadeFrom)})`
  return {
    inset: 'auto',
    left: px(stage.x + insets.left),
    top: px(stage.y + insets.top),
    width: px(stage.w),
    height: px(stage.h),
    '-webkit-mask-image': fade,
    'mask-image': fade,
  }
}

/** The pictures of the rooms seen so far and of the next one. */
export function RoomPictures(props: RoomPicturesProps) {
  const tall = createMemo(() => props.layout.shape === 'tall')
  const fetched = new Set<RoomId>()
  const near = createMemo((): RoomId[] => {
    fetched.add(props.room)
    const next = props.stops.at(props.index + 1)
    if (next !== undefined) fetched.add(next)
    return [...fetched]
  })
  return (
    <For each={near()}>
      {(room) => (
        <div
          class={styles.picture}
          data-room={room}
          data-on={room === props.room ? '' : undefined}
          style={{
            'background-image': `url(${roomPicture(room, tall())})`,
            ...(room === 'karaoke' ? stageStyle(props.layout) : {}),
          }}
          aria-hidden="true"
        />
      )}
    </For>
  )
}

export interface SongCanvasProps {
  song: OneSongControls
  layout: Layout
  still: boolean
  /** How loud the voice is right now, 0 to 1, once a frame. */
  onLevel: (level: number) => void
}

/** Merc on the stage, and the notes over everything. */
export function SongCanvas(props: SongCanvasProps) {
  let canvas: HTMLCanvasElement | undefined
  let bob: HTMLSpanElement | undefined
  const loop = createStageLoop()
  const words = createMemo(() => ({
    title: ONE_SONG.song,
    scan: ONE_SONG.scan,
  }))

  createEffect(
    on(
      () => props.song.room(),
      (room) => loop.enter(room, performance.now() / 1000),
    ),
  )

  onMount(() => {
    let frame = 0
    const handleFrame = (): void => {
      frame = requestAnimationFrame(handleFrame)
      if (canvas === undefined) return
      const song = props.song
      const layout = props.layout
      const still = props.still
      props.onLevel(song.hearVoice())
      const clock = song.clock()
      const ctx = readyCanvas(canvas, layout.w, layout.h)
      if (ctx !== null) {
        loop.draw({
          ctx,
          layout,
          play: song.play,
          words: words(),
          now: wrap(clock),
          clock,
          time: performance.now() / 1000,
          still,
        })
      }
      if (bob !== undefined && song.room() === 'karaoke' && !still) {
        const beat = Math.abs(Math.sin((clock / BEAT_SEC) * Math.PI))
        bob.style.transform = `translateY(${px(-beat * (song.singerGone() ? 3 : 9))})`
      }
    }
    frame = requestAnimationFrame(handleFrame)
    onCleanup(() => cancelAnimationFrame(frame))
  })

  /** Merc is the singer: with the singer out he steps aside and listens. */
  const aside = (): string => {
    const { merc } = props.layout
    if (!props.song.singerGone()) return 'none'
    return `translate(${px(merc.aside)}, ${px(merc.h * 0.05)}) scale(0.86)`
  }

  return (
    <>
      <div
        class={styles.merc}
        data-on={
          props.song.room() === 'karaoke' && props.layout.shows.karaoke
            ? ''
            : undefined
        }
        style={{
          left: px(props.layout.merc.x),
          top: px(props.layout.merc.y),
          width: px(props.layout.merc.w),
          height: px(props.layout.merc.h),
          transform: aside(),
        }}
        aria-hidden="true"
      >
        <span ref={bob}>
          <img
            src={MERC_PICTURES.celebrate}
            alt=""
            data-on={props.song.singerGone() ? undefined : ''}
          />
          <img
            src={MERC_PICTURES.listen}
            alt=""
            data-on={props.song.singerGone() ? '' : undefined}
          />
        </span>
      </div>
      <canvas ref={canvas} class={styles.canvas} aria-hidden="true" />
    </>
  )
}
