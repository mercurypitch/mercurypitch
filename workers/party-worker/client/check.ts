// ============================================================
// YouTube check page — which videos this TV can play in our embedded player
// ============================================================
//
// Open /check in the TV's browser. It plays a control video and a few
// karaoke uploads one by one, muted (muted autoplay needs no key press), and
// lists what YouTube answered. Error 150 on the control as well means
// YouTube refuses this setup, not one channel: that is what an automated
// browser on the dev PC got for every video on 19 Dec 2026.

import { byId, escapeHtml, setText } from './common'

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
  if (result === 'plays') return 'ok'
  if (result.indexOf('error') === 0 || result.indexOf('no answer') === 0)
    return 'bad'
  return ''
}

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
