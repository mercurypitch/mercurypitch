// ============================================================
// Was the account held made on this page, in this visit?
// ============================================================
//
// The auth service's half of "has this browser met the account before"
// (account-known.ts): whoever made one a moment ago may be seeing the app for
// the first time. Kept in memory alone, so a reload forgets it, and every
// sign-in says anew which of the two it is.

let madeHere = false

/** Said by auth-service.ts as it takes a session, before anything else. */
export const noteAccountMade = (made: boolean): void => {
  madeHere = made
}

export const accountMadeHere = (): boolean => madeHere
