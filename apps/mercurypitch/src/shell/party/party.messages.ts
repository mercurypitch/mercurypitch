// ============================================================
// The party on a TV, the messages
// ============================================================
//
// TRANSLATOR NOTE. A karaoke party: a TV shows a code, phones join by it and
// put songs in one queue, and the TV plays them one after the other. This is
// the screen of a phone in that party. The first phone in is the "host" and
// runs it. "Stage" is the TV's picture with the song that plays; whoever's
// song it is sings. Songs come from this phone and travel to the TV, which
// takes a moment; the lines under a song say how far it is.
//
// Words the app already has elsewhere (your songs, example songs, remove,
// microphone) are the same here.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before the party ──
  // Under the address to type into the TV's browser.
  onTheTv: 'Open on the TV',
  codeLabel: 'Code on the TV',
  nameLabel: 'Your name',
  join: 'Join',
  joining: 'Joining…',
  badCode: 'A party code has 8 letters and digits, like ABCD-2345.',
  noParty: 'No party with that code. Check the code on the TV.',
  unreachable: 'Can’t reach the party. Check the connection and try again.',
  partyFull: 'This party is full.',
  partyOver: 'This party is over.',

  // ── The TV, beside the party's code ──
  tvConnected: 'TV connected',
  tvOffline: 'TV offline',
  // The TV's browser has another page in front.
  tvBehind: 'The TV is showing something else. Go back to the party there.',
  reconnecting: 'Reconnecting…',

  // ── The stage ──
  // One of these stands over the song's title.
  nowSinging: 'Now singing',
  youAreOn: 'You’re on',
  paused: 'Paused',
  // The TV's browser plays sound only after OK on its remote.
  waitingForOk: 'Press OK on the TV’s remote',
  // Between two songs: the one that was just sung stands under it.
  justSung: 'Just sung',
  stageFree: 'The stage is free',
  pause: 'Pause',
  resume: 'Resume',
  skip: 'Skip',
  // A question before it, over the song's title.
  skipAsk: 'Skip this song?',
  // Between two songs: go on to the next one now.
  nextSong: 'Next song',

  // ── The song on the TV, for the host ──
  // Over a choice of three: what the TV gives the most room, the lyrics or
  // the line that shows the melody and the singer's voice.
  onTv: 'On the TV',
  // Before the song's title, on the strip that shows a running party.
  onTvShort: 'On TV:',
  layoutBoth: 'Both',
  layoutLyrics: 'Big lyrics',
  layoutPitch: 'Big pitch',
  // Under them, once this song's differs from the other songs', with a button
  // beside it that makes it every song's.
  thisSongOnly: 'This song only',
  keepForAll: 'Keep for every song',
  // A switch: the artist's own voice plays along. On, it has a slider under
  // it, from the music alone at one end to the voice at the other.
  originalSinger: 'Original singer',
  levelMusic: 'Music',
  levelSinger: 'Singer',
  // The slider, to a screen reader.
  singerLevel: 'Original singer against the music',

  // ── The microphone ──
  singHere: select({
    phone: 'Sing into this phone',
    iPad: 'Sing into this iPad',
    tablet: 'Sing into this tablet',
  }),
  micJoining: 'Connecting to the TV',
  micOn: 'Mic on',
  micNotAllowed:
    'The microphone is off for Mercury Pitch. Allow it in Settings.',
  micBusy: 'Another app has the microphone.',
  micNone: 'No microphone found.',
  micAway: 'The microphone turned off while you were in another app.',
  micFailed: 'The microphone didn’t start. Try again.',
  micNoTv: 'The TV can’t hear this microphone. Put both on the same Wi-Fi.',

  // ── The queue ──
  upNext: 'Up next',
  noSongsWaiting: 'No songs waiting',
  addSong: 'Add a song',
  // The button beside a song. {title} is the song's.
  moreFor: 'More for {title}',
  playNext: 'Play next',
  moveUp: 'Move up',
  moveDown: 'Move down',
  remove: 'Remove',
  // Under a song on its way to the TV. {percent} is a whole number.
  packing: 'Getting it ready, {percent}%',
  sending: 'Sending to the TV, {percent}%',
  waitingForTv: 'Waiting for the TV',
  tvIsFull: 'The TV is full. It takes this song once there’s room.',
  songGone: 'No longer among your songs',
  tvQuiet: 'The TV didn’t answer.',
  tvApart:
    'The TV is on another network. Put both on the same one, without a VPN.',
  tvFenced:
    'This Wi-Fi keeps devices apart. Guest Wi-Fi often does. Try another one.',
  tvUnreached:
    'The TV can’t be reached. Put both on the same Wi-Fi, without a VPN.',
  songBroke: 'The song broke off on its way. Keep the app open.',
  tryAgain: 'Try again',

  // ── Adding a song: the sheet, and why one wasn't added ──
  yourSongs: 'Your songs',
  exampleSongs: 'Example songs',
  // Under a song that has none for the TV to show.
  noLyrics: 'No lyrics',
  noSongsHere: select({
    phone: 'No songs of yours on this phone yet',
    iPad: 'No songs of yours on this iPad yet',
    tablet: 'No songs of yours on this tablet yet',
  }),
  songNotReady: 'That song couldn’t be got ready.',
  queueFull: 'The queue is full. Add your song after a few have played.',
  guestLimit: plural({
    one: 'You have {n} song waiting. Add another once it has played.',
    other: 'You have {n} songs waiting. Add another once one has played.',
  }),
  duplicate: 'That song is already in the queue.',
  songTooBig: 'That song is too long to send to the TV.',
  noReceiver: 'This TV can’t take songs from phones.',
  tooFast: 'Too fast. Wait a moment and try again.',
  notAdded: 'The song wasn’t added. Try again.',

  // ── The people, and the way out ──
  whoIsIn: 'In the party',
  // After this phone's own name in the list.
  you: 'You',
  host: 'Host',
  away: 'Away',
  endParty: 'End party',
  endAsk: 'End the party?',
  endBody: 'It ends for everybody, on the TV too.',
  leaveParty: 'Leave party',
  // Somebody who typed no name.
  guest: 'Guest',
  // In a singer's place, for a song that nobody has yet.
  unassigned: 'Unassigned',
  // The title of a video whose own title nobody could look up.
  youtubeVideo: 'YouTube video',
  // A row under Join: the page on what a party stores and for how long. It is
  // in English, and the row says so in every other language, as in About.
  privacy: 'Privacy',
} as const

