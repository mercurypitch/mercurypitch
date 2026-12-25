// The comment with a pull request's preview and APK links. Two workflows write
// it, each after a build of its own, in any order: what one wrote must be there
// after the other. The callers' permissions are held here too, because a
// reusable workflow's job that asks for more than its caller grants stops the
// whole run before it starts, on main and on a release tag as well. And the
// build names the APK's file, which is how the comment finds it.

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'
import { writeApkToPulls, writeBuildsComment } from './pr-builds-comment.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const workflow = (name) =>
  parse(readFileSync(join(ROOT, '.github/workflows', name), 'utf8'))

const REPO = { owner: 'mercurypitch', repo: 'mercurypitch' }
const HOME = 'https://github.com/mercurypitch/mercurypitch'
const PREVIEW = 'https://1a2b3c4d-mercurypitch-preview.example.workers.dev'
const OLD_COMMENT = `### Deploying with Cloudflare Workers

The latest updates on your project.

| Status | Name | Latest Commit | Preview URL | Updated (UTC) |
| :--- | :--- | :--- | :--- | :--- |
| Deployment successful!<br>[View logs](${HOME}/actions/runs/1) | mercurypitch | [0b8234a](${HOME}/commit/0b8234a) | [Preview URL](${PREVIEW}) | Fri, 25 Dec 2026 06:34:41 GMT |
`

const bot = { type: 'Bot' }
const pull = {
  number: 7,
  head: {
    ref: 'feat/on-a-phone',
    sha: 'f3a46fc30ca83f39',
    repo: { full_name: 'mercurypitch/mercurypitch' },
  },
}
const apk = (id, more = {}) => ({
  id,
  name: 'mercurypitch-debug-0.0.0-feat-on-a-phone-run2061.apk',
  expired: false,
  created_at: '2026-12-25T11:15:14Z',
  expires_at: '2027-01-24T11:15:10Z',
  ...more,
})

/**
 * GitHub with one pull request, its comments, and phone builds of its branch,
 * newest first: `runs` by workflow file, each with the artifacts it kept.
 */
function fakeGithub({ comments = [], runs = {}, pulls = [pull] } = {}) {
  const github = {
    comments: comments.map((each, index) => ({ id: index + 1, ...each })),
    warnings: [],
    asked: [],
    paginate: async (list, options) => (await list(options)).data,
    rest: {
      pulls: {
        list: async ({ head, state }) => ({
          data: pulls.filter(
            (each) =>
              state === 'open' && head === `mercurypitch:${each.head.ref}`,
          ),
        }),
      },
      actions: {
        listWorkflowRuns: async ({ workflow_id, branch, event }) => {
          github.asked.push({ workflow_id, branch, event })
          return { data: { workflow_runs: runs[workflow_id] ?? [] } }
        },
        listWorkflowRunArtifacts: async ({ run_id }) => ({
          data: {
            artifacts: Object.values(runs)
              .flat()
              .find((run) => run.id === run_id).artifacts,
          },
        }),
      },
      issues: {
        listComments: async () => ({ data: github.comments }),
        createComment: async ({ issue_number, body }) => {
          assert.equal(issue_number, 7)
          github.comments.push({ id: 99, user: bot, body })
        },
        updateComment: async ({ comment_id, body }) => {
          github.comments.find(({ id }) => id === comment_id).body = body
        },
      },
    },
  }
  return github
}

const contextOf = (more = {}) => ({
  repo: REPO,
  serverUrl: 'https://github.com',
  runId: 55,
  ref: 'refs/heads/feat/on-a-phone',
  ...more,
})
const coreOf = (github) => ({
  info: () => {},
  warning: (line) => github.warnings.push(line),
})
const afterPreview = (github, more = {}) =>
  writeBuildsComment({
    github,
    context: contextOf(),
    core: coreOf(github),
    pull,
    previewUrl: PREVIEW,
    ...more,
  })
const afterApk = (github, context = contextOf()) =>
  writeApkToPulls({ github, context, core: coreOf(github) })

