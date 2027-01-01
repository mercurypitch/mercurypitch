// How much of the splitter's model has been downloaded, from 0 to 1. Null
// while nothing is: a model the browser has kept is not downloaded again.

import { createSignal } from 'solid-js'

export const [uvrModelLoad, setUvrModelLoad] = createSignal<number | null>(null)
