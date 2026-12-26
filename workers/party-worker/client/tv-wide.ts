// ============================================================
// Party TV's full screen — the remote's Back leaves it
// ============================================================
//
// A picture over the whole screen has a history entry of its own: a TV's Back
// button takes that away, and not the page.

interface WideEntry {
  /** After every change: whether the picture has the screen. */
  follow(isWide: boolean): void
}

export function createWideEntry(onBack: () => void): WideEntry {
  let isThere = false
  /** Taken away from here, and the browser hasn't said so yet. */
  let isLeaving = false
  let wanted = false

  function sync(): void {
    if (isLeaving) return
    if (wanted && !isThere) {
      try {
        window.history.pushState({ partyWide: true }, '')
        isThere = true
      } catch {
        // Without the entry, Back leaves the page; ↑ ↓ still work.
      }
    } else if (!wanted && isThere) {
      isThere = false
      isLeaving = true
      window.history.back()
    }
  }

  window.addEventListener('popstate', () => {
    if (isLeaving) {
      isLeaving = false
      sync()
      return
    }
    isThere = false
    onBack()
  })

  return {
    follow(isWide) {
      wanted = isWide
      sync()
    },
  }
}
