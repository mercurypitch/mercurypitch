// ============================================================
// YouTube video id parser — finds the id in whatever a guest pastes
// ============================================================
//
// Bare links, share texts with a link inside, Shorts, music.youtube.com.
// Shared by the worker and the phone page, so it uses nothing beyond URL.

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/
// The leading group keeps "notyoutube.com" and "my-youtube.com" out. It
// consumes a character instead of a lookbehind, which old TV engines lack.
const URL_IN_TEXT =
  /(?:^|[^a-z0-9.-])((?:https?:\/\/)?(?:[a-z0-9-]+\.)*(?:youtube\.com|youtube-nocookie\.com|youtu\.be)\/[^\s"'<>]*)/i
const ID_PATH_PREFIXES = ['shorts', 'embed', 'live', 'v', 'e']

function isYouTubeHost(host: string): boolean {
  return (
    host === 'youtube.com' ||
    host.endsWith('.youtube.com') ||
    host === 'youtube-nocookie.com' ||
    host.endsWith('.youtube-nocookie.com')
  )
}

export function parseYouTubeVideoId(input: string): string | null {
  const text = input.trim()
  if (VIDEO_ID.test(text)) return text
  const found = URL_IN_TEXT.exec(text)?.[1]
  if (found === undefined) return null
  const raw = /^https?:\/\//i.test(found) ? found : `https://${found}`
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  const host = url.hostname.toLowerCase()
  const parts = url.pathname.split('/').filter((part) => part !== '')
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    const id = parts[0]
    return id !== undefined && VIDEO_ID.test(id) ? id : null
  }
  if (!isYouTubeHost(host)) return null
  const v = url.searchParams.get('v')
  if (v !== null && VIDEO_ID.test(v)) return v
  const [prefix, id] = parts
  if (
    prefix !== undefined &&
    id !== undefined &&
    ID_PATH_PREFIXES.indexOf(prefix) !== -1 &&
    VIDEO_ID.test(id)
  ) {
    return id
  }
  return null
}

/** True when the text reads like a pasted link rather than a song name. */
export function looksLikeLink(text: string): boolean {
  return /https?:\/\/|www\.|youtu\.?be/i.test(text)
}
