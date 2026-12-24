// ============================================================
// Starting the lock screen's carrier
// ============================================================
//
// The carrier is the silent element that stands for a song on the iPhone's
// lock screen (webkit-now-playing.ts). iOS may refuse to play it.

/**
 * Plays the carrier, and says whether it plays, once it does. Refused (a call
 * in progress) or cut short by a pause, it stays paused and the song plays
 * on. The next report tries again, and so does a press of play (see
 * `listenOnWebKit`).
 */
export async function playCarrier(carrier: {
  readonly play: () => Promise<void>
}): Promise<boolean> {
  try {
    await carrier.play()
    return true
  } catch (error) {
    console.info(
      '[now playing] the carrier would not play:',
      error instanceof Error ? error.name : String(error),
    )
    return false
  }
}
