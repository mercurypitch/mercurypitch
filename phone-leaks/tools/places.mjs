// places.mjs <baseUrl> <outDir>: what a phone draws at each place the Progress page's actions name.
import { phone } from '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/tools/lang-kit.mjs'
const [base, outDir] = process.argv.slice(2)
const kit = await phone({ base, outDir, lang: 'en', width: 390, height: 844, scale: 1 })
const { ctx, page } = await kit.open({ storage: { 'mp:native-onboarding': 'done' } })
for (const place of ['singing', 'exercises', 'challenges', 'karaoke', 'compose', 'path', 'analysis', 'leaderboard', 'voice-constellation']) {
  await page.evaluate((hash) => { location.hash = hash }, `#/${place}`)
  await page.waitForTimeout(2600)
  await page.screenshot({ path: `${outDir}/place-${place}.png` })
  const at = await page.evaluate(() => ({ hash: location.hash, dock: [...document.querySelectorAll('[data-testid="shell-dock"]')].some((e) => e.getBoundingClientRect().height > 0) }))
  console.log(place, JSON.stringify(at))
}
console.log(kit.log.join('\n'))
await kit.browser.close()
