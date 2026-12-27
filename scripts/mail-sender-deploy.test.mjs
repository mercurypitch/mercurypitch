// Every mail names the sender's legal name and postal address, which the DB
// worker gets at deploy from four repository secrets. Nothing deploys while one
// is missing, and only the deploy itself reads the values.

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { parse } from 'yaml'

const WORKFLOWS = new URL('../.github/workflows/', import.meta.url)
const NAMES = [
  'PUBLIC_COMPANY_NAME',
  'PUBLIC_COMPANY_STREET',
  'PUBLIC_COMPANY_CITY',
  'PUBLIC_COMPANY_COUNTRY',
]
const REGISTRY = 'SELLER_REGISTRY_NUMBER'
const CONDITIONAL_REGISTRY =
  "${{ secrets.SELLER_REGISTRY_NUMBER != '' && 'SELLER_REGISTRY_NUMBER' || '' }}"

const read = (workflow) => readFileSync(new URL(workflow, WORKFLOWS), 'utf8')
const jobsOf = (workflow) => parse(read(workflow)).jobs

function indexOf(steps, name) {
  const index = steps.findIndex((step) => step.name === name)
  assert.notEqual(index, -1, `no step named ${name}`)
  return index
}

const gate = () => {
  const { steps } = jobsOf('deploy-db.yml')['check-seller-details']
  return steps[indexOf(steps, "Check the sender's name and postal address")]
}
const releaseCheck = () => {
  const { steps } = jobsOf('build.yml')['build-and-deploy']
  return steps[
    indexOf(steps, "Check the sender's name and postal address for production")
  ]
}
const registryGate = () => {
  const { steps } = jobsOf('deploy-db.yml')['check-seller-details']
  return steps[
    indexOf(steps, 'Check the seller registry number for production')
  ]
}
const registryReleaseCheck = () => {
  const { steps } = jobsOf('build.yml')['build-and-deploy']
  return steps[
    indexOf(steps, 'Check the seller registry number for production')
  ]
}

/** Runs a check as the runner does when these secrets are not set. */
function run(step, unset) {
  const env = Object.fromEntries(
    NAMES.map((name) => [name, String(!unset.includes(name))]),
  )
  return spawnSync('bash', ['-c', step.run], {
    encoding: 'utf8',
    env: { PATH: process.env.PATH, ...env },
  })
}

test('each check passes with all four, and names every one that is missing', () => {
  for (const step of [gate(), releaseCheck()]) {
    assert.equal(run(step, []).status, 0)
    for (const unset of [...NAMES.map((name) => [name]), NAMES]) {
      const result = run(step, unset)
      assert.equal(result.status, 1, `passed without ${unset}`)
      assert.deepEqual(
        [...result.stdout.matchAll(/^::error::.* (\w+)$/gm)].map((m) => m[1]),
        unset,
      )
    }
  }
})

test('each check reads whether a secret is set, never its value', () => {
  const asked = Object.fromEntries(
    NAMES.map((name) => [name, `\${{ secrets.${name} != '' }}`]),
  )
  assert.deepEqual(gate().env, asked)
  assert.deepEqual(releaseCheck().env, asked)
})

test('nothing deploys before the check, on dev or on prod', () => {
  const jobs = jobsOf('deploy-db.yml')
  const [first] = jobs['check-seller-details'].steps
  assert.equal(first.name, gate().name)
  assert.equal(first.if, undefined)
  assert.equal(jobs['check-seller-details'].if, undefined)
  assert.deepEqual([jobs['deploy-jam-worker'].needs].flat(), [
    'check-seller-details',
  ])
  assert.deepEqual([jobs['deploy-db-worker'].needs].flat(), [
    'deploy-jam-worker',
  ])
})

test("a release's website waits on it too", () => {
  const { steps } = jobsOf('build.yml')['build-and-deploy']
  const check = indexOf(steps, releaseCheck().name)
  assert.equal(
    steps[check].if,
    "startsWith(github.ref, 'refs/tags/v') && github.event_name == 'push'",
  )
  assert.ok(check < indexOf(steps, 'Build app before direct deployment'))
  assert.ok(check < indexOf(steps, 'Deploy to Production Environment'))
})

