// Starts the jobs of a failed run again that never got a Mac.
//
// GitHub gives up a job no runner has taken after 15 minutes. In the week to
// 25 December 2026 it did so with 90 of our 201 Mac jobs, and three of the
// last four release tags were red for it. Such a job has built nothing, sent
// nothing and used no Mac, so asking again is free, and safe for a job that
// uploads. .github/workflows/ask-for-a-mac-again.yml calls this when a run
// of the phone build has failed.

/**
 * How often a run is tried before a person has to look, its first time
 * included. With 15 minutes to a try this is a little over four hours. In
 * that week a job that asked in vain was followed by one of ours that got a
 * Mac within 31 minutes half of the time, within 127 nine times of ten, and
 * after 252 at the latest.
 */
export const MOST_TRIES = 16

/** GitHub ends a job it found no runner for as `cancelled`, without a runner. */
const hadNoRunner = (job) =>
  job.conclusion === 'cancelled' && job.runner_id === 0

/**
 * Starts the failed jobs of the run that has just ended again, if a missing
 * Mac is all that is wrong with it. A job that ran and failed needs a person,
 * and would run and fail again with each try.
 */
export async function askAgain({ github, context, core }) {
  const run = context.payload.workflow_run
  const which = `${run.name} ${run.run_number} on ${run.head_branch}`
  const jobs = await github.paginate(
    github.rest.actions.listJobsForWorkflowRunAttempt,
    {
      ...context.repo,
      run_id: run.id,
      attempt_number: run.run_attempt,
      per_page: 100,
    },
  )
  const missing = jobs.filter(
    ({ conclusion }) => !['success', 'skipped'].includes(conclusion),
  )
  const names = missing.map(({ name }) => name).join(', ')

  if (missing.length === 0 || !missing.every(hadNoRunner)) {
    core.info(`${which}: left alone, more than a Mac was missing (${names}).`)
    return
  }
  if (run.run_attempt >= MOST_TRIES) {
    core.warning(
      `${which}: no Mac in ${run.run_attempt} tries (${names}). "Re-run failed jobs" on its page starts it once more.`,
    )
    return
  }
  // GitHub refuses a second request while the first one runs, and that would
  // stand as a red mark on main, where this runs.
  const { data: now } = await github.rest.actions.getWorkflowRun({
    ...context.repo,
    run_id: run.id,
  })
  if (now.run_attempt !== run.run_attempt) {
    core.info(`${which}: left alone, somebody has started it again already.`)
    return
  }
  await github.rest.actions.reRunWorkflowFailedJobs({
    ...context.repo,
    run_id: run.id,
  })
  core.notice(
    `${which}: no Mac for ${names}. Asked again, try ${run.run_attempt + 1} of ${MOST_TRIES}.`,
  )
}
