// Decorative reel motion stays independent of capture, monitoring and their clocks.
import { createSignal, onCleanup, onMount, Show } from 'solid-js'
import styles from './GuitarRecorderArtwork.module.css'
import { MELODY_RECORDER_ART } from './GuitarRecordingGallery'

export const RECORDER_REEL_LOOP = '/guitar-night/melody-recorder-reels-v1.mp4'

function RecorderLoop(props: { onFailure(): void }) {
  let video!: HTMLVideoElement
  let disposed = false
  const fail = () => {
    if (!disposed) props.onFailure()
  }
  const [playing, setPlaying] = createSignal(false)
  onMount(() => {
    video.muted = true
    const request = new AbortController()
    let film: string | null = null
    onCleanup(() => {
      disposed = true
      request.abort()
      video.pause()
      video.removeAttribute('src')
      video.load()
      if (film !== null) URL.revokeObjectURL(film)
    })
    // Safari asks for a film in parts, and our assets come only whole, so the
    // 41 KB are fetched first and played from memory.
    const start = async (): Promise<void> => {
      const response = await fetch(RECORDER_REEL_LOOP, {
        signal: request.signal,
      })
      if (!response.ok) throw new Error(`Reel film: ${response.status}`)
      const bytes = await response.blob()
      if (disposed) return
      film = URL.createObjectURL(bytes)
      video.src = film
      await video.play()
    }
    // This never participates in the Record promise. An obsolete play result
    // cannot restart a removed element or mutate the next recording's artwork.
    void start().catch(fail)
  })
  return (
    <video
      ref={video}
      class={styles.reels}
      data-playing={playing()}
      width="384"
      height="384"
      muted
      loop
      playsinline
      preload="none"
      disablepictureinpicture
      tabIndex={-1}
      onPlaying={() => setPlaying(true)}
      onWaiting={() => setPlaying(false)}
      onError={fail}
    />
  )
}

export function GuitarRecorderArtwork(props: { recording: boolean }) {
  let artwork!: HTMLSpanElement
  const [motionAllowed, setMotionAllowed] = createSignal(false)
  const [visible, setVisible] = createSignal(false)
  const [inView, setInView] = createSignal(false)
  const [failed, setFailed] = createSignal(false)

  onMount(() => {
    // Without masking support the movie's opaque canvas must never be shown.
    if (
      typeof CSS === 'undefined' ||
      typeof CSS.supports !== 'function' ||
      !CSS.supports('mask-image', 'url("")')
    )
      return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => setMotionAllowed(!preference.matches)
    const updateVisibility = () =>
      setVisible(document.visibilityState === 'visible')
    updateMotion()
    updateVisibility()
    preference.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', updateVisibility)
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver((entries) => {
            setInView(entries.some((entry) => entry.isIntersecting))
          })
    if (observer === null) setInView(true)
    else observer.observe(artwork)
    onCleanup(() => {
      preference.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', updateVisibility)
      observer?.disconnect()
    })
  })

  return (
    <span ref={artwork} class={styles.artwork} aria-hidden="true">
      <img src={MELODY_RECORDER_ART} width="128" height="128" alt="" />
      <Show
        when={
          props.recording &&
          motionAllowed() &&
          visible() &&
          inView() &&
          !failed()
        }
      >
        <RecorderLoop onFailure={() => setFailed(true)} />
      </Show>
    </span>
  )
}
