// The comment a pull request gets from its builds: the link to the website's
// preview, and the link to the newest Android APK of each app that was built
// from the branch.
//
// Two workflows write it. Build & Deploy has just put a preview up; Capacitor
// app, dispatched on a branch, has just built an APK. Each draws the whole
// table again. The APKs are always looked up, so a link stays through every
// push and is there too when the APK is older than the pull request. The
// preview's row is taken over from the comment, which is the only place that
// knows it.

const HEADING = '### Preview and app builds'
/** What the comment was called until December 2026. Open pull requests have it. */
const OLD_HEADING = '### Deploying with Cloudflare Workers'

const PREVIEW_LINK = '[Preview URL]('
const APK_LINK = '[Download the APK]('

/** The native apps: the workflow that builds each, and its `app-slug` there. */
const APPS = [
  {
    name: 'Mercury Pitch for Android',
    workflow: 'mercurypitch-mobile.yml',
    slug: 'mercurypitch',
  },
  {
    name: 'Beside Cue for Android',
    workflow: 'beside-cue-mobile.yml',
    slug: 'beside-cue',
  },
]

/** The APK itself, named for its build: `mercurypitch-debug-0.0.0-….apk`. */
const isApk = (slug, name) =>
  name.startsWith(`${slug}-debug-`) && name.endsWith('.apk')
/** A zip with the APK inside, as every build had it until December 2026. */
const isZippedApk = (slug, name) => name === `${slug}-debug-apk`

const row = (...cells) => `| ${cells.join(' | ')} |`

const table = (rows) =>
  [
    HEADING,
    '',
    row('Status', 'Name', 'Commit', 'Link', 'Updated (UTC)'),
    row(':---', ':---', ':---', ':---', ':---'),
    ...rows,
    '',
  ].join('\n')

/** The rows of a comment that carry a link of one kind. */
const rowsWith = (link, body) =>
  body.split('\n').filter((line) => line.startsWith('|') && line.includes(link))

const isBuildsComment = ({ user, body }) =>
  user?.type === 'Bot' &&
  [HEADING, OLD_HEADING].some((heading) => (body ?? '').startsWith(heading))

/** Where this repository's commits, runs and artifacts are on GitHub. */
function addresses({ serverUrl, repo }) {
  const base = `${serverUrl}/${repo.owner}/${repo.repo}`
  return {
    commit: (sha) => `[${sha.slice(0, 7)}](${base}/commit/${sha})`,
    logs: (run) => `[View logs](${base}/actions/runs/${run})`,
    artifact: (run, id) => `${base}/actions/runs/${run}/artifacts/${id}`,
  }
}

/**
 * The newest APK of each app that a dispatch on the branch built and GitHub
 * still keeps, one row each. A run whose Android job failed has none, and then
 * an older run's APK is the newest there is; the row says which commit it is.
 */
async function apkRows({ github, context, branch }) {
  const at = addresses(context)
  const rows = []
  for (const app of APPS) {
    const { data: runs } = await github.rest.actions.listWorkflowRuns({
      ...context.repo,
      workflow_id: app.workflow,
      branch,
      event: 'workflow_dispatch',
      per_page: 10,
    })
    for (const run of runs.workflow_runs) {
      const { data: kept } = await github.rest.actions.listWorkflowRunArtifacts(
        {
          ...context.repo,
          run_id: run.id,
          per_page: 100,
        },
      )
      // A run that was started again keeps the APK of every attempt.
      const [apk] = kept.artifacts
        .filter(
          ({ name, expired }) =>
            !expired && (isApk(app.slug, name) || isZippedApk(app.slug, name)),
        )
        .sort((a, b) => b.id - a.id)
      if (apk === undefined) continue
      const zipped = isZippedApk(app.slug, apk.name) ? 'in a zip, ' : ''
      const until = new Date(apk.expires_at).toUTCString().slice(5, 16)
      rows.push(
        row(
          `Build successful!<br>${at.logs(run.id)}`,
          app.name,
          at.commit(run.head_sha),
          `${APK_LINK}${at.artifact(run.id, apk.id)})<br>${zipped}kept until ${until}`,
          new Date(apk.created_at).toUTCString(),
        ),
      )
      break
    }
  }
  return rows
}

/**
 * Writes the comment of one pull request, or brings the one it has up to date.
 * `previewUrl` is the preview that was just put up, if one was.
 */
export async function writeBuildsComment({
  github,
  context,
  core,
  pull,
  previewUrl,
}) {
  const { owner, repo } = context.repo
  const comments = await github.paginate(github.rest.issues.listComments, {
    owner,
    repo,
    issue_number: pull.number,
    per_page: 100,
  })
  const comment = comments.find(isBuildsComment)
  const old = comment?.body ?? ''

  const at = addresses(context)
  const preview =
    previewUrl === undefined
      ? rowsWith(PREVIEW_LINK, old)
      : [
          row(
            `Deployment successful!<br>${at.logs(context.runId)}`,
            'mercurypitch',
            at.commit(pull.head.sha),
            `${PREVIEW_LINK}${previewUrl})`,
            new Date().toUTCString(),
          ),
        ]

  // A fork's branch can have the name of one of ours, whose APK is not the
  // fork's. And a preview that is up is not to fail over the look-up.
  let apks = []
  if (pull.head.repo?.full_name === `${owner}/${repo}`) {
    try {
      apks = await apkRows({ github, context, branch: pull.head.ref })
    } catch (error) {
      core.warning(`The branch's APKs could not be looked up: ${error.message}`)
      apks = rowsWith(APK_LINK, old)
    }
  }

  const rows = [...preview, ...apks]
  if (rows.length === 0) return
  const body = table(rows)
  if (comment === undefined) {
    await github.rest.issues.createComment({
      owner,
      repo,
      issue_number: pull.number,
      body,
    })
  } else {
    await github.rest.issues.updateComment({
      owner,
      repo,
      comment_id: comment.id,
      body,
    })
  }
}

/** After an APK was built from a branch: the comment of its pull requests. */
export async function writeApkToPulls({ github, context, core }) {
  const branch = context.ref.replace(/^refs\/heads\//u, '')
  const { data: pulls } = await github.rest.pulls.list({
    ...context.repo,
    state: 'open',
    head: `${context.repo.owner}:${branch}`,
  })
  if (pulls.length === 0) {
    core.info(
      `${branch} has no open pull request. One opened later gets the link with its first preview.`,
    )
  }
  for (const pull of pulls) {
    await writeBuildsComment({ github, context, core, pull })
  }
}
