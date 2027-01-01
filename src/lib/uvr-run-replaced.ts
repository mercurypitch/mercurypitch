/**
 * Ends a run whose song was cancelled and then asked for once more while the
 * run was still sending it. The song belongs to the newer run by now, so
 * whoever catches this leaves it as it is.
 */
export class RunReplaced extends Error {
  constructor() {
    super('The song was started once more.')
    this.name = 'RunReplaced'
  }
}