/** The table's rows, cells apart, without its head. */
const rowsOf = ({ body }) =>
  body
    .split('\n')
    .filter((line) => line.startsWith('| ') && !line.startsWith('| :'))
    .slice(1)
    .map((line) => line.slice(2, -2).split(' | '))

const RUN = {
  id: 501,
  head_sha: 'f3a46fc30ca83f39',
  artifacts: [apk(9001)],
}
const MERCURY = 'mercurypitch-mobile.yml'
const APK_ADDRESS = `${HOME}/actions/runs/501/artifacts/9001`

test('a preview without an APK gets a comment with the one link', async () => {
  const github = fakeGithub()
  await afterPreview(github)
  assert.equal(github.comments.length, 1)
  const [[status, name, commit, link], ...rest] = rowsOf(github.comments[0])
  assert.deepEqual(rest, [])
  assert.equal(
    status,
    `Deployment successful!<br>[View logs](${HOME}/actions/runs/55)`,
  )
  assert.equal(name, 'mercurypitch')
  // The branch's own commit, the one the APK's row names, and not the test
  // merge that a pull request's run is started on.
  assert.equal(commit, `[f3a46fc](${HOME}/commit/f3a46fc30ca83f39)`)
  assert.equal(link, `[Preview URL](${PREVIEW})`)
})

test('an APK joins the comment of the preview, under it', async () => {
  const github = fakeGithub({
    comments: [{ user: bot, body: OLD_COMMENT }],
    runs: { [MERCURY]: [RUN] },
  })
  await afterApk(github)
  assert.equal(github.comments.length, 1)
  const [preview, built] = rowsOf(github.comments[0])
  assert.equal(preview[3], `[Preview URL](${PREVIEW})`)
  assert.equal(preview[4], 'Fri, 25 Dec 2026 06:34:41 GMT')
  assert.deepEqual(built, [
    `Build successful!<br>[View logs](${HOME}/actions/runs/501)`,
    'Mercury Pitch for Android',
    `[f3a46fc](${HOME}/commit/f3a46fc30ca83f39)`,
    `[Download the APK](${APK_ADDRESS})<br>kept until 24 Jan 2027`,
    'Fri, 25 Dec 2026 11:15:14 GMT',
  ])
  assert.doesNotMatch(github.comments[0].body, /Cloudflare/u)
})

test('the APK stays through the next push, and is there when it is older than the pull request', async () => {
  for (const comments of [[], [{ user: bot, body: OLD_COMMENT }]]) {
    const github = fakeGithub({ comments, runs: { [MERCURY]: [RUN] } })
    await afterPreview(github)
    await afterPreview(github, { previewUrl: 'https://next.example.dev' })
    assert.equal(github.comments.length, 1)
    const rows = rowsOf(github.comments[0])
    assert.equal(rows.length, 2)
    assert.equal(rows[0][3], '[Preview URL](https://next.example.dev)')
    assert.ok(rows[1][3].startsWith(`[Download the APK](${APK_ADDRESS})`))
  }
})

test('a pull request without a preview gets the APK alone, and the preview joins it', async () => {
  const github = fakeGithub({ runs: { [MERCURY]: [RUN] } })
  await afterApk(github)
  assert.equal(rowsOf(github.comments[0]).length, 1)
  await afterPreview(github)
  assert.equal(github.comments.length, 1)
  assert.deepEqual(
    rowsOf(github.comments[0]).map(([, name]) => name),
    ['mercurypitch', 'Mercury Pitch for Android'],
  )
})

test('the newest APK that GitHub still keeps is the one that is linked', async () => {
  const failed = { id: 503, head_sha: 'cccccccccc', artifacts: [] }
  const gone = {
    id: 502,
    head_sha: 'bbbbbbbbbb',
    artifacts: [apk(9002, { expired: true })],
  }
  // Started again: both attempts' APKs are kept, and the later one counts.
  const twice = { ...RUN, artifacts: [apk(9001), apk(9007), apk(9003)] }
  const older = { id: 400, head_sha: 'aaaaaaaaaa', artifacts: [apk(8000)] }
  const github = fakeGithub({
    runs: { [MERCURY]: [failed, gone, twice, older] },
  })
  await afterApk(github)
  const rows = rowsOf(github.comments[0])
  assert.equal(rows.length, 1)
  assert.match(rows[0][2], /^\[f3a46fc\]/u)
  assert.match(rows[0][3], /runs\/501\/artifacts\/9007\)/u)
})

