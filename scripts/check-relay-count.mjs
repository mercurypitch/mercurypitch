// Asks Cloudflare how much the relay has sent, with the Jam Worker's own
// question and key, and says whether an answer comes. Without one there is no
// relay (docs/plans/jam-cloudflare-turn.md), so a new question or a new key is
// tried here before anybody needs it. It asks three times, as the Worker asks
// again too, and fails when none of them is answered.
//
//   node scripts/check-relay-count.mjs
//
// RELAY_USAGE_TOKEN and RELAY_ACCOUNT_ID come from the environment, as they do
// in the Worker: .github/workflows/relay-count.yml hands them over. Its log is
// public, so no amounts here, and of an access's name only a mark: enough to
// find one again that is known.
import { createHash } from 'node:crypto'
import { hasMeter, readMeter } from '../workers/jam-worker/src/relay-meter.ts'

const TIMES = 3
const SHOWN = 5

const markOf = (name) =>
  createHash('sha256').update(name).digest('hex').slice(0, 8)

if (!hasMeter(process.env)) {
  console.error('::error::RELAY_USAGE_TOKEN or RELAY_ACCOUNT_ID is missing.')
  process.exit(1)
}
let answers = 0
for (let time = 1; time <= TIMES; time++) {
  const from = Date.now()
  try {
    const { busiest } = await readMeter(process.env, from)
    const took = Date.now() - from
    const marks = busiest.slice(0, SHOWN).map(([name]) => markOf(name))
    console.log(
      `Answer ${time} after ${took} ms. Busiest today: ${marks.join(', ') || 'nobody'}`,
    )
    answers++
  } catch (error) {
    console.error(`::warning::No count: ${error.message}`)
  }
}
if (answers === 0) {
  console.error('::error::Without a count nobody gets the relay.')
  process.exit(1)
}
