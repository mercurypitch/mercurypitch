/** Whether a key brings the card to its end: any that would press a button. */
export const endsTheTurn = (e: KeyboardEvent): boolean =>
  !e.defaultPrevented &&
  (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape')
