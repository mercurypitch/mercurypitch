// ============================================================
// Somebody who has been here before, for the first visit's specs
// ============================================================
//
// A first visit ends on One song for somebody new, and on the four questions
// and the Map for whoever has had a first result in any room
// (features/onboarding/one-song/newcomer.ts). An init script, so it is there
// before the app reads it.

export const KNOWS_THE_PLACE = (): void => {
  localStorage.setItem(
    'mp.first_value.v1',
    JSON.stringify({ ear: '2026-10-01T10:00:00.000Z' }),
  )
}
