// ============================================================
// What goes wrong with Google Drive, the messages
// ============================================================
//
// TRANSLATOR NOTE. A singer can keep songs and playlists in a folder of their
// own Google Drive. Each of these says why that did not work: on the Sync page
// of Settings in red under the Drive block, there behind the name of a song
// that did not make it ("My Song: The connection dropped. ..."), and in the
// window that takes a playlist to Drive. They are whole sentences with a full
// stop, and what a person can do about it stands last.
//
// Google Drive, Drive, Google and MercuryPitch are names. The app writes each
// placeholder: {status} is Google's number for a refusal ("403"), {detail}
// Google's own words for it, in English as they come, and {part} the name a
// part of a song has inside its file ("stem:vocal").

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── On the way to a connection ──
  // The singer was sent to a page of Google's and is back without one. In
  // turn: they said no there, Google gave leave for an hour and not for good
  // (said in two places, in two ways), our server could not keep the leave, or
  // could not finish with Google, the singer is not signed in with us, our
  // server was not reached, and anything else.
  declined: 'Google Drive access was not granted.',
  notLasting:
    'Google did not return lasting access. Try again, and choose the account rather than a saved session.',
  notLastingForPlaylist:
    'Google did not return lasting access. Try again and pick your Google account.',
  notSaved: 'Drive access could not be saved. Please try again.',
  notFinished: 'Drive access could not be finished. Please try again.',
  notSignedIn: 'Sign in to MercuryPitch first to connect Google Drive.',
  finishUnreached:
    'Could not reach the server to finish connecting Google Drive.',
  notConnected: 'Google Drive could not be connected.',
  // The button for it was pressed, and Google's page did not open.
  startUnreached: 'Could not reach the server to start connecting Drive.',
  notStarted: 'Could not start connecting Google Drive. Please try again.',
  // The button that ends the connection was pressed.
  notDisconnected:
    'Google Drive could not be disconnected just now. It is still connected. Please try again.',

  // ── With the connection ──
  // Nobody could say whether there is one.
  notChecked: 'Could not check your Google Drive.',
  statusUnknown:
    'Could not check your Google Drive connection. Check your connection, or sign in again.',
  // Google no longer lets us in, so the singer connects once more. On the Sync
  // page, and in the window for a playlist.
  expired: 'Google Drive access has expired. Reconnect to continue.',
  expiredForPlaylist:
    'Google Drive access has expired. Reconnect Drive to continue.',
  // Google lets us in, but not this time.
  notNow:
    'Could not reach Google Drive just now. Your connection is still set up. Try again.',

  // ── What Google's Drive answered ──
  // It refused to say what is in the folder, without a word and with one.
  refused: 'Drive answered {status}',
  refusedWhy: 'Drive answered {status}: {detail}',
  // The folder for the songs was to be made there.
  noFolder: 'Drive did not return a folder id.',
  // A song on its way up. An upload session is Google's name for one upload,
  // and a slice is a piece of the file.
  uploadNotOpened: 'Drive would not open an upload session.',
  noUpload: 'Drive did not return an upload session.',
  sliceRefused: 'Drive refused an upload slice ({status}).',
  stalled: 'Drive stopped accepting this song. The upload made no progress.',
  noFile: 'Drive did not return the uploaded file.',
  notIntact:
    'The upload did not arrive intact. Drive stored a different number of bytes than was sent.',
  // A song on its way back.
  downloadRefused: 'Drive refused the download ({status}).',
  // The playlist itself on its way up, a small file.
  listNotOpened: 'Drive would not open a playlist upload session.',
  noListUpload: 'Drive did not return a playlist upload URL.',
  listRefused: 'Drive refused the playlist upload ({status}).',
  noListFile: 'Drive did not return the playlist file id.',
  // No song of the playlist got there, so the playlist does not go either.
  noSongUploaded: 'None of the playlist songs could be uploaded to Drive.',

  // ── What a song ran into ──
  stemUnreadable: 'A stem could not be read on this device.',
  cannotEncode: 'This browser cannot re-encode audio for backup.',
  // The next look at Drive is the scan. It lists the song again.
  dropped: 'The connection dropped. It will be offered again on the next scan.',
  // The file in Drive is not one of ours, or from a newer app.
  notASong: 'That file is not a song this version can read.',
  partMissing: 'The file has no {part} part.',
} as const

export type DriveTroubleMessages = typeof EN

export const DRIVE_TROUBLE = /* @__PURE__ */ defineCopy(
  'i18n:drive-trouble',
  EN,
)
