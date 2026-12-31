// ============================================================
// Why a song did not cross, the messages: one sentence for each code
// ============================================================
//
// TRANSLATOR NOTE. A singer sends songs from one of their own devices to
// another, over the Wi-Fi both are on; sync-devices.messages.ts has the
// dialog they do it in. When a song does not make it, or the devices lose
// each other, one of these lines says why: small, under the song's name in
// that dialog; on its own, over the dialog's buttons; in a notice; or after
// a colon in a longer notice ("“A Song” did not make it across: ...",
// sync-session.messages.ts). Each is one or two whole sentences with their
// full stops, so it can stand in any of those places.
//
// THE TWO DEVICES SHARE THESE. One device finds out what went wrong and
// tells the other, and each writes the line in its own language. So a line
// can be read on both, and "this device" or "the other device" in it is then
// the wrong one on one of them. The comments say where: a wording that is
// true on both is the better one there ("the device that receives the song").
//
//   to pack a song    to make it small enough to send, before it goes. It
//                     takes a minute, on the sending device
//   a part            one of the pieces a packed song goes in: its vocal,
//                     its instrumental, and one with its lyrics and notes
//   a bundle          a packed song, all of its parts together
//   a relay           a server between the two devices, where they cannot
//                     reach each other directly
//
// "Send" is the button of a song in that dialog. Sizes ({free}, {quota},
// {needs}, {used}) come written with their unit ("14.2 MB"). {device} is the
// other device's name (device-label.messages.ts): it stands as a name does,
// with no article.
//
// A KEY IS A CODE that the two devices send each other (sync-words.ts), and
// an app that is out already knows it. So a key keeps its name, and a line
// that comes to mean something else gets a new one. A key that ends in
// `Unnamed`, `Unsized` or `Unsaid` is the line before it without a value that
// was not to be had, and is not sent.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The song was on its way, or about to be ──
  // The sending device heard nothing from the other one for a while.
  stoppedAnswering:
    'The other device stopped answering. Check it is awake and still on the same Wi-Fi, then try again.',
  // The receiving device got nothing from the other one for a while. Read on
  // both.
  stoppedSending:
    'The other device stopped sending. Check it is still awake and on the same network.',
  // Read on both.
  connectionClosed: 'The connection to the other device closed.',
  closedBeforeOffer:
    'The connection to the other device closed before the song could be offered.',
  // The receiving device asked for a part that the packed song does not
  // have: a fault in one of the two apps. It reads the first line, and the
  // sending device the second.
  partNotHere: 'That part is not in this bundle.',
  partNeverPacked: 'The receiver asked for a part this bundle does not have.',
  // A part arrived broken, and broken again when it was asked for again.
  // English names it by its id; words are better ("the vocal", "the lyrics
  // and notes"). Read on both.
  partNotIntact: select({
    'stem:vocal': 'The stem:vocal part did not arrive intact.',
    'stem:instrumental': 'The stem:instrumental part did not arrive intact.',
    prep: 'The prep part did not arrive intact.',
  }),
  // Read on both.
  sentTooMuch: 'The other device sent more than it announced.',
  // For a reason that has no line here. The sending stopped, read on both; the
  // song could not be kept, read on both; the other device turned it down.
  transferUnfinished: 'The transfer did not finish.',
  importUnfinished: 'The import did not finish.',
  notAccepted: 'The other device would not accept the song.',

  // ── The song never left the sending device ──
  notConnected: 'The connection to the other device is no longer open.',
  // The devices only reach each other through a relay.
  relayed:
    'These devices could only reach each other through a relay, and songs are too big to send that way. Put both on the same Wi-Fi and try again.',
  // It is not known yet how the devices reach each other, so nothing is said
  // about their Wi-Fi.
  routeUnknown:
    'Could not confirm a direct connection between these devices, so the song was not sent. Wait a moment and press Send again.',
  // Too big for the other device, by a guess made before the song is packed,
  // and by its real size after. The second is read on both. Each has a line
  // for a device with no name.
  noRoomThereRoughly:
    '{device} has about {free} free and this song needs roughly {needs}. Free some space over there and try again.',
  noRoomThereRoughlyUnnamed:
    'That device has about {free} free and this song needs roughly {needs}. Free some space over there and try again.',
  noRoomThere: '{device} has about {free} free and this song needs {needs}.',
  noRoomThereUnnamed:
    'That device has about {free} free and this song needs {needs}.',
  droppedWhilePacking:
    'The connection to the other device dropped while the song was being packed.',
  closedBeforeSent: 'The connection closed before the song could be sent.',
  // The song could not be packed. All of these are read on both, and the
  // first is for a reason that has no line here.
  notPacked: 'The song could not be packed.',
  notOnDevice: 'That song is not on this device.',
  // Its vocal and its instrumental are not taken apart yet.
  notSeparated: 'That song has not finished separating.',
  // A content hash is the fingerprint devices know a song by.
  noHash:
    'That song has no content hash, so other devices cannot recognize it.',
  // Its stems are its vocal and its instrumental, each a file of its own.
  noStems: 'That song has no stored stems to send.',
  cannotEncode:
    'This browser cannot encode audio, so the song cannot be shared.',
  packingStopped: 'Packing was stopped.',
  nothingEncoded: 'Encoding produced no output.',

  // ── The receiving device ──
  // It was told that a song was coming, and reads that none will.
  stoppedPreparing: 'The other device stopped preparing that song.',
  stoppedBeforeReady: 'The other device stopped before the song was ready.',
  // Its app is too old for the song. Read on both.
  unreadable:
    'The receiving device could not read the song. It may need an app update.',
  // Only the sending device reads this one.
  busy: 'The other device is still busy with the previous song.',
  // It could not keep the song. "This device" is the receiving one, which
  // reads these; the sending one reads `noRoomThere` above, or one of the
  // two at the end of this group. {quota} is all that the browser lets the
  // app keep there.
  noRoomHere:
    'This device has about {free} free for the app (out of {quota}), and the song needs {needs}.',
  // The device filled up while the song arrived, part by part. The second is
  // for a device that does not say how much it allows.
  noRoomForPart: select({
    'stem:vocal':
      'There is no room on this device for the vocal part. This device allows {quota} for the app and {used} is already used. Free some space, or remove a song you no longer need, and try again.',
    'stem:instrumental':
      'There is no room on this device for the instrumental part. This device allows {quota} for the app and {used} is already used. Free some space, or remove a song you no longer need, and try again.',
  }),
  noRoomForPartUnsized: select({
    'stem:vocal':
      'There is no room on this device for the vocal part. Free some space, or remove a song you no longer need, and try again.',
    'stem:instrumental':
      'There is no room on this device for the instrumental part. Free some space, or remove a song you no longer need, and try again.',
  }),
  // {detail} is what the browser said, as it said it.
  partNotSaved: select({
    'stem:vocal':
      'The vocal part could not be saved on this device ({detail}).',
    'stem:instrumental':
      'The instrumental part could not be saved on this device ({detail}).',
  }),
  partNotSavedUnsaid: select({
    'stem:vocal': 'The vocal part could not be saved on this device.',
    'stem:instrumental':
      'The instrumental part could not be saved on this device.',
  }),
  noAudio: 'The bundle carried no audio this device could keep.',
  notReadableBack:
    'The song was saved but could not be read back on this device.',
  notRecorded: 'The received session record could not be saved.',
  // What had been saved of a song that failed could not all be taken away
  // again.
  notRolledBack: 'The failed import could not be completely rolled back.',
  // What the sending device says of the lines above: the other one filled up
  // while the song arrived, or could not save it for another reason, which
  // it says on its own screen.
  ranOutThere:
    'The other device ran out of room for this song. Free some space over there and try again.',
  notSavedThere:
    'The other device could not save this song. Its own screen says why.',

  // ── The two devices, whatever the song ──
  left: 'The other device left.',
  // The person ended it, on either device. Read on both.
  sessionClosed: 'The sync session was closed.',
  // The room the two met in is gone.
  sessionEnded: 'The sync session ended.',
  linkLost: 'The connection between the devices was lost.',
  couldNotOpen:
    'Could not open a sync session. Check your connection and try again.',
  // What was typed into the code's field.
  notACode: 'That does not look like a sync code.',
  noAnswer:
    'No answer for that code. Check it on the other device, then try again.',
  nobodyJoined:
    'No device joined with that code. Check the code on the other device, and that both are on the same Wi-Fi, then try again.',
  // A device was here already, so the code is not to blame.
  notBack:
    'The other device has not come back. It is still welcome on the same code.',
  // It was taken off this device while the dialog was open.
  songGone: 'That song is no longer on this device.',
  // Songs are sent one after another, and the rest of them stay.
  restPeerGone:
    'The other device left, so the songs still waiting were not sent.',
  restLinkDead:
    'The connection to the other device is not working, so the songs still waiting were not sent.',
  restPeerBusy:
    'The other device is still busy with an earlier song, so the rest were not sent.',
  // Read in a notice, and in the dialog when it is opened again: so it does
  // not say to open the dialog.
  idleStopped: 'The sync session closed after 10 minutes with nothing moving.',
} as const

export type SyncReasonMessages = typeof EN

/** The lines in English: what goes over the wire beside the code. */
export const SYNC_REASON_ENGLISH: SyncReasonMessages = EN

export const SYNC_REASON = /* @__PURE__ */ defineCopy('i18n:sync-reason', EN, {
  es: () => import('./sync-reason.messages.es'),
  de: () => import('./sync-reason.messages.de'),
  fr: () => import('./sync-reason.messages.fr'),
  it: () => import('./sync-reason.messages.it'),
  hr: () => import('./sync-reason.messages.hr'),
})
