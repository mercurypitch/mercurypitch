// ============================================================
// The website's Home, in English
// ============================================================
//
// Every screen of home-page.fixture.tsx, word for word: what each card shows
// and what it says to a screen reader, and the notices Home raises.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { IconCheck } from '@/components/exercise-icons'
import { confirmButton, drawingOf } from './helpers/confirm-button'
import { saidIn } from './helpers/said-in'
import type { Screen } from './home-page.fixture'
import { clearAway, NOTICES, raised, SCREENS, tagsOf, } from './home-page.fixture'

afterEach(clearAway)

const LINKS = [
  'tip: Open the interactive room hall',
  'Rooms',
  'tip: Find Your Pitch: free lessons on notes and singing',
  'Lessons',
  "What's new",
]

/** Today's session, before there is one. */
const NO_SESSION = [
  "Today's session",
  'Warm up',
  'Weak spot',
  'New skill',
  'A real phrase',
  "name: How today's session is chosen",
  'name: Session length',
  'Short (~5 min)',
  'Standard (~8 min)',
  'Long (~12 min)',
  "Start today's session",
]

const HOLD_THE_NIGHT = [
  'Hold the Night',
  'sustain',
  'beginner',
  'The first line of Gruber’s Silent Night (1818). A small turn from G up to A and back, then a long E. Keep that E level as it fades, without sliding flat.',
  'Sing it',
]
const ONE_TAKE =
  'One scored take counts. A temporary local voice replay follows the result; it is kept only if you choose. Anything after is practice until you tap "Sing it" again.'
const TOP = ['1', 'Marta', '96%', '2', 'The Founder', '88%']
const PAST = 'See past challenges'
const UNREAD =
  "Couldn't load the Legend. This network may be blocking Mercury Pitch's servers."
const NONE =
  'No Legend is running right now. Past ones keep their podiums, and you can sing any of them as practice against its benchmark.'

/** A Legend that ends in six days, with `under` between its lines and the
 *  way to the past ones. */
const legend = (...under: string[]): string[] => [
  'Legend Attempt',
  '6d left',
  ...HOLD_THE_NIGHT,
  ONE_TAKE,
  ...under,
  PAST,
]

const BROWSER_ONLY =
  'Your Check-ups stay in this browser. A free account keeps every one, on every device. Create a free account'

const HIDE = ['name: Hide your plan', 'tip: Hide your plan']

/** The Room Hall, with the switch for its sky and, in a wide window, the two
 *  arrows before it: a name for every door and what one comes for, and the
 *  name of the room that opens. */
const hall = (sky: string[], arrows: string[] = []): string[] => [
  'name: MercuryPitch Room Hall',
  'name: Practice rooms',
  'name: Ear Lab, 1 of 6',
  'Ear Lab',
  'Train your ear',
  'name: Piano, 2 of 6',
  'Piano',
  'Play piano',
  'name: Drums, 3 of 6',
  'Drums',
  'Play drums',
  'name: Karaoke, 4 of 6',
  'Karaoke',
  'Sing songs',
  'name: Sing, 5 of 6',
  'Sing',
  'Voice & pitch',
  'name: Guitar, 6 of 6',
  'Guitar',
  'Play guitar',
  'Sing',
  ...arrows,
  'Room Hall',
  ...sky,
  'name: Open full-screen room hall',
  'Full hall',
  'name: More rooms',
  'Jam Rooms',
  'Studio',
  'Free Lessons',
  'name: Door sounds',
  'tip: Door sounds',
]

const TO_DAYLIGHT = ['name: Switch hall sky to daylight', 'tip: Daylight sky']

const GUITAR_NIGHT = [
  'name: Enter Guitar Night: Guitar Night',
  'picture: ',
  'Tuner · tab · Jam Doctor',
  'New room',
  'Guitar Night',
  'A room for guitarists: play along on a 3D stage, a flat fretboard or written tab, with a tuner and a Jam Doctor that listens phrase by phrase.',
]

