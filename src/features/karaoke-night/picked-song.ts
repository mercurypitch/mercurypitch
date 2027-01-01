// ============================================================
// Karaoke Night: the picked song that waits for our servers
// ============================================================
//
// Module scope, as the rail's upload is: folding the rail away must not lose
// it. On its own, so that the page can ask for it before the rail has loaded.

import { createSignal } from 'solid-js'

/** A song this device can't separate, until somebody has chosen a way on. */
export const [pickedSong, setPickedSong] = createSignal<File | null>(null)
