// ============================================================
// One song: what each guest sends up to the TV
// ============================================================
//
// Drawn twice: on the guest's card (OneSongGlyphs.tsx) and, when they cheer,
// on the TV (scenes/party.ts). Each in a box of 24 by 24.

export interface GuestSign {
  path: string
  /** A filled shape, or one of lines. */
  filled: boolean
}

export const SIGN_BOX = 24

export const HEART: GuestSign = {
  path: 'M12 20S4 14.8 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 14.8 12 20 12 20z',
  filled: true,
}
export const STAR: GuestSign = {
  path: 'M12 4l2.4 5 5.4.7-4 3.8 1 5.4L12 16.3l-4.8 2.6 1-5.4-4-3.8 5.4-.7z',
  filled: true,
}
export const BOLT: GuestSign = {
  path: 'M13 3L5 13.5h6L10 21l8-10.5h-6z',
  filled: true,
}
export const SONG: GuestSign = {
  path: 'M9 18V6l10-2v12M4 18a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M14 16a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  filled: false,
}
