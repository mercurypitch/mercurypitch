// ============================================================
// A reason for every code that two linked devices send each other
// ============================================================
//
// For the tests: each code with the values it brings, spelled out here and
// not read from the messages, for an app that is out already knows them. One
// is added at its place, and none is renamed or taken away.

import type { SyncReason } from './sync-words'

const MB = 1024 * 1024

/** The codes of the lines with nothing to fill in. */
const PLAIN_CODES = [
  'stoppedAnswering',
  'stoppedSending',
  'connectionClosed',
  'closedBeforeOffer',
  'partNotHere',
  'partNeverPacked',
  'sentTooMuch',
  'transferUnfinished',
  'importUnfinished',
  'notAccepted',
  'notConnected',
  'relayed',
  'routeUnknown',
  'droppedWhilePacking',
  'closedBeforeSent',
  'notPacked',
  'notOnDevice',
  'notSeparated',
  'noHash',
  'noStems',
  'cannotEncode',
  'packingStopped',
  'nothingEncoded',
  'stoppedPreparing',
  'stoppedBeforeReady',
  'unreadable',
  'busy',
  'noAudio',
  'notReadableBack',
  'notRecorded',
  'notRolledBack',
  'ranOutThere',
  'notSavedThere',
  'left',
  'sessionClosed',
  'sessionEnded',
  'linkLost',
  'couldNotOpen',
  'notACode',
  'noAnswer',
  'nobodyJoined',
  'notBack',
  'songGone',
  'restPeerGone',
  'restLinkDead',
  'restPeerBusy',
  'idleStopped',
] as const

const TV = { label: 'TV', kind: 'tv' }
const ROOM = { free: 1.5 * MB, needs: 9.2 * MB }

/** The others, with and without the values a device may leave out. */
const FILLED: readonly SyncReason[] = [
  { code: 'noRoomHere', free: 50, quota: 16 * MB, needs: 100 },
  { code: 'noRoomThere', device: TV, ...ROOM },
  { code: 'noRoomThere', ...ROOM },
  { code: 'noRoomThereRoughly', device: TV, ...ROOM },
  { code: 'noRoomThereRoughly', ...ROOM },
  ...(['stem:vocal', 'stem:instrumental'] as const).flatMap(
    (part): SyncReason[] => [
      { code: 'noRoomForPart', part, quota: 100 * MB, used: 99 * MB },
      { code: 'noRoomForPart', part },
      { code: 'partNotSaved', part, detail: 'Disk error' },
      { code: 'partNotSaved', part },
      { code: 'partNotIntact', part },
    ],
  ),
  { code: 'partNotIntact', part: 'prep' },
]

export const SYNC_REASONS: readonly SyncReason[] = [
  ...PLAIN_CODES.map((code) => ({ code })),
  ...FILLED,
]