export type PartyMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, by the average
 * characters the Devices screen's budgets were measured with
 * (devices.messages.ts): a group's title 45, a screen's button 35. Pause
 * and Skip share a row of the stage's card: 318 px less 10 between them,
 * 154 px each less 32 of padding, of Inter 600 at 15 px (7.53). The three
 * words of the TV's choice share 318 px too, in two lines of 14 px each. The
 * slider's two words leave it half of that.
 */
const BUDGETS = {
  join: 35,
  joining: 35,
  pause: 16,
  resume: 16,
  skip: 16,
  nextSong: 35,
  onTvShort: 11,
  layoutBoth: 20,
  layoutLyrics: 20,
  layoutPitch: 20,
  levelMusic: 10,
  levelSinger: 10,
  upNext: 45,
  addSong: 35,
  whoIsIn: 45,
  tryAgain: 16,
  endParty: 35,
  leaveParty: 35,
} as const

export const PARTY = /* @__PURE__ */ defineCopy(
  'i18n:party',
  EN,
  {
    es: () => import('./party.messages.es'),
    de: () => import('./party.messages.de'),
    fr: () => import('./party.messages.fr'),
    it: () => import('./party.messages.it'),
    hr: () => import('./party.messages.hr'),
  },
  { budgets: BUDGETS },
)