test('an APK in a zip, as older branches still build it, is linked and called one', async () => {
  const zip = apk(9001, { name: 'mercurypitch-debug-apk' })
  const github = fakeGithub({
    runs: { [MERCURY]: [{ ...RUN, artifacts: [zip] }] },
  })
  await afterApk(github)
  assert.equal(
    rowsOf(github.comments[0])[0][3],
    `[Download the APK](${APK_ADDRESS})<br>in a zip, kept until 24 Jan 2027`,
  )
})

test('nothing else that a run keeps is linked as its APK', async () => {
  const others = [
    'mercurypitch-android-reports',
    'mercurypitch-ios-simulator',
    'mercurypitch-android-release',
    'mercurypitch-android-native-testing-apk',
    'mercurypitch-debug-0.0.0-feat-on-a-phone-run2061.txt',
    'beside-cue-debug-0.0.0-feat-on-a-phone-run2061.apk',
  ].map((name, index) => apk(9500 + index, { name }))
  const github = fakeGithub({
    runs: { [MERCURY]: [{ ...RUN, artifacts: [...others, apk(9001)] }] },
  })
  await afterApk(github)
  const rows = rowsOf(github.comments[0])
  assert.equal(rows.length, 1)
  assert.match(rows[0][3], /artifacts\/9001\)/u)
})

test('each app has its own row, and only builds asked for on the branch count', async () => {
  const github = fakeGithub({
    runs: {
      [MERCURY]: [RUN],
      'beside-cue-mobile.yml': [
        {
          id: 601,
          head_sha: 'dddddddddd',
          artifacts: [apk(9100, { name: 'beside-cue-debug-0.0.0-x-run9.apk' })],
        },
      ],
    },
  })
  await afterPreview(github)
  assert.deepEqual(
    rowsOf(github.comments[0]).map(([, name]) => name),
    ['mercurypitch', 'Mercury Pitch for Android', 'Beside Cue for Android'],
  )
  assert.deepEqual(github.asked, [
    {
      workflow_id: MERCURY,
      branch: 'feat/on-a-phone',
      event: 'workflow_dispatch',
    },
    {
      workflow_id: 'beside-cue-mobile.yml',
      branch: 'feat/on-a-phone',
      event: 'workflow_dispatch',
    },
  ])
})

test("a fork's branch never gets the APK of ours with the same name", async () => {
  for (const repo of [{ full_name: 'somebody/mercurypitch' }, null]) {
    const github = fakeGithub({ runs: { [MERCURY]: [RUN] } })
    await afterPreview(github, {
      pull: { ...pull, head: { ...pull.head, repo } },
    })
    assert.equal(rowsOf(github.comments[0]).length, 1)
    assert.deepEqual(github.asked, [])
  }
})

test('a look-up that fails keeps the link there was and does not fail the preview', async () => {
  const github = fakeGithub({ runs: { [MERCURY]: [RUN] } })
  await afterPreview(github)
  github.rest.actions.listWorkflowRuns = async () => {
    throw new Error('503')
  }
  await afterPreview(github, { previewUrl: 'https://next.example.dev' })
  const rows = rowsOf(github.comments[0])
  assert.equal(rows[0][3], '[Preview URL](https://next.example.dev)')
  assert.match(rows[1][3], /artifacts\/9001\)/u)
  assert.equal(github.warnings.length, 1)
})

test('a comment that a person wrote is left alone, whatever it quotes', async () => {
  const said = { user: { type: 'User' }, body: OLD_COMMENT }
  const quoted = { user: bot, body: `> ${OLD_COMMENT}` }
  const github = fakeGithub({ comments: [said, quoted, { user: null }] })
  await afterPreview(github)
  assert.equal(github.comments.length, 4)
  assert.equal(github.comments[0].body, OLD_COMMENT)
  assert.equal(github.comments[1].body, quoted.body)
})