test('a release hands the secrets on to the workflow that deploys', () => {
  // A called workflow sees no secret its caller does not pass.
  const release = jobsOf('build.yml')['deploy-db-prod']
  assert.equal(release.uses, './.github/workflows/deploy-db.yml')
  assert.equal(release.secrets, 'inherit')
})

test('the deploy hands the worker all four and the registry number when set, and no other step reads a value', () => {
  const { steps } = jobsOf('deploy-db.yml')['deploy-db-worker']
  const deploy = steps[indexOf(steps, 'Deploy worker')]
  assert.deepEqual(
    deploy.env,
    Object.fromEntries(
      [...NAMES, REGISTRY].map((name) => [name, `\${{ secrets.${name} }}`]),
    ),
  )
  assert.deepEqual(deploy.with.vars.trim().split('\n'), [
    ...NAMES,
    CONDITIONAL_REGISTRY,
  ])
  // The action drops `vars` when the command has a --var of its own.
  assert.doesNotMatch(deploy.with.command, /--var/)

  const value = /\$\{\{\s*secrets\.PUBLIC_COMPANY_\w+\s*\}\}/g
  const registryValue = /\$\{\{\s*secrets\.SELLER_REGISTRY_NUMBER\s*\}\}/g
  for (const workflow of readdirSync(WORKFLOWS)) {
    if (!workflow.endsWith('.yml')) continue
    // GitHub prints a variable as it is, and this repository's logs are public.
    assert.doesNotMatch(read(workflow), /\bvars\.PUBLIC_COMPANY_/, workflow)
    assert.doesNotMatch(
      read(workflow),
      /\bvars\.SELLER_REGISTRY_NUMBER\b/,
      workflow,
    )
    const reads = read(workflow).match(value)?.length ?? 0
    assert.equal(
      reads,
      workflow === 'deploy-db.yml' ? NAMES.length : 0,
      `${workflow} reads the values ${reads} time(s)`,
    )
    const registryReads = read(workflow).match(registryValue)?.length ?? 0
    assert.equal(
      registryReads,
      workflow === 'deploy-db.yml' ? 1 : 0,
      `${workflow} reads ${REGISTRY} ${registryReads} time(s)`,
    )
  }
})

test('a production deploy stops without SELLER_REGISTRY_NUMBER before anything is uploaded, while dev still deploys', () => {
  const dbStep = registryGate()
  const siteStep = registryReleaseCheck()

  assert.equal(dbStep.if, "env.DEPLOY_ENV == 'prod'")
  assert.equal(
    siteStep.if,
    "startsWith(github.ref, 'refs/tags/v') && github.event_name == 'push'",
  )

  const asked = { [REGISTRY]: `\${{ secrets.${REGISTRY} != '' }}` }
  assert.deepEqual(dbStep.env, asked)
  assert.deepEqual(siteStep.env, asked)

  for (const step of [dbStep, siteStep]) {
    const ok = spawnSync('bash', ['-c', step.run], {
      encoding: 'utf8',
      env: { PATH: process.env.PATH, [REGISTRY]: 'true' },
    })
    assert.equal(ok.status, 0, ok.stderr)

    const missing = spawnSync('bash', ['-c', step.run], {
      encoding: 'utf8',
      env: { PATH: process.env.PATH, [REGISTRY]: 'false' },
    })
    assert.equal(missing.status, 1, 'passed without SELLER_REGISTRY_NUMBER')
    assert.match(missing.stdout, /^::error::.*SELLER_REGISTRY_NUMBER/m)
  }

  const dbSteps = jobsOf('deploy-db.yml')['check-seller-details'].steps
  assert.ok(
    indexOf(dbSteps, dbStep.name) < indexOf(dbSteps, 'Checkout code'),
    'registry check must run before checkout and any deploy',
  )

  const siteSteps = jobsOf('build.yml')['build-and-deploy'].steps
  const siteCheck = indexOf(siteSteps, siteStep.name)
  assert.ok(
    siteCheck < indexOf(siteSteps, 'Build app before direct deployment'),
  )
  assert.ok(siteCheck < indexOf(siteSteps, 'Deploy to Production Environment'))
})
