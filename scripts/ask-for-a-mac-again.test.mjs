// A phone build that got no Mac is started again, and nothing else is. The
// jobs below are GitHub's own answers about runs of December 2026, less the
// fields the script does not read. How the workflow that calls it is started,
// and for which runs, is in scripts/ci-tiers.test.mjs.

import assert from 'node:assert/strict'
import test from 'node:test'
import { askAgain, MOST_TRIES } from './ask-for-a-mac-again.mjs'

const REPO = { owner: 'mercurypitch', repo: 'mercurypitch' }
const job = (name, conclusion, runner_id) => ({
  name: `build / ${name}`,
  conclusion,
  runner_id,
})
const NOT_NEEDED = job('APK link', 'skipped', null)
const ANDROID = job('Android', 'success', 1000099444)
/** What GitHub leaves of a job that no Mac took. */
const noMac = (name) => job(name, 'cancelled', 0)

/** The first try of mp-v0.8.65, 25 Dec: the upload got no Mac. */
const TAG = [
  ANDROID,
  NOT_NEEDED,
  job('iOS', 'success', 1000099446),
  noMac('iOS Release'),
]

/**
 * Runs the script on a run whose try `run_attempt` has just ended, and tells
 * what it did. `now` is the try GitHub is at when the script looks.
 */
async function after(jobs, { run_attempt = 1, now = run_attempt } = {}) {
  const did = { asked: [], startedAgain: [], said: [], warned: [] }
  const listJobsForWorkflowRunAttempt = async (of) => {
    did.asked.push(of)
    return { data: jobs }
  }
  await askAgain({
    github: {
      paginate: async (list, of) => (await list(of)).data,
      rest: {
        actions: {
          listJobsForWorkflowRunAttempt,
          getWorkflowRun: async () => ({ data: { run_attempt: now } }),
          reRunWorkflowFailedJobs: async (of) => did.startedAgain.push(of),
        },
      },
    },
    context: {
      repo: REPO,
      payload: {
        workflow_run: {
          id: 51803287268,
          name: 'Mercury Pitch Mobile',
          run_number: 2106,
          run_attempt,
          head_branch: 'mp-v0.8.65',
        },
      },
    },
    core: {
      info: (line) => did.said.push(line),
      notice: (line) => did.said.push(line),
      warning: (line) => did.warned.push(line),
    },
  })
  return did
}

test('a release tag whose upload got no Mac is started again, that run and that job', async () => {
  const did = await after(TAG)
  assert.deepEqual(did.startedAgain, [{ ...REPO, run_id: 51803287268 }])
  assert.match(did.said[0], /mp-v0\.8\.65.*iOS Release.*try 2 of 16/u)
  assert.doesNotMatch(did.said[0], /Android/u)
})

test('it reads the try that has just ended, every time', async () => {
  const did = await after(TAG, { run_attempt: 3 })
  assert.deepEqual(did.asked, [
    { ...REPO, run_id: 51803287268, attempt_number: 3, per_page: 100 },
  ])
  assert.equal(did.startedAgain.length, 1)
})

test('two jobs without a Mac are started again together', async () => {
  const did = await after([ANDROID, noMac('iOS'), noMac('iOS Release')])
  assert.equal(did.startedAgain.length, 1)
})

test('a job that had its machine and failed is left for a person', async () => {
  // Run 2124, 25 Dec: the iPad check failed on its Mac, and the archive
  // beside it got none.
  for (const jobs of [
    [ANDROID, job('iOS', 'failure', 1000100047), noMac('iOS Release')],
    [job('Android', 'failure', 1000100054), noMac('iOS Release')],
    [ANDROID, job('iOS Release', 'failure', 1000100047)],
    [ANDROID, job('iOS Release', 'timed_out', 1000100047)],
  ]) {
    const did = await after(jobs)
    assert.deepEqual(did.startedAgain, [])
    assert.match(did.said[0], /left alone/u)
  }
})

test('a job stopped on its Mac is left alone, because it may have uploaded', async () => {
  const did = await after([
    ANDROID,
    job('iOS Release', 'cancelled', 1000099530),
  ])
  assert.deepEqual(did.startedAgain, [])
})

test('a run that somebody has started again already is left alone', async () => {
  const did = await after(TAG, { run_attempt: 1, now: 2 })
  assert.deepEqual(did.startedAgain, [])
  assert.match(did.said[0], /left alone, somebody/u)
})

test('a run whose jobs all ended well is left alone', async () => {
  assert.deepEqual((await after([ANDROID, NOT_NEEDED])).startedAgain, [])
})

test('it stops asking after about four hours, and says how to go on', async () => {
  const last = await after(TAG, { run_attempt: MOST_TRIES - 1 })
  assert.equal(last.startedAgain.length, 1)
  assert.deepEqual(last.warned, [])

  const over = await after(TAG, { run_attempt: MOST_TRIES })
  assert.deepEqual(over.startedAgain, [])
  assert.match(over.warned[0], /16 tries.*Re-run failed jobs/u)
})
