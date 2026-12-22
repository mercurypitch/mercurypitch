// ============================================================
// Import a song: the checks made on the phone first (plan S8 §6.1)
// ============================================================
//
// Everything that can be known before a song is sent is checked here, so a
// song the server would refuse costs the singer nothing and a wait for
// nothing: the type the server reads, its 50 MB cap, the handler's twelve
// minutes, and room for the copy the app keeps and the stems that come
// back. Each refusal says why and ends "Nothing was used." The queue's own
// (karaoke-import-queue.ts) are worded here beside them.
//
// A length the phone cannot read passes. The server verifies the length of
// every song it is sent and refuses past its cap before anything runs, and a
// slow phone's metadata probe times out on songs that are perfectly good.

import { hasRoomFor } from '@/db/durable-write'
import { audioDurationSecs } from '@/lib/audio-duration'
import { SERVER_MAX_UPLOAD_BYTES } from '@/lib/audio-upload-contract'
import { deviceNoun } from '@/lib/device-noun'
import { KARAOKE_QUEUE } from './karaoke-queue.cloud.messages'

const MB = 1024 * 1024

/**
 * The server's cap on a song's file (audio-upload-contract.ts). The messages
 * write it out, 50 MB, as they do the next one's 12 minutes.
 */
export const IMPORT_MAX_BYTES = SERVER_MAX_UPLOAD_BYTES
/** The separation's cap on a song's length, in seconds. */
export const IMPORT_MAX_SECONDS = 12 * 60
/** About what two AAC stems of a twelve-minute song take (plan §7). The line
 *  for a device with no room for them writes it out too, 20 MB. */
export const IMPORT_STEM_BYTES = 20 * MB

const EXTENSIONS = ['mp3', 'm4a', 'wav', 'flac'] as const
const TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/x-m4a',
  'audio/m4a',
  'audio/aac',
  'audio/wav',
  'audio/wave',
  'audio/x-wav',
  'audio/flac',
  'audio/x-flac',
] as const

/**
 * The picker's `accept`. Named types rather than `audio/*`: on iOS the
 * wildcard maps to a narrow set that greys out ordinary MP3 files in Files
 * (audio-upload-contract.ts).
 */
export const IMPORT_ACCEPT = [
  ...EXTENSIONS.map((extension) => `.${extension}`),
  ...TYPES,
].join(',')

/** Why a song cannot be sent. Its words are read each time it is drawn. */
export interface ImportRefusal {
  readonly title: string
  readonly body: string
}

/**
 * A refusal over its messages. A sheet keeps one while it is open, so the
 * words are read as they are drawn, in the language of that moment, and not
 * when the song was turned away.
 */
function refusing(title: () => string, body: () => string): ImportRefusal {
  return {
    get title() {
      return title()
    },
    get body() {
      return body()
    },
  }
}

export interface ImportCheckDeps {
  readonly duration: (file: File) => Promise<number | null>
  readonly hasRoom: (bytes: number) => Promise<boolean>
}

const DEFAULT_DEPS: ImportCheckDeps = {
  duration: async (file) => audioDurationSecs(file),
  hasRoom: hasRoomFor,
}

/** The song as the singer knows it: the file's name, less its extension. */
export function songTitleOf(file: Pick<File, 'name'>): string {
  const title = file.name.replace(/\.[a-z0-9]{1,5}$/iu, '').trim()
  return title === '' ? KARAOKE_QUEUE.untitled : title
}

function readable(file: File): boolean {
  const type = file.type.toLowerCase()
  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  return (
    (TYPES as readonly string[]).includes(type) ||
    (file.name.includes('.') &&
      (EXTENSIONS as readonly string[]).includes(extension))
  )
}

function clock(seconds: number): string {
  const whole = Math.round(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

const noRoom = (): string => KARAOKE_QUEUE.noRoom(deviceNoun())

/** The queue's refusal when the copy kept for a resend cannot be saved. */
export function noRoomForCopy(): ImportRefusal {
  return refusing(noRoom, () => KARAOKE_QUEUE.noRoomForCopyText)
}

/** The queue's refusal of a file it already holds. */
export function onItsWay(file: File): ImportRefusal {
  return refusing(
    () => KARAOKE_QUEUE.onItsWay({ title: songTitleOf(file) }),
    () => KARAOKE_QUEUE.onItsWayText,
  )
}

/** Its refusal of a file that is one of the singer's songs. */
export function alreadyYours(file: File): ImportRefusal {
  return refusing(
    () => KARAOKE_QUEUE.alreadyYours({ title: songTitleOf(file) }),
    () => KARAOKE_QUEUE.alreadyYoursText,
  )
}

/** Its refusal while IMPORT_QUEUE_CAP songs wait. */
export function queueFull(): ImportRefusal {
  return refusing(
    () => KARAOKE_QUEUE.queueFull,
    () => KARAOKE_QUEUE.queueFullText,
  )
}

/** Null for a song that can be sent, else why it cannot. */
export async function checkImport(
  file: File,
  deps: ImportCheckDeps = DEFAULT_DEPS,
): Promise<ImportRefusal | null> {
  const title = (): string => songTitleOf(file)
  if (file.size === 0) {
    return refusing(
      () => KARAOKE_QUEUE.empty,
      () => KARAOKE_QUEUE.emptyText({ title: title() }),
    )
  }
  if (!readable(file)) {
    return refusing(
      () => KARAOKE_QUEUE.notASong,
      () => KARAOKE_QUEUE.notASongText({ title: title() }),
    )
  }
  if (file.size > IMPORT_MAX_BYTES) {
    const mb = Math.ceil(file.size / MB)
    return refusing(
      () => KARAOKE_QUEUE.tooBig,
      () => KARAOKE_QUEUE.tooBigText({ title: title(), mb }),
    )
  }
  const seconds = await deps.duration(file)
  if (seconds !== null && Math.round(seconds) > IMPORT_MAX_SECONDS) {
    const length = clock(seconds)
    return refusing(
      () => KARAOKE_QUEUE.tooLong,
      () => KARAOKE_QUEUE.tooLongText({ title: title(), length }),
    )
  }
  // The copy the app keeps until the song is sent, and the stems.
  const needed = file.size + IMPORT_STEM_BYTES
  if (!(await deps.hasRoom(needed))) {
    const mb = Math.ceil(needed / MB)
    return refusing(noRoom, () => KARAOKE_QUEUE.noRoomText({ mb }))
  }
  return null
}
