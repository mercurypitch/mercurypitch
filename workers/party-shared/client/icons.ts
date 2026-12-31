// ============================================================
// Party shared duotone SVG icons — theme-reactive 16px-4K inline icons
// ============================================================

export type PartyIconName =
  | 'leadMic'
  | 'replicaBolt'
  | 'secretMask'
  | 'audienceEye'
  | 'twistVortex'
  | 'stealHeist'
  | 'hintBulb'
  | 'skipShield'
  | 'hostCrown'
  | 'soundOn'
  | 'soundOff'
  | 'podium'
  | 'guideQ'
  | 'qrCode'
  | 'phone'
  | 'check'
  | 'plus'
  | 'close'
  | 'refresh'
  | 'pencil'
  | 'chevronDown'

const ICON_PATHS: Record<PartyIconName, string> = {
  leadMic:
    '<path d="M5 12.2v3.6a1.4 1.4 0 0 0 1.4 1.4h2.5l6.8 4.2a1 1 0 0 0 1.5-.86V7.46a1 1 0 0 0-1.5-.86L8.9 10.8H6.4A1.4 1.4 0 0 0 5 12.2Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 17.2 9.7 22a1.3 1.3 0 0 0 1.26.98h1.1a1 1 0 0 0 .97-1.24L12 17.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M20.2 10.4a4.6 4.6 0 0 1 0 7.2M22.8 7.8a8.2 8.2 0 0 1 0 12.4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  replicaBolt:
    '<path d="M21 9.5A8 8 0 0 0 7.6 10.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M7 18.5A8 8 0 0 0 20.4 17.8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M18.6 6.2 21.6 9.8 17.3 11.1M9.4 21.8 6.4 18.2 10.7 16.9" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.4 9.6 11.4 14.5h3.3l-1.9 4.3 4.5-5.1h-3.2l1.3-4.1Z" fill="currentColor" fill-opacity="0.32" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
  secretMask:
    '<path d="M4.5 10.5c3.2-2.2 15.8-2.2 19 0 0 6.5-2.6 11.2-9.5 12.5-6.9-1.3-9.5-6-9.5-12.5Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 13.5c1.1-.8 2.4-.8 3.5 0M16 13.5c1.1-.8 2.4-.8 3.5 0" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M10.5 17.6c2 1.4 5 1.4 7 0" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="14" cy="9.2" r="1.4" fill="currentColor"/>',
  audienceEye:
    '<path d="M3.5 14c2.8-4.7 6.5-7 10.5-7s7.7 2.3 10.5 7c-2.8 4.7-6.5 7-10.5 7s-7.7-2.3-10.5-7Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="14" cy="14" r="3.4" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.8"/><circle cx="14" cy="14" r="1.2" fill="currentColor"/>',
  twistVortex:
    '<path d="M14 4.2 16.4 10.6 23 11.2 18 15.4 19.6 22 14 18.4 8.4 22 10 15.4 5 11.2 11.6 10.6 14 4.2Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="14" cy="14" r="2.2" fill="currentColor"/>',
  stealHeist:
    '<path d="M4.5 11.2c3-2 6.8-1.4 9.5.4 2.7-1.8 6.5-2.4 9.5-.4.6 2.8-.6 5.4-3.2 6-2.4.5-4.7-.5-6.3-2.3-1.6 1.8-3.9 2.8-6.3 2.3-2.6-.6-3.8-3.2-3.2-6Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9.6" cy="13.8" r="1.35" fill="currentColor"/><circle cx="18.4" cy="13.8" r="1.35" fill="currentColor"/><path d="M10.5 21.8h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  hintBulb:
    '<path d="M14 5a6.5 6.5 0 0 0-4.1 11.5c.8.7 1.3 1.5 1.5 2.5h5.2c.2-1 .7-1.8 1.5-2.5A6.5 6.5 0 0 0 14 5Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M11.3 22h5.4M12.2 24.4h3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  skipShield:
    '<path d="M14 4.5 22 7.8v5.6c0 5.1-3.3 8.9-8 10.6-4.7-1.7-8-5.5-8-10.6V7.8L14 4.5Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10.8 14.2 13 16.4 17.6 11.4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  hostCrown:
    '<path d="M5 19.5 6.8 9.8 11.4 13.5 14 7.5 16.6 13.5 21.2 9.8 23 19.5H5Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M6.5 22.5h15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  soundOn:
    '<path d="M6 11.5h3.5L14.5 7v14l-5-4.5H6a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M18.2 10.6a4.8 4.8 0 0 1 0 6.8M21 8a8.4 8.4 0 0 1 0 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  soundOff:
    '<path d="M6 11.5h3.5L14.5 7v14l-5-4.5H6a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M18.5 11.2 23 16.8M23 11.2 18.5 16.8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  podium:
    '<rect x="4.5" y="14.5" width="5.5" height="8" rx="1.2" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.7"/><rect x="11.2" y="8.5" width="5.6" height="14" rx="1.2" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.7"/><rect x="18" y="16.8" width="5.5" height="5.7" rx="1.2" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.7"/>',
  guideQ:
    '<circle cx="14" cy="14" r="10" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><path d="M11.2 11a2.9 2.9 0 0 1 5.6 1c0 1.9-2.8 2.3-2.8 4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="14" cy="19.3" r="1.1" fill="currentColor"/>',
  qrCode:
    '<rect x="5" y="5" width="6.5" height="6.5" rx="1.2" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8"/><rect x="16.5" y="5" width="6.5" height="6.5" rx="1.2" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8"/><rect x="5" y="16.5" width="6.5" height="6.5" rx="1.2" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8"/><path d="M16.5 16.5h2.2v2.2h-2.2zM20.8 16.5H23v2.2h-2.2zM16.5 20.8h2.2V23h-2.2zM20.8 20.8H23V23h-2.2z" fill="currentColor"/>',
  phone:
    '<rect x="8" y="3.5" width="12" height="21" rx="2.6" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/><circle cx="14" cy="20.2" r="1.1" fill="currentColor"/>',
  check:
    '<path d="M6.5 14.8 11.6 20 21.5 8.8" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  plus: '<path d="M14 6.5v15M6.5 14h15" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  close:
    '<path d="m8 8 12 12M20 8 8 20" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
  refresh:
    '<path d="M21.6 14a7.6 7.6 0 1 1-2.3-5.4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M21.9 5.2v4.4h-4.4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  pencil:
    '<path d="m6.5 21.5 1.1-4.6L18.4 6.1a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L11.1 20.4l-4.6 1.1Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m16.4 8.1 3.5 3.5" stroke="currentColor" stroke-width="1.8"/>',
  chevronDown:
    '<path d="m8 11.5 6 6 6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
}

export function partyIconSvg(name: PartyIconName, cls = 'mp-ic'): string {
  return `<svg class="${cls}" viewBox="0 0 28 28" fill="none" aria-hidden="true" focusable="false">${ICON_PATHS[name]}</svg>`
}
