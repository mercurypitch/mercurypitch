// pill.mjs <css file>: the notice pill's rows at 320, 360 and 390 px, for the notices that carry a button.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'
const W = '/home/user/wt/i18n-es-3/'
const { chromium } = createRequire(W)('playwright')
const css = readFileSync(process.argv[2], 'utf8')
const shot = process.argv[3]
const font = readFileSync(W + 'apps/mercurypitch/node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2').toString('base64')
const N = [
  ['en nudge', 'Your mic is off. Enable it so your practice is heard and scored. You can always toggle it with the mic button.', 'Enable mic'],
  ['es nudge', 'Tu micrófono está desactivado. Actívalo para que la app oiga y puntúe tu práctica. Puedes activarlo y desactivarlo cuando quieras con el botón del micrófono.', 'Activar micrófono'],
  ['en noisy', 'Background noise is triggering false notes. Try the "High Noise" environment setting, or move somewhere quieter.', 'Open mic settings'],
  ['es noisy', 'El ruido ambiente provoca notas falsas. Prueba el ajuste «Ruidoso» o ve a un sitio más silencioso.', 'Abrir ajustes'],
  ['en retry', 'Could not save your take. Check your connection.', 'Retry'],
  ['en undo', 'Deleted "Goodbye to Spring"', 'Undo'],
  ['es ready', '«Goodbye to Spring» ya se puede cantar.', 'Cantar'],
  ['en ready', 'Goodbye to Spring is ready to sing.', 'Sing it'],
  ['two', 'Your attempt was not posted. Sign in to post it to the board.', 'Sign in', 'Not now'],
]
const browser = await chromium.launch()
for (const width of [320, 360, 390]) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2 })
  await page.setContent(`<style>@font-face{font-family:Inter;font-weight:100 900;src:url(data:font/woff2;base64,${font})}
  *{box-sizing:border-box} body{margin:0;background:#0d1117;--font-body:Inter;font-family:Inter} button{font-family:Inter} ${css}
  .mp-notice-pill{position:relative!important;top:auto!important;visibility:visible!important;margin:0 0 10px}</style>` +
    N.map(([id, text, a, b]) => `<div class="mp-notice-pill is-placed" id="${id.replace(' ', '-')}" style="width:${width - 24}px"><button class="mp-notice-pill__body"><span class="mp-notice-pill__icon"></span><span class="mp-notice-pill__words"><span class="mp-notice-pill__text">${text}</span></span></button><span class="mp-notice-pill__actions"><button class="mp-notice-pill__action">${a}</button>${b ? `<button class="mp-notice-pill__action mp-notice-pill__action--quiet">${b}</button>` : ''}</span></div>`).join(''))
  await page.evaluate(() => document.fonts.ready)
  const rows = await page.evaluate(() => [...document.querySelectorAll('.mp-notice-pill')].map((p) => {
    const w = p.querySelector('.mp-notice-pill__words').getBoundingClientRect(), a = p.querySelector('.mp-notice-pill__actions').getBoundingClientRect(), r = p.getBoundingClientRect()
    return `${p.id.padEnd(9)} pill ${Math.round(r.height)} px high, words ${Math.round(w.width)} wide in ${Math.round(p.querySelector('.mp-notice-pill__text').getBoundingClientRect().height / 17.5)} lines, button ${a.top >= w.bottom - 4 ? 'below' : 'beside'}${a.right > r.right - 3 ? ' OVER THE EDGE' : ''}`
  }))
  console.log(`-- ${width}`); for (const r of rows) console.log(r)
  if (shot) await page.screenshot({ path: `${shot}-${width}.png`, fullPage: true })
  await page.close()
}
await browser.close()
