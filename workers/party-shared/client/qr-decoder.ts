// ============================================================
// Lazy QR decoder — loaded only when BarcodeDetector is unavailable (e.g. iOS Safari)
// ============================================================

import jsQR from 'jsqr'

declare global {
  interface Window {
    PartyQrDecode?: (
      data: Uint8ClampedArray,
      width: number,
      height: number,
    ) => string | null
  }
}

window.PartyQrDecode = (data, width, height) =>
  jsQR(data, width, height, { inversionAttempts: 'dontInvert' })?.data ?? null
