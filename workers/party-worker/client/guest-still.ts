// ============================================================
// Party phone page, still under a finger — no press gets lost
// ============================================================
//
// A card is drawn anew with every percent of a song on its way. An iPhone sends
// a click only to a button that is still the one the finger came down on
// (WebPage::commitPotentialTap in WebKit).

/** The longest a press holds the page still. */
const HOLD_MS = 1000

/** `draw`, but not while a finger is on the page: then once it is through. */
export function stillUnderFinger(draw: () => void): () => void {
  let isHeld = false
  let isStale = false
  let timer = 0

  function letGo(): void {
    window.clearTimeout(timer)
    isHeld = false
    if (isStale) render()
  }

  function render(): void {
    isStale = isHeld
    if (!isHeld) draw()
  }

  document.addEventListener('pointerdown', () => {
    window.clearTimeout(timer)
    isHeld = true
    timer = window.setTimeout(letGo, HOLD_MS)
  })
  document.addEventListener('pointercancel', letGo)
  // After whatever the button does.
  document.addEventListener('click', letGo)
  return render
}