test('a branch without an open pull request writes nothing', async () => {
  const github = fakeGithub({ runs: { [MERCURY]: [RUN] }, pulls: [] })
  await afterApk(github)
  assert.deepEqual(github.comments, [])
})

test('a build puts the APK itself up, under a name that the comment finds', async () => {
  const { steps } = workflow('capacitor-app.yml').jobs.android
  const naming = steps.find(({ id }) => id === 'debug-apk')
  const upload = steps[steps.indexOf(naming) + 1]
  assert.equal(upload.name, 'Upload debug APK')
  // Version 4 of the action knows no `archive`: it would warn and make a zip.
  assert.equal(upload.uses, 'actions/upload-artifact@v7')
  assert.equal(upload.with.archive, false)
  assert.equal(upload.with.path, '${{ steps.debug-apk.outputs.path }}')
  assert.equal(
    naming.env.VERSION_NAME,
    '${{ steps.version.outputs.debug-name }}',
  )

  const apps = {
    'mercurypitch-mobile.yml': 'Mercury Pitch for Android',
    'beside-cue-mobile.yml': 'Beside Cue for Android',
  }
  for (const [caller, app] of Object.entries(apps)) {
    const slug = workflow(caller).jobs.build.with['app-slug']
    const temp = mkdtempSync(join(tmpdir(), 'debug-apk-'))
    try {
      const built = 'app/android/app/build/outputs/apk/debug/app-debug.apk'
      mkdirSync(join(temp, dirname(built)), { recursive: true })
      writeFileSync(join(temp, built), 'the APK')
      const output = join(temp, 'output')
      execFileSync('bash', ['-c', naming.run], {
        cwd: temp,
        env: {
          PATH: process.env.PATH,
          APP_DIR: 'app',
          APP_SLUG: slug,
          GITHUB_OUTPUT: output,
          RUNNER_TEMP: temp,
          VERSION_NAME: '0.0.0-feat-on-a-phone+run2061',
        },
      })
      const file = readFileSync(output, 'utf8')
        .trim()
        .replace(/^path=/u, '')
      assert.equal(readFileSync(file, 'utf8'), 'the APK')
      const name = basename(file)
      assert.equal(name, `${slug}-debug-0.0.0-feat-on-a-phone-run2061.apk`)

      const github = fakeGithub({
        runs: { [caller]: [{ ...RUN, artifacts: [apk(9001, { name })] }] },
      })
      await afterApk(github)
      const [[, found, , link]] = rowsOf(github.comments[0])
      assert.equal(found, app)
      assert.equal(
        link,
        `[Download the APK](${APK_ADDRESS})<br>kept until 24 Jan 2027`,
      )
    } finally {
      rmSync(temp, { recursive: true, force: true })
    }
  }
})

test('the callers grant the link job what it asks for, and no other job writes', () => {
  const { permissions, jobs } = workflow('capacitor-app.yml')
  assert.deepEqual(permissions, { contents: 'read' })
  const { 'apk-link': link, ...others } = jobs
  assert.equal(link.permissions['pull-requests'], 'write')
  for (const job of Object.values(others)) {
    assert.equal(job.permissions, undefined)
  }
  for (const caller of ['mercurypitch-mobile.yml', 'beside-cue-mobile.yml']) {
    const { build } = workflow(caller).jobs
    assert.equal(build.uses, './.github/workflows/capacitor-app.yml')
    assert.deepEqual(build.permissions, link.permissions, caller)
  }
})

test('the link waits for the Android job alone and never fails a build', () => {
  const link = workflow('capacitor-app.yml').jobs['apk-link']
  assert.equal(link.needs, 'android')
  assert.equal(link['continue-on-error'], true)
  assert.equal(
    link.if,
    "github.event_name == 'workflow_dispatch' && github.ref_type == 'branch'",
  )
})

test('Build & Deploy may look the APK up, and runs when the script changes', () => {
  const build = workflow('build.yml')
  assert.equal(build.permissions['pull-requests'], 'write')
  assert.equal(build.permissions.actions, 'read')
  assert.ok(
    build.on.pull_request.paths.includes('scripts/pr-builds-comment.mjs'),
  )
})