const SAID: Record<Screen, string[]> = {
  'the head of the page in the morning': [
    'Good morning',
    'Wednesday, October 14',
    ...LINKS,
  ],
  'the head of the page in the afternoon': [
    'Good afternoon',
    'Wednesday, October 14',
    ...LINKS,
  ],
  'the head of the page in the evening': [
    'Good evening',
    'Wednesday, October 14',
    ...LINKS,
  ],

  'the streak card on a first visit': [
    '0',
    'day streak',
    'tip: 0 of 3 streak freezes (each covers one missed day)',
    '0',
    '0 of 5 min today keeps the streak',
    'name: How the streak works',
    '0',
    'drills this week',
    '—',
    'avg score',
    '0',
    'best streak',
    ...NO_SESSION,
  ],
  'the streak card once today counts': [
    '12',
    'day streak',
    'tip: 2 of 3 streak freezes (each covers one missed day)',
    '2',
    'Today counts: 5 min sung',
    'name: How the streak works',
    '2',
    'drills this week',
    '86%',
    'avg score',
    '30',
    'best streak',
    '2 freezes banked',
    ...NO_SESSION,
  ],
  'a streak that is open today, with a freeze': [
    '12',
    'day streak',
    'tip: 1 of 3 streak freezes (each covers one missed day)',
    '1',
    '2 of 5 min today keeps the streak',
    'name: How the streak works',
    '0',
    'drills this week',
    '—',
    'avg score',
    '30',
    'best streak',
    'Your 12-day streak is open today. Sing 5 minutes to keep it, or a freeze will cover the gap.',
    '1 freeze banked',
    ...NO_SESSION,
  ],
  'a streak that ends today': [
    '12',
    'day streak',
    'tip: 0 of 3 streak freezes (each covers one missed day)',
    '0',
    '0 of 5 min today keeps the streak',
    'name: How the streak works',
    '0',
    'drills this week',
    '—',
    'avg score',
    '30',
    'best streak',
    'Your 12-day streak ends today unless you sing. You have no freezes left to cover it.',
    ...NO_SESSION,
  ],
  'a streak that can be repaired': [
    '0',
    'day streak',
    'tip: 0 of 3 streak freezes (each covers one missed day)',
    '0',
    '0 of 5 min today keeps the streak',
    'name: How the streak works',
    '0',
    'drills this week',
    '—',
    'avg score',
    '30',
    'best streak',
    'Repair streak: restore 12 days (free)',
    ...NO_SESSION,
  ],
  'the offer of an account beside a streak': [
    '2',
    'day streak',
    'tip: 0 of 3 streak freezes (each covers one missed day)',
    '0',
    '0 of 5 min today keeps the streak',
    'name: How the streak works',
    '0',
    'drills this week',
    '—',
    'avg score',
    '0',
    'best streak',
    ...NO_SESSION,
    '2 days in a row. Right now that lives only in this browser. An account carries it to your phone, and keeps it if you clear your history.',
    'Create a free account',
    'Not now',
  ],
  // Three paragraphs, a blank line between them.
  'how the streak works': [
    'Sing for 5 minutes and the day counts. Anything you practice counts: sessions, exercises and challenges alike.' +
      'Miss a day and a banked freeze covers it automatically, the next time you sing. You start with 2 and earn one more every 30 days, up to 3.' +
      'If a gap is longer than your freezes can cover, the streak goes back to zero. Then a one-off repair can restore it for free, within 72 hours, once a month. Repair is a separate favor: it never spends a freeze.',
  ],

  'how a session is chosen': [
    'Four short segments, picked from your practice history. The weak-spot drill targets whatever you have been missing most. Pick a length and it builds one for you.',
  ],
  'a session to start': [
    "Today's session",
    '~8 min',
    'Warm-up',
    'Full1 min',
    'Start',
    'tip: Mark done',
    'Exercise · Long Note',
    '3 min',
    '2',
    'Challenge',
    '2 min',
    '3',
    'Cool-down',
    'Full2 min',
    '4',
    'Choose a different workout',
  ],
  'a session with a drill in hand': [
    "Today's session",
    '~8 min',
    'Warm-up',
    'Full1 min',
    'Exercise · Long Note',
    '3 min',
    'Start',
    'tip: Mark done without singing',
    'Challenge',
    '2 min',
    '3',
    'Cool-down',
    'Full2 min',
    '4',
    'Choose a different workout',
  ],
  'a session to pick up again': [
    "Today's session",
    '~8 min',
    'Picking up where you left off: 2 of 4 done.',
    'Warm-up',
    'Full1 min',
    'Exercise · Long Note',
    '3 min',
    'Challenge',
    '2 min',
    'Resume',
    'tip: Mark done',
    'Cool-down',
    'Full2 min',
    '4',
    'Choose a different workout',
  ],
  'a session that is done': [
    "Today's session",
    '~8 min',
    'Warm-up',
    'Full1 min',
    'Exercise · Long Note',
    '3 min',
    'Challenge',
    '2 min',
    'Cool-down',
    'Full2 min',
    'Session complete. Nice work today.',
    'Practice again',
    'New routine',
    'Share',
  ],
  'the question before a tick by hand': [
    'Mark it done without singing?',
    'Long Note records its own score when you finish it, and that score feeds your streak, your calendar and your badges. Ticking it by hand marks the segment complete but records no practice. Do that only if you sang it away from the app, or it failed to save.',
    'Cancel',
    ' Mark done',
  ],

  'the Legend while it loads': ['Legend Attempt'],
  'no Legend': ['Legend Attempt', NONE, PAST],
  'no Legend, over the past ones': ['Legend Attempt', NONE],
  'a Legend that could not be read': ['Legend Attempt', UNREAD, 'Try again'],
  'a Legend that is asked for again': [
    'Legend Attempt',
    UNREAD,
    'Trying again…',
  ],
  'a Legend that could not be read again': [
    'Legend Attempt',
    UNREAD,
    'Try again',
    "Still couldn't reach Mercury Pitch's servers.",
  ],
  'a Legend for some days yet': legend(),
  'a Legend for some hours yet': [
    'Legend Attempt',
    '5h left',
    ...HOLD_THE_NIGHT,
    ONE_TAKE,
    PAST,
  ],
  'a Legend that closes now': [
    'Legend Attempt',
    'closing',
    ...HOLD_THE_NIGHT,
    ONE_TAKE,
    PAST,
  ],
  'a Legend that runs again, with its song to hear': [
    'Legend Attempt',
    'Encore',
    '6d left',
    ...HOLD_THE_NIGHT,
    'Hear it',
    ONE_TAKE,
    PAST,
  ],
  'a Legend and who sang it': legend('41 sang this', ...TOP),
  'a Legend and who sang it to the end': legend(
    '41 sang this · 29 completed',
    ...TOP,
  ),
  'a Legend and my place': legend(
    '41 sang this',
    ...TOP,
    'Your best 81% · top 25% of 38',
  ),
  'a Legend and my take, off the board': legend(
    '41 sang this',
    ...TOP,
    'Your best 81% · not on the board. Turn on public boards in Settings to be ranked.',
  ),
  'a Legend and my take, over the Founder’s': legend(
    '41 sang this',
    ...TOP,
    'You beat the Founder · 81%',
  ),
  'the question before a take for the board': [
    'Sing it for the board?',
    "A ranked take puts your display name and score on this challenge's public board, and keeps them on its podium after it closes. You can turn public boards off again in Settings at any time. Past podiums redact your name when you do." +
      'Prefer not to? You can still sing this melody as practice. Nothing is recorded to the board.',
    'Cancel',
    'Sing as practice',
    ' Put me on the board',
  ],

  'the Check-up a week later': [
    'Weekly Check-up',
    'A week since your last Check-up',
    'Sing the same 90 seconds as on 6 October, and see what moved.',
    'Start my Check-up',
    'Not this week',
    BROWSER_ONLY,
  ],
  'the Check-up long after': [
    'Weekly Check-up',
    'Your last Check-up was on 19 September.',
    'Sing the same 90 seconds again, and see what moved.',
    'Start my Check-up',
    'Not this week',
    BROWSER_ONLY,
  ],
  'the Check-up after a year’s end': [
    'Weekly Check-up',
    'Your last Check-up was on 9 September 2025.',
    'Sing the same 90 seconds again, and see what moved.',
    'Start my Check-up',
    'Not this week',
  ],

  'the plan': [
    'Your plan',
    ...HIDE,
    'Start here',
    '·',
    'Sing',
    'One take, then see it in Progress',
    'Learn',
    '·',
    'Hear Yourself',
    'Keep a take for your teacher',
    'Play',
    '·',
    'Karaoke Night',
    'Rehearse it, scored',
    'Change my answers',
  ],
  'the plan with a stop done': [
    'Your plan',
    ...HIDE,
    'Start here',
    '·',
    'Sing',
    'One take, then see it in Progress',
    'Learn',
    '·',
    'Hear Yourself',
    'Keep a take for your teacher',
    'Play',
    '·',
    'Karaoke Night',
    'Rehearse it, scored',
    'name: Done',
    'Change my answers',
  ],
  'the plan to ask for': [
    'Your plan, in four taps',
    ...HIDE,
    "Four quick questions, then I'll make you a plan.",
    'Start',
  ],

  'the Room Hall by day': hall([
    'name: Switch hall sky to starry night',
    'tip: Starry night',
  ]),
  'the Room Hall by night': hall(TO_DAYLIGHT),
  'the Room Hall in a wide window': hall(TO_DAYLIGHT, [
    'name: Room to the left',
    'name: Room to the right',
  ]),

  'the gallery of rooms': [
    'Explore MercuryPitch',
    'Choose your next room',
    'Move from daily practice into performance, focused drills, or a deeper look at your voice.',

    'name: Open live practice: Practice Engine',
    'Voice · guitar · keys',
    'Live workspace',
    'Practice Engine',
    'Shape every note with live pitch guidance and an instrument-grade practice stage.',
    'Open live practice',

    'name: Play Glassworks: Glassworks',
    'A museum that listens',
    'Glassworks',
    'Explore four galleries with Merc, learn the notes that fit your voice, and sing each glass exhibit open.',
    'Play Glassworks',

    'name: Enter Karaoke: Karaoke',
    'Live lyrics',
    'Pitch score',
    'Stem-ready',
    'Your song, your stage',
    'Karaoke',
    'Load a song, separate the vocal, and perform with lyrics and scoring.',
    'Enter Karaoke',

    'name: Enter Piano Night: Piano Night',
    'picture: ',
    'MIDI ready · falling notes',
    'New room',
    'Piano Night',
    'A room for keyboard players: your own music, a connected MIDI keyboard, and falling notes sized for the screen propped on the piano.',
    'Enter Piano Night',

    ...GUITAR_NIGHT,
    'Enter Guitar Night',

    'name: Enter Drum Night: Drum Night',
    'picture: ',
    'Pocket · kit · score',
    'New room',
    'Drum Night',
    'Play four drum-kit flavors with touch, keys or an e-kit. Open MIDI or Guitar Pro percussion in Pocket, Drummer Seat or written Score views.',
    'Enter Drum Night',

    'name: Start a jam: Jam Rooms',
    'Live rooms',
    'Synced pitch',
    'Chat + camera',
    'Sing together, live',
    'Jam Rooms',
    'Create a room, share the code, and practice together: synced playback with live pitch from every singer.',
    'Start a jam',

    'name: Open the Ear Lab: Ear Lab',
    'picture: ',
    'Cents · milliseconds · chords',
    'Measured, not scored',
    'Ear Lab',
    'A chronometer workshop for the ear: thresholds in cents and milliseconds, chords named, one number that moves only when your ear does.',
    'Open the Ear Lab',

    'name: Open Hear Yourself take history',
    'Private take history',
    'Hear Yourself',
    'Keep voice and Night-stage takes on your device, return to familiar practice contexts, and replay the performances you chose.',
    'Open take history',
    '?',
    'Something new is being tuned',
    'Hover to peek',
    'Tap to open',

    'name: Open analysis lab: Advanced Vocal Analysis',
    'A4 440.0 Hz',
    '+6 cents',
    'H2 0.48',
    'Voice lab',
    'Advanced Vocal Analysis',
    'Inspect pitch traces, harmonics, range and consistency in plain language.',
    'Open analysis lab',

    'name: Browse exercises: Exercises',
    'perfect 5th',
    'Hear it · match it · own it',
    'Pitch, ear and timing',
    'Exercises',
    'Train intervals, range, agility and control with focused musical drills.',
    'Browse exercises',
  ],
  // The words of the spinner in the arrow's place are a screen reader's.
  'a room that is opening': [
    ...GUITAR_NIGHT,
    'Enter Guitar NightOpening Guitar Night…',
  ],
  'the Ascent’s picture, on First Light’s map': [
    'Seven weeks · one orb at a time',
  ],
}

