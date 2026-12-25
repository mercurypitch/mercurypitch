// Unified song import classification keeps play-along hosts on one lightweight file contract.
// ============================================================
import { acceptsAudioUpload, AUDIO_UPLOAD_ACCEPT, } from '@/lib/audio-upload-contract'
import { isAppleTouchDevice } from '@/lib/device-tier'

export type UnifiedSongImportKind = 'audio' | 'midi' | 'guitar-pro'

/** Standard MIDI and supported Guitar Pro extensions, without importing a parser. */
export const SONG_REFERENCE_FILE_ACCEPT = '.gp,.gp3,.gp4,.gp5,.gpx,.mid,.midi'

/** Audio plus authored-song formats for a single unified picker. */
export const UNIFIED_SONG_IMPORT_ACCEPT = [
  AUDIO_UPLOAD_ACCEPT,
  SONG_REFERENCE_FILE_ACCEPT,
].join(',')

type PickerDevice = Pick<Navigator, 'userAgent' | 'maxTouchPoints' | 'platform'>

/**
 * A picker's accept list, as this device should get it. iOS and iPadOS match
 * `accept` against known document types and grey out everything else, and
 * Guitar Pro files have no registered type there, so the picker refused the
 * very tabs it was opened for. Those devices get no filter; the import path
 * still checks the file after the pick.
 */
export function acceptForDevice(
  accept: string,
  nav: PickerDevice = navigator,
): string | undefined {
  return isAppleTouchDevice(nav) ? undefined : accept
}

/** Audio, MIDI and Guitar Pro, for the picker that takes any song. */
export function songImportAcceptForDevice(
  nav: PickerDevice = navigator,
): string | undefined {
  return acceptForDevice(UNIFIED_SONG_IMPORT_ACCEPT, nav)
}

/** Authored scores only, for Drum Night's picker: MIDI and Guitar Pro. */
export function referenceAcceptForDevice(
  nav: PickerDevice = navigator,
): string | undefined {
  return acceptForDevice(SONG_REFERENCE_FILE_ACCEPT, nav)
}

export function isMidiSongFile(fileName: string): boolean {
  return /\.midi?$/i.test(fileName)
}

export function isGuitarProSongFile(fileName: string): boolean {
  return /\.(gp|gp3|gp4|gp5|gpx)$/i.test(fileName)
}

/**
 * Classify a supported song without choosing how it will be opened.
 *
 * In particular, this function never imports a MIDI or Guitar Pro parser.
 * Drum Night can route those kinds to its terminable Worker while another
 * host may route the same classification to its own saved-score adapter.
 */
export function classifyUnifiedSongImport(
  file: File,
): UnifiedSongImportKind | null {
  if (isMidiSongFile(file.name)) return 'midi'
  if (isGuitarProSongFile(file.name)) return 'guitar-pro'
  if (acceptsAudioUpload(file)) return 'audio'
  return null
}
