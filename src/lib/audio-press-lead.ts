// ============================================================
// A press is due a little ahead of the audio clock
// ============================================================
//
// The sound runs on while a page works, a hardware buffer at a time, so what a
// press schedules for "now" is heard late. Measured on 25 Dec 2026, before this:
//
// - Firefox 150 hands a page's changes over when its task is done: 10.7 ms late
//   on most starts, and 32 to 53 ms after a task of 40 ms. The part of a fade
//   that is past by then comes as one jump: 31 of 51 plays, pauses, seeks,
//   stops and loop turns clicked.
// - Chromium 148 starts a late fade from silence all the same. But in 11 of 129
//   starts the audio thread took its next buffer in the middle of the press, and
//   in 8 of them the two stems set off up to 10.7 ms apart.
//
// So all that a press does is due PRESS_LEAD_SECS from now, sources and gains at
// the same moment, and the song's place is counted from there.

/** Longer than a press takes, and than any buffer up to 1,764 frames. */
export const PRESS_LEAD_SECS = 0.04
