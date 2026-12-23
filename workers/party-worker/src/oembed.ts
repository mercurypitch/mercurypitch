// ============================================================
// YouTube oEmbed lookup — title, channel, and whether the owner blocks embedding
// ============================================================

export type VideoLookup =
  | { ok: true; title: string; channel: string }
  | { ok: false; reason: 'not_embeddable' | 'not_found' | 'unavailable' }

function clip(text: string, max: number): string {
  const trimmed = text.trim()
  return trimmed.length > max ? `${trimmed.slice(0, max - 1)}…` : trimmed
}

/**
 * Title and channel from YouTube's public oEmbed endpoint: no API key and
 * no search quota. Measured in Dec 2026: every Sing King upload tried answered
 * 401 (Karaoke Queue warns its guests that this channel blocks embedding);
 * KaraFun, Stingray, Zoom, CC Karaoke and Karaoke on VEVO uploads answered
 * 200. A 200 does not prove the video plays in an embed; the TV's player
 * error is the final word.
 */
export async function lookupVideo(
  videoId: string,
  fetcher: typeof fetch = fetch,
): Promise<VideoLookup> {
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl)}`
  let response: Response
  try {
    response = await fetcher(url, { signal: AbortSignal.timeout(5000) })
  } catch {
    return { ok: false, reason: 'unavailable' }
  }
  if (response.status === 401 || response.status === 403) {
    return { ok: false, reason: 'not_embeddable' }
  }
  if (response.status === 400 || response.status === 404) {
    return { ok: false, reason: 'not_found' }
  }
  if (!response.ok) return { ok: false, reason: 'unavailable' }
  const data = (await response.json().catch(() => ({}))) as {
    title?: unknown
    author_name?: unknown
  }
  return {
    ok: true,
    title: clip(
      typeof data.title === 'string' ? data.title : 'YouTube video',
      140,
    ),
    channel: clip(
      typeof data.author_name === 'string' ? data.author_name : '',
      80,
    ),
  }
}
