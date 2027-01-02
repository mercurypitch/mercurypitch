/** Steps of one flight, as draw-queue.mjs draws them. */
export interface Flight {
  stands: number[]
  foot: number
}
export const FLIGHTS: Record<'top' | 'song' | 'six' | 'start' | 'stage', Flight>
export function guestLights(): number[][]
