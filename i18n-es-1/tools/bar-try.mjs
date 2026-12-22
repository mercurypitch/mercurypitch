// bar-try.mjs <base>: Harmony's bar under CSS variants: does the title fit beside
// every pair of pill words, in both languages, at each width?
import { dock, phone, tap } from './lang-kit.mjs'
const [base] = process.argv.slice(2)
const out = '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/walk/peek'
const WORDS = {
  en: { title: ['Harmony'], ways: ['Turns', 'Together'], levels: ['Beginner', 'Singer', 'Professional'] },
  es: { title: ['Armonía'], ways: ['Turnos', 'Juntos'], levels: ['Aprendiz', 'Cantante', 'Profesional'] },
}
const PAIR = `.mp-pushed--bleed .mp-pushed__title{margin-right:-12px} .mp-pushed--bleed .mp-pushed__bar:has(.TWO) .mp-pushed__title{margin-left:-12px} .mp-pushed__end:has(.TWO){gap:6px}`
const VARIANTS = {
  now: '',
  snug: `${PAIR} .TWO{padding:0 7px 0 9px !important;gap:2px !important} .TWO svg{width:10px;height:10px}`,
  soft: `${PAIR} .TWO{padding:0 8px 0 10px !important;gap:2px !important} .TWO svg{width:10px;height:10px}`,
}
for (const lang of ['en', 'es']) {
  const kit = await phone({ base, outDir: out, lang, width: 390, height: 844 })
  const { page } = await kit.open({ storage: { 'mp:native-onboarding': 'done', mp_harmony_demo_seen: 'true' } })
  await dock(page, 1)
  await tap(page, 'sing-exercise-browse')
  await page.waitForTimeout(1200)
  await page.locator('[data-testid="sing-exercise-card"][data-exercise="harmony-lake"]').click({ force: true })
  await page.waitForTimeout(3000)
  for (const width of [390, 375, 360]) {
    await page.setViewportSize({ width, height: 844 })
    const rows = await page.evaluate(({ words, variants }) => {
      const title = document.querySelector('.mp-pushed__title')
      const end = document.querySelector('.mp-pushed__end')
      const pills = [...end.querySelectorAll('button')].filter((b) => b.querySelector('svg') && b.textContent.trim() !== '' && b.getBoundingClientRect().width > 50)
      for (const p of pills) p.classList.add('TWO')
      let style = document.getElementById('try'); if (!style) { style = document.createElement('style'); style.id = 'try'; document.head.append(style) }
      const text = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.data.trim()) return n }
      const nodes = pills.map(text), had = nodes.map((n) => n.data)
      const res = []
      for (const [name, css] of Object.entries(variants)) {
        style.textContent = css
        for (const way of words.ways) for (const level of words.levels) {
          nodes[0].data = way; nodes[1].data = level
          const range = document.createRange(); range.selectNodeContents(title)
          const cs = getComputedStyle(title), box = title.getBoundingClientRect()
          // The text's own width against the room inside the box, right padding included: an ellipsis starts at the content box.
          const need = range.getBoundingClientRect().width, room = box.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
          res.push({ name, way, level, spare: +(room - need).toFixed(1), pills: pills.map((p) => +p.getBoundingClientRect().width.toFixed(1)) })
        }
      }
      nodes.forEach((n, i) => { n.data = had[i] }); style.textContent = ''
      return res
    }, { words: WORDS[lang], variants: VARIANTS })
    for (const v of ['now', 'snug', 'soft']) {
      await page.evaluate((css) => { document.getElementById('try').textContent = css }, VARIANTS[v])
      await page.screenshot({ path: `${out}/bar-${lang}-${width}-${v}.png`, clip: { x: 0, y: 0, width, height: 60 } })
    }
    for (const v of Object.keys(VARIANTS)) console.log(lang, width, v.padEnd(6), rows.filter((r) => r.name === v).map((r) => `${r.way}+${r.level}: ${r.spare}`).join(' | '))
  }
  await kit.browser.close()
}
