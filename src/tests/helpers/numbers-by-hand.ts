// ============================================================
// The walks that show a number no code of ours wrote, each with why
// ============================================================
//
// In the pseudo-language a number that code wrote by hand shows as itself
// ("0.9", "45%"), and every sweep reports it (`holdsNumberByHand`,
// src/lib/i18n/testing.ts). A walk over a screen that shows a number as
// somebody else wrote it stands here by its file, so the sweeps leave its
// numbers be and hold its words as before (both setup files read this list as
// a test file starts). A walk that is not on it is held to both.
//
// The list does not get longer for a number of ours: a screen writes its
// numbers with src/lib/i18n/format.ts. Where a walk shows one or two that are
// not (a version, a bar and its beat), it names them (`names`) and stays off
// the list, so that the rest of its numbers is still held.
//
// It imports nothing: every test file of both suites loads it.

/** The test files, from the repository's root, and what each still shows. */
export const NUMBERS_BY_HAND: Readonly<Record<string, string | undefined>> = {
  // The store's own price, which stays as the store writes it.
  'src/features/karaoke-room/cloud-offer-pseudo.test.tsx': 'a price: "€4.99"',
}