const RAISED: Record<keyof typeof NOTICES, string> = {
  'a streak was repaired': 'Streak restored: 12 days',
  'a streak is past repair':
    'That streak can no longer be repaired. The 72-hour window has passed.',
  'a streak was not repaired':
    'The streak could not be repaired. Nothing was changed; try again in a moment.',
  'a session’s link was copied': 'Routine link copied.',
  'a session’s link was not copied': 'Could not copy the link.',
  'the yes to the board was not kept': 'Could not save that. Try again.',
}

/** As the server stores them; the last is one this build does not know. */
const FEATS = [
  'money-note',
  'sustain',
  'low-note',
  'range',
  'melisma-run',
  'register-jump',
  'vibrato',
  'belt-vs-falsetto',
  'chromatic',
  'whistle-note',
]
const LEVELS = ['beginner', 'intermediate', 'advanced', 'expert']

describe('Home, in English', () => {
  // Nothing is thrown away here: no red button, and no trash can on it.
  it("puts a tick on the button that marks a step of today's session done", async () => {
    const tick = drawingOf(() => <IconCheck />)
    const question = await SCREENS['the question before a tick by hand']()
    expect(confirmButton(question)).toEqual({ red: false, icon: tick })
  })

  it.each(Object.keys(SCREENS) as Screen[])('says it in %s', async (name) => {
    expect(saidIn(await SCREENS[name]())).toEqual(SAID[name])
  })

  it.each(FEATS)('tags a Legend with its feat, %s', async (feat) => {
    expect(saidIn(await tagsOf(feat, 'beginner'))).toEqual([feat, 'beginner'])
  })

  it.each(LEVELS)('tags a Legend with its level, %s', async (level) => {
    expect(saidIn(await tagsOf('range', level))).toEqual(['range', level])
  })

  it.each(Object.keys(NOTICES) as (keyof typeof NOTICES)[])(
    'says that %s',
    async (name) => {
      const press = await NOTICES[name]()
      press()
      await vi.waitFor(() => expect(raised()).toEqual([RAISED[name]]))
    },
  )
})
