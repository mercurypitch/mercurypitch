// A song cancelled while it was sent, and asked for once more meanwhile, has two
// runs for a moment. It belongs to the newer one.

/** The last run that was started for a song. */
const latestRun = new Map<string, object>()

/** Gives the song to a new run, before anything is awaited for it. Returns
 *  whether a newer one has taken it since. */
export function claimSong(sessionId: string): () => boolean {
  const run = {}
  latestRun.set(sessionId, run)
  return () => latestRun.get(sessionId) !== run
}

/** Ends a run that was replaced. Whoever catches it leaves the song as it is. */
export class RunReplaced extends Error {
  constructor() {
    super('The song was started once more.')
    this.name = 'RunReplaced'
  }
}
