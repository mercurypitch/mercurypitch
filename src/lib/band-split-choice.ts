// ============================================================
// Whether an upload to our servers is split into the whole band
// ============================================================
//
// "2 stems" or "Full band" in the app's Karaoke tab, kept on this device.

const BAND_SPLIT_KEY = 'pitchperfect_uvr_band_split'

export function bandSplitChosen(): boolean {
  try {
    return localStorage.getItem(BAND_SPLIT_KEY) === '1'
  } catch {
    return false
  }
}

export function keepBandSplit(on: boolean): void {
  try {
    localStorage.setItem(BAND_SPLIT_KEY, on ? '1' : '0')
  } catch {
    // Storage blocked: the choice holds for this page.
  }
}
