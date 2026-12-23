// ============================================================
// TV check page — what this TV's browser can do for a party
// ============================================================
//
// Open /party/check?debug=1 in the TV's browser. First it tries what our own songs
// need: sound from the web, sound from memory (how a phone's song plays) and a
// direct connection. Then it plays a control video and a few karaoke uploads
// one by one, muted (muted autoplay needs no key press), and lists what
// YouTube answered. Error 150 on the control as well means YouTube refuses
// this setup, not one channel: that is what an automated browser on the dev PC
// got for every video on 19 Dec 2026.

import { byId, escapeHtml, setText } from './common'
import { localSdp, openLink } from './song-link'

const VIDEOS: { channel: string; id: string }[] = [
  { channel: 'Control: "Me at the zoo"', id: 'jNQXAC9IVRw' },
  { channel: 'KaraFun', id: 'FwSqbmjkusY' },
  { channel: 'KaraFun', id: 'n109foEPjdM' },
  { channel: 'Sing King', id: 'FyNzLpwrROw' },
  { channel: 'Stingray Karaoke', id: 'S73nqgQGgD8' },
  { channel: 'Zoom Karaoke', id: 'R2ZGgzb7c8M' },
  { channel: 'CC Karaoke', id: 'V2__Gla8RWo' },
  { channel: 'Musisi Karaoke', id: 'qIj7G4LtlYE' },
  { channel: 'Karaoke on VEVO', id: 'UytriEzYSg8' },
]
const TIMEOUT_MS = 15000
const results: string[] = VIDEOS.map(() => 'waiting')

function resultClass(result: string): string {
  if (result === 'plays' || result === 'works') return 'ok'
  return /^(error|no)/.test(result) ? 'bad' : ''
}

// ── What our own songs need ──────────────────────────────────

const TONE = '/party/tone.m4a'
const PROBE_MS = 8000

/** Plays a sound for a second. A browser that wants a press gets it. */
function playSound(url: string): Promise<string> {
  const audio = byId<HTMLAudioElement>('check-audio')
  return new Promise((resolve) => {
    const finish = (result: string): void => {
      window.clearTimeout(timer)
      audio.ontimeupdate = audio.onerror = null
      window.removeEventListener('keydown', press)
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      resolve(result)
    }
    let timer = window.setTimeout(() => finish('no sound'), PROBE_MS)
    const press = (): void => {
      setText('device-status', '')
      timer = window.setTimeout(() => finish('no sound'), PROBE_MS)
      play()
    }
    const play = (): void => {
      const playing = audio.play() as Promise<void> | undefined
      if (playing === undefined) return
      playing.catch((error: { name?: string }) => {
        if (error.name !== 'NotAllowedError') return
        window.clearTimeout(timer)
        setText('device-status', 'Press OK')
        window.addEventListener('keydown', press)
      })
    }
    audio.ontimeupdate = () => {
      if (audio.currentTime > 1) finish('works')
    }
    audio.onerror = () =>
      finish(`error ${audio.error === null ? '?' : audio.error.code}`)
    audio.src = url
    play()
  })
}

function playFromMemory(): Promise<string> {
  return fetch(TONE)
    .then((response) => response.arrayBuffer())
    .then((bytes) =>
      playSound(URL.createObjectURL(new Blob([bytes], { type: 'audio/mp4' }))),
    )
}

/** Two ends in this one page: shows that the browser has the parts. Whether a
 * phone can reach the TV, only a phone can tell. */
function connectToSelf(): Promise<string> {
  if (typeof RTCPeerConnection !== 'function')
    return Promise.resolve('no such thing here')
  const here = openLink()
  const there = openLink()
  return new Promise<string>((resolve) => {
    window.setTimeout(() => resolve('no answer'), PROBE_MS)
    here.createDataChannel('check').onopen = () => resolve('works')
    here
      .createOffer()
      .then((offer) => here.setLocalDescription(offer))
      .then(() => localSdp(here))
      .then((sdp) => there.setRemoteDescription({ type: 'offer', sdp }))
      .then(() => there.createAnswer())
      .then((answer) => there.setLocalDescription(answer))
      .then(() => localSdp(there))
      .then((sdp) => here.setRemoteDescription({ type: 'answer', sdp }))
      .catch((error: unknown) => resolve(`error ${String(error)}`))
  }).then((result) => {
    here.close()
    there.close()
    return result
  })
}

const PROBES: { name: string; run(): Promise<string> }[] = [
  { name: 'Sound from the web', run: () => playSound(TONE) },
  { name: 'Sound from memory (a phone’s song)', run: playFromMemory },
  { name: 'Direct connection', run: connectToSelf },
]
const probed: string[] = PROBES.map(() => 'waiting')

function renderProbes(): void {
  byId('device-rows').innerHTML = PROBES.map((probe, index) => {
    const result = probed[index] ?? ''
    return `<tr><td>${probe.name}</td><td class="${resultClass(result)}">${escapeHtml(result)}</td></tr>`
  }).join('')
}

/** One after the other: a TV plays one sound at a time. */
function probeFrom(index: number): Promise<void> {
  const probe = PROBES[index]
  if (probe === undefined) return Promise.resolve()
  return probe
    .run()
    .catch((error: unknown) => `error ${String(error)}`)
    .then((result) => {
      probed[index] = result
      renderProbes()
      return probeFrom(index + 1)
    })
}

// ── YouTube ──────────────────────────────────────────────────

function render(): void {
  byId('rows').innerHTML = VIDEOS.map(
    (video, index) =>
      `<tr><td>${escapeHtml(video.channel)}</td><td class="mono">${video.id}</td>` +
      `<td class="${resultClass(results[index] ?? '')}">${escapeHtml(results[index] ?? '')}</td></tr>`,
  ).join('')
}

function run(index: number): void {
  const video = VIDEOS[index]
  const api = window.YT
  if (video === undefined || api === undefined) {
    setText('status', 'Done. Reload the page to run it again.')
    return
  }
  results[index] = 'loading'
  render()
  byId('player-holder').innerHTML = '<div id="check-player"></div>'
  let settled = false
  let player: YT.Player | null = null
  const finish = (result: string): void => {
    if (settled) return
    settled = true
    window.clearTimeout(timer)
    results[index] = result
    render()
    window.setTimeout(() => run(index + 1), 500)
  }
  const timer = window.setTimeout(() => {
    finish(
      `no answer (state ${player === null ? '?' : player.getPlayerState()})`,
    )
  }, TIMEOUT_MS)
  player = new api.Player('check-player', {
    width: '100%',
    height: '100%',
    videoId: video.id,
    playerVars: {
      autoplay: 1,
      mute: 1,
      playsinline: 1,
      origin: `${window.location.protocol}//${window.location.host}`,
    },
    events: {
      onStateChange: (event) => {
        if (event.data === 1) finish('plays')
      },
      onError: (event) => finish(`error ${event.data}`),
    },
  })
}

function boot(): void {
  setText(
    'ua',
    `${navigator.userAgent} · page origin ${window.location.protocol}//${window.location.host}`,
  )
  render()
  renderProbes()
  void probeFrom(0).then(startYouTube)
}

function startYouTube(): void {
  window.onYouTubeIframeAPIReady = () => {
    setText('status', 'Playing each video for a moment, muted.')
    run(0)
  }
  const script = document.createElement('script')
  script.src = 'https://www.youtube.com/iframe_api'
  script.onerror = () =>
    setText(
      'status',
      "YouTube's player script didn't load. Check the TV's internet connection.",
    )
  document.head.appendChild(script)
}

boot()
